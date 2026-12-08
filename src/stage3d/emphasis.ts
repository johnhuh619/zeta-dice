import type { TableRoll } from './table-stage';

/**
 * 굴림이 멈춘 뒤 어느 주사위를 밝게 두고 어떤 연출을 할지 정합니다. three.js 없이 굴림의 값만 보므로 단위 테스트로 확인합니다.
 */

/** 대성공(crit)과 대실패(fumble)의 연출. 둘 다 아니면 null입니다. */
export type TableFx = 'crit' | 'fumble' | null;

/**
 * 연출은 등급이 있으면 등급으로 정합니다(yes-and면 대성공, no-and면 대실패).
 * 등급이 없는 예전 굴림은 내 눈의 12와 1로 정합니다.
 */
export function fxOf(roll: Pick<TableRoll, 'faces' | 'chosen' | 'grade'>): TableFx {
  if (roll.grade !== undefined) return roll.grade === 'yes-and' ? 'crit' : roll.grade === 'no-and' ? 'fumble' : null;
  const face = roll.faces[roll.chosen];
  return face === 12 ? 'crit' : face === 1 ? 'fumble' : null;
}

/** 주사위마다 밝게 둘지. 판정에 쓰인 내 주사위와 상대의 주사위는 밝게, 쓰이지 않은 여분의 주사위만 흐리게 둡니다. */
export function litOf(roll: Pick<TableRoll, 'chosen' | 'foeChosen'>, count: number): boolean[] {
  return Array.from({ length: count }, (_, i) => i === roll.chosen || (roll.foeChosen != null && i === roll.foeChosen));
}
