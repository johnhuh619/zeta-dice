import type { BufferGeometry, CanvasTexture, Quaternion, WebGLRenderer, WebGLRenderTarget } from 'three';

/** die-model.js의 타입입니다. 구현은 시안(prototypes/dice-click)에서 옮겨 온 자바스크립트입니다. */

export const DIE_RADIUS: number;

export interface DieTheme {
  exposure: number;
  die: {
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
  };
  lights: {
    ambient: [color: number, intensity: number];
    hemi: [sky: number, ground: number, intensity: number];
    key: [color: number, intensity: number, position: [number, number, number]];
    rim: [color: number, intensity: number, position: [number, number, number]];
    accent: [color: number, intensity: number, position: [number, number, number]];
  };
}

export const THEME_CONFIGS: Record<'obsidian' | 'velvet' | 'aether', DieTheme>;

export interface DieModel {
  /** 면 열두 개(재질 0~11)와 깎인 모서리(재질 12)로 나뉜 모양 */
  geometry: BufferGeometry;
  /** faceTargets[n - 1]은 눈 n이 위를 보고 숫자가 반듯하게 읽히는 자세입니다. */
  faceTargets: Quaternion[];
  /** 면으로 바닥에 놓였을 때 중심의 높이 */
  restY: number;
  circumRadius: number;
}

export function buildBeveledDodecahedronData(radius: number): DieModel;

export function createFaceTextures(
  theme: 'obsidian' | 'velvet' | 'aether',
  face: number,
  maxAnisotropy: number,
): { colorTex: CanvasTexture; bumpTex: CanvasTexture };

/** 바깥 그림 없이 금속과 유리의 반사가 살아나도록 환경맵을 굽습니다. */
export function createProceduralEnvMap(renderer: WebGLRenderer, theme: 'obsidian' | 'velvet' | 'aether'): WebGLRenderTarget;
