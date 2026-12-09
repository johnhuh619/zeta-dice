import { describe, expect, it } from 'vitest';
import * as THREE from 'three';
import { DIE_RADIUS, buildBeveledDodecahedronData } from '../src/stage3d/die-model.js';
import {
  DIE_REACH,
  FELT_X,
  FELT_Z,
  FOE_ROLL_MS,
  PAIR_GAP,
  REST_FAR,
  REST_NEAR,
  REST_X,
  ROLL_MS,
  WALL_FAR,
  WALL_NEAR,
  WALL_X,
  dieSize,
  hoverSpot,
  planLanes,
  planPath,
  restSpot,
  rollDuration,
} from '../src/stage3d/roll-path';
import type { DieSide } from '../src/contract/stage-dto';

/** 같은 씨앗이면 같은 수가 나오는 난수. 테스트가 돌 때마다 같은 길을 봅니다. */
function seeded(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const EPS = 1e-9;

/** 맞굴림 규칙에서 나올 수 있는 배치와, 판이 견뎌야 하는 넷까지의 배치 */
const LINEUPS: DieSide[][] = [
  ['me'],
  ['me', 'me'],
  ['foe', 'me'],
  ['foe', 'me', 'me'],
  ['foe', 'foe', 'me'],
  ['foe', 'foe', 'me', 'me'],
  ['foe', 'me', 'me', 'me'],
  ['me', 'me', 'me'],
];

describe('굴림의 길', () => {
  it('판의 한계가 서로 어긋나지 않아요', () => {
    expect(WALL_X).toBeGreaterThan(PAIR_GAP);
    expect(REST_X).toBeLessThanOrEqual(WALL_X);
    expect(REST_NEAR).toBeLessThanOrEqual(WALL_NEAR);
    expect(REST_FAR).toBeLessThanOrEqual(WALL_FAR);
    expect(REST_FAR + REST_NEAR).toBeGreaterThan(0.8);
    expect(WALL_X).toBeLessThan(FELT_X);
    expect(WALL_NEAR).toBeLessThan(FELT_Z);
  });

  it('주사위가 닿는 거리(DIE_REACH)가 모델의 가장 먼 꼭짓점보다 멀어요', () => {
    const model = buildBeveledDodecahedronData(DIE_RADIUS);
    const position = model.geometry.getAttribute('position');
    let far = 0;
    for (let i = 0; i < position.count; i++) {
      far = Math.max(far, new THREE.Vector3(position.getX(i), position.getY(i), position.getZ(i)).length());
    }
    expect(DIE_REACH).toBeGreaterThanOrEqual(far);
    // 너무 넉넉하면 칸이 쓸데없이 좁아집니다.
    expect(DIE_REACH - far).toBeLessThan(0.05);
  });

  it('굴림 1,000번에서 벽에 맞는 점과 멈출 자리가 모두 한계 안에 있어요', () => {
    const random = seeded(20261208);
    for (let k = 0; k < 1000; k++) {
      const lineup = LINEUPS[k % LINEUPS.length] as DieSide[];
      const size = dieSize(lineup);
      for (let i = 0; i < lineup.length; i++) {
        const { wall, end } = planPath(i, lineup, random);
        // 작은 주사위는 중심이 벽에 조금 더 다가갈 수 있습니다.
        const slack = (1 - size) * DIE_REACH + EPS;
        expect(Math.abs(wall.x)).toBeLessThanOrEqual(WALL_X + slack);
        expect(wall.z).toBeGreaterThanOrEqual(-WALL_FAR - EPS);
        expect(wall.z).toBeLessThanOrEqual(WALL_NEAR + slack);
        // 멈춘 주사위의 윗면이 먼 벽에 겹쳐 보이지 않는 데까지만 갑니다.
        expect(end.z).toBeGreaterThanOrEqual(-REST_FAR - EPS);
        expect(end.z).toBeLessThanOrEqual(REST_NEAR + EPS);
        expect(Math.abs(end.x)).toBeLessThanOrEqual(WALL_X + slack);
        // 주사위의 가장자리가 천 밖으로 나가지 않습니다.
        expect(Math.abs(wall.x) + DIE_REACH * size).toBeLessThan(FELT_X);
      }
    }
  });

  it('주사위가 둘이면 예전처럼 각자 자기 쪽에서만 멈춰 서로 겹치지 않아요', () => {
    const random = seeded(7);
    for (const lineup of [['me', 'me'], ['foe', 'me']] as DieSide[][]) {
      for (let k = 0; k < 500; k++) {
        const left = planPath(0, lineup, random);
        const right = planPath(1, lineup, random);
        expect(left.side).toBe(-1);
        expect(right.side).toBe(1);
        expect(left.end.x).toBeLessThanOrEqual(-PAIR_GAP + EPS);
        expect(right.end.x).toBeGreaterThanOrEqual(PAIR_GAP - EPS);
        expect(left.wall.x).toBeLessThanOrEqual(-PAIR_GAP + EPS);
        expect(right.wall.x).toBeGreaterThanOrEqual(PAIR_GAP - EPS);
      }
    }
  });

  it('하나와 둘의 놓이는 자리는 예전과 같아요', () => {
    expect(restSpot(0, ['me'])).toEqual({ x: 0, z: 0.15 });
    expect(hoverSpot(0, ['me'])).toEqual({ x: 0, z: 0.45 });
    expect(restSpot(0, ['me', 'me'])).toEqual({ x: -1.3, z: 0.25 });
    expect(restSpot(1, ['foe', 'me'])).toEqual({ x: 1.3, z: -0.05 });
    expect(hoverSpot(1, ['me', 'me'])).toEqual({ x: 1.25, z: 0.45 });
  });
});

describe('맞굴림의 칸', () => {
  it('이웃한 칸은 주사위가 어느 자세로 있어도 닿지 않을 만큼 떨어져 있어요', () => {
    for (const lineup of LINEUPS) {
      const lanes = planLanes(lineup);
      const sorted = [...lanes].sort((a, b) => a.min - b.min);
      for (let k = 1; k < sorted.length; k++) {
        const left = sorted[k - 1]!;
        const right = sorted[k]!;
        expect(right.reachMin - left.reachMax).toBeGreaterThanOrEqual(2 * DIE_REACH * left.size - EPS);
      }
      for (const lane of lanes) {
        expect(lane.max).toBeGreaterThanOrEqual(lane.min);
        expect(lane.reachMin).toBeLessThanOrEqual(lane.min);
        expect(lane.reachMax).toBeGreaterThanOrEqual(lane.max);
      }
    }
  });

  it('상대의 주사위는 판의 왼쪽 절반, 내 주사위는 오른쪽 절반에 놓이고 멈춰요', () => {
    const random = seeded(1209);
    for (const lineup of LINEUPS.filter((sides) => sides.includes('foe'))) {
      planLanes(lineup).forEach((lane, i) => {
        if (lineup[i] === 'foe') expect(lane.max).toBeLessThanOrEqual(EPS);
        else expect(lane.min).toBeGreaterThanOrEqual(-EPS);
      });
      for (let k = 0; k < 300; k++) {
        lineup.forEach((side, i) => {
          const { end } = planPath(i, lineup, random);
          if (side === 'foe') expect(end.x).toBeLessThanOrEqual(EPS);
          else expect(end.x).toBeGreaterThanOrEqual(-EPS);
        });
      }
    }
  });

  it('굴러가는 길의 모든 점(떠 있던 자리, 벽, 멈출 자리)이 제 칸 안에 있어 길끼리 겹치지 않아요', () => {
    const random = seeded(42);
    for (const lineup of LINEUPS) {
      const lanes = planLanes(lineup);
      for (let k = 0; k < 400; k++) {
        lineup.forEach((_, i) => {
          const lane = lanes[i]!;
          const { wall, end } = planPath(i, lineup, random);
          for (const spot of [hoverSpot(i, lineup), restSpot(i, lineup)]) {
            expect(spot.x).toBeGreaterThanOrEqual(lane.min - EPS);
            expect(spot.x).toBeLessThanOrEqual(lane.max + EPS);
            expect(spot.z).toBeGreaterThanOrEqual(-REST_FAR);
            expect(spot.z).toBeLessThanOrEqual(REST_NEAR);
          }
          expect(end.x).toBeGreaterThanOrEqual(lane.min - EPS);
          expect(end.x).toBeLessThanOrEqual(lane.max + EPS);
          expect(wall.x).toBeGreaterThanOrEqual(lane.reachMin - EPS);
          expect(wall.x).toBeLessThanOrEqual(lane.reachMax + EPS);
        });
      }
    }
  });

  it('셋까지는 원래 크기, 넷이면 작아지되 너무 작아지지는 않아요', () => {
    expect(dieSize(['me'])).toBe(1);
    expect(dieSize(['foe', 'me'])).toBe(1);
    expect(dieSize(['foe', 'me', 'me'])).toBe(1);
    expect(dieSize(['foe', 'foe', 'me'])).toBe(1);
    expect(dieSize(['foe', 'foe', 'me', 'me'])).toBeLessThan(1);
    expect(dieSize(['foe', 'foe', 'me', 'me'])).toBeGreaterThan(0.7);
    // 한쪽 편이 셋이면 그 편이 판의 절반에 들어가도록 더 작아집니다(규칙에서는 나오지 않는 배치).
    expect(dieSize(['foe', 'me', 'me', 'me'])).toBeGreaterThan(0.55);
  });

  it('상대의 주사위가 먼저 멈추고, 굴림 전체는 1.25초 안팎이에요', () => {
    expect(rollDuration(0, ['foe', 'me'])).toBe(FOE_ROLL_MS);
    expect(rollDuration(1, ['foe', 'me'])).toBe(ROLL_MS);
    expect(rollDuration(0, ['me', 'me'])).toBe(ROLL_MS);
    expect(FOE_ROLL_MS).toBeLessThan(ROLL_MS);
    // 넘어야 할 눈이 보이는 시간이 너무 짧거나 길지 않게
    expect(ROLL_MS - FOE_ROLL_MS).toBeGreaterThanOrEqual(150);
    expect(ROLL_MS - FOE_ROLL_MS).toBeLessThanOrEqual(400);
    expect(ROLL_MS).toBeLessThanOrEqual(1300);
  });
});
