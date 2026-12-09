import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { StageRoll, StageState } from '../src/contract/stage-dto';
import { NO_STAGE, connectStage, playedWaitMs, type StageLink, type StageRequests } from '../src/frame/stage-link';
import type { RollReply } from '../src/contract/messages';
import { installFakeChrome, type FakeChrome } from './fake-chrome';

/**
 * 채팅 프레임이 바깥 페이지의 판과 이야기하는 통로(connectStage)의 지금 동작을 고정합니다.
 * 2단계에서 메시지 계약과 다리(bridge)로 바꿀 때, 보내는 메시지의 이름과 모양, 처리기 호출, 돌려주는 값이 그대로인지 지킵니다.
 */

const stateA = { luck: 1, bet: false } as unknown as StageState;
const stateB = { luck: 2, bet: true } as unknown as StageState;
const roll = (id: string) => ({ id, faces: [3, 5] }) as unknown as StageRoll;

/** 프레임 스크립트에 판에서 온 메시지가 도착한 것처럼 넣습니다. 판의 메시지는 백그라운드를 거쳐 오므로 sender는 비워 둡니다. */
const fromStage = (fake: FakeChrome, message: unknown) => fake.dispatch(message);

/** 미뤄 둔 Promise들이 풀리도록 마이크로태스크를 비웁니다. */
const flush = async () => {
  for (let i = 0; i < 5; i += 1) await Promise.resolve();
};

function makeRequests(rollReply: RollReply = { ok: false, reason: 'off' }) {
  return {
    roll: vi.fn(async () => rollReply),
    toggleBet: vi.fn(),
    poke: vi.fn(),
    dismissEncounter: vi.fn(),
  } satisfies StageRequests;
}

describe('판과 잇는 통로(connectStage)', () => {
  let fake: FakeChrome;
  let requests: ReturnType<typeof makeRequests>;
  let republish: ReturnType<typeof vi.fn<() => void>>;
  let readyChanged: ReturnType<typeof vi.fn<() => void>>;
  let link: StageLink;

  const connect = () => {
    link = connectStage(requests, republish, readyChanged);
    return link;
  };

  beforeEach(() => {
    fake = installFakeChrome();
    requests = makeRequests();
    republish = vi.fn<() => void>();
    readyChanged = vi.fn<() => void>();
  });

  afterEach(() => {
    vi.useRealTimers();
    vi.unstubAllGlobals();
  });

  describe('상태 보내기(publish)', () => {
    it('상태를 dice-state로 보내고, 지난번과 같은 상태는 다시 보내지 않아요', async () => {
      connect();
      link.publish(stateA);
      link.publish(stateA);
      link.publish({ ...stateA } as StageState);
      await flush();
      expect(fake.sent).toEqual([{ type: 'dice-state', state: stateA }]);

      link.publish(stateB);
      link.publish(stateA);
      await flush();
      expect(fake.sent).toEqual([
        { type: 'dice-state', state: stateA },
        { type: 'dice-state', state: stateB },
        { type: 'dice-state', state: stateA },
      ]);
    });

    it('null은 판을 걷으라는 뜻으로 그대로 보내요', async () => {
      connect();
      link.publish(null);
      link.publish(null);
      await flush();
      expect(fake.sent).toEqual([{ type: 'dice-state', state: null }]);
    });

    it('판의 답이 ready: true면 준비됨으로 바뀌고 readyChanged를 한 번 불러요', async () => {
      fake.runtimeReply = () => ({ ready: true });
      connect();
      expect(link.isReady()).toBe(false);
      link.publish(stateA);
      await flush();
      expect(link.isReady()).toBe(true);
      expect(readyChanged).toHaveBeenCalledTimes(1);

      // 준비 상태가 그대로면 readyChanged를 다시 부르지 않아요.
      link.publish(stateB);
      await flush();
      expect(readyChanged).toHaveBeenCalledTimes(1);
    });

    it('판이 답하지 않거나 ready가 참이 아니면 준비되지 않은 것으로 봐요', async () => {
      fake.runtimeReply = () => ({ ready: true });
      connect();
      link.publish(stateA);
      await flush();
      expect(link.isReady()).toBe(true);

      fake.runtimeReply = () => undefined;
      link.publish(stateB);
      await flush();
      expect(link.isReady()).toBe(false);
      expect(readyChanged).toHaveBeenCalledTimes(2);

      fake.runtimeReply = () => ({ ready: 'yes' });
      link.publish(stateA);
      await flush();
      expect(link.isReady()).toBe(false);
      expect(readyChanged).toHaveBeenCalledTimes(2);
    });

    it('보내기가 거절되거나 던져도 조용히 준비되지 않은 것으로 봐요', async () => {
      fake.runtimeReply = () => ({ ready: true });
      connect();
      link.publish(stateA);
      await flush();
      expect(link.isReady()).toBe(true);

      fake.runtimeReply = () => Promise.reject(new Error('Could not establish connection'));
      link.publish(stateB);
      await flush();
      expect(link.isReady()).toBe(false);

      fake.runtimeReply = () => ({ ready: true });
      link.publish(stateA);
      await flush();
      expect(link.isReady()).toBe(true);

      // 익스텐션이 다시 로드되면 sendMessage가 바로 던집니다.
      fake.chrome.runtime.sendMessage = () => {
        throw new Error('Extension context invalidated');
      };
      expect(() => link.publish(stateB)).not.toThrow();
      await flush();
      expect(link.isReady()).toBe(false);
    });
  });

  describe('판의 생김과 사라짐(stage-hello)', () => {
    it('판이 떴다고 알리면 준비됨으로 바꾸고, readyChanged와 republish를 불러요', () => {
      connect();
      const result = fromStage(fake, { type: 'stage-hello', ready: true });
      expect(result.kept).toBe(false);
      expect(link.isReady()).toBe(true);
      expect(readyChanged).toHaveBeenCalledTimes(1);
      expect(republish).toHaveBeenCalledTimes(1);
    });

    it('판이 사라졌다고 알리면 준비되지 않음으로 바꿔요. 준비 상태가 같으면 readyChanged는 부르지 않고 republish만 불러요', () => {
      connect();
      fromStage(fake, { type: 'stage-hello', ready: true });
      fromStage(fake, { type: 'stage-hello', ready: true });
      expect(readyChanged).toHaveBeenCalledTimes(1);
      expect(republish).toHaveBeenCalledTimes(2);

      fromStage(fake, { type: 'stage-hello', ready: false });
      expect(link.isReady()).toBe(false);
      expect(readyChanged).toHaveBeenCalledTimes(2);
      expect(republish).toHaveBeenCalledTimes(3);
    });

    it('판이 새로 뜨면 지난번에 보낸 상태를 잊어, 같은 상태도 다시 보내요', async () => {
      connect();
      link.publish(stateA);
      await flush();
      fromStage(fake, { type: 'stage-hello', ready: true });
      link.publish(stateA);
      link.publish(stateA);
      await flush();
      expect(fake.sent).toEqual([
        { type: 'dice-state', state: stateA },
        { type: 'dice-state', state: stateA },
      ]);
    });

    it('readyChanged를 넘기지 않아도 동작해요', () => {
      link = connectStage(requests, republish);
      expect(() => fromStage(fake, { type: 'stage-hello', ready: true })).not.toThrow();
      expect(link.isReady()).toBe(true);
    });
  });

  describe('판에서 오는 요청', () => {
    it('stage-roll은 roll 처리기에 넘기고, 그 답을 판에 돌려줘요', async () => {
      const reply: RollReply = { ok: true, roll: roll('r-1') };
      requests = makeRequests(reply);
      connect();
      const result = fromStage(fake, { type: 'stage-roll' });
      expect(result.kept).toBe(true);
      expect(requests.roll).toHaveBeenCalledTimes(1);
      expect(await result.response).toEqual(reply);
    });

    it('굴리지 못한 답도 그대로 돌려줘요', async () => {
      connect();
      const result = fromStage(fake, { type: 'stage-roll' });
      expect(await result.response).toEqual({ ok: false, reason: 'off' });
    });

    it('stage-bet, stage-poke, stage-dismiss는 각자의 처리기를 부르고 답을 미루지 않아요', async () => {
      connect();
      const bet = fromStage(fake, { type: 'stage-bet' });
      expect(requests.toggleBet).toHaveBeenCalledTimes(1);
      const poke = fromStage(fake, { type: 'stage-poke' });
      expect(requests.poke).toHaveBeenCalledTimes(1);
      const dismiss = fromStage(fake, { type: 'stage-dismiss' });
      expect(requests.dismissEncounter).toHaveBeenCalledTimes(1);
      for (const result of [bet, poke, dismiss]) {
        expect(result.kept).toBe(false);
        expect(await result.response).toBeUndefined();
      }
      expect(requests.roll).not.toHaveBeenCalled();
    });

    it('모르는 메시지와 빈 메시지는 무시해요', () => {
      connect();
      expect(fromStage(fake, { type: 'room', roomId: 'x' }).kept).toBe(false);
      expect(() => fromStage(fake, undefined)).not.toThrow();
      expect(() => fromStage(fake, null)).not.toThrow();
      for (const fn of Object.values(requests)) expect(fn).not.toHaveBeenCalled();
      expect(republish).not.toHaveBeenCalled();
      expect(fake.sent).toEqual([]);
    });

    it('스크립트마다 리스너를 하나만 등록해요', () => {
      connect();
      expect(fake.listenerCount()).toBe(1);
    });
  });

  describe('판에서 굴리기(play)', () => {
    const makeReady = () => {
      connect();
      fromStage(fake, { type: 'stage-hello', ready: true });
    };

    it('판이 준비되지 않았으면 보내지 않고 false를 돌려줘요', async () => {
      connect();
      expect(await link.play(roll('r-1'))).toBe(false);
      expect(fake.sent).toEqual([]);
    });

    it('판이 맡지 않겠다고 답하면 false를 돌려줘요', async () => {
      makeReady();
      fake.runtimeReply = () => ({ accepted: false });
      expect(await link.play(roll('r-1'))).toBe(false);
      expect(fake.sent).toEqual([{ type: 'dice-rolled', roll: roll('r-1') }]);
    });

    it('판이 답하지 못하면 false를 돌려줘요', async () => {
      makeReady();
      fake.runtimeReply = () => Promise.reject(new Error('no receiver'));
      expect(await link.play(roll('r-1'))).toBe(false);
    });

    it('판이 맡으면 그 굴림의 stage-played가 올 때까지 기다렸다가 true를 돌려줘요', async () => {
      makeReady();
      fake.runtimeReply = () => ({ accepted: true });
      let settled: boolean | undefined;
      void link.play(roll('r-1')).then((value) => (settled = value));
      await flush();
      expect(fake.sent).toEqual([{ type: 'dice-rolled', roll: roll('r-1') }]);
      expect(settled).toBeUndefined();

      // 다른 굴림의 소식으로는 끝나지 않아요.
      fromStage(fake, { type: 'stage-played', rollId: 'r-other' });
      await flush();
      expect(settled).toBeUndefined();

      fromStage(fake, { type: 'stage-played', rollId: 'r-1' });
      await flush();
      expect(settled).toBe(true);
    });

    it('판의 답보다 stage-played가 먼저 와도 놓치지 않아요', async () => {
      makeReady();
      let answer: (value: unknown) => void = () => {};
      fake.runtimeReply = () => new Promise((resolve) => (answer = resolve));
      let settled: boolean | undefined;
      void link.play(roll('r-1')).then((value) => (settled = value));
      await flush();
      fromStage(fake, { type: 'stage-played', rollId: 'r-1' });
      answer({ accepted: true });
      await flush();
      expect(settled).toBe(true);
    });

    it('stage-played가 오지 않으면 8초 뒤에 넘어가 true를 돌려줘요', async () => {
      vi.useFakeTimers();
      makeReady();
      fake.runtimeReply = () => ({ accepted: true });
      let settled: boolean | undefined;
      void link.play(roll('r-1')).then((value) => (settled = value));
      await vi.advanceTimersByTimeAsync(7999);
      expect(settled).toBeUndefined();
      await vi.advanceTimersByTimeAsync(1);
      expect(settled).toBe(true);
    });
  });

  describe('판에서 시작한 굴림 기다리기(played)', () => {
    it('그 굴림의 stage-played가 오면 끝나요', async () => {
      connect();
      let done = false;
      void link.played('r-9').then(() => (done = true));
      fromStage(fake, { type: 'stage-played', rollId: 'r-8' });
      await flush();
      expect(done).toBe(false);
      fromStage(fake, { type: 'stage-played', rollId: 'r-9' });
      await flush();
      expect(done).toBe(true);
      // 이미 끝난 굴림의 소식이 다시 와도 아무 일도 없어요.
      expect(() => fromStage(fake, { type: 'stage-played', rollId: 'r-9' })).not.toThrow();
    });

    it('소식이 없으면 8초(8000ms) 뒤에 끝나요', async () => {
      vi.useFakeTimers();
      connect();
      let done = false;
      void link.played('r-9').then(() => (done = true));
      await vi.advanceTimersByTimeAsync(7999);
      expect(done).toBe(false);
      await vi.advanceTimersByTimeAsync(1);
      expect(done).toBe(true);
    });

    it('소식이 먼저 오면 8초 타이머도 치워요', async () => {
      vi.useFakeTimers();
      connect();
      void link.played('r-9');
      expect(vi.getTimerCount()).toBe(1);
      fromStage(fake, { type: 'stage-played', rollId: 'r-9' });
      expect(vi.getTimerCount()).toBe(0);
    });
  });

  describe('등장 연출과 전체 화면', () => {
    const key = (k: string, repeat = false) => ({ key: k, repeat }) as KeyboardEvent;

    it('skipFx는 dice-fx-skip을 보내요', async () => {
      connect();
      link.skipFx();
      await flush();
      expect(fake.sent).toEqual([{ type: 'dice-fx-skip' }]);
    });

    it('판이 전체 화면을 띄운 동안에만 채팅 칸의 키를 dice-full-key로 알려요', async () => {
      connect();
      link.fullKey?.(key('a'));
      await flush();
      expect(fake.sent).toEqual([]);

      expect(fromStage(fake, { type: 'stage-full', on: true }).kept).toBe(false);
      link.fullKey?.(key('a'));
      link.fullKey?.(key('Enter'));
      await flush();
      expect(fake.sent).toEqual([{ type: 'dice-full-key' }, { type: 'dice-full-key' }]);

      fromStage(fake, { type: 'stage-full', on: false });
      link.fullKey?.(key('a'));
      await flush();
      expect(fake.sent).toHaveLength(2);
    });

    it('누르고 있는 키와 조합 키만 누른 것은 알리지 않아요', async () => {
      connect();
      fromStage(fake, { type: 'stage-full', on: true });
      link.fullKey?.(key('a', true));
      for (const k of ['Shift', 'Control', 'Alt', 'Meta', 'CapsLock']) link.fullKey?.(key(k));
      await flush();
      expect(fake.sent).toEqual([]);
    });
  });

  describe('chrome API가 없을 때', () => {
    it('리스너를 달지 못하면 빈 통로(NO_STAGE)를 돌려줘요', () => {
      vi.stubGlobal('chrome', undefined);
      expect(connectStage(requests, republish, readyChanged)).toBe(NO_STAGE);
    });

    it('빈 통로는 늘 준비되지 않았고, 굴림을 맡지 않으며, 기다리지 않아요', async () => {
      expect(NO_STAGE.isReady()).toBe(false);
      expect(await NO_STAGE.play(roll('r-1'))).toBe(false);
      await expect(NO_STAGE.played('r-1')).resolves.toBeUndefined();
      expect(() => NO_STAGE.publish(stateA)).not.toThrow();
      expect(() => NO_STAGE.skipFx()).not.toThrow();
      expect(NO_STAGE.fullKey).toBeUndefined();
    });
  });
});

describe('연출 길이 약속(holdMs)', () => {
  let fake: FakeChrome;

  beforeEach(() => {
    vi.useFakeTimers();
    fake = installFakeChrome();
  });

  afterEach(() => {
    vi.useRealTimers();
    vi.unstubAllGlobals();
  });

  it('기다리는 시간은 판이 알린 길이에 3초를 더하되 8초보다 짧지 않고 1분을 넘지 않아요. 알리지 않거나 이상한 값이면 8초예요', () => {
    expect(playedWaitMs(undefined)).toBe(8000);
    expect(playedWaitMs(4580)).toBe(8000);
    expect(playedWaitMs(5000)).toBe(8000);
    expect(playedWaitMs(9000)).toBe(12000);
    expect(playedWaitMs(10_000_000)).toBe(60_000);
    for (const bad of [Number.NaN, Number.POSITIVE_INFINITY, -1, 0, '9000', null]) expect(playedWaitMs(bad)).toBe(8000);
  });

  it('패널에서 굴린 눈을 판이 맡으며 긴 연출을 알리면, 그만큼 더 기다렸다가 넘어가요', async () => {
    const link = connectStage(makeRequests(), () => {});
    fake.dispatch({ type: 'stage-hello', ready: true });
    fake.runtimeReply = () => ({ accepted: true, holdMs: 9000 });
    let settled: boolean | undefined;
    void link.play(roll('r-1')).then((value) => (settled = value));
    await vi.advanceTimersByTimeAsync(11_999);
    expect(settled).toBeUndefined();
    await vi.advanceTimersByTimeAsync(1);
    expect(settled).toBe(true);
  });

  it('지금 연출 길이를 알려도 8초에 넘어가고, 소식이 오면 바로 끝나요', async () => {
    const link = connectStage(makeRequests(), () => {});
    fake.dispatch({ type: 'stage-hello', ready: true });
    fake.runtimeReply = () => ({ accepted: true, holdMs: 4580 });
    let settled: boolean | undefined;
    void link.play(roll('r-1')).then((value) => (settled = value));
    await vi.advanceTimersByTimeAsync(7999);
    expect(settled).toBeUndefined();
    await vi.advanceTimersByTimeAsync(1);
    expect(settled).toBe(true);

    fake.runtimeReply = () => ({ accepted: true, holdMs: 20_000 });
    let next: boolean | undefined;
    void link.play(roll('r-2')).then((value) => (next = value));
    await vi.advanceTimersByTimeAsync(100);
    fake.dispatch({ type: 'stage-played', rollId: 'r-2' });
    await vi.advanceTimersByTimeAsync(0);
    expect(next).toBe(true);
    expect(vi.getTimerCount()).toBe(0);
  });

  it('판에서 시작한 굴림은 stage-roll에 실린 길이만큼 더 기다려요. 길이가 없으면 8초예요', async () => {
    let link: StageLink = NO_STAGE;
    const waits: Record<string, boolean> = {};
    // 실제 프레임(DiceApp.rollFromStage)처럼 눈을 뽑은 뒤 답하기 전에 그 굴림의 연출을 기다리기 시작합니다.
    const requests = makeRequests();
    let next = 0;
    requests.roll.mockImplementation(async () => {
      const id = 'r-' + ++next;
      waits[id] = false;
      void link.played(id).then(() => (waits[id] = true));
      return { ok: true, roll: roll(id) };
    });
    link = connectStage(requests, () => {});

    await fake.dispatch({ type: 'stage-roll', holdMs: 10_000 }).response;
    await vi.advanceTimersByTimeAsync(12_999);
    expect(waits['r-1']).toBe(false);
    await vi.advanceTimersByTimeAsync(1);
    expect(waits['r-1']).toBe(true);

    await fake.dispatch({ type: 'stage-roll' }).response;
    await vi.advanceTimersByTimeAsync(7999);
    expect(waits['r-2']).toBe(false);
    await vi.advanceTimersByTimeAsync(1);
    expect(waits['r-2']).toBe(true);
  });
});
