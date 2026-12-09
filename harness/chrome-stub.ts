/**
 * 연습용 페이지에서 chrome API를 흉내 내는 얇은 대역입니다.
 * 콘텐츠 스크립트(dist/frame.js)가 쓰는 것만 둡니다.
 *   - storage.local: localStorage에 저장하므로 새로고침해도 남습니다.
 *   - storage.onChanged: set 뒤에 변경을 알립니다.
 *   - runtime.sendMessage({type:'get-room'}): 지금 고른 연습용 방 id를 돌려줍니다.
 *   - runtime.onMessage: 방을 바꾸면 {type:'room'}을 보냅니다(백그라운드가 하는 일).
 *   - runtime.sendMessage({type:'encounter-judge'}): 판단 모델을 부르지 않고, setJudge로 정해 둔 답을 돌려줍니다.
 *     처음 답은 "키가 없음"이라 프레임은 이 기기 안의 기본 규칙으로 판단합니다.
 *     점수로 정해 둔 답({ ok: true, scores })은 백그라운드(src/background/judges)처럼 판단(종류와 세기)으로 바꿔 돌려줍니다.
 */

import { judgeReply as judgementOf, type JudgeScores } from '../src/background/judges/jev';

type Listener = (...args: unknown[]) => unknown;
type Data = Record<string, unknown>;

const STORAGE_KEY = 'zeta-dice-harness:storage';
const ROOM_KEY = 'zeta-dice-harness:room';
const DEFAULT_ROOM = 'harness-room-a';

/** 인카운터 판단의 대역. 받은 글을 적어 두고 정해 둔 답을 돌려줍니다. 기본은 "키가 없음"입니다(설치한 그대로의 상태). */
let judgeReply: unknown = { ok: false, reason: 'nokey' };
const judged: string[] = [];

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
    async sendMessage(message: { type?: string; text?: string }) {
      await later();
      if (message?.type === 'get-room') return { roomId: currentRoom() };
      if (message?.type === 'encounter-judge') {
        judged.push(message.text ?? '');
        return clone(judgeReply);
      }
      return undefined;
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
  setJudge(reply: unknown) {
    // 대역은 백그라운드 자리에 있으므로, 판단 모델의 점수는 백그라운드처럼 판단으로 바꿔 계약의 모양({ ok: true, judged })으로 둡니다.
    const scores = (reply as { ok?: unknown; scores?: unknown } | null)?.scores;
    judgeReply = scores && typeof scores === 'object' ? { ok: true, judged: judgementOf(scores as JudgeScores) } : reply;
  },
  judged: () => [...judged],
};
(window as unknown as { __harnessChrome: typeof harnessChrome }).__harnessChrome = harnessChrome;
