import { pickFor } from './dice';
import type { AnswerId } from './dice-table';
import type { ActiveEncounter, EncounterKind, EncounterLevel } from './encounter';
import type { PendingRoll, RoomState } from './room-state';

/**
 * 바깥 페이지의 주사위 판(src/page)에 보내는 정보입니다.
 * 판은 그리기만 합니다. 눈을 뽑고 운을 셈하는 일은 프레임 쪽(방 상태)에서만 합니다.
 */

/** 지금 굴릴 수 있는지. blank는 시도를 아직 쓰지 않음, blocked는 입력창을 쓸 수 없음, pending은 이미 굴린 판정이 있음 */
export type CanRoll = 'ok' | 'blank' | 'blocked' | 'pending';

/** 굴릴 때 걸려 있던 것. 운을 걸었으면 bet, 액운이 붙었으면 curse입니다. 둘이 겹쳐 지워졌으면 none입니다. */
export type RollMark = 'none' | 'bet' | 'curse';

/**
 * 맞굴림에서 주사위의 주인. foe는 상대(직전 캐릭터, 없으면 세상), me는 유저입니다.
 * 판의 왼쪽이 상대, 오른쪽이 나입니다.
 */
export type DieSide = 'foe' | 'me';

/** 여백의 장면 테마. 배경 그림, 판의 재질, 조명, 강조색이 함께 바뀝니다. 판의 모양과 굴림의 길은 모두 같습니다. */
export const THEME_IDS = ['default', 'romance', 'academy', 'fantasy', 'battle', 'noir', 'east'] as const;
export type ThemeId = (typeof THEME_IDS)[number];

/**
 * 전체 화면을 언제 쓰는지. always는 매번(팝업의 "와이드", 처음 값), off는 쓰지 않고 오른쪽 여백에서만(팝업의 "우측")입니다.
 * big은 큰 승부(StageRoll.big)에만 쓰는 값으로, 팝업에는 없고 판이 읽을 줄만 압니다.
 */
export type FullMode = 'big' | 'always' | 'off';

/**
 * 여백의 장면에 필요한 것. 프레임이 채팅 화면과 설정에서 읽어 넘깁니다.
 * 글은 익스텐션 안에서만 오가고 바깥으로 나가지 않습니다.
 */
export interface StageScene {
  theme: ThemeId;
  full: FullMode;
  /** 상대: 직전 캐릭터의 프로필 그림 주소와 마지막 답변의 끝부분(문장 단위, 64자 안쪽). 모르면 null입니다. */
  foe: { portrait: string | null; line: string | null };
  /** 나: 기본 그림(f 여자, m 남자)과 입력창에 써 둔 시도. 시도가 없으면 null입니다. */
  me: { portrait: 'f' | 'm'; attempt: string | null };
}

export const DEFAULT_SCENE: StageScene = {
  theme: 'default',
  full: 'always',
  foe: { portrait: null, line: null },
  me: { portrait: 'f', attempt: null },
};

export interface StageRoll {
  id: string;
  /** 굴린 순서대로의 눈. 상대의 주사위가 먼저, 내 주사위가 뒤에 옵니다. 예전 기록(혼자 굴린 굴림)은 내 주사위만 있습니다. */
  faces: number[];
  /** faces와 같은 길이로, 각 주사위의 주인입니다. */
  sides: DieSide[];
  /** 내 쪽에서 판정에 쓰인 주사위가 faces의 몇 번째인지 */
  chosen: number;
  /** 상대 쪽에서 쓰인 주사위가 faces의 몇 번째인지. 상대가 없는 예전 기록은 null입니다. */
  foeChosen: number | null;
  /** 내 쪽에서 판정에 쓰인 눈 */
  final: number;
  /** 상대 쪽에서 쓰인 눈. 상대가 없는 예전 기록은 null입니다. */
  foeFinal: number | null;
  answerId: AnswerId;
  /** 판은 결과가 나올 때까지 이 굴림의 테두리 선 색(금빛, 붉은빛)을 그대로 둡니다. */
  mark: RollMark;
  /** 큰 승부(운을 걸었거나, 액운이 붙었거나, 인카운터가 떠 있을 때 굴림)인지. 전체 화면을 쓸지 정할 때 봅니다. */
  big: boolean;
}

export interface JourneyDot {
  final: number;
  answerId: AnswerId;
}

/** 판과 바깥 페이지에 알리는 인카운터. fx가 참이고 raisedAt이 방금이면 등장 연출을 한 번 보여 줍니다. */
export interface StageEncounter {
  id: string;
  kind: EncounterKind;
  level: EncounterLevel;
  fx: boolean;
  raisedAt: number;
}

export interface StageState {
  luck: number;
  /** 다음 굴림에 운을 걸어 두었는지 */
  bet: boolean;
  cursed: boolean;
  /** 다음 굴림에 굴릴 주사위 수(lineup.length와 같음). 예전 판이 읽는 값입니다. */
  dice: 1 | 2;
  /** 다음 굴림에 굴릴 주사위의 주인을 faces 순서대로. 판은 쉬는 동안 이만큼의 주사위를 놓아 둡니다. */
  lineup: DieSide[];
  can: CanRoll;
  pending: StageRoll | null;
  /** 이 방에서 보낸 최근 판정들. 오래된 것부터입니다. */
  journey: JourneyDot[];
  /** 지금 떠 있는 인카운터. 없으면 null입니다. */
  encounter: StageEncounter | null;
  scene: StageScene;
}

/** 여정 줄에 보여 줄 점의 수 */
export const JOURNEY_DOTS = 8;

export function toStageRoll(pending: PendingRoll): StageRoll {
  // 지금은 혼자 굴리는 규칙이라 상대의 주사위가 없습니다. 맞굴림 규칙이 들어오면 상대의 눈을 앞에 둡니다.
  const base = {
    id: pending.id,
    final: pending.final,
    answerId: pending.answerId,
    foeChosen: null,
    foeFinal: null,
    big: pending.luckUsed || pending.cursed === true,
  };
  // 눈에 1을 더하던 예전 기록은 주사위가 하나이고 final이 face와 다릅니다. 판정에 쓰인 눈을 보여 줍니다.
  // 운과 액운이 겹쳐 주사위 하나만 굴린 굴림도 여기로 옵니다. 서로 지워졌으므로 표식이 없습니다.
  if (pending.second === undefined) return { ...base, faces: [pending.final], sides: ['me'], chosen: 0, mark: 'none' };
  // 액운이 붙은 굴림(운을 걸지 않음)은 낮은 눈을, 운을 건 굴림은 높은 눈을 씁니다. 같으면 먼저 굴린 쪽입니다.
  const low = pending.cursed === true && !pending.luckUsed;
  const firstWins = low ? pending.face <= pending.second : pending.face >= pending.second;
  return {
    ...base,
    faces: [pending.face, pending.second],
    sides: ['me', 'me'],
    chosen: firstWins ? 0 : 1,
    mark: pending.luckUsed ? 'bet' : low ? 'curse' : 'none',
  };
}

export function toStageState(
  room: RoomState,
  view: { bet: boolean; can: CanRoll; encounter?: ActiveEncounter | null; scene?: StageScene },
): StageState {
  const bet = view.bet && room.luck > 0;
  const cursed = room.curse === true;
  const encounter = view.encounter ?? null;
  const dice = pickFor(bet, cursed) === 'one' ? 1 : 2;
  return {
    luck: room.luck,
    bet,
    cursed,
    dice,
    lineup: dice === 1 ? ['me'] : ['me', 'me'],
    can: room.pending ? 'pending' : view.can,
    pending: room.pending ? toStageRoll(room.pending) : null,
    journey: room.history
      .filter((record) => record.outcome === 'sent')
      .slice(-JOURNEY_DOTS)
      .map((record) => ({ final: record.final, answerId: record.answerId })),
    encounter: encounter
      ? { id: encounter.id, kind: encounter.kind, level: encounter.level, fx: encounter.fx, raisedAt: encounter.raisedAt }
      : null,
    scene: view.scene ?? DEFAULT_SCENE,
  };
}
