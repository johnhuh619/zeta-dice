import type { Judgement } from '../core/encounter';
import type { ThemePicker } from '../core/plot-theme';
import type { ThemeId } from '../core/theme';
import type { CanRoll, StageRoll, StageState } from './stage-dto';

/**
 * 바깥 페이지, 백그라운드, 채팅 프레임, 팝업 사이에 오가는 메시지의 계약입니다.
 *
 * 주사위 판은 바깥 페이지의 오른쪽 여백에 있고, 눈을 뽑는 곳은 채팅 프레임입니다.
 * 둘은 출처가 달라 직접 말할 수 없어서 백그라운드가 같은 탭 안에서 전해 줍니다.
 *
 * 메시지마다 요청의 모양(req), 답의 모양(reply), 보내는 쪽(from), 받는 쪽(to)을 아래 표(Protocol) 한 줄에 적습니다.
 * 답이 없는 알림은 reply가 void입니다. 백그라운드는 이 표의 from과 to로 누가 보냈는지 확인하고 어디로 전할지 정합니다(ROUTES).
 * 메시지를 하나 더하면 ROUTES에도 길을 적어야 컴파일됩니다.
 *
 * 이 파일은 타입과 표만 둡니다. chrome을 부르는 일은 src/shared/bridge.ts가 합니다.
 *
 * 메시지 이름과 페이로드 모양은 바꾸지 않습니다. 익스텐션을 새로 올린 뒤에도 이미 열린 탭에는 옛 스크립트가 남아
 * 새 백그라운드와 이야기하기 때문입니다. 이름의 앞부분도 그대로 둡니다. dice-로 시작하면 프레임이 판에,
 * stage-로 시작하면 판이 프레임에 보내는 것입니다(tests/contract-messages.test.ts가 표와 이 규칙이 같은지 봅니다).
 *
 * 메시지 이름 'stage-full'은 저장소 키 'stage-full'(core/scene-prefs.ts의 STAGE_FULL_KEY, 굴림 화면 설정)과 글자가 같습니다.
 * 둘은 서로 다른 것이고 우연히 겹쳤습니다. 저장된 설정과 열린 탭이 끊기지 않도록 어느 쪽도 이름을 바꾸지 않습니다.
 */

/** 메시지를 주고받는 곳. page는 바깥 페이지(판), frame은 채팅 프레임입니다. */
export type Endpoint = 'page' | 'frame' | 'background' | 'popup';

/** 요청 하나의 모양. 답이 없는 알림은 reply가 void입니다. */
interface Entry {
  req: object;
  reply: unknown;
  from: Endpoint;
  to: Endpoint;
}

export interface Protocol {
  /** 바깥 페이지 → 백그라운드: 주소가 바뀌어 방 id가 정해졌어요. */
  'room-changed': { req: { roomId: string | null }; reply: void; from: 'page'; to: 'background' };
  /** 바깥 페이지 → 백그라운드: 이 방의 제목(플롯 이름)이에요. 테마를 고를 때 플롯을 공개 검색으로 찾는 데 씁니다. */
  'room-title': { req: { roomId: string; title: string }; reply: void; from: 'page'; to: 'background' };
  /** 채팅 프레임 → 백그라운드: 이 탭의 방 id를 알려 주세요. */
  'get-room': { req: {}; reply: RoomReply; from: 'frame'; to: 'background' };
  /** 백그라운드 → 채팅 프레임: 이 탭의 방 id예요. */
  room: { req: { roomId: string | null }; reply: void; from: 'background'; to: 'frame' };
  /** 팝업 → 백그라운드: 이 탭(팝업을 연 창의 활성 탭)의 방 id를 알려 주세요. 방의 테마를 고를 때 씁니다. */
  'get-tab-room': { req: { tabId: number }; reply: RoomReply; from: 'popup'; to: 'background' };
  /** 프레임 → 판: 지금 방의 상태예요. null이면 판을 걷어 주세요(꺼졌거나 방이 아님). */
  'dice-state': { req: { state: StageState | null }; reply: StageReady; from: 'frame'; to: 'page' };
  /** 프레임 → 판: 패널에서 굴렸어요. 이 눈으로 굴려 보여 주세요. */
  'dice-rolled': { req: { roll: StageRoll }; reply: PlayReply; from: 'frame'; to: 'page' };
  /** 프레임 → 바깥 페이지: 유저가 채팅 칸을 누르거나 쓰기 시작했어요. 지나가던 등장 연출을 바로 끝내 주세요. */
  'dice-fx-skip': { req: {}; reply: void; from: 'frame'; to: 'page' };
  /** 프레임 → 판: 전체 화면이 떠 있는 동안 채팅 칸에서 키를 눌렀어요. 남은 연출을 건너뛰고 닫아 주세요. */
  'dice-full-key': { req: {}; reply: void; from: 'frame'; to: 'page' };
  /** 판 → 프레임: 판을 쓸 수 있게 됐어요(또는 못 쓰게 됐어요). 상태를 다시 보내 주세요. */
  'stage-hello': { req: { ready: boolean }; reply: void; from: 'page'; to: 'frame' };
  /**
   * 판 → 프레임: 유저가 판을 눌러 굴렸어요. 눈을 정해 주세요.
   * holdMs는 판이 예상하는 연출 길이(ms)입니다. 프레임은 이 값에 여유를 더한 만큼과 정해 둔 8초 가운데 긴 쪽을 기다립니다(frame/stage-link.ts). 없으면 8초입니다.
   */
  'stage-roll': { req: { holdMs?: number }; reply: RollReply; from: 'page'; to: 'frame' };
  /** 판 → 프레임: 운 걸기를 켜거나 꺼 주세요. */
  'stage-bet': { req: {}; reply: void; from: 'page'; to: 'frame' };
  /** 판 → 프레임: 보내지 않은 판정이 있는데 판을 눌렀어요. 입력창 위의 띠로 알려 주세요. */
  'stage-poke': { req: {}; reply: void; from: 'page'; to: 'frame' };
  /** 판 → 프레임: 굴림 연출이 끝났어요. */
  'stage-played': { req: { rollId: string }; reply: void; from: 'page'; to: 'frame' };
  /** 판 → 프레임: 인카운터의 넘기기를 눌렀어요. */
  'stage-dismiss': { req: {}; reply: void; from: 'page'; to: 'frame' };
  /**
   * 판 → 프레임: 굴림을 창 전체로 띄웠어요(on이 참) 또는 닫았어요. 떠 있는 동안 채팅 칸에서 누른 키를 알려 주세요.
   * 이름이 저장소 키 'stage-full'과 같은 글자입니다(위의 설명).
   */
  'stage-full': { req: { on: boolean }; reply: void; from: 'page'; to: 'frame' };
  /** 채팅 프레임 → 백그라운드: 이 답변이 승부처인지 판단 모델에 물어봐 주세요. */
  'encounter-judge': { req: { text: string }; reply: JudgeReply; from: 'frame'; to: 'background' };
  /**
   * 채팅 프레임 → 백그라운드: 이 방의 플롯에 맞는 테마를 골라 주세요.
   * plotId는 캐릭터 그림 주소에서 읽은 id(없으면 null), faces는 화면에 보이는 캐릭터 그림 주소들입니다.
   */
  'theme-pick': { req: { plotId: string | null; faces: string[] }; reply: ThemePickReply; from: 'frame'; to: 'background' };
}

/** 표의 모든 줄이 Entry 모양인지 확인합니다. 어긋나면 여기서 컴파일되지 않습니다. */
type CheckEntries<T extends { [K in keyof T]: Entry }> = T;
type _ProtocolIsChecked = CheckEntries<Protocol>;

export type MessageType = keyof Protocol;

/** 이름이 K인 메시지 하나. { type: K }에 그 요청의 모양을 더한 것입니다. */
export type MessageOf<K extends MessageType> = { type: K } & Protocol[K]['req'];

/** 오가는 모든 메시지 */
export type ExtMessage = { [K in MessageType]: MessageOf<K> }[MessageType];

/** 이름이 K인 메시지의 답 */
export type ReplyOf<K extends MessageType> = Protocol[K]['reply'];

/** 답을 기다리는 요청의 이름들 */
export type AskType = { [K in MessageType]: [ReplyOf<K>] extends [void] ? never : K }[MessageType];
/** 답이 없는 알림의 이름들 */
export type TellType = Exclude<MessageType, AskType>;

/** 메시지 하나의 길: 누가 보내고 누가 받는지 */
export interface Route<K extends MessageType = MessageType> {
  from: Protocol[K]['from'];
  to: Protocol[K]['to'];
}

/**
 * 메시지마다의 길. 백그라운드가 이 표를 읽어 보낸 쪽을 확인하고 중계합니다.
 * from과 to가 모두 page나 frame이면 백그라운드가 같은 탭 안으로 전해 줍니다.
 * to가 page면 탭의 맨 위 프레임(frameId 0)에만, frame이면 채팅 프레임이 몇 번째 프레임인지 모르므로 탭 전체에 보냅니다.
 */
export const ROUTES: { readonly [K in MessageType]: Route<K> } = {
  'room-changed': { from: 'page', to: 'background' },
  'room-title': { from: 'page', to: 'background' },
  'get-room': { from: 'frame', to: 'background' },
  room: { from: 'background', to: 'frame' },
  'get-tab-room': { from: 'popup', to: 'background' },
  'dice-state': { from: 'frame', to: 'page' },
  'dice-rolled': { from: 'frame', to: 'page' },
  'dice-fx-skip': { from: 'frame', to: 'page' },
  'dice-full-key': { from: 'frame', to: 'page' },
  'stage-hello': { from: 'page', to: 'frame' },
  'stage-roll': { from: 'page', to: 'frame' },
  'stage-bet': { from: 'page', to: 'frame' },
  'stage-poke': { from: 'page', to: 'frame' },
  'stage-played': { from: 'page', to: 'frame' },
  'stage-dismiss': { from: 'page', to: 'frame' },
  'stage-full': { from: 'page', to: 'frame' },
  'encounter-judge': { from: 'frame', to: 'background' },
  'theme-pick': { from: 'frame', to: 'background' },
};

/** 표에 있는 메시지 이름인지. 받은 메시지는 모양을 믿을 수 없으므로 이것으로 먼저 거릅니다. */
export function isMessageType(type: unknown): type is MessageType {
  return typeof type === 'string' && Object.hasOwn(ROUTES, type);
}

/** get-room, get-tab-room의 답 */
export interface RoomReply {
  roomId: string | null;
}

/** stage-roll의 답. 굴리지 못했으면 이유를 돌려줍니다. */
export type RollReply = { ok: true; roll: StageRoll } | { ok: false; reason: Exclude<CanRoll, 'ok'> | 'off' };

/**
 * dice-rolled의 답. 판이 연출을 맡았으면 accepted가 참입니다.
 * holdMs는 판이 예상하는 연출 길이(ms)입니다. 프레임은 이 값에 여유를 더한 만큼과 정해 둔 8초 가운데 긴 쪽을 기다립니다(frame/stage-link.ts). 없으면 8초입니다.
 */
export interface PlayReply {
  accepted: boolean;
  holdMs?: number;
}

/** dice-state의 답. 판이 그릴 준비가 됐는지입니다. */
export interface StageReady {
  ready: boolean;
}

/**
 * encounter-judge의 답. 판단 공급자(background/judges/)가 낸 판단만 싣습니다. 승부처가 아니면 judged가 null입니다.
 * 어떤 모델에 무엇을 물었는지(질문과 점수)는 싣지 않으므로, 모델을 바꿔도 이 모양은 그대로입니다.
 * 묻지 못한 이유는 팝업에 보여 주려고 함께 돌려줍니다.
 * off: 인카운터가 꺼져 있음 · nokey: 판단 모델의 키가 없음 · key: 키가 거절됨 · timeout: 늦음 · error: 그 밖의 실패
 * 프레임은 ok가 아니면 기본 규칙(core/encounter-local.ts)으로 판단합니다.
 *
 * 이 답은 예전에 판단 모델의 점수(질문마다 0~1)를 실었는데, 판단을 싣도록 바꿨습니다. 위의 "페이로드 모양은 바꾸지 않는다"의 예외입니다.
 * 익스텐션을 다시 올리면 열려 있던 탭의 옛 스크립트는 chrome API가 바로 던져 백그라운드에 닿지 못하고(shared/bridge.ts),
 * 그때 프레임은 답을 실패(error)로 보고 기본 규칙으로 판단합니다. 그래서 옛 프레임이 새 모양의 답을 받는 일은 없습니다.
 */
export type JudgeReply = { ok: true; judged: Judgement | null } | { ok: false; reason: 'off' | 'nokey' | 'key' | 'timeout' | 'error' };

/**
 * theme-pick의 답. 고른 테마와 누가 골랐는지(model: 판단 모델 jev, local: 해시태그 낱말 규칙)입니다.
 * plotId는 찾아낸 플롯입니다. 화면의 캐릭터 그림과 같은 그림을 가진 플롯만 찾아낸 것으로 칩니다.
 * 찾지 못했으면 ok가 false입니다. notitle은 그림 주소로 찾지 못했고 방 제목으로도 아직 찾지 못한 경우입니다(제목을 아직 모르거나, 지금 제목으로 찾아보고 못 찾음).
 * 제목이 바뀌면 다시 찾으므로 잠시 뒤 다시 물을 수 있습니다. error는 다시 묻지 않습니다. 그때 프레임은 기본 테마를 씁니다.
 */
export type ThemePickReply = { ok: true; theme: ThemeId; by: ThemePicker; plotId: string } | { ok: false; reason: 'error' | 'notitle' };
