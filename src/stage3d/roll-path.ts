/**
 * 판의 크기와 굴림의 길을 정하는 계산입니다. three.js 없이 숫자만 다루므로 단위 테스트로 한계를 확인할 수 있습니다.
 * 좌표는 판의 가운데가 (0, 0)이고, x는 오른쪽, z는 보는 사람 쪽(가까운 벽)이 양수입니다. 단위는 주사위의 지름이 1.9쯤입니다.
 *
 * 주사위마다 판을 세로로 나눈 칸(lane)을 하나씩 줍니다. 주사위는 굴러가는 내내 제 칸 안에서만 움직이고,
 * 이웃한 칸은 주사위가 어느 자세로 있어도 서로 닿지 않을 만큼 떨어져 있습니다. 그래서 주사위가 몇 개든,
 * 어느 주사위가 먼저 멈추든 서로 겹치지 않습니다. 상대의 주사위는 왼쪽 칸들, 내 주사위는 오른쪽 칸들을 씁니다.
 */

import type { DieSide } from '../contract/stage-dto';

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

/**
 * 주사위의 중심에서 가장 먼 꼭짓점까지의 거리(크기 1일 때). 깎인 모서리 때문에 모델의 외접 반지름(0.94)보다 조금 작습니다.
 * 어느 자세로 굴러도 주사위는 중심에서 이 거리 안에 있으므로, 두 중심이 이 두 배만큼 떨어져 있으면 서로 닿지 않습니다.
 * 모델에서 잰 값과 맞는지는 테스트가 확인합니다.
 */
export const DIE_REACH = 0.91;
/** 판에 올릴 수 있는 주사위의 최대 수 */
export const MAX_DICE = 4;
/** 칸이 셋 이상일 때 칸 하나가 적어도 가져야 할 폭. 이보다 좁아지면 주사위를 작게 그립니다. */
const LANE_MIN = 0.1;
/** 주사위 중심이 놓일 수 있는 좌우의 끝(크기 1일 때). 둘일 때 쓰던 값과 같습니다. */
const LANE_LIMIT = WALL_X - 0.1;

/** 굴림 한 번의 길이(ms). 내 주사위는 이만큼 걸려 멈춥니다. */
export const ROLL_MS = 1250;
/** 맞굴림에서 상대의 주사위가 멈추는 데 걸리는 시간. 상대의 눈이 먼저 읽혀 넘어야 할 눈을 보여 줍니다. */
export const FOE_ROLL_MS = 1020;

export interface Spot {
  x: number;
  z: number;
}

/** 주사위 하나가 쓰는 칸 */
export interface Lane {
  /** 놓이고, 떠서 돌고, 멈출 수 있는 중심의 x 범위 */
  min: number;
  max: number;
  /** 벽에 맞을 때까지 포함해 중심이 갈 수 있는 x 범위. 판의 끝에 붙은 칸만 옆 벽까지 넓어집니다. */
  reachMin: number;
  reachMax: number;
  /** 맞을 수 있는 옆 벽(왼쪽 -1, 오른쪽 1) */
  walls: (-1 | 1)[];
  /** 주사위의 크기(1이면 원래 크기). 넷이면 칸에 들어가도록 작아집니다. */
  size: number;
}

export interface RollPath {
  /** 벽에 맞는 점 */
  wall: Spot;
  /** 멈출 자리 */
  end: Spot;
  /** 주사위가 쓰는 쪽. 왼쪽이면 -1, 오른쪽이면 1입니다. */
  side: -1 | 1;
}

/** 주사위의 주인 목록을 판에 올릴 수 있게 다듬습니다. 비어 있으면 내 주사위 하나, 넘치면 앞에서부터 넷까지입니다. */
export function normalizeLineup(sides: readonly DieSide[]): DieSide[] {
  return sides.length === 0 ? ['me'] : sides.slice(0, MAX_DICE);
}

/**
 * 그 배치에서 주사위의 크기. 셋까지는 원래 크기이고, 넷이면 칸에 들어가도록 줄입니다.
 * 한쪽 편이 셋이면(상대 하나와 나 셋처럼) 그 편이 판의 절반에 들어가도록 더 줄입니다.
 */
export function dieSize(sides: readonly DieSide[]): number {
  const lineup = normalizeLineup(sides);
  const n = lineup.length;
  if (n <= 2) return 1;
  // 칸 끝과 칸 사이를 크기에 맞춰 넓히고 좁혔을 때, 칸마다 LANE_MIN의 폭이 남는 가장 큰 크기입니다.
  let fit = (2 * LANE_LIMIT + 2 * DIE_REACH - n * LANE_MIN) / (2 * DIE_REACH * n);
  const foes = lineup.filter((side) => side === 'foe').length;
  if (foes > 0 && foes < n) {
    // 많은 편의 칸 사이(그 편의 수 - 1)와 가운데를 넘는 칸 사이의 절반이 판의 절반에 들어가야 합니다.
    const most = Math.max(foes, n - foes);
    fit = Math.min(fit, (LANE_LIMIT + DIE_REACH - most * LANE_MIN) / (DIE_REACH * (2 * most - 1)));
  }
  return Math.min(1, fit);
}

/** 작은 주사위는 중심이 벽에 더 가까이 갈 수 있습니다. */
function wallXFor(size: number): number {
  return WALL_X + (1 - size) * DIE_REACH;
}

function wallNearFor(size: number): number {
  return WALL_NEAR + (1 - size) * DIE_REACH;
}

/** 주사위마다 판의 몇 번째 칸(왼쪽부터)을 쓰는지. 상대의 주사위가 왼쪽, 내 주사위가 오른쪽이고, 같은 편끼리는 주어진 순서대로입니다. */
export function laneOrder(sides: readonly DieSide[]): number[] {
  const order = sides.map((side, i) => ({ side, i })).sort((a, b) => (a.side === b.side ? a.i - b.i : a.side === 'foe' ? -1 : 1));
  const lane: number[] = [];
  order.forEach(({ i }, k) => (lane[i] = k));
  return lane;
}

/** 주사위마다의 칸(sides와 같은 순서) */
export function planLanes(sides: readonly DieSide[]): Lane[] {
  const lineup = normalizeLineup(sides);
  const n = lineup.length;
  if (n === 1) return [{ min: -REST_X, max: REST_X, reachMin: -WALL_X, reachMax: WALL_X, walls: [-1, 1], size: 1 }];
  const order = laneOrder(lineup);
  if (n === 2) {
    // 둘이면 판을 좌우로 나눠 각자 자기 쪽만 씁니다. 예전부터 쓰던 자리라 주인과 관계없이 같습니다.
    const far = Math.max(PAIR_GAP, LANE_LIMIT);
    const left: Lane = { min: -far, max: -PAIR_GAP, reachMin: -WALL_X, reachMax: -PAIR_GAP, walls: [-1], size: 1 };
    const right: Lane = { min: PAIR_GAP, max: far, reachMin: PAIR_GAP, reachMax: WALL_X, walls: [1], size: 1 };
    return order.map((k) => (k === 0 ? left : right));
  }
  const size = dieSize(lineup);
  const limit = LANE_LIMIT + (1 - size) * DIE_REACH;
  const gap = 2 * DIE_REACH * size;
  const free = Math.max(0, 2 * limit - (n - 1) * gap);
  // 남는 폭을 칸에 나눕니다. 상대 칸들은 판의 왼쪽 절반, 내 칸들은 오른쪽 절반에 들도록 두 편의 몫을 맞춥니다.
  const foes = lineup.filter((side) => side === 'foe').length;
  let foeShare = (free * foes) / n;
  if (foes > 0 && foes < n) {
    const atLeast = Math.max(0, limit - foes * gap);
    const atMost = Math.min(free, limit - (foes - 1) * gap);
    foeShare = Math.min(atMost, Math.max(atLeast, foeShare));
  }
  const widths = Array.from({ length: n }, (_, k) => (k < foes ? foeShare / foes : (free - foeShare) / (n - foes)));
  const wallX = wallXFor(size);
  const lanes: Lane[] = [];
  let x = -limit;
  widths.forEach((width, k) => {
    const min = x;
    const max = x + width;
    lanes.push({
      min,
      max,
      reachMin: k === 0 ? -wallX : min,
      reachMax: k === n - 1 ? wallX : max,
      walls: k === 0 ? [-1] : k === n - 1 ? [1] : [],
      size,
    });
    x = max + gap;
  });
  return order.map((k) => lanes[k] as Lane);
}

/** 놓여 있을 때의 자리. 하나면 가운데, 둘이면 좌우로 나뉘고, 셋 이상이면 각자 칸의 가운데에 앞뒤로 엇갈려 놓입니다. */
export function restSpot(i: number, sides: readonly DieSide[]): Spot {
  const lineup = normalizeLineup(sides);
  const n = lineup.length;
  if (n === 1) return { x: 0, z: 0.15 };
  const k = laneOrder(lineup)[i] ?? 0;
  if (n === 2) return { x: k === 0 ? -1.3 : 1.3, z: k === 0 ? 0.25 : -0.05 };
  const lane = planLanes(lineup)[i] as Lane;
  return { x: (lane.min + lane.max) / 2, z: k % 2 === 0 ? 0.25 : -0.05 };
}

/** 떠서 도는 자리. 떠 있는 주사위는 화면에서 먼 벽 쪽으로 올라가 보이므로 가까운 쪽으로 당겨 둡니다. */
export function hoverSpot(i: number, sides: readonly DieSide[]): Spot {
  const lineup = normalizeLineup(sides);
  const n = lineup.length;
  if (n === 1) return { x: 0, z: 0.45 };
  const k = laneOrder(lineup)[i] ?? 0;
  if (n === 2) return { x: k === 0 ? -1.25 : 1.25, z: 0.45 };
  const lane = planLanes(lineup)[i] as Lane;
  return { x: (lane.min + lane.max) / 2, z: 0.45 };
}

/** 그 주사위가 멈추는 데 걸리는 시간. 맞굴림이면 상대의 주사위가 조금 먼저 멈춥니다. */
export function rollDuration(i: number, sides: readonly DieSide[]): number {
  return sides[i] === 'foe' && sides.includes('me') ? FOE_ROLL_MS : ROLL_MS;
}

/**
 * 굴림의 길을 고릅니다. 떠 있던 자리에서 벽의 한 점으로 갔다가 멈출 자리로 갑니다.
 * 벽에 맞는 점과 멈출 자리는 모두 위의 한계와 그 주사위의 칸 안에 있습니다.
 */
export function planPath(i: number, sides: readonly DieSide[], random: () => number = Math.random): RollPath {
  const between = (min: number, max: number) => min + random() * (max - min);
  const lineup = normalizeLineup(sides);
  const lane = planLanes(lineup)[i] as Lane;
  const center = (lane.min + lane.max) / 2;
  const side: -1 | 1 = lineup.length === 1 ? (random() < 0.5 ? -1 : 1) : (lane.walls[0] ?? (center < 0 ? -1 : 1));
  const wallX = wallXFor(lane.size);
  const wallNear = wallNearFor(lane.size);
  // 어느 벽에 맞을지: 옆 벽이 절반, 먼 벽과 가까운 벽이 나머지. 옆 벽에 닿지 않는 가운데 칸은 먼 벽과 가까운 벽만 씁니다.
  const pick = random();
  const sideWall = lane.walls.includes(side);
  const wall: Spot =
    sideWall && pick < 0.5
      ? { x: side * wallX, z: between(-REST_FAR, REST_NEAR) }
      : { x: between(lane.min, lane.max), z: (sideWall ? pick < 0.75 : pick < 0.5) ? -WALL_FAR : wallNear };
  // 멈출 자리는 벽에서 어느 정도 떨어진 곳으로 고릅니다. 벽에 맞고 굴러 나오는 것이 보여야 합니다.
  let end: Spot = { x: 0, z: 0 };
  let best = -1;
  for (let tries = 0; tries < 12; tries++) {
    const spot = { x: between(lane.min, lane.max), z: between(-REST_FAR, REST_NEAR) };
    const run = Math.hypot(spot.x - wall.x, spot.z - wall.z);
    if (run > best) {
      best = run;
      end = spot;
    }
    if (run > MIN_RUN) break;
  }
  return { wall, end, side };
}
