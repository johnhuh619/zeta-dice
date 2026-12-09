import type { RollReply } from '../contract/messages';
import type { StageRoll, StageState } from '../contract/stage-dto';
import { ask, listen, tell } from '../shared/bridge';

/**
 * 바깥 페이지 오른쪽 여백의 주사위 판(src/page)과 이야기하는 통로입니다.
 * 판은 있을 수도 없을 수도 있습니다(창이 좁거나, WebGL을 못 쓰거나, 연습용 페이지이거나).
 * 판이 없으면 play가 false를 돌려주고, 프레임은 패널 안에서 숫자를 굴리는 예전 연출을 씁니다.
 */
export interface StageLink {
  /** 판이 떠 있어 연출을 맡을 수 있는지 */
  isReady(): boolean;
  /** 방의 상태를 판에 알립니다. 지난번과 같으면 보내지 않습니다. null이면 판을 걷습니다. */
  publish(state: StageState | null): void;
  /** 패널에서 굴린 눈을 판에서 굴려 보여 줍니다. 판이 연출을 끝까지 맡았으면 true입니다. */
  play(roll: StageRoll): Promise<boolean>;
  /** 판에서 시작한 굴림의 연출이 끝날 때까지 기다립니다. 판이 사라졌으면 조금 기다리다 넘어갑니다. */
  played(rollId: string): Promise<void>;
  /** 지나가는 중인 인카운터 등장 연출을 바로 끝내 달라고 바깥 페이지에 알립니다. */
  skipFx(): void;
  /** 채팅 칸에서 키를 눌렀습니다. 판이 굴림을 창 전체로 띄워 둔 동안이면 닫아 달라고 알립니다. */
  fullKey?(event: KeyboardEvent): void;
}

/** 판이 프레임에 부탁하는 일들 */
export interface StageRequests {
  /** 유저가 판을 눌러 굴렸습니다. 눈을 뽑아 돌려줍니다. */
  roll(): Promise<RollReply>;
  toggleBet(): void;
  /** 보내지 않은 판정이 있는데 판을 눌렀습니다. */
  poke(): void;
  /** 인카운터의 넘기기를 눌렀습니다. */
  dismissEncounter(): void;
}

/** 판이 없을 때 쓰는 빈 통로 */
export const NO_STAGE: StageLink = {
  isReady: () => false,
  publish() {},
  play: () => Promise.resolve(false),
  played: () => Promise.resolve(),
  skipFx() {},
};

/**
 * 연출이 끝났다는 소식을 적어도 이만큼 기다립니다. 판이 연출 길이(holdMs)를 알려 오지 않으면(옛 판) 이만큼만 기다립니다.
 * 가장 긴 연출은 와이드의 굴림입니다. 도입(상대의 말, 내 시도, 내 말풍선의 빛남, 쉼)이 2.2초까지,
 * 높이 던진 굴림이 1.55초쯤, 대성공과 대실패의 연출이 0.85초까지라 4.6초쯤 걸립니다(page/stage-timing.ts). 넉넉히 두 배 가까이 기다립니다.
 */
const PLAYED_TIMEOUT_MS = 8000;
/** 판이 알려 온 연출 길이에 더하는 여유. 메시지가 오가는 시간과 바쁜 탭에서 늦어지는 그리기를 덮습니다. */
const PLAYED_GRACE_MS = 3000;
/** 판이 알려 온 연출 길이가 아무리 길어도 이만큼까지만 기다립니다. 판이 잘못된 값을 보내도 굴림이 끝나지 않은 채로 남지 않게 합니다. */
const PLAYED_MAX_MS = 60_000;

/**
 * 연출이 끝났다는 소식을 얼마나 기다릴지. 판이 알려 온 연출 길이(holdMs)에 여유를 더하되 8초보다 짧게 기다리지는 않습니다.
 * 지금의 연출(가장 길어 4.6초쯤)에서는 늘 8초입니다. 연출이 길어지면 그만큼 더 기다려, 결과가 보이기 전에 지문이 붙지 않게 합니다.
 */
export function playedWaitMs(holdMs: unknown): number {
  if (typeof holdMs !== 'number' || !Number.isFinite(holdMs) || holdMs <= 0) return PLAYED_TIMEOUT_MS;
  return Math.min(PLAYED_MAX_MS, Math.max(PLAYED_TIMEOUT_MS, holdMs + PLAYED_GRACE_MS));
}

/** 연출이 끝나기를 기다리는 굴림 하나 */
interface Waiter {
  /** 기다림을 끝냅니다. */
  done(): void;
  /** 판이 알려 온 연출 길이로 기다릴 시간을 늘립니다. 기다리기 시작한 때부터 셉니다. */
  hold(holdMs: unknown): void;
}

/**
 * republish는 판이 새로 떴을 때 지금 상태를 다시 보내 달라는 부탁이고,
 * readyChanged는 판이 생겼거나 사라졌으니 화면(입력창 위의 띠)을 맞춰 달라는 알림입니다.
 */
export function connectStage(requests: StageRequests, republish: () => void, readyChanged: () => void = () => {}): StageLink {
  let ready = false;
  /** 판이 굴림을 창 전체로 띄워 둔 동안 참입니다. 그동안 채팅 칸은 가려져 있지만 입력창에 키보드 초점이 남아 있을 수 있습니다. */
  let fullOpen = false;
  let lastSent: string | undefined;
  const waiting = new Map<string, Waiter>();
  const setReady = (next: boolean) => {
    if (next === ready) return;
    ready = next;
    readyChanged();
  };

  const played = (rollId: string) =>
    new Promise<void>((resolve) => {
      const startedAt = Date.now();
      let timer: ReturnType<typeof setTimeout> | undefined;
      const done = () => {
        clearTimeout(timer);
        waiting.delete(rollId);
        resolve();
      };
      timer = setTimeout(done, PLAYED_TIMEOUT_MS);
      waiting.set(rollId, {
        done,
        hold(holdMs) {
          const wait = playedWaitMs(holdMs);
          if (wait <= PLAYED_TIMEOUT_MS) return;
          clearTimeout(timer);
          timer = setTimeout(done, Math.max(0, startedAt + wait - Date.now()));
        },
      });
    });

  const listening = listen({
    'stage-hello'(message) {
      // 판이 새로 떴거나 사라졌습니다. 지금 상태를 다시 보냅니다.
      setReady(message.ready);
      lastSent = undefined;
      republish();
    },
    // 눈을 뽑아 저장한 뒤에 답합니다. 그사이에 프레임은 이 굴림의 연출이 끝나기를 기다리기 시작하므로(played),
    // 판이 알려 온 연출 길이로 그 기다림을 늘립니다.
    async 'stage-roll'(message) {
      const reply = await requests.roll();
      if (reply.ok) waiting.get(reply.roll.id)?.hold(message.holdMs);
      return reply;
    },
    'stage-bet'() {
      requests.toggleBet();
    },
    'stage-poke'() {
      requests.poke();
    },
    'stage-dismiss'() {
      requests.dismissEncounter();
    },
    'stage-full'(message) {
      fullOpen = message.on;
    },
    'stage-played'(message) {
      waiting.get(message.rollId)?.done();
    },
  });
  if (!listening) return NO_STAGE;

  return {
    isReady: () => ready,
    publish(state) {
      const json = JSON.stringify(state);
      if (json === lastSent) return;
      lastSent = json;
      // 판은 상태를 받을 때마다 자기가 준비됐는지 답합니다. 프레임이 판보다 늦게 떠도 이렇게 알게 됩니다.
      void ask({ type: 'dice-state', state }).then((reply) => {
        setReady(reply?.ready === true);
      });
    },
    async play(roll) {
      if (!ready) return false;
      const done = played(roll.id);
      const reply = await ask({ type: 'dice-rolled', roll });
      if (!reply?.accepted) {
        waiting.get(roll.id)?.done();
        return false;
      }
      waiting.get(roll.id)?.hold(reply.holdMs);
      await done;
      return true;
    },
    played,
    skipFx() {
      tell({ type: 'dice-fx-skip' });
    },
    fullKey(event) {
      if (!fullOpen || event.repeat || ['Shift', 'Control', 'Alt', 'Meta', 'CapsLock'].includes(event.key)) return;
      tell({ type: 'dice-full-key' });
    },
  };
}
