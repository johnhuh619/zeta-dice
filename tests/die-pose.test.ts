import { describe, expect, it } from 'vitest';
import * as THREE from 'three';
import { DIE_RADIUS, buildBeveledDodecahedronData } from '../src/stage3d/die-model.js';
import {
  T_LAND,
  T_WALL,
  T_HOP,
  contactsAt,
  dieShape,
  groundHeight,
  planPutDown,
  planRoll,
  poseAt,
  progress,
  restPose,
} from '../src/stage3d/die-pose';
import type { DieMotion } from '../src/stage3d/die-pose';
import { dieSize, hoverSpot, planPath, rollDuration } from '../src/stage3d/roll-path';
import type { DieSide } from '../src/contract/stage-dto';
import { seeded } from './seeded';

const shape = dieShape(buildBeveledDodecahedronData(DIE_RADIUS));
const UP = new THREE.Vector3(0, 1, 0);

/** 그 자세에서 눈 n의 면이 보는 방향의 높이 성분(1이면 똑바로 위) */
function facing(q: THREE.Quaternion, n: number): number {
  const local = UP.clone().applyQuaternion((shape.faceTargets[n - 1] as THREE.Quaternion).clone().invert());
  return local.applyQuaternion(q).y;
}

/** 떠서 도는 주사위 하나. 자세와 도는 축은 난수로 흩뜨립니다. */
function hovering(spot: { x: number; z: number }, size: number, random: () => number): DieMotion {
  const mesh = new THREE.Object3D();
  mesh.position.set(spot.x, shape.restY * size + 1.25, spot.z);
  mesh.quaternion.setFromEuler(new THREE.Euler(random() * 6, random() * 6, random() * 6));
  mesh.scale.setScalar(size);
  return {
    mesh,
    size,
    face: 12,
    posed: false,
    beckonAt: null,
    mode: 'hover',
    velocity: new THREE.Vector3(),
    spin: new THREE.Vector3(random() - 0.5, random() - 0.5, random() - 0.5).normalize().multiplyScalar(18),
    pop: 0,
    plan: null,
  };
}

const LINEUPS: DieSide[][] = [['me'], ['foe', 'me'], ['foe', 'me', 'me'], ['foe', 'foe', 'me', 'me']];

describe('주사위의 자세', () => {
  it('어느 눈이든 면으로 놓이면 바닥 높이가 restY예요', () => {
    for (let n = 1; n <= 12; n++) {
      const q = shape.faceTargets[n - 1] as THREE.Quaternion;
      expect(facing(q, n)).toBeCloseTo(1, 9);
      expect(groundHeight(shape.hull, q)).toBeCloseTo(shape.restY, 6);
    }
  });

  it('굴리기 전의 자세는 꼭짓점이 위를 보아 어느 눈도 정면으로 오지 않고, 1과 12는 옆을 봐요', () => {
    expect(shape.neutralY).toBeGreaterThan(shape.restY + 0.1);
    expect(groundHeight(shape.hull, shape.neutral)).toBeCloseTo(shape.neutralY, 9);
    for (let n = 1; n <= 12; n++) expect(facing(shape.neutral, n)).toBeLessThan(0.9);
    expect(Math.abs(facing(shape.neutral, 1))).toBeLessThan(0.2);
    expect(Math.abs(facing(shape.neutral, 12))).toBeLessThan(0.2);
  });

  it('내려놓으면 그 눈이 위를 보고 바닥에 닿아요. 눈이 없으면 굴리기 전의 자세로 놓여요', () => {
    const die = hovering({ x: 0, z: 0 }, 0.8, seeded(1));
    restPose(die, new THREE.Vector3(1, 0, -0.5), 7, shape);
    expect(die).toMatchObject({ mode: 'rest', plan: null, posed: true, face: 7 });
    expect(facing(die.mesh.quaternion, 7)).toBeCloseTo(1, 9);
    expect(die.mesh.position.toArray()).toEqual([1, shape.restY * 0.8, -0.5]);

    restPose(die, new THREE.Vector3(0, 0, 0), null, shape);
    expect(die).toMatchObject({ posed: false, face: 7 });
    expect(die.mesh.quaternion.toArray()).toEqual(shape.neutral.toArray());
    expect(die.mesh.position.y).toBeCloseTo(shape.neutralY * 0.8, 9);
  });
});

describe('굴림의 길', () => {
  it('길의 끝에서 정확히 받은 눈이 위를 보고, 멈출 자리의 바닥에 놓여요', () => {
    const random = seeded(42);
    for (const lineup of LINEUPS) {
      const size = dieSize(lineup);
      for (const throwHeight of [0, 2.4]) {
        for (let face = 1; face <= 12; face++) {
          lineup.forEach((_, i) => {
            const die = hovering(hoverSpot(i, lineup), size, random);
            const plan = planRoll(die, planPath(i, lineup, random), face, shape, {
              now: 500,
              duration: rollDuration(i, lineup),
              throwHeight,
            });
            expect(progress(plan, 500 + plan.throwMs + plan.duration)).toBe(1);
            poseAt(die, plan, 1, shape);
            expect(facing(die.mesh.quaternion, face)).toBeCloseTo(1, 6);
            expect(die.mesh.position.x).toBeCloseTo(plan.end.x, 9);
            expect(die.mesh.position.z).toBeCloseTo(plan.end.z, 9);
            expect(die.mesh.position.y).toBeCloseTo(shape.restY * size, 6);
          });
        }
      }
    }
  });

  it('길은 떠 있던 자리와 자세에서 튀지 않고 시작하고, 높이 던져도 떨어지는 순간의 자세가 이어져요', () => {
    const random = seeded(7);
    for (const throwHeight of [0, 3]) {
      const die = hovering(hoverSpot(0, ['me']), 1, random);
      const from = die.mesh.position.clone();
      const fromQuat = die.mesh.quaternion.clone();
      const plan = planRoll(die, planPath(0, ['me'], random), 5, shape, { now: 0, duration: rollDuration(0, ['me']), throwHeight });
      expect(plan.high).toBe(throwHeight);
      poseAt(die, plan, 0, shape);
      expect(die.mesh.position.distanceTo(from)).toBeCloseTo(0, 9);
      expect(die.mesh.quaternion.angleTo(fromQuat)).toBeCloseTo(0, 6);

      poseAt(die, plan, T_LAND - 1e-7, shape);
      const before = die.mesh.quaternion.clone();
      poseAt(die, plan, T_LAND, shape);
      expect(die.mesh.quaternion.angleTo(before)).toBeLessThan(1e-3);
    }
  });

  it('높이 던지면 솟았다 떨어지는 구간만 길어지고, 놓인 주사위는 높이 던지지 않아요', () => {
    const random = seeded(3);
    const low = planRoll(hovering({ x: 0, z: 0 }, 1, random), planPath(0, ['me'], random), 3, shape, { now: 0, duration: 1250, throwHeight: 0 });
    const high = planRoll(hovering({ x: 0, z: 0 }, 1, random), planPath(0, ['me'], random), 3, shape, { now: 0, duration: 1250, throwHeight: 2 });
    expect(high.throwMs - low.throwMs).toBe(300);
    expect(progress(high, high.throwMs)).toBeCloseTo(T_LAND, 9);
    const resting = hovering({ x: 0, z: 0 }, 1, random);
    resting.mode = 'rest';
    expect(planRoll(resting, planPath(0, ['me'], random), 3, shape, { now: 0, duration: 1250, throwHeight: 2 }).high).toBe(0);
  });

  it('판이나 벽에 닿는 수는 구간마다 하나씩 늘어요', () => {
    expect([0, T_LAND - 0.01, T_LAND, T_WALL, T_HOP, 1].map(contactsAt)).toEqual([0, 0, 1, 2, 3, 3]);
  });

  it('내려놓는 길은 결과가 없던 주사위를 어느 눈도 위로 오지 않게 놓고, 같은 난수면 같은 자리에 놓아요', () => {
    const ends = [1, 2].map(() => {
      const die = hovering({ x: 0.5, z: 0.45 }, 1, seeded(9));
      const plan = planPutDown(die, shape, 0, seeded(11));
      expect(plan.face).toBeNull();
      poseAt(die, plan, 1, shape);
      expect(die.mesh.quaternion.angleTo(shape.neutral)).toBeCloseTo(0, 6);
      expect(die.mesh.position.y).toBeCloseTo(shape.neutralY, 6);
      expect(plan.end.x - 0.5).toBeGreaterThanOrEqual(-0.25);
      expect(plan.end.x - 0.5).toBeLessThanOrEqual(0.25);
      expect(plan.end.z - 0.45).toBeGreaterThanOrEqual(0.1);
      expect(plan.end.z - 0.45).toBeLessThanOrEqual(0.4);
      return plan.end.toArray();
    });
    expect(ends[0]).toEqual(ends[1]);

    const shown = hovering({ x: 0, z: 0 }, 1, seeded(9));
    shown.posed = true;
    shown.face = 8;
    const plan = planPutDown(shown, shape, 0, seeded(11));
    expect(plan.face).toBe(8);
    poseAt(shown, plan, 1, shape);
    expect(facing(shown.mesh.quaternion, 8)).toBeCloseTo(1, 6);
  });
});
