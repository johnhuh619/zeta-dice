import { describe, expect, it } from 'vitest';
import {
  FELT_X,
  FELT_Z,
  PAIR_GAP,
  REST_FAR,
  REST_NEAR,
  REST_X,
  WALL_FAR,
  WALL_NEAR,
  WALL_X,
  hoverSpot,
  planPath,
  restSpot,
} from '../src/stage3d/roll-path';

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

  it('굴림 1,000번에서 벽에 맞는 점과 멈출 자리가 모두 한계 안에 있어요', () => {
    const random = seeded(20261208);
    for (let k = 0; k < 1000; k++) {
      const n = (k % 2 === 0 ? 1 : 2) as 1 | 2;
      for (let i = 0; i < n; i++) {
        const { wall, end } = planPath(i, n, random);
        expect(Math.abs(wall.x)).toBeLessThanOrEqual(WALL_X + EPS);
        expect(wall.z).toBeGreaterThanOrEqual(-WALL_FAR - EPS);
        expect(wall.z).toBeLessThanOrEqual(WALL_NEAR + EPS);
        // 멈춘 주사위의 윗면이 먼 벽에 겹쳐 보이지 않는 데까지만 갑니다.
        expect(end.z).toBeGreaterThanOrEqual(-REST_FAR - EPS);
        expect(end.z).toBeLessThanOrEqual(REST_NEAR + EPS);
        expect(Math.abs(end.x)).toBeLessThanOrEqual(WALL_X + EPS);
      }
    }
  });

  it('주사위가 둘이면 각자 자기 쪽에서만 멈춰 서로 겹치지 않아요', () => {
    const random = seeded(7);
    for (let k = 0; k < 500; k++) {
      const left = planPath(0, 2, random);
      const right = planPath(1, 2, random);
      expect(left.side).toBe(-1);
      expect(right.side).toBe(1);
      expect(left.end.x).toBeLessThanOrEqual(-PAIR_GAP + EPS);
      expect(right.end.x).toBeGreaterThanOrEqual(PAIR_GAP - EPS);
      expect(left.wall.x).toBeLessThanOrEqual(-PAIR_GAP + EPS);
      expect(right.wall.x).toBeGreaterThanOrEqual(PAIR_GAP - EPS);
    }
  });

  it('놓이는 자리와 떠서 도는 자리도 멈출 수 있는 범위 안에 있어요', () => {
    for (const n of [1, 2] as const) {
      for (let i = 0; i < n; i++) {
        for (const spot of [restSpot(i, n), hoverSpot(i, n)]) {
          expect(Math.abs(spot.x)).toBeLessThanOrEqual(WALL_X);
          expect(spot.z).toBeGreaterThanOrEqual(-REST_FAR);
          expect(spot.z).toBeLessThanOrEqual(REST_NEAR);
        }
      }
    }
  });
});
