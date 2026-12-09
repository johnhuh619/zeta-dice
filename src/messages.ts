import type { JudgeScores } from './core/encounter';
import type { CanRoll, StageRoll, StageState } from './contract/stage-dto';

/**
 * 바깥 페이지, 백그라운드, 채팅 프레임 사이에 오가는 메시지입니다.
 *
 * 주사위 판은 바깥 페이지의 오른쪽 여백에 있고, 눈을 뽑는 곳은 채팅 프레임입니다.
 * 둘은 출처가 달라 직접 말할 수 없어서 백그라운드가 같은 탭 안에서 전해 줍니다.
 * 이름이 dice-로 시작하면 프레임이 판에, stage-로 시작하면 판이 프레임에 보내는 것입니다.
 */
export type ExtMessage =
  /** 바깥 페이지 → 백그라운드: 주소가 바뀌어 방 id가 정해졌어요. */
  | { type: 'room-changed'; roomId: string | null }
  /** 채팅 프레임 → 백그라운드: 이 탭의 방 id를 알려 주세요. */
  | { type: 'get-room' }
  /** 백그라운드 → 채팅 프레임: 이 탭의 방 id예요. */
  | { type: 'room'; roomId: string | null }
  /** 팝업 → 백그라운드: 이 탭(팝업을 연 창의 활성 탭)의 방 id를 알려 주세요. 답은 RoomReply입니다. 방의 테마를 고를 때 씁니다. */
  | { type: 'get-tab-room'; tabId: number }
  /** 프레임 → 판: 지금 방의 상태예요. null이면 판을 걷어 주세요(꺼졌거나 방이 아님). */
  | { type: 'dice-state'; state: StageState | null }
  /** 프레임 → 판: 패널에서 굴렸어요. 이 눈으로 굴려 보여 주세요. 답은 PlayReply입니다. */
  | { type: 'dice-rolled'; roll: StageRoll }
  /** 판 → 프레임: 판을 쓸 수 있게 됐어요(또는 못 쓰게 됐어요). 상태를 다시 보내 주세요. */
  | { type: 'stage-hello'; ready: boolean }
  /** 판 → 프레임: 유저가 판을 눌러 굴렸어요. 눈을 정해 주세요. 답은 RollReply입니다. */
  | { type: 'stage-roll' }
  /** 판 → 프레임: 운 걸기를 켜거나 꺼 주세요. */
  | { type: 'stage-bet' }
  /** 판 → 프레임: 보내지 않은 판정이 있는데 판을 눌렀어요. 입력창 위의 띠로 알려 주세요. */
  | { type: 'stage-poke' }
  /** 판 → 프레임: 굴림 연출이 끝났어요. */
  | { type: 'stage-played'; rollId: string }
  /** 판 → 프레임: 인카운터의 넘기기를 눌렀어요. */
  | { type: 'stage-dismiss' }
  /** 프레임 → 바깥 페이지: 유저가 채팅 칸을 누르거나 쓰기 시작했어요. 지나가던 등장 연출을 바로 끝내 주세요. */
  | { type: 'dice-fx-skip' }
  /** 판 → 프레임: 굴림을 창 전체로 띄웠어요(on이 참) 또는 닫았어요. 떠 있는 동안 채팅 칸에서 누른 키를 알려 주세요. */
  | { type: 'stage-full'; on: boolean }
  /** 프레임 → 판: 전체 화면이 떠 있는 동안 채팅 칸에서 키를 눌렀어요. 남은 연출을 건너뛰고 닫아 주세요. */
  | { type: 'dice-full-key' }
  /** 채팅 프레임 → 백그라운드: 이 답변이 승부처인지 판단 모델에 물어봐 주세요. 답은 JudgeReply입니다. */
  | { type: 'encounter-judge'; text: string };

export interface RoomReply {
  roomId: string | null;
}

/** stage-roll의 답. 굴리지 못했으면 이유를 돌려줍니다. */
export type RollReply = { ok: true; roll: StageRoll } | { ok: false; reason: Exclude<CanRoll, 'ok'> | 'off' };

/** dice-rolled의 답. 판이 연출을 맡았으면 accepted가 참입니다. */
export interface PlayReply {
  accepted: boolean;
}

/** dice-state의 답. 판이 그릴 준비가 됐는지입니다. */
export interface StageReady {
  ready: boolean;
}

/**
 * encounter-judge의 답. 묻지 못한 이유는 팝업에 보여 주려고 함께 돌려줍니다.
 * off: 인카운터가 꺼져 있음 · nokey: 판단 모델의 키가 없음 · key: 키가 거절됨 · timeout: 늦음 · error: 그 밖의 실패
 * 프레임은 ok가 아니면 기본 규칙(core/encounter-local.ts)으로 판단합니다.
 */
export type JudgeReply = { ok: true; scores: JudgeScores } | { ok: false; reason: 'off' | 'nokey' | 'key' | 'timeout' | 'error' };
