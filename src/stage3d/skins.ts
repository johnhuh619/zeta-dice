import type { DieTheme } from './die-model.js';
import type { ThemeId } from '../core/stage-state';

/**
 * 테마마다의 판의 겉모습입니다. 판의 모양과 굴림의 길은 모든 테마가 같고, 재질, 색, 조명, 주사위 숫자색만 바뀝니다.
 * 값은 시안(prototypes/theme-kit/themes.js)에서 옮겨 왔습니다. 그림은 파일 이름으로 적고, 판이 assetUrl로 주소를 얻습니다.
 * 그림 파일은 익스텐션의 public/themes/에 같은 이름으로 들어 있습니다.
 */

/** 판에 쓰는 재질 그림. 모두 위에서 똑바로 본 정사각형 그림입니다. */
export const SKIN_FILES = ['tx-leather.webp', 'tx-maple.webp', 'tx-mat.webp', 'tx-oak.webp', 'tx-rosewood.webp'] as const;
export type SkinFile = (typeof SKIN_FILES)[number];

/** 주사위 면의 그림과 재질(die-model.js의 THEME_CONFIGS). obsidian은 보라 숫자, velvet은 금색 숫자입니다. */
export type DieLook = 'obsidian' | 'velvet' | 'aether';

/** 판의 겉모습. 모양과 굴림의 길은 그대로 두고 재질, 색, 조명만 바꿉니다. */
export interface TraySkin {
  /** 주사위 면의 그림과 재질 */
  die: DieLook;
  /** 반사에 쓰는 환경 */
  env: DieLook;
  /** 테두리 선의 평소 색과 꺼 둔 색 */
  inlay: number;
  inlayOff: number;
  /** 결과 면을 채우는 빛 */
  glow: number;
  /** 테두리의 점. null이면 그리지 않습니다. */
  dots: number | null;
  floor: {
    /** 정사각형 재질 그림. 없으면 colors로 천을 그립니다. */
    image?: SkinFile;
    /** 그림을 세로로 몇 번 깔지 */
    rows?: number;
    /** 가운데, 중간, 가장자리의 색 */
    colors: [string, string, string];
    /** 천의 올(밝은 것, 어두운 것). 그림을 쓰면 무시합니다. */
    fiber?: [string, string];
    /** 그림 위에 곱해 색을 맞추는 색 */
    tint?: string;
    /** 가장자리를 어둡게 하는 정도(0~1) */
    vignette: number;
    roughness: number;
    /** 가운데 오각형 표시의 색. null이면 그리지 않습니다. */
    mark: string | null;
  };
  rail: {
    color: number;
    roughness: number;
    metalness: number;
    env: number;
    /** 정사각형 재질 그림 */
    map?: SkinFile;
    /** 판의 길이 1에 그림을 몇 번 깔지 */
    repeat?: number;
  };
  /** 조명. 없으면 주사위 재질(die)의 조명을 씁니다. */
  lights?: DieTheme['lights'];
}

/** 지금까지의 판: 남보랏빛 천, 어두운 금속 테두리, 보라 숫자 */
export const DEFAULT_SKIN: TraySkin = {
  die: 'obsidian',
  env: 'obsidian',
  inlay: 0x7a63d8,
  inlayOff: 0x2a2358,
  glow: 0x5b33f0,
  dots: 0xcfc8ee,
  floor: {
    colors: ['#2e2259', '#211a42', '#15102b'],
    fiber: ['rgba(190, 175, 255, 0.045)', 'rgba(0, 0, 0, 0.09)'],
    vignette: 0,
    roughness: 0.96,
    mark: 'rgba(205, 195, 255, 0.07)',
  },
  rail: { color: 0x1a1922, roughness: 0.42, metalness: 0.55, env: 0.9 },
};

/** 나무와 가죽에 어울리는 따뜻한 조명 */
const WARM: DieTheme['lights'] = {
  ambient: [0x2a2420, 0.9],
  hemi: [0xffe9cc, 0x15120f, 0.62],
  key: [0xffefd6, 2.35, [3.2, 7.6, 4.4]],
  rim: [0x8fa3c9, 1.2, [-4.2, 3.0, -3.4]],
  accent: [0xd4a459, 0.45, [0, 0.55, 0]],
};
/** 해 질 녘의 부드러운 조명 */
const DUSK: DieTheme['lights'] = {
  ambient: [0x2a2228, 0.95],
  hemi: [0xffe3ea, 0x17121a, 0.66],
  key: [0xfff1ec, 2.25, [3.2, 7.6, 4.4]],
  rim: [0xe59ab8, 1.35, [-4.2, 3.0, -3.4]],
  accent: [0xf2b6c6, 0.4, [0, 0.55, 0]],
};
/** 비 오는 밤의 차가운 조명 */
const NIGHT: DieTheme['lights'] = {
  ambient: [0x1c2226, 0.9],
  hemi: [0xd8f0ee, 0x0e1214, 0.6],
  key: [0xeef6f5, 2.3, [3.2, 7.6, 4.4]],
  rim: [0x3fb8ad, 1.5, [-4.2, 3.0, -3.4]],
  accent: [0x58c9bd, 0.4, [0, 0.55, 0]],
};
/** 맑은 낮의 밝은 조명 */
const DAY: DieTheme['lights'] = {
  ambient: [0x30343a, 1.0],
  hemi: [0xe2efff, 0x2b2a22, 0.8],
  key: [0xfff6e6, 2.5, [3.2, 7.6, 4.4]],
  rim: [0x9cc6ff, 1.2, [-4.2, 3.0, -3.4]],
  accent: [0xfff0c0, 0.35, [0, 0.55, 0]],
};

/** 판타지와 판타지 전투가 같이 쓰는 가죽 바닥과 참나무 테두리. 결과 면의 빛만 다릅니다. */
const TAVERN: Omit<TraySkin, 'glow'> = {
  die: 'velvet',
  env: 'velvet',
  inlay: 0xb99455,
  inlayOff: 0x4a3c24,
  dots: null,
  floor: {
    image: 'tx-leather.webp',
    rows: 1,
    colors: ['#5a2420', '#451a18', '#2a100f'],
    tint: '#d8c4bc',
    vignette: 0.3,
    roughness: 0.82,
    mark: null,
  },
  rail: { color: 0xcfc6ba, roughness: 0.46, metalness: 0.02, env: 0.55, map: 'tx-oak.webp', repeat: 0.3 },
  lights: WARM,
};

export const SKINS: Record<ThemeId, TraySkin> = {
  default: DEFAULT_SKIN,
  // 해 질 녘의 옥상: 장밋빛 천, 밝은 단풍나무 테두리
  romance: {
    die: 'obsidian',
    env: 'velvet',
    inlay: 0xb8687c,
    inlayOff: 0x8a7a70,
    glow: 0xc4477a,
    dots: null,
    floor: {
      colors: ['#8a4560', '#6a3049', '#431c30'],
      fiber: ['rgba(255, 214, 226, 0.05)', 'rgba(0, 0, 0, 0.08)'],
      vignette: 0.12,
      roughness: 0.97,
      mark: null,
    },
    rail: { color: 0xb9aa9c, roughness: 0.4, metalness: 0.02, env: 0.45, map: 'tx-maple.webp', repeat: 0.3 },
    lights: DUSK,
  },
  // 칠판의 초록과 책상의 나무
  academy: {
    die: 'obsidian',
    env: 'velvet',
    inlay: 0xf3efe2,
    inlayOff: 0x6f6a5e,
    glow: 0x2f9a6e,
    dots: null,
    floor: {
      colors: ['#37685a', '#2c5749', '#1d3d33'],
      fiber: ['rgba(240, 245, 235, 0.05)', 'rgba(0, 0, 0, 0.07)'],
      vignette: 0.1,
      roughness: 0.97,
      mark: null,
    },
    rail: { color: 0xe2d6c6, roughness: 0.44, metalness: 0.02, env: 0.5, map: 'tx-oak.webp', repeat: 0.3 },
    lights: DAY,
  },
  // 벽난로가 있는 주점: 붉은 갈색 가죽, 참나무 테두리
  fantasy: { ...TAVERN, glow: 0xc9861f },
  // 불타는 성터. 판은 판타지와 같고 결과 면의 빛만 더 붉습니다.
  battle: { ...TAVERN, glow: 0xd9621f },
  // 비 오는 밤의 사무실: 초록 천, 검은 칠과 황동 선
  noir: {
    die: 'velvet',
    env: 'velvet',
    inlay: 0xb99455,
    inlayOff: 0x3d331f,
    glow: 0x1f9c8f,
    dots: null,
    floor: {
      colors: ['#1f5e48', '#174a38', '#0d2d22'],
      fiber: ['rgba(200, 255, 235, 0.04)', 'rgba(0, 0, 0, 0.1)'],
      vignette: 0.18,
      roughness: 0.97,
      mark: null,
    },
    rail: { color: 0x0f0f13, roughness: 0.22, metalness: 0.35, env: 1.1 },
    lights: NIGHT,
  },
  // 달 뜬 누각: 왕골 돗자리, 자단 나무 테두리
  east: {
    die: 'velvet',
    env: 'velvet',
    inlay: 0xc9a45c,
    inlayOff: 0x4a3a22,
    glow: 0xb8862e,
    dots: null,
    floor: {
      image: 'tx-mat.webp',
      rows: 1,
      colors: ['#b9a67c', '#a08d66', '#6f6044'],
      tint: '#cdbf9f',
      vignette: 0.38,
      roughness: 0.95,
      mark: null,
    },
    rail: { color: 0xd6cbc4, roughness: 0.36, metalness: 0.04, env: 0.7, map: 'tx-rosewood.webp', repeat: 0.28 },
    lights: WARM,
  },
};

/** 그 테마가 읽어야 하는 그림 파일. 없으면 빈 배열입니다. */
export function skinFiles(skin: TraySkin): SkinFile[] {
  const files: SkinFile[] = [];
  if (skin.floor.image) files.push(skin.floor.image);
  if (skin.rail.map && !files.includes(skin.rail.map)) files.push(skin.rail.map);
  return files;
}
