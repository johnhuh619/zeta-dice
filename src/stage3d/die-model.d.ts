import type { BufferGeometry, CanvasTexture, Quaternion, WebGLRenderer, WebGLRenderTarget } from 'three';
import type { DieLook } from './die-looks';

/**
 * die-model.js의 타입입니다. 구현은 시안(docs/작업-기록/시안/dice-click)에서 옮겨 온 자바스크립트입니다.
 * 재질마다의 값은 die-looks.ts의 표(DIE_LOOKS)에 있고, die-model.js는 그 표만 읽습니다.
 */

export const DIE_RADIUS: number;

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
  theme: DieLook,
  face: number,
  maxAnisotropy: number,
): { colorTex: CanvasTexture; bumpTex: CanvasTexture };

/** 바깥 그림 없이 금속과 유리의 반사가 살아나도록 환경맵을 굽습니다. */
export function createProceduralEnvMap(renderer: WebGLRenderer, theme: DieLook): WebGLRenderTarget;
