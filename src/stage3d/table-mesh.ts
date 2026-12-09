import * as THREE from 'three';
import type { DieTheme } from './die-model.js';
import { FELT_X, FELT_Z } from './roll-path';
import { DEFAULT_SKIN } from './skins';
import type { SkinFile, TraySkin } from './skins';

/**
 * 판의 몸체입니다. 조명, 천, 둘레의 벽(쿠션), 벽 위의 선과 점을 장면에 올리고, 테마가 바뀌면 천의 그림과 벽의 재질을 바꿉니다.
 * 판의 모양은 모든 테마가 같습니다. 주사위와 굴림은 모릅니다.
 */

/* ---------- 판의 크기 (월드 단위. 주사위의 지름이 1.9쯤입니다). 천의 크기와 주사위가 갈 수 있는 끝은 roll-path.ts에 있습니다. ---------- */

export const RAIL_WIDTH = 0.38;
export const RAIL_TOP = 0.3;

/** 판의 몸체에서 판이 계속 만지는 것. 선(inlay)은 운과 액운, 연출이 칠하고, 천(felt)은 실패했을 때 잠깐 어두워집니다. */
export interface TableMesh {
  inlay: THREE.MeshBasicMaterial;
  felt: THREE.MeshStandardMaterial;
  /** 테마의 천 그림, 벽 재질, 점 색을 입힙니다. 예전 그림은 풀어 줍니다. 그림은 다 읽어 둔 것을 받습니다. */
  applySkin(skin: TraySkin, images: Map<SkinFile, ImageBitmap>): void;
  /** 테마마다 바뀌는 그림(천, 벽)을 풉니다. 나머지 자원은 만들 때 받은 own이 맡습니다. */
  dispose(): void;
}

export interface TableLights {
  ambient: THREE.AmbientLight;
  hemi: THREE.HemisphereLight;
  key: THREE.DirectionalLight;
  rim: THREE.DirectionalLight;
  accent: THREE.PointLight;
}

export function addLights(scene: THREE.Scene, config: DieTheme['lights']): TableLights {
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
export function setLights(lights: TableLights, config: DieTheme['lights']): void {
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
export function addTable(
  scene: THREE.Scene,
  own: <T extends { dispose(): void }>(thing: T) => T,
  anisotropy: number,
): TableMesh {
  const flat = (mesh: THREE.Mesh, y: number) => {
    mesh.rotation.x = -Math.PI / 2;
    mesh.position.y = y;
    scene.add(mesh);
    return mesh;
  };

  // 천: 가운데가 조금 밝고 가장자리가 어두운 남보랏빛. 벽이 가장자리를 덮습니다. 천의 그림은 테마마다 바뀌므로 판이 따로 풉니다.
  let feltTexture = floorTexture(DEFAULT_SKIN, null);
  feltTexture.anisotropy = anisotropy;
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

  let railTexture: THREE.Texture | null = null;

  return {
    inlay,
    felt: feltMaterial,

    applySkin(next, images) {
      const oldFelt = feltTexture;
      feltTexture = floorTexture(next, next.floor.image ? (images.get(next.floor.image) ?? null) : null);
      feltTexture.anisotropy = anisotropy;
      feltMaterial.map = feltTexture;
      feltMaterial.roughness = next.floor.roughness;
      feltMaterial.needsUpdate = true;
      oldFelt.dispose();

      const oldRail = railTexture;
      const railImage = next.rail.map ? images.get(next.rail.map) : undefined;
      railTexture = railImage ? railMap(railImage, next.rail.repeat ?? 0.3, anisotropy) : null;
      railMaterial.color.setHex(next.rail.color);
      railMaterial.roughness = next.rail.roughness;
      railMaterial.metalness = next.rail.metalness;
      railMaterial.envMapIntensity = next.rail.env;
      railMaterial.map = railTexture;
      railMaterial.needsUpdate = true;
      oldRail?.dispose();

      dotMaterial.color.setHex(next.dots ?? DEFAULT_SKIN.dots ?? 0xcfc8ee);
      dots.visible = next.dots !== null;
    },

    dispose() {
      feltTexture.dispose();
      railTexture?.dispose();
    },
  };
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
