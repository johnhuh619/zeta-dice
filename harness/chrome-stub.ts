/**
 * 연습용 페이지에서 chrome API를 흉내 내는 얇은 대역입니다.
 * 콘텐츠 스크립트(dist/frame.js)가 쓰는 것만 둡니다.
 *   - storage.local: localStorage에 저장하므로 새로고침해도 남습니다.
 *   - storage.onChanged: set 뒤에 변경을 알립니다.
 *   - runtime.sendMessage({type:'get-room'}): 지금 고른 연습용 방 id를 돌려줍니다.
 *   - runtime.onMessage: 방을 바꾸면 {type:'room'}을 보냅니다(백그라운드가 하는 일).
 */

type Listener = (...args: unknown[]) => unknown;
type Data = Record<string, unknown>;

const STORAGE_KEY = 'zeta-dice-harness:storage';
const ROOM_KEY = 'zeta-dice-harness:room';
const DEFAULT_ROOM = 'harness-room-a';

const messageListeners: Listener[] = [];
const changeListeners: Listener[] = [];

const read = (): Data => JSON.parse(localStorage.getItem(STORAGE_KEY) ?? '{}') as Data;
const write = (data: Data) => localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
const clone = <T>(value: T): T => (value === undefined ? value : (JSON.parse(JSON.stringify(value)) as T));
const later = () => new Promise((resolve) => setTimeout(resolve, 0));

function pick(data: Data, keys?: string | string[] | Data | null): Data {
  if (keys == null) return clone(data);
  const names = typeof keys === 'string' ? [keys] : Array.isArray(keys) ? keys : Object.keys(keys);
  const out: Data = {};
  for (const name of names) if (name in data) out[name] = clone(data[name]);
  return out;
}

function notify(changes: Record<string, { oldValue?: unknown; newValue?: unknown }>): void {
  setTimeout(() => changeListeners.forEach((fn) => fn(changes, 'local')), 0);
}

const local = {
  async get(keys?: string | string[] | Data | null) {
    await later();
    return pick(read(), keys);
  },
  async set(items: Data) {
    await later();
    const data = read();
    const changes: Record<string, { oldValue?: unknown; newValue?: unknown }> = {};
    for (const [key, value] of Object.entries(items)) {
      changes[key] = { oldValue: clone(data[key]), newValue: clone(value) };
      data[key] = clone(value);
    }
    write(data);
    notify(changes);
  },
  async remove(keys: string | string[]) {
    await later();
    const data = read();
    for (const key of typeof keys === 'string' ? [keys] : keys) delete data[key];
    write(data);
  },
};

export function currentRoom(): string {
  return localStorage.getItem(ROOM_KEY) ?? DEFAULT_ROOM;
}

const stub = {
  runtime: {
    id: 'zeta-dice-harness',
    async sendMessage(message: { type?: string }) {
      await later();
      return message?.type === 'get-room' ? { roomId: currentRoom() } : undefined;
    },
    onMessage: { addListener: (fn: Listener) => void messageListeners.push(fn) },
  },
  storage: {
    local,
    onChanged: { addListener: (fn: Listener) => void changeListeners.push(fn) },
  },
};

Object.defineProperty(window, 'chrome', { value: stub, configurable: true, writable: true });

const harnessChrome = {
  currentRoom,
  setRoom(roomId: string) {
    localStorage.setItem(ROOM_KEY, roomId);
    messageListeners.forEach((fn) => fn({ type: 'room', roomId }, {}, () => {}));
  },
  resetStorage() {
    localStorage.removeItem(STORAGE_KEY);
  },
  dump: read,
};
(window as unknown as { __harnessChrome: typeof harnessChrome }).__harnessChrome = harnessChrome;
