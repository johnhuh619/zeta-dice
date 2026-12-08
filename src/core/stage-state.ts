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

export interface StageRoll {
  id: string;
  /** 굴린 순서대로의 눈. 주사위를 하나만 굴렸으면 하나입니다. */
  faces: number[];
  /** 판정에 쓰인 주사위가 faces의 몇 번째인지 */
  chosen: number;
  final: number;
  answerId: AnswerId;
  /** 판은 결과가 나올 때까지 이 굴림의 테두리 선 색(금빛, 붉은빛)을 그대로 둡니다. */
  mark: RollMark;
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
  /** 다음 굴림에 굴릴 주사위 수 */
  dice: 1 | 2;
  can: CanRoll;
  pending: StageRoll | null;
  /** 이 방에서 보낸 최근 판정들. 오래된 것부터입니다. */
  journey: JourneyDot[];
  /** 지금 떠 있는 인카운터. 없으면 null입니다. */
  encounter: StageEncounter | null;
}

/** 여정 줄에 보여 줄 점의 수 */
export const JOURNEY_DOTS = 8;

export function toStageRoll(pending: PendingRoll): StageRoll {
  const base = { id: pending.id, final: pending.final, answerId: pending.answerId };
  // 눈에 1을 더하던 예전 기록은 주사위가 하나이고 final이 face와 다릅니다. 판정에 쓰인 눈을 보여 줍니다.
  // 운과 액운이 겹쳐 주사위 하나만 굴린 굴림도 여기로 옵니다. 서로 지워졌으므로 표식이 없습니다.
  if (pending.second === undefined) return { ...base, faces: [pending.final], chosen: 0, mark: 'none' };
  // 액운이 붙은 굴림(운을 걸지 않음)은 낮은 눈을, 운을 건 굴림은 높은 눈을 씁니다. 같으면 먼저 굴린 쪽입니다.
  const low = pending.cursed === true && !pending.luckUsed;
  const firstWins = low ? pending.face <= pending.second : pending.face >= pending.second;
  return {
    ...base,
    faces: [pending.face, pending.second],
    chosen: firstWins ? 0 : 1,
    mark: pending.luckUsed ? 'bet' : low ? 'curse' : 'none',
  };
}

export function toStageState(
  room: RoomState,
  view: { bet: boolean; can: CanRoll; encounter?: ActiveEncounter | null },
): StageState {
  const bet = view.bet && room.luck > 0;
  const cursed = room.curse === true;
  const encounter = view.encounter ?? null;
  return {
    luck: room.luck,
    bet,
    cursed,
    dice: pickFor(bet, cursed) === 'one' ? 1 : 2,
    can: room.pending ? 'pending' : view.can,
    pending: room.pending ? toStageRoll(room.pending) : null,
    journey: room.history
      .filter((record) => record.outcome === 'sent')
      .slice(-JOURNEY_DOTS)
      .map((record) => ({ final: record.final, answerId: record.answerId })),
    encounter: encounter
      ? { id: encounter.id, kind: encounter.kind, level: encounter.level, fx: encounter.fx, raisedAt: encounter.raisedAt }
      : null,
  };
}
