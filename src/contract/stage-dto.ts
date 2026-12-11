import type { AnswerId } from '../core/dice-table';
import type { EncounterKind, EncounterLevel } from '../core/encounter-kinds';
import type { ThemeId } from '../core/theme';

/*
 * 프레임과 바깥 페이지의 주사위 판(src/page, src/stage3d)이 주고받는 자료의 모양입니다.
 * 판은 그리기만 합니다. 눈을 뽑고 운을 셈하는 일은 프레임 쪽(방 상태)에서만 합니다.
 *
 * 이 파일은 core의 타입만 가져오고 값은 가져오지 않습니다. 그래서 판은 방 상태의 저장 형식을 몰라도 됩니다.
 * 방 상태를 이 모양으로 바꾸는 일은 core/stage-map.ts가 하고, 테마 목록은 core/theme.ts에 있습니다.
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

/**
 * 전체 화면을 언제 쓰는지. always는 매번(팝업의 "와이드", 처음 값), off는 쓰지 않고 오른쪽 여백에서만(팝업의 "우측")입니다.
 */
export type FullMode = 'always' | 'off';

/** 마지막 캐릭터 턴에서 말한 인물 하나. 이름과 그림 주소, 그 인물이 한 말의 끝부분입니다. 모르는 것은 null입니다. */
export interface CastMember {
  name: string | null;
  portrait: string | null;
  line: string | null;
}

/** 장면에 넘기는 인물의 수. 주인공(마지막에 말한 인물)과, 그 앞에 말한 인물 가운데 가장 최근의 둘입니다. */
export const CAST_MAX = 3;

/**
 * 여백의 장면에 필요한 것. 프레임이 채팅 화면과 설정에서 읽어 넘깁니다.
 * 글은 익스텐션 안에서만 오가고 바깥으로 나가지 않습니다.
 */
export interface StageScene {
  theme: ThemeId;
  full: FullMode;
  /**
   * 상대: 직전 캐릭터 턴의 주인공(마지막에 말한 인물)의 프로필 그림 주소와 그 인물이 한 말의 끝부분(문장 단위, 64자 안쪽). 모르면 null입니다.
   * 말한 인물이 없는 턴(서술만 있는 턴)이면 그림은 null이고 말은 서술의 끝부분입니다.
   * cast는 그 턴에서 말한 인물들을 말한 순서대로(같은 인물은 마지막에 말한 자리 하나로 묶음) 적은 것이고, 마지막이 주인공입니다.
   * 서술만 있는 턴이면 빈 배열입니다. 화면을 인물마다 나눠 읽지 못했으면 없습니다(예전 판과 같이 portrait와 line만 씁니다).
   */
  foe: { portrait: string | null; line: string | null; cast?: CastMember[] };
  /**
   * 나: 기본 그림(f 여자, m 남자)과 입력창에 써 둔 시도. 시도가 없으면 null입니다.
   * photo는 내 메시지 옆의 제타 프로필 그림 주소입니다. 있으면 판은 이 그림을 쓰고, 읽지 못하면 기본 그림으로 돌아갑니다.
   * 팝업에서 기본 그림을 골랐거나 화면에서 찾지 못했으면 없습니다. 예전 판은 이 값을 모르고 기본 그림을 씁니다.
   */
  me: { portrait: 'f' | 'm'; attempt: string | null; photo?: string | null };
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
  /**
   * 큰 승부(운을 걸었거나, 액운이 붙었거나, 인카운터가 떠 있을 때 굴림)인지.
   * 전체 화면을 큰 승부에만 쓰던 설정이 없어진 뒤로 판은 이 값을 읽지 않습니다.
   */
  big: boolean;
  /**
   * 굴릴 때 떠 있던 인카운터의 종류. 와이드에서는 전환 띠를 그 색으로 칠하고 종류 명판을 한 번 찍으며, 우측에서는 판 틀이 그 색으로 한 번 빛납니다.
   * 인카운터 없이 굴렸거나 종류를 적기 전의 기록이면 null입니다. 예전 판은 이 값을 모르고 지나칩니다.
   */
  encounter?: EncounterKind | null;
}

export interface JourneyDot {
  final: number;
  /** 상대 쪽에서 쓰인 눈. 예전 규칙(혼자 굴림)의 기록은 null입니다. */
  foeFinal?: number | null;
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
