import { answerById, cryptoRandomUint32, diceCount, pickFor, rollFace, type RandomUint32 } from '../core/dice';
import { ENCOUNTER_STATUS_KEY } from '../core/encounter';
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
import type { CanRoll } from '../contract/stage-dto';
import { toStageRoll, toStageState } from '../core/stage-map';
import { isBlankAttempt } from '../core/verdict';
import type { RollReply } from '../contract/messages';
import { ENCOUNTER_FX_SKIP_WINDOW_MS } from '../contract/timing';
import { removeBadges, scanBadges, type FoundVerdict } from './badges';
import { ensureDiceButton, removeDiceButtons } from './dice-button';
import { EncounterWatch, askBackground, encounterKey } from './encounter-watch';
import { insertVerdict, removeVerdicts } from './insert-verdict';
import { announceText, type PanelView, type ResultStatus } from './panel-view';
import { ResultStrip, type StripAction } from './result-strip';
import { RollPanel, type PanelAction } from './roll-panel';
import { SceneWatch } from './scene-watch';
import { watchAnySend, watchSends, type PendingVerdict } from './send-watch';
import { NO_STAGE, type StageLink } from './stage-link';
import { loadRoom, loadValue, roomKey, saveRoom, saveValue } from './storage';
import { prefersReducedMotion } from '../ui/motion';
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
 * 인카운터의 등장 연출이 지나가는 시간. 그사이에 채팅 칸을 누르거나 쓰기 시작하면 연출을 바로 끝냅니다.
 * 연출은 판(바깥 페이지)이 틀므로 길이는 판과 함께 보는 값에서 가져옵니다(contract/timing.ts).
 */
const FX_WINDOW_MS = ENCOUNTER_FX_SKIP_WINDOW_MS;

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
  /** 굴림의 연출이 아직 끝나지 않았습니다. 그동안에는 띠에 결과를 먼저 보여 주지 않습니다. */
  private rolling = false;
  private status: ResultStatus = 'present';
  private confirmDrop = false;
  private maxSeenIndex = -1;
  /** 전송은 확인했지만 아직 말풍선(data-key)과 잇지 못한 굴림 */
  private sentAwaitingKey: { rollId: string; verdict: string; afterIndex: number } | null = null;
  private hintTimer: ReturnType<typeof setTimeout> | undefined;
  /** 내가 저장한 값이 저장소 변경 알림으로 되돌아올 때 무시하려고 기억합니다. */
  private readonly ownWrites = new Set<string>();
  private readonly panel: RollPanel;
  /** 판이 굴림을 보여 준 뒤 입력창 위에 남는 한 줄 띠 */
  private readonly strip: ResultStrip;
  /** 바깥 페이지 여백의 주사위 판. 없으면 패널 안에서 굴립니다. */
  private stage: StageLink = NO_STAGE;
  /** 팝업의 인카운터 스위치. 저장소를 읽기 전에는 꺼 두고, 저장된 값이 없으면 켭니다(main.ts). */
  private encounterOn = false;
  /** 캐릭터의 답변이 승부처인지 물어보고 인카운터를 띄우는 곳 */
  private readonly encounter: EncounterWatch;
  private shownEncounterId: string | null = null;
  private fxUntil = 0;
  /** 여백의 장면에 넘길 것(상대의 그림과 말, 내 시도, 테마와 설정) */
  private readonly scene: SceneWatch;

  constructor(
    private readonly doc: Document,
    private readonly random: RandomUint32 = cryptoRandomUint32,
  ) {
    this.panel = new RollPanel(doc, (action) => void this.onPanelAction(action));
    this.strip = new ResultStrip(doc, (action) => this.onStripAction(action));
    this.encounter = new EncounterWatch({
      doc,
      judge: askBackground,
      // 유저가 이미 쓰기 시작했거나 보내지 않은 판정이 있으면 권하지 않습니다.
      quiet: () => !this.busy && !this.room.pending && isBlankAttempt(findTextarea(doc)?.value ?? ''),
      changed: () => this.onEncounterChanged(),
      load: (roomId) => loadValue(encounterKey(roomId)),
      save: (roomId, state) => saveValue(encounterKey(roomId), state),
      report: (status) => void saveValue(ENCOUNTER_STATUS_KEY, status),
    });
    this.scene = new SceneWatch({
      doc,
      load: async (keys) => {
        const values = await Promise.all(keys.map((key) => loadValue(key)));
        return Object.fromEntries(keys.map((key, i) => [key, values[i]]));
      },
      changed: () => this.publish(),
    });
    watchSends(doc, () => this.pendingVerdict(), (rollId) => void this.markSent(rollId, null));
    watchAnySend(doc, (text) => this.encounter.userSent(text));
    doc.addEventListener('pointerdown', (event) => {
      this.skipFx();
      this.onPointerDown(event);
    }, true);
    doc.addEventListener('keydown', (event) => {
      this.skipFx();
      // 판이 굴림을 창 전체로 띄워 둔 동안에는 키를 누르면 닫히게 판에 알립니다.
      this.stage.fullKey?.(event);
      if (event.key === 'Escape' && this.mode !== 'closed') this.close(true);
    }, true);
    doc.addEventListener('input', () => {
      this.refreshPanel();
      this.syncStrip();
      this.scene.typed();
      this.publish();
    }, true);
    // 입력창에서 손을 떼면(판이나 굴리기 버튼을 누르면) 써 둔 시도를 기다리지 않고 판에 보냅니다.
    doc.addEventListener('focusout', () => this.scene.flush(), true);
    doc.defaultView?.addEventListener('blur', () => this.scene.flush());
  }

  /* ---------- 바깥에서 부르는 것 ---------- */

  useStage(stage: StageLink): void {
    this.stage = stage;
    this.publish();
  }

  setEnabled(on: boolean): void {
    this.enabled = on;
    this.encounter.setEnabled(on && this.encounterOn);
    this.sync();
  }

  /** 팝업에서 인카운터를 켜거나 껐습니다. */
  setEncounterEnabled(on: boolean): void {
    this.encounterOn = on;
    this.encounter.setEnabled(this.enabled && on);
  }

  async setRoom(roomId: string | null): Promise<void> {
    if (roomId === this.roomId) return;
    this.roomId = roomId;
    this.close(false);
    this.strip.unmount();
    this.bet = false;
    this.room = roomId ? await loadRoom(roomId) : emptyRoom();
    this.maxSeenIndex = -1;
    this.sentAwaitingKey = null;
    await this.encounter.setRoom(roomId);
    await this.scene.setRoom(roomId);
    this.sync();
  }

  /** 다른 탭이나 팝업에서 저장소가 바뀌었을 때 */
  onStoredRoom(key: string, value: unknown): void {
    this.encounter.onStored(key, value);
    this.scene.onStored(key, value);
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
    this.syncButton();
    if (this.mode !== 'closed') {
      const dock = findBottomDock(this.doc);
      if (dock) this.panel.mount(dock);
      else this.panel.unmount();
    }
    const found = scanBadges(this.doc, (key) => recordForMessage(this.room, key));
    this.followMessages(found);
    this.encounter.observe();
    this.scene.observe();
    this.syncStrip();
    this.publish();
  }

  /* ---------- 여백의 주사위 판 ---------- */

  /** 판에 지금 상태를 알립니다. 같은 상태면 통로가 걸러 냅니다. */
  publish(): void {
    const on = this.enabled && this.roomId !== null;
    this.stage.publish(
      on
        ? toStageState(this.room, {
            bet: this.bet,
            can: this.canRoll(),
            encounter: this.encounter.current(),
            scene: this.scene.current(),
          })
        : null,
    );
  }

  /** 판에서 인카운터의 넘기기를 눌렀습니다. */
  dismissEncounter(): void {
    this.encounter.dismiss();
  }

  /** 보여 줄 인카운터가 생겼거나 사라졌습니다. 버튼의 점과 판을 맞춥니다. */
  private onEncounterChanged(): void {
    const now = this.encounter.current();
    if (now && now.id !== this.shownEncounterId && now.fx) this.fxUntil = now.raisedAt + FX_WINDOW_MS;
    this.shownEncounterId = now?.id ?? null;
    if (this.enabled && this.roomId) this.syncButton();
    this.publish();
  }

  /** 등장 연출이 지나가는 동안 채팅 칸을 누르거나 키를 누르면 연출을 바로 끝냅니다. */
  private skipFx(): void {
    if (Date.now() >= this.fxUntil) return;
    this.fxUntil = 0;
    this.stage.skipFx();
  }

  private syncButton(): void {
    const encounter = this.encounter.current();
    ensureDiceButton(this.doc, () => this.onPress(), this.mode !== 'closed', encounter ? { kind: encounter.kind, level: encounter.level } : null);
  }

  /**
   * 유저가 판을 눌러 굴렸습니다. 눈을 뽑아 돌려주고, 판의 연출이 끝나면 지문을 붙입니다.
   * 굴리지 못한 이유는 판이 누른 자리에서 알려 주므로 여기서는 패널을 열지 않습니다.
   */
  async rollFromStage(): Promise<RollReply> {
    const pending = this.commitRoll();
    if (typeof pending === 'string') return { ok: false, reason: pending };
    clearTimeout(this.hintTimer);
    // 굴림은 판에서 보여 줍니다. 열려 있던 패널은 닫습니다.
    this.close(false);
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

  /** 보내지 않은 판정이 있는데 판을 눌렀습니다. 입력창 위의 띠를 한 번 밝혀, 이 메시지를 먼저 보내야 한다고 알려 줍니다. */
  pokeFromStage(): void {
    if (!this.enabled || !this.roomId || this.busy || !this.room.pending) return;
    this.syncStrip();
    if (this.strip.isShown) this.strip.flash();
  }

  /**
   * 입력창 위의 띠를 지금 상태에 맞춥니다. 띠는 여백에 판이 있고, 보내지 않은 판정이 있고,
   * 패널이 닫혀 있을 때만 보입니다. 판이 없는 좁은 화면에서는 예전처럼 패널이 결과를 보여 줍니다.
   */
  syncStrip(): void {
    const pending = this.room.pending;
    const dock = findBottomDock(this.doc);
    const show =
      this.enabled && this.roomId !== null && pending !== null && !this.rolling && this.mode === 'closed' && this.stage.isReady();
    if (!show || !pending || !dock) return this.strip.unmount();
    this.strip.mount(dock);
    this.strip.render(pending, this.stripStatus());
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

  private openHint(): void {
    this.open('hint');
    this.hintTimer = setTimeout(() => this.mode === 'hint' && this.close(false), HINT_CLOSE_MS);
  }

  /** 띠를 눌렀습니다. 다시 붙이기는 바로 하고, 나머지는 결과 패널을 엽니다(내려놓기는 패널에서 한 번 더 확인합니다). */
  private onStripAction(action: StripAction): void {
    if (!this.room.pending) return;
    if (action === 'reinsert') return void this.reinsert();
    if (!this.busy) this.status = this.stripStatus();
    this.confirmDrop = action === 'ask-drop';
    this.open('result');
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
    this.syncButton();
    if (focus && mode !== 'hint') this.panel.focusFirstAction();
  }

  private close(returnFocus: boolean): void {
    clearTimeout(this.hintTimer);
    if (this.mode === 'closed') return;
    this.mode = 'closed';
    this.confirmDrop = false;
    this.panel.unmount();
    if (this.enabled && this.roomId) this.syncButton();
    if (returnFocus) findTextarea(this.doc)?.focus({ preventScroll: true });
    this.syncStrip();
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
    this.syncStrip();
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

  /** 띠에 보일 지문의 상태. 패널이 닫혀 있어도 입력창을 보고 그때그때 정합니다. */
  private stripStatus(): ResultStatus {
    if (this.busy) return 'inserting';
    const now = this.pendingStatus();
    // 붙이지 못해 복사해 둔 지문은 유저가 직접 붙여넣기 전까지 그 상태로 둡니다.
    if ((this.status === 'copied' || this.status === 'manual') && now !== 'present') return this.status;
    return now;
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
    // 상대와 내가 하나씩 굴립니다. 운을 걸면 내 쪽에, 액운이 붙었으면 상대 쪽에 하나 더 굴립니다.
    // 둘이 겹치면 서로 지워져 하나씩만 굴립니다. 눈은 상대의 주사위부터 뽑습니다(판의 faces 순서와 같음).
    const count = diceCount(pickFor(bet, this.room.curse === true));
    const foe = Array.from({ length: count.foe }, () => rollFace(this.random));
    const face = rollFace(this.random);
    const second = count.me === 2 ? rollFace(this.random) : undefined;
    // 큰 승부인지와 그 종류를 기록하려고, 인카운터를 거두기 전에 떠 있었는지 읽어 둡니다. 판이 종류의 색으로 굴림을 엽니다.
    const active = this.encounter.current();
    const outcome = startRoll(this.room, {
      id: `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`,
      foe,
      face,
      ...(second === undefined ? {} : { second }),
      luckUsed: bet,
      encounter: active !== null,
      ...(active ? { encounterKind: active.kind } : {}),
      rolledAt: Date.now(),
      afterIndex: this.currentMaxIndex(),
    });
    if (!outcome.ok) return 'pending';

    this.room = outcome.state;
    this.bet = false;
    this.busy = true;
    this.rolling = true;
    this.status = 'inserting';
    this.confirmDrop = false;
    // 굴렸으면 인카운터에 응한 것입니다. 판의 낱말과 빛, 버튼의 점을 거두고 연출 제한을 처음으로 돌립니다.
    this.encounter.rolled();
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

    // 여백에 주사위 판이 있으면 패널을 닫고 거기서 굴립니다. 초점은 입력창으로 돌려 바로 보낼 수 있게 합니다.
    let onStage = false;
    if (this.stage.isReady()) {
      this.close(true);
      onStage = await this.stage.play(toStageRoll(pending));
    }
    // 판이 없거나 맡지 못했으면 패널 안에서 숫자를 굴립니다.
    if (!onStage) {
      this.showRolling(pending);
      await this.panel.playRoll(pending, prefersReducedMotion(this.doc.defaultView));
    }
    await this.finishRoll(pending, onStage);
  }

  /** 패널에 굴리는 중인 화면을 띄웁니다. 닫혀 있었으면 결과를 먼저 보이지 않게 이 화면으로 엽니다. */
  private showRolling(pending: PendingRoll): void {
    const dock = findBottomDock(this.doc);
    if (this.mode === 'closed') {
      if (!dock) return;
      this.mode = 'result';
      this.panel.mount(dock);
      this.syncButton();
    }
    this.panel.render({ kind: 'rolling' });
  }

  /**
   * 연출이 끝났습니다. 결과를 보여 주고 지문을 입력창에 붙입니다.
   * 여백의 판이 굴림을 보여 줬으면(onStage) 결과는 판과 입력창 위의 띠에만 둡니다. 패널은 유저가 열 때만 엽니다.
   */
  private async finishRoll(pending: PendingRoll, onStage: boolean): Promise<void> {
    this.rolling = false;
    // 연출을 기다리는 사이에 방이 바뀌었거나 판정이 사라졌으면 다른 방의 입력창에 붙이지 않습니다.
    if (this.room.pending?.id !== pending.id) {
      this.busy = false;
      this.syncStrip();
      return;
    }
    const quiet = onStage && this.stage.isReady();
    if (quiet) this.close(false);
    else if (this.mode === 'closed') this.open('result', false);
    this.render();
    if (quiet) this.strip.announce(announceText(pending));
    else this.panel.announce(announceText(pending));
    this.status = await insertVerdict(this.doc, answerById(pending.answerId).verdict);
    this.busy = false;
    // 지문을 붙이지 못했으면 복사할 문장을 보여 줘야 하므로 패널을 엽니다.
    const failed = this.status === 'copied' || this.status === 'manual';
    if (quiet && failed && this.mode === 'closed' && this.room.pending?.id === pending.id) this.open('result', false);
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
    this.syncStrip();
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
    this.strip.unmount();
    removeDiceButtons(this.doc);
    removeBadges(this.doc);
  }
}

