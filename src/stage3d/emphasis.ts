import type { TableRoll } from './table-stage';
import type { DieSide } from '../contract/stage-dto';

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

/**
 * 편의 색. 주사위 밑의 빛 고리와 모서리에 씁니다. 내 쪽은 내 말풍선과 같은 보라, 상대 쪽은 은빛입니다.
 * 숫자색은 테마를 따르므로 편은 숫자 말고 이 색으로 알아봅니다. 전체 화면의 인물 그림 테두리와 큰 숫자의 빛도 같은 색입니다(stage-styles.ts의 --me-tint, --foe-tint).
 */
export const SIDE_TINT: Record<DieSide, number> = { foe: 0xdfe3ee, me: 0x9a80ff };

/** 빛 고리가 가장 진할 때의 불투명도 */
export const HALO_OPACITY = 0.9;
/** 바닥에서 이만큼 떠오르면 빛 고리가 가장 옅어집니다. 높이 던진 주사위의 고리는 그림자처럼 옅게 남습니다. */
export const HALO_FADE_HEIGHT = 3.2;

/**
 * 빛 고리의 세기(0~1). 쓰이지 않은 여분의 주사위는 흐리게, 떠오른 주사위는 높이만큼 옅게 둡니다.
 * 여분의 고리는 몸통(0.3)보다 덜 흐리게 두어, 쓰이지 않았어도 어느 편의 주사위였는지는 보이게 합니다.
 * lift는 바닥에 놓였을 때보다 떠오른 높이입니다.
 */
export function haloStrength(dimmed: boolean, lift: number): number {
  const height = Math.min(1, Math.max(0.2, 1 - Math.max(0, lift) / HALO_FADE_HEIGHT));
  return (dimmed ? 0.45 : 1) * height;
}
