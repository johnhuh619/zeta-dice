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
  type PendingRoll,
  type RoomState,
} from '../core/room-state';
import { toStageRoll, toStageState, type CanRoll } from '../core/stage-state';
import { isBlankAttempt } from '../core/verdict';
import type { RollReply } from '../messages';
import { removeBadges, scanBadges, type FoundVerdict } from './badges';
import { ensureDiceButton, removeDiceButtons } from './dice-button';
import { insertVerdict, removeVerdicts } from './insert-verdict';
import { announceText, type PanelView, type ResultStatus } from './panel-view';
import { RollPanel, type PanelAction } from './roll-panel';
import { watchSends, type PendingVerdict } from './send-watch';
import { NO_STAGE, type StageLink } from './stage-link';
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
  /** 바깥 페이지 여백의 주사위 판. 없으면 패널 안에서 굴립니다. */
  private stage: StageLink = NO_STAGE;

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
    doc.addEventListener('input', () => {
      this.refreshPanel();
      this.publish();
    }, true);
  }

  /* ---------- 바깥에서 부르는 것 ---------- */

  useStage(stage: StageLink): void {
    this.stage = stage;
    this.publish();
  }

  setEnabled(on: boolean): void {
    this.enabled = on;
    this.sync();
  }

  async setRoom(roomId: string | null): Promise<void> {
    if (roomId === this.roomId) return;
    this.roomId = roomId;
    this.close(false);
    this.bet = false;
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
      this.publish();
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
    this.publish();
  }

  /* ---------- 여백의 주사위 판 ---------- */

  /** 판에 지금 상태를 알립니다. 같은 상태면 통로가 걸러 냅니다. */
  publish(): void {
    const on = this.enabled && this.roomId !== null;
    this.stage.publish(on ? toStageState(this.room, { bet: this.bet, can: this.canRoll() }) : null);
  }

  /** 유저가 판을 눌러 굴렸습니다. 눈을 뽑아 돌려주고, 판의 연출이 끝나면 지문을 붙입니다. */
  async rollFromStage(): Promise<RollReply> {
    const pending = this.commitRoll();
    if (typeof pending === 'string') {
      this.explain(pending);
      return { ok: false, reason: pending };
    }
    clearTimeout(this.hintTimer);
    if (this.mode !== 'closed') {
      this.mode = 'result';
      this.panel.render({ kind: 'rolling', dice: pending.second === undefined ? 1 : 2 });
    }
    await this.save();
    void this.stage.played(pending.id).then(() => this.finishRoll(pending, true));
    return { ok: true, roll: toStageRoll(pending) };
  }

  /** 판에서 운 걸기를 눌렀습니다. */
  toggleBet(): void {
    if (this.busy || this.room.pending || this.room.luck < 1) return;
    this.bet = !this.bet;
    this.render();
    this.publish();
  }

  /** 굴릴 수 없을 때 판을 눌렀습니다. 이유를 패널로 알려 줍니다. */
  pokeFromStage(): void {
    if (!this.enabled || !this.roomId || this.busy) return;
    const can = this.room.pending ? 'pending' : this.canRoll();
    if (can !== 'ok') this.explain(can);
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
      this.openHint();
    } else {
      this.open('ready');
    }
  }

  private openHint(focus = true): void {
    this.open('hint', focus);
    this.hintTimer = setTimeout(() => this.mode === 'hint' && this.close(false), HINT_CLOSE_MS);
  }

  /** 굴리지 못한 이유를 패널로 보여 줍니다. 판에서 온 요청이므로 초점은 옮기지 않습니다. */
  private explain(reason: Exclude<CanRoll, 'ok'> | 'off'): void {
    if (reason === 'off' || this.busy) return;
    if (reason === 'blank') return this.openHint(false);
    if (reason === 'pending') this.status = this.pendingStatus();
    this.open(reason === 'pending' ? 'result' : 'ready', false);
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
        // 내려놓은 판정의 지문이 입력창에 남지 않게 걷어 냅니다.
        void removeVerdicts(this.doc).then(() => this.render());
        return this.save();
    }
  }

  private open(mode: Exclude<Mode, 'closed'>, focus = true): void {
    const dock = findBottomDock(this.doc);
    if (!dock) return;
    clearTimeout(this.hintTimer);
    this.mode = mode;
    this.panel.mount(dock);
    this.render();
    ensureDiceButton(this.doc, () => this.onPress(), true);
    if (focus && mode !== 'hint') this.panel.focusFirstAction();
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
    this.publish();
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

  private canRoll(): CanRoll {
    const textarea = findTextarea(this.doc);
    if (!textarea || textarea.disabled || textarea.readOnly) return 'blocked';
    return isBlankAttempt(textarea.value) ? 'blank' : 'ok';
  }

  /**
   * 굴릴 수 있으면 눈을 뽑아 방 상태에 적고 그 판정을 돌려줍니다. 굴릴 수 없으면 이유를 돌려줍니다.
   * 눈은 여기 한 곳에서만 뽑습니다. 패널의 굴리기 버튼도, 여백의 주사위 판도 이 함수를 거칩니다.
   */
  private commitRoll(): PendingRoll | Exclude<CanRoll, 'ok'> | 'off' {
    if (!this.enabled || !this.roomId) return 'off';
    if (this.busy || this.room.pending) return 'pending';
    const can = this.canRoll();
    if (can !== 'ok') return can;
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
    if (!outcome.ok) return 'pending';

    this.room = outcome.state;
    this.bet = false;
    this.busy = true;
    this.status = 'inserting';
    this.confirmDrop = false;
    return outcome.pending;
  }

  /** 패널의 굴리기 버튼 */
  private async roll(): Promise<void> {
    const pending = this.commitRoll();
    if (pending === 'blank') this.mode = 'hint';
    if (typeof pending === 'string') return pending === 'pending' || pending === 'off' ? undefined : this.render();
    this.mode = 'result';
    // 결과는 연출 전에 먼저 저장합니다. 연출 중에 새로고침해도 다시 굴릴 수 없습니다.
    await this.save();

    // 여백에 주사위 판이 있으면 거기서 굴리고, 없으면 패널 안에서 숫자를 굴립니다.
    this.panel.render({ kind: 'rolling', dice: pending.second === undefined ? 1 : 2 });
    const onStage = await this.stage.play(toStageRoll(pending));
    if (!onStage) await this.panel.playRoll(pending, prefersReducedMotion(this.doc));
    await this.finishRoll(pending, false);
  }

  /** 연출이 끝났습니다. 결과를 보여 주고 지문을 입력창에 붙입니다. */
  private async finishRoll(pending: PendingRoll, reopen: boolean): Promise<void> {
    // 연출을 기다리는 사이에 방이 바뀌었거나 판정이 사라졌으면 다른 방의 입력창에 붙이지 않습니다.
    if (this.room.pending?.id !== pending.id) {
      this.busy = false;
      return;
    }
    if (reopen && this.mode === 'closed') this.open('result', false);
    this.panel.render(this.view());
    this.panel.announce(announceText(pending));
    this.status = await insertVerdict(this.doc, answerById(pending.answerId).verdict);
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
    this.publish();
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
