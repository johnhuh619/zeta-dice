import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { JEV_ENDPOINT, JEV_TIMEOUT_MS, JUDGE_IDS, buildJudgeBody } from '../src/background/judges/jev';
import { pickKey } from '../src/background/judges';
import { installFakeChrome, type FakeChrome } from './fake-chrome';

/**
 * 백그라운드(src/background/main.ts)의 길 정하기와 판단 요청을 고정합니다.
 * 백그라운드는 import될 때 리스너를 다므로, 테스트마다 가짜 chrome을 넣은 뒤 새로 불러옵니다.
 * 메시지 이름과 페이로드 모양, 저장소 키('tab:<탭 id>', 'encounter-enabled', 'encounter-key')를 글자 그대로 단언합니다.
 * 2단계에서 경로 표와 판단 모델 묶음(judges)으로 바꿔도 이 모양은 그대로여야 합니다.
 * 예외는 판단 요청(encounter-judge)의 답 하나입니다. 계약을 바꿔 점수 대신 판단(종류와 세기)을 싣습니다.
 */

const flush = async () => {
  for (let i = 0; i < 10; i += 1) await Promise.resolve();
};

/** 채팅 프레임이나 바깥 페이지(탭 안의 콘텐츠 스크립트)가 보낸 것 */
const fromTab = (tabId: number, frameId = 0): chrome.runtime.MessageSender => ({ id: 'fake-extension-id', tab: { id: tabId } as chrome.tabs.Tab, frameId });
/** 팝업(익스텐션 자신의 페이지)이 보낸 것. 탭 안에 있지 않습니다. */
const fromPopup: chrome.runtime.MessageSender = { id: 'fake-extension-id' };

const answers = Object.fromEntries(JUDGE_IDS.map((id, i) => [id, { noul: i / 10 }]));
/**
 * 위 점수(closed 0, demand 0.1, ..., threat 0.7, danger 0.8)에서 나오는 판단. 위협과 신체적 위험이 "예"라 강한 위기입니다.
 * 판단 요청의 답은 예전에 점수를 그대로 실었고, 2단계에서 판단만 싣도록 계약을 바꿨습니다.
 */
const judged = { kind: 'crisis', level: 'strong' };

function jsonResponse(status: number, body: unknown) {
  return {
    ok: status >= 200 && status < 300,
    status,
    json: async () => body,
  };
}

describe('백그라운드', () => {
  let fake: FakeChrome;
  let fetchMock: ReturnType<typeof vi.fn>;

  beforeEach(async () => {
    vi.resetModules();
    fake = installFakeChrome();
    fetchMock = vi.fn(async () => jsonResponse(200, { answers }));
    vi.stubGlobal('fetch', fetchMock);
    await import('../src/background/main');
  });

  afterEach(() => {
    vi.useRealTimers();
    vi.unstubAllGlobals();
  });

  it('리스너를 하나 달아요', () => {
    expect(fake.listenerCount()).toBe(1);
  });

  describe('프레임과 판 사이 중계', () => {
    const diceTypes = [
      { type: 'dice-state', state: null },
      { type: 'dice-rolled', roll: { id: 'r-1', faces: [2, 6] } },
      { type: 'dice-fx-skip' },
      { type: 'dice-full-key' },
    ];
    const stageTypes = [
      { type: 'stage-hello', ready: true },
      { type: 'stage-roll' },
      { type: 'stage-bet' },
      { type: 'stage-poke' },
      { type: 'stage-played', rollId: 'r-1' },
      { type: 'stage-dismiss' },
      { type: 'stage-full', on: true },
    ];

    it.each(diceTypes)('$type(dice-로 시작)는 보낸 탭의 맨 위 프레임(frameId 0)으로 보내고 답을 돌려줘요', async (message) => {
      fake.tabsReply = () => ({ accepted: true });
      const result = fake.dispatch(message, fromTab(12, 3));
      expect(result.kept).toBe(true);
      expect(await result.response).toEqual({ accepted: true });
      expect(fake.tabSent).toEqual([{ tabId: 12, message, options: { frameId: 0 } }]);
    });

    it.each(stageTypes)('$type(stage-로 시작)는 보낸 탭 전체로 보내고 답을 돌려줘요', async (message) => {
      fake.tabsReply = () => ({ ok: false, reason: 'off' });
      const result = fake.dispatch(message, fromTab(12));
      expect(result.kept).toBe(true);
      expect(await result.response).toEqual({ ok: false, reason: 'off' });
      expect(fake.tabSent).toEqual([{ tabId: 12, message, options: undefined }]);
    });

    it('받는 쪽이 없어 보내기가 실패하면 undefined로 답해요', async () => {
      fake.tabsReply = () => Promise.reject(new Error('Could not establish connection'));
      const dice = fake.dispatch({ type: 'dice-state', state: null }, fromTab(4));
      const stage = fake.dispatch({ type: 'stage-roll' }, fromTab(4));
      expect(dice.kept).toBe(true);
      expect(stage.kept).toBe(true);
      expect(await dice.response).toBeUndefined();
      expect(await stage.response).toBeUndefined();
    });

    it('탭 밖에서 온 중계 메시지는 버려요', async () => {
      const result = fake.dispatch({ type: 'dice-state', state: null }, fromPopup);
      expect(result.kept).toBe(false);
      expect(fake.dispatch({ type: 'stage-roll' }, {}).kept).toBe(false);
      await flush();
      expect(fake.tabSent).toEqual([]);
    });

    it('앞부분이 dice-나 stage-가 아닌 모르는 메시지는 중계하지 않아요', async () => {
      // 'room'은 백그라운드가 프레임에 보내는 메시지라, 탭에서 와도 다시 보내지 않습니다.
      expect(fake.dispatch({ type: 'room', roomId: 'x' }, fromTab(4)).kept).toBe(false);
      expect(fake.dispatch({ type: 'something-else' }, fromTab(4)).kept).toBe(false);
      expect(fake.dispatch({ type: 'dicey' }, fromTab(4)).kept).toBe(false);
      await flush();
      expect(fake.tabSent).toEqual([]);
    });
  });

  describe('탭마다의 방 id', () => {
    it('room-changed는 탭의 방 id를 session 저장소의 tab:<탭 id>에 적고, 그 탭에 room으로 알려요', async () => {
      const result = fake.dispatch({ type: 'room-changed', roomId: 'room-a' }, fromTab(7));
      expect(result.kept).toBe(false);
      await flush();
      expect(fake.session).toEqual({ 'tab:7': 'room-a' });
      expect(fake.local).toEqual({});
      expect(fake.tabSent).toEqual([{ tabId: 7, message: { type: 'room', roomId: 'room-a' }, options: undefined }]);
    });

    it('방이 아니면(null) null을 적고 알려요', async () => {
      fake.dispatch({ type: 'room-changed', roomId: 'room-a' }, fromTab(7));
      fake.dispatch({ type: 'room-changed', roomId: null }, fromTab(7));
      await flush();
      expect(fake.session).toEqual({ 'tab:7': null });
      expect(fake.tabSent[1]).toEqual({ tabId: 7, message: { type: 'room', roomId: null }, options: undefined });
    });

    it('프레임 스크립트가 아직 없어 알리기가 실패해도 조용히 넘어가요', async () => {
      fake.tabsReply = () => Promise.reject(new Error('Could not establish connection'));
      fake.dispatch({ type: 'room-changed', roomId: 'room-a' }, fromTab(7));
      await flush();
      expect(fake.session).toEqual({ 'tab:7': 'room-a' });
    });

    it('get-room은 보낸 탭의 방 id를 RoomReply로 답해요', async () => {
      fake.session['tab:7'] = 'room-a';
      fake.session['tab:8'] = 'room-b';
      const result = fake.dispatch({ type: 'get-room' }, fromTab(7));
      expect(result.kept).toBe(true);
      expect(await result.response).toEqual({ roomId: 'room-a' });
    });

    it('get-room은 모르는 탭이면 roomId: null로 답해요', async () => {
      expect(await fake.dispatch({ type: 'get-room' }, fromTab(9)).response).toEqual({ roomId: null });
    });

    it('get-room은 저장소를 읽지 못하면 roomId: null로 답해요', async () => {
      fake.chrome.storage.session.get = async () => {
        throw new Error('gone');
      };
      expect(await fake.dispatch({ type: 'get-room' }, fromTab(7)).response).toEqual({ roomId: null });
    });

    it('get-tab-room은 팝업이 고른 탭의 방 id를 답해요', async () => {
      fake.session['tab:21'] = 'room-c';
      const result = fake.dispatch({ type: 'get-tab-room', tabId: 21 }, fromPopup);
      expect(result.kept).toBe(true);
      expect(await result.response).toEqual({ roomId: 'room-c' });
    });

    it('get-tab-room은 빈 글자, null, 글자가 아닌 값, 모르는 탭이면 roomId: null로 답해요', async () => {
      fake.session['tab:1'] = '';
      fake.session['tab:2'] = null;
      fake.session['tab:3'] = 42;
      for (const tabId of [1, 2, 3, 4]) {
        expect(await fake.dispatch({ type: 'get-tab-room', tabId }, fromPopup).response).toEqual({ roomId: null });
      }
    });

    it('get-tab-room은 저장소를 읽지 못하면 roomId: null로 답해요', async () => {
      fake.chrome.storage.session.get = async () => {
        throw new Error('gone');
      };
      expect(await fake.dispatch({ type: 'get-tab-room', tabId: 21 }, fromPopup).response).toEqual({ roomId: null });
    });

    it('get-tab-room은 이 익스텐션이 보낸 것만 받아요', async () => {
      fake.session['tab:21'] = 'room-c';
      const result = fake.dispatch({ type: 'get-tab-room', tabId: 21 }, { id: 'other-extension' });
      expect(result.kept).toBe(false);
      expect(await result.response).toBeUndefined();
    });

    it('탭이 닫히면 그 탭의 방 id를 지워요', async () => {
      fake.session['tab:7'] = 'room-a';
      fake.session['tab:8'] = 'room-b';
      fake.removeTab(7);
      await flush();
      expect(fake.session).toEqual({ 'tab:8': 'room-b' });
    });
  });

  describe('판단 요청(encounter-judge)', () => {
    const ask = (text = '택시 세워달라고 할까?') => fake.dispatch({ type: 'encounter-judge', text }, fromTab(5));

    it('키가 없으면 바깥으로 보내지 않고 nokey로 답해요', async () => {
      const result = ask();
      expect(result.kept).toBe(true);
      expect(await result.response).toEqual({ ok: false, reason: 'nokey' });
      expect(fetchMock).not.toHaveBeenCalled();
    });

    it('키가 빈칸뿐이거나 글자가 아니면 nokey예요', async () => {
      fake.local['encounter-key'] = '   ';
      expect(await ask().response).toEqual({ ok: false, reason: 'nokey' });
      fake.local['encounter-key'] = 12345;
      expect(await ask().response).toEqual({ ok: false, reason: 'nokey' });
      expect(fetchMock).not.toHaveBeenCalled();
    });

    it('체험용 키 스위치를 켜고 자기 키가 없으면 체험용 키로 물어요', async () => {
      fake.local['encounter-demo'] = true;
      expect(await ask().response).toEqual({ ok: true, judged });
      expect(fetchMock).toHaveBeenCalledTimes(1);
      const [, init] = fetchMock.mock.calls[0] as [string, RequestInit];
      // 테스트에서는 vitest.config.ts의 define이 체험용 키 자리에 'demo-test-key'를 넣습니다.
      expect(init.headers).toEqual({ Authorization: 'Bearer demo-test-key', 'Content-Type': 'application/json' });
    });

    it('자기 키가 있으면 체험용 키보다 먼저 써요', async () => {
      fake.local['encounter-demo'] = true;
      fake.local['encounter-key'] = ' k-own ';
      await ask().response;
      const [, init] = fetchMock.mock.calls[0] as [string, RequestInit];
      expect(init.headers).toEqual({ Authorization: 'Bearer k-own', 'Content-Type': 'application/json' });
    });

    it('체험용 키 스위치는 true일 때만 켜짐이에요. 처음(값 없음)에는 바깥으로 보내지 않아요', async () => {
      for (const value of [undefined, false, 'true', 1]) {
        if (value === undefined) delete fake.local['encounter-demo'];
        else fake.local['encounter-demo'] = value;
        expect(await ask().response).toEqual({ ok: false, reason: 'nokey' });
      }
      expect(fetchMock).not.toHaveBeenCalled();
    });

    it('인카운터를 끄면 체험용 키를 켜 두어도 off예요', async () => {
      fake.local['encounter-enabled'] = false;
      fake.local['encounter-demo'] = true;
      expect(await ask().response).toEqual({ ok: false, reason: 'off' });
      expect(fetchMock).not.toHaveBeenCalled();
    });

    it('체험용 키 없이 빌드했으면 스위치를 켜도 키가 없어요', () => {
      expect(pickKey('', true, '')).toBe('');
      expect(pickKey(undefined, true, 'demo')).toBe('demo');
      expect(pickKey('mine', true, 'demo')).toBe('mine');
    });

    it('스위치가 false로 저장돼 있으면 키가 있어도 없어도 off예요', async () => {
      fake.local['encounter-enabled'] = false;
      expect(await ask().response).toEqual({ ok: false, reason: 'off' });
      fake.local['encounter-key'] = 'k-1';
      expect(await ask().response).toEqual({ ok: false, reason: 'off' });
      expect(fetchMock).not.toHaveBeenCalled();
    });

    it('스위치는 false일 때만 꺼짐이에요. 값이 없거나 true거나 다른 값이면 물어봐요', async () => {
      fake.local['encounter-key'] = 'k-1';
      for (const value of [undefined, true, 'false', 0]) {
        if (value === undefined) delete fake.local['encounter-enabled'];
        else fake.local['encounter-enabled'] = value;
        expect(await ask().response).toEqual({ ok: true, judged });
      }
      expect(fetchMock).toHaveBeenCalledTimes(4);
    });

    it('키의 앞뒤 빈칸을 떼고 Bearer로 붙여, 답변 하나를 판단 모델 주소에 POST해요', async () => {
      fake.local['encounter-key'] = '  k-secret  ';
      const text = '  너, 지금 나한테 거짓말한 거야?  ';
      const result = ask(text);
      expect(await result.response).toEqual({ ok: true, judged });
      expect(fetchMock).toHaveBeenCalledTimes(1);
      const [url, init] = fetchMock.mock.calls[0] as [string, RequestInit];
      expect(url).toBe(JEV_ENDPOINT);
      expect(init.method).toBe('POST');
      expect(init.headers).toEqual({ Authorization: 'Bearer k-secret', 'Content-Type': 'application/json' });
      expect(init.body).toBe(buildJudgeBody(text));
      expect(init.signal).toBeInstanceOf(AbortSignal);
      expect(Object.keys(init).sort()).toEqual(['body', 'headers', 'method', 'signal']);
    });

    it('401과 403은 key, 그 밖의 실패 상태는 error로 답해요', async () => {
      fake.local['encounter-key'] = 'k-1';
      fetchMock.mockImplementation(async () => jsonResponse(401, {}));
      expect(await ask().response).toEqual({ ok: false, reason: 'key' });
      fetchMock.mockImplementation(async () => jsonResponse(403, {}));
      expect(await ask().response).toEqual({ ok: false, reason: 'key' });
      fetchMock.mockImplementation(async () => jsonResponse(500, {}));
      expect(await ask().response).toEqual({ ok: false, reason: 'error' });
      fetchMock.mockImplementation(async () => jsonResponse(429, {}));
      expect(await ask().response).toEqual({ ok: false, reason: 'error' });
    });

    it('답의 모양이 틀리거나 읽지 못하면 error예요', async () => {
      fake.local['encounter-key'] = 'k-1';
      fetchMock.mockImplementation(async () => jsonResponse(200, { answers: { ...answers, force: undefined } }));
      expect(await ask().response).toEqual({ ok: false, reason: 'error' });
      fetchMock.mockImplementation(async () => ({
        ok: true,
        status: 200,
        json: async () => {
          throw new SyntaxError('bad json');
        },
      }));
      expect(await ask().response).toEqual({ ok: false, reason: 'error' });
    });

    it('연결에 실패하면 error예요', async () => {
      fake.local['encounter-key'] = 'k-1';
      fetchMock.mockImplementation(async () => {
        throw new TypeError('Failed to fetch');
      });
      expect(await ask().response).toEqual({ ok: false, reason: 'error' });
    });

    it('JEV_TIMEOUT_MS(3초) 안에 답이 없으면 요청을 끊고 timeout으로 답해요', async () => {
      vi.useFakeTimers();
      fake.local['encounter-key'] = 'k-1';
      fetchMock.mockImplementation(
        (_url: string, init: RequestInit) =>
          new Promise((_resolve, reject) => {
            init.signal?.addEventListener('abort', () => reject(new DOMException('aborted', 'AbortError')));
          }),
      );
      let reply: unknown;
      void ask().response.then((value) => (reply = value));
      await vi.advanceTimersByTimeAsync(JEV_TIMEOUT_MS - 1);
      expect(reply).toBeUndefined();
      await vi.advanceTimersByTimeAsync(1);
      expect(reply).toEqual({ ok: false, reason: 'timeout' });
      expect(JEV_TIMEOUT_MS).toBe(3000);
    });

    it('답이 오면 끊기 타이머를 치워요', async () => {
      vi.useFakeTimers();
      fake.local['encounter-key'] = 'k-1';
      await ask().response;
      expect(vi.getTimerCount()).toBe(0);
    });

    it('탭 밖에서 온 판단 요청은 받지 않아요', async () => {
      fake.local['encounter-key'] = 'k-1';
      const result = fake.dispatch({ type: 'encounter-judge', text: 'x' }, fromPopup);
      expect(result.kept).toBe(false);
      await flush();
      expect(fetchMock).not.toHaveBeenCalled();
    });

    it('판단 요청은 탭으로 중계하지 않아요', async () => {
      await ask().response;
      expect(fake.tabSent).toEqual([]);
    });
  });
});
