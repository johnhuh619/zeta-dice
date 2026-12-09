import {
  DEFAULT_SCENE,
  type CanRoll,
  type DieSide,
  type StageRoll,
  type StageScene,
  type StageState,
} from '../contract/stage-dto';
import { diceCount, pickFor } from './dice';
import type { ActiveEncounter } from './encounter';
import { diceOf, type PendingRoll, type RoomState } from './room-state';

/**
 * 방 상태(room-state)를 판과 주고받는 모양(contract/stage-dto.ts)으로 바꿉니다. 프레임만 씁니다.
 * 굴림의 표식과 큰 승부인지처럼, 판이 그리기만 하도록 규칙에서 미리 정해 두는 것도 여기서 정합니다.
 */

/** 여정 줄에 보여 줄 점의 수 */
export const JOURNEY_DOTS = 8;

export function toStageRoll(pending: PendingRoll): StageRoll {
  // 상대의 주사위를 앞에, 내 주사위를 뒤에 둡니다. 예전 규칙(혼자 굴림)의 기록은 내 주사위만 있습니다.
  // 눈에 1을 더하던 더 예전 기록은 주사위 하나로, 판정에 쓰인 눈을 보여 줍니다.
  const dice = diceOf(pending);
  const foeCount = dice.foe.length;
  // 표식은 실제로 주사위가 하나 더 올라간 쪽을 따릅니다. 운과 액운이 겹쳐 지워졌으면 표식이 없습니다.
  const pick = pickFor(pending.luckUsed, pending.cursed === true);
  const extra = dice.me.length + foeCount > (foeCount > 0 ? 2 : 1);
  return {
    id: pending.id,
    faces: [...dice.foe, ...dice.me],
    sides: [...dice.foe.map(() => 'foe' as const), ...dice.me.map(() => 'me' as const)],
    chosen: foeCount + dice.meChosen,
    foeChosen: dice.foeChosen,
    final: pending.final,
    foeFinal: pending.foe ? (pending.foeFinal ?? null) : null,
    answerId: pending.answerId,
    mark: !extra ? 'none' : pick === 'high' ? 'bet' : pick === 'low' ? 'curse' : 'none',
    big: pending.luckUsed || pending.cursed === true || pending.encounter === true,
    encounter: pending.encounter === true ? (pending.encounterKind ?? null) : null,
  };
}

/** 다음 굴림에 굴릴 주사위의 주인을 faces 순서대로(상대가 먼저). */
export function lineupFor(bet: boolean, cursed: boolean): DieSide[] {
  const count = diceCount(pickFor(bet, cursed));
  return [...Array<DieSide>(count.foe).fill('foe'), ...Array<DieSide>(count.me).fill('me')];
}

export function toStageState(
  room: RoomState,
  view: { bet: boolean; can: CanRoll; encounter?: ActiveEncounter | null; scene?: StageScene },
): StageState {
  const bet = view.bet && room.luck > 0;
  const cursed = room.curse === true;
  const encounter = view.encounter ?? null;
  const lineup = lineupFor(bet, cursed);
  return {
    luck: room.luck,
    bet,
    cursed,
    // 예전 판이 읽는 값입니다. 맞굴림에서는 늘 둘 이상이라 2입니다. 판은 lineup으로 옮겨 갑니다.
    dice: lineup.length >= 2 ? 2 : 1,
    lineup,
    can: room.pending ? 'pending' : view.can,
    pending: room.pending ? toStageRoll(room.pending) : null,
    journey: room.history
      .filter((record) => record.outcome === 'sent')
      .slice(-JOURNEY_DOTS)
      .map((record) => ({ final: record.final, foeFinal: record.foe ? (record.foeFinal ?? null) : null, answerId: record.answerId })),
    encounter: encounter
      ? { id: encounter.id, kind: encounter.kind, level: encounter.level, fx: encounter.fx, raisedAt: encounter.raisedAt }
      : null,
    scene: view.scene ?? DEFAULT_SCENE,
  };
}
