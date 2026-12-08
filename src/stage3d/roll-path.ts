/**
 * 판의 크기와 굴림의 길을 정하는 계산입니다. three.js 없이 숫자만 다루므로 단위 테스트로 한계를 확인할 수 있습니다.
 * 좌표는 판의 가운데가 (0, 0)이고, x는 오른쪽, z는 보는 사람 쪽(가까운 벽)이 양수입니다. 단위는 주사위의 지름이 1.9쯤입니다.
 */

/**
 * 판의 크기를 정하는 값. 작을수록 판이 작아져 같은 주사위가 화면에서 크게 보입니다.
 * 1이면 주사위가 판 폭의 23%쯤, 0.85면 27%쯤, 0.75면 30%쯤입니다.
 */
export const TABLE_SCALE = 0.85;

/** 천의 반 너비와 반 깊이 */
export const FELT_X = 3.7 * TABLE_SCALE;
export const FELT_Z = 2.25 * TABLE_SCALE;

/** 주사위 중심이 갈 수 있는 끝. 여기서 벽에 맞습니다. */
export const WALL_X = FELT_X - 1.0;
export const WALL_NEAR = FELT_Z - 0.92;
/**
 * 먼 벽은 더 안쪽에서 맞습니다. 주사위가 벽보다 높아서, 먼 벽에 바짝 붙으면 화면에서 벽 위로 겹쳐
 * 판 밖으로 나간 것처럼 보이기 때문입니다.
 */
export const WALL_FAR = FELT_Z - 1.35;

/** 멈출 자리의 범위. 먼 쪽은 멈춘 주사위의 윗면이 벽에 겹치지 않는 데까지입니다. */
export const REST_X = WALL_X - 0.5;
export const REST_NEAR = FELT_Z - 1.1;
export const REST_FAR = FELT_Z - 1.5;

/** 주사위가 둘이면 각자 가운데에서 이만큼은 떨어져 있습니다. 서로 겹치지 않습니다. */
export const PAIR_GAP = 1.15;
/** 벽에 맞은 뒤 이만큼은 굴러 나와야 구르는 것이 보입니다. */
const MIN_RUN = 1.3;

export interface Spot {
  x: number;
  z: number;
}

export interface RollPath {
  /** 벽에 맞는 점 */
  wall: Spot;
  /** 멈출 자리 */
  end: Spot;
  /** 주사위가 쓰는 쪽. 왼쪽이면 -1, 오른쪽이면 1입니다. */
  side: -1 | 1;
}

/** 놓여 있을 때의 자리. 하나면 가운데, 둘이면 좌우로 나뉩니다. */
export function restSpot(i: number, n: 1 | 2): Spot {
  return n === 1 ? { x: 0, z: 0.15 } : { x: i === 0 ? -1.3 : 1.3, z: i === 0 ? 0.25 : -0.05 };
}

/** 떠서 도는 자리. 떠 있는 주사위는 화면에서 먼 벽 쪽으로 올라가 보이므로 가까운 쪽으로 당겨 둡니다. */
export function hoverSpot(i: number, n: 1 | 2): Spot {
  return n === 1 ? { x: 0, z: 0.45 } : { x: i === 0 ? -1.25 : 1.25, z: 0.45 };
}

/** 주사위 i가 멈출 수 있는 x의 범위. 둘이면 판을 좌우로 나눠 각자 자기 쪽만 씁니다. */
export function homeRange(side: -1 | 1, n: 1 | 2): [number, number] {
  if (n === 1) return [-REST_X, REST_X];
  const far = Math.max(PAIR_GAP, WALL_X - 0.1);
  return side < 0 ? [-far, -PAIR_GAP] : [PAIR_GAP, far];
}

/**
 * 굴림의 길을 고릅니다. 떠 있던 자리에서 벽의 한 점으로 갔다가 멈출 자리로 갑니다.
 * 벽에 맞는 점과 멈출 자리는 모두 위의 한계 안에 있습니다.
 */
export function planPath(i: number, n: 1 | 2, random: () => number = Math.random): RollPath {
  const between = (min: number, max: number) => min + random() * (max - min);
  const side: -1 | 1 = n === 1 ? (random() < 0.5 ? -1 : 1) : i === 0 ? -1 : 1;
  const [homeMin, homeMax] = homeRange(side, n);
  // 어느 벽에 맞을지: 옆 벽이 절반, 먼 벽과 가까운 벽이 나머지
  const pick = random();
  const wall: Spot =
    pick < 0.5
      ? { x: side * WALL_X, z: between(-REST_FAR, REST_NEAR) }
      : { x: between(homeMin, homeMax), z: pick < 0.75 ? -WALL_FAR : WALL_NEAR };
  // 멈출 자리는 벽에서 어느 정도 떨어진 곳으로 고릅니다. 벽에 맞고 굴러 나오는 것이 보여야 합니다.
  let end: Spot = { x: 0, z: 0 };
  let best = -1;
  for (let tries = 0; tries < 12; tries++) {
    const spot = { x: between(homeMin, homeMax), z: between(-REST_FAR, REST_NEAR) };
    const run = Math.hypot(spot.x - wall.x, spot.z - wall.z);
    if (run > best) {
      best = run;
      end = spot;
    }
    if (run > MIN_RUN) break;
  }
  return { wall, end, side };
}
