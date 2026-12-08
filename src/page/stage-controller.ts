import type { CanRoll, StageRoll, StageState } from '../core/stage-state';
import type { ExtMessage, RollReply } from '../messages';

/**
 * 주사위 판의 동작을 정하는 곳입니다. 그리기는 StageView가, 눈을 뽑는 일은 채팅 프레임이 맡습니다.
 *
 * 누르면 주사위가 떠서 돌고, 누를 때마다 다시 빨라집니다. 누르기를 멈추면 프레임에 눈을 물어
 * 그 눈으로 떨어뜨려 멈춥니다. 도는 동안에는 어떤 눈도 정해져 있지 않으므로, 여러 번 누르는 것은
 * 다시 굴리는 느낌만 줄 뿐 눈을 골라 받는 수단이 되지 않습니다.
 * 눈이 정해진 뒤에는 프레임이 이미 저장했으므로 되돌릴 수 없습니다. 그 뒤의 누름은 연출을 건너뛸 뿐입니다.
 */

export interface StageView {
  /** 보이는 주사위 수를 맞춥니다. */
  setDice(count: 1 | 2): void;
  /** 굴리는 동안 판을 키우고, 끝나면 줄입니다. */
  setGrown(grown: boolean): void;
  /** 주사위를 한 번 튕깁니다. 처음이면 떠서 돌고, 도는 중이면 다시 빨라집니다. combo는 이번 굴림에서 몇 번째 누름인지입니다. */
  kick(combo: number): void;
  /** 그 눈으로 떨어뜨려 멈추고 결과를 보여 줍니다. 다 멎으면 끝납니다. */
  settle(roll: StageRoll): Promise<void>;
  /** 떨어지는 중이면 남은 연출을 건너뜁니다. */
  skip(): void;
  /** 연출 없이 그 굴림의 눈과 결과를 보여 줍니다. */
  show(roll: StageRoll): void;
  /** 보여 주던 결과를 지웁니다. */
  clearResult(): void;
  /** 돌던 주사위를 결과 없이 내려놓습니다. */
  putDown(): void;
  /** 굴릴 수 없을 때 눌렀습니다. 짧게 흔들어 알려 줍니다. */
  nudge(): void;
  /** 굴릴 수 없는 이유를 판 위에 한 줄로 잠깐 보여 줍니다. */
  hint(reason: Exclude<CanRoll, 'ok' | 'pending'>): void;
  /** 놓여 있는 주사위가 한 번 뜁니다. 이제 굴릴 수 있다는 신호입니다. */
  beckon(): void;
  /** 운, 액운, 여정 줄을 그립니다. null이면 판을 숨깁니다. */
  render(state: StageState | null): void;
}

export type Send = <T>(message: ExtMessage) => Promise<T | undefined>;

/** 마지막으로 누른 뒤 이만큼 쉬면 눈을 정합니다. */
export const SETTLE_AFTER_MS = 380;
/** 결과가 나온 직후의 누름은 받지 않습니다. 연타하던 손이 결과를 보기도 전에 지나치지 않게 합니다. */
export const AFTER_RESULT_QUIET_MS = 450;
/** 결과를 보여 준 뒤 판이 다시 작아지기까지 */
export const SHRINK_AFTER_MS = 1400;
/** 패널에서 굴렸을 때 판이 먼저 도는 시간 */
export const PANEL_SPIN_MS = 460;
/** 주사위가 한 번 뛴 뒤 이만큼은 다시 뛰지 않습니다. 글을 지웠다 다시 써도 연달아 뛰지 않습니다. */
export const BECKON_QUIET_MS = 1200;

/** idle: 놓여 있음 · spinning: 떠서 도는 중 · asking: 프레임에 눈을 묻는 중 · settling: 눈이 정해져 멎는 중 */
type Phase = 'idle' | 'spinning' | 'asking' | 'settling';

export class StageController {
  private state: StageState | null = null;
  private phase: Phase = 'idle';
  private presses = 0;
  private resultAt = Number.NEGATIVE_INFINITY;
  private beckonedAt = Number.NEGATIVE_INFINITY;
  private settleTimer: ReturnType<typeof setTimeout> | undefined;
  private shrinkTimer: ReturnType<typeof setTimeout> | undefined;

  constructor(
    private readonly view: StageView,
    private readonly send: Send,
    private readonly now: () => number = () => performance.now(),
  ) {}

  /** 프레임이 방의 상태를 알려 왔습니다. null이면 판을 걷습니다. */
  setState(state: StageState | null): void {
    const was = this.state;
    this.state = state;
    this.view.render(state);
    if (!state) {
      this.reset();
      return;
    }
    if (this.phase !== 'idle') return;
    this.showRest(state);
    // 시도를 쓰기 시작해 굴릴 수 있게 된 순간, 주사위가 한 번 뛰어 알려 줍니다.
    const opened = was !== null && (was.can === 'blank' || was.can === 'blocked') && state.can === 'ok';
    if (opened && this.now() - this.beckonedAt >= BECKON_QUIET_MS) {
      this.beckonedAt = this.now();
      this.view.beckon();
    }
  }

  /** 유저가 판을 눌렀습니다. */
  press(): void {
    const state = this.state;
    if (!state || this.phase === 'asking') return;
    if (this.phase === 'settling') return this.view.skip();
    if (this.phase === 'idle') {
      if (this.now() - this.resultAt < AFTER_RESULT_QUIET_MS) return;
      if (state.can !== 'ok') {
        this.view.nudge();
        // 이유는 누른 자리에서 알려 줍니다. 판정이 걸려 있을 때만 프레임이 입력창 위의 띠를 강조합니다.
        if (state.can === 'pending') void this.send({ type: 'stage-poke' });
        else this.view.hint(state.can);
        return;
      }
      this.view.clearResult();
      this.view.setDice(state.dice);
      this.view.setGrown(true);
    }
    this.phase = 'spinning';
    this.presses += 1;
    this.view.kick(this.presses);
    clearTimeout(this.shrinkTimer);
    clearTimeout(this.settleTimer);
    this.settleTimer = setTimeout(() => void this.ask(), SETTLE_AFTER_MS);
  }

  /**
   * 프레임의 패널에서 굴렸습니다. 판이 잠깐 돌다가 그 눈으로 멈춥니다.
   * 판이 맡을 수 없으면 false를 돌려주고, 프레임이 패널 안에서 굴립니다.
   */
  playFromPanel(roll: StageRoll): boolean {
    if (!this.state || this.phase === 'asking' || this.phase === 'settling') return false;
    clearTimeout(this.settleTimer);
    clearTimeout(this.shrinkTimer);
    const spinning = this.phase === 'spinning';
    this.phase = 'settling';
    this.view.clearResult();
    this.view.setDice(roll.faces.length === 2 ? 2 : 1);
    this.view.setGrown(true);
    if (spinning) {
      void this.play(roll);
    } else {
      this.view.kick(1);
      setTimeout(() => this.phase === 'settling' && this.view.kick(2), PANEL_SPIN_MS / 2);
      setTimeout(() => this.phase === 'settling' && void this.play(roll), PANEL_SPIN_MS);
    }
    return true;
  }

  private async ask(): Promise<void> {
    this.phase = 'asking';
    const reply = await this.send<RollReply>({ type: 'stage-roll' });
    if (this.phase !== 'asking') return; // 답을 기다리는 사이 판이 걷혔습니다.
    if (!reply?.ok) {
      // 그 사이 굴릴 수 없게 됐습니다(입력창을 비웠거나 프레임이 사라짐).
      this.view.putDown();
      if (reply && (reply.reason === 'blank' || reply.reason === 'blocked')) this.view.hint(reply.reason);
      this.toIdle();
      return;
    }
    await this.play(reply.roll);
  }

  private async play(roll: StageRoll): Promise<void> {
    this.phase = 'settling';
    this.view.setDice(roll.faces.length === 2 ? 2 : 1);
    await this.view.settle(roll);
    if (this.phase !== 'settling') return;
    this.resultAt = this.now();
    void this.send({ type: 'stage-played', rollId: roll.id });
    this.toIdle();
  }

  private toIdle(): void {
    this.phase = 'idle';
    this.presses = 0;
    clearTimeout(this.shrinkTimer);
    this.shrinkTimer = setTimeout(() => this.view.setGrown(false), SHRINK_AFTER_MS);
    // 연출하는 동안 도착한 상태를 이제 반영합니다.
    if (this.state) this.showRest(this.state);
  }

  /** 놓여 있는 판의 모습: 보내지 않은 판정이 있으면 그 눈을, 없으면 다음에 굴릴 주사위 수를 보여 줍니다. */
  private showRest(state: StageState): void {
    if (state.pending) {
      this.view.setDice(state.pending.faces.length === 2 ? 2 : 1);
      this.view.show(state.pending);
    } else {
      this.view.setDice(state.dice);
      this.view.clearResult();
    }
  }

  private reset(): void {
    clearTimeout(this.settleTimer);
    clearTimeout(this.shrinkTimer);
    if (this.phase !== 'idle') this.view.putDown();
    this.phase = 'idle';
    this.presses = 0;
    this.view.setGrown(false);
  }
}
