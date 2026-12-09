import * as THREE from 'three';
import {
  DIE_RADIUS,
  THEME_CONFIGS,
  buildBeveledDodecahedronData,
  createFaceTextures,
  createProceduralEnvMap,
} from './die-model.js';
import type { DieTheme } from './die-model.js';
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
import type { DieLook, SkinFile, TraySkin } from './skins';
import type { AnswerId } from '../core/dice-table';
import type { DieSide } from '../contract/stage-dto';
import type { ThemeId } from '../core/theme';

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
  /** 내 쪽에서 판정에 쓰이는 주사위. 나머지는 흐리게 보이고, 12나 1이어도 터뜨리지 않습니다. */
  chosen: number;
  /** 주사위마다의 주인(faces와 같은 길이). 없으면 모두 나입니다. 상대의 주사위는 판의 왼쪽, 내 주사위는 오른쪽에 놓입니다. */
  sides?: DieSide[];
  /** 상대 쪽에서 쓰이는 주사위. 맞굴림에서는 이 주사위도 밝게 둡니다. */
  foeChosen?: number | null;
  /** 판정의 등급. 대성공(yes-and)과 대실패(no-and)의 연출은 눈이 아니라 이 값으로 정합니다. 없으면 예전처럼 내 눈의 12와 1로 정합니다. */
  grade?: AnswerId;
  /** 성공 쪽이면 good, 실패 쪽이면 bad. 눈이 읽히는 순간 판이 짧게 반응합니다(성공은 선이 밝아지고, 실패는 천이 어두워집니다). */
  tone?: 'good' | 'bad';
}

/** 판을 보는 자리. margin은 여백의 판, full은 전체 화면의 넓은 판(내려다보는 각도가 낮음)입니다. */
export type TableView = 'margin' | 'full';

export interface TableStage {
  /** 판 위의 주사위 수. 예전 호출을 위해 남겨 둔 것으로, 모두 내 주사위인 setLineup과 같습니다. */
  setDice(count: 1 | 2): void;
  /** 판 위의 주사위와 그 주인(넷까지). 굴러가는 중에 부르면 그 굴림이 끝난 뒤에 바꿉니다. setDice의 맞굴림판입니다. */
  setLineup(sides: DieSide[]): void;
  /**
   * 판의 재질, 조명, 주사위 숫자색을 테마에 맞춥니다. 그림 파일의 주소는 assetUrl(파일 이름)로 얻습니다.
   * 그림을 읽는 동안에는 지금 모습을 두었다가 다 읽으면 한꺼번에 바꾸고, 읽지 못하면 지금 모습 그대로 둡니다.
   */
  setTheme(theme: ThemeId, assetUrl: (file: string) => string): void;
  /**
   * 판을 보는 자리. 캔버스의 크기는 바깥이 정하고 resize()로 알립니다.
   * headroom은 판 위로 비워 둔 높이(판 높이에 대한 비율)입니다. 캔버스가 그만큼 위로 길면 판은 아래쪽에 그대로 맞추고,
   * 주사위를 그 빈 곳까지 높이 던집니다. 전체 화면에서 씁니다.
   */
  setView(view: TableView, headroom?: number): void;
  setMark(mark: TableMark): void;
  /** 한 번 누름. 놓여 있으면 떠올라 돌고, 도는 중이면 다시 빨라집니다. */
  kick(): void;
  /** 놓여 있는 주사위가 제자리에서 한 번 뜁니다. 이제 굴릴 수 있다는 신호입니다. */
  beckon(): void;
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

/* ---------- 판의 크기 (월드 단위. 주사위의 지름이 1.9쯤입니다). 천의 크기와 주사위가 갈 수 있는 끝은 roll-path.ts에 있습니다. ---------- */

const RAIL_WIDTH = 0.38;
const RAIL_TOP = 0.3;

/** 떠서 도는 높이 */
const HOVER_HEIGHT = 1.25;
/** 누르지 않아도 이 빠르기(rad/s)로는 계속 돕니다. */
const SPIN_IDLE = 7;
/** 굴러간 거리를 회전각으로 바꾸는 값. 미끄러지지 않고 구를 때보다 조금 더 돌게 했습니다. */
const SPIN_PER_UNIT = 1.5 / 0.78;

/** 굴림의 구간(굴림 길이에 대한 비율): 솟았다 떨어짐 → 벽까지 한 번 튐 → 벽에 맞고 한 번 더 튐 → 굴러가 멈춤. 굴림의 길이는 roll-path.ts에 있습니다. */
const T_LAND = 0.3;
const T_WALL = 0.52;
const T_HOP = 0.74;
/**
 * 전체 화면에서는 주사위를 높이 던집니다. 솟았다 떨어지는 구간이 이만큼 길어지고, 나머지 구간(벽, 구르기)은 여백과 같습니다.
 * 그래서 내 주사위는 1.25초가 아니라 1.55초쯤에 멈추고, 상대의 주사위는 그보다 먼저 멈춥니다.
 */
const THROW_EXTRA_MS = 300;
/** 높이 던질 때 떠 있던 높이보다 더 솟는 가장 큰 높이. 캔버스 위의 빈 곳이 모자라면 그 안에 들도록 낮춥니다. */
const THROW_MAX = 4.6;
/** 공중에서 도는 바퀴 수. 정수여야 떨어지는 순간의 자세가 이어집니다. */
const THROW_TURNS = 2;
/** 이 지점부터 눈이 읽힙니다. 결과 글자도 이때 띄웁니다. */
const SETTLE_MARK = 0.9;
/** 이 지점(벽에 맞은 때)부터는 건너뛸 수 있습니다. */
const SKIP_FROM = T_WALL;
/**
 * 굴러가는 동안의 거칠기와 반사. 면이 빛을 정면으로 받는 순간 하얗게 번쩍여 결과처럼 보이지 않게,
 * 구르는 동안에는 표면을 무디게 합니다. 멈추면 원래의 광택으로 돌아옵니다.
 */
const ROLL_ROUGHNESS = 0.82;
const ROLL_SHINE = 0.4;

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
/** 판정에 쓰인 주사위의 결과 면을 채우는 세기. 색은 테마(TraySkin.glow)를 따르고, 대성공과 대실패의 면은 주사위 재질의 색으로 더 밝게 채웁니다. */
const RESULT_GLOW = 0.5;
const CRIT_GLOW = 0.62;
/** 2~11의 성공과 실패에 주는 짧은 반응. 1과 12의 연출보다 작아야 합니다. */
const REACT_MS = 400;
const GOOD_COLOR = 0xd4c8ff;
/** 굴릴 수 있게 됐을 때 제자리에서 한 번 뛰는 길이와 높이 */
const BECKON_MS = 340;
const BECKON_HEIGHT = 0.36;
/** 편의 빛 고리: 바닥에서 띄우는 높이와 지름(크기 1인 주사위의 지름은 1.9쯤입니다) */
const HALO_Y = 0.012;
const HALO_SIZE = 2.7;
/** 깎인 모서리가 편의 색을 띠는 정도(0이면 테마의 색 그대로) */
const BEVEL_TINT = 0.45;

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

interface Die {
  mesh: THREE.Mesh;
  materials: THREE.MeshPhysicalMaterial[];
  bevelColor: THREE.Color;
  /** 이 주사위의 주인. 빛 고리와 모서리의 색이 따릅니다. */
  side: DieSide;
  /** 바닥에 깔리는 편의 빛 고리 */
  halo: THREE.Mesh<THREE.PlaneGeometry, THREE.MeshBasicMaterial>;
  face: number;
  /** 판정에 쓰이지 않아 흐리게 보이는 주사위인지 */
  dimmed: boolean;
  /** 크기(1이면 원래 크기). 넷을 올리면 칸에 들어가도록 작아집니다. */
  size: number;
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

export function createTableStage(container: HTMLElement, callbacks: TableCallbacks = {}): TableStage {
  /** 지금 판의 겉모습과 주사위 재질. setTheme이 바꿉니다. */
  let skin: TraySkin = DEFAULT_SKIN;
  let look: DieTheme = THEME_CONFIGS[skin.die];
  /** 판마다의 테두리 선 색(평소 색과 꺼 둔 색이 테마를 따릅니다) */
  const markColors: Record<TableMark, number> = { ...MARK_COLORS };
  let resultColor = skin.glow;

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

  const lights = addLights(scene, look.lights);
  const table = addTable(scene, own, renderer.capabilities.getMaxAnisotropy());
  const { inlay } = table;
  const felt = table.felt;
  let feltTexture = table.feltTexture;
  let railTexture: THREE.Texture | null = null;

  /* ---------- 주사위 ---------- */

  const model = buildBeveledDodecahedronData(DIE_RADIUS);
  own(model.geometry);
  /** 어느 자세에서든 가장 낮은 꼭짓점을 찾아 바닥에 닿는 높이를 구하려고 꼭짓점을 모아 둡니다. */
  const hull = uniquePoints(model.geometry);
  /** 굴리기 전의 자세: 꼭짓점 하나가 위를 보아 어느 눈도 정면으로 오지 않습니다. 놓인 주사위가 결과처럼 읽히지 않게 합니다. */
  const neutral = neutralPose(hull, model.faceTargets);
  const neutralY = groundHeight(neutral);
  const anisotropy = Math.min(4, renderer.capabilities.getMaxAnisotropy());
  /** 면 열두 개의 그림. 주사위 재질(obsidian은 보라 숫자, velvet은 금색 숫자)이 바뀌면 새로 그립니다. */
  const makeFaceTextures = (die: DieLook) => Array.from({ length: 12 }, (_, i) => createFaceTextures(die, i + 1, anisotropy));
  let faceLook: DieLook = skin.die;
  let faceTextures = makeFaceTextures(faceLook);
  const disposeFaceTextures = () => faceTextures.forEach(({ colorTex, bumpTex }) => (colorTex.dispose(), bumpTex.dispose()));

  /* ---------- 편의 빛 고리 ---------- */

  /** 빛 고리는 모든 주사위가 같은 모양(가운데는 옅게 차고 가장자리에 밝은 테가 있는 원)을 쓰고, 색과 세기만 다릅니다. */
  const haloGeometry = own(new THREE.PlaneGeometry(1, 1));
  const haloTexture = own(haloMap());
  const haloMaterial = (side: DieSide) =>
    own(
      new THREE.MeshBasicMaterial({
        map: haloTexture,
        color: SIDE_TINT[side],
        transparent: true,
        opacity: 0,
        depthWrite: false,
      }),
    );
  const tint = new THREE.Color();

  /** 그 편의 색을 조금 띤 모서리 색 */
  function sideBevel(die: Die): void {
    die.bevelColor.setHex(look.die.bevelColor).lerp(tint.setHex(SIDE_TINT[die.side]), BEVEL_TINT);
  }

  /** 주사위의 주인을 바꿉니다. 빛 고리와 모서리의 색이 바뀝니다. 표면의 다른 값(흐림, 구르는 중의 무딤)은 그대로 둡니다. */
  function setSide(die: Die, side: DieSide): void {
    if (die.side === side) return;
    die.side = side;
    die.halo.material.color.setHex(SIDE_TINT[side]);
    sideBevel(die);
    (die.materials[12] as THREE.MeshPhysicalMaterial).color.copy(die.bevelColor).multiplyScalar(die.dimmed ? 0.3 : 1);
  }

  /**
   * 빛 고리를 주사위 밑에 맞춥니다. 그리기 직전마다 부릅니다. 떠오를수록 옅어지고, 여분의 주사위는 흐립니다.
   * 떠올라도 넓히지 않습니다. 넓히면 떠서 도는 두 주사위의 고리가 판 가운데에서 맞닿아 하나로 보입니다.
   */
  function syncHalos(): void {
    for (const die of dice) {
      const halo = die.halo;
      halo.visible = die.mesh.visible;
      if (!halo.visible) continue;
      const lift = Math.max(0, die.mesh.position.y - model.restY * die.size);
      halo.position.set(die.mesh.position.x, HALO_Y, die.mesh.position.z);
      halo.scale.setScalar(HALO_SIZE * die.size);
      halo.material.opacity = HALO_OPACITY * haloStrength(die.dimmed, lift);
    }
  }

  function makeDie(): Die {
    const materials = faceTextures.map(({ colorTex, bumpTex }) =>
      own(
        new THREE.MeshPhysicalMaterial({
          map: colorTex,
          bumpMap: bumpTex,
          bumpScale: 0.018,
          roughness: look.die.roughness,
          metalness: look.die.metalness,
          clearcoat: look.die.clearcoat,
          clearcoatRoughness: look.die.clearcoatRoughness,
          envMapIntensity: look.die.envIntensity,
          emissive: new THREE.Color(0x000000),
          emissiveIntensity: 0,
        }),
      ),
    );
    // 13번째 재질은 깎인 모서리입니다.
    materials.push(
      own(
        new THREE.MeshPhysicalMaterial({
          color: look.die.bevelColor,
          roughness: look.die.bevelRoughness,
          metalness: look.die.bevelMetalness,
          clearcoat: look.die.clearcoat * 0.6,
          clearcoatRoughness: look.die.clearcoatRoughness,
          envMapIntensity: look.die.envIntensity * 1.15,
        }),
      ),
    );
    const mesh = new THREE.Mesh(model.geometry, materials);
    mesh.castShadow = true;
    mesh.visible = false;
    scene.add(mesh);
    const halo = new THREE.Mesh(haloGeometry, haloMaterial('me'));
    halo.rotation.x = -Math.PI / 2;
    halo.renderOrder = 1;
    halo.visible = false;
    scene.add(halo);
    const die: Die = {
      mesh,
      materials,
      bevelColor: new THREE.Color(look.die.bevelColor),
      side: 'me',
      halo,
      face: 12,
      dimmed: false,
      size: 1,
      posed: false,
      beckonAt: null,
      mode: 'rest',
      velocity: new THREE.Vector3(),
      spin: new THREE.Vector3(),
      pop: 0,
      plan: null,
    };
    sideBevel(die);
    (materials[12] as THREE.MeshPhysicalMaterial).color.copy(die.bevelColor);
    return die;
  }

  /** 주사위 재질이 바뀌었을 때 주사위의 면 그림과 표면 값을 다시 입힙니다. */
  function paintDie(die: Die): void {
    die.materials.forEach((material, i) => {
      if (i < 12) {
        const textures = faceTextures[i] as (typeof faceTextures)[number];
        material.map = textures.colorTex;
        material.bumpMap = textures.bumpTex;
        material.metalness = look.die.metalness;
        material.clearcoat = look.die.clearcoat;
      } else {
        material.metalness = look.die.bevelMetalness;
        material.clearcoat = look.die.clearcoat * 0.6;
      }
      material.clearcoatRoughness = look.die.clearcoatRoughness;
      material.needsUpdate = true;
    });
    sideBevel(die);
    // 색, 거칠기, 반사는 지금의 상태(흐림, 구르는 중)에 맞춰 다시 정합니다.
    if (die.mode === 'rest') setDim(die, die.dimmed);
    else dull(die);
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
    die.mode = 'rest';
    die.plan = null;
    die.beckonAt = null;
    die.posed = face !== null;
    if (face !== null) die.face = face;
    die.mesh.scale.setScalar(die.size);
    die.mesh.quaternion.copy(face === null ? neutral : (model.faceTargets[face - 1] as THREE.Quaternion));
    die.mesh.position.set(spot.x, (face === null ? neutralY : model.restY) * die.size, spot.z);
    // 구르는 동안 무디게 해 둔 표면을 원래의 광택으로 돌려놓습니다.
    setDim(die, die.dimmed);
  }

  placeAtRest(dice[0] as Die, restSpot(0), null);
  (dice[0] as Die).mesh.visible = true;

  /* ---------- 흐리게, 빛나게 ---------- */

  function setDim(die: Die, dim: boolean): void {
    const level = dim ? 0.3 : 1;
    die.dimmed = dim;
    die.materials.forEach((material, i) => {
      if (i < 12) material.color.setScalar(level);
      else material.color.copy(die.bevelColor).multiplyScalar(level);
      material.envMapIntensity = (i < 12 ? look.die.envIntensity : look.die.envIntensity * 1.15) * (dim ? 0.35 : 1);
      material.roughness = i < 12 ? look.die.roughness : look.die.bevelRoughness;
    });
  }

  /** 떠서 돌거나 굴러가는 동안 표면을 무디게 합니다. 멈추면 setDim이 원래의 광택으로 돌려놓습니다. */
  function dull(die: Die): void {
    die.materials.forEach((material, i) => {
      material.envMapIntensity = (i < 12 ? look.die.envIntensity : look.die.envIntensity * 1.15) * ROLL_SHINE;
      material.roughness = ROLL_ROUGHNESS;
    });
  }

  /**
   * 결과 면을 채우는 빛. 대성공(crit)과 대실패(fumble)는 주사위 재질의 색, 나머지는 테마의 빛(TraySkin.glow)입니다.
   * strength가 0이면 끕니다.
   */
  function setGlow(die: Die, face: number, strength: number, kind: TableFx = null): void {
    const color = kind === 'crit' ? look.die.emissive12 : kind === 'fumble' ? look.die.emissive1 : resultColor;
    die.materials.forEach((material, i) => {
      if (i >= 12) return;
      const lit = strength > 0 && i === face - 1;
      material.emissive.setHex(lit ? color : 0x000000);
      material.emissiveIntensity = lit ? strength : 0;
    });
  }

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
      setDim(die, !lit[i]);
      if (i === roll.chosen) setGlow(die, die.face, kind ? CRIT_GLOW : RESULT_GLOW, kind);
      else setGlow(die, die.face, lit[i] ? RESULT_GLOW : 0);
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
    setGlow(fx.die, fx.die.face, CRIT_GLOW + pulse * (crit ? 0.9 : 0.6), fx.kind);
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
      setGlow(fx.die, fx.die.face, CRIT_GLOW, fx.kind);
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

  /* ---------- 떠서 돌기 ---------- */

  const tmpV = new THREE.Vector3();
  const tmpQ = new THREE.Quaternion();
  const tmpQ2 = new THREE.Quaternion();

  function stepHover(die: Die, i: number, dt: number): void {
    const spot = hoverSpot(i);
    const position = die.mesh.position;
    // 정해진 자리와 높이로 올라가 머뭅니다(출렁이지 않는 용수철).
    die.velocity.x += ((spot.x - position.x) * 170 - die.velocity.x * 26) * dt;
    die.velocity.y += ((model.restY * die.size + HOVER_HEIGHT - position.y) * 170 - die.velocity.y * 26) * dt;
    die.velocity.z += ((spot.z - position.z) * 170 - die.velocity.z * 26) * dt;
    position.addScaledVector(die.velocity, dt);
    // 회전은 서서히 느려지되 멈추지는 않습니다.
    const speed = die.spin.length();
    if (speed > SPIN_IDLE) die.spin.multiplyScalar(Math.max(SPIN_IDLE / speed, Math.exp(-1.6 * dt)));
    if (speed > 1e-4) die.mesh.quaternion.premultiply(tmpQ.setFromAxisAngle(tmpV.copy(die.spin).divideScalar(speed), speed * dt));
    die.pop *= Math.exp(-14 * dt);
    die.mesh.scale.setScalar(die.size * (1 + die.pop * 0.1));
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
   * 주사위가 여럿이면 판을 칸으로 나눠 각자 제 칸에서만 움직이게 해서 서로 지나치지 않습니다.
   */
  function planRoll(die: Die, i: number, face: number, now: number): RollPlan {
    const path = planPath(i, lineup);
    const from = die.mesh.position.clone();
    // 벽에 맞는 점과 멈출 자리는 roll-path.ts가 판의 한계 안에서 고릅니다.
    const wall = new THREE.Vector3(path.wall.x, 0, path.wall.z);
    const end = new THREE.Vector3(path.end.x, 0, path.end.z);
    const flat = (v: THREE.Vector3) => new THREE.Vector3(v.x, 0, v.z);
    const start = flat(from);
    const inward = wall.clone().sub(start);
    if (inward.lengthSq() < 0.04) inward.set(path.side, 0, 0);
    const outward = end.clone().sub(wall);
    const duration = rollDuration(i, lineup);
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
      target: (model.faceTargets[face - 1] as THREE.Quaternion).clone(),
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
      // 결과를 보여 주던 주사위가 아니면, 내려놓을 때도 어느 눈도 위로 오지 않게 합니다.
      target: (die.posed ? (model.faceTargets[die.face - 1] as THREE.Quaternion) : neutral).clone(),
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
  function progress(plan: RollPlan, now: number): number {
    const t = now - plan.startedAt;
    if (t < plan.throwMs) return (T_LAND * Math.max(0, t)) / plan.throwMs;
    return Math.min(1, T_LAND + (t - plan.throwMs) / plan.duration);
  }

  /** 굴림의 u(0~1) 지점에서 주사위의 자리와 자세를 정합니다. */
  function poseAt(die: Die, plan: RollPlan, u: number): void {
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

    const ground = groundHeight(q) * die.size;
    // 처음에는 떠 있던 높이에서 내려오고, 그 뒤로는 바닥에 닿은 채 조금씩 튑니다.
    // 높이 던질 때는 떠 있던 높이에서 위로 솟았다가 떨어지는 포물선을 그립니다(시간에 대해 2차식이라 던진 것처럼 보입니다).
    if (u < T_LAND && plan.high > 0) {
      const t = u / T_LAND;
      position.y = THREE.MathUtils.lerp(plan.from.y, ground, t) + 4 * plan.high * t * (1 - t) * die.size;
    } else {
      position.y = u < T_LAND ? THREE.MathUtils.lerp(plan.from.y, ground, (u / T_LAND) ** 2) + arc * die.size : ground + arc * die.size;
    }
  }

  function stepRoll(die: Die, i: number, now: number): void {
    const plan = die.plan as RollPlan;
    const u = progress(plan, now);
    poseAt(die, plan, u);
    const contacts = u >= T_HOP ? 3 : u >= T_WALL ? 2 : u >= T_LAND ? 1 : 0;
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
      if (die.mode === 'rest') setDim(die, !lit[i]);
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
    syncHalos();
    renderer.render(scene, camera);
  }

  /** 놓여 있는 주사위가 제자리에서 한 번 뜁니다. */
  function stepBeckon(die: Die, now: number): void {
    if (die.beckonAt === null) return;
    const p = (now - die.beckonAt) / BECKON_MS;
    const floor = (die.posed ? model.restY : neutralY) * die.size;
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

  function tick(now: number): void {
    frame = null;
    if (disposed) return;
    const dt = Math.min(0.033, Math.max(0.001, (now - last) / 1000));
    last = now;
    active().forEach((die, i) => {
      if (die.mode === 'hover') stepHover(die, i, dt);
      else if (die.mode === 'roll') stepRoll(die, i, now);
      else stepBeckon(die, now);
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
    sides.forEach((side, i) => setSide(dice[i] as Die, side));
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
        setDim(die, false);
        setGlow(die, die.face, 0);
        dull(die);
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
    if (next.die !== faceLook) {
      const old = faceTextures;
      faceLook = next.die;
      faceTextures = makeFaceTextures(faceLook);
      old.forEach(({ colorTex, bumpTex }) => (colorTex.dispose(), bumpTex.dispose()));
    }
    dice.forEach(paintDie);
    setLights(lights, next.lights ?? look.lights);

    markColors.none = next.inlay;
    markColors.off = next.inlayOff;
    markColor.setHex(markColors[mark]);
    if (!fx && !react) inlay.color.copy(markColor);
    resultColor = next.glow;

    const oldFelt = feltTexture;
    feltTexture = floorTexture(next, next.floor.image ? (images.get(next.floor.image) ?? null) : null);
    feltTexture.anisotropy = anisotropy;
    felt.map = feltTexture;
    felt.roughness = next.floor.roughness;
    felt.needsUpdate = true;
    oldFelt.dispose();

    const rail = table.rail;
    const oldRail = railTexture;
    const railImage = next.rail.map ? images.get(next.rail.map) : undefined;
    railTexture = railImage ? railMap(railImage, next.rail.repeat ?? 0.3, anisotropy) : null;
    rail.color.setHex(next.rail.color);
    rail.roughness = next.rail.roughness;
    rail.metalness = next.rail.metalness;
    rail.envMapIntensity = next.rail.env;
    rail.map = railTexture;
    rail.needsUpdate = true;
    oldRail?.dispose();

    table.dotMaterial.color.setHex(next.dots ?? DEFAULT_SKIN.dots ?? 0xcfc8ee);
    table.dots.visible = next.dots !== null;

    images.forEach((image) => image.close());
    // 결과를 보여 주던 중이면 새 테마의 색으로 결과 면을 다시 칠합니다.
    if (shown && !rolling && !fx) markResult(shown);
    draw();
  }

  return {
    setDice(next) {
      this.setLineup(next === 2 ? ['me', 'me'] : ['me']);
    },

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
          setDim(die, false);
          setGlow(die, die.face, 0);
          dull(die);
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
      const reduced =
        options.reducedMotion ?? Boolean(window.matchMedia?.('(prefers-reduced-motion: reduce)').matches);
      if (disposed || reduced) {
        this.show(roll);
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
          die.plan = planRoll(die, i, roll.faces[i] ?? die.face, now);
          die.mode = 'roll';
          die.mesh.scale.setScalar(die.size);
          setGlow(die, die.face, 0);
          dull(die);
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
        setDim(die, false);
        setGlow(die, die.face, 0);
        // 결과를 보여 주던 주사위는 어느 눈도 위로 오지 않는 자세로 돌려놓습니다.
        if (die.mode === 'rest' && die.posed) placeAtRest(die, die.mesh.position.clone(), null);
      }
      draw();
    },

    putDown() {
      const now = performance.now();
      for (const die of active()) {
        if (die.mode !== 'hover') continue;
        die.plan = planPutDown(die, now);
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
      disposeFaceTextures();
      feltTexture.dispose();
      railTexture?.dispose();
      renderer.dispose();
      renderer.domElement.remove();
    },
  };
}

/* ---------- 판 만들기 ---------- */

interface TableLights {
  ambient: THREE.AmbientLight;
  hemi: THREE.HemisphereLight;
  key: THREE.DirectionalLight;
  rim: THREE.DirectionalLight;
  accent: THREE.PointLight;
}

function addLights(scene: THREE.Scene, config: DieTheme['lights']): TableLights {
  const keyLight = new THREE.DirectionalLight();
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
  // 판 가운데를 은은하게 밝히는 빛. 천이 파랗게 물들지 않게 약하게 둡니다.
  const accentLight = new THREE.PointLight(0xffffff, 0, 12, 1.6);
  accentLight.position.set(0, 1.4, 0);
  const lights: TableLights = {
    ambient: new THREE.AmbientLight(),
    hemi: new THREE.HemisphereLight(),
    key: keyLight,
    rim: new THREE.DirectionalLight(),
    accent: accentLight,
  };
  setLights(lights, config);
  scene.add(lights.ambient, lights.hemi, lights.key, lights.rim, lights.accent);
  return lights;
}

/** 조명의 색, 세기, 자리를 테마에 맞춥니다. 가운데를 밝히는 빛은 자리를 바꾸지 않고 세기를 절반으로 둡니다. */
function setLights(lights: TableLights, config: DieTheme['lights']): void {
  const { ambient, hemi, key, rim, accent } = config;
  lights.ambient.color.setHex(ambient[0]);
  lights.ambient.intensity = ambient[1];
  lights.hemi.color.setHex(hemi[0]);
  lights.hemi.groundColor.setHex(hemi[1]);
  lights.hemi.intensity = hemi[2];
  lights.key.color.setHex(key[0]);
  lights.key.intensity = key[1];
  lights.key.position.set(...key[2]);
  lights.rim.color.setHex(rim[0]);
  lights.rim.intensity = rim[1];
  lights.rim.position.set(...rim[2]);
  lights.accent.color.setHex(accent[0]);
  lights.accent.intensity = accent[1] * 0.5;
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
 * 벽 위의 선(inlay)은 운과 액운, 1과 12의 연출에서 색이 바뀌고, 천(felt)은 실패했을 때 잠깐 어두워집니다.
 * 테마가 바뀌면 천의 그림, 벽의 재질, 점의 색도 바뀌므로 그 재질들을 돌려줍니다. 처음 모습은 기본 테마입니다.
 */
function addTable(
  scene: THREE.Scene,
  own: <T extends { dispose(): void }>(thing: T) => T,
  maxAnisotropy: number,
): {
  inlay: THREE.MeshBasicMaterial;
  felt: THREE.MeshStandardMaterial;
  feltTexture: THREE.CanvasTexture;
  rail: THREE.MeshStandardMaterial;
  dotMaterial: THREE.MeshBasicMaterial;
  dots: THREE.Group;
} {
  const flat = (mesh: THREE.Mesh, y: number) => {
    mesh.rotation.x = -Math.PI / 2;
    mesh.position.y = y;
    scene.add(mesh);
    return mesh;
  };

  // 천: 가운데가 조금 밝고 가장자리가 어두운 남보랏빛. 벽이 가장자리를 덮습니다. 천의 그림은 테마마다 바뀌므로 판이 따로 풉니다.
  const feltTexture = floorTexture(DEFAULT_SKIN, null);
  feltTexture.anisotropy = Math.min(4, maxAnisotropy);
  const feltMaterial = own(new THREE.MeshStandardMaterial({ map: feltTexture, roughness: DEFAULT_SKIN.floor.roughness, metalness: 0 }));
  const felt = flat(
    new THREE.Mesh(own(new THREE.PlaneGeometry((FELT_X + 0.1) * 2, (FELT_Z + 0.1) * 2)), feltMaterial),
    0,
  );
  felt.receiveShadow = true;

  // 벽: 어두운 금속 틀. 위쪽 모서리를 살짝 깎아 빛이 걸리게 합니다.
  const outerX = FELT_X + RAIL_WIDTH;
  const outerZ = FELT_Z + RAIL_WIDTH;
  const bevel = 0.04;
  const rail = DEFAULT_SKIN.rail;
  const railMaterial = own(
    new THREE.MeshStandardMaterial({ color: rail.color, roughness: rail.roughness, metalness: rail.metalness, envMapIntensity: rail.env }),
  );
  const railMesh = flat(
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
      railMaterial,
    ),
    0,
  );
  railMesh.receiveShadow = true;
  railMesh.castShadow = true;

  // 벽 위의 가는 선
  const inlay = own(new THREE.MeshBasicMaterial({ color: DEFAULT_SKIN.inlay, transparent: true, opacity: 0.6 }));
  const lineAt = RAIL_WIDTH * 0.3;
  flat(
    new THREE.Mesh(
      own(new THREE.ShapeGeometry(frameShape(FELT_X + lineAt + 0.028, FELT_Z + lineAt + 0.028, 0.36, FELT_X + lineAt, FELT_Z + lineAt, 0.34), 10)),
      inlay,
    ),
    RAIL_TOP + 0.004,
  );

  // 벽 위의 점들(당구대의 조준점). 점이 없는 테마는 묶음째 숨깁니다.
  const dot = own(new THREE.CircleGeometry(0.038, 14));
  const dotMaterial = own(new THREE.MeshBasicMaterial({ color: DEFAULT_SKIN.dots ?? 0xcfc8ee, transparent: true, opacity: 0.55 }));
  const dots = new THREE.Group();
  scene.add(dots);
  const dotAt = RAIL_WIDTH * 0.68;
  const spots: [number, number][] = [];
  for (let k = -3; k <= 3; k++) {
    spots.push([(k * FELT_X) / 4, -(FELT_Z + dotAt)], [(k * FELT_X) / 4, FELT_Z + dotAt]);
  }
  for (let k = -1; k <= 1; k++) {
    spots.push([-(FELT_X + dotAt), (k * FELT_Z) / 2], [FELT_X + dotAt, (k * FELT_Z) / 2]);
  }
  for (const [x, z] of spots) {
    const mesh = new THREE.Mesh(dot, dotMaterial);
    mesh.rotation.x = -Math.PI / 2;
    mesh.position.set(x, RAIL_TOP + 0.005, z);
    dots.add(mesh);
  }

  return { inlay, felt: feltMaterial, feltTexture, rail: railMaterial, dotMaterial, dots };
}

/**
 * 판 바닥의 그림. 재질 그림이 있으면 판의 비율에 맞게 늘이지 않고 뒤집어 가며 깔고, 없으면 색으로 천을 그립니다.
 * 기본 테마는 지금까지의 천과 똑같이 그립니다(같은 색, 같은 올, 같은 오각형).
 */
function floorTexture(skin: TraySkin, image: CanvasImageSource | null): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 640;
  const ctx = canvas.getContext('2d') as CanvasRenderingContext2D;
  const floor = skin.floor;
  if (image) {
    const rows = floor.rows ?? 1;
    const tile = canvas.height / rows;
    for (let j = 0; j < rows; j++) {
      for (let i = 0; i * tile < canvas.width; i++) {
        ctx.save();
        ctx.translate(i * tile + (i % 2 ? tile : 0), j * tile + (j % 2 ? tile : 0));
        ctx.scale(i % 2 ? -1 : 1, j % 2 ? -1 : 1);
        ctx.drawImage(image, 0, 0, tile, tile);
        ctx.restore();
      }
    }
    if (floor.tint) {
      ctx.globalCompositeOperation = 'multiply';
      ctx.fillStyle = floor.tint;
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.globalCompositeOperation = 'source-over';
    }
  } else {
    const glow = ctx.createRadialGradient(512, 300, 40, 512, 320, 620);
    glow.addColorStop(0, floor.colors[0]);
    glow.addColorStop(0.6, floor.colors[1]);
    glow.addColorStop(1, floor.colors[2]);
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    // 천의 결: 밝고 어두운 짧은 올을 흩뿌립니다. 씨앗을 정해 두어 늘 같은 무늬가 나옵니다.
    const [light, dark] = floor.fiber ?? ['rgba(255, 255, 255, 0.04)', 'rgba(0, 0, 0, 0.09)'];
    let seed = 4211;
    const random = () => {
      seed = (seed * 1664525 + 1013904223) >>> 0;
      return seed / 4294967296;
    };
    for (let i = 0; i < 9000; i++) {
      ctx.fillStyle = random() > 0.5 ? light : dark;
      ctx.fillRect(random() * canvas.width, random() * canvas.height, 1 + random() * 2, 1);
    }
  }
  // 가장자리를 어둡게 눌러 판이 오목해 보이게 합니다.
  if (floor.vignette > 0) {
    const shade = ctx.createRadialGradient(512, 320, 180, 512, 320, 640);
    shade.addColorStop(0, 'rgba(0, 0, 0, 0)');
    shade.addColorStop(1, 'rgba(0, 0, 0, ' + floor.vignette + ')');
    ctx.fillStyle = shade;
    ctx.fillRect(0, 0, canvas.width, canvas.height);
  }
  // 가운데에 희미한 오각형 표시
  if (floor.mark) {
    ctx.strokeStyle = floor.mark;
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
  }
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

/** 테두리의 재질 그림. 테두리 윗면의 좌표가 판의 길이 단위라서 repeat로 결의 크기를 정하고, 이음매가 보이지 않게 뒤집어 가며 깝니다. */
function railMap(image: ImageBitmap, repeat: number, anisotropy: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = image.width;
  canvas.height = image.height;
  (canvas.getContext('2d') as CanvasRenderingContext2D).drawImage(image, 0, 0);
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.wrapS = THREE.MirroredRepeatWrapping;
  texture.wrapT = THREE.MirroredRepeatWrapping;
  texture.repeat.setScalar(repeat);
  texture.anisotropy = anisotropy;
  return texture;
}

/**
 * 빛 고리의 그림(흰색, 색은 재질이 입힙니다). 가운데는 옅게 차 있고, 주사위 둘레 바로 바깥에 밝은 테가 있으며, 그 바깥은 부드럽게 사라집니다.
 */
function haloMap(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 128;
  const ctx = canvas.getContext('2d') as CanvasRenderingContext2D;
  const glow = ctx.createRadialGradient(64, 64, 0, 64, 64, 64);
  glow.addColorStop(0, 'rgba(255, 255, 255, 0.34)');
  glow.addColorStop(0.6, 'rgba(255, 255, 255, 0.4)');
  glow.addColorStop(0.74, 'rgba(255, 255, 255, 1)');
  glow.addColorStop(0.84, 'rgba(255, 255, 255, 0.5)');
  glow.addColorStop(1, 'rgba(255, 255, 255, 0)');
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, 128, 128);
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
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
