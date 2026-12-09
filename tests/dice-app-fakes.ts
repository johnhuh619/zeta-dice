import type { StageRoll, StageState } from '../src/contract/stage-dto';
import type { StageLink } from '../src/frame/stage-link';

/**
 * tests/dice-app.test.ts에서 쓰는 가짜들입니다.
 * 가짜 chrome은 콘텐츠 스크립트가 쓰는 만큼만 흉내 냅니다(저장소, 저장 변경 알림, 방 id 묻기와 알림).
 * 가짜 판 통로는 받은 호출을 적어 두고, 연출이 끝나는 때를 테스트가 정하게 합니다.
 */

type Data = Record<string, unknown>;
type Changes = Record<string, { oldValue?: unknown; newValue?: unknown }>;
type ChangeListener = (changes: Changes, area: string) => void;
type MessageListener = (message: unknown, sender: unknown, sendResponse: (reply: unknown) => void) => unknown;

const clone = <T>(value: T): T => (value === undefined ? value : (JSON.parse(JSON.stringify(value)) as T));

export interface FakeChrome {
  /** chrome 자리에 넣을 객체 */
  readonly api: unknown;
  /** 저장소에 든 값(복사본) */
  read(key: string): unknown;
  /** 팝업이나 다른 탭이 저장소를 바꾼 것처럼 값을 쓰고 변경을 알립니다. */
  write(key: string, value: unknown): Promise<void>;
  /** 백그라운드가 방이 바뀌었다고 알립니다. */
  pushRoom(roomId: string | null): void;
  /** 프레임이 보낸 메시지(runtime.sendMessage) */
  readonly sent: unknown[];
}

/** 메모리에 저장하는 가짜 chrome. 시작할 때 get-room에는 roomId로 답합니다. */
export function fakeChrome(initial: Data, roomId: string | null): FakeChrome {
  const data: Data = clone(initial);
  const changeListeners: ChangeListener[] = [];
  const messageListeners: MessageListener[] = [];
  const sent: unknown[] = [];

  const pick = (keys?: string | string[] | Data | null): Data => {
    if (keys == null) return clone(data);
    const names = typeof keys === 'string' ? [keys] : Array.isArray(keys) ? keys : Object.keys(keys);
    const out: Data = {};
    for (const name of names) if (name in data) out[name] = clone(data[name]);
    return out;
  };

  const set = async (items: Data): Promise<void> => {
    const changes: Changes = {};
    for (const [key, value] of Object.entries(items)) {
      changes[key] = { oldValue: clone(data[key]), newValue: clone(value) };
      data[key] = clone(value);
    }
    // 실제 chrome처럼 변경 알림은 set이 끝난 뒤에 따로 옵니다.
    void Promise.resolve().then(() => changeListeners.forEach((fn) => fn(clone(changes), 'local')));
  };

  const api = {
    runtime: {
      id: 'zeta-dice-test',
      async sendMessage(message: { type?: string }) {
        sent.push(clone(message));
        if (message?.type === 'get-room') return { roomId };
        if (message?.type === 'encounter-judge') return { ok: false, reason: 'nokey' };
        return undefined;
      },
      onMessage: { addListener: (fn: MessageListener) => void messageListeners.push(fn) },
    },
    storage: {
      local: {
        get: async (keys?: string | string[] | Data | null) => pick(keys),
        set,
        remove: async (keys: string | string[]) => {
          for (const key of typeof keys === 'string' ? [keys] : keys) delete data[key];
        },
      },
      onChanged: { addListener: (fn: ChangeListener) => void changeListeners.push(fn) },
    },
  };

  return {
    api,
    read: (key) => clone(data[key]),
    write: (key, value) => set({ [key]: value }),
    pushRoom(next) {
      messageListeners.forEach((fn) => fn({ type: 'room', roomId: next }, {}, () => {}));
    },
    sent,
  };
}

export interface FakeStage extends StageLink {
  /** 판이 떠 있는지 바꿉니다. 실제 통로처럼, 바뀌면 readyChanged를 부릅니다. */
  setReady(on: boolean): void;
  /** 판에 알린 상태들. 실제 통로와 달리 같은 상태도 거르지 않고 모두 적습니다. */
  readonly published: (StageState | null)[];
  /** 마지막으로 알린 상태 */
  last(): StageState | null | undefined;
  /** 패널에서 굴려 판에 넘긴 굴림(play) */
  readonly plays: StageRoll[];
  /** 연출이 끝나기를 기다리는 굴림 id(played) */
  readonly waits: string[];
  /** 그 굴림의 연출이 끝났다고 알립니다. play로 넘긴 굴림이면 판이 맡았다(true)고 답합니다. */
  finish(rollId: string): void;
  /** 판이 생기거나 사라질 때 부를 함수를 받습니다(connectStage의 readyChanged 자리). */
  onReadyChanged(fn: () => void): void;
  skips: number;
}

/** 가짜 판 통로. 연출은 finish를 부를 때까지 끝나지 않습니다. */
export function fakeStage(): FakeStage {
  let ready = false;
  let readyChanged: () => void = () => {};
  const done = new Map<string, Array<() => void>>();
  const waitFor = (rollId: string) =>
    new Promise<void>((resolve) => done.set(rollId, [...(done.get(rollId) ?? []), resolve]));

  const stage: FakeStage = {
    published: [],
    plays: [],
    waits: [],
    skips: 0,
    isReady: () => ready,
    publish(state) {
      stage.published.push(clone(state));
    },
    async play(roll) {
      if (!ready) return false;
      stage.plays.push(clone(roll));
      await waitFor(roll.id);
      return true;
    },
    played(rollId) {
      stage.waits.push(rollId);
      return waitFor(rollId);
    },
    skipFx() {
      stage.skips++;
    },
    setReady(on) {
      if (on === ready) return;
      ready = on;
      readyChanged();
    },
    last: () => stage.published[stage.published.length - 1],
    finish(rollId) {
      const resolvers = done.get(rollId) ?? [];
      done.delete(rollId);
      resolvers.forEach((resolve) => resolve());
    },
    onReadyChanged(fn) {
      readyChanged = fn;
    },
  };
  return stage;
}

