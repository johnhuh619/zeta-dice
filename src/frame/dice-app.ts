import { answerById, cryptoRandomUint32, pickFor, rollFace, type RandomUint32 } from '../core/dice';
import {
  attachMessageKey,
  confirmSent,
  dropPending,
  emptyRoom,
  luckDayOf,
  normalizeRoom,
  recordForMessage,
  refillDaily,
  startRoll,
  type RoomState,
} from '../core/room-state';
import { isBlankAttempt } from '../core/verdict';
import { removeBadges, scanBadges, type FoundVerdict } from './badges';
import { ensureDiceButton, removeDiceButtons } from './dice-button';
import { insertVerdict } from './insert-verdict';
import { announceText, type PanelView, type ResultStatus } from './panel-view';
import { RollPanel, type PanelAction } from './roll-panel';
import { watchSends, type PendingVerdict } from './send-watch';
import { loadRoom, roomKey, saveRoom } from './storage';
import {
  OURS,
  findBottomDock,
  findTextarea,
  isSavedMessageKey,
  listMessageItems,
  messageIndex,
} from '../zeta/selectors';

type Mode = 'closed' | 'hint' | 'ready' | 'result';

const HINT_CLOSE_MS = 2400;

/**
 * 프레임 안의 익스텐션 동작을 묶는 곳입니다.
 * 방 상태(운, 대기 중인 판정)를 들고 있고, 버튼 누름, 굴림, 전송 확인, 화면 갱신을 처리합니다.
 * 규칙 자체는 core/의 순수 함수에 있고, 여기서는 그 결과를 화면과 저장소에 옮깁니다.
 */
export class DiceApp {
  private roomId: string | null = null;
  private room: RoomState = emptyRoom();
  private enabled = false;
  private mode: Mode = 'closed';
  private bet = false;
  private busy = false;
  private status: ResultStatus = 'present';
  private confirmDrop = false;
  private maxSeenIndex = -1;
  /** 전송은 확인했지만 아직 말풍선(data-key)과 잇지 못한 굴림 */
  private sentAwaitingKey: { rollId: string; verdict: string; afterIndex: number } | null = null;
  private hintTimer: ReturnType<typeof setTimeout> | undefined;
  /** 내가 저장한 값이 저장소 변경 알림으로 되돌아올 때 무시하려고 기억합니다. */
  private readonly ownWrites = new Set<string>();
  private readonly panel: RollPanel;

  constructor(
    private readonly doc: Document,
    private readonly random: RandomUint32 = cryptoRandomUint32,
  ) {
    this.panel = new RollPanel(doc, (action) => void this.onPanelAction(action));
    watchSends(doc, () => this.pendingVerdict(), (rollId) => void this.markSent(rollId, null));
    doc.addEventListener('pointerdown', (event) => this.onPointerDown(event), true);
    doc.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' && this.mode !== 'closed') this.close(true);
    }, true);
    doc.addEventListener('input', () => this.refreshPanel(), true);
  }

  /* ---------- 바깥에서 부르는 것 ---------- */

  setEnabled(on: boolean): void {
    this.enabled = on;
    this.sync();
  }

  async setRoom(roomId: string | null): Promise<void> {
    if (roomId === this.roomId) return;
    this.roomId = roomId;
    this.close(false);
    this.room = roomId ? await loadRoom(roomId) : emptyRoom();
    this.maxSeenIndex = -1;
    this.sentAwaitingKey = null;
    this.sync();
  }

  /** 다른 탭이나 팝업에서 저장소가 바뀌었을 때 */
  onStoredRoom(key: string, value: unknown): void {
    if (!this.roomId || key !== roomKey(this.roomId)) return;
    const json = JSON.stringify(value);
    if (this.ownWrites.delete(json)) return;
    this.room = normalizeRoom(value);
    this.refreshPanel();
    this.sync();
  }

  /** 화면이 바뀔 때마다 불립니다. 여러 번 불러도 결과가 같아야 합니다. */
  sync(): void {
    if (!this.enabled || !this.roomId) {
      this.teardown();
      return;
    }
    ensureDiceButton(this.doc, () => this.onPress(), this.mode !== 'closed');
    if (this.mode !== 'closed') {
      const dock = findBottomDock(this.doc);
      if (dock) this.panel.mount(dock);
      else this.panel.unmount();
    }
    const found = scanBadges(this.doc, (key) => recordForMessage(this.room, key));
    this.followMessages(found);
  }

  /* ---------- 버튼과 패널 ---------- */

  private onPress(): void {
    if (this.mode !== 'closed') {
      this.close(true);
      return;
    }
    this.refill();
    const textarea = findTextarea(this.doc);
    if (this.room.pending) {
      if (!this.busy) this.status = this.pendingStatus();
      this.open('result');
    } else if (!textarea) {
      return;
    } else if (isBlankAttempt(textarea.value) && !textarea.disabled) {
      this.open('hint');
      this.hintTimer = setTimeout(() => this.mode === 'hint' && this.close(false), HINT_CLOSE_MS);
    } else {
      this.open('ready');
    }
  }

  private async onPanelAction(action: PanelAction): Promise<void> {
    switch (action) {
      case 'close':
        return this.close(true);
      case 'toggle-bet':
        this.bet = !this.bet;
        return this.render();
      case 'roll':
        return this.roll();
      case 'reinsert':
        return this.reinsert();
      case 'ask-drop':
      case 'cancel-drop':
        this.confirmDrop = action === 'ask-drop';
        return this.render();
      case 'drop':
        this.room = dropPending(this.room, Date.now());
        this.confirmDrop = false;
        this.mode = 'ready';
        this.render();
        return this.save();
    }
  }

  private open(mode: Exclude<Mode, 'closed'>): void {
    const dock = findBottomDock(this.doc);
    if (!dock) return;
    clearTimeout(this.hintTimer);
    this.mode = mode;
    this.panel.mount(dock);
    this.render();
    ensureDiceButton(this.doc, () => this.onPress(), true);
    if (mode !== 'hint') this.panel.focusFirstAction();
  }

  private close(returnFocus: boolean): void {
    clearTimeout(this.hintTimer);
    if (this.mode === 'closed') return;
    this.mode = 'closed';
    this.confirmDrop = false;
    this.panel.unmount();
    if (this.enabled && this.roomId) ensureDiceButton(this.doc, () => this.onPress(), false);
    if (returnFocus) findTextarea(this.doc)?.focus({ preventScroll: true });
  }

  private onPointerDown(event: Event): void {
    if (this.mode === 'closed') return;
    const path = event.composedPath();
    const inside = path.some(
      (node) => node === this.panel.host || (node instanceof Element && node.localName === OURS.buttonHost),
    );
    if (!inside) this.close(false);
  }

  private view(): PanelView {
    const pending = this.room.pending;
    if (pending) {
      return { kind: 'result', pending, status: this.status, confirmDrop: this.confirmDrop, luck: this.room.luck };
    }
    if (this.mode === 'hint') return { kind: 'hint' };
    const textarea = findTextarea(this.doc);
    if (!textarea || textarea.disabled || textarea.readOnly) return { kind: 'blocked' };
    return {
      kind: 'ready',
      luck: this.room.luck,
      bet: this.bet && this.room.luck > 0,
      cursed: this.room.curse === true,
    };
  }

  private render(): void {
    if (this.mode !== 'closed') this.panel.render(this.view());
  }

  /** 입력창이 바뀌면(지문을 지웠거나 입력이 막혔으면) 패널 문구를 맞춥니다. */
  private refreshPanel(): void {
    if (this.mode === 'closed' || this.busy) return;
    if (this.room.pending) {
      const now = this.pendingStatus();
      const keepCurrent =
        (now === 'present' && this.status === 'inserted') ||
        ((this.status === 'copied' || this.status === 'manual') && now !== 'present');
      if (!keepCurrent) this.status = now;
    }
    this.render();
  }

  private pendingStatus(): ResultStatus {
    const pending = this.room.pending;
    const textarea = findTextarea(this.doc);
    if (!pending) return 'present';
    if (!textarea || textarea.disabled || textarea.readOnly) return 'blocked';
    return textarea.value.includes(answerById(pending.answerId).verdict) ? 'present' : 'missing';
  }

  /* ---------- 굴림 ---------- */

  private async roll(): Promise<void> {
    if (this.busy || this.room.pending || !this.roomId) return;
    const textarea = findTextarea(this.doc);
    if (!textarea || textarea.disabled || textarea.readOnly) return this.render();
    if (isBlankAttempt(textarea.value)) {
      this.mode = 'hint';
      return this.render();
    }
    this.refill();
    const bet = this.bet && this.room.luck > 0;
    // 운을 걸었거나 액운이 붙었으면 주사위를 둘 굴립니다. 둘이 겹치면 서로 지워져 하나만 굴립니다.
    const two = pickFor(bet, this.room.curse === true) !== 'one';
    const outcome = startRoll(this.room, {
      id: `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`,
      face: rollFace(this.random),
      ...(two ? { second: rollFace(this.random) } : {}),
      luckUsed: bet,
      rolledAt: Date.now(),
      afterIndex: this.currentMaxIndex(),
    });
    if (!outcome.ok) return this.render();

    // 결과는 연출 전에 먼저 저장합니다. 연출 중에 새로고침해도 다시 굴릴 수 없습니다.
    this.room = outcome.state;
    this.bet = false;
    this.busy = true;
    this.mode = 'result';
    this.status = 'inserting';
    this.confirmDrop = false;
    await this.save();

    await this.panel.playRoll(outcome.pending, prefersReducedMotion(this.doc));
    this.panel.render(this.view());
    this.panel.announce(announceText(outcome.pending));
    this.status = await insertVerdict(this.doc, answerById(outcome.pending.answerId).verdict);
    this.busy = false;
    this.render();
  }

  private async reinsert(): Promise<void> {
    const pending = this.room.pending;
    if (!pending || this.busy) return;
    this.busy = true;
    this.status = 'inserting';
    this.render();
    this.status = await insertVerdict(this.doc, answerById(pending.answerId).verdict);
    this.busy = false;
    this.render();
  }

  /* ---------- 전송 확인 ---------- */

  private pendingVerdict(): PendingVerdict | null {
    const pending = this.room.pending;
    if (!this.enabled || !pending) return null;
    return { rollId: pending.id, verdict: answerById(pending.answerId).verdict };
  }

  /**
   * 보조 신호: 굴린 시점보다 큰 data-index를 가진 내 말풍선에 그 지문이 나타났다면 전송된 것으로 봅니다.
   * 이미 다른 굴림과 이어진 말풍선은 지난 판정이므로 셈하지 않습니다.
   * 같은 지문을 여러 답이 함께 쓰므로 답이 아닌 지문 글자를 견줍니다.
   * 전송을 확인한 뒤에는 그 말풍선의 data-key를 굴림 기록에 이어 배지에 눈을 보여 줍니다.
   */
  private followMessages(found: FoundVerdict[]): void {
    this.maxSeenIndex = this.currentMaxIndex();
    const isFresh = (f: FoundVerdict, verdict: string, afterIndex: number) =>
      f.verdict === verdict && f.index > afterIndex && !recordForMessage(this.room, f.key);

    const pending = this.room.pending;
    if (pending && !this.busy) {
      const verdict = answerById(pending.answerId).verdict;
      const hit = found.find((f) => isFresh(f, verdict, pending.afterIndex));
      if (hit) void this.markSent(pending.id, hit.key);
    }
    const sent = this.sentAwaitingKey;
    if (sent) {
      const hit = found.find((f) => isFresh(f, sent.verdict, sent.afterIndex) && isSavedMessageKey(f.key));
      if (hit) {
        this.sentAwaitingKey = null;
        this.room = attachMessageKey(this.room, sent.rollId, hit.key);
        void this.save();
        scanBadges(this.doc, (key) => recordForMessage(this.room, key));
      }
    }
  }

  private async markSent(rollId: string, messageKey: string | null): Promise<void> {
    const pending = this.room.pending;
    if (!pending || pending.id !== rollId) return;
    this.room = confirmSent(this.room, rollId, Date.now());
    if (messageKey && isSavedMessageKey(messageKey)) {
      this.room = attachMessageKey(this.room, rollId, messageKey);
    } else {
      this.sentAwaitingKey = {
        rollId,
        verdict: answerById(pending.answerId).verdict,
        afterIndex: pending.afterIndex,
      };
    }
    if (this.mode === 'result') this.close(false);
    await this.save();
    this.sync();
  }

  /* ---------- 그 밖 ---------- */

  /** 하루의 첫 굴림 전에 운이 없으면 하나 채웁니다. 날짜가 그대로면 아무 일도 하지 않습니다. */
  private refill(): void {
    if (!this.roomId) return;
    const next = refillDaily(this.room, luckDayOf(Date.now()));
    if (next === this.room) return;
    this.room = next;
    void this.save();
  }

  private currentMaxIndex(): number {
    return listMessageItems(this.doc).reduce((max, item) => Math.max(max, messageIndex(item)), this.maxSeenIndex);
  }

  private async save(): Promise<void> {
    if (!this.roomId) return;
    this.ownWrites.add(JSON.stringify(this.room));
    await saveRoom(this.roomId, this.room);
  }

  /** 끄면 버튼, 패널, 배지를 모두 걷어 제타 화면을 원래대로 돌려놓습니다. */
  private teardown(): void {
    this.close(false);
    removeDiceButtons(this.doc);
    removeBadges(this.doc);
  }
}

function prefersReducedMotion(doc: Document): boolean {
  return doc.defaultView?.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
}
