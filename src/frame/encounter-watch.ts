import {
  beginTurn,
  emptyEncounter,
  endEncounter,
  localAllowed,
  normalizeEncounter,
  judgeReply,
  raiseEncounter,
  type ActiveEncounter,
  type EncounterStatus,
  type EncounterState,
  type JudgeSource,
  type Judgement,
  type ModelError,
} from '../core/encounter';
import { judgeLocal, type ReplyLine } from '../core/encounter-local';
import { findVerdicts } from '../core/verdict';
import type { ExtMessage, JudgeReply } from '../messages';
import {
  findSendButton,
  isSavedMessageKey,
  isUserMessage,
  listMessageItems,
  messageIndex,
  messageKey,
  messageParagraphs,
  messageText,
} from '../zeta/selectors';

/**
 * 캐릭터의 답변이 도착할 때마다 승부처인지 판단하고, 인카운터를 띄우거나 거두는 일을 맡습니다.
 * 규칙은 core/encounter.ts에 있고, 여기서는 화면에서 답변을 읽고 그 결과를 저장소에 옮깁니다.
 *
 * 기본은 켜짐이고, 팝업에서 끄면 아무것도 읽지 않습니다.
 * 판단은 먼저 백그라운드에 부탁합니다. 백그라운드는 유저가 판단 모델의 키를 넣었을 때만 방금 도착한 캐릭터의 답변 글 하나를
 * 판단 모델에 보냅니다. 유저의 글과 지난 대화는 보내지 않습니다.
 * 키가 없거나 판단 모델이 답하지 않으면, 이 프레임 안에서 기본 규칙(core/encounter-local.ts)으로 판단하고 작게만 알립니다.
 * 기본 규칙은 바깥으로 아무것도 보내지 않습니다.
 */

/** 팝업의 인카운터 스위치. 저장된 값이 없으면 켜짐입니다. 유저가 끈 적이 있을 때만 false가 저장되어 있습니다. */
export const ENCOUNTER_ENABLED_KEY = 'encounter-enabled';
/** 저장된 스위치 값을 읽습니다. false일 때만 꺼짐입니다. */
export const encounterEnabled = (value: unknown): boolean => value !== false;
export const encounterKey = (roomId: string) => 'enc:' + roomId;
/** 답변이 다 나온 뒤 이만큼 그대로면 끝난 것으로 봅니다. 덜 나온 문장으로 묻지 않으려는 것입니다. */
export const SETTLE_MS = 600;

/** 화면의 마지막 캐릭터 턴. 내 메시지 뒤에 이어진 캐릭터 말풍선들을 한 턴으로 봅니다. */
export interface TurnView {
  /** 턴의 첫 말풍선의 번호(data-index) */
  id: string;
  /**
   * 이 답변을 가리키는 값. 마지막 말풍선의 번호와 글의 해시로 만듭니다.
   * 답변의 data-key는 쓰지 않습니다. 실제 제타에서 방금 받은 답변은 끝난 뒤에도 local-reply-N으로 남아 있다가
   * 새로고침하면 message-...로 바뀌어서, 같은 답변인지 가리는 데 쓸 수 없었습니다(2026-12-09에 확인).
   */
  tailKey: string;
  text: string;
  /** 아직 답변을 받는 중인지 */
  generating: boolean;
}

export type Tail =
  | { kind: 'empty' }
  | { kind: 'user'; index: number; text: string }
  | { kind: 'character'; index: number; turn: TurnView };

/** 화면에 있는 말풍선 가운데 가장 마지막 것이 누구의 것인지 읽습니다. */
export function readTail(doc: ParentNode): Tail {
  const items = listMessageItems(doc)
    .filter((item) => messageIndex(item) >= 0)
    .sort((a, b) => messageIndex(a) - messageIndex(b));
  const last = items[items.length - 1];
  if (!last) return { kind: 'empty' };
  if (isUserMessage(last)) return { kind: 'user', index: messageIndex(last), text: messageText(last) };
  const group: HTMLElement[] = [];
  let asked: HTMLElement | null = null;
  for (let i = items.length - 1; i >= 0; i--) {
    const item = items[i] as HTMLElement;
    const next = group[0];
    // 내 메시지를 만나거나, 가상 목록이 사이의 말풍선을 걷어 번호가 건너뛰면 거기까지가 한 턴입니다.
    if (isUserMessage(item)) {
      asked = item;
      break;
    }
    if (next && messageIndex(next) - messageIndex(item) !== 1) break;
    group.unshift(item);
  }
  const first = group[0] as HTMLElement;
  const text = group.map(messageText).filter(Boolean).join('\n');
  return {
    kind: 'character',
    index: messageIndex(last),
    turn: {
      id: String(messageIndex(first)),
      tailKey: signature(messageIndex(last), text),
      text,
      generating: isGenerating(doc, asked),
    },
  };
}

/**
 * 마지막 캐릭터 턴의 문단마다 글과 서술인지를 읽습니다. 기본 규칙이 대사만 골라 볼 때 씁니다.
 * readTail은 화면이 바뀔 때마다 불리므로, 문단을 하나하나 살피는 이 일은 판단할 때만 따로 합니다.
 */
export function readTurnLines(doc: ParentNode, turnId: string): ReplyLine[] {
  const items = listMessageItems(doc)
    .filter((item) => messageIndex(item) >= Number(turnId))
    .sort((a, b) => messageIndex(a) - messageIndex(b));
  return items.flatMap(messageParagraphs);
}

/**
 * 답변을 받는 중인지 봅니다. 실제 제타에서 본 신호 둘을 씁니다(2026-12-09).
 *   - 받는 동안에는 전송 버튼이 비활성입니다. 다 받으면 입력창이 비어 있어도 다시 활성이 됩니다.
 *   - 받는 동안에는 방금 보낸 내 메시지의 data-key가 pending-...이고, 다 받으면 message-...로 바뀝니다.
 * 둘 가운데 하나라도 받는 중이라고 하면 기다립니다. 잘못 기다리면 묻지 않을 뿐이고, 덜 나온 글로 묻는 것보다 낫습니다.
 * 장면(scene-watch.ts)도 같은 신호로, 받는 중인 답변의 글을 판에 보내지 않습니다.
 */
export function isGenerating(doc: ParentNode, asked: Element | null): boolean {
  if (findSendButton(doc)?.disabled) return true;
  return asked !== null && !isSavedMessageKey(messageKey(asked));
}

/** 말풍선의 번호와 글로 짧은 값을 만듭니다(FNV-1a). 같은 답변이면 새로고침해도 같은 값이 나옵니다. */
function signature(index: number, text: string): string {
  let hash = 2166136261;
  for (let i = 0; i < text.length; i++) {
    hash ^= text.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return index + ':' + (hash >>> 0).toString(36);
}

export interface EncounterHost {
  doc: Document;
  /** 백그라운드에 판단을 부탁합니다. 키가 없거나 답을 얻지 못했으면 그 까닭을 돌려줍니다. */
  judge(text: string): Promise<JudgeReply>;
  /** 지금 권해도 되는지. 유저가 이미 쓰기 시작했거나 보내지 않은 판정이 있으면 방해하지 않습니다. */
  quiet(): boolean;
  /** 보여 줄 인카운터가 바뀌었습니다. 화면을 맞춰 주세요. */
  changed(): void;
  load(roomId: string): Promise<unknown>;
  save(roomId: string, state: EncounterState): Promise<void>;
  /** 마지막 판단을 팝업이 볼 수 있게 적어 둡니다. 판단한 글은 넘기지 않습니다. */
  report?(status: EncounterStatus): void;
  now?: () => number;
}

/** 한 턴의 판단 결과 */
export interface TurnJudgement {
  judged: Judgement | null;
  by: JudgeSource;
  /** 판단 모델이 답하지 않아 기본 규칙이 대신했으면 그 까닭 */
  modelError?: ModelError;
}

/**
 * 백그라운드의 답과 답변의 문단으로 이 턴을 판단합니다.
 *   - 판단 모델이 답했으면 그 답을 따릅니다. 승부처가 아니라고 했으면 기본 규칙으로 다시 보지 않습니다.
 *   - 키가 없으면(nokey, off) 기본 규칙으로 판단합니다.
 *   - 키가 거절됐거나, 늦었거나, 실패했으면 그 턴은 기본 규칙이 대신합니다. 판단 모델을 쓰던 유저에게도 아무것도 뜨지 않는 것보다
 *     작은 알림이 낫고, 기본 규칙은 작게만 알리므로 틀려도 대화를 크게 끊지 않습니다.
 */
export function judgeTurn(reply: JudgeReply, lines: readonly ReplyLine[]): TurnJudgement {
  if (reply.ok) return { judged: judgeReply(reply.scores), by: 'model' };
  const judged = judgeLocal(lines);
  if (reply.reason === 'off' || reply.reason === 'nokey') return { judged, by: 'local' };
  return { judged, by: 'local', modelError: reply.reason };
}

export class EncounterWatch {
  private enabled = false;
  private roomId: string | null = null;
  private state: EncounterState = emptyEncounter();
  /** 방의 상태를 다 읽기 전에는 화면을 보지 않습니다. */
  private loaded = false;
  /** 받는 중인 모습을 본 턴. 방에 들어왔을 때 이미 있던 답변은 묻지 않습니다. */
  private liveTurnId: string | null = null;
  /** 다 받은 것처럼 보여, 잠시 그대로인지 기다리는 중인 답변(TurnView.tailKey) */
  private candidate: string | null = null;
  private timer: ReturnType<typeof setTimeout> | undefined;
  /** 판단을 기다리는 중인 답변(TurnView.tailKey) */
  private asking: string | null = null;
  /** 떠 있는 인카운터의 답변이 지금 화면의 마지막 답변인지 */
  private onScreen = false;
  private readonly ownWrites = new Set<string>();

  constructor(private readonly host: EncounterHost) {}

  /** 지금 화면에 보여 줄 인카운터. 없으면 null입니다. */
  current(): ActiveEncounter | null {
    return this.enabled && this.onScreen ? this.state.active : null;
  }

  setEnabled(on: boolean): void {
    if (on === this.enabled) return;
    this.enabled = on;
    this.cancelWaiting();
    // 끄면 떠 있던 것을 거둡니다. 넘긴 것으로 세지 않습니다.
    if (!on && this.state.active) this.finish('gone');
    else this.host.changed();
    if (on) this.observe();
  }

  async setRoom(roomId: string | null): Promise<void> {
    this.roomId = roomId;
    this.loaded = false;
    this.cancelWaiting();
    this.liveTurnId = null;
    this.onScreen = false;
    this.state = emptyEncounter();
    if (!roomId) return;
    const stored = await this.host.load(roomId);
    if (this.roomId !== roomId) return;
    this.state = normalizeEncounter(stored);
    this.loaded = true;
    this.observe();
  }

  /** 다른 탭에서 이 방의 상태가 바뀌었습니다. */
  onStored(key: string, value: unknown): void {
    if (!this.roomId || key !== encounterKey(this.roomId)) return;
    if (this.ownWrites.delete(JSON.stringify(value))) return;
    this.state = normalizeEncounter(value);
    this.observe();
    this.host.changed();
  }

  /** 화면이 바뀔 때마다 불립니다. 여러 번 불러도 결과가 같아야 합니다. */
  observe(): void {
    if (!this.enabled || !this.roomId || !this.loaded) return;
    const tail = readTail(this.host.doc);
    this.followActive(tail);
    if (tail.kind !== 'character') return this.clearCandidate();
    const turn = tail.turn;
    if (turn.generating) {
      this.liveTurnId = turn.id;
      return this.clearCandidate();
    }
    if (turn.id !== this.liveTurnId) return this.clearCandidate();
    if (this.candidate === turn.tailKey) return;
    this.clearCandidate();
    this.candidate = turn.tailKey;
    this.timer = setTimeout(() => this.settle(), SETTLE_MS);
  }

  /** 유저가 메시지를 보냈습니다. 떠 있던 인카운터는 여기서 끝납니다. */
  userSent(text: string): void {
    if (!this.state.active) return;
    this.finish(findVerdicts(text).length > 0 ? 'rolled' : 'ignored');
  }

  /** 유저가 주사위를 굴렸습니다. 떠 있던 인카운터를 바로 거두고 연출 제한을 처음으로 돌립니다. */
  rolled(): void {
    if (!this.enabled || !this.roomId || !this.loaded) return;
    if (endEncounter(this.state, 'rolled') === this.state) return;
    this.finish('rolled');
  }

  /** 넘기기를 눌렀습니다. 굴리지 않고 보낸 것과 같이 셉니다. */
  dismiss(): void {
    if (this.state.active) this.finish('ignored');
  }

  /* ---------- 안에서 쓰는 것 ---------- */

  /** 떠 있는 인카운터가 아직 마지막 답변의 것인지 확인하고, 아니면 거둡니다. */
  private followActive(tail: Tail): void {
    const active = this.state.active;
    if (!active) {
      this.onScreen = false;
      return;
    }
    if (tail.kind === 'empty') return; // 말풍선이 아직 그려지지 않았습니다.
    if (tail.kind === 'user') {
      // 보내는 순간을 놓쳤습니다(다른 기기에서 보냈거나 추천 답변을 눌렀습니다). 보낸 글을 보고 판단합니다.
      return this.finish(findVerdicts(tail.text).length > 0 ? 'rolled' : 'ignored');
    }
    if (tail.turn.tailKey === active.tailKey) {
      if (!this.onScreen) {
        this.onScreen = true;
        this.host.changed();
      }
      return;
    }
    // 답변을 다시 생성하는 중이면 잠깐 숨기고, 다른 답변으로 굳었으면 거둡니다.
    if (tail.turn.generating) {
      if (this.onScreen) {
        this.onScreen = false;
        this.host.changed();
      }
      return;
    }
    this.finish('gone');
  }

  private async settle(): Promise<void> {
    const waited = this.candidate;
    this.candidate = null;
    const roomId = this.roomId;
    const tail = readTail(this.host.doc);
    if (!waited || !roomId || !this.enabled || tail.kind !== 'character') return;
    const turn = tail.turn;
    if (turn.generating || turn.tailKey !== waited) return this.observe();

    const begun = beginTurn(this.state, { id: turn.id, tailKey: turn.tailKey });
    if (begun.state !== this.state) {
      this.state = begun.state;
      this.onScreen = false;
      void this.save();
      this.host.changed();
    }
    if (!begun.ask || turn.text === '' || !this.host.quiet()) return;

    this.asking = turn.tailKey;
    // 문단은 답을 기다리기 전에 읽어 둡니다. 기다리는 사이에 화면이 바뀔 수 있습니다.
    const lines = readTurnLines(this.host.doc, turn.id);
    const reply = await this.host.judge(turn.text);
    if (this.asking !== turn.tailKey || this.roomId !== roomId) return;
    this.asking = null;
    const { judged, by, modelError } = judgeTurn(reply, lines);
    // 기본 규칙은 연달아 두 턴 알리지 않습니다(core/encounter.ts의 localAllowed).
    const held = judged !== null && by === 'local' && !localAllowed(this.state);
    const at = (this.host.now ?? Date.now)();
    this.host.report?.({
      at,
      by,
      verdict: judged?.kind ?? 'none',
      ...(judged ? { level: judged.level } : {}),
      ...(modelError ? { modelError } : {}),
      ...(held ? { held } : {}),
    });
    if (!judged || held || !this.enabled) return;
    // 답을 기다리는 사이에 유저가 쓰기 시작했거나 답변이 바뀌었으면 띄우지 않습니다.
    const now = readTail(this.host.doc);
    if (now.kind !== 'character' || now.turn.tailKey !== turn.tailKey || !this.host.quiet()) return;
    this.state = raiseEncounter(this.state, { id: at.toString(36) + '-' + turn.id, ...judged, raisedAt: at, by });
    this.onScreen = this.state.active !== null;
    void this.save();
    this.host.changed();
  }

  private finish(how: 'rolled' | 'ignored' | 'gone'): void {
    this.state = endEncounter(this.state, how);
    this.onScreen = false;
    void this.save();
    this.host.changed();
  }

  private clearCandidate(): void {
    clearTimeout(this.timer);
    this.candidate = null;
  }

  private cancelWaiting(): void {
    this.clearCandidate();
    this.asking = null;
  }

  private async save(): Promise<void> {
    if (!this.roomId) return;
    this.ownWrites.add(JSON.stringify(this.state));
    await this.host.save(this.roomId, this.state);
  }
}

/** 백그라운드에 판단을 부탁합니다. 백그라운드에 닿지 못하면 실패(error)로 돌려줍니다. */
export async function askBackground(text: string): Promise<JudgeReply> {
  try {
    const message: ExtMessage = { type: 'encounter-judge', text };
    const reply = (await chrome.runtime.sendMessage(message)) as JudgeReply | undefined;
    return reply && typeof reply === 'object' && 'ok' in reply ? reply : { ok: false, reason: 'error' };
  } catch {
    return { ok: false, reason: 'error' };
  }
}
