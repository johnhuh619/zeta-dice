import { vi } from 'vitest';

/**
 * 단위 테스트에서 chrome API를 흉내 내는 작은 대역입니다.
 * installFakeChrome()이 vi.stubGlobal로 전역 chrome을 바꾸고, 테스트가 들여다볼 손잡이를 돌려줍니다.
 *   - storage.local, storage.session: 메모리에 둡니다. set과 remove 뒤에 onChanged로 바뀜을 알립니다(마이크로태스크로).
 *   - runtime.sendMessage: 보낸 메시지를 sent에 적고, runtimeReply가 돌려준 값을 답으로 줍니다.
 *   - runtime.onMessage: 등록된 리스너를 dispatch로 부릅니다. 크롬처럼 리스너가 true를 돌려주면 답을 나중에 받습니다.
 *   - tabs.sendMessage: 보낸 것을 tabSent에 적고, tabsReply가 돌려준 값을 답으로 줍니다.
 *   - tabs.onRemoved: removeTab으로 탭이 닫힌 것처럼 알립니다.
 * 테스트가 끝나면 vi.unstubAllGlobals()로 되돌립니다.
 */

type Items = Record<string, unknown>;
type Changes = Record<string, { oldValue?: unknown; newValue?: unknown }>;
type AreaName = 'local' | 'session';
type ChangeListener = (changes: Changes, area: AreaName) => void;
export type MessageListener = (message: unknown, sender: chrome.runtime.MessageSender, sendResponse: (reply?: unknown) => void) => unknown;

export interface TabSend {
  tabId: number;
  message: unknown;
  /** tabs.sendMessage에 넘긴 셋째 인자. 넘기지 않았으면 undefined입니다. */
  options: unknown;
}

export interface Dispatched {
  /** 리스너 가운데 하나라도 true를 돌려줘 답을 나중에 주겠다고 했는지 */
  kept: boolean;
  /** sendResponse로 받은 답. 아무도 답하지 않고 답을 미루지도 않았으면 undefined로 풀립니다. */
  response: Promise<unknown>;
}

const clone = <T>(value: T): T => (value === undefined ? value : (JSON.parse(JSON.stringify(value)) as T));

function pick(data: Items, keys?: string | string[] | Items | null): Items {
  if (keys == null) return clone(data);
  const names = typeof keys === 'string' ? [keys] : Array.isArray(keys) ? keys : Object.keys(keys);
  const out: Items = {};
  for (const name of names) if (name in data) out[name] = clone(data[name]);
  return out;
}

export function installFakeChrome() {
  const data: Record<AreaName, Items> = { local: {}, session: {} };
  const changeListeners: ChangeListener[] = [];
  const messageListeners: MessageListener[] = [];
  const removedListeners: ((tabId: number) => void)[] = [];

  const notify = (changes: Changes, area: AreaName) => {
    if (Object.keys(changes).length === 0) return;
    queueMicrotask(() => changeListeners.forEach((fn) => fn(changes, area)));
  };

  const area = (name: AreaName) => ({
    get: async (keys?: string | string[] | Items | null) => pick(data[name], keys),
    set: async (items: Items) => {
      const changes: Changes = {};
      for (const [key, value] of Object.entries(items)) {
        changes[key] = { oldValue: clone(data[name][key]), newValue: clone(value) };
        data[name][key] = clone(value);
      }
      notify(changes, name);
    },
    remove: async (keys: string | string[]) => {
      const changes: Changes = {};
      for (const key of typeof keys === 'string' ? [keys] : keys) {
        if (!(key in data[name])) continue;
        changes[key] = { oldValue: clone(data[name][key]) };
        delete data[name][key];
      }
      notify(changes, name);
    },
  });

  const fake = {
    /** 저장소의 내용. 테스트가 미리 넣어 두거나 들여다봅니다. */
    local: data.local,
    session: data.session,
    /** runtime.sendMessage로 보낸 메시지들 */
    sent: [] as unknown[],
    /** tabs.sendMessage로 보낸 것들 */
    tabSent: [] as TabSend[],
    /** runtime.sendMessage의 답을 정합니다. 던지거나 거절된 Promise를 돌려주면 sendMessage가 거절됩니다. */
    runtimeReply: (_message: unknown): unknown => undefined,
    /** tabs.sendMessage의 답을 정합니다. */
    tabsReply: (_tabId: number, _message: unknown, _options: unknown): unknown => undefined,
    chrome: {
      runtime: {
        id: 'fake-extension-id',
        sendMessage: (message: unknown): Promise<unknown> => {
          fake.sent.push(clone(message));
          try {
            return Promise.resolve(fake.runtimeReply(message));
          } catch (error) {
            return Promise.reject(error);
          }
        },
        onMessage: { addListener: (fn: MessageListener) => void messageListeners.push(fn) },
      },
      tabs: {
        sendMessage: (tabId: number, message: unknown, options?: unknown): Promise<unknown> => {
          fake.tabSent.push({ tabId, message: clone(message), options });
          try {
            return Promise.resolve(fake.tabsReply(tabId, message, options));
          } catch (error) {
            return Promise.reject(error);
          }
        },
        onRemoved: { addListener: (fn: (tabId: number) => void) => void removedListeners.push(fn) },
      },
      storage: {
        local: area('local'),
        session: area('session'),
        onChanged: { addListener: (fn: ChangeListener) => void changeListeners.push(fn) },
      },
    },
    /** 등록된 runtime.onMessage 리스너 수 */
    listenerCount: () => messageListeners.length,
    /** 다른 맥락이 보낸 메시지가 도착한 것처럼 리스너들을 부릅니다. */
    dispatch(message: unknown, sender: chrome.runtime.MessageSender = {}): Dispatched {
      let answer: (reply: unknown) => void = () => {};
      const response = new Promise<unknown>((resolve) => (answer = resolve));
      let answered = false;
      const sendResponse = (reply?: unknown) => {
        if (answered) return;
        answered = true;
        answer(reply);
      };
      let kept = false;
      for (const fn of messageListeners) if (fn(message, sender, sendResponse) === true) kept = true;
      if (!kept && !answered) sendResponse(undefined);
      return { kept, response };
    },
    /** 탭이 닫힌 것처럼 tabs.onRemoved 리스너들을 부릅니다. */
    removeTab(tabId: number): void {
      removedListeners.forEach((fn) => fn(tabId));
    },
  };

  vi.stubGlobal('chrome', fake.chrome);
  return fake;
}

export type FakeChrome = ReturnType<typeof installFakeChrome>;
