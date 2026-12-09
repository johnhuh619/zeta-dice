import * as THREE from 'three';
import type { DieModel } from './die-model.js';
import { easeOutCubic, easeOutQuad } from './ease';
import { ROLL_MS } from './roll-path';
import type { RollPath, Spot } from './roll-path';

/**
 * 주사위의 자세와 움직임을 계산합니다. three.js의 수학 객체(Vector3, Quaternion)만 쓰고 장면, 재질, 렌더러는 모르므로
 * node에서 단위 테스트로 확인합니다(tests/die-pose.test.ts).
 *
 * 물리 계산은 하지 않습니다. 멈출 자리와 눈이 먼저 정해져 있고, 거기에 이르는 길과 회전을 거꾸로 짜 맞춥니다.
 * 그래서 굴림의 끝에서 정확히 받은 눈이 위를 봅니다. 길의 자리(벽에 맞는 점, 멈출 자리)는 roll-path.ts가 고릅니다.
 */

/** 떠서 도는 높이 */
export const HOVER_HEIGHT = 1.25;
/** 누르지 않아도 이 빠르기(rad/s)로는 계속 돕니다. */
export const SPIN_IDLE = 7;
/** 굴러간 거리를 회전각으로 바꾸는 값. 미끄러지지 않고 구를 때보다 조금 더 돌게 했습니다. */
const SPIN_PER_UNIT = 1.5 / 0.78;

/** 굴림의 구간(굴림 길이에 대한 비율): 솟았다 떨어짐 → 벽까지 한 번 튐 → 벽에 맞고 한 번 더 튐 → 굴러가 멈춤. 굴림의 길이는 roll-path.ts에 있습니다. */
export const T_LAND = 0.3;
export const T_WALL = 0.52;
export const T_HOP = 0.74;
/**
 * 전체 화면에서는 주사위를 높이 던집니다. 솟았다 떨어지는 구간이 이만큼 길어지고, 나머지 구간(벽, 구르기)은 여백과 같습니다.
 * 그래서 내 주사위는 1.25초가 아니라 1.55초쯤에 멈추고, 상대의 주사위는 그보다 먼저 멈춥니다.
 */
const THROW_EXTRA_MS = 300;
/** 공중에서 도는 바퀴 수. 정수여야 떨어지는 순간의 자세가 이어집니다. */
const THROW_TURNS = 2;
/** 이 지점부터 눈이 읽힙니다. 결과 글자도 이때 띄웁니다. */
export const SETTLE_MARK = 0.9;
/** 이 지점(벽에 맞은 때)부터는 건너뛸 수 있습니다. */
export const SKIP_FROM = T_WALL;
/** 굴릴 수 있게 됐을 때 제자리에서 한 번 뛰는 길이와 높이 */
const BECKON_MS = 340;
const BECKON_HEIGHT = 0.36;

const UP = new THREE.Vector3(0, 1, 0);

/** 굴림 하나의 길. 멈출 자리(end)와 눈(target)에서 거꾸로 짠 것입니다. */
export interface RollPlan {
  startedAt: number;
  from: THREE.Vector3;
  fromQuat: THREE.Quaternion;
  land: THREE.Vector3;
  wall: THREE.Vector3;
  hop: THREE.Vector3;
  end: THREE.Vector3;
  /** 벽에 맞기 전과 뒤의 구르는 축 */
  axisIn: THREE.Vector3;
  axisOut: THREE.Vector3;
  /** 벽에서 멈출 자리까지의 거리 */
  outLength: number;
  target: THREE.Quaternion;
  /** 멈춘 뒤 위를 보는 눈. 결과 없이 내려놓는 길이면 null입니다(어느 눈도 위로 오지 않는 자세로 놓입니다). */
  face: number | null;
  /** 이 길을 다 가는 데 걸리는 시간(ms) */
  duration: number;
  /** 굴러간 거리를 회전각으로 바꾸는 값. 작은 주사위는 같은 거리에 더 많이 돕니다. */
  spinPerUnit: number;
  toss: number;
  /** 솟았다 떨어지는 구간의 길이(ms). 이 구간 뒤로는 duration의 나머지(1 - T_LAND)만큼 굴러갑니다. */
  throwMs: number;
  /** 높이 던질 때 더 솟는 높이. 0이면 여백처럼 낮게 떨어뜨립니다. */
  high: number;
  /** 공중에서 도는 축 */
  airAxis: THREE.Vector3;
  contacts: number;
  settled: boolean;
}

/** 주사위 하나의 움직임 상태. 표면(재질, 빛 고리)은 die-body.ts가 따로 맡습니다. */
export interface DieMotion {
  mesh: THREE.Object3D;
  /** 크기(1이면 원래 크기). 넷을 올리면 칸에 들어가도록 작아집니다. */
  size: number;
  face: number;
  /** 결과의 눈을 위로 하고 놓여 있는지. 거짓이면 어느 눈도 위로 오지 않는 자세입니다. */
  posed: boolean;
  /** 제자리에서 뛰기 시작한 때 */
  beckonAt: number | null;
  /** rest: 놓여 있음 · hover: 떠서 도는 중 · roll: 눈이 정해져 굴러가는 중 */
  mode: 'rest' | 'hover' | 'roll';
  velocity: THREE.Vector3;
  spin: THREE.Vector3;
  /** 누른 순간 살짝 커졌다 돌아오는 정도 */
  pop: number;
  plan: RollPlan | null;
}

/** 주사위 모양에서 미리 구해 두는 값. 모든 주사위가 같은 모양을 씁니다. */
export interface DieShape {
  /** 겹치지 않게 모은 꼭짓점(x, y, z가 이어진 배열). 어느 자세에서든 바닥에 닿는 높이를 구할 때 씁니다. */
  hull: Float32Array;
  /** faceTargets[n - 1]은 눈 n이 위를 보고 숫자가 반듯하게 읽히는 자세입니다. */
  faceTargets: THREE.Quaternion[];
  /** 면으로 바닥에 놓였을 때 중심의 높이 */
  restY: number;
  /** 굴리기 전의 자세: 꼭짓점 하나가 위를 보아 어느 눈도 정면으로 오지 않습니다. 놓인 주사위가 결과처럼 읽히지 않게 합니다. */
  neutral: THREE.Quaternion;
  /** 그 자세로 놓였을 때 중심의 높이 */
  neutralY: number;
}

export function dieShape(model: DieModel): DieShape {
  const hull = uniquePoints(model.geometry);
  const neutral = neutralPose(hull, model.faceTargets);
  return { hull, faceTargets: model.faceTargets, restY: model.restY, neutral, neutralY: groundHeight(hull, neutral) };
}

const tmpV = new THREE.Vector3();
const tmpQ = new THREE.Quaternion();
const tmpQ2 = new THREE.Quaternion();

/** 그 자세로 바닥에 닿아 있을 때 중심의 높이. 모서리로 서면 높고, 면으로 놓이면 낮습니다. */
export function groundHeight(hull: Float32Array, q: THREE.Quaternion): number {
  // 회전 행렬의 둘째 행만 있으면 됩니다(꼭짓점의 높이).
  const a = 2 * (q.x * q.y + q.w * q.z);
  const b = 1 - 2 * (q.x * q.x + q.z * q.z);
  const c = 2 * (q.y * q.z - q.w * q.x);
  let lowest = 0;
  for (let i = 0; i < hull.length; i += 3) {
    const y = a * (hull[i] as number) + b * (hull[i + 1] as number) + c * (hull[i + 2] as number);
    if (y < lowest) lowest = y;
  }
  return -lowest;
}

/** 그 자리에 내려놓은 자세로 둡니다. face가 null이면 어느 눈도 위로 오지 않는 자세로 놓습니다. 표면은 바꾸지 않습니다. */
export function restPose(die: DieMotion, spot: THREE.Vector3, face: number | null, shape: DieShape): void {
  die.mode = 'rest';
  die.plan = null;
  die.beckonAt = null;
  die.posed = face !== null;
  if (face !== null) die.face = face;
  die.mesh.scale.setScalar(die.size);
  die.mesh.quaternion.copy(face === null ? shape.neutral : (shape.faceTargets[face - 1] as THREE.Quaternion));
  die.mesh.position.set(spot.x, (face === null ? shape.neutralY : shape.restY) * die.size, spot.z);
}

/** 떠서 도는 한 프레임. 정해진 자리(spot) 위로 올라가 머물며 돕니다. */
export function stepHover(die: DieMotion, spot: Spot, restY: number, dt: number): void {
  const position = die.mesh.position;
  // 정해진 자리와 높이로 올라가 머뭅니다(출렁이지 않는 용수철).
  die.velocity.x += ((spot.x - position.x) * 170 - die.velocity.x * 26) * dt;
  die.velocity.y += ((restY * die.size + HOVER_HEIGHT - position.y) * 170 - die.velocity.y * 26) * dt;
  die.velocity.z += ((spot.z - position.z) * 170 - die.velocity.z * 26) * dt;
  position.addScaledVector(die.velocity, dt);
  // 회전은 서서히 느려지되 멈추지는 않습니다.
  const speed = die.spin.length();
  if (speed > SPIN_IDLE) die.spin.multiplyScalar(Math.max(SPIN_IDLE / speed, Math.exp(-1.6 * dt)));
  if (speed > 1e-4) die.mesh.quaternion.premultiply(tmpQ.setFromAxisAngle(tmpV.copy(die.spin).divideScalar(speed), speed * dt));
  die.pop *= Math.exp(-14 * dt);
  die.mesh.scale.setScalar(die.size * (1 + die.pop * 0.1));
}

/** 놓여 있는 주사위가 제자리에서 한 번 뛰는 한 프레임 */
export function stepBeckon(die: DieMotion, shape: DieShape, now: number): void {
  if (die.beckonAt === null) return;
  const p = (now - die.beckonAt) / BECKON_MS;
  const floor = (die.posed ? shape.restY : shape.neutralY) * die.size;
  if (p >= 1) {
    die.beckonAt = null;
    die.mesh.position.y = floor;
    die.mesh.scale.setScalar(die.size);
    return;
  }
  const arc = Math.sin(p * Math.PI);
  die.mesh.position.y = floor + arc * BECKON_HEIGHT * die.size;
  die.mesh.scale.setScalar(die.size * (1 + arc * 0.05));
}

/**
 * 굴림의 길을 짭니다. 떠 있던 자리(from)에서 벽의 한 점(wall)으로 갔다가 멈출 자리(end)로 갑니다.
 * 벽에 맞는 점과 멈출 자리(path)는 roll-path.ts의 planPath가 그 주사위의 칸 안에서 고른 것입니다.
 * duration은 그 주사위가 멈추는 데 걸리는 시간, throwHeight는 떠서 돌던 주사위를 높이 던질 때 더 솟는 높이입니다.
 */
export function planRoll(
  die: DieMotion,
  path: RollPath,
  face: number,
  shape: DieShape,
  options: { now: number; duration: number; throwHeight: number },
): RollPlan {
  const { now, duration, throwHeight } = options;
  const from = die.mesh.position.clone();
  // 벽에 맞는 점과 멈출 자리는 roll-path.ts가 판의 한계 안에서 고릅니다.
  const wall = new THREE.Vector3(path.wall.x, 0, path.wall.z);
  const end = new THREE.Vector3(path.end.x, 0, path.end.z);
  const flat = (v: THREE.Vector3) => new THREE.Vector3(v.x, 0, v.z);
  const start = flat(from);
  const inward = wall.clone().sub(start);
  if (inward.lengthSq() < 0.04) inward.set(path.side, 0, 0);
  const outward = end.clone().sub(wall);
  const high = die.mode === 'hover' ? throwHeight : 0;
  return {
    startedAt: now,
    from,
    fromQuat: die.mesh.quaternion.clone(),
    land: start.clone().lerp(wall, 0.55),
    wall,
    // 마지막 구간을 느려지며 구르게 할 때 빠르기가 이어지는 지점입니다.
    hop: wall.clone().lerp(end, 0.63),
    end,
    axisIn: new THREE.Vector3().crossVectors(UP, inward.normalize()),
    axisOut: new THREE.Vector3().crossVectors(UP, outward.clone().normalize()),
    outLength: outward.length(),
    target: (shape.faceTargets[face - 1] as THREE.Quaternion).clone(),
    face,
    duration,
    spinPerUnit: SPIN_PER_UNIT / die.size,
    toss: die.mode === 'hover' ? 0.6 : 1.1,
    throwMs: duration * T_LAND + (high > 0 ? THROW_EXTRA_MS : 0),
    high,
    airAxis: die.spin.lengthSq() > 1e-6 ? die.spin.clone().normalize() : new THREE.Vector3(1, 0.3, 0.4).normalize(),
    contacts: 0,
    settled: false,
  };
}

/** 돌던 자리 바로 아래로 내려놓는 짧은 길. 내려놓을 자리를 조금 흩뜨리는 데 random을 두 번 씁니다. */
export function planPutDown(die: DieMotion, shape: DieShape, now: number, random: () => number): RollPlan {
  const between = (min: number, max: number) => min + random() * (max - min);
  const from = die.mesh.position.clone();
  const start = new THREE.Vector3(from.x, 0, from.z);
  const end = start.clone().add(new THREE.Vector3(between(-0.25, 0.25), 0, between(0.1, 0.4)));
  const direction = end.clone().sub(start).normalize();
  const axis = new THREE.Vector3().crossVectors(UP, direction);
  return {
    startedAt: now,
    from,
    fromQuat: die.mesh.quaternion.clone(),
    land: start.clone().lerp(end, 0.5),
    wall: start.clone().lerp(end, 0.7),
    hop: start.clone().lerp(end, 0.9),
    end,
    axisIn: axis,
    axisOut: axis,
    outLength: end.distanceTo(start) * 0.3,
    // 결과를 보여 주던 주사위가 아니면, 내려놓을 때도 어느 눈도 위로 오지 않게 합니다.
    target: (die.posed ? (shape.faceTargets[die.face - 1] as THREE.Quaternion) : shape.neutral).clone(),
    face: die.posed ? die.face : null,
    duration: ROLL_MS,
    spinPerUnit: SPIN_PER_UNIT / die.size,
    toss: 0.15,
    throwMs: ROLL_MS * T_LAND,
    high: 0,
    airAxis: UP,
    contacts: 3, // 내려놓을 때는 닿는 소리를 내지 않습니다.
    settled: true,
  };
}

/** 굴림이 얼마나 갔는지(0~1). 솟았다 떨어지는 구간은 throwMs에 걸쳐 0~T_LAND를, 나머지는 원래 빠르기로 T_LAND~1을 갑니다. */
export function progress(plan: RollPlan, now: number): number {
  const t = now - plan.startedAt;
  if (t < plan.throwMs) return (T_LAND * Math.max(0, t)) / plan.throwMs;
  return Math.min(1, T_LAND + (t - plan.throwMs) / plan.duration);
}

/** 굴림의 u 지점까지 판이나 벽에 몇 번 닿았는지(0~3). 늘 때마다 닿는 소리를 냅니다. */
export function contactsAt(u: number): number {
  return u >= T_HOP ? 3 : u >= T_WALL ? 2 : u >= T_LAND ? 1 : 0;
}

/** 굴림의 u(0~1) 지점에서 주사위의 자리와 자세를 정합니다. */
export function poseAt(die: DieMotion, plan: RollPlan, u: number, shape: DieShape): void {
  const position = die.mesh.position;
  let p: number;
  let arc: number;
  if (u < T_LAND) {
    p = u / T_LAND;
    position.lerpVectors(tmpV.set(plan.from.x, 0, plan.from.z), plan.land, p);
    arc = plan.high > 0 ? 0 : Math.sin(p * Math.PI) * plan.toss;
  } else if (u < T_WALL) {
    p = (u - T_LAND) / (T_WALL - T_LAND);
    position.lerpVectors(plan.land, plan.wall, p);
    arc = Math.sin(p * Math.PI) * 0.4;
  } else if (u < T_HOP) {
    p = (u - T_WALL) / (T_HOP - T_WALL);
    position.lerpVectors(plan.wall, plan.hop, p);
    arc = Math.sin(p * Math.PI) * 0.15;
  } else {
    p = (u - T_HOP) / (1 - T_HOP);
    position.lerpVectors(plan.hop, plan.end, easeOutQuad(p));
    arc = 0;
  }

  // 자세는 멈출 자세에서 거꾸로 셉니다. 남은 거리만큼 구르는 축으로 되감아 두면, 끝에서 정확히 그 눈이 됩니다.
  const q = die.mesh.quaternion;
  if (u < T_WALL) {
    q.setFromAxisAngle(plan.axisIn, -position.distanceTo(plan.wall) * plan.spinPerUnit)
      .multiply(tmpQ.setFromAxisAngle(plan.axisOut, -plan.outLength * plan.spinPerUnit))
      .multiply(plan.target);
  } else {
    q.setFromAxisAngle(plan.axisOut, -position.distanceTo(plan.end) * plan.spinPerUnit).multiply(plan.target);
  }
  // 떠서 돌던 자세에서 튀지 않게, 떨어지는 동안 이어 붙입니다.
  if (u < T_LAND) {
    q.copy(tmpQ2.copy(plan.fromQuat).slerp(q, easeOutCubic(u / T_LAND)));
    // 높이 던질 때는 공중에서 몇 바퀴 더 돕니다. 바퀴 수가 정수라 떨어지는 순간에는 원래 자세와 같아집니다.
    if (plan.high > 0) q.premultiply(tmpQ.setFromAxisAngle(plan.airAxis, (u / T_LAND) * THROW_TURNS * Math.PI * 2));
  }

  const ground = groundHeight(shape.hull, q) * die.size;
  // 처음에는 떠 있던 높이에서 내려오고, 그 뒤로는 바닥에 닿은 채 조금씩 튑니다.
  // 높이 던질 때는 떠 있던 높이에서 위로 솟았다가 떨어지는 포물선을 그립니다(시간에 대해 2차식이라 던진 것처럼 보입니다).
  if (u < T_LAND && plan.high > 0) {
    const t = u / T_LAND;
    position.y = THREE.MathUtils.lerp(plan.from.y, ground, t) + 4 * plan.high * t * (1 - t) * die.size;
  } else {
    position.y = u < T_LAND ? THREE.MathUtils.lerp(plan.from.y, ground, (u / T_LAND) ** 2) + arc * die.size : ground + arc * die.size;
  }
}

/** 모양의 꼭짓점을 겹치지 않게 모읍니다(x, y, z가 이어진 배열). */
function uniquePoints(geometry: THREE.BufferGeometry): Float32Array {
  const positions = geometry.getAttribute('position');
  const seen = new Set<string>();
  const points: number[] = [];
  for (let i = 0; i < positions.count; i++) {
    const x = positions.getX(i);
    const y = positions.getY(i);
    const z = positions.getZ(i);
    const key = x.toFixed(3) + ',' + y.toFixed(3) + ',' + z.toFixed(3);
    if (seen.has(key)) continue;
    seen.add(key);
    points.push(x, y, z);
  }
  return new Float32Array(points);
}

/**
 * 꼭짓점 하나가 위를 보게 하는 자세. 그 꼭짓점에 모인 세 면이 고르게 보이고, 어느 눈도 정면으로 오지 않습니다.
 * 색이 다른 1과 12의 면이 위쪽에 오지 않도록, 두 면에서 가장 먼 꼭짓점을 고릅니다.
 */
function neutralPose(hull: Float32Array, faceTargets: THREE.Quaternion[]): THREE.Quaternion {
  const up = new THREE.Vector3(0, 1, 0);
  // faceTargets[n - 1]은 눈 n의 면을 위로 돌리는 회전이므로, 거꾸로 돌리면 그 면이 보는 방향이 나옵니다.
  const normalOf = (face: number) => up.clone().applyQuaternion((faceTargets[face - 1] as THREE.Quaternion).clone().invert());
  const avoid = [normalOf(1), normalOf(12)];
  let far = 0;
  for (let i = 0; i < hull.length; i += 3) far = Math.max(far, Math.hypot(hull[i] as number, hull[i + 1] as number, hull[i + 2] as number));
  const top = new THREE.Vector3(0, 1, 0);
  const point = new THREE.Vector3();
  let best = Infinity;
  for (let i = 0; i < hull.length; i += 3) {
    point.set(hull[i] as number, hull[i + 1] as number, hull[i + 2] as number);
    if (point.length() < far * 0.995) continue; // 깎인 모서리의 안쪽 점은 건너뜁니다.
    point.normalize();
    const near = Math.max(...avoid.map((normal) => normal.dot(point)));
    if (near < best) {
      best = near;
      top.copy(point);
    }
  }
  const pose = new THREE.Quaternion().setFromUnitVectors(top, up);
  // 1의 면이 옆(왼쪽)을 보게 돌립니다. 위에서 비스듬히 내려다보는 화면에서는 옆을 보는 면이 거의 보이지 않습니다.
  const side = (avoid[0] as THREE.Vector3).clone().applyQuaternion(pose);
  const yaw = new THREE.Quaternion().setFromAxisAngle(up, Math.atan2(side.z, side.x) + Math.PI);
  return yaw.multiply(pose);
}
