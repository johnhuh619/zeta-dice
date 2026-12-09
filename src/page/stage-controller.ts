import type { EncounterKind } from '../core/encounter-kinds';
import type { CanRoll, DieSide, FullMode, StageRoll, StageScene, StageState } from '../contract/stage-dto';
import { prefersReducedMotion } from '../ui/motion';
import type { FramePort } from './frame-port';
import { SETTLE_HOLD_MS } from './stage-timing';

/**
 * 주사위 판의 동작을 정하는 곳입니다. 그리기는 StageView가, 눈을 뽑는 일은 채팅 프레임이 맡습니다.
 *
 * 누르면 주사위가 떠서 돌고, 누를 때마다 다시 빨라집니다. 누르기를 멈추면 프레임에 눈을 물어
 * 그 눈으로 떨어뜨려 멈춥니다. 도는 동안에는 어떤 눈도 정해져 있지 않으므로, 여러 번 누르는 것은
 * 다시 굴리는 느낌만 줄 뿐 눈을 골라 받는 수단이 되지 않습니다.
 * 눈이 정해진 뒤에는 프레임이 이미 저장했으므로 되돌릴 수 없습니다. 그 뒤의 누름은 연출을 건너뛸 뿐입니다.
 *
 * 전체 화면: 설정(장면의 full)에 따라 굴림을 창 전체로 띄웁니다. 결과가 나오고 조금 지나면 스스로 닫히고,
 * 결과를 본 뒤 누르거나 키를 누르면 바로 닫힙니다. 닫히면 여백의 작은 판으로 돌아가 결과를 남깁니다.
 * 움직임 줄이기를 켠 사람에게는 쓰지 않고 여백에서 굴립니다.
 *
 * 전체 화면이 열리면 먼저 도입을 봅니다. 상대의 말이 말풍선에 한 글자씩 써지고, 내 시도도 한 글자씩 써진 뒤 한 번 빛나고, 잠깐 쉽니다.
 * 그동안 주사위는 떠서 돌며 기다립니다. 눈이 먼저 정해져도 도입이 끝나기 전에는 던지지 않습니다(holding).
 * 도입 중의 누름은 도입을 건너뛰지 않고 주사위를 다시 빠르게 돌릴 뿐입니다. 키를 누르면 도입을 끊고 결과가 나오자마자 닫습니다.
 *
 * 연출 길이 약속: 프레임은 연출이 끝났다는 소식(played)을 받은 뒤에 지문을 붙입니다. 판은 굴림을 맡을 때마다 연출이 얼마나 걸릴지(holdMs)
 * 함께 알려, 연출이 길어져도 프레임이 먼저 지문을 붙이지 않게 합니다.
 */

export interface StageView {
  /** 판 위의 주사위와 그 주인을 맞춥니다. 상대의 주사위가 앞, 내 주사위가 뒤입니다. */
  setLineup(sides: DieSide[]): void;
  /** 굴리는 동안 판을 키우고 여백에 장면(배경, 상대 그림)을 띄웁니다. 끝나면 줄입니다. */
  setGrown(grown: boolean): void;
  /** 굴림을 창 전체로 띄우거나 닫습니다. 열 때 말풍선을 채울 장면을 넘길 수 있고, 넘기지 않으면 마지막 render의 장면을 씁니다. */
  setFull(full: boolean, scene?: StageScene | null): void;
  /**
   * 이번 굴림이 인카운터에서 시작했으면 그 종류를 알립니다(아니면 null). 판을 키우거나 전체 화면을 열기 전에 부릅니다.
   * 와이드에서는 전환 띠를 그 색으로 칠하고 종류 명판을 한 번 찍으며, 도입을 그만큼 늦춥니다. 우측에서는 판 모서리의 장식이 한 번 빛납니다.
   */
  encounterRoll(kind: EncounterKind | null): void;
  /** 막 연 전체 화면의 도입(상대의 말, 내 시도, 내 말풍선의 빛남, 쉼)을 시작하고 그 길이(ms)를 돌려줍니다. 보여 줄 것이 없으면 0입니다. */
  intro(): number;
  /** 도입을 끊고 남은 글을 한 번에 보여 줍니다. */
  endIntro(): void;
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
  /** 운, 액운, 여정 줄, 장면을 그립니다. null이면 판을 숨깁니다. */
  render(state: StageState | null): void;
}

/** 마지막으로 누른 뒤 이만큼 쉬면 눈을 정합니다. */
export const SETTLE_AFTER_MS = 380;
/** 결과가 나온 직후의 누름은 받지 않습니다. 연타하던 손이 결과를 보기도 전에 지나치지 않게 합니다. */
export const AFTER_RESULT_QUIET_MS = 450;
/** 결과를 보여 준 뒤 판이 다시 작아지기까지 */
export const SHRINK_AFTER_MS = 1400;
/** 전체 화면에서 결과를 보여 준 뒤 스스로 닫히기까지 */
export const FULL_HOLD_MS = 2100;
/**
 * 멎는 동안의 누름이 마지막 누름에서 이만큼 안이면 연타하던 손으로 봅니다. 그 누름은 연출만 건너뛰고 전체 화면을 닫지 않습니다.
 * 이보다 늦은 누름은 "그만 보겠다"는 뜻으로 보고, 결과가 나오면 바로 닫습니다.
 */
export const MASH_GRACE_MS = 800;
/** 패널에서 굴렸을 때 판이 먼저 도는 시간 */
export const PANEL_SPIN_MS = 460;
/** 주사위가 한 번 뛴 뒤 이만큼은 다시 뛰지 않습니다. 글을 지웠다 다시 써도 연달아 뛰지 않습니다. */
export const BECKON_QUIET_MS = 1200;

/** 이 굴림을 전체 화면으로 띄울지. always는 매번, off는 쓰지 않음입니다. 움직임 줄이기를 켰으면 쓰지 않습니다. */
export function wantsFull(mode: FullMode, reducedMotion: boolean): boolean {
  if (reducedMotion) return false;
  return mode === 'always';
}

/**
 * idle: 놓여 있음 · spinning: 떠서 도는 중 · asking: 프레임에 눈을 묻는 중
 * holding: 눈은 정해졌지만 도입이 끝나기를 기다리며 떠서 도는 중 · settling: 눈이 정해져 멎는 중
 */
type Phase = 'idle' | 'spinning' | 'asking' | 'holding' | 'settling';

export class StageController {
  private state: StageState | null = null;
  private phase: Phase = 'idle';
  private presses = 0;
  private resultAt = Number.NEGATIVE_INFINITY;
  private beckonedAt = Number.NEGATIVE_INFINITY;
  private pressedAt = Number.NEGATIVE_INFINITY;
  /** 지금 전체 화면인지 */
  private full = false;
  /** 이번 굴림을 연 인카운터의 종류 */
  private rollKind: EncounterKind | null = null;
  /** 멎는 동안 닫아 달라는 누름이 있었는지. 결과가 나오면 기다리지 않고 닫습니다. */
  private closeWhenDone = false;
  /** 굴림마다 하나씩 늘어납니다. 늦게 도착한 타이머가 다음 굴림을 건드리지 않게 합니다. */
  private turn = 0;
  private settleTimer: ReturnType<typeof setTimeout> | undefined;
  private shrinkTimer: ReturnType<typeof setTimeout> | undefined;
  private fullTimer: ReturnType<typeof setTimeout> | undefined;
  private introTimer: ReturnType<typeof setTimeout> | undefined;
  /** 도입이 끝나면 부를 것. 도입 중이 아니면 null입니다. */
  private introEnd: (() => void) | null = null;
  private introDone: Promise<void> = Promise.resolve();
  /** 도입이 끝나는 때(now 기준). 도입 중이 아니면 음의 무한대입니다. */
  private introUntil = Number.NEGATIVE_INFINITY;
  /** 패널에서 굴린 눈을 받아 판이 먼저 도는 것이 끝나는 때(now 기준) */
  private spinUntil = Number.NEGATIVE_INFINITY;

  constructor(
    private readonly view: StageView,
    private readonly frame: FramePort,
    private readonly now: () => number = () => performance.now(),
    private readonly reducedMotion: () => boolean = () => prefersReducedMotion(),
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
    if (opened && !this.full && this.now() - this.beckonedAt >= BECKON_QUIET_MS) {
      this.beckonedAt = this.now();
      this.view.beckon();
    }
  }

  /** 지금 전체 화면인지 */
  isFull(): boolean {
    return this.full;
  }

  /**
   * 지금 굴림의 연출이 끝나기까지 판이 예상하는 길이(ms). 던질 수 있게 되기까지(남은 도입, 패널 굴림의 첫 돌기)에
   * 던짐과 결과 연출(SETTLE_HOLD_MS)을 더합니다. 프레임은 이 값에 여유를 더해 연출이 끝났다는 소식을 기다립니다.
   */
  holdMs(): number {
    const now = this.now();
    return Math.max(0, this.introUntil - now, this.spinUntil - now) + SETTLE_HOLD_MS;
  }

  /** 유저가 판을 눌렀습니다. 전체 화면에서는 화면 어디를 눌러도 여기로 옵니다. */
  press(): void {
    const state = this.state;
    if (!state || this.phase === 'asking') return;
    const now = this.now();
    if (this.phase === 'holding') {
      // 도입을 기다리는 동안의 누름은 주사위를 다시 빠르게 돌릴 뿐입니다.
      this.presses += 1;
      this.pressedAt = now;
      this.view.kick(this.presses);
      return;
    }
    if (this.phase === 'settling') {
      this.view.skip();
      if (this.full && now - this.pressedAt >= MASH_GRACE_MS) this.closeWhenDone = true;
      this.pressedAt = now;
      return;
    }
    if (this.phase === 'idle') {
      if (now - this.resultAt < AFTER_RESULT_QUIET_MS) return;
      // 결과를 띄워 둔 전체 화면을 누르면 바로 닫습니다. 다음 굴림은 닫힌 뒤에 합니다.
      if (this.full) return this.closeFull();
      if (state.can !== 'ok') {
        this.view.nudge();
        // 이유는 누른 자리에서 알려 줍니다. 판정이 걸려 있을 때만 프레임이 입력창 위의 띠를 강조합니다.
        if (state.can === 'pending') this.frame.poke();
        else this.view.hint(state.can);
        return;
      }
      this.begin();
      this.view.clearResult();
      this.view.setLineup(state.lineup);
      // 굴리기 전이라 판정은 아직 없습니다. 지금 떠 있는 인카운터로 굴림을 엽니다. 프레임은 이 굴림에 같은 종류를 적습니다.
      this.openWith(state.encounter?.kind ?? null);
      this.view.setGrown(true);
      this.openFull(wantsFull(state.scene.full, this.reducedMotion()));
    }
    this.phase = 'spinning';
    this.presses += 1;
    this.pressedAt = now;
    this.view.kick(this.presses);
    clearTimeout(this.settleTimer);
    this.settleTimer = setTimeout(() => void this.ask(), SETTLE_AFTER_MS);
  }

  /**
   * 판 바깥에서 키를 눌렀습니다(전체 화면일 때만 불립니다). 멎는 중이면 남은 연출을 건너뛰고 결과가 나오면 닫고,
   * 결과를 띄워 둔 채면 바로 닫습니다. 도는 중에는 아무 일도 하지 않습니다. 눈은 아직 정해지지 않았습니다.
   * 도입 중이면 도입을 끊고, 결과가 나오자마자 닫습니다.
   */
  dismiss(): void {
    if (!this.full) return;
    if (this.introEnd && this.phase !== 'idle') {
      this.view.endIntro();
      this.finishIntro();
      this.closeWhenDone = true;
    } else if (this.phase === 'settling') {
      this.view.skip();
      this.closeWhenDone = true;
    } else if (this.phase === 'idle') {
      this.closeFull();
    }
  }

  /**
   * 프레임의 패널에서 굴렸습니다. 판이 잠깐 돌다가 그 눈으로 멈춥니다.
   * 판이 맡을 수 없으면 false를 돌려주고, 프레임이 패널 안에서 굴립니다.
   */
  playFromPanel(roll: StageRoll): boolean {
    if (!this.state || this.phase === 'asking' || this.phase === 'holding' || this.phase === 'settling') return false;
    clearTimeout(this.settleTimer);
    const spinning = this.phase === 'spinning';
    if (!spinning) this.begin();
    this.phase = 'holding';
    this.view.clearResult();
    this.view.setLineup(roll.sides);
    if (!spinning) this.openWith(roll.encounter ?? null);
    this.view.setGrown(true);
    this.openFull(wantsFull(this.state.scene.full, this.reducedMotion()));
    if (spinning) {
      void this.play(roll);
    } else {
      const turn = this.turn;
      this.view.kick(1);
      this.presses = 1;
      this.spinUntil = this.now() + PANEL_SPIN_MS;
      setTimeout(() => {
        if (turn !== this.turn || this.phase !== 'holding') return;
        this.presses += 1;
        this.view.kick(this.presses);
      }, PANEL_SPIN_MS / 2);
      setTimeout(() => turn === this.turn && this.phase === 'holding' && void this.play(roll), PANEL_SPIN_MS);
    }
    return true;
  }

  /** 새 굴림을 시작합니다. 앞 굴림이 남긴 타이머와 전체 화면을 정리합니다. */
  private begin(): void {
    this.turn += 1;
    this.closeWhenDone = false;
    this.spinUntil = Number.NEGATIVE_INFINITY;
    clearTimeout(this.shrinkTimer);
    clearTimeout(this.fullTimer);
    this.finishIntro();
    if (this.full) {
      this.full = false;
      this.view.setFull(false);
    }
  }

  private async ask(): Promise<void> {
    this.phase = 'asking';
    const turn = this.turn;
    const reply = await this.frame.roll(this.holdMs());
    if (this.phase !== 'asking' || turn !== this.turn) return; // 답을 기다리는 사이 판이 걷혔습니다.
    if (!reply?.ok) {
      // 그 사이 굴릴 수 없게 됐습니다(입력창을 비웠거나 프레임이 사라짐). 전체 화면이면 먼저 닫고 여백에서 알려 줍니다.
      this.view.putDown();
      this.closeWhenDone = true;
      this.toIdle();
      if (reply && (reply.reason === 'blank' || reply.reason === 'blocked')) this.view.hint(reply.reason);
      return;
    }
    await this.play(reply.roll);
  }

  private async play(roll: StageRoll): Promise<void> {
    this.phase = 'holding';
    const turn = this.turn;
    this.view.setLineup(roll.sides);
    // 누를 때와 달라진 것을 맞춥니다. 판정에 적힌 인카운터가 누를 때와 다르면 그 종류로 열고,
    // 그 사이 설정이 와이드로 바뀌었으면 여기서 전체 화면으로 띄웁니다.
    if (this.state && !this.full) {
      const kind = roll.encounter ?? null;
      if (kind !== null && kind !== this.rollKind) this.openWith(kind);
      this.openFull(wantsFull(this.state.scene.full, this.reducedMotion()));
    }
    // 도입이 끝나기 전에는 던지지 않습니다. 주사위는 그동안 떠서 돕니다.
    if (this.introEnd) {
      await this.introDone;
      if (this.phase !== 'holding' || turn !== this.turn) return;
    }
    this.phase = 'settling';
    await this.view.settle(roll);
    if (this.phase !== 'settling' || turn !== this.turn) return;
    this.resultAt = this.now();
    this.frame.played(roll.id);
    this.toIdle();
  }

  private toIdle(): void {
    this.phase = 'idle';
    this.presses = 0;
    clearTimeout(this.shrinkTimer);
    clearTimeout(this.fullTimer);
    if (this.full) {
      if (this.closeWhenDone) this.closeFull();
      else this.fullTimer = setTimeout(() => this.closeFull(), FULL_HOLD_MS);
    } else {
      this.shrinkTimer = setTimeout(() => this.view.setGrown(false), SHRINK_AFTER_MS);
    }
    this.closeWhenDone = false;
    // 연출하는 동안 도착한 상태를 이제 반영합니다.
    if (this.state) this.showRest(this.state);
  }

  /** 이번 굴림을 연 인카운터의 종류를 판에 알립니다. */
  private openWith(kind: EncounterKind | null): void {
    this.rollKind = kind;
    this.view.encounterRoll(kind);
  }

  private openFull(on: boolean): void {
    if (!on || this.full) return;
    this.full = true;
    this.view.setFull(true);
    const ms = this.view.intro();
    if (ms <= 0) return;
    this.introUntil = this.now() + ms;
    this.introDone = new Promise<void>((resolve) => {
      this.introEnd = resolve;
    });
    this.introTimer = setTimeout(() => this.finishIntro(), ms);
  }

  /** 도입을 끝냅니다. 기다리던 굴림이 있으면 이제 던집니다. */
  private finishIntro(): void {
    clearTimeout(this.introTimer);
    this.introUntil = Number.NEGATIVE_INFINITY;
    const end = this.introEnd;
    this.introEnd = null;
    end?.();
  }

  /** 전체 화면을 닫고 여백의 작은 판으로 바로 돌아갑니다. 결과는 작은 판 아래에 남습니다. */
  private closeFull(): void {
    clearTimeout(this.fullTimer);
    this.finishIntro();
    if (!this.full) return;
    this.full = false;
    this.view.setFull(false);
    this.view.setGrown(false);
  }

  /** 놓여 있는 판의 모습: 보내지 않은 판정이 있으면 그 눈을, 없으면 다음에 굴릴 주사위를 보여 줍니다. */
  private showRest(state: StageState): void {
    if (state.pending) {
      this.view.setLineup(state.pending.sides);
      this.view.show(state.pending);
    } else {
      // 결과를 먼저 거두고 다음 굴림의 주사위를 놓습니다. 결과를 보여 주는 동안 주사위를 바꾸면 결과 자세가 풀립니다.
      this.view.clearResult();
      this.view.setLineup(state.lineup);
    }
  }

  private reset(): void {
    clearTimeout(this.settleTimer);
    clearTimeout(this.shrinkTimer);
    clearTimeout(this.fullTimer);
    if (this.phase !== 'idle') this.view.putDown();
    this.phase = 'idle';
    this.presses = 0;
    this.turn += 1;
    this.spinUntil = Number.NEGATIVE_INFINITY;
    this.finishIntro();
    this.closeWhenDone = false;
    if (this.full) {
      this.full = false;
      this.view.setFull(false);
    }
    this.view.setGrown(false);
  }
}
