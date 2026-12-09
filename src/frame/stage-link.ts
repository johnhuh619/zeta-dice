import type { StageRoll, StageState } from '../contract/stage-dto';
import type { ExtMessage, PlayReply, RollReply, StageReady } from '../messages';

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
 * 연출이 끝났다는 소식을 이만큼 기다립니다. 가장 긴 연출은 와이드의 굴림입니다. 도입(상대의 말, 내 시도, 내 말풍선의 빛남, 쉼)이 2.2초까지,
 * 높이 던진 굴림이 1.55초쯤, 대성공과 대실패의 연출이 0.85초까지라 4.6초쯤 걸립니다. 넉넉히 두 배 가까이 기다립니다.
 */
const PLAYED_TIMEOUT_MS = 8000;

/**
 * republish는 판이 새로 떴을 때 지금 상태를 다시 보내 달라는 부탁이고,
 * readyChanged는 판이 생겼거나 사라졌으니 화면(입력창 위의 띠)을 맞춰 달라는 알림입니다.
 */
export function connectStage(requests: StageRequests, republish: () => void, readyChanged: () => void = () => {}): StageLink {
  let ready = false;
  /** 판이 굴림을 창 전체로 띄워 둔 동안 참입니다. 그동안 채팅 칸은 가려져 있지만 입력창에 키보드 초점이 남아 있을 수 있습니다. */
  let fullOpen = false;
  let lastSent: string | undefined;
  const waiting = new Map<string, () => void>();
  const setReady = (next: boolean) => {
    if (next === ready) return;
    ready = next;
    readyChanged();
  };

  const send = <T>(message: ExtMessage): Promise<T | undefined> => {
    try {
      return (chrome.runtime.sendMessage(message) as Promise<T | undefined>).catch(() => undefined);
    } catch {
      // 익스텐션이 다시 로드되어 연결이 끊겼습니다.
      return Promise.resolve(undefined);
    }
  };

  const played = (rollId: string) =>
    new Promise<void>((resolve) => {
      const done = () => {
        clearTimeout(timer);
        waiting.delete(rollId);
        resolve();
      };
      const timer = setTimeout(done, PLAYED_TIMEOUT_MS);
      waiting.set(rollId, done);
    });

  try {
    chrome.runtime.onMessage.addListener((message: ExtMessage, _sender, sendResponse) => {
      switch (message?.type) {
        case 'stage-hello':
          // 판이 새로 떴거나 사라졌습니다. 지금 상태를 다시 보냅니다.
          setReady(message.ready);
          lastSent = undefined;
          republish();
          return;
        case 'stage-roll':
          void requests.roll().then(sendResponse);
          return true; // 눈을 뽑아 저장한 뒤에 답합니다.
        case 'stage-bet':
          requests.toggleBet();
          return;
        case 'stage-poke':
          requests.poke();
          return;
        case 'stage-dismiss':
          requests.dismissEncounter();
          return;
        case 'stage-full':
          fullOpen = message.on;
          return;
        case 'stage-played':
          waiting.get(message.rollId)?.();
          return;
      }
    });
  } catch {
    return NO_STAGE;
  }

  return {
    isReady: () => ready,
    publish(state) {
      const json = JSON.stringify(state);
      if (json === lastSent) return;
      lastSent = json;
      // 판은 상태를 받을 때마다 자기가 준비됐는지 답합니다. 프레임이 판보다 늦게 떠도 이렇게 알게 됩니다.
      void send<StageReady>({ type: 'dice-state', state }).then((reply) => {
        setReady(reply?.ready === true);
      });
    },
    async play(roll) {
      if (!ready) return false;
      const done = played(roll.id);
      const reply = await send<PlayReply>({ type: 'dice-rolled', roll });
      if (!reply?.accepted) {
        waiting.get(roll.id)?.();
        return false;
      }
      await done;
      return true;
    },
    played,
    skipFx() {
      void send({ type: 'dice-fx-skip' });
    },
    fullKey(event) {
      if (!fullOpen || event.repeat || ['Shift', 'Control', 'Alt', 'Meta', 'CapsLock'].includes(event.key)) return;
      void send({ type: 'dice-full-key' });
    },
  };
}
