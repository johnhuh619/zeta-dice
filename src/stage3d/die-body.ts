import * as THREE from 'three';
import { createFaceTextures } from './die-model.js';
import type { DieModel } from './die-model.js';
import type { DieTheme } from './die-looks';
import { HALO_OPACITY, SIDE_TINT, haloStrength } from './emphasis';
import type { TableFx } from './emphasis';
import type { DieLook } from './skins';
import type { DieSide } from '../contract/stage-dto';

/**
 * 주사위의 겉면 상태입니다. 재질(면 그림, 광택, 모서리)을 만들고, 흐리게 하거나 결과 면을 빛나게 하고,
 * 바닥에 깔리는 편의 빛 고리와 모서리 색을 그 주사위의 주인에 맞춥니다. 주사위가 어디에 어떤 자세로 있는지는 die-pose.ts가 맡습니다.
 */

/**
 * 굴러가는 동안의 거칠기와 반사. 면이 빛을 정면으로 받는 순간 하얗게 번쩍여 결과처럼 보이지 않게,
 * 구르는 동안에는 표면을 무디게 합니다. 멈추면 원래의 광택으로 돌아옵니다.
 */
const ROLL_ROUGHNESS = 0.82;
const ROLL_SHINE = 0.4;
/** 판정에 쓰인 주사위의 결과 면을 채우는 세기. 색은 테마(TraySkin.glow)를 따르고, 대성공과 대실패의 면은 주사위 재질의 색으로 더 밝게 채웁니다. */
export const RESULT_GLOW = 0.5;
export const CRIT_GLOW = 0.62;
/** 편의 빛 고리: 바닥에서 띄우는 높이와 지름(크기 1인 주사위의 지름은 1.9쯤입니다) */
const HALO_Y = 0.012;
const HALO_SIZE = 2.7;
/** 깎인 모서리가 편의 색을 띠는 정도(0이면 테마의 색 그대로) */
const BEVEL_TINT = 0.45;

/** 주사위 하나의 겉면 */
export interface DieBody {
  mesh: THREE.Mesh;
  materials: THREE.MeshPhysicalMaterial[];
  bevelColor: THREE.Color;
  /** 이 주사위의 주인. 빛 고리와 모서리의 색이 따릅니다. */
  side: DieSide;
  /** 바닥에 깔리는 편의 빛 고리 */
  halo: THREE.Mesh<THREE.PlaneGeometry, THREE.MeshBasicMaterial>;
  /** 판정에 쓰이지 않아 흐리게 보이는 주사위인지 */
  dimmed: boolean;
  /** 크기(1이면 원래 크기). 빛 고리의 크기와 높이가 따릅니다. */
  size: number;
}

/** 판의 모든 주사위가 함께 쓰는 겉면 도구. 지금의 주사위 재질과 결과 면의 색을 들고 있습니다. */
export interface DieBodies {
  /** 새 주사위의 겉면을 만들어 장면에 올립니다. 처음에는 숨겨 두고, 주인은 나입니다. */
  make(): DieBody;
  /** 주사위 재질을 바꿉니다. 면 그림은 재질의 종류가 바뀔 때만 새로 그립니다. 이미 있는 주사위에는 repaint로 입힙니다. */
  setLook(look: DieTheme, faceLook: DieLook): void;
  /** 결과 면을 채우는 테마의 빛(TraySkin.glow) */
  setResultColor(color: number): void;
  /** 재질이 바뀐 뒤 면 그림과 표면 값을 다시 입힙니다. 놓여 있으면 원래의 광택으로, 움직이는 중이면 무디게 둡니다. */
  repaint(die: DieBody, resting: boolean): void;
  setDim(die: DieBody, dim: boolean): void;
  /** 떠서 돌거나 굴러가는 동안 표면을 무디게 합니다. 멈추면 setDim이 원래의 광택으로 돌려놓습니다. */
  dull(die: DieBody): void;
  /**
   * 결과 면을 채우는 빛. 대성공(crit)과 대실패(fumble)는 주사위 재질의 색, 나머지는 테마의 빛(TraySkin.glow)입니다.
   * strength가 0이면 끕니다.
   */
  glow(die: DieBody, face: number, strength: number, kind?: TableFx): void;
  /** 주사위의 주인을 바꿉니다. 빛 고리와 모서리의 색이 바뀝니다. 표면의 다른 값(흐림, 구르는 중의 무딤)은 그대로 둡니다. */
  setSide(die: DieBody, side: DieSide): void;
  /**
   * 빛 고리를 주사위 밑에 맞춥니다. 그리기 직전마다 부릅니다. 떠오를수록 옅어지고, 여분의 주사위는 흐립니다.
   * 떠올라도 넓히지 않습니다. 넓히면 떠서 도는 두 주사위의 고리가 판 가운데에서 맞닿아 하나로 보입니다.
   */
  syncHalo(die: DieBody): void;
  /** 재질마다 바뀌는 면 그림을 풉니다. 나머지 자원은 만들 때 받은 own이 맡습니다. */
  dispose(): void;
}

export function createDieBodies(options: {
  scene: THREE.Scene;
  own: <T extends { dispose(): void }>(thing: T) => T;
  model: DieModel;
  anisotropy: number;
  look: DieTheme;
  faceLook: DieLook;
  resultColor: number;
}): DieBodies {
  const { scene, own, model, anisotropy } = options;
  let look = options.look;
  let resultColor = options.resultColor;

  /** 면 열두 개의 그림. 주사위 재질(obsidian은 보라 숫자, velvet은 금색 숫자)이 바뀌면 새로 그립니다. */
  const makeFaceTextures = (die: DieLook) => Array.from({ length: 12 }, (_, i) => createFaceTextures(die, i + 1, anisotropy));
  let faceLook = options.faceLook;
  let faceTextures = makeFaceTextures(faceLook);
  const disposeFaceTextures = (textures: typeof faceTextures) =>
    textures.forEach(({ colorTex, bumpTex }) => (colorTex.dispose(), bumpTex.dispose()));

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
  function sideBevel(die: DieBody): void {
    die.bevelColor.setHex(look.die.bevelColor).lerp(tint.setHex(SIDE_TINT[die.side]), BEVEL_TINT);
  }

  function setDim(die: DieBody, dim: boolean): void {
    const level = dim ? 0.3 : 1;
    die.dimmed = dim;
    die.materials.forEach((material, i) => {
      if (i < 12) material.color.setScalar(level);
      else material.color.copy(die.bevelColor).multiplyScalar(level);
      material.envMapIntensity = (i < 12 ? look.die.envIntensity : look.die.envIntensity * 1.15) * (dim ? 0.35 : 1);
      material.roughness = i < 12 ? look.die.roughness : look.die.bevelRoughness;
    });
  }

  function dull(die: DieBody): void {
    die.materials.forEach((material, i) => {
      material.envMapIntensity = (i < 12 ? look.die.envIntensity : look.die.envIntensity * 1.15) * ROLL_SHINE;
      material.roughness = ROLL_ROUGHNESS;
    });
  }

  return {
    make() {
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
      const die: DieBody = {
        mesh,
        materials,
        bevelColor: new THREE.Color(look.die.bevelColor),
        side: 'me',
        halo,
        dimmed: false,
        size: 1,
      };
      sideBevel(die);
      (materials[12] as THREE.MeshPhysicalMaterial).color.copy(die.bevelColor);
      return die;
    },

    setLook(next, nextFaceLook) {
      look = next;
      if (nextFaceLook !== faceLook) {
        const old = faceTextures;
        faceLook = nextFaceLook;
        faceTextures = makeFaceTextures(faceLook);
        disposeFaceTextures(old);
      }
    },

    setResultColor(color) {
      resultColor = color;
    },

    repaint(die, resting) {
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
      if (resting) setDim(die, die.dimmed);
      else dull(die);
    },

    setDim,
    dull,

    glow(die, face, strength, kind = null) {
      const color = kind === 'crit' ? look.die.emissive12 : kind === 'fumble' ? look.die.emissive1 : resultColor;
      die.materials.forEach((material, i) => {
        if (i >= 12) return;
        const lit = strength > 0 && i === face - 1;
        material.emissive.setHex(lit ? color : 0x000000);
        material.emissiveIntensity = lit ? strength : 0;
      });
    },

    setSide(die, side) {
      if (die.side === side) return;
      die.side = side;
      die.halo.material.color.setHex(SIDE_TINT[side]);
      sideBevel(die);
      (die.materials[12] as THREE.MeshPhysicalMaterial).color.copy(die.bevelColor).multiplyScalar(die.dimmed ? 0.3 : 1);
    },

    syncHalo(die) {
      const halo = die.halo;
      halo.visible = die.mesh.visible;
      if (!halo.visible) return;
      const lift = Math.max(0, die.mesh.position.y - model.restY * die.size);
      halo.position.set(die.mesh.position.x, HALO_Y, die.mesh.position.z);
      halo.scale.setScalar(HALO_SIZE * die.size);
      halo.material.opacity = HALO_OPACITY * haloStrength(die.dimmed, lift);
    },

    dispose() {
      disposeFaceTextures(faceTextures);
    },
  };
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
