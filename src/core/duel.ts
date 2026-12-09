import { diceCount, pickFor, rollFace, type RandomUint32 } from './dice';

/** 한 번의 맞굴림에서 뽑은 눈. foe는 상대의 눈들, face는 내 첫 눈, second는 운을 걸었을 때 내 둘째 눈입니다. */
export interface DuelFaces {
  foe: number[];
  face: number;
  second?: number;
}

/**
 * 맞굴림의 눈을 뽑습니다. 눈은 이 함수 한 곳에서만 뽑습니다.
 * 상대와 내가 하나씩 굴립니다. 운을 걸면 내 쪽에, 액운이 붙었으면 상대 쪽에 하나 더 굴립니다.
 * 둘이 겹치면 서로 지워져 하나씩만 굴립니다.
 * 뽑는 순서는 상대의 주사위 전부, 내 첫 눈, 내 둘째 눈입니다. 판이 받는 faces의 순서(core/stage-map.ts의 toStageRoll)와 같고,
 * 연습용 검사(scripts/check-harness.mjs)가 난수를 가로채 눈을 정할 때도 이 순서를 믿습니다.
 */
export function drawDuel(random: RandomUint32, options: { bet: boolean; cursed: boolean }): DuelFaces {
  const count = diceCount(pickFor(options.bet, options.cursed));
  const foe = Array.from({ length: count.foe }, () => rollFace(random));
  const face = rollFace(random);
  const second = count.me === 2 ? rollFace(random) : undefined;
  return second === undefined ? { foe, face } : { foe, face, second };
}
