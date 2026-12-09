import type { PlayReply, RollReply, StageReady } from '../contract/messages';
import type { StageRoll, StageState } from '../contract/stage-dto';
import { ask, listen, tell } from '../shared/bridge';

/**
 * 판(바깥 페이지)이 채팅 프레임과 이야기하는 통로입니다. 판의 동작(StageController)과 판을 띄우는 곳(stage-main)은
 * 메시지의 모양을 모르고 이 통로만 봅니다. 프레임 쪽의 같은 통로는 frame/stage-link.ts의 StageLink입니다.
 *
 * 크롬 메시지로 잇는 구현은 ChromeFramePort입니다. 프레임 없이 판만 움직이려면(시연 같은 것) 이 모양의 통로를 하나 더 만들면 됩니다.
 */
export interface FramePort {
  /** 판을 쓸 수 있게 됐거나(참) 못 쓰게 됐다고(거짓) 알립니다. 프레임은 지금 상태를 다시 보냅니다. */
  hello(ready: boolean): void;
  /**
   * 유저가 판을 눌러 굴렸습니다. 프레임이 눈을 정해 돌려줍니다. 프레임이 없으면 undefined입니다.
   * holdMs는 판이 예상하는 연출 길이(ms)입니다. 프레임은 그만큼은 연출이 끝났다는 소식을 기다립니다.
   */
  roll(holdMs?: number): Promise<RollReply | undefined>;
  /** 그 굴림의 연출이 끝났다고 알립니다. */
  played(rollId: string): void;
  /** 운 걸기를 켜거나 꺼 달라고 합니다. */
  toggleBet(): void;
  /** 보내지 않은 판정이 있는데 판을 눌렀다고 알립니다. 프레임이 입력창 위의 띠로 알려 줍니다. */
  poke(): void;
  /** 인카운터의 넘기기를 눌렀다고 알립니다. */
  dismissEncounter(): void;
  /** 굴림을 창 전체로 띄웠거나(참) 닫았다고(거짓) 알립니다. 떠 있는 동안 프레임이 채팅 칸에서 누른 키를 알려 줍니다. */
  fullChanged(on: boolean): void;
  /** 프레임에서 오는 것을 받을 곳을 답니다. 한 번만 부릅니다. 달지 못하면(chrome API가 없음) false입니다. */
  listen(requests: FrameRequests): boolean;
}

/** 프레임이 판에 알리거나 부탁하는 일들. 판을 띄우는 곳(stage-main)이 구현합니다. */
export interface FrameRequests {
  /** 지금 방의 상태가 왔습니다. null이면 판을 걷습니다. 판이 그릴 준비가 됐는지 돌려줍니다. */
  state(state: StageState | null): StageReady;
  /** 패널에서 굴렸습니다. 이 눈으로 굴려 보여 줄 수 있으면 accepted가 참이고, 그때 holdMs에 예상하는 연출 길이를 담습니다. */
  rolled(roll: StageRoll): PlayReply;
  /** 유저가 채팅 칸을 누르거나 쓰기 시작했습니다. 지나가던 등장 연출을 바로 끝냅니다. */
  fxSkip(): void;
  /** 전체 화면이 떠 있는 동안 채팅 칸에서 키를 눌렀습니다. 남은 연출을 건너뛰고 닫습니다. */
  fullKey(): void;
}

/** 백그라운드를 거쳐 같은 탭의 채팅 프레임과 크롬 메시지로 잇는 통로 */
export class ChromeFramePort implements FramePort {
  hello(ready: boolean): void {
    tell({ type: 'stage-hello', ready });
  }

  roll(holdMs?: number): Promise<RollReply | undefined> {
    return ask(holdMs === undefined ? { type: 'stage-roll' } : { type: 'stage-roll', holdMs });
  }

  played(rollId: string): void {
    tell({ type: 'stage-played', rollId });
  }

  toggleBet(): void {
    tell({ type: 'stage-bet' });
  }

  poke(): void {
    tell({ type: 'stage-poke' });
  }

  dismissEncounter(): void {
    tell({ type: 'stage-dismiss' });
  }

  fullChanged(on: boolean): void {
    tell({ type: 'stage-full', on });
  }

  listen(requests: FrameRequests): boolean {
    return listen({
      'dice-state': (message) => requests.state(message.state),
      'dice-rolled': (message) => requests.rolled(message.roll),
      'dice-fx-skip'() {
        requests.fxSkip();
      },
      'dice-full-key'() {
        requests.fullKey();
      },
    });
  }
}
