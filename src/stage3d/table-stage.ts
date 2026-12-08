import * as THREE from 'three';
import {
  DIE_RADIUS,
  THEME_CONFIGS,
  buildBeveledDodecahedronData,
  createFaceTextures,
  createProceduralEnvMap,
} from './die-model.js';

/**
 * 주사위 판입니다. 당구대처럼 넓은 판 하나에 주사위가 하나 또는 둘 올라갑니다.
 *
 * 누르면 주사위가 떠서 돌고(kick), 눈이 정해지면 판에 떨어져 벽에 한 번 맞고 굴러가 멈춥니다(settle).
 * 주사위 둘은 같은 판에 함께 떨어집니다. 물리 계산을 하지는 않습니다. 멈출 자리와 눈이 먼저 정해져 있고,
 * 거기에 이르는 길과 회전을 거꾸로 짜 맞춥니다. 그래서 받은 눈으로 정확히 멈춥니다.
 */

export interface TableCallbacks {
  /** 판이나 벽에 닿을 때마다 불립니다. strength는 0~1입니다. */
  onBounce?(strength: number): void;
  /** 판정에 쓰이는 주사위의 눈이 읽히기 시작하는 순간에 불립니다. */
  onSettle?(): void;
}

/** 판 테두리의 선 색. 운을 걸면 금빛, 액운이 붙으면 붉은빛입니다. off는 선을 꺼 둔 것으로, 보내지 않은 판정이 걸려 있을 때 씁니다. */
export type TableMark = 'none' | 'bet' | 'curse' | 'off';

export interface TableRoll {
  /** 주사위마다 멈출 눈. 판 위의 주사위 수와 같아야 합니다. */
  faces: number[];
  /** 판정에 쓰이는 주사위. 나머지는 흐리게 보이고, 12나 1이어도 터뜨리지 않습니다. */
  chosen: number;
}

export interface TableStage {
  /** 판 위의 주사위 수. 주사위가 놓여 있을 때만 바꿉니다. */
  setDice(count: 1 | 2): void;
  setMark(mark: TableMark): void;
  /** 한 번 누름. 놓여 있으면 떠올라 돌고, 도는 중이면 다시 빨라집니다. */
  kick(): void;
  /** 그 눈으로 떨어뜨려 멈춥니다. 다 멎고 1과 12의 연출까지 끝나면 끝납니다. */
  settle(roll: TableRoll, options?: { reducedMotion?: boolean }): Promise<void>;
  /** 굴러가는 중이면 남은 굴림을 건너뛰고 결과를 보여 줍니다. 1과 12는 끝까지 봅니다. */
  skip(): boolean;
  /** 연출 없이 그 굴림의 눈을 보여 줍니다. */
  show(roll: TableRoll): void;
  /** 흐리게 한 주사위와 빛나는 면을 되돌립니다. */
  clear(): void;
  /** 돌던 주사위를 지금 보이던 눈으로 내려놓습니다. */
  putDown(): void;
  resize(): void;
  dispose(): void;
}

/* ---------- 판의 크기 (월드 단위. 주사위의 지름이 1.9쯤입니다) ---------- */

/** 천의 반 너비와 반 깊이 */
const FELT_X = 3.7;
const FELT_Z = 2.25;
const RAIL_WIDTH = 0.38;
const RAIL_TOP = 0.3;
/** 주사위 중심이 갈 수 있는 끝. 여기서 벽에 맞습니다. */
const WALL_X = FELT_X - 1.0;
const WALL_Z = FELT_Z - 0.92;

/** 떠서 도는 높이 */
const HOVER_HEIGHT = 1.25;
/** 누르지 않아도 이 빠르기(rad/s)로는 계속 돕니다. */
const SPIN_IDLE = 7;
/** 굴러간 거리를 회전각으로 바꾸는 값. 미끄러지지 않고 구를 때보다 조금 더 돌게 했습니다. */
const SPIN_PER_UNIT = 1.5 / 0.78;

const ROLL_MS = 1250;
/** 굴림의 구간: 솟았다 떨어짐 → 벽까지 한 번 튐 → 벽에 맞고 한 번 더 튐 → 굴러가 멈춤 */
const T_LAND = 0.3;
const T_WALL = 0.52;
const T_HOP = 0.74;
/** 이 지점부터 눈이 읽힙니다. 결과 글자도 이때 띄웁니다. */
const SETTLE_MARK = 0.9;
/** 이 지점(벽에 맞은 때)부터는 건너뛸 수 있습니다. */
const SKIP_FROM = T_WALL;

const CAMERA_ELEVATION = THREE.MathUtils.degToRad(64);
const CAMERA_FOV = 22;

const MARK_COLORS: Record<TableMark, number> = { none: 0x7a63d8, bet: 0xf0c975, curse: 0xe05268, off: 0x2a2358 };
const CRIT_COLOR = 0xf0c975;
const FUMBLE_COLOR = 0xe05268;
const FX_MS = { crit: 850, fumble: 560 };

const THEME = THEME_CONFIGS.obsidian;
const UP = new THREE.Vector3(0, 1, 0);

const easeOutCubic = (t: number) => 1 - (1 - t) ** 3;
const easeOutQuad = (t: number) => 1 - (1 - t) ** 2;
const between = (min: number, max: number) => min + Math.random() * (max - min);

/** 굴림 하나의 길. 멈출 자리(end)와 눈(target)에서 거꾸로 짠 것입니다. */
interface RollPlan {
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
  face: number;
  toss: number;
  contacts: number;
  settled: boolean;
}

interface Die {
  mesh: THREE.Mesh;
  materials: THREE.MeshPhysicalMaterial[];
  bevelColor: THREE.Color;
  face: number;
  /** rest: 놓여 있음 · hover: 떠서 도는 중 · roll: 눈이 정해져 굴러가는 중 */
  mode: 'rest' | 'hover' | 'roll';
  velocity: THREE.Vector3;
  spin: THREE.Vector3;
  /** 누른 순간 살짝 커졌다 돌아오는 정도 */
  pop: number;
  plan: RollPlan | null;
}

export function createTableStage(container: HTMLElement, callbacks: TableCallbacks = {}): TableStage {
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' });
  renderer.setClearColor(0x000000, 0);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = THEME.exposure;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.domElement.style.cssText = 'display:block;width:100%;height:100%';
  container.appendChild(renderer.domElement);

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(CAMERA_FOV, 1, 0.5, 80);
  const cameraHome = new THREE.Vector3();
  const cameraTarget = new THREE.Vector3();
  const envMap = createProceduralEnvMap(renderer, 'obsidian');
  scene.environment = envMap.texture;
  /** 지울 때 한꺼번에 풀어 줄 것들 */
  const owned: { dispose(): void }[] = [envMap];
  const own = <T extends { dispose(): void }>(thing: T): T => {
    owned.push(thing);
    return thing;
  };

  addLights(scene);
  const inlay = addTable(scene, own, renderer.capabilities.getMaxAnisotropy());

  /* ---------- 주사위 ---------- */

  const model = buildBeveledDodecahedronData(DIE_RADIUS);
  own(model.geometry);
  /** 어느 자세에서든 가장 낮은 꼭짓점을 찾아 바닥에 닿는 높이를 구하려고 꼭짓점을 모아 둡니다. */
  const hull = uniquePoints(model.geometry);
  const anisotropy = Math.min(4, renderer.capabilities.getMaxAnisotropy());
  const faceTextures = Array.from({ length: 12 }, (_, i) => {
    const textures = createFaceTextures('obsidian', i + 1, anisotropy);
    own(textures.colorTex);
    own(textures.bumpTex);
    return textures;
  });

  function makeDie(): Die {
    const materials = faceTextures.map(({ colorTex, bumpTex }) =>
      own(
        new THREE.MeshPhysicalMaterial({
          map: colorTex,
          bumpMap: bumpTex,
          bumpScale: 0.018,
          roughness: THEME.die.roughness,
          metalness: THEME.die.metalness,
          clearcoat: THEME.die.clearcoat,
          clearcoatRoughness: THEME.die.clearcoatRoughness,
          envMapIntensity: THEME.die.envIntensity,
          emissive: new THREE.Color(0x000000),
          emissiveIntensity: 0,
        }),
      ),
    );
    // 13번째 재질은 깎인 모서리입니다.
    materials.push(
      own(
        new THREE.MeshPhysicalMaterial({
          color: THEME.die.bevelColor,
          roughness: THEME.die.bevelRoughness,
          metalness: THEME.die.bevelMetalness,
          clearcoat: THEME.die.clearcoat * 0.6,
          clearcoatRoughness: THEME.die.clearcoatRoughness,
          envMapIntensity: THEME.die.envIntensity * 1.15,
        }),
      ),
    );
    const mesh = new THREE.Mesh(model.geometry, materials);
    mesh.castShadow = true;
    mesh.visible = false;
    scene.add(mesh);
    return {
      mesh,
      materials,
      bevelColor: new THREE.Color(THEME.die.bevelColor),
      face: 12,
      mode: 'rest',
      velocity: new THREE.Vector3(),
      spin: new THREE.Vector3(),
      pop: 0,
      plan: null,
    };
  }

  const dice: Die[] = [makeDie()];
  let count: 1 | 2 = 1;
  const active = () => dice.slice(0, count);

  /** 놓여 있을 때의 자리. 하나면 가운데, 둘이면 좌우로 나뉩니다. */
  const restSpot = (i: number, n: number) => (n === 1 ? new THREE.Vector3(0, 0, 0.15) : new THREE.Vector3(i === 0 ? -1.3 : 1.3, 0, i === 0 ? 0.25 : -0.05));
  /** 떠서 도는 자리 */
  const hoverSpot = (i: number, n: number) => (n === 1 ? new THREE.Vector3(0, 0, 0.1) : new THREE.Vector3(i === 0 ? -1.25 : 1.25, 0, 0.1));

  function placeAtRest(die: Die, spot: THREE.Vector3, face: number): void {
    die.mode = 'rest';
    die.plan = null;
    die.face = face;
    die.mesh.scale.setScalar(1);
    die.mesh.quaternion.copy(model.faceTargets[face - 1] as THREE.Quaternion);
    die.mesh.position.set(spot.x, model.restY, spot.z);
  }

  placeAtRest(dice[0] as Die, restSpot(0, 1), 12);
  (dice[0] as Die).mesh.visible = true;

  /* ---------- 흐리게, 빛나게 ---------- */

  function setDim(die: Die, dim: boolean): void {
    const level = dim ? 0.3 : 1;
    die.materials.forEach((material, i) => {
      if (i < 12) material.color.setScalar(level);
      else material.color.copy(die.bevelColor).multiplyScalar(level);
      material.envMapIntensity = (i < 12 ? THEME.die.envIntensity : THEME.die.envIntensity * 1.15) * (dim ? 0.35 : 1);
    });
  }

  /** 12와 1의 면에 남기는 빛. strength가 0이면 끕니다. */
  function setGlow(die: Die, face: number, strength: number): void {
    die.materials.forEach((material, i) => {
      if (i >= 12) return;
      const lit = strength > 0 && i === face - 1 && (face === 12 || face === 1);
      material.emissive.setHex(lit ? (face === 12 ? THEME.die.emissive12 : THEME.die.emissive1) : 0x000000);
      material.emissiveIntensity = lit ? strength : 0;
    });
  }

  /** 판정에 쓰인 주사위만 밝게 두고, 그 눈이 12나 1이면 면에 은은한 빛을 남깁니다. */
  function markResult(roll: TableRoll): void {
    active().forEach((die, i) => {
      const chosen = i === roll.chosen;
      setDim(die, !chosen);
      setGlow(die, die.face, chosen ? 0.24 : 0);
    });
  }

  /* ---------- 1과 12의 연출: 고리가 퍼지고 테두리 선이 물듭니다 ---------- */

  const ring = new THREE.Mesh(
    own(new THREE.RingGeometry(0.86, 1.0, 64)),
    own(
      new THREE.MeshBasicMaterial({
        color: 0xffffff,
        transparent: true,
        opacity: 0,
        side: THREE.DoubleSide,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      }),
    ),
  );
  ring.rotation.x = -Math.PI / 2;
  ring.position.y = 0.02;
  ring.visible = false;
  scene.add(ring);
  const ringMaterial = ring.material as THREE.MeshBasicMaterial;

  let mark: TableMark = 'none';
  let fx: { kind: 'crit' | 'fumble'; die: Die; startedAt: number } | null = null;
  /** 1과 12의 연출이 끝나면 부를 것(굴림이 끝났다고 알림) */
  let fxDone: (() => void) | null = null;
  const markColor = new THREE.Color(MARK_COLORS.none);
  const fxColor = new THREE.Color();

  function stepFx(now: number): void {
    if (!fx) return;
    const p = Math.min(1, (now - fx.startedAt) / FX_MS[fx.kind]);
    const pulse = Math.sin(p * Math.PI);
    const crit = fx.kind === 'crit';
    fxColor.setHex(crit ? CRIT_COLOR : FUMBLE_COLOR);
    inlay.color.copy(markColor).lerp(fxColor, pulse);
    inlay.opacity = 0.6 + pulse * 0.4;
    setGlow(fx.die, fx.die.face, 0.24 + pulse * (crit ? 1.1 : 0.8));
    ring.visible = true;
    ring.position.set(fx.die.mesh.position.x, 0.02, fx.die.mesh.position.z);
    ring.scale.setScalar(1 + easeOutCubic(p) * (crit ? 2.4 : 0.9));
    ringMaterial.color.copy(fxColor);
    ringMaterial.opacity = (1 - p) * (crit ? 0.85 : 0.6);
    // 대실패는 판이 짧게 흔들립니다.
    camera.position.copy(cameraHome);
    if (!crit) camera.position.x += Math.sin(p * 38) * 0.07 * (1 - p);
    if (p >= 1) endFx();
  }

  function endFx(): void {
    if (fx) {
      setGlow(fx.die, fx.die.face, 0.24);
      fx = null;
      ring.visible = false;
      inlay.color.copy(markColor);
      inlay.opacity = 0.6;
      camera.position.copy(cameraHome);
    }
    const done = fxDone;
    fxDone = null;
    done?.();
  }

  /* ---------- 떠서 돌기 ---------- */

  const tmpV = new THREE.Vector3();
  const tmpQ = new THREE.Quaternion();
  const tmpQ2 = new THREE.Quaternion();

  function stepHover(die: Die, i: number, dt: number): void {
    const spot = hoverSpot(i, count);
    const position = die.mesh.position;
    // 정해진 자리와 높이로 올라가 머뭅니다(출렁이지 않는 용수철).
    die.velocity.x += ((spot.x - position.x) * 170 - die.velocity.x * 26) * dt;
    die.velocity.y += ((model.restY + HOVER_HEIGHT - position.y) * 170 - die.velocity.y * 26) * dt;
    die.velocity.z += ((spot.z - position.z) * 170 - die.velocity.z * 26) * dt;
    position.addScaledVector(die.velocity, dt);
    // 회전은 서서히 느려지되 멈추지는 않습니다.
    const speed = die.spin.length();
    if (speed > SPIN_IDLE) die.spin.multiplyScalar(Math.max(SPIN_IDLE / speed, Math.exp(-1.6 * dt)));
    if (speed > 1e-4) die.mesh.quaternion.premultiply(tmpQ.setFromAxisAngle(tmpV.copy(die.spin).divideScalar(speed), speed * dt));
    die.pop *= Math.exp(-14 * dt);
    die.mesh.scale.setScalar(1 + die.pop * 0.1);
  }

  /* ---------- 굴러가 멈추기 ---------- */

  /** 그 자세로 바닥에 닿아 있을 때 중심의 높이. 모서리로 서면 높고, 면으로 놓이면 낮습니다. */
  function groundHeight(q: THREE.Quaternion): number {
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

  /**
   * 굴림의 길을 짭니다. 떠 있던 자리(from)에서 벽의 한 점(wall)으로 갔다가 멈출 자리(end)로 갑니다.
   * 주사위가 둘이면 판을 좌우로 나눠 각자 자기 쪽에서만 움직이게 해서 서로 지나치지 않습니다.
   */
  function planRoll(die: Die, i: number, face: number, now: number): RollPlan {
    const side = count === 1 ? (Math.random() < 0.5 ? -1 : 1) : i === 0 ? -1 : 1;
    const from = die.mesh.position.clone();
    const home = count === 1 ? [-2.2, 2.2] : side < 0 ? [-WALL_X + 0.1, -1.15] : [1.15, WALL_X - 0.1];
    const inHome = () => between(home[0] as number, home[1] as number);
    // 어느 벽에 맞을지: 옆 벽이 절반, 먼 벽과 가까운 벽이 나머지
    const pick = Math.random();
    const wall =
      pick < 0.5
        ? new THREE.Vector3(side * WALL_X, 0, between(-1, 1))
        : new THREE.Vector3(inHome(), 0, pick < 0.75 ? -WALL_Z : WALL_Z);
    // 멈출 자리는 벽에서 어느 정도 떨어진 곳으로 고릅니다. 벽에 맞고 굴러 나오는 것이 보여야 합니다.
    const end = new THREE.Vector3();
    for (let tries = 0; tries < 12; tries++) {
      end.set(inHome(), 0, between(-1.05, 1.15));
      if (end.distanceTo(wall) > 1.3) break;
    }
    const flat = (v: THREE.Vector3) => new THREE.Vector3(v.x, 0, v.z);
    const start = flat(from);
    const inward = wall.clone().sub(start);
    if (inward.lengthSq() < 0.04) inward.set(side, 0, 0);
    const outward = end.clone().sub(wall);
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
      target: (model.faceTargets[face - 1] as THREE.Quaternion).clone(),
      face,
      toss: die.mode === 'hover' ? 0.6 : 1.1,
      contacts: 0,
      settled: false,
    };
  }

  /** 돌던 자리 바로 아래로 내려놓는 짧은 길 */
  function planPutDown(die: Die, now: number): RollPlan {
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
      target: (model.faceTargets[die.face - 1] as THREE.Quaternion).clone(),
      face: die.face,
      toss: 0.15,
      contacts: 3, // 내려놓을 때는 닿는 소리를 내지 않습니다.
      settled: true,
    };
  }

  /** 굴림의 u(0~1) 지점에서 주사위의 자리와 자세를 정합니다. */
  function poseAt(die: Die, plan: RollPlan, u: number): void {
    const position = die.mesh.position;
    let p: number;
    let arc: number;
    if (u < T_LAND) {
      p = u / T_LAND;
      position.lerpVectors(tmpV.set(plan.from.x, 0, plan.from.z), plan.land, p);
      arc = Math.sin(p * Math.PI) * plan.toss;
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
      q.setFromAxisAngle(plan.axisIn, -position.distanceTo(plan.wall) * SPIN_PER_UNIT)
        .multiply(tmpQ.setFromAxisAngle(plan.axisOut, -plan.outLength * SPIN_PER_UNIT))
        .multiply(plan.target);
    } else {
      q.setFromAxisAngle(plan.axisOut, -position.distanceTo(plan.end) * SPIN_PER_UNIT).multiply(plan.target);
    }
    // 떠서 돌던 자세에서 튀지 않게, 떨어지는 동안 이어 붙입니다.
    if (u < T_LAND) q.copy(tmpQ2.copy(plan.fromQuat).slerp(q, easeOutCubic(u / T_LAND)));

    const ground = groundHeight(q);
    // 처음에는 떠 있던 높이에서 내려오고, 그 뒤로는 바닥에 닿은 채 조금씩 튑니다.
    position.y = u < T_LAND ? THREE.MathUtils.lerp(plan.from.y, ground, (u / T_LAND) ** 2) + arc : ground + arc;
  }

  function stepRoll(die: Die, i: number, now: number): void {
    const plan = die.plan as RollPlan;
    const u = Math.min(1, (now - plan.startedAt) / ROLL_MS);
    poseAt(die, plan, u);
    const contacts = u >= T_HOP ? 3 : u >= T_WALL ? 2 : u >= T_LAND ? 1 : 0;
    if (contacts > plan.contacts) {
      plan.contacts = contacts;
      // 주사위가 둘이면 둘째는 조금 작게 냅니다.
      callbacks.onBounce?.(([1, 0.7, 0.35][contacts - 1] ?? 0.3) * (i === 0 ? 1 : 0.7));
    }
    if (u >= SETTLE_MARK && !plan.settled) {
      plan.settled = true;
      if (rolling && i === rolling.roll.chosen) announce();
    }
    if (u >= 1) placeAtRest(die, plan.end, plan.face);
  }

  /* ---------- 굴림 한 번의 흐름 ---------- */

  let rolling: { roll: TableRoll; announced: boolean; resolve(): void } | null = null;

  /** 눈이 읽히는 순간: 쓰이지 않는 주사위를 흐리게 하고 바깥에 알립니다. */
  function announce(): void {
    if (!rolling || rolling.announced) return;
    rolling.announced = true;
    active().forEach((die, i) => setDim(die, i !== rolling?.roll.chosen));
    callbacks.onSettle?.();
  }

  function finishRolling(): void {
    if (!rolling) return;
    const { roll, resolve } = rolling;
    announce();
    rolling = null;
    markResult(roll);
    const chosen = dice[roll.chosen];
    if (chosen && chosen.mesh.visible && (chosen.face === 12 || chosen.face === 1)) {
      // 1과 12는 연출이 끝난 뒤에 끝난 것으로 칩니다.
      fx = { kind: chosen.face === 12 ? 'crit' : 'fumble', die: chosen, startedAt: performance.now() };
      fxDone = resolve;
      return;
    }
    resolve();
  }

  /* ---------- 그리기 ---------- */

  let frame: number | null = null;
  let last = 0;
  let disposed = false;

  const busy = () => fx !== null || active().some((die) => die.mode !== 'rest');

  function tick(now: number): void {
    frame = null;
    if (disposed) return;
    const dt = Math.min(0.033, Math.max(0.001, (now - last) / 1000));
    last = now;
    active().forEach((die, i) => {
      if (die.mode === 'hover') stepHover(die, i, dt);
      else if (die.mode === 'roll') stepRoll(die, i, now);
    });
    if (rolling && active().every((die) => die.mode === 'rest')) finishRolling();
    stepFx(now);
    renderer.render(scene, camera);
    if (busy()) run();
  }

  function run(): void {
    if (frame !== null || disposed) return;
    if (!busy()) {
      renderer.render(scene, camera);
      return;
    }
    frame = requestAnimationFrame(tick);
  }

  /** 지금 상태를 한 번 그립니다. 움직이는 중이면 다음 프레임이 알아서 그립니다. */
  function draw(): void {
    if (disposed) return;
    if (busy()) {
      last = performance.now();
      run();
    } else {
      renderer.render(scene, camera);
    }
  }

  /* ---------- 카메라: 판 전체와 떠 있는 주사위가 화면에 들어오게 맞춥니다 ---------- */

  const outerX = FELT_X + RAIL_WIDTH;
  const outerZ = FELT_Z + RAIL_WIDTH;
  const framed = [
    new THREE.Vector3(-outerX, RAIL_TOP, -outerZ),
    new THREE.Vector3(outerX, RAIL_TOP, -outerZ),
    new THREE.Vector3(-outerX, 0, outerZ),
    new THREE.Vector3(outerX, 0, outerZ),
    // 떠서 솟은 주사위의 윗부분
    new THREE.Vector3(-2.3, model.restY + HOVER_HEIGHT + 1.5, 0.1),
    new THREE.Vector3(2.3, model.restY + HOVER_HEIGHT + 1.5, 0.1),
  ];

  function fitCamera(width: number, height: number): void {
    camera.aspect = Math.max(1, width) / Math.max(1, height);
    camera.updateProjectionMatrix();
    const direction = new THREE.Vector3(0, Math.sin(CAMERA_ELEVATION), Math.cos(CAMERA_ELEVATION));
    const halfV = Math.tan(THREE.MathUtils.degToRad(CAMERA_FOV) / 2);
    let distance = 22;
    cameraTarget.set(0, 0.2, 0);
    // 거리와 위아래 자리를 번갈아 고쳐 가며 맞춥니다. 몇 번이면 충분히 가까워집니다.
    for (let i = 0; i < 8; i++) {
      camera.position.copy(cameraTarget).addScaledVector(direction, distance);
      camera.lookAt(cameraTarget);
      camera.updateMatrixWorld();
      let minX = Infinity;
      let maxX = -Infinity;
      let minY = Infinity;
      let maxY = -Infinity;
      for (const point of framed) {
        tmpV.copy(point).project(camera);
        minX = Math.min(minX, tmpV.x);
        maxX = Math.max(maxX, tmpV.x);
        minY = Math.min(minY, tmpV.y);
        maxY = Math.max(maxY, tmpV.y);
      }
      cameraTarget.z -= (((minY + maxY) / 2) * distance * halfV) / Math.sin(CAMERA_ELEVATION);
      distance *= Math.max((maxX - minX) / 2, (maxY - minY) / 2) / 0.97;
    }
    camera.position.copy(cameraTarget).addScaledVector(direction, distance);
    camera.lookAt(cameraTarget);
    cameraHome.copy(camera.position);
  }

  function resize(): void {
    if (disposed) return;
    const width = container.clientWidth || 480;
    const height = container.clientHeight || 300;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(width, height, false);
    fitCamera(width, height);
    draw();
  }

  resize();

  return {
    setDice(next) {
      if (next === count) return;
      if (next === 2 && dice.length < 2) dice.push(makeDie());
      count = next;
      dice.forEach((die, i) => {
        die.mesh.visible = i < count;
        if (i < count) placeAtRest(die, restSpot(i, count), die.face);
      });
      draw();
    },

    setMark(next) {
      mark = next;
      markColor.setHex(MARK_COLORS[mark]);
      if (!fx) inlay.color.copy(markColor);
      draw();
    },

    kick() {
      if (rolling) return;
      endFx();
      for (const die of active()) {
        if (die.mode === 'rest') {
          die.mode = 'hover';
          die.velocity.set(0, 0, 0);
          setDim(die, false);
          setGlow(die, die.face, 0);
        }
        die.pop = 1;
        die.spin
          .set(Math.random() - 0.5, (Math.random() - 0.5) * 0.6, Math.random() - 0.5)
          .normalize()
          .multiplyScalar(between(17, 22));
      }
      draw();
    },

    settle(roll, options = {}) {
      const reduced =
        options.reducedMotion ?? Boolean(window.matchMedia?.('(prefers-reduced-motion: reduce)').matches);
      if (disposed || reduced) {
        this.show(roll);
        callbacks.onSettle?.();
        return Promise.resolve();
      }
      endFx();
      const now = performance.now();
      return new Promise<void>((resolve) => {
        rolling = { roll, announced: false, resolve };
        active().forEach((die, i) => {
          die.plan = planRoll(die, i, roll.faces[i] ?? die.face, now);
          die.mode = 'roll';
          die.mesh.scale.setScalar(1);
          setGlow(die, die.face, 0);
        });
        draw();
      });
    },

    skip() {
      if (!rolling) return false;
      const chosen = rolling.roll.faces[rolling.roll.chosen];
      if (chosen === 1 || chosen === 12) return false;
      const rollers = active().filter((die) => die.mode === 'roll' && die.plan);
      if (rollers.some((die) => (performance.now() - (die.plan as RollPlan).startedAt) / ROLL_MS < SKIP_FROM)) return false;
      for (const die of rollers) placeAtRest(die, (die.plan as RollPlan).end, (die.plan as RollPlan).face);
      finishRolling();
      draw();
      return true;
    },

    show(roll) {
      endFx();
      rolling?.resolve();
      rolling = null;
      active().forEach((die, i) => {
        const spot = die.mode === 'rest' ? die.mesh.position : restSpot(i, count);
        placeAtRest(die, spot.clone(), roll.faces[i] ?? die.face);
      });
      markResult(roll);
      draw();
    },

    clear() {
      endFx();
      for (const die of dice) {
        setDim(die, false);
        setGlow(die, die.face, 0);
      }
      draw();
    },

    putDown() {
      const now = performance.now();
      for (const die of active()) {
        if (die.mode !== 'hover') continue;
        die.plan = planPutDown(die, now);
        die.mode = 'roll';
        die.mesh.scale.setScalar(1);
      }
      draw();
    },

    resize,

    dispose() {
      if (disposed) return;
      disposed = true;
      if (frame !== null) cancelAnimationFrame(frame);
      rolling?.resolve();
      rolling = null;
      endFx();
      for (const thing of owned) thing.dispose();
      renderer.dispose();
      renderer.domElement.remove();
    },
  };
}

/* ---------- 판 만들기 ---------- */

function addLights(scene: THREE.Scene): void {
  const { ambient, hemi, key, rim, accent } = THEME.lights;
  const keyLight = new THREE.DirectionalLight(key[0], key[1]);
  keyLight.position.set(...key[2]);
  keyLight.castShadow = true;
  keyLight.shadow.mapSize.set(1024, 1024);
  keyLight.shadow.camera.near = 1;
  keyLight.shadow.camera.far = 24;
  // 그림자가 판 전체를 덮게 합니다.
  keyLight.shadow.camera.left = -5.2;
  keyLight.shadow.camera.right = 5.2;
  keyLight.shadow.camera.top = 4.2;
  keyLight.shadow.camera.bottom = -4.2;
  keyLight.shadow.bias = -0.0005;
  keyLight.shadow.radius = 4;
  const rimLight = new THREE.DirectionalLight(rim[0], rim[1]);
  rimLight.position.set(...rim[2]);
  // 판 가운데를 은은하게 밝히는 빛. 천이 파랗게 물들지 않게 약하게 둡니다.
  const accentLight = new THREE.PointLight(accent[0], accent[1] * 0.5, 12, 1.6);
  accentLight.position.set(0, 1.4, 0);
  scene.add(
    new THREE.AmbientLight(ambient[0], ambient[1]),
    new THREE.HemisphereLight(hemi[0], hemi[1], hemi[2]),
    keyLight,
    rimLight,
    accentLight,
  );
}

/** 모서리가 둥근 네모를 그립니다. 반 너비 hx, 반 깊이 hz, 모서리 반지름 r. */
function roundedRect<T extends THREE.Path>(path: T, hx: number, hz: number, r: number): T {
  path.moveTo(-hx + r, -hz);
  path.lineTo(hx - r, -hz);
  path.absarc(hx - r, -hz + r, r, -Math.PI / 2, 0, false);
  path.lineTo(hx, hz - r);
  path.absarc(hx - r, hz - r, r, 0, Math.PI / 2, false);
  path.lineTo(-hx + r, hz);
  path.absarc(-hx + r, hz - r, r, Math.PI / 2, Math.PI, false);
  path.lineTo(-hx, -hz + r);
  path.absarc(-hx + r, -hz + r, r, Math.PI, Math.PI * 1.5, false);
  return path;
}

/** 안쪽이 뚫린 둥근 네모 띠 */
function frameShape(outerX: number, outerZ: number, outerR: number, innerX: number, innerZ: number, innerR: number): THREE.Shape {
  const shape = roundedRect(new THREE.Shape(), outerX, outerZ, outerR);
  shape.holes.push(roundedRect(new THREE.Path(), innerX, innerZ, innerR));
  return shape;
}

/**
 * 천, 둘레의 벽(쿠션), 벽 위의 선과 점을 장면에 올립니다.
 * 벽 위의 선(inlay)은 운과 액운, 1과 12의 연출에서 색이 바뀌므로 그 재질을 돌려줍니다.
 */
function addTable(
  scene: THREE.Scene,
  own: <T extends { dispose(): void }>(thing: T) => T,
  maxAnisotropy: number,
): THREE.MeshBasicMaterial {
  const flat = (mesh: THREE.Mesh, y: number) => {
    mesh.rotation.x = -Math.PI / 2;
    mesh.position.y = y;
    scene.add(mesh);
    return mesh;
  };

  // 천: 가운데가 조금 밝고 가장자리가 어두운 남보랏빛. 벽이 가장자리를 덮습니다.
  const feltTexture = own(feltCanvasTexture());
  feltTexture.anisotropy = Math.min(4, maxAnisotropy);
  const felt = flat(
    new THREE.Mesh(
      own(new THREE.PlaneGeometry((FELT_X + 0.1) * 2, (FELT_Z + 0.1) * 2)),
      own(new THREE.MeshStandardMaterial({ map: feltTexture, roughness: 0.96, metalness: 0 })),
    ),
    0,
  );
  felt.receiveShadow = true;

  // 벽: 어두운 금속 틀. 위쪽 모서리를 살짝 깎아 빛이 걸리게 합니다.
  const outerX = FELT_X + RAIL_WIDTH;
  const outerZ = FELT_Z + RAIL_WIDTH;
  const bevel = 0.04;
  const rail = flat(
    new THREE.Mesh(
      own(
        new THREE.ExtrudeGeometry(frameShape(outerX - bevel, outerZ - bevel, 0.5, FELT_X + bevel, FELT_Z + bevel, 0.26), {
          depth: RAIL_TOP - bevel,
          bevelEnabled: true,
          bevelThickness: bevel,
          bevelSize: bevel,
          bevelSegments: 2,
          curveSegments: 10,
        }),
      ),
      own(new THREE.MeshStandardMaterial({ color: 0x1a1922, roughness: 0.42, metalness: 0.55, envMapIntensity: 0.9 })),
    ),
    0,
  );
  rail.receiveShadow = true;
  rail.castShadow = true;

  // 벽 위의 가는 선
  const inlay = own(new THREE.MeshBasicMaterial({ color: MARK_COLORS.none, transparent: true, opacity: 0.6 }));
  const lineAt = RAIL_WIDTH * 0.3;
  flat(
    new THREE.Mesh(
      own(new THREE.ShapeGeometry(frameShape(FELT_X + lineAt + 0.028, FELT_Z + lineAt + 0.028, 0.36, FELT_X + lineAt, FELT_Z + lineAt, 0.34), 10)),
      inlay,
    ),
    RAIL_TOP + 0.004,
  );

  // 벽 위의 점들(당구대의 조준점)
  const dot = own(new THREE.CircleGeometry(0.038, 14));
  const dotMaterial = own(new THREE.MeshBasicMaterial({ color: 0xcfc8ee, transparent: true, opacity: 0.55 }));
  const dotAt = RAIL_WIDTH * 0.68;
  const spots: [number, number][] = [];
  for (let k = -3; k <= 3; k++) {
    spots.push([(k * FELT_X) / 4, -(FELT_Z + dotAt)], [(k * FELT_X) / 4, FELT_Z + dotAt]);
  }
  for (let k = -1; k <= 1; k++) {
    spots.push([-(FELT_X + dotAt), (k * FELT_Z) / 2], [FELT_X + dotAt, (k * FELT_Z) / 2]);
  }
  for (const [x, z] of spots) flat(new THREE.Mesh(dot, dotMaterial), RAIL_TOP + 0.005).position.set(x, RAIL_TOP + 0.005, z);

  return inlay;
}

function feltCanvasTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 640;
  const ctx = canvas.getContext('2d') as CanvasRenderingContext2D;
  const glow = ctx.createRadialGradient(512, 300, 40, 512, 320, 620);
  glow.addColorStop(0, '#2e2259');
  glow.addColorStop(0.6, '#211a42');
  glow.addColorStop(1, '#15102b');
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  // 천의 결: 밝고 어두운 짧은 올을 흩뿌립니다. 씨앗을 정해 두어 늘 같은 무늬가 나옵니다.
  let seed = 4211;
  const random = () => {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    return seed / 4294967296;
  };
  for (let i = 0; i < 9000; i++) {
    ctx.fillStyle = random() > 0.5 ? 'rgba(190, 175, 255, 0.045)' : 'rgba(0, 0, 0, 0.09)';
    ctx.fillRect(random() * canvas.width, random() * canvas.height, 1 + random() * 2, 1);
  }
  // 가운데에 희미한 오각형 표시
  ctx.strokeStyle = 'rgba(205, 195, 255, 0.07)';
  ctx.lineWidth = 3;
  ctx.beginPath();
  for (let i = 0; i < 5; i++) {
    const angle = -Math.PI / 2 + (i * Math.PI * 2) / 5;
    const x = 512 + Math.cos(angle) * 150;
    const y = 320 + Math.sin(angle) * 150;
    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.closePath();
  ctx.stroke();
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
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
