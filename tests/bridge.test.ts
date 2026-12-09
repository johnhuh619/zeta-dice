import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { StageRoll } from '../src/contract/stage-dto';
import { ChromeFramePort, type FrameRequests } from '../src/page/frame-port';
import { ask, listen, tell } from '../src/shared/bridge';
import { installFakeChrome, type FakeChrome } from './fake-chrome';

/**
 * 메시지 다리(src/shared/bridge.ts)와 판 쪽 통로(ChromeFramePort)를 고정합니다.
 * 연결이 끊겼을 때 던지지 않고, 받는 쪽은 처리기의 결과를 크롬의 방식대로(바로, 나중에, 답하지 않음) 돌려줘야 합니다.
 */

const flush = async () => {
  for (let i = 0; i < 5; i += 1) await Promise.resolve();
};

describe('메시지 다리', () => {
  let fake: FakeChrome;

  beforeEach(() => {
    fake = installFakeChrome();
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  describe('ask', () => {
    it('메시지를 그대로 보내고 받는 쪽의 답을 돌려줘요', async () => {
      fake.runtimeReply = () => ({ roomId: 'room-a' });
      expect(await ask({ type: 'get-room' })).toEqual({ roomId: 'room-a' });
      expect(fake.sent).toEqual([{ type: 'get-room' }]);
    });

    it('보내기가 거절되면 undefined예요', async () => {
      fake.runtimeReply = () => Promise.reject(new Error('Could not establish connection'));
      expect(await ask({ type: 'get-room' })).toBeUndefined();
    });

    it('익스텐션이 다시 로드되어 바로 던져도 undefined예요', async () => {
      fake.chrome.runtime.sendMessage = () => {
        throw new Error('Extension context invalidated');
      };
      expect(await ask({ type: 'get-room' })).toBeUndefined();
    });
  });

  describe('tell', () => {
    it('메시지를 그대로 보내요', async () => {
      tell({ type: 'stage-played', rollId: 'r-1' });
      await flush();
      expect(fake.sent).toEqual([{ type: 'stage-played', rollId: 'r-1' }]);
    });

    it('받는 쪽이 없어 거절되면 missed를 불러요', async () => {
      const missed = vi.fn();
      fake.runtimeReply = () => Promise.reject(new Error('Could not establish connection'));
      tell({ type: 'room-changed', roomId: 'a' }, missed);
      await flush();
      expect(missed).toHaveBeenCalledTimes(1);
    });

    it('닿으면 missed를 부르지 않아요', async () => {
      const missed = vi.fn();
      tell({ type: 'room-changed', roomId: 'a' }, missed);
      await flush();
      expect(missed).not.toHaveBeenCalled();
    });

    it('익스텐션이 다시 로드되어 바로 던지면 조용히 넘기고 missed도 부르지 않아요', async () => {
      const missed = vi.fn();
      fake.chrome.runtime.sendMessage = () => {
        throw new Error('Extension context invalidated');
      };
      expect(() => tell({ type: 'room-changed', roomId: 'a' }, missed)).not.toThrow();
      await flush();
      expect(missed).not.toHaveBeenCalled();
    });
  });

  describe('listen', () => {
    it('값을 돌려주는 처리기는 바로 답하고, 답을 미루지 않아요', async () => {
      listen({ 'dice-state': () => ({ ready: true }) });
      const result = fake.dispatch({ type: 'dice-state', state: null });
      expect(result.kept).toBe(false);
      expect(await result.response).toEqual({ ready: true });
    });

    it('Promise를 돌려주는 처리기는 답을 미뤘다가 풀리면 답해요', async () => {
      listen({ 'stage-roll': async () => ({ ok: false, reason: 'off' }) });
      const result = fake.dispatch({ type: 'stage-roll' });
      expect(result.kept).toBe(true);
      expect(await result.response).toEqual({ ok: false, reason: 'off' });
    });

    it('Promise가 거절되면 undefined로 답해요', async () => {
      listen({ 'stage-roll': () => Promise.reject(new Error('x')) });
      const result = fake.dispatch({ type: 'stage-roll' });
      expect(result.kept).toBe(true);
      expect(await result.response).toBeUndefined();
    });

    it('답이 없는 알림은 처리기만 부르고 답하지 않아요', async () => {
      const handler = vi.fn();
      listen({ 'stage-bet': handler });
      const result = fake.dispatch({ type: 'stage-bet' });
      expect(handler).toHaveBeenCalledWith({ type: 'stage-bet' }, {});
      expect(result.kept).toBe(false);
      expect(await result.response).toBeUndefined();
    });

    it('표에 없거나, 처리기가 없거나, 모양이 틀린 메시지는 무시해요', () => {
      const handler = vi.fn();
      listen({ 'stage-bet': handler });
      for (const message of [{ type: 'stage-poke' }, { type: 'toString' }, { type: 3 }, {}, null, undefined, 'stage-bet']) {
        expect(fake.dispatch(message).kept).toBe(false);
      }
      expect(handler).not.toHaveBeenCalled();
    });

    it('부를 때마다 리스너를 하나 달고, chrome API가 없으면 false예요', () => {
      expect(listen({})).toBe(true);
      expect(fake.listenerCount()).toBe(1);
      vi.stubGlobal('chrome', undefined);
      expect(listen({})).toBe(false);
    });
  });
});

describe('판 쪽 통로(ChromeFramePort)', () => {
  let fake: FakeChrome;

  beforeEach(() => {
    fake = installFakeChrome();
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('판이 하는 말을 예전과 같은 이름과 모양의 메시지로 보내요', async () => {
    const port = new ChromeFramePort();
    port.hello(true);
    port.played('r-1');
    port.toggleBet();
    port.poke();
    port.dismissEncounter();
    port.fullChanged(false);
    await flush();
    expect(fake.sent).toEqual([
      { type: 'stage-hello', ready: true },
      { type: 'stage-played', rollId: 'r-1' },
      { type: 'stage-bet' },
      { type: 'stage-poke' },
      { type: 'stage-dismiss' },
      { type: 'stage-full', on: false },
    ]);
  });

  it('굴려 달라는 요청은 stage-roll로 보내고 프레임의 답을 돌려줘요', async () => {
    fake.runtimeReply = () => ({ ok: false, reason: 'blank' });
    expect(await new ChromeFramePort().roll()).toEqual({ ok: false, reason: 'blank' });
    expect(fake.sent).toEqual([{ type: 'stage-roll' }]);
  });

  it('프레임에서 온 메시지를 판의 처리기로 넘기고, 상태와 굴림에는 바로 답해요', async () => {
    const roll = { id: 'r-2' } as StageRoll;
    const requests = {
      state: vi.fn(() => ({ ready: true })),
      rolled: vi.fn(() => ({ accepted: false })),
      fxSkip: vi.fn(),
      fullKey: vi.fn(),
    } satisfies FrameRequests;
    expect(new ChromeFramePort().listen(requests)).toBe(true);

    const state = fake.dispatch({ type: 'dice-state', state: null });
    expect(requests.state).toHaveBeenCalledWith(null);
    expect(state.kept).toBe(false);
    expect(await state.response).toEqual({ ready: true });

    const rolled = fake.dispatch({ type: 'dice-rolled', roll });
    expect(requests.rolled).toHaveBeenCalledWith(roll);
    expect(await rolled.response).toEqual({ accepted: false });

    expect(fake.dispatch({ type: 'dice-fx-skip' }).kept).toBe(false);
    expect(fake.dispatch({ type: 'dice-full-key' }).kept).toBe(false);
    expect(requests.fxSkip).toHaveBeenCalledTimes(1);
    expect(requests.fullKey).toHaveBeenCalledTimes(1);

    // 판 쪽 리스너는 판이 프레임에 보내는 메시지에 답하지 않아요.
    expect(fake.dispatch({ type: 'stage-roll' }).kept).toBe(false);
  });
});
