/**
 * 주사위 재질(DieLook)마다의 값입니다. 면 그림의 색과 글꼴, 표면의 광택, 결과 면의 빛, 반사 환경, 조명을 한곳에 둡니다.
 * 값은 시안(docs/작업-기록/시안/dice-click/stage-click.js)에서 옮겨 왔습니다. 면 그림과 환경맵을 굽는 코드(die-model.js)는 이 표만 읽고
 * 재질의 이름으로 갈라지지 않습니다. 새 재질을 더하려면 DieLook에 이름을 더하고 이 표를 채우면 됩니다(빠뜨리면 타입 검사가 알려 줍니다).
 */

/** 주사위 면의 그림과 재질. obsidian은 흰 숫자에 보랏빛 그림자, velvet은 금색 숫자, aether는 금속 결입니다. */
export type DieLook = 'obsidian' | 'velvet' | 'aether';

/** 면 안쪽 오각형의 장식. runes는 꼭짓점 안쪽의 작은 점, double은 얇은 이중 선, ticks는 모서리의 눈금입니다. */
export type FaceTrim = { kind: 'runes' } | { kind: 'double'; color: string } | { kind: 'ticks'; color: string };

/** 반사 환경을 굽는 빛 판 하나(자리, 회전, 크기, 색) */
export interface EnvPanel {
  pos: [number, number, number];
  rot: [number, number, number];
  size: [number, number];
  color: number;
}

export interface DieTheme {
  name: string;
  exposure: number;
  die: {
    /** 면 바탕의 가운데와 가장자리 색 */
    baseBg: [string, string];
    noiseTint: string;
    borderColor: string;
    borderWidth: number;
    textColor: string;
    textShadow: string;
    accent12Color: string;
    accent1Color: string;
    fontFamily: string;
    fontWeight: string;
    roughness: number;
    metalness: number;
    clearcoat: number;
    clearcoatRoughness: number;
    bevelColor: number;
    bevelRoughness: number;
    bevelMetalness: number;
    envIntensity: number;
    /** 12와 1의 면이 빛날 때의 색 */
    emissive12: number;
    emissive1: number;
    /** 면 바탕의 결. speckle은 석재와 레진의 잔 입자, brushed는 금속의 가는 줄입니다. */
    grain: 'speckle' | 'brushed';
    trim: FaceTrim;
  };
  /** 반사 환경을 굽는 빛 판들 */
  env: EnvPanel[];
  lights: {
    ambient: [color: number, intensity: number];
    hemi: [sky: number, ground: number, intensity: number];
    key: [color: number, intensity: number, position: [number, number, number]];
    rim: [color: number, intensity: number, position: [number, number, number]];
    accent: [color: number, intensity: number, position: [number, number, number]];
  };
  /** 시안에서 함께 옮겨 온 연출 색입니다. 지금 판은 쓰지 않습니다(연출 색은 table-fx.ts에 있습니다). */
  fx: {
    critSuccessColor: number;
    critSuccessSub: number;
    critFailColor: number;
    critFailSub: number;
    particleCount: number;
  };
}

export const DIE_LOOKS: Record<DieLook, DieTheme> = {
  obsidian: {
    name: '흑요석 제단',
    exposure: 1.08,
    die: {
      baseBg: ['#1d1c27', '#111018'],
      noiseTint: 'rgba(164, 148, 255, 0.055)',
      borderColor: 'rgba(138, 108, 255, 0.42)',
      borderWidth: 4,
      textColor: '#f3f1ff',
      textShadow: 'rgba(91, 43, 240, 0.55)',
      accent12Color: '#d9c6ff',
      accent1Color: '#ff7086',
      fontFamily: 'Georgia, "Times New Roman", serif',
      fontWeight: '700',
      roughness: 0.36,
      metalness: 0.24,
      clearcoat: 0.18,
      clearcoatRoughness: 0.35,
      bevelColor: 0x352e4d,
      bevelRoughness: 0.24,
      bevelMetalness: 0.58,
      envIntensity: 1.0,
      emissive12: 0x5b2bf0,
      emissive1: 0xa61c34,
      grain: 'speckle',
      trim: { kind: 'runes' },
    },
    env: [
      { pos: [0, 7, 2], rot: [Math.PI / 2.1, 0, 0], size: [8, 8], color: 0xebe8ff },
      { pos: [-7, 3, -3], rot: [0, Math.PI / 2.4, 0], size: [6, 6], color: 0x7a4dff },
      { pos: [7, 3, 2], rot: [0, -Math.PI / 2.2, 0], size: [5, 5], color: 0x4b4275 },
    ],
    lights: {
      ambient: [0x262138, 0.9],
      hemi: [0xbeb8ff, 0x12101a, 0.65],
      key: [0xf2f0ff, 2.35, [3.2, 7.6, 4.4]],
      rim: [0x6f42ff, 2.2, [-4.2, 3.0, -3.4]],
      accent: [0x5b2bf0, 0.95, [0, 0.55, 0]],
    },
    fx: {
      critSuccessColor: 0x8d63ff,
      critSuccessSub: 0xefe9ff,
      critFailColor: 0xd92b48,
      critFailSub: 0x5c111e,
      particleCount: 64,
    },
  },
  velvet: {
    name: '자정 펠트',
    exposure: 1.04,
    die: {
      baseBg: ['#232734', '#141721'],
      noiseTint: 'rgba(235, 206, 150, 0.04)',
      borderColor: 'rgba(222, 187, 118, 0.46)',
      borderWidth: 3.5,
      textColor: '#edd093',
      textShadow: 'rgba(0, 0, 0, 0.72)',
      accent12Color: '#ffe7ad',
      accent1Color: '#d96b6b',
      fontFamily: '"Palatino Linotype", Georgia, serif',
      fontWeight: '700',
      roughness: 0.22,
      metalness: 0.12,
      clearcoat: 0.72,
      clearcoatRoughness: 0.16,
      bevelColor: 0x4b4130,
      bevelRoughness: 0.26,
      bevelMetalness: 0.62,
      envIntensity: 1.15,
      emissive12: 0xd9a441,
      emissive1: 0x8f2424,
      grain: 'speckle',
      trim: { kind: 'double', color: 'rgba(235, 200, 128, 0.22)' },
    },
    env: [
      { pos: [0, 7, 2], rot: [Math.PI / 2.2, 0, 0], size: [8, 8], color: 0xffe6c2 },
      { pos: [-7, 3, -3], rot: [0, Math.PI / 2.6, 0], size: [6, 5], color: 0x7b92c7 },
      { pos: [7, 4, 1], rot: [0, -Math.PI / 2, 0], size: [5, 5], color: 0xdec196 },
    ],
    lights: {
      ambient: [0x241f1c, 0.85],
      hemi: [0xffe9cc, 0x16161d, 0.6],
      key: [0xffefd6, 2.55, [2.8, 7.8, 3.8]],
      rim: [0x7e95c9, 1.45, [-4.0, 3.2, -3.2]],
      accent: [0xd4a459, 0.55, [0, 0.5, 0]],
    },
    fx: {
      critSuccessColor: 0xf0c975,
      critSuccessSub: 0xfff5d6,
      critFailColor: 0xb83232,
      critFailSub: 0x451818,
      particleCount: 56,
    },
  },
  aether: {
    name: '성운의 원',
    exposure: 1.14,
    die: {
      baseBg: ['#3a4152', '#1f2430'],
      noiseTint: 'rgba(180, 232, 255, 0.06)',
      borderColor: 'rgba(148, 224, 255, 0.36)',
      borderWidth: 2.5,
      textColor: '#eefaff',
      textShadow: 'rgba(72, 204, 255, 0.45)',
      accent12Color: '#8df0ff',
      accent1Color: '#ff6961',
      fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif',
      fontWeight: '600',
      roughness: 0.27,
      metalness: 0.78,
      clearcoat: 0.25,
      clearcoatRoughness: 0.22,
      bevelColor: 0x6f7f9c,
      bevelRoughness: 0.16,
      bevelMetalness: 0.9,
      envIntensity: 1.45,
      emissive12: 0x3bc9f5,
      emissive1: 0xd9383a,
      grain: 'brushed',
      trim: { kind: 'ticks', color: 'rgba(148, 224, 255, 0.45)' },
    },
    env: [
      { pos: [0, 7, 1], rot: [Math.PI / 2, 0, 0], size: [9, 9], color: 0xe8f9ff },
      { pos: [-7, 3, -2], rot: [0, Math.PI / 2.2, 0], size: [6, 6], color: 0x56d4ff },
      { pos: [7, 2.5, 2], rot: [0, -Math.PI / 2.2, 0], size: [6, 5], color: 0x8a6bff },
    ],
    lights: {
      ambient: [0x1c2536, 0.78],
      hemi: [0xd6f4ff, 0x151124, 0.75],
      key: [0xf5fbff, 2.45, [3.6, 7.2, 4.2]],
      rim: [0x45c8ff, 2.3, [-4.4, 3.4, -3.2]],
      accent: [0x6c47ff, 0.9, [0, 0.45, 0]],
    },
    fx: {
      critSuccessColor: 0x63e2ff,
      critSuccessSub: 0x9b7aff,
      critFailColor: 0xff4655,
      critFailSub: 0x6b1420,
      particleCount: 72,
    },
  },
};
