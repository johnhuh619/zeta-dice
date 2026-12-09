import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { DEFAULT_SCENE, type FullMode, type StageRoll, type StageState } from '../src/contract/stage-dto';
import type { ExtMessage, RollReply } from '../src/contract/messages';
import type { FramePort } from '../src/page/frame-port';
import {
  AFTER_RESULT_QUIET_MS,
  BECKON_QUIET_MS,
  FULL_HOLD_MS,
  MASH_GRACE_MS,
  PANEL_SPIN_MS,
  SETTLE_AFTER_MS,
  SHRINK_AFTER_MS,
  StageController,
  wantsFull,
  type StageView,
} from '../src/page/stage-controller';
import { SETTLE_HOLD_MS } from '../src/page/stage-timing';

const READY: StageState = {
  luck: 1,
  bet: false,
  cursed: false,
  lineup: ['me'],
  can: 'ok',
  pending: null,
  journey: [],
  encounter: null,
  scene: { ...DEFAULT_SCENE, full: 'off' },
};
/** 매 굴림을 전체 화면으로 띄우는 설정("와이드") */
const WIDE: StageState = { ...READY, scene: { ...DEFAULT_SCENE, full: 'always' } };
const ROLL: StageRoll = {
  id: 'r1',
  faces: [9],
  sides: ['me'],
  chosen: 0,
  foeChosen: null,
  final: 9,
  foeFinal: null,
  answerId: 'yes',
  mark: 'none',
  big: false,
};

/** 부른 순서를 적어 두는 가짜 판. settle은 finishSettle을 부를 때 끝납니다. 전체 화면의 도입은 introMs만큼 걸립니다. */
function fakeView(introMs = 0) {
  const calls: string[] = [];
  const intros: number[] = [];
  let finishSettle = () => {};
  const view: StageView = {
    setLineup: (sides) => void calls.push('dice:' + sides.length),
    setGrown: (grown) => void calls.push(grown ? 'grow' : 'shrink'),
    setFull: (full) => void calls.push(full ? 'full' : 'unfull'),
    encounterRoll: (kind) => void (kind && calls.push('enc:' + kind)),
    intro: () => (intros.push(introMs), introMs),
    endIntro: () => void calls.push('endIntro'),
    kick: (combo) => void calls.push('kick:' + combo),
    settle: (roll) => {
      calls.push('settle:' + roll.final);
      return new Promise<void>((resolve) => {
        finishSettle = resolve;
      });
    },
    skip: () => void calls.push('skip'),
    show: (roll) => void calls.push('show:' + roll.final),
    clearResult: () => void calls.push('clear'),
    putDown: () => void calls.push('putDown'),
    nudge: () => void calls.push('nudge'),
    hint: (reason) => void calls.push('hint:' + reason),
    beckon: () => void calls.push('beckon'),
    render: (state) => void calls.push(state ? 'render' : 'hide'),
  };
  return { view, calls, intros, finishSettle: () => finishSettle() };
}

/**
 * reply가 null이면 프레임이 답하지 않는 경우입니다.
 * 가짜 통로는 판이 프레임에 한 말을 크롬 메시지와 같은 모양({ type: 'stage-roll' } 같은)으로 sent에 적습니다.
 */
function setup(reply: RollReply | null = { ok: true, roll: ROLL }, reduced = false, introMs = 0) {
  const sent: ExtMessage[] = [];
  const fake = fakeView(introMs);
  let clock = 10_000;
  const frame: FramePort = {
    hello: (ready) => void sent.push({ type: 'stage-hello', ready }),
    roll: async () => {
      sent.push({ type: 'stage-roll' });
      return reply ?? undefined;
    },
    played: (rollId) => void sent.push({ type: 'stage-played', rollId }),
    toggleBet: () => void sent.push({ type: 'stage-bet' }),
    poke: () => void sent.push({ type: 'stage-poke' }),
    dismissEncounter: () => void sent.push({ type: 'stage-dismiss' }),
    fullChanged: (on) => void sent.push({ type: 'stage-full', on }),
    listen: () => true,
  };
  const controller = new StageController(fake.view, frame, () => clock, () => reduced);
  return { ...fake, controller, sent, tick: (ms: number) => (clock += ms) };
}

beforeEach(() => vi.useFakeTimers());
afterEach(() => vi.useRealTimers());

describe('주사위 판 누르기', () => {
  it('누르면 판이 커지고 주사위가 돌아요. 눈은 아직 묻지 않아요', () => {
    const { controller, calls, sent } = setup();
    controller.setState(READY);
    controller.press();
    expect(calls).toContain('grow');
    expect(calls).toContain('kick:1');
    expect(sent).toEqual([]);
  });

  it('여러 번 눌러도 눈은 멈춘 뒤에 한 번만 물어요', async () => {
    const { controller, calls, sent } = setup();
    controller.setState(READY);
    for (let i = 0; i < 4; i++) {
      controller.press();
      await vi.advanceTimersByTimeAsync(SETTLE_AFTER_MS - 100);
    }
    expect(sent).toEqual([]);
    await vi.advanceTimersByTimeAsync(100);
    expect(calls.filter((c) => c.startsWith('kick'))).toEqual(['kick:1', 'kick:2', 'kick:3', 'kick:4']);
    expect(sent).toEqual([{ type: 'stage-roll' }]);
    expect(calls).toContain('settle:9');
  });

  it('다 멎으면 프레임에 알리고, 조금 뒤 판이 작아져요', async () => {
    const { controller, calls, sent, finishSettle } = setup();
    controller.setState(READY);
    controller.press();
    await vi.advanceTimersByTimeAsync(SETTLE_AFTER_MS);
    expect(sent.at(-1)).toEqual({ type: 'stage-roll' });
    finishSettle();
    await vi.advanceTimersByTimeAsync(0);
    expect(sent.at(-1)).toEqual({ type: 'stage-played', rollId: 'r1' });
    expect(calls).not.toContain('shrink');
    await vi.advanceTimersByTimeAsync(SHRINK_AFTER_MS);
    expect(calls.at(-1)).toBe('shrink');
  });

  it('눈이 정해진 뒤의 누름은 연출을 건너뛸 뿐, 다시 굴리지 않아요', async () => {
    const { controller, calls, sent } = setup();
    controller.setState(READY);
    controller.press();
    await vi.advanceTimersByTimeAsync(SETTLE_AFTER_MS);
    controller.press();
    controller.press();
    expect(calls.filter((c) => c === 'skip')).toHaveLength(2);
    expect(calls.filter((c) => c.startsWith('kick'))).toEqual(['kick:1']);
    expect(sent.filter((m) => m.type === 'stage-roll')).toHaveLength(1);
  });

  it('결과가 나온 직후의 누름은 받지 않아요', async () => {
    const { controller, calls, finishSettle, tick } = setup();
    controller.setState(READY);
    controller.press();
    await vi.advanceTimersByTimeAsync(SETTLE_AFTER_MS);
    finishSettle();
    await vi.advanceTimersByTimeAsync(0);
    controller.press();
    expect(calls.filter((c) => c.startsWith('kick'))).toEqual(['kick:1']);
    tick(AFTER_RESULT_QUIET_MS);
    controller.press();
    expect(calls.filter((c) => c.startsWith('kick'))).toEqual(['kick:1', 'kick:1']);
  });

  it('굴릴 수 없을 때 누르면 돌지 않고, 이유를 판에서 알려 줘요. 프레임의 패널은 부르지 않아요', () => {
    for (const can of ['blank', 'blocked'] as const) {
      const { controller, calls, sent } = setup();
      controller.setState({ ...READY, can });
      controller.press();
      expect(calls).toContain('nudge');
      expect(calls).toContain('hint:' + can);
      expect(calls.some((c) => c.startsWith('kick'))).toBe(false);
      expect(sent).toEqual([]);
    }
  });

  it('보내지 않은 판정이 있을 때 누르면 돌지 않고, 프레임이 입력창 위의 띠로 알려 주게 해요', () => {
    const { controller, calls, sent } = setup();
    controller.setState({ ...READY, can: 'pending', pending: ROLL });
    controller.press();
    expect(calls).toContain('nudge');
    expect(calls.some((c) => c.startsWith('hint') || c.startsWith('kick'))).toBe(false);
    expect(sent).toEqual([{ type: 'stage-poke' }]);
  });

  it('프레임이 굴림을 거절하면 주사위를 내려놓고, 이유를 판에서 알려 줘요', async () => {
    const { controller, calls, sent } = setup({ ok: false, reason: 'blank' });
    controller.setState(READY);
    controller.press();
    await vi.advanceTimersByTimeAsync(SETTLE_AFTER_MS);
    expect(calls).toContain('putDown');
    expect(calls).toContain('hint:blank');
    expect(calls.some((c) => c.startsWith('settle'))).toBe(false);
    expect(sent.some((m) => m.type === 'stage-played')).toBe(false);
  });

  it('프레임이 답하지 않아도 주사위가 계속 돌지 않아요', async () => {
    const { controller, calls } = setup(null);
    controller.setState(READY);
    controller.press();
    await vi.advanceTimersByTimeAsync(SETTLE_AFTER_MS);
    expect(calls).toContain('putDown');
  });

  it('운을 걸었으면 주사위 둘을 굴려요', () => {
    const { controller, calls } = setup();
    controller.setState({ ...READY, bet: true, lineup: ['foe', 'me', 'me'] });
    controller.press();
    expect(calls).toContain('dice:3');
  });
});

describe('패널에서 굴렸을 때', () => {
  it('판이 잠깐 돌다가 받은 눈으로 멎고, 끝나면 알려요', async () => {
    const { controller, calls, sent, finishSettle } = setup();
    controller.setState(READY);
    expect(controller.playFromPanel(ROLL)).toBe(true);
    expect(calls).toContain('grow');
    expect(calls).toContain('kick:1');
    await vi.advanceTimersByTimeAsync(PANEL_SPIN_MS);
    expect(calls).toContain('settle:9');
    expect(sent).toEqual([]);
    finishSettle();
    await vi.advanceTimersByTimeAsync(0);
    expect(sent).toEqual([{ type: 'stage-played', rollId: 'r1' }]);
  });

  it('판이 걷혀 있으면 맡지 않아요', () => {
    const { controller } = setup();
    expect(controller.playFromPanel(ROLL)).toBe(false);
    controller.setState(null);
    expect(controller.playFromPanel(ROLL)).toBe(false);
  });

  it('이미 멎는 중이면 맡지 않아요', async () => {
    const { controller } = setup();
    controller.setState(READY);
    controller.press();
    await vi.advanceTimersByTimeAsync(SETTLE_AFTER_MS);
    expect(controller.playFromPanel({ ...ROLL, id: 'r2' })).toBe(false);
  });
});

describe('방 상태가 바뀔 때', () => {
  it('보내지 않은 판정이 있으면 그 눈을 보여 주고, 보내고 나면 지워요', () => {
    const { controller, calls } = setup();
    controller.setState({ ...READY, can: 'pending', pending: ROLL });
    expect(calls).toContain('show:9');
    controller.setState(READY);
    expect(calls.slice(-2)).toEqual(['clear', 'dice:1']);
  });

  it('도는 중에는 상태가 와도 주사위를 건드리지 않아요', () => {
    const { controller, calls } = setup();
    controller.setState(READY);
    controller.press();
    const before = calls.length;
    controller.setState({ ...READY, luck: 0 });
    expect(calls.slice(before)).toEqual(['render']);
  });

  it('시도를 쓰기 시작해 굴릴 수 있게 되면 주사위가 한 번 뛰어요', () => {
    const { controller, calls } = setup();
    controller.setState({ ...READY, can: 'blank' });
    expect(calls).not.toContain('beckon');
    controller.setState(READY);
    expect(calls.filter((c) => c === 'beckon')).toHaveLength(1);
    // 글을 더 써서 상태가 다시 와도 또 뛰지 않습니다.
    controller.setState({ ...READY, luck: 2 });
    expect(calls.filter((c) => c === 'beckon')).toHaveLength(1);
  });

  it('글을 지웠다 바로 다시 써도 연달아 뛰지 않아요', () => {
    const { controller, calls, tick } = setup();
    controller.setState({ ...READY, can: 'blank' });
    controller.setState(READY);
    tick(BECKON_QUIET_MS - 1);
    controller.setState({ ...READY, can: 'blank' });
    controller.setState(READY);
    expect(calls.filter((c) => c === 'beckon')).toHaveLength(1);
    tick(BECKON_QUIET_MS);
    controller.setState({ ...READY, can: 'blank' });
    controller.setState(READY);
    expect(calls.filter((c) => c === 'beckon')).toHaveLength(2);
  });

  it('판이 처음 뜰 때와 판정을 보낸 뒤에는 뛰지 않아요', () => {
    const { controller, calls } = setup();
    controller.setState(READY);
    controller.setState({ ...READY, can: 'pending', pending: ROLL });
    controller.setState(READY);
    expect(calls).not.toContain('beckon');
  });

  it('판을 걷으면 돌던 주사위를 내려놓고 눈을 묻지 않아요', async () => {
    const { controller, calls, sent } = setup();
    controller.setState(READY);
    controller.press();
    controller.setState(null);
    expect(calls).toContain('hide');
    expect(calls).toContain('putDown');
    await vi.advanceTimersByTimeAsync(SETTLE_AFTER_MS * 2);
    expect(sent).toEqual([]);
  });
});

describe('전체 화면', () => {
  it('설정에 따라 전체 화면을 고르고, 움직임 줄이기에서는 쓰지 않아요', () => {
    const table: [FullMode, boolean, boolean, boolean][] = [
      ['always', false, false, true],
      ['always', true, false, true],
      ['off', true, false, false],
      ['always', true, true, false],
    ];
    for (const [mode, , reduced, expected] of table) expect(wantsFull(mode, reduced)).toBe(expected);
  });

  it('와이드면 누르는 순간 전체 화면으로 띄우고, 결과가 나오고 조금 지나면 스스로 여백의 작은 판으로 돌아가요', async () => {
    const { controller, calls, finishSettle } = setup();
    controller.setState(WIDE);
    controller.press();
    expect(calls.slice(-3)).toEqual(['grow', 'full', 'kick:1']);
    expect(controller.isFull()).toBe(true);
    await vi.advanceTimersByTimeAsync(SETTLE_AFTER_MS);
    finishSettle();
    await vi.advanceTimersByTimeAsync(FULL_HOLD_MS - 1);
    expect(calls).not.toContain('unfull');
    await vi.advanceTimersByTimeAsync(1);
    expect(calls.slice(-2)).toEqual(['unfull', 'shrink']);
    expect(controller.isFull()).toBe(false);
    // 여백의 판이 따로 한 번 더 작아지지 않습니다.
    await vi.advanceTimersByTimeAsync(SHRINK_AFTER_MS);
    expect(calls.filter((c) => c === 'shrink')).toHaveLength(1);
  });

  it('우측이면 전체 화면을 쓰지 않고 여백에서 굴려요', async () => {
    const { controller, calls, finishSettle } = setup();
    controller.setState(READY);
    controller.press();
    await vi.advanceTimersByTimeAsync(SETTLE_AFTER_MS);
    finishSettle();
    await vi.advanceTimersByTimeAsync(SHRINK_AFTER_MS);
    expect(calls).not.toContain('full');
    expect(calls.at(-1)).toBe('shrink');
  });

  it('움직임 줄이기를 켰으면 와이드여도 여백에서 굴려요', async () => {
    const { controller, calls } = setup(undefined, true);
    controller.setState(WIDE);
    controller.press();
    await vi.advanceTimersByTimeAsync(SETTLE_AFTER_MS);
    expect(calls).toContain('settle:9');
    expect(calls).not.toContain('full');
  });

  it('결과를 본 뒤 누르면 기다리지 않고 바로 닫혀요. 결과 직후 연타하던 손의 누름은 받지 않아요', async () => {
    const { controller, calls, finishSettle, tick } = setup();
    controller.setState({ ...WIDE });
    controller.press();
    await vi.advanceTimersByTimeAsync(SETTLE_AFTER_MS);
    finishSettle();
    await vi.advanceTimersByTimeAsync(0);
    controller.press();
    expect(controller.isFull()).toBe(true);
    tick(AFTER_RESULT_QUIET_MS);
    controller.press();
    expect(controller.isFull()).toBe(false);
    expect(calls.slice(-2)).toEqual(['unfull', 'shrink']);
    // 닫는 누름은 새 굴림을 시작하지 않습니다.
    expect(calls.filter((c) => c.startsWith('kick'))).toEqual(['kick:1']);
    // 남아 있던 타이머가 나중에 다시 닫거나 줄이지 않습니다.
    await vi.advanceTimersByTimeAsync(FULL_HOLD_MS + SHRINK_AFTER_MS);
    expect(calls.filter((c) => c === 'unfull' || c === 'shrink')).toHaveLength(2);
  });

  it('멎는 동안 연타하던 누름은 연출만 건너뛰고, 잠시 뒤의 누름은 결과가 나오자마자 닫아요', async () => {
    const mash = setup();
    mash.controller.setState(WIDE);
    mash.controller.press();
    await vi.advanceTimersByTimeAsync(SETTLE_AFTER_MS);
    mash.controller.press();
    mash.finishSettle();
    await vi.advanceTimersByTimeAsync(0);
    expect(mash.calls).toContain('skip');
    expect(mash.controller.isFull()).toBe(true);

    const late = setup();
    late.controller.setState(WIDE);
    late.controller.press();
    await vi.advanceTimersByTimeAsync(SETTLE_AFTER_MS);
    late.tick(MASH_GRACE_MS);
    late.controller.press();
    expect(late.controller.isFull()).toBe(true);
    late.finishSettle();
    await vi.advanceTimersByTimeAsync(0);
    expect(late.controller.isFull()).toBe(false);
    const unfull = late.calls.indexOf('unfull');
    expect(late.calls.slice(unfull, unfull + 2)).toEqual(['unfull', 'shrink']);
  });

  it('키를 누르면 멎는 중에는 건너뛰고 결과가 나오면 닫고, 결과를 띄워 둔 채면 바로 닫아요. 도는 중에는 아무 일도 없어요', async () => {
    const { controller, calls, finishSettle } = setup();
    controller.setState(WIDE);
    controller.press();
    controller.dismiss();
    expect(controller.isFull()).toBe(true);
    await vi.advanceTimersByTimeAsync(SETTLE_AFTER_MS);
    controller.dismiss();
    expect(calls.at(-1)).toBe('skip');
    finishSettle();
    await vi.advanceTimersByTimeAsync(0);
    expect(controller.isFull()).toBe(false);

    const held = setup();
    held.controller.setState(WIDE);
    held.controller.press();
    await vi.advanceTimersByTimeAsync(SETTLE_AFTER_MS);
    held.finishSettle();
    await vi.advanceTimersByTimeAsync(0);
    held.controller.dismiss();
    expect(held.controller.isFull()).toBe(false);
  });

  it('연달아 굴려도 앞 굴림의 타이머가 다음 굴림의 전체 화면을 닫지 않아요', async () => {
    const { controller, calls, finishSettle, tick } = setup();
    controller.setState(WIDE);
    controller.press();
    await vi.advanceTimersByTimeAsync(SETTLE_AFTER_MS);
    finishSettle();
    await vi.advanceTimersByTimeAsync(0);
    // 결과를 보고(판정이 걸림) 메시지를 보낸 뒤, 전체 화면이 닫히기 전에 다음 시도를 굴립니다.
    controller.setState({ ...WIDE, can: 'pending', pending: ROLL });
    controller.setState(WIDE);
    tick(AFTER_RESULT_QUIET_MS);
    await vi.advanceTimersByTimeAsync(AFTER_RESULT_QUIET_MS);
    controller.press(); // 떠 있던 전체 화면을 닫는 누름
    tick(AFTER_RESULT_QUIET_MS);
    controller.press(); // 새 굴림
    expect(controller.isFull()).toBe(true);
    await vi.advanceTimersByTimeAsync(FULL_HOLD_MS);
    expect(controller.isFull()).toBe(true);
    await vi.advanceTimersByTimeAsync(SETTLE_AFTER_MS);
    finishSettle();
    await vi.advanceTimersByTimeAsync(FULL_HOLD_MS);
    expect(controller.isFull()).toBe(false);
    expect(calls.filter((c) => c === 'full')).toHaveLength(2);
    expect(calls.filter((c) => c === 'unfull')).toHaveLength(2);
  });

  it('패널에서 굴려도 설정을 따라 전체 화면으로 띄우고, 같은 시간 뒤에 닫아요', async () => {
    const { controller, calls, finishSettle } = setup();
    controller.setState(WIDE);
    expect(controller.playFromPanel(ROLL)).toBe(true);
    expect(calls).toContain('full');
    await vi.advanceTimersByTimeAsync(PANEL_SPIN_MS);
    finishSettle();
    await vi.advanceTimersByTimeAsync(FULL_HOLD_MS);
    expect(controller.isFull()).toBe(false);
  });

  it('프레임이 굴림을 거절하면 전체 화면을 바로 닫고 여백에서 이유를 알려 줘요', async () => {
    const { controller, calls } = setup({ ok: false, reason: 'blank' });
    controller.setState(WIDE);
    controller.press();
    await vi.advanceTimersByTimeAsync(SETTLE_AFTER_MS);
    expect(controller.isFull()).toBe(false);
    const unfull = calls.indexOf('unfull');
    expect(unfull).toBeGreaterThan(-1);
    expect(calls.indexOf('hint:blank')).toBeGreaterThan(unfull);
  });

  it('판을 걷으면 전체 화면도 닫혀요', async () => {
    const { controller, calls } = setup();
    controller.setState(WIDE);
    controller.press();
    controller.setState(null);
    expect(controller.isFull()).toBe(false);
    expect(calls).toContain('unfull');
    await vi.advanceTimersByTimeAsync(SETTLE_AFTER_MS + FULL_HOLD_MS);
    expect(calls.filter((c) => c === 'full')).toHaveLength(1);
  });
});

describe('전체 화면의 도입', () => {
  const INTRO = 1900;

  it('와이드로 열리면 도입을 시작하고, 눈이 먼저 정해져도 도입이 끝날 때까지 던지지 않아요', async () => {
    const { controller, calls, intros, sent } = setup(undefined, false, INTRO);
    controller.setState(WIDE);
    controller.press();
    expect(intros).toEqual([INTRO]);
    await vi.advanceTimersByTimeAsync(SETTLE_AFTER_MS);
    expect(sent).toEqual([{ type: 'stage-roll' }]);
    expect(calls).not.toContain('settle:9');
    await vi.advanceTimersByTimeAsync(INTRO - SETTLE_AFTER_MS - 1);
    expect(calls).not.toContain('settle:9');
    await vi.advanceTimersByTimeAsync(1);
    expect(calls.at(-1)).toBe('settle:9');
  });

  it('도입 중의 연타는 도입을 건너뛰지 않고 주사위를 다시 돌리기만 해요', async () => {
    const { controller, calls, sent, finishSettle } = setup(undefined, false, INTRO);
    controller.setState(WIDE);
    controller.press();
    await vi.advanceTimersByTimeAsync(SETTLE_AFTER_MS);
    // 눈은 이미 정해졌고 도입을 기다리는 중입니다.
    for (let i = 0; i < 3; i++) {
      controller.press();
      await vi.advanceTimersByTimeAsync(200);
    }
    expect(calls.filter((c) => c.startsWith('kick'))).toEqual(['kick:1', 'kick:2', 'kick:3', 'kick:4']);
    expect(calls).not.toContain('skip');
    expect(calls).not.toContain('endIntro');
    expect(calls).not.toContain('settle:9');
    expect(sent.filter((m) => m.type === 'stage-roll')).toHaveLength(1);
    await vi.advanceTimersByTimeAsync(INTRO - SETTLE_AFTER_MS - 600);
    expect(calls.at(-1)).toBe('settle:9');
    // 던진 뒤의 연타는 지금처럼 건너뛰기만 하고 닫지 않습니다.
    controller.press();
    finishSettle();
    await vi.advanceTimersByTimeAsync(0);
    expect(controller.isFull()).toBe(true);
    await vi.advanceTimersByTimeAsync(FULL_HOLD_MS);
    expect(controller.isFull()).toBe(false);
  });

  it('도입 중에 키를 누르면 도입을 끊고 바로 던진 뒤, 결과가 나오자마자 닫아요', async () => {
    const { controller, calls, finishSettle } = setup(undefined, false, INTRO);
    controller.setState(WIDE);
    controller.press();
    await vi.advanceTimersByTimeAsync(SETTLE_AFTER_MS);
    controller.dismiss();
    expect(calls).toContain('endIntro');
    await vi.advanceTimersByTimeAsync(0);
    expect(calls.at(-1)).toBe('settle:9');
    finishSettle();
    await vi.advanceTimersByTimeAsync(0);
    expect(controller.isFull()).toBe(false);
  });

  it('패널에서 굴려도 도입이 끝난 뒤에 던져요', async () => {
    const { controller, calls, intros } = setup(undefined, false, INTRO);
    controller.setState(WIDE);
    expect(controller.playFromPanel(ROLL)).toBe(true);
    expect(intros).toEqual([INTRO]);
    await vi.advanceTimersByTimeAsync(PANEL_SPIN_MS);
    expect(calls).not.toContain('settle:9');
    expect(calls.filter((c) => c.startsWith('kick'))).toEqual(['kick:1', 'kick:2']);
    // 패널의 굴림이 도입을 기다리는 동안 판을 눌러도 다시 돌 뿐입니다.
    controller.press();
    expect(calls.at(-1)).toBe('kick:3');
    await vi.advanceTimersByTimeAsync(INTRO - PANEL_SPIN_MS);
    expect(calls.at(-1)).toBe('settle:9');
  });

  it('우측(여백)에서는 도입이 없어요', async () => {
    const { controller, calls, intros } = setup(undefined, false, INTRO);
    controller.setState(READY);
    controller.press();
    await vi.advanceTimersByTimeAsync(SETTLE_AFTER_MS);
    expect(intros).toEqual([]);
    expect(calls.at(-1)).toBe('settle:9');
  });

  it('도입 중에 판을 걷으면 기다리던 굴림을 던지지 않아요', async () => {
    const { controller, calls } = setup(undefined, false, INTRO);
    controller.setState(WIDE);
    controller.press();
    await vi.advanceTimersByTimeAsync(SETTLE_AFTER_MS);
    controller.setState(null);
    await vi.advanceTimersByTimeAsync(INTRO);
    expect(calls).not.toContain('settle:9');
    expect(controller.isFull()).toBe(false);
  });
});

describe('인카운터에서 시작한 굴림', () => {
  const RAISED = { id: 'e1', kind: 'crisis' as const, level: 'strong' as const, fx: true, raisedAt: 0 };

  it('인카운터가 떠 있을 때 판을 누르면, 판을 키우고 전체 화면을 열기 전에 그 종류를 판에 알려요', () => {
    const { controller, calls } = setup();
    controller.setState({ ...WIDE, encounter: RAISED });
    controller.press();
    const at = calls.indexOf('enc:crisis');
    expect(at).toBeGreaterThanOrEqual(0);
    expect(at).toBeLessThan(calls.indexOf('grow'));
    expect(at).toBeLessThan(calls.indexOf('full'));
  });

  it('우측에서도 알려요. 판 모서리가 그 색으로 한 번 빛나요', () => {
    const { controller, calls } = setup();
    controller.setState({ ...READY, encounter: RAISED });
    controller.press();
    expect(calls).toContain('enc:crisis');
    expect(calls).not.toContain('full');
  });

  it('패널에서 굴리면 판정에 적힌 종류로 열어요. 인카운터 없이 굴리면 알리지 않아요', async () => {
    const first = setup();
    first.controller.setState(WIDE);
    expect(first.controller.playFromPanel({ ...ROLL, encounter: 'clash' })).toBe(true);
    expect(first.calls.indexOf('enc:clash')).toBeLessThan(first.calls.indexOf('full'));
    const plain = setup();
    plain.controller.setState(WIDE);
    plain.controller.playFromPanel(ROLL);
    expect(plain.calls.some((c) => c.startsWith('enc:'))).toBe(false);
  });

  it('누른 사이 설정이 와이드로 바뀌고 판정에 다른 종류가 적혀 오면, 판정이 돌아올 때 그 종류로 열고 전체 화면으로 띄워요', async () => {
    const { controller, calls } = setup({ ok: true, roll: { ...ROLL, encounter: 'chance' } });
    controller.setState(READY);
    controller.press();
    expect(calls).not.toContain('full');
    controller.setState(WIDE);
    await vi.advanceTimersByTimeAsync(SETTLE_AFTER_MS);
    expect(calls.indexOf('enc:chance')).toBeGreaterThanOrEqual(0);
    expect(calls.indexOf('enc:chance')).toBeLessThan(calls.indexOf('full'));
    expect(calls.at(-1)).toBe('settle:9');
  });
});


describe('연출 길이 약속(holdMs)', () => {
  /** 프레임에 실어 보낸 holdMs를 적어 두는 통로로 판을 만듭니다. 시계는 tick으로만 흐릅니다. */
  function withHold(introMs: number) {
    const fake = fakeView(introMs);
    const asked: (number | undefined)[] = [];
    let clock = 10_000;
    const frame: FramePort = {
      hello() {},
      roll: async (holdMs) => (asked.push(holdMs), { ok: true, roll: ROLL }),
      played() {},
      toggleBet() {},
      poke() {},
      dismissEncounter() {},
      fullChanged() {},
      listen: () => true,
    };
    const controller = new StageController(fake.view, frame, () => clock, () => false);
    return { controller, asked, tick: (ms: number) => (clock += ms) };
  }

  it('판에서 굴리면 남은 도입에 던짐과 결과의 길이를 더해 눈을 물을 때 함께 알려요', async () => {
    const { controller, asked, tick } = withHold(1500);
    controller.setState(WIDE);
    controller.press();
    tick(SETTLE_AFTER_MS);
    await vi.advanceTimersByTimeAsync(SETTLE_AFTER_MS);
    expect(asked).toEqual([1500 - SETTLE_AFTER_MS + SETTLE_HOLD_MS]);
  });

  it('도입이 없는 여백의 굴림은 던짐과 결과의 길이만 알려요', async () => {
    const { controller, asked } = withHold(1500);
    controller.setState(READY);
    controller.press();
    await vi.advanceTimersByTimeAsync(SETTLE_AFTER_MS);
    expect(asked).toEqual([SETTLE_HOLD_MS]);
  });

  it('패널에서 굴린 눈을 맡으면 먼저 도는 시간과 도입 가운데 긴 것에 던짐과 결과를 더해요', () => {
    const margin = withHold(1500);
    margin.controller.setState(READY);
    expect(margin.controller.playFromPanel(ROLL)).toBe(true);
    expect(margin.controller.holdMs()).toBe(PANEL_SPIN_MS + SETTLE_HOLD_MS);

    const wide = withHold(1500);
    wide.controller.setState(WIDE);
    expect(wide.controller.playFromPanel(ROLL)).toBe(true);
    expect(wide.controller.holdMs()).toBe(1500 + SETTLE_HOLD_MS);
    // 도입을 끊으면 남은 도입은 셈하지 않아요.
    wide.tick(200);
    wide.controller.dismiss();
    expect(wide.controller.holdMs()).toBe(PANEL_SPIN_MS - 200 + SETTLE_HOLD_MS);
  });
});
