import * as THREE from 'three';
import {
  DIE_RADIUS,
  THEME_CONFIGS,
  buildBeveledDodecahedronData,
  createFaceTextures,
  createProceduralEnvMap,
} from './die-model.js';
import type { DieTheme } from './die-model.js';
import { prefersReducedMotion } from '../ui/motion';
import { HALO_OPACITY, SIDE_TINT, fxOf, haloStrength, litOf } from './emphasis';
import type { TableFx } from './emphasis';
import {
  FELT_X,
  FELT_Z,
  ROLL_MS,
  dieSize,
  hoverSpot as hoverAt,
  normalizeLineup,
  planPath,
  restSpot as restAt,
  rollDuration,
} from './roll-path';
import { DEFAULT_SKIN, SKINS, skinFiles } from './skins';
import { RAIL_TOP, RAIL_WIDTH, addLights, addTable, setLights } from './table-mesh';
import type { DieLook, SkinFile, TraySkin } from './skins';
import type { DieSide } from '../contract/stage-dto';
import type { ThemeId } from '../core/theme';
import type { TableCallbacks, TableMark, TableRoll, TableStage, TableView } from './table-contract';
import { easeOutCubic } from './ease';
import {
  HOVER_HEIGHT,
  SETTLE_MARK,
  SKIP_FROM,
  SPIN_IDLE,
  contactsAt,
  dieShape,
  planPutDown,
  planRoll,
  poseAt,
  progress,
  restPose,
  stepBeckon,
  stepHover,
} from './die-pose';
import type { DieMotion, RollPlan } from './die-pose';
import { CRIT_GLOW, RESULT_GLOW, createDieBodies } from './die-body';
import type { DieBody } from './die-body';

/**
 * 주사위 판입니다. 당구대처럼 넓은 판 하나에 주사위가 하나에서 넷까지 올라갑니다.
 * 맞굴림이면 상대의 주사위는 판의 왼쪽, 내 주사위는 오른쪽에 놓이고, 각자 제 칸(roll-path.ts) 안에서만 굴러갑니다.
 *
 * 누르면 주사위가 떠서 돌고(kick), 눈이 정해지면 판에 떨어져 벽에 한 번 맞고 굴러가 멈춥니다(settle).
 * 주사위들은 같은 판에 함께 떨어지고, 상대의 주사위가 조금 먼저 멈춥니다. 물리 계산을 하지는 않습니다. 멈출 자리와 눈이 먼저 정해져 있고,
 * 거기에 이르는 길과 회전을 거꾸로 짜 맞춥니다. 그래서 받은 눈으로 정확히 멈춥니다.
 *
 * 테마(setTheme)는 판의 재질, 조명, 주사위 숫자색을 바꿉니다(skins.ts). 판의 모양과 굴림의 길은 모든 테마가 같습니다.
 *
 * 어느 주사위가 누구의 것인지는 자리(왼쪽 상대, 오른쪽 나)와 함께 편의 색으로 알립니다. 주사위마다 바닥에 편의 색 빛 고리가 깔리고
 * (나는 보라, 상대는 은빛), 깎인 모서리도 그 색을 조금 띱니다. 숫자색은 테마를 따르므로 건드리지 않습니다.
 */

/* ---------- 굴림의 높이와 시간 (월드 단위. 주사위의 지름이 1.9쯤입니다). 판의 크기는 table-mesh.ts와 roll-path.ts에 있습니다. ---------- */

/** 높이 던질 때 떠 있던 높이보다 더 솟는 가장 큰 높이. 캔버스 위의 빈 곳이 모자라면 그 안에 들도록 낮춥니다. */
const THROW_MAX = 4.6;
/** 판을 내려다보는 각도. 전체 화면은 각도를 낮춰 판이 가로로 넓게 누워 보이게 합니다. */
const VIEW_ELEVATION: Record<TableView, number> = {
  margin: THREE.MathUtils.degToRad(64),
  full: THREE.MathUtils.degToRad(46),
};
const CAMERA_FOV = 22;

/** 테두리 선의 색. 평소 색(none)과 꺼 둔 색(off)은 테마를 따르고, 운과 액운의 색은 모든 테마가 같습니다. */
const MARK_COLORS: Record<TableMark, number> = {
  none: DEFAULT_SKIN.inlay,
  bet: 0xf0c975,
  curse: 0xe05268,
  off: DEFAULT_SKIN.inlayOff,
};
const CRIT_COLOR = 0xf0c975;
const FUMBLE_COLOR = 0xe05268;
const FX_MS = { crit: 850, fumble: 560 };
/** 2~11의 성공과 실패에 주는 짧은 반응. 1과 12의 연출보다 작아야 합니다. */
const REACT_MS = 400;
const GOOD_COLOR = 0xd4c8ff;
const between = (min: number, max: number) => min + Math.random() * (max - min);

/** 판 위의 주사위 하나. 겉면(die-body.ts)과 움직임(die-pose.ts)을 함께 들고 있습니다. */
type Die = DieBody & DieMotion;

export function createTableStage(container: HTMLElement, callbacks: TableCallbacks = {}): TableStage {
  /** 지금 판의 겉모습과 주사위 재질. setTheme이 바꿉니다. */
  let skin: TraySkin = DEFAULT_SKIN;
  let look: DieTheme = THEME_CONFIGS[skin.die];
  /** 판마다의 테두리 선 색(평소 색과 꺼 둔 색이 테마를 따릅니다) */
  const markColors: Record<TableMark, number> = { ...MARK_COLORS };

  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' });
  renderer.setClearColor(0x000000, 0);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = look.exposure;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.domElement.style.cssText = 'display:block;width:100%;height:100%';
  container.appendChild(renderer.domElement);

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(CAMERA_FOV, 1, 0.5, 80);
  const cameraHome = new THREE.Vector3();
  const cameraTarget = new THREE.Vector3();
  let elevation = VIEW_ELEVATION.margin;
  /** 지금 보는 자리와 판 위로 비워 둔 높이(판 높이에 대한 비율) */
  let view: TableView = 'margin';
  let headroom = 0;
  /** 높이 던질 때 더 솟는 높이. 전체 화면에서 캔버스 위의 빈 곳에 맞춰 fitCamera가 정합니다. 0이면 낮게 떨어뜨립니다. */
  let throwHeight = 0;
  /** 반사에 쓰는 환경. 테마가 바뀌면 새로 굽고 예전 것을 풀어 줍니다. */
  let envLook: DieLook = skin.env;
  let envMap = createProceduralEnvMap(renderer, envLook);
  scene.environment = envMap.texture;
  /** 지울 때 한꺼번에 풀어 줄 것들. 테마마다 바뀌는 그림(환경, 주사위 면, 바닥, 테두리)은 따로 들고 있다가 바꿀 때 풉니다. */
  const owned: { dispose(): void }[] = [];
  const own = <T extends { dispose(): void }>(thing: T): T => {
    owned.push(thing);
    return thing;
  };

  const anisotropy = Math.min(4, renderer.capabilities.getMaxAnisotropy());
  const lights = addLights(scene, look.lights);
  const table = addTable(scene, own, anisotropy);
  const { inlay } = table;
  const felt = table.felt;

  /* ---------- 주사위 ---------- */

  const model = buildBeveledDodecahedronData(DIE_RADIUS);
  own(model.geometry);
  /** 자세와 바닥 높이를 구하는 데 쓰는 모양의 값(꼭짓점, 눈마다의 자세, 굴리기 전의 자세) */
  const shape = dieShape(model);
  const bodies = createDieBodies({ scene, own, model, anisotropy, look, faceLook: skin.die, resultColor: skin.glow });

  function makeDie(): Die {
    return Object.assign(bodies.make(), {
      face: 12,
      posed: false,
      beckonAt: null,
      mode: 'rest' as const,
      velocity: new THREE.Vector3(),
      spin: new THREE.Vector3(),
      pop: 0,
      plan: null,
    });
  }

  const dice: Die[] = [makeDie()];
  /** 판 위의 주사위와 그 주인. 왼쪽부터가 아니라 faces의 순서입니다(상대의 주사위가 앞). */
  let lineup: DieSide[] = ['me'];
  /** 굴러가는 중에 받은 배치. 그 굴림이 끝나면 바꿉니다. */
  let queuedLineup: DieSide[] | null = null;
  const active = () => dice.slice(0, lineup.length);

  /** 놓여 있을 때의 자리와 떠서 도는 자리. 각자 제 칸의 가운데입니다. */
  const restSpot = (i: number) => new THREE.Vector3(restAt(i, lineup).x, 0, restAt(i, lineup).z);
  const hoverSpot = (i: number) => new THREE.Vector3(hoverAt(i, lineup).x, 0, hoverAt(i, lineup).z);

  /** 그 자리에 내려놓습니다. face가 null이면 어느 눈도 위로 오지 않는 자세로 놓습니다. */
  function placeAtRest(die: Die, spot: THREE.Vector3, face: number | null): void {
    restPose(die, spot, face, shape);
    // 구르는 동안 무디게 해 둔 표면을 원래의 광택으로 돌려놓습니다.
    bodies.setDim(die, die.dimmed);
  }

  placeAtRest(dice[0] as Die, restSpot(0), null);
  (dice[0] as Die).mesh.visible = true;

  /* ---------- 결과 표시 ---------- */

  /** 지금 결과를 보여 주고 있는 굴림. 테마가 바뀌면 이 굴림으로 결과 면을 다시 칠합니다. */
  let shown: TableRoll | null = null;

  /**
   * 판정에 쓰인 주사위(내 쪽과 상대 쪽)만 밝게 두고 그 결과 면을 채웁니다. 쓰이지 않은 여분의 주사위만 흐려집니다.
   * 멈춘 결과가 한눈에 읽히게 합니다.
   */
  function markResult(roll: TableRoll): void {
    shown = roll;
    const lit = litOf(roll, lineup.length);
    const kind = fxOf(roll);
    active().forEach((die, i) => {
      bodies.setDim(die, !lit[i]);
      if (i === roll.chosen) bodies.glow(die, die.face, kind ? CRIT_GLOW : RESULT_GLOW, kind);
      else bodies.glow(die, die.face, lit[i] ? RESULT_GLOW : 0);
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
  const markColor = new THREE.Color(markColors.none);
  const fxColor = new THREE.Color();

  function stepFx(now: number): void {
    if (!fx) return;
    const p = Math.min(1, (now - fx.startedAt) / FX_MS[fx.kind]);
    const pulse = Math.sin(p * Math.PI);
    const crit = fx.kind === 'crit';
    fxColor.setHex(crit ? CRIT_COLOR : FUMBLE_COLOR);
    inlay.color.copy(markColor).lerp(fxColor, pulse);
    inlay.opacity = 0.6 + pulse * 0.4;
    bodies.glow(fx.die, fx.die.face, CRIT_GLOW + pulse * (crit ? 0.9 : 0.6), fx.kind);
    ring.visible = true;
    ring.position.set(fx.die.mesh.position.x, 0.02, fx.die.mesh.position.z);
    ring.scale.setScalar((1 + easeOutCubic(p) * (crit ? 2.4 : 0.9)) * fx.die.size);
    ringMaterial.color.copy(fxColor);
    ringMaterial.opacity = (1 - p) * (crit ? 0.85 : 0.6);
    // 대실패는 판이 짧게 흔들립니다.
    camera.position.copy(cameraHome);
    if (!crit) camera.position.x += Math.sin(p * 38) * 0.07 * (1 - p);
    if (p >= 1) endFx();
  }

  function endFx(): void {
    if (fx) {
      bodies.glow(fx.die, fx.die.face, CRIT_GLOW, fx.kind);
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

  /* ---------- 2~11의 성공과 실패: 성공은 테두리 선이 잠깐 밝아지고, 실패는 천이 잠깐 어두워집니다 ---------- */

  let react: { tone: 'good' | 'bad'; startedAt: number } | null = null;
  const goodColor = new THREE.Color(GOOD_COLOR);

  function stepReact(now: number): void {
    if (!react) return;
    const p = Math.min(1, (now - react.startedAt) / REACT_MS);
    const pulse = Math.sin(p * Math.PI);
    if (react.tone === 'bad') felt.color.setScalar(1 - pulse * 0.45);
    else if (!fx) {
      inlay.color.copy(markColor).lerp(goodColor, pulse);
      inlay.opacity = 0.6 + pulse * 0.4;
    }
    if (p >= 1) endReact();
  }

  function endReact(): void {
    if (!react) return;
    react = null;
    felt.color.setScalar(1);
    if (!fx) {
      inlay.color.copy(markColor);
      inlay.opacity = 0.6;
    }
  }

  /* ---------- 굴러가 멈추기 ---------- */

  function stepRoll(die: Die, i: number, now: number): void {
    const plan = die.plan as RollPlan;
    const u = progress(plan, now);
    poseAt(die, plan, u, shape);
    const contacts = contactsAt(u);
    if (contacts > plan.contacts) {
      plan.contacts = contacts;
      // 주사위가 여럿이면 첫째 말고는 조금 작게 냅니다.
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

  /** 눈이 읽히는 순간: 쓰이지 않는 여분의 주사위를 흐리게 하고 바깥에 알립니다. */
  function announce(): void {
    if (!rolling || rolling.announced) return;
    rolling.announced = true;
    const lit = litOf(rolling.roll, lineup.length);
    // 아직 굴러가는 주사위는 멈춘 뒤에 흐려집니다(markResult). 구르는 동안의 무딘 표면을 지우지 않습니다.
    active().forEach((die, i) => {
      if (die.mode === 'rest') bodies.setDim(die, !lit[i]);
      else die.dimmed = !lit[i];
    });
    // 대성공과 대실패는 따로 큰 연출이 있으므로 여기서는 나머지 등급에만 짧게 반응합니다.
    if (rolling.roll.tone && !fxOf(rolling.roll)) react = { tone: rolling.roll.tone, startedAt: performance.now() };
    callbacks.onSettle?.();
  }

  function finishRolling(): void {
    if (!rolling) return;
    const { roll, resolve } = rolling;
    announce();
    rolling = null;
    markResult(roll);
    const chosen = dice[roll.chosen];
    const kind = fxOf(roll);
    if (chosen && chosen.mesh.visible && kind) {
      // 대성공과 대실패는 연출이 끝난 뒤에 끝난 것으로 칩니다.
      fx = { kind, die: chosen, startedAt: performance.now() };
      fxDone = () => {
        resolve();
        applyQueuedLineup();
      };
      return;
    }
    resolve();
    applyQueuedLineup();
  }

  /* ---------- 그리기 ---------- */

  let frame: number | null = null;
  let last = 0;
  let disposed = false;

  const busy = () => fx !== null || react !== null || active().some((die) => die.mode !== 'rest' || die.beckonAt !== null);

  /** 빛 고리를 맞추고 한 장 그립니다. */
  function paint(): void {
    for (const die of dice) bodies.syncHalo(die);
    renderer.render(scene, camera);
  }

  function tick(now: number): void {
    frame = null;
    if (disposed) return;
    const dt = Math.min(0.033, Math.max(0.001, (now - last) / 1000));
    last = now;
    active().forEach((die, i) => {
      if (die.mode === 'hover') stepHover(die, hoverSpot(i), model.restY, dt);
      else if (die.mode === 'roll') stepRoll(die, i, now);
      else stepBeckon(die, shape, now);
    });
    if (rolling && active().every((die) => die.mode === 'rest')) finishRolling();
    stepFx(now);
    stepReact(now);
    paint();
    if (busy()) run();
  }

  function run(): void {
    if (frame !== null || disposed) return;
    if (!busy()) {
      paint();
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
      paint();
    }
  }

  /* ---------- 카메라: 판 전체와 떠 있는 주사위가 화면에 들어오게 맞춥니다 ---------- */

  const tmpV = new THREE.Vector3();
  const outerX = FELT_X + RAIL_WIDTH;
  const outerZ = FELT_Z + RAIL_WIDTH;
  const framed = [
    new THREE.Vector3(-outerX, RAIL_TOP, -outerZ),
    new THREE.Vector3(outerX, RAIL_TOP, -outerZ),
    new THREE.Vector3(-outerX, 0, outerZ),
    new THREE.Vector3(outerX, 0, outerZ),
    // 떠서 솟은 주사위의 윗부분
    new THREE.Vector3(-Math.min(2.3, FELT_X - 0.9), model.restY + HOVER_HEIGHT + 1.5, 0.1),
    new THREE.Vector3(Math.min(2.3, FELT_X - 0.9), model.restY + HOVER_HEIGHT + 1.5, 0.1),
  ];

  let viewSize = { width: 480, height: 300 };

  /**
   * 판 전체가 캔버스에 들어오게 카메라를 맞춥니다. headroom이 있으면 캔버스의 아래쪽(판 높이만큼)에 판을 맞추고,
   * 그 위의 빈 곳까지 보이게 그리는 범위를 위로 늘립니다. 그리고 높이 던진 주사위가 그 빈 곳 안에 들도록 던질 높이를 정합니다.
   */
  function fitCamera(width: number, canvasHeight: number): void {
    const height = canvasHeight / (1 + headroom);
    camera.clearViewOffset();
    camera.aspect = Math.max(1, width) / Math.max(1, height);
    camera.updateProjectionMatrix();
    const direction = new THREE.Vector3(0, Math.sin(elevation), Math.cos(elevation));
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
      cameraTarget.z -= (((minY + maxY) / 2) * distance * halfV) / Math.sin(elevation);
      distance *= Math.max((maxX - minX) / 2, (maxY - minY) / 2) / 0.97;
    }
    camera.position.copy(cameraTarget).addScaledVector(direction, distance);
    camera.lookAt(cameraTarget);
    cameraHome.copy(camera.position);
    if (headroom > 0) camera.setViewOffset(width, height, 0, -(canvasHeight - height), width, canvasHeight);
    camera.updateMatrixWorld();
    throwHeight = view === 'full' ? fitThrow() : 0;
  }

  /** 캔버스 위 끝에서 조금 떨어진 데까지만 솟도록 던질 높이를 고릅니다. 솟는 자리는 판의 좌우 칸 위, 조금 먼 쪽으로 어림합니다. */
  function fitThrow(): number {
    const hoverY = model.restY + HOVER_HEIGHT;
    for (let high = THROW_MAX; high > 0.6; high -= 0.1) {
      const apex = (hoverY + model.restY) / 2 + high + DIE_RADIUS;
      if (tmpV.set(Math.min(2.3, FELT_X - 0.9), apex, -0.4).project(camera).y < 0.9) return high;
    }
    return 0.6;
  }

  function resize(): void {
    if (disposed) return;
    const width = container.clientWidth || 480;
    const height = container.clientHeight || 300;
    viewSize = { width, height };
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(width, height, false);
    fitCamera(width, height);
    draw();
  }

  resize();

  /* ---------- 배치: 판 위의 주사위와 그 주인 ---------- */

  const sameLineup = (a: readonly DieSide[], b: readonly DieSide[]) => a.length === b.length && a.every((side, i) => side === b[i]);

  /**
   * 판 위의 주사위를 그 배치로 바꿉니다. 놓여 있던 주사위는 제 칸의 자리로 옮기고, 떠서 돌던 주사위는 돌면서 제 칸 위로 옮겨 갑니다.
   * 주사위가 둘 이하이면 칸이 주인과 관계없이 같으므로 놓인 자리를 그대로 둡니다.
   */
  function applyLineup(next: readonly DieSide[]): void {
    const sides = normalizeLineup(next);
    if (sameLineup(sides, lineup)) return;
    const keep = sides.length === lineup.length && sides.length <= 2;
    const hovering = active().some((die) => die.mode === 'hover');
    while (dice.length < sides.length) dice.push(makeDie());
    lineup = sides;
    sides.forEach((side, i) => bodies.setSide(dice[i] as Die, side));
    if (keep) return;
    const scale = dieSize(sides);
    dice.forEach((die, i) => {
      const shownBefore = die.mesh.visible;
      die.mesh.visible = i < sides.length;
      if (!die.mesh.visible) return;
      die.size = scale;
      if (die.mode === 'hover' && shownBefore) {
        // 떠서 돌던 주사위는 공중에서 제 칸 위로 옮깁니다. 칸 밖에서 떨어지기 시작하면 이웃과 부딪칠 수 있기 때문입니다.
        const spot = hoverSpot(i);
        die.mesh.position.x = spot.x;
        die.mesh.position.z = spot.z;
        return;
      }
      if (hovering) {
        // 다른 주사위가 떠서 도는 중에 새로 올라온 주사위는 제 칸 위에서 바로 돕니다.
        die.mode = 'hover';
        die.plan = null;
        die.beckonAt = null;
        die.mesh.position.copy(hoverSpot(i)).setY(model.restY * scale + HOVER_HEIGHT);
        die.velocity.set(0, 0, 0);
        die.spin.set(Math.random() - 0.5, Math.random() - 0.5, Math.random() - 0.5).normalize().multiplyScalar(SPIN_IDLE);
        bodies.setDim(die, false);
        bodies.glow(die, die.face, 0);
        bodies.dull(die);
        return;
      }
      // 새로 올라온 주사위가 예전 굴림의 눈을 보여 주지 않게, 그대로 있던 주사위만 결과 자세를 지킵니다.
      placeAtRest(die, restSpot(i), die.posed && shownBefore ? die.face : null);
    });
  }

  function applyQueuedLineup(): void {
    const next = queuedLineup;
    queuedLineup = null;
    if (next && !disposed) {
      applyLineup(next);
      draw();
    }
  }

  /** 굴림에 적힌 주인. 없으면 모두 나입니다(예전 굴림). */
  const sidesOf = (roll: TableRoll): DieSide[] => roll.sides ?? roll.faces.map(() => 'me');

  /* ---------- 테마: 판의 재질, 조명, 주사위 숫자색 ---------- */

  /** 마지막으로 고른 테마. 그 테마를 읽지 못했으면 null로 돌려 다음에 다시 고르면 다시 읽습니다. */
  let wantedTheme: ThemeId | null = 'default';
  /**
   * 테마를 고른 순서. 늦게 읽힌 그림이 그 뒤에 고른 테마를 덮지 않게, 지금 보이는 것보다 나중에 고른 테마만 입힙니다.
   * 뒤에 고른 테마를 읽지 못해도 앞서 고른 테마는 마저 읽혀 입혀집니다.
   */
  let themeTicket = 0;
  let shownTicket = 0;

  /** 읽어 둔 그림으로 판의 겉모습을 한꺼번에 바꿉니다. 예전 그림과 환경은 풀어 줍니다. */
  function applySkin(next: TraySkin, images: Map<SkinFile, ImageBitmap>): void {
    skin = next;
    look = THEME_CONFIGS[next.die];
    renderer.toneMappingExposure = look.exposure;
    if (next.env !== envLook) {
      const old = envMap;
      envLook = next.env;
      envMap = createProceduralEnvMap(renderer, envLook);
      scene.environment = envMap.texture;
      old.dispose();
    }
    bodies.setLook(look, next.die);
    dice.forEach((die) => bodies.repaint(die, die.mode === 'rest'));
    setLights(lights, next.lights ?? look.lights);

    markColors.none = next.inlay;
    markColors.off = next.inlayOff;
    markColor.setHex(markColors[mark]);
    if (!fx && !react) inlay.color.copy(markColor);
    bodies.setResultColor(next.glow);

    table.applySkin(next, images);

    images.forEach((image) => image.close());
    // 결과를 보여 주던 중이면 새 테마의 색으로 결과 면을 다시 칠합니다.
    if (shown && !rolling && !fx) markResult(shown);
    draw();
  }

  // 메서드가 서로를 부를 때 this 대신 이 이름을 씁니다. 메서드를 떼어 넘겨도 깨지지 않습니다.
  const stage: TableStage = {
    setLineup(sides) {
      if (disposed) return;
      if (rolling) {
        // 굴러가는 중에는 칸을 바꾸지 않습니다. 그 굴림이 끝난 뒤에 바꿉니다.
        queuedLineup = sameLineup(normalizeLineup(sides), lineup) ? null : normalizeLineup(sides);
        return;
      }
      applyLineup(sides);
      draw();
    },

    setTheme(theme, assetUrl) {
      if (disposed || theme === wantedTheme) return;
      wantedTheme = theme;
      const next = SKINS[theme] ?? DEFAULT_SKIN;
      const ticket = ++themeTicket;
      const files = skinFiles(next);
      const done = (images: Map<SkinFile, ImageBitmap>) => {
        if (disposed || ticket < shownTicket) {
          images.forEach((image) => image.close());
          return;
        }
        shownTicket = ticket;
        applySkin(next, images);
      };
      if (files.length === 0) {
        done(new Map());
        return;
      }
      // 그림을 다 읽을 때까지는 지금 모습을 둡니다. 하나라도 읽지 못하면 바꾸지 않고, 다음에 다시 고르면 다시 읽습니다.
      Promise.all(files.map(async (file) => [file, await loadImage(assetUrl(file))] as const))
        .then((entries) => done(new Map(entries)))
        .catch(() => {
          if (ticket === themeTicket) wantedTheme = null;
        });
    },

    setView(next, room = 0) {
      if (disposed || (next === view && room === headroom)) return;
      view = next;
      headroom = next === 'full' ? Math.max(0, room) : 0;
      elevation = VIEW_ELEVATION[next] ?? VIEW_ELEVATION.margin;
      fitCamera(viewSize.width, viewSize.height);
      draw();
    },

    setMark(next) {
      mark = next;
      markColor.setHex(markColors[mark]);
      if (!fx) inlay.color.copy(markColor);
      draw();
    },

    kick() {
      if (rolling) return;
      endFx();
      endReact();
      shown = null;
      for (const die of active()) {
        if (die.mode === 'rest') {
          die.mode = 'hover';
          die.beckonAt = null;
          die.velocity.set(0, 0, 0);
          bodies.setDim(die, false);
          bodies.glow(die, die.face, 0);
          bodies.dull(die);
        }
        die.pop = 1;
        die.spin
          .set(Math.random() - 0.5, (Math.random() - 0.5) * 0.6, Math.random() - 0.5)
          .normalize()
          .multiplyScalar(between(17, 22));
      }
      draw();
    },

    beckon() {
      if (rolling || fx) return;
      const now = performance.now();
      for (const die of active()) if (die.mode === 'rest') die.beckonAt = now;
      draw();
    },

    settle(roll, options = {}) {
      const reduced = options.reducedMotion ?? prefersReducedMotion();
      if (disposed || reduced) {
        stage.show(roll);
        callbacks.onSettle?.();
        return Promise.resolve();
      }
      endFx();
      endReact();
      const now = performance.now();
      applyLineup(sidesOf(roll));
      queuedLineup = null;
      return new Promise<void>((resolve) => {
        rolling = { roll, announced: false, resolve };
        active().forEach((die, i) => {
          die.plan = planRoll(die, planPath(i, lineup), roll.faces[i] ?? die.face, shape, {
            now,
            duration: rollDuration(i, lineup),
            throwHeight,
          });
          die.mode = 'roll';
          die.mesh.scale.setScalar(die.size);
          bodies.glow(die, die.face, 0);
          bodies.dull(die);
        });
        draw();
      });
    },

    skip() {
      if (!rolling) return false;
      // 대성공과 대실패는 끝까지 봅니다.
      if (fxOf(rolling.roll)) return false;
      const rollers = active().filter((die) => die.mode === 'roll' && die.plan);
      if (rollers.some((die) => progress(die.plan as RollPlan, performance.now()) < SKIP_FROM)) {
        return false;
      }
      for (const die of rollers) placeAtRest(die, (die.plan as RollPlan).end, (die.plan as RollPlan).face);
      finishRolling();
      draw();
      return true;
    },

    show(roll) {
      endFx();
      endReact();
      rolling?.resolve();
      rolling = null;
      queuedLineup = null;
      applyLineup(sidesOf(roll));
      active().forEach((die, i) => {
        const spot = die.mode === 'rest' ? die.mesh.position : restSpot(i);
        placeAtRest(die, spot.clone(), roll.faces[i] ?? die.face);
      });
      markResult(roll);
      draw();
    },

    clear() {
      endFx();
      endReact();
      shown = null;
      for (const die of dice) {
        bodies.setDim(die, false);
        bodies.glow(die, die.face, 0);
        // 결과를 보여 주던 주사위는 어느 눈도 위로 오지 않는 자세로 돌려놓습니다.
        if (die.mode === 'rest' && die.posed) placeAtRest(die, die.mesh.position.clone(), null);
      }
      draw();
    },

    putDown() {
      const now = performance.now();
      for (const die of active()) {
        if (die.mode !== 'hover') continue;
        die.plan = planPutDown(die, shape, now, Math.random);
        die.mode = 'roll';
        die.mesh.scale.setScalar(die.size);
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
      endReact();
      themeTicket += 1;
      for (const thing of owned) thing.dispose();
      envMap.dispose();
      bodies.dispose();
      table.dispose();
      renderer.dispose();
      renderer.domElement.remove();
    },
  };
  return stage;
}

/**
 * 익스텐션 안의 그림 파일을 읽습니다. 익스텐션의 파일이라 바깥으로 나가는 요청은 생기지 않습니다.
 * 바깥 페이지와 출처가 달라서 crossOrigin을 켜 둡니다. 그래야 그림을 그린 캔버스를 판의 재질로 쓸 수 있습니다.
 */
async function loadImage(url: string): Promise<ImageBitmap> {
  const image = new Image();
  image.crossOrigin = 'anonymous';
  image.decoding = 'async';
  image.src = url;
  await image.decode();
  return createImageBitmap(image);
}
