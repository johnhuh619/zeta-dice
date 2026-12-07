import * as THREE from 'three';

const PHI = (1 + Math.sqrt(5)) / 2;
const INV_PHI = 1 / PHI;
const DIE_RADIUS = 0.94;
const BEVEL_INSET = 0.885;
const UV_PENTAGON_SCALE = 0.88;

// 마주 보는 두 면의 합이 항상 13이 되도록 인덱스 i(눈 i+1)와 11-i를 정반대 법선으로 배치
const RAW_FACE_NORMALS = [
  [0, 1, PHI],     // 1  ↔ 12
  [0, 1, -PHI],    // 2  ↔ 11
  [1, PHI, 0],     // 3  ↔ 10
  [-1, PHI, 0],    // 4  ↔ 9
  [PHI, 0, 1],     // 5  ↔ 8
  [PHI, 0, -1],    // 6  ↔ 7
  [-PHI, 0, 1],    // 7  ↔ 6
  [-PHI, 0, -1],   // 8  ↔ 5
  [1, -PHI, 0],    // 9  ↔ 4
  [-1, -PHI, 0],   // 10 ↔ 3
  [0, -1, PHI],    // 11 ↔ 2
  [0, -1, -PHI],   // 12 ↔ 1
];

// 정십이면체 꼭짓점 20개 (RAW_FACE_NORMALS의 정이십면체와 쌍대 관계)
const RAW_VERTICES = [
  [1, 1, 1], [1, 1, -1], [1, -1, 1], [1, -1, -1],
  [-1, 1, 1], [-1, 1, -1], [-1, -1, 1], [-1, -1, -1],
  [0, PHI, INV_PHI], [0, PHI, -INV_PHI], [0, -PHI, INV_PHI], [0, -PHI, -INV_PHI],
  [INV_PHI, 0, PHI], [INV_PHI, 0, -PHI], [-INV_PHI, 0, PHI], [-INV_PHI, 0, -PHI],
  [PHI, INV_PHI, 0], [PHI, -INV_PHI, 0], [-PHI, INV_PHI, 0], [-PHI, -INV_PHI, 0],
];

// 바닥(+Y 법선) 위에 정면으로 놓였을 때 숫자가 카메라 쪽에서 반듯하게 읽히도록 목표 기저 고정
const WORLD_U = new THREE.Vector3(1, 0, 0);
const WORLD_W = new THREE.Vector3(0, 0, -1);
const WORLD_N = new THREE.Vector3(0, 1, 0);
const WORLD_BASIS_MATRIX = new THREE.Matrix4().makeBasis(WORLD_U, WORLD_W, WORLD_N);

const CAMERA_ELEVATION = THREE.MathUtils.degToRad(68);
const CAMERA_FOV = 38;
const FIT_WORLD_WIDTH = 5.2;
const FIT_WORLD_HEIGHT = 5.2;

const THEME_CONFIGS = {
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
    },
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
    },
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
    },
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

function clampFace(face) {
  const n = Math.round(Number(face));
  if (!Number.isFinite(n)) return 12;
  return Math.max(1, Math.min(12, n));
}

function easeOutCubic(t) {
  return 1 - Math.pow(1 - t, 3);
}

function easeOutQuart(t) {
  return 1 - Math.pow(1 - t, 4);
}

function easeInOutCubic(t) {
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
}

// 결정적 의사난수: 텍스처 노이즈를 테마 전환 시에도 일관되게 유지
function mulberry32(seed) {
  let a = seed >>> 0;
  return function next() {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/**
 * 모서리가 깎인(베벨) 정십이면체 지오메트리와 각 면의 목표 회전 쿼터니언을 생성한다.
 * 기본 DodecahedronGeometry는 면별 UV 방향이 제각각이라 숫자가 기울거나 뒤집히므로 직접 조립한다.
 */
function buildBeveledDodecahedronData(radius) {
  const scale = radius / Math.sqrt(3);
  const verts = RAW_VERTICES.map(([x, y, z]) => new THREE.Vector3(x * scale, y * scale, z * scale));
  const rawVerts = RAW_VERTICES.map(([x, y, z]) => new THREE.Vector3(x, y, z));

  const positions = [];
  const normals = [];
  const uvs = [];
  const groups = [];

  const faceTargets = new Array(12);
  const faces = [];
  const halfEdges = new Map();
  const cornerBuckets = Array.from({ length: verts.length }, () => []);

  const pushTri = (a, b, c, nA, nB, nC, uvA, uvB, uvC, refOutward) => {
    const e1 = new THREE.Vector3().subVectors(b, a);
    const e2 = new THREE.Vector3().subVectors(c, a);
    const cross = new THREE.Vector3().crossVectors(e1, e2);
    if (cross.dot(refOutward) < 0) {
      [b, c] = [c, b];
      [nB, nC] = [nC, nB];
      [uvB, uvC] = [uvC, uvB];
    }
    positions.push(a.x, a.y, a.z, b.x, b.y, b.z, c.x, c.y, c.z);
    normals.push(nA.x, nA.y, nA.z, nB.x, nB.y, nB.z, nC.x, nC.y, nC.z);
    uvs.push(uvA[0], uvA[1], uvB[0], uvB[1], uvC[0], uvC[1]);
  };

  for (let f = 0; f < 12; f++) {
    const normal = new THREE.Vector3(...RAW_FACE_NORMALS[f]).normalize();

    // 쌍대 꼭짓점 중 현재 면에 속하는 5개를 내적으로 선별 (실제 값 1.376 vs 비인접 ≤ 0.325)
    const faceVertIds = [];
    for (let vi = 0; vi < rawVerts.length; vi++) {
      if (rawVerts[vi].dot(normal) > 1.0) {
        faceVertIds.push(vi);
      }
    }

    const center = new THREE.Vector3();
    for (const vi of faceVertIds) center.add(verts[vi]);
    center.divideScalar(faceVertIds.length);

    // 오각형 꼭짓점 하나를 위쪽(+W)으로 잡아, 아래쪽은 항상 평평한 변이 되게 정렬
    const apexVec = new THREE.Vector3().subVectors(verts[faceVertIds[0]], center);
    const wAxis = apexVec.clone().normalize();
    const uAxis = new THREE.Vector3().crossVectors(wAxis, normal).normalize();

    faceVertIds.sort((ia, ib) => {
      const da = new THREE.Vector3().subVectors(verts[ia], center);
      const db = new THREE.Vector3().subVectors(verts[ib], center);
      const angA = Math.atan2(da.dot(wAxis), da.dot(uAxis));
      const angB = Math.atan2(db.dot(wAxis), db.dot(uAxis));
      return angA - angB;
    });

    const insetPts = faceVertIds.map((vi) =>
      center.clone().lerp(verts[vi], BEVEL_INSET)
    );
    const insetRadius = insetPts[0].distanceTo(center);

    // 이 면의 로컬 기저(u, w, n)를 월드 목표 기저(WORLD_U, WORLD_W, WORLD_N)로 옮기는 정확한 회전
    const localBasis = new THREE.Matrix4().makeBasis(uAxis, wAxis, normal);
    const rotMatrix = new THREE.Matrix4().multiplyMatrices(
      WORLD_BASIS_MATRIX,
      localBasis.clone().transpose()
    );
    faceTargets[f] = new THREE.Quaternion().setFromRotationMatrix(rotMatrix);

    const startVertex = positions.length / 3;
    const faceUVs = insetPts.map((pt) => {
      const d = new THREE.Vector3().subVectors(pt, center);
      const lx = d.dot(uAxis);
      const ly = d.dot(wAxis);
      return [
        0.5 + (lx / (2 * insetRadius)) * UV_PENTAGON_SCALE,
        0.5 + (ly / (2 * insetRadius)) * UV_PENTAGON_SCALE,
      ];
    });

    for (let k = 1; k <= 3; k++) {
      pushTri(
        insetPts[0], insetPts[k], insetPts[k + 1],
        normal, normal, normal,
        faceUVs[0], faceUVs[k], faceUVs[k + 1],
        normal
      );
    }
    groups.push({ start: startVertex, count: 9, materialIndex: f });

    for (let k = 0; k < 5; k++) {
      const vi = faceVertIds[k];
      const vj = faceVertIds[(k + 1) % 5];
      const ptI = insetPts[k];
      const ptJ = insetPts[(k + 1) % 5];
      halfEdges.set(`${vi}_${vj}`, { vi, vj, ptI, ptJ, normal });
      cornerBuckets[vi].push(ptI);
    }

    faces.push({ normal, center });
  }

  // 모서리 베벨(30개 사각형) + 꼭짓점 삼각형(20개)을 13번째 머티리얼 그룹(인덱스 12)으로 묶음
  const bevelStart = positions.length / 3;
  const zeroUV = [0.5, 0.5];

  for (const edge of halfEdges.values()) {
    if (edge.vi > edge.vj) continue;
    const twin = halfEdges.get(`${edge.vj}_${edge.vi}`);
    if (!twin) continue;

    const bevelNormal = new THREE.Vector3().addVectors(edge.normal, twin.normal).normalize();
    const a1 = edge.ptI;
    const a2 = edge.ptJ;
    const b1 = twin.ptJ; // twin은 vj -> vi 방향이므로 ptJ가 vi 쪽
    const b2 = twin.ptI;

    pushTri(a1, b1, b2, bevelNormal, bevelNormal, bevelNormal, zeroUV, zeroUV, zeroUV, bevelNormal);
    pushTri(a1, b2, a2, bevelNormal, bevelNormal, bevelNormal, zeroUV, zeroUV, zeroUV, bevelNormal);
  }

  for (let vi = 0; vi < cornerBuckets.length; vi++) {
    const pts = cornerBuckets[vi];
    if (pts.length !== 3) continue;
    const cornerNormal = verts[vi].clone().normalize();
    pushTri(
      pts[0], pts[1], pts[2],
      cornerNormal, cornerNormal, cornerNormal,
      zeroUV, zeroUV, zeroUV,
      cornerNormal
    );
  }

  const bevelCount = positions.length / 3 - bevelStart;
  groups.push({ start: bevelStart, count: bevelCount, materialIndex: 12 });

  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geometry.setAttribute('normal', new THREE.Float32BufferAttribute(normals, 3));
  geometry.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  for (const g of groups) {
    geometry.addGroup(g.start, g.count, g.materialIndex);
  }

  const restY = faces[0].center.length();
  return { geometry, faceTargets, restY, circumRadius: radius };
}

function drawPentagonPath(ctx, cx, cy, r) {
  ctx.beginPath();
  for (let i = 0; i < 5; i++) {
    const angle = -Math.PI / 2 + (i * Math.PI * 2) / 5;
    const x = cx + Math.cos(angle) * r;
    const y = cy + Math.sin(angle) * r;
    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.closePath();
}

function createFaceTextures(themeKey, faceNumber, maxAnisotropy) {
  const cfg = THEME_CONFIGS[themeKey].die;
  const size = 512;
  const cx = size / 2;
  const cy = size / 2;
  const pentR = (size / 2) * UV_PENTAGON_SCALE;

  const colorCanvas = document.createElement('canvas');
  colorCanvas.width = size;
  colorCanvas.height = size;
  const ctx = colorCanvas.getContext('2d');

  // 배경 그라데이션
  const bgGrad = ctx.createRadialGradient(cx, cy - 36, 18, cx, cy, pentR * 1.12);
  bgGrad.addColorStop(0, cfg.baseBg[0]);
  bgGrad.addColorStop(1, cfg.baseBg[1]);
  ctx.fillStyle = bgGrad;
  ctx.fillRect(0, 0, size, size);

  // 테마별 미세 표면 질감
  const rand = mulberry32(faceNumber * 997 + themeKey.length * 131);
  if (themeKey === 'aether') {
    // 브러시드 메탈 결
    ctx.save();
    ctx.strokeStyle = cfg.noiseTint;
    ctx.lineWidth = 1;
    for (let i = 0; i < 180; i++) {
      const y = rand() * size;
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(size, y + (rand() - 0.5) * 14);
      ctx.stroke();
    }
    ctx.restore();
  } else {
    // 석재/레진 미세 입자 노이즈
    ctx.fillStyle = cfg.noiseTint;
    for (let i = 0; i < 240; i++) {
      const x = rand() * size;
      const y = rand() * size;
      const r = 0.8 + rand() * 2.2;
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // 오각형 가장자리 안쪽 음영으로 미묘한 입체 깊이감 추가
  ctx.save();
  drawPentagonPath(ctx, cx, cy, pentR * 0.99);
  ctx.strokeStyle = 'rgba(0, 0, 0, 0.34)';
  ctx.lineWidth = 18;
  ctx.stroke();
  ctx.restore();

  // 내곽 오각형 장식선
  ctx.save();
  drawPentagonPath(ctx, cx, cy, pentR * 0.84);
  if (faceNumber === 12) {
    ctx.strokeStyle = cfg.accent12Color;
    ctx.lineWidth = cfg.borderWidth + 1;
  } else if (faceNumber === 1) {
    ctx.strokeStyle = cfg.accent1Color;
    ctx.lineWidth = cfg.borderWidth + 0.5;
  } else {
    ctx.strokeStyle = cfg.borderColor;
    ctx.lineWidth = cfg.borderWidth;
  }
  ctx.stroke();

  if (themeKey === 'obsidian') {
    // 각 꼭짓점 안쪽에 작은 마름모 룬 포인트
    ctx.fillStyle = faceNumber === 12 ? cfg.accent12Color : faceNumber === 1 ? cfg.accent1Color : cfg.borderColor;
    for (let i = 0; i < 5; i++) {
      const ang = -Math.PI / 2 + (i * Math.PI * 2) / 5;
      const px = cx + Math.cos(ang) * pentR * 0.72;
      const py = cy + Math.sin(ang) * pentR * 0.72;
      ctx.beginPath();
      ctx.arc(px, py, 3.2, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (themeKey === 'velvet') {
    // 얇은 이중 내곽선으로 클래식 TRPG 주사위 분위기 강조
    drawPentagonPath(ctx, cx, cy, pentR * 0.78);
    ctx.strokeStyle = 'rgba(235, 200, 128, 0.22)';
    ctx.lineWidth = 1.5;
    ctx.stroke();
  } else if (themeKey === 'aether') {
    // 모서리 정밀 눈금
    ctx.strokeStyle = 'rgba(148, 224, 255, 0.45)';
    ctx.lineWidth = 2;
    for (let i = 0; i < 5; i++) {
      const ang = -Math.PI / 2 + (i * Math.PI * 2) / 5;
      const x1 = cx + Math.cos(ang) * pentR * 0.78;
      const y1 = cy + Math.sin(ang) * pentR * 0.78;
      const x2 = cx + Math.cos(ang) * pentR * 0.89;
      const y2 = cy + Math.sin(ang) * pentR * 0.89;
      ctx.beginPath();
      ctx.moveTo(x1, y1);
      ctx.lineTo(x2, y2);
      ctx.stroke();
    }
  }
  ctx.restore();

  // 12 / 1 전용 미세 문양
  if (faceNumber === 12) {
    ctx.save();
    ctx.fillStyle = cfg.accent12Color;
    ctx.translate(cx, cy - 92);
    ctx.beginPath();
    ctx.moveTo(0, -11);
    ctx.lineTo(3.5, -3.5);
    ctx.lineTo(11, 0);
    ctx.lineTo(3.5, 3.5);
    ctx.lineTo(0, 11);
    ctx.lineTo(-3.5, 3.5);
    ctx.lineTo(-11, 0);
    ctx.lineTo(-3.5, -3.5);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  } else if (faceNumber === 1) {
    ctx.save();
    ctx.strokeStyle = cfg.accent1Color;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(cx - 14, cy + 88);
    ctx.lineTo(cx, cy + 98);
    ctx.lineTo(cx + 14, cy + 88);
    ctx.stroke();
    ctx.restore();
  }

  // 숫자 렌더링 (6과 9는 혼동 방지를 위해 하단 구분선 추가)
  const label = String(faceNumber);
  const fontSize = label.length === 2 ? 142 : 162;
  const textY = cy + 12;

  ctx.save();
  ctx.font = `${cfg.fontWeight} ${fontSize}px ${cfg.fontFamily}`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.shadowColor = cfg.textShadow;
  ctx.shadowBlur = 12;
  ctx.shadowOffsetY = 3;
  ctx.fillStyle = faceNumber === 12 ? cfg.accent12Color : faceNumber === 1 ? cfg.accent1Color : cfg.textColor;
  ctx.fillText(label, cx, textY);

  if (faceNumber === 6 || faceNumber === 9) {
    ctx.shadowBlur = 0;
    ctx.fillRect(cx - 26, textY + 72, 52, 6);
  }
  ctx.restore();

  // 각인 범프맵 (숫자와 테두리가 미세하게 파인 느낌)
  const bumpCanvas = document.createElement('canvas');
  bumpCanvas.width = 256;
  bumpCanvas.height = 256;
  const bCtx = bumpCanvas.getContext('2d');
  bCtx.fillStyle = '#c8c8c8';
  bCtx.fillRect(0, 0, 256, 256);

  bCtx.save();
  drawPentagonPath(bCtx, 128, 128, (128) * UV_PENTAGON_SCALE * 0.84);
  bCtx.strokeStyle = '#606060';
  bCtx.lineWidth = 2.5;
  bCtx.stroke();
  bCtx.font = `${cfg.fontWeight} ${Math.round(fontSize * 0.5)}px ${cfg.fontFamily}`;
  bCtx.textAlign = 'center';
  bCtx.textBaseline = 'middle';
  bCtx.fillStyle = '#363636';
  bCtx.fillText(label, 128, 128 + 6);
  if (faceNumber === 6 || faceNumber === 9) {
    bCtx.fillRect(128 - 13, 128 + 39, 26, 3);
  }
  bCtx.restore();

  const colorTex = new THREE.CanvasTexture(colorCanvas);
  colorTex.colorSpace = THREE.SRGBColorSpace;
  colorTex.anisotropy = maxAnisotropy;

  const bumpTex = new THREE.CanvasTexture(bumpCanvas);
  bumpTex.anisotropy = maxAnisotropy;

  return { colorTex, bumpTex };
}

function createSoftGlowTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 128;
  canvas.height = 128;
  const ctx = canvas.getContext('2d');
  const grad = ctx.createRadialGradient(64, 64, 2, 64, 64, 64);
  grad.addColorStop(0, 'rgba(255, 255, 255, 1)');
  grad.addColorStop(0.28, 'rgba(255, 255, 255, 0.72)');
  grad.addColorStop(0.65, 'rgba(255, 255, 255, 0.16)');
  grad.addColorStop(1, 'rgba(255, 255, 255, 0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 128, 128);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createContactShadowTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  const grad = ctx.createRadialGradient(128, 128, 14, 128, 128, 124);
  grad.addColorStop(0, 'rgba(0, 0, 0, 0.82)');
  grad.addColorStop(0.45, 'rgba(0, 0, 0, 0.42)');
  grad.addColorStop(0.78, 'rgba(0, 0, 0, 0.1)');
  grad.addColorStop(1, 'rgba(0, 0, 0, 0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 256, 256);
  return new THREE.CanvasTexture(canvas);
}

/**
 * 외부 HDR 이미지 없이 금속·레진·석재의 하이라이트가 살아나도록 절차적 스튜디오 환경맵을 굽는다.
 */
function createProceduralEnvMap(renderer, themeKey) {
  const pmrem = new THREE.PMREMGenerator(renderer);
  const envScene = new THREE.Scene();
  envScene.background = new THREE.Color(0x0b0b0f);

  const panels =
    themeKey === 'velvet'
      ? [
          { pos: [0, 7, 2], rot: [Math.PI / 2.2, 0, 0], size: [8, 8], color: 0xffe6c2 },
          { pos: [-7, 3, -3], rot: [0, Math.PI / 2.6, 0], size: [6, 5], color: 0x7b92c7 },
          { pos: [7, 4, 1], rot: [0, -Math.PI / 2, 0], size: [5, 5], color: 0xdec196 },
        ]
      : themeKey === 'aether'
        ? [
            { pos: [0, 7, 1], rot: [Math.PI / 2, 0, 0], size: [9, 9], color: 0xe8f9ff },
            { pos: [-7, 3, -2], rot: [0, Math.PI / 2.2, 0], size: [6, 6], color: 0x56d4ff },
            { pos: [7, 2.5, 2], rot: [0, -Math.PI / 2.2, 0], size: [6, 5], color: 0x8a6bff },
          ]
        : [
            { pos: [0, 7, 2], rot: [Math.PI / 2.1, 0, 0], size: [8, 8], color: 0xebe8ff },
            { pos: [-7, 3, -3], rot: [0, Math.PI / 2.4, 0], size: [6, 6], color: 0x7a4dff },
            { pos: [7, 3, 2], rot: [0, -Math.PI / 2.2, 0], size: [5, 5], color: 0x4b4275 },
          ];

  const tempGeos = [];
  const tempMats = [];
  for (const p of panels) {
    const g = new THREE.PlaneGeometry(p.size[0], p.size[1]);
    const m = new THREE.MeshBasicMaterial({ color: p.color, side: THREE.DoubleSide });
    const mesh = new THREE.Mesh(g, m);
    mesh.position.set(...p.pos);
    mesh.rotation.set(...p.rot);
    envScene.add(mesh);
    tempGeos.push(g);
    tempMats.push(m);
  }

  const rt = pmrem.fromScene(envScene, 0.045);
  pmrem.dispose();
  tempGeos.forEach((g) => g.dispose());
  tempMats.forEach((m) => m.dispose());
  return rt;
}

/**
 * 시안별 주사위 판(바닥)을 생성한다.
 * 외곽 알파가 0으로 부드럽게 사라져 제타 배경(#0f0f10)과 경계선 없이 이어진다.
 */
function buildBoardGroup(themeKey, maxAnisotropy) {
  const group = new THREE.Group();
  const disposables = { geometries: [], materials: [], textures: [] };
  let runeOverlayMat = null;
  let orbitRingMesh = null;

  const track = (geo, mat, ...texs) => {
    if (geo) disposables.geometries.push(geo);
    if (mat) disposables.materials.push(mat);
    for (const t of texs) if (t) disposables.textures.push(t);
  };

  if (themeKey === 'obsidian') {
    // 1) 어두운 원형 석판 베이스 (방사형 알파 페이드)
    const size = 1024;
    const c = document.createElement('canvas');
    c.width = size;
    c.height = size;
    const ctx = c.getContext('2d');
    const cx = size / 2;
    const cy = size / 2;

    const grad = ctx.createRadialGradient(cx, cy, 40, cx, cy, 490);
    grad.addColorStop(0, 'rgba(34, 31, 46, 0.98)');
    grad.addColorStop(0.64, 'rgba(22, 20, 30, 0.96)');
    grad.addColorStop(0.76, 'rgba(17, 16, 22, 0.72)');
    grad.addColorStop(0.92, 'rgba(15, 15, 16, 0.12)');
    grad.addColorStop(1, 'rgba(15, 15, 16, 0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, size, size);

    // 미세한 돌판 질감 및 원형 각인
    const rand = mulberry32(4211);
    for (let i = 0; i < 600; i++) {
      const ang = rand() * Math.PI * 2;
      const rad = Math.sqrt(rand()) * 370;
      ctx.fillStyle = rand() > 0.5 ? 'rgba(140, 125, 200, 0.035)' : 'rgba(0, 0, 0, 0.14)';
      ctx.fillRect(cx + Math.cos(ang) * rad, cy + Math.sin(ang) * rad, 2 + rand() * 3, 2);
    }

    ctx.strokeStyle = 'rgba(255, 255, 255, 0.06)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(cx, cy, 355, 0, Math.PI * 2);
    ctx.stroke();

    const baseTex = new THREE.CanvasTexture(c);
    baseTex.colorSpace = THREE.SRGBColorSpace;
    baseTex.anisotropy = maxAnisotropy;

    const baseGeo = new THREE.PlaneGeometry(5.0, 5.0);
    const baseMat = new THREE.MeshStandardMaterial({
      map: baseTex,
      transparent: true,
      roughness: 0.84,
      metalness: 0.14,
      depthWrite: false,
    });
    const baseMesh = new THREE.Mesh(baseGeo, baseMat);
    baseMesh.rotation.x = -Math.PI / 2;
    baseMesh.receiveShadow = true;
    group.add(baseMesh);
    track(baseGeo, baseMat, baseTex);

    // 2) 발광 보라 룬 원진 오버레이 (12 / 1 연출 시 색과 밝기 변화)
    const rc = document.createElement('canvas');
    rc.width = 1024;
    rc.height = 1024;
    const rCtx = rc.getContext('2d');
    rCtx.strokeStyle = 'rgba(255, 255, 255, 0.85)';
    rCtx.lineWidth = 2.5;
    rCtx.beginPath();
    rCtx.arc(cx, cy, 345, 0, Math.PI * 2);
    rCtx.stroke();

    rCtx.lineWidth = 1.6;
    rCtx.strokeStyle = 'rgba(255, 255, 255, 0.52)';
    rCtx.beginPath();
    rCtx.arc(cx, cy, 324, 0, Math.PI * 2);
    rCtx.stroke();

    rCtx.beginPath();
    rCtx.arc(cx, cy, 224, 0, Math.PI * 2);
    rCtx.stroke();

    // 12방위 눈금 + 작은 룬 마크
    for (let i = 0; i < 12; i++) {
      const a = (i * Math.PI * 2) / 12 - Math.PI / 2;
      const x1 = cx + Math.cos(a) * 324;
      const y1 = cy + Math.sin(a) * 324;
      const x2 = cx + Math.cos(a) * 356;
      const y2 = cy + Math.sin(a) * 356;
      rCtx.lineWidth = i % 3 === 0 ? 3 : 1.6;
      rCtx.beginPath();
      rCtx.moveTo(x1, y1);
      rCtx.lineTo(x2, y2);
      rCtx.stroke();

      const dx = cx + Math.cos(a) * 292;
      const dy = cy + Math.sin(a) * 292;
      rCtx.fillStyle = 'rgba(255, 255, 255, 0.65)';
      rCtx.beginPath();
      rCtx.arc(dx, dy, i % 3 === 0 ? 4.2 : 2.4, 0, Math.PI * 2);
      rCtx.fill();
    }

    // 12각형 미세 기하학 연결선
    rCtx.strokeStyle = 'rgba(255, 255, 255, 0.16)';
    rCtx.lineWidth = 1.4;
    rCtx.beginPath();
    for (let i = 0; i <= 12; i++) {
      const a = (i * Math.PI * 2) / 12 - Math.PI / 2;
      const x = cx + Math.cos(a) * 324;
      const y = cy + Math.sin(a) * 324;
      if (i === 0) rCtx.moveTo(x, y);
      else rCtx.lineTo(x, y);
    }
    rCtx.stroke();

    const runeTex = new THREE.CanvasTexture(rc);
    runeTex.colorSpace = THREE.SRGBColorSpace;
    runeTex.anisotropy = maxAnisotropy;

    const runeGeo = new THREE.PlaneGeometry(4.85, 4.85);
    runeOverlayMat = new THREE.MeshBasicMaterial({
      map: runeTex,
      color: new THREE.Color(0x7c54ff),
      transparent: true,
      opacity: 0.42,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const runeMesh = new THREE.Mesh(runeGeo, runeOverlayMat);
    runeMesh.rotation.x = -Math.PI / 2;
    runeMesh.position.y = 0.004;
    group.add(runeMesh);
    track(runeGeo, runeOverlayMat, runeTex);
  } else if (themeKey === 'velvet') {
    // 1) 부드러운 바깥 접지 그림자 (여백과 자연스럽게 융합)
    const shCanvas = document.createElement('canvas');
    shCanvas.width = 512;
    shCanvas.height = 512;
    const sCtx = shCanvas.getContext('2d');
    const sGrad = sCtx.createRadialGradient(256, 256, 120, 256, 256, 252);
    sGrad.addColorStop(0, 'rgba(0, 0, 0, 0.72)');
    sGrad.addColorStop(0.75, 'rgba(0, 0, 0, 0.34)');
    sGrad.addColorStop(1, 'rgba(0, 0, 0, 0)');
    sCtx.fillStyle = sGrad;
    sCtx.fillRect(0, 0, 512, 512);
    const shTex = new THREE.CanvasTexture(shCanvas);

    const shGeo = new THREE.PlaneGeometry(5.1, 5.1);
    const shMat = new THREE.MeshBasicMaterial({
      map: shTex,
      transparent: true,
      depthWrite: false,
    });
    const shMesh = new THREE.Mesh(shGeo, shMat);
    shMesh.rotation.x = -Math.PI / 2;
    shMesh.position.y = -0.008;
    group.add(shMesh);
    track(shGeo, shMat, shTex);

    // 2) 팔각형 펠트 매트 (미세한 직조 섬유 질감 + 금선 인레이)
    const fc = document.createElement('canvas');
    fc.width = 1024;
    fc.height = 1024;
    const fCtx = fc.getContext('2d');
    const cx = 512;
    const cy = 512;
    const feltGrad = fCtx.createRadialGradient(cx, cy, 30, cx, cy, 460);
    feltGrad.addColorStop(0, '#1e2531');
    feltGrad.addColorStop(0.75, '#151a24');
    feltGrad.addColorStop(1, '#0e1118');
    fCtx.fillStyle = feltGrad;
    fCtx.fillRect(0, 0, 1024, 1024);

    // 펠트 직조 미세 섬유
    const rand = mulberry32(8831);
    for (let i = 0; i < 3200; i++) {
      const x = rand() * 1024;
      const y = rand() * 1024;
      const len = 3 + rand() * 7;
      const ang = rand() * Math.PI * 2;
      fCtx.strokeStyle = rand() > 0.5 ? 'rgba(255, 240, 215, 0.025)' : 'rgba(0, 0, 0, 0.12)';
      fCtx.lineWidth = 1;
      fCtx.beginPath();
      fCtx.moveTo(x, y);
      fCtx.lineTo(x + Math.cos(ang) * len, y + Math.sin(ang) * len);
      fCtx.stroke();
    }

    const feltTex = new THREE.CanvasTexture(fc);
    feltTex.colorSpace = THREE.SRGBColorSpace;
    feltTex.anisotropy = maxAnisotropy;

    const feltGeo = new THREE.CircleGeometry(2.02, 8);
    const feltMat = new THREE.MeshStandardMaterial({
      map: feltTex,
      roughness: 0.94,
      metalness: 0.04,
    });
    const feltMesh = new THREE.Mesh(feltGeo, feltMat);
    feltMesh.rotation.x = -Math.PI / 2;
    feltMesh.rotation.z = Math.PI / 8;
    feltMesh.receiveShadow = true;
    group.add(feltMesh);
    track(feltGeo, feltMat, feltTex);

    // 3) 3D 입체 팔각 가죽/흑단 트레이 테두리
    const makeOctagonPath = (r) => {
      const pts = [];
      for (let i = 0; i < 8; i++) {
        const a = Math.PI / 8 + (i * Math.PI * 2) / 8;
        pts.push(new THREE.Vector2(Math.cos(a) * r, Math.sin(a) * r));
      }
      return pts;
    };

    const rimShape = new THREE.Shape(makeOctagonPath(2.16));
    const rimHole = new THREE.Path(makeOctagonPath(1.94).reverse());
    rimShape.holes.push(rimHole);

    const rimGeo = new THREE.ExtrudeGeometry(rimShape, {
      depth: 0.14,
      bevelEnabled: true,
      bevelThickness: 0.03,
      bevelSize: 0.025,
      bevelSegments: 2,
    });
    const rimMat = new THREE.MeshStandardMaterial({
      color: 0x1b1817,
      roughness: 0.56,
      metalness: 0.18,
    });
    const rimMesh = new THREE.Mesh(rimGeo, rimMat);
    rimMesh.rotation.x = -Math.PI / 2;
    rimMesh.position.y = -0.01;
    rimMesh.castShadow = true;
    rimMesh.receiveShadow = true;
    group.add(rimMesh);
    track(rimGeo, rimMat);

    // 4) 안쪽 금선 인레이 (12 / 1 연출에 반응)
    const gc = document.createElement('canvas');
    gc.width = 512;
    gc.height = 512;
    const gCtx = gc.getContext('2d');
    gCtx.strokeStyle = 'rgba(255, 255, 255, 0.9)';
    gCtx.lineWidth = 3;
    gCtx.beginPath();
    for (let i = 0; i <= 8; i++) {
      const a = Math.PI / 8 + (i * Math.PI * 2) / 8;
      const x = 256 + Math.cos(a) * 214;
      const y = 256 + Math.sin(a) * 214;
      if (i === 0) gCtx.moveTo(x, y);
      else gCtx.lineTo(x, y);
    }
    gCtx.stroke();

    gCtx.strokeStyle = 'rgba(255, 255, 255, 0.35)';
    gCtx.lineWidth = 1.5;
    gCtx.beginPath();
    gCtx.arc(256, 256, 138, 0, Math.PI * 2);
    gCtx.stroke();

    const goldTex = new THREE.CanvasTexture(gc);
    goldTex.colorSpace = THREE.SRGBColorSpace;
    const goldGeo = new THREE.PlaneGeometry(4.1, 4.1);
    runeOverlayMat = new THREE.MeshBasicMaterial({
      map: goldTex,
      color: new THREE.Color(0xdcb468),
      transparent: true,
      opacity: 0.42,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const goldMesh = new THREE.Mesh(goldGeo, runeOverlayMat);
    goldMesh.rotation.x = -Math.PI / 2;
    goldMesh.position.y = 0.004;
    group.add(goldMesh);
    track(goldGeo, runeOverlayMat, goldTex);
  } else {
    // aether: 실체 쟁반 대신 어두운 유리 반사판 + 정밀한 성운 궤도 고리
    const sc = document.createElement('canvas');
    sc.width = 1024;
    sc.height = 1024;
    const ctx = sc.getContext('2d');
    const cx = 512;
    const cy = 512;

    const grad = ctx.createRadialGradient(cx, cy, 18, cx, cy, 485);
    grad.addColorStop(0, 'rgba(32, 46, 70, 0.78)');
    grad.addColorStop(0.45, 'rgba(22, 24, 42, 0.56)');
    grad.addColorStop(0.78, 'rgba(15, 16, 22, 0.22)');
    grad.addColorStop(1, 'rgba(15, 15, 16, 0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 1024, 1024);

    // 미세한 별먼지 점묘
    const rand = mulberry32(1907);
    for (let i = 0; i < 160; i++) {
      const ang = rand() * Math.PI * 2;
      const rad = 40 + Math.sqrt(rand()) * 370;
      const alpha = 0.1 + rand() * 0.35;
      ctx.fillStyle = `rgba(170, 232, 255, ${alpha.toFixed(2)})`;
      ctx.beginPath();
      ctx.arc(cx + Math.cos(ang) * rad, cy + Math.sin(ang) * rad, 0.9 + rand() * 1.6, 0, Math.PI * 2);
      ctx.fill();
    }

    const glassTex = new THREE.CanvasTexture(sc);
    glassTex.colorSpace = THREE.SRGBColorSpace;
    glassTex.anisotropy = maxAnisotropy;

    const glassGeo = new THREE.PlaneGeometry(5.1, 5.1);
    const glassMat = new THREE.MeshStandardMaterial({
      map: glassTex,
      transparent: true,
      roughness: 0.32,
      metalness: 0.42,
      depthWrite: false,
    });
    const glassMesh = new THREE.Mesh(glassGeo, glassMat);
    glassMesh.rotation.x = -Math.PI / 2;
    glassMesh.receiveShadow = true;
    group.add(glassMesh);
    track(glassGeo, glassMat, glassTex);

    // 정밀 궤도 링 (12 / 1 연출 시 회전 및 색상 변화)
    const oc = document.createElement('canvas');
    oc.width = 1024;
    oc.height = 1024;
    const oCtx = oc.getContext('2d');

    oCtx.strokeStyle = 'rgba(255, 255, 255, 0.85)';
    oCtx.lineWidth = 2.2;
    oCtx.beginPath();
    oCtx.arc(cx, cy, 352, 0, Math.PI * 2);
    oCtx.stroke();

    // 점선 궤도호
    oCtx.save();
    oCtx.setLineDash([28, 18]);
    oCtx.strokeStyle = 'rgba(255, 255, 255, 0.45)';
    oCtx.lineWidth = 1.6;
    oCtx.beginPath();
    oCtx.arc(cx, cy, 386, 0, Math.PI * 2);
    oCtx.stroke();
    oCtx.restore();

    // 안쪽 얇은 원
    oCtx.strokeStyle = 'rgba(255, 255, 255, 0.35)';
    oCtx.lineWidth = 1.4;
    oCtx.beginPath();
    oCtx.arc(cx, cy, 240, 0, Math.PI * 2);
    oCtx.stroke();

    // 60개 세밀 눈금 + 12개 주 눈금
    for (let i = 0; i < 60; i++) {
      const a = (i * Math.PI * 2) / 60 - Math.PI / 2;
      const major = i % 5 === 0;
      const r1 = major ? 334 : 344;
      const r2 = major ? 364 : 356;
      oCtx.strokeStyle = major ? 'rgba(255, 255, 255, 0.88)' : 'rgba(255, 255, 255, 0.3)';
      oCtx.lineWidth = major ? 2.6 : 1.2;
      oCtx.beginPath();
      oCtx.moveTo(cx + Math.cos(a) * r1, cy + Math.sin(a) * r1);
      oCtx.lineTo(cx + Math.cos(a) * r2, cy + Math.sin(a) * r2);
      oCtx.stroke();
    }

    const orbitTex = new THREE.CanvasTexture(oc);
    orbitTex.colorSpace = THREE.SRGBColorSpace;
    orbitTex.anisotropy = maxAnisotropy;

    const orbitGeo = new THREE.PlaneGeometry(4.95, 4.95);
    runeOverlayMat = new THREE.MeshBasicMaterial({
      map: orbitTex,
      color: new THREE.Color(0x6bdcff),
      transparent: true,
      opacity: 0.48,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    orbitRingMesh = new THREE.Mesh(orbitGeo, runeOverlayMat);
    orbitRingMesh.rotation.x = -Math.PI / 2;
    orbitRingMesh.position.y = 0.005;
    group.add(orbitRingMesh);
    track(orbitGeo, runeOverlayMat, orbitTex);
  }

  return { group, disposables, runeOverlayMat, orbitRingMesh };
}

// 컵 시안: dice-stage/stage.js 를 복사해 "컵에 담아 흔들다가 놓으면 쏟아지는" 조작을 더했다.
// callbacks: onRattle({strength, kind, count, energy}) · onPour() · onBounce(index, face) · onSettle(face)
export function createDiceStage(container, { theme = 'obsidian', callbacks = {} } = {}) {
  if (!container) {
    throw new Error('createDiceStage requires a valid container element.');
  }

  let currentTheme = THEME_CONFIGS[theme] ? theme : 'obsidian';
  let currentFace = 12;
  let disposed = false;
  let rafId = null;
  let activeRoll = null;

  // 투명 캔버스 + 바닥 방사형 페이드 조합으로 ACES 톤매핑에 의한 배경색 어긋남을 원천 차단
  const renderer = new THREE.WebGLRenderer({
    antialias: true,
    alpha: true,
    powerPreference: 'high-performance',
  });
  renderer.setClearColor(0x000000, 0);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.domElement.style.display = 'block';
  renderer.domElement.style.width = '100%';
  renderer.domElement.style.height = '100%';
  container.appendChild(renderer.domElement);

  const maxAnisotropy = Math.min(4, renderer.capabilities.getMaxAnisotropy());
  const scene = new THREE.Scene();

  const camera = new THREE.PerspectiveCamera(CAMERA_FOV, 1, 0.5, 80);
  const baseCameraPos = new THREE.Vector3(0, 12, 5);
  const lookAtTarget = new THREE.Vector3(0, 0.08, 0);

  // 조명 세팅
  const ambientLight = new THREE.AmbientLight(0xffffff, 0.8);
  const hemiLight = new THREE.HemisphereLight(0xffffff, 0x111111, 0.6);
  const keyLight = new THREE.DirectionalLight(0xffffff, 2.3);
  keyLight.castShadow = true;
  keyLight.shadow.mapSize.set(1024, 1024);
  keyLight.shadow.camera.near = 1;
  keyLight.shadow.camera.far = 22;
  keyLight.shadow.camera.left = -3.4;
  keyLight.shadow.camera.right = 3.4;
  keyLight.shadow.camera.top = 3.4;
  keyLight.shadow.camera.bottom = -3.4;
  keyLight.shadow.bias = -0.0005;
  keyLight.shadow.radius = 3;

  const rimLight = new THREE.DirectionalLight(0x6f42ff, 2.0);
  const accentLight = new THREE.PointLight(0x5b2bf0, 0.9, 9, 1.8);

  scene.add(ambientLight, hemiLight, keyLight, rimLight, accentLight);

  // 정십이면체 지오메트리 (1회 생성 후 테마 전환 시 머티리얼만 교체)
  const d12Data = buildBeveledDodecahedronData(DIE_RADIUS);
  const dieMesh = new THREE.Mesh(d12Data.geometry, []);
  dieMesh.castShadow = true;
  dieMesh.receiveShadow = false;
  dieMesh.position.set(0, d12Data.restY, 0);
  dieMesh.quaternion.copy(d12Data.faceTargets[currentFace - 1]);
  scene.add(dieMesh);

  // 접지 그림자 데칼 (공중 체공 중 높이감을 선명하게 전달)
  const contactShadowTex = createContactShadowTexture();
  const contactShadowGeo = new THREE.PlaneGeometry(2.15, 2.15);
  const contactShadowMat = new THREE.MeshBasicMaterial({
    map: contactShadowTex,
    transparent: true,
    opacity: 0.56,
    depthWrite: false,
  });
  const contactShadowMesh = new THREE.Mesh(contactShadowGeo, contactShadowMat);
  contactShadowMesh.rotation.x = -Math.PI / 2;
  contactShadowMesh.position.set(0, 0.002, 0);
  scene.add(contactShadowMesh);

  // 1 / 12 특수 연출용 공유 오브젝트 (미리 할당해 굴림 중 GC 부담 제거)
  const glowTex = createSoftGlowTexture();

  const floorGlowGeo = new THREE.PlaneGeometry(3.8, 3.8);
  const floorGlowMat = new THREE.MeshBasicMaterial({
    map: glowTex,
    color: 0x8d63ff,
    transparent: true,
    opacity: 0,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
  const floorGlowMesh = new THREE.Mesh(floorGlowGeo, floorGlowMat);
  floorGlowMesh.rotation.x = -Math.PI / 2;
  floorGlowMesh.position.y = 0.008;
  scene.add(floorGlowMesh);

  const shockRings = [0, 1].map(() => {
    const g = new THREE.RingGeometry(0.82, 0.96, 64);
    const m = new THREE.MeshBasicMaterial({
      color: 0xffffff,
      transparent: true,
      opacity: 0,
      side: THREE.DoubleSide,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const mesh = new THREE.Mesh(g, m);
    mesh.rotation.x = -Math.PI / 2;
    mesh.position.y = 0.012;
    mesh.visible = false;
    scene.add(mesh);
    return { geo: g, mat: m, mesh };
  });

  const MAX_PARTICLES = 72;
  const particlePositions = new Float32Array(MAX_PARTICLES * 3);
  const particleColors = new Float32Array(MAX_PARTICLES * 3);
  const particleSeeds = Array.from({ length: MAX_PARTICLES }, () => ({
    angle: 0,
    speed: 0,
    upSpeed: 0,
    radius: 0,
    swirl: 0,
    delay: 0,
  }));
  const particleGeo = new THREE.BufferGeometry();
  particleGeo.setAttribute('position', new THREE.BufferAttribute(particlePositions, 3));
  particleGeo.setAttribute('color', new THREE.BufferAttribute(particleColors, 3));
  const particleMat = new THREE.PointsMaterial({
    size: 0.24,
    map: glowTex,
    vertexColors: true,
    transparent: true,
    opacity: 0,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    sizeAttenuation: true,
  });
  const particlePoints = new THREE.Points(particleGeo, particleMat);
  particlePoints.visible = false;
  scene.add(particlePoints);

  // 동적 테마 자원 추적
  let envRT = null;
  let boardState = null;
  let dieMaterials = [];
  let dieTextures = [];
  let baseRuneColor = new THREE.Color(0x7c54ff);
  let baseRuneOpacity = 0.42;

  function disposeDieAssets() {
    for (const m of dieMaterials) m.dispose();
    for (const t of dieTextures) t.dispose();
    dieMaterials = [];
    dieTextures = [];
  }

  function disposeBoardAssets() {
    if (!boardState) return;
    scene.remove(boardState.group);
    for (const g of boardState.disposables.geometries) g.dispose();
    for (const m of boardState.disposables.materials) m.dispose();
    for (const t of boardState.disposables.textures) t.dispose();
    boardState = null;
  }

  function applyTheme(themeKey) {
    currentTheme = THEME_CONFIGS[themeKey] ? themeKey : 'obsidian';
    const cfg = THEME_CONFIGS[currentTheme];

    renderer.toneMappingExposure = cfg.exposure;

    if (envRT) {
      envRT.dispose();
      envRT = null;
    }
    envRT = createProceduralEnvMap(renderer, currentTheme);
    scene.environment = envRT.texture;

    // 조명 적용
    ambientLight.color.setHex(cfg.lights.ambient[0]);
    ambientLight.intensity = cfg.lights.ambient[1];
    hemiLight.color.setHex(cfg.lights.hemi[0]);
    hemiLight.groundColor.setHex(cfg.lights.hemi[1]);
    hemiLight.intensity = cfg.lights.hemi[2];
    keyLight.color.setHex(cfg.lights.key[0]);
    keyLight.intensity = cfg.lights.key[1];
    keyLight.position.set(...cfg.lights.key[2]);
    rimLight.color.setHex(cfg.lights.rim[0]);
    rimLight.intensity = cfg.lights.rim[1];
    rimLight.position.set(...cfg.lights.rim[2]);
    accentLight.color.setHex(cfg.lights.accent[0]);
    accentLight.intensity = cfg.lights.accent[1];
    accentLight.position.set(...cfg.lights.accent[2]);

    // 주사위 12면 + 베벨 머티리얼 생성
    disposeDieAssets();
    const mats = [];
    for (let i = 0; i < 12; i++) {
      const { colorTex, bumpTex } = createFaceTextures(currentTheme, i + 1, maxAnisotropy);
      dieTextures.push(colorTex, bumpTex);
      mats.push(
        new THREE.MeshPhysicalMaterial({
          map: colorTex,
          bumpMap: bumpTex,
          bumpScale: 0.018,
          roughness: cfg.die.roughness,
          metalness: cfg.die.metalness,
          clearcoat: cfg.die.clearcoat,
          clearcoatRoughness: cfg.die.clearcoatRoughness,
          envMapIntensity: cfg.die.envIntensity,
          emissive: new THREE.Color(0x000000),
          emissiveIntensity: 0,
        })
      );
    }
    // 인덱스 12: 모서리 베벨 전용 재질
    mats.push(
      new THREE.MeshPhysicalMaterial({
        color: cfg.die.bevelColor,
        roughness: cfg.die.bevelRoughness,
        metalness: cfg.die.bevelMetalness,
        clearcoat: cfg.die.clearcoat * 0.6,
        clearcoatRoughness: cfg.die.clearcoatRoughness,
        envMapIntensity: cfg.die.envIntensity * 1.15,
      })
    );
    dieMaterials = mats;
    dieMesh.material = dieMaterials;

    applyCupTheme(currentTheme);

    // 판 교체
    disposeBoardAssets();
    boardState = buildBoardGroup(currentTheme, maxAnisotropy);
    scene.add(boardState.group);

    if (boardState.runeOverlayMat) {
      baseRuneColor.copy(boardState.runeOverlayMat.color);
      baseRuneOpacity = boardState.runeOverlayMat.opacity;
    }

    if (activeRoll) {
      if (activeRoll.face === 12 || activeRoll.face === 1) {
        prepareParticles(activeRoll.face === 12);
      }
      activeRoll.orbitStartRot = boardState.orbitRingMesh ? boardState.orbitRingMesh.rotation.z : 0;
    } else {
      resetVisualEffectsForIdle(currentFace);
    }
  }

  function resetVisualEffectsForIdle(face) {
    const cfg = THEME_CONFIGS[currentTheme];
    camera.position.copy(baseCameraPos);
    camera.lookAt(lookAtTarget);

    // 조명 기본값 복원
    keyLight.intensity = cfg.lights.key[1];
    rimLight.color.setHex(cfg.lights.rim[0]);
    rimLight.intensity = cfg.lights.rim[1];
    accentLight.color.setHex(cfg.lights.accent[0]);
    accentLight.intensity = cfg.lights.accent[1];

    // 주사위 발광 초기화 (12나 1이면 아주 은은한 잔광만 남김)
    for (let i = 0; i < 12; i++) {
      if (dieMaterials[i]) {
        dieMaterials[i].emissive.setHex(0x000000);
        dieMaterials[i].emissiveIntensity = 0;
      }
    }

    floorGlowMesh.position.set(dieMesh.position.x, 0.008, dieMesh.position.z);

    if (face === 12 && dieMaterials[11]) {
      dieMaterials[11].emissive.setHex(cfg.die.emissive12);
      dieMaterials[11].emissiveIntensity = 0.22;
      floorGlowMat.color.setHex(cfg.fx.critSuccessColor);
      floorGlowMat.opacity = 0.24;
      floorGlowMesh.scale.setScalar(1.05);
      if (boardState?.runeOverlayMat) {
        boardState.runeOverlayMat.color.setHex(cfg.fx.critSuccessColor);
        boardState.runeOverlayMat.opacity = Math.min(0.76, baseRuneOpacity + 0.22);
      }
    } else if (face === 1 && dieMaterials[0]) {
      dieMaterials[0].emissive.setHex(cfg.die.emissive1);
      dieMaterials[0].emissiveIntensity = 0.26;
      floorGlowMat.color.setHex(cfg.fx.critFailColor);
      floorGlowMat.opacity = 0.2;
      floorGlowMesh.scale.setScalar(0.92);
      if (boardState?.runeOverlayMat) {
        boardState.runeOverlayMat.color.setHex(cfg.fx.critFailColor);
        boardState.runeOverlayMat.opacity = Math.min(0.68, baseRuneOpacity + 0.16);
      }
    } else {
      floorGlowMat.opacity = 0;
      if (boardState?.runeOverlayMat) {
        boardState.runeOverlayMat.color.copy(baseRuneColor);
        boardState.runeOverlayMat.opacity = baseRuneOpacity;
      }
    }

    for (const r of shockRings) {
      r.mesh.visible = false;
      r.mat.opacity = 0;
    }
    particlePoints.visible = false;
    particleMat.opacity = 0;
  }

  function updateContactShadow(x, y, z) {
    const heightAbove = Math.max(0, y - d12Data.restY);
    const scale = 1 + heightAbove * 0.28;
    const opacity = Math.max(0.14, 0.58 - heightAbove * 0.16);
    contactShadowMesh.position.set(x, 0.002, z);
    contactShadowMesh.scale.set(scale, scale, 1);
    contactShadowMat.opacity = opacity;
  }

  function renderOnce() {
    if (disposed) return;
    renderer.render(scene, camera);
  }

  // 세로 비율(400×화면높이)에서도 판이 좌우로 잘리지 않도록 카메라 거리를 자동 보정
  function fitCamera(width, height) {
    const safeW = Math.max(1, width);
    const safeH = Math.max(1, height);
    const aspect = safeW / safeH;

    camera.aspect = aspect;
    camera.fov = CAMERA_FOV;
    camera.updateProjectionMatrix();

    const halfV = Math.tan(THREE.MathUtils.degToRad(CAMERA_FOV) / 2);
    const halfH = halfV * aspect;
    const distForW = (FIT_WORLD_WIDTH / 2) / halfH;
    const distForH = (FIT_WORLD_HEIGHT / 2) / halfV;
    const dist = Math.max(distForW, distForH);

    baseCameraPos.set(
      0,
      dist * Math.sin(CAMERA_ELEVATION),
      dist * Math.cos(CAMERA_ELEVATION)
    );
    camera.position.copy(baseCameraPos);
    camera.lookAt(lookAtTarget);
  }

  function resize() {
    if (disposed) return;
    const width = container.clientWidth || 400;
    const height = container.clientHeight || 600;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    renderer.setPixelRatio(dpr);
    renderer.setSize(width, height, false);
    fitCamera(width, height);
    renderOnce();
  }

  function stopLoop() {
    if (rafId !== null) {
      cancelAnimationFrame(rafId);
      rafId = null;
    }
  }

  function finishActiveRoll(skipped) {
    if (!activeRoll) return;
    const rollState = activeRoll;
    activeRoll = null;
    stopLoop();
    hideCup();

    currentFace = rollState.face;
    dieMesh.position.set(rollState.endPos.x, d12Data.restY, rollState.endPos.z);
    dieMesh.quaternion.copy(rollState.targetQuat);
    updateContactShadow(rollState.endPos.x, d12Data.restY, rollState.endPos.z);
    resetVisualEffectsForIdle(currentFace);
    renderOnce();

    rollState.resolve({ face: currentFace, skipped });
  }

  function prepareParticles(isSuccess) {
    const cfg = THEME_CONFIGS[currentTheme].fx;
    const c1 = new THREE.Color(isSuccess ? cfg.critSuccessColor : cfg.critFailColor);
    const c2 = new THREE.Color(isSuccess ? cfg.critSuccessSub : cfg.critFailSub);
    const tmpColor = new THREE.Color();

    for (let i = 0; i < MAX_PARTICLES; i++) {
      const seed = particleSeeds[i];
      seed.angle = (i / MAX_PARTICLES) * Math.PI * 2 + (Math.random() - 0.5) * 0.4;
      seed.speed = isSuccess ? 0.65 + Math.random() * 1.35 : 0.9 + Math.random() * 1.45;
      seed.upSpeed = isSuccess ? 1.15 + Math.random() * 1.75 : 0.12 + Math.random() * 0.35;
      seed.radius = 0.28 + Math.random() * 0.35;
      seed.swirl = (Math.random() > 0.5 ? 1 : -1) * (0.9 + Math.random() * 1.4);
      seed.delay = Math.random() * 0.16;

      tmpColor.copy(c1).lerp(c2, Math.random() * 0.65);
      particleColors[i * 3] = tmpColor.r;
      particleColors[i * 3 + 1] = tmpColor.g;
      particleColors[i * 3 + 2] = tmpColor.b;
    }
    particleGeo.attributes.color.needsUpdate = true;
    particleMat.size = isSuccess ? 0.25 : 0.22;
  }

  // 포물선 2회 바운스 + 미세 안착 궤적 계산
  function evaluatePosition(rollState, u) {
    const { startPos, bounce1Pos, bounce2Pos, endPos } = rollState;
    const restY = d12Data.restY;
    const cornerLift = (d12Data.circumRadius - restY) * 0.52;
    const pos = rollState.tmpPos;

    if (u < 0.42) {
      // 판 바깥(왼쪽 채팅 칸 방향)에서 날아와 첫 착지
      const p = u / 0.42;
      pos.x = THREE.MathUtils.lerp(startPos.x, bounce1Pos.x, p);
      pos.z = THREE.MathUtils.lerp(startPos.z, bounce1Pos.z, p);
      const baseH = THREE.MathUtils.lerp(startPos.y, restY + cornerLift, p * p);
      const arc = Math.sin(p * Math.PI) * 0.95;
      pos.y = baseH + arc;
    } else if (u < 0.72) {
      // 첫 번째 바운스
      const p = (u - 0.42) / 0.30;
      const eased = easeOutCubic(p);
      pos.x = THREE.MathUtils.lerp(bounce1Pos.x, bounce2Pos.x, eased);
      pos.z = THREE.MathUtils.lerp(bounce1Pos.z, bounce2Pos.z, eased);
      pos.y = restY + cornerLift * (1 - p * 0.35) + Math.sin(p * Math.PI) * 0.82;
    } else if (u < 0.88) {
      // 두 번째 작은 바운스
      const p = (u - 0.72) / 0.16;
      const eased = easeOutCubic(p);
      pos.x = THREE.MathUtils.lerp(bounce2Pos.x, endPos.x, eased * 0.85);
      pos.z = THREE.MathUtils.lerp(bounce2Pos.z, endPos.z, eased * 0.85);
      pos.y = restY + cornerLift * 0.65 * (1 - p) + Math.sin(p * Math.PI) * 0.22;
    } else {
      // 바닥에 면이 딱 맞게 안착
      const p = (u - 0.88) / 0.12;
      const eased = easeOutCubic(p);
      pos.x = THREE.MathUtils.lerp(
        THREE.MathUtils.lerp(bounce2Pos.x, endPos.x, 0.85),
        endPos.x,
        eased
      );
      pos.z = THREE.MathUtils.lerp(
        THREE.MathUtils.lerp(bounce2Pos.z, endPos.z, 0.85),
        endPos.z,
        eased
      );
      pos.y = restY;
    }
    return pos;
  }

  /**
   * 최종 목표 회전(targetQuat)에서 역산해 굴림 회전을 합성한다.
   * u = 1일 때 추가 회전각이 정확히 0이 되므로 튐 없이 목표 눈으로 안착한다.
   */
  function evaluateRotation(rollState, u) {
    const spinRemain = 1 - easeOutQuart(u);
    const tumbleRemain = u >= 0.92 ? 0 : 1 - easeOutCubic(u / 0.92);

    // 각도가 0으로 줄어드는 방향이 이동 방향과 일치하도록 음의 부호로 회전
    const angle1 = -rollState.spinTotal * spinRemain;
    const angle2 = -rollState.tumbleTotal * tumbleRemain;

    const q1 = rollState.tmpQ1.setFromAxisAngle(rollState.rollAxis, angle1);
    const q2 = rollState.tmpQ2.setFromAxisAngle(rollState.tumbleAxis, angle2);

    dieMesh.quaternion.copy(q1).multiply(q2).multiply(rollState.targetQuat);

    // 안착 직전 미세한 흔들림(면이 바닥에 자리 잡는 느낌)
    if (u > 0.88 && u < 1) {
      const sp = (u - 0.88) / 0.12;
      const wobble = Math.sin(sp * Math.PI * 2) * (1 - sp) * 0.065;
      const qWobble = rollState.tmpQ1.setFromAxisAngle(rollState.rollAxis, wobble);
      dieMesh.quaternion.premultiply(qWobble);
    }
  }

  function updateSpecialEffects(rollState, fxProgress) {
    const cfg = THEME_CONFIGS[currentTheme];
    const isSuccess = rollState.face === 12;
    const isFail = rollState.face === 1;
    if (!isSuccess && !isFail) return;

    const p = Math.max(0, Math.min(1, fxProgress));
    const endX = rollState.endPos.x;
    const endZ = rollState.endPos.z;

    if (isSuccess) {
      // 12(예, 그리고): 테마별 빛 파동 + 상승 입자 + 룬 점등 + 주사위 광채
      const pulse = Math.sin(Math.min(1, p * 1.25) * Math.PI);
      const settleGlow = 0.24 + pulse * 0.56;

      floorGlowMat.color.setHex(cfg.fx.critSuccessColor);
      floorGlowMat.opacity = settleGlow;
      floorGlowMesh.position.set(endX, 0.008, endZ);
      floorGlowMesh.scale.setScalar(0.8 + easeOutCubic(p) * 0.65);

      accentLight.color.setHex(cfg.fx.critSuccessColor);
      accentLight.intensity = cfg.lights.accent[1] + pulse * 3.8;
      rimLight.color.setHex(cfg.fx.critSuccessColor);
      rimLight.intensity = cfg.lights.rim[1] + pulse * 1.4;

      if (dieMaterials[11]) {
        dieMaterials[11].emissive.setHex(cfg.die.emissive12);
        dieMaterials[11].emissiveIntensity = 0.22 + pulse * 0.72;
      }

      if (boardState?.runeOverlayMat) {
        boardState.runeOverlayMat.color.setHex(cfg.fx.critSuccessColor);
        boardState.runeOverlayMat.opacity = Math.min(0.95, baseRuneOpacity + 0.22 + pulse * 0.45);
      }
      if (boardState?.orbitRingMesh) {
        boardState.orbitRingMesh.rotation.z = rollState.orbitStartRot + easeOutCubic(p) * Math.PI * 0.55;
      }

      // 2겹 확장 링 파동
      shockRings.forEach((ring, idx) => {
        const rp = Math.max(0, Math.min(1, (p - idx * 0.16) / 0.78));
        if (rp <= 0 || rp >= 1) {
          ring.mesh.visible = false;
          return;
        }
        ring.mesh.visible = true;
        ring.mesh.position.set(endX, 0.014 + idx * 0.004, endZ);
        ring.mat.color.setHex(idx === 0 ? cfg.fx.critSuccessColor : cfg.fx.critSuccessSub);
        const s = 0.65 + easeOutCubic(rp) * (2.15 + idx * 0.35);
        ring.mesh.scale.setScalar(s);
        ring.mat.opacity = (1 - rp) * (idx === 0 ? 0.78 : 0.55);
      });

      // 상승 성운/금빛 입자
      particlePoints.visible = true;
      const count = cfg.fx.particleCount;
      for (let i = 0; i < MAX_PARTICLES; i++) {
        if (i >= count) {
          particlePositions[i * 3 + 1] = -99;
          continue;
        }
        const seed = particleSeeds[i];
        const lp = Math.max(0, Math.min(1, (p - seed.delay) / (1 - seed.delay)));
        const angle = seed.angle + lp * seed.swirl;
        const r = seed.radius + easeOutCubic(lp) * seed.speed * 1.35;
        particlePositions[i * 3] = endX + Math.cos(angle) * r;
        particlePositions[i * 3 + 1] = 0.08 + easeOutCubic(lp) * seed.upSpeed;
        particlePositions[i * 3 + 2] = endZ + Math.sin(angle) * r;
      }
      particleGeo.attributes.position.needsUpdate = true;
      particleMat.opacity = Math.sin(p * Math.PI) * 0.92;

      // 흑요석/성운 시안에서는 12 안착 직후 아주 미세한 부양 호흡
      if (currentTheme === 'obsidian' || currentTheme === 'aether') {
        const lift = Math.sin(p * Math.PI) * 0.12;
        dieMesh.position.y = d12Data.restY + lift;
        updateContactShadow(endX, dieMesh.position.y, endZ);
      }
    } else {
      // 1(아니, 그리고): 묵직한 충격 떨림 + 조명 침잠 + 진홍 경고 파동 + 낮게 깔리는 재 입자
      const shakeDecay = Math.max(0, 1 - p / 0.42);
      if (shakeDecay > 0) {
        const amp = shakeDecay * shakeDecay * 0.085;
        camera.position.set(
          baseCameraPos.x + Math.sin(p * 62) * amp,
          baseCameraPos.y + Math.cos(p * 48) * amp * 0.55,
          baseCameraPos.z
        );
        camera.lookAt(lookAtTarget);
      } else {
        camera.position.copy(baseCameraPos);
        camera.lookAt(lookAtTarget);
      }

      const dip = Math.sin(Math.min(1, p * 1.15) * Math.PI);
      // 자정 펠트는 램프가 순간 깜빡이는 연출, 성운은 글리치 점멸, 흑요석은 진홍 침잠
      const flicker =
        currentTheme === 'velvet' && p < 0.35
          ? 0.55 + 0.45 * Math.abs(Math.sin(p * 38))
          : currentTheme === 'aether' && p < 0.4
            ? (Math.floor(p * 26) % 2 === 0 ? 0.55 : 0.95)
            : 1;

      keyLight.intensity = cfg.lights.key[1] * (1 - dip * 0.48) * flicker;
      rimLight.color.setHex(cfg.fx.critFailColor);
      rimLight.intensity = cfg.lights.rim[1] + dip * 2.1;
      accentLight.color.setHex(cfg.fx.critFailColor);
      accentLight.intensity = cfg.lights.accent[1] + dip * 2.5;

      if (dieMaterials[0]) {
        dieMaterials[0].emissive.setHex(cfg.die.emissive1);
        dieMaterials[0].emissiveIntensity = 0.26 + dip * 0.65;
      }

      floorGlowMat.color.setHex(cfg.fx.critFailColor);
      floorGlowMat.opacity = 0.2 + dip * 0.46;
      floorGlowMesh.position.set(endX, 0.008, endZ);
      floorGlowMesh.scale.setScalar(1.35 - easeOutCubic(p) * 0.42);

      if (boardState?.runeOverlayMat) {
        boardState.runeOverlayMat.color.setHex(cfg.fx.critFailColor);
        boardState.runeOverlayMat.opacity = (baseRuneOpacity + 0.16 + dip * 0.35) * flicker;
      }

      // 수축/침잠 파동 링 (12의 확장 파동과 시각적으로 정반대)
      const ring0 = shockRings[0];
      const rp0 = Math.min(1, p / 0.72);
      if (rp0 < 1) {
        ring0.mesh.visible = true;
        ring0.mesh.position.set(endX, 0.014, endZ);
        ring0.mat.color.setHex(cfg.fx.critFailColor);
        ring0.mesh.scale.setScalar(2.35 - easeOutCubic(rp0) * 1.45);
        ring0.mat.opacity = Math.sin(rp0 * Math.PI) * 0.68;
      } else {
        ring0.mesh.visible = false;
      }
      shockRings[1].mesh.visible = false;

      // 낮게 바닥을 기는 진홍 재/연기 입자
      particlePoints.visible = true;
      const count = cfg.fx.particleCount;
      for (let i = 0; i < MAX_PARTICLES; i++) {
        if (i >= count) {
          particlePositions[i * 3 + 1] = -99;
          continue;
        }
        const seed = particleSeeds[i];
        const lp = Math.max(0, Math.min(1, (p - seed.delay) / (1 - seed.delay)));
        const angle = seed.angle + lp * 0.25;
        const r = seed.radius + easeOutCubic(lp) * seed.speed * 1.55;
        particlePositions[i * 3] = endX + Math.cos(angle) * r;
        particlePositions[i * 3 + 1] = 0.06 + Math.sin(lp * Math.PI) * seed.upSpeed;
        particlePositions[i * 3 + 2] = endZ + Math.sin(angle) * r;
      }
      particleGeo.attributes.position.needsUpdate = true;
      particleMat.opacity = Math.sin(p * Math.PI) * 0.8;
    }
  }

  function tick(now) {
    if (disposed || !activeRoll) {
      rafId = null;
      return;
    }

    const elapsed = Math.max(0, now - activeRoll.startTime);
    const rollU = Math.min(1, elapsed / activeRoll.rollDuration);

    // 판에 부딪히는 순간과 멈추는 순간을 바깥(소리, 결과 글자)에 알린다
    const marks = [0.42, 0.72, 0.88];
    while (activeRoll.bounceIndex < marks.length && rollU >= marks[activeRoll.bounceIndex]) {
      callbacks.onBounce?.(activeRoll.bounceIndex, activeRoll.face);
      activeRoll.bounceIndex += 1;
    }
    if (rollU >= 1 && !activeRoll.settled) {
      activeRoll.settled = true;
      callbacks.onSettle?.(activeRoll.face);
    }
    updateCupRetreat(now);

    if (rollU < 1) {
      const pos = evaluatePosition(activeRoll, rollU);
      dieMesh.position.copy(pos);
      evaluateRotation(activeRoll, rollU);
      updateContactShadow(pos.x, pos.y, pos.z);
    } else {
      dieMesh.position.set(activeRoll.endPos.x, d12Data.restY, activeRoll.endPos.z);
      dieMesh.quaternion.copy(activeRoll.targetQuat);
      updateContactShadow(activeRoll.endPos.x, d12Data.restY, activeRoll.endPos.z);

      if (activeRoll.fxDuration > 0) {
        const fxElapsed = elapsed - activeRoll.rollDuration;
        const fxProgress = Math.min(1, fxElapsed / activeRoll.fxDuration);
        updateSpecialEffects(activeRoll, fxProgress);
      }
    }

    renderOnce();

    if (elapsed >= activeRoll.totalDuration) {
      finishActiveRoll(false);
    } else {
      rafId = requestAnimationFrame(tick);
    }
  }

  function roll(face, options = {}) {
    if (disposed) return Promise.resolve({ face: currentFace, skipped: true });

    const targetFace = clampFace(face);
    if (activeRoll) {
      finishActiveRoll(true);
    }

    const prefersReduced =
      typeof options.reducedMotion === 'boolean'
        ? options.reducedMotion
        : Boolean(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);

    const endPos = new THREE.Vector3(0, d12Data.restY, 0);
    const targetQuat = d12Data.faceTargets[targetFace - 1].clone();

    if (prefersReduced || options.instant) {
      currentFace = targetFace;
      hideCup();
      dieMesh.position.copy(endPos);
      dieMesh.quaternion.copy(targetQuat);
      updateContactShadow(endPos.x, d12Data.restY, endPos.z);
      resetVisualEffectsForIdle(currentFace);
      renderOnce();
      return Promise.resolve({ face: targetFace, skipped: true });
    }

    const isSpecial = targetFace === 12 || targetFace === 1;
    const rollDuration = options.duration ?? (isSpecial ? 1120 : 1200);
    const fxDuration = isSpecial ? 900 : 0;

    // 왼쪽(채팅 칸 방향)에서 약간의 변주를 주어 진입
    const zJitter = (Math.random() - 0.5) * 1.4;
    let startPos;
    let bounce1Pos;
    let bounce2Pos;
    if (options.startPos) {
      // 컵 입구에서 쏟아져 나온다: 시작점에서 판 가운데로 향하는 선 위에 튀는 지점을 둔다
      startPos = options.startPos.clone();
      const back = new THREE.Vector3(startPos.x, 0, startPos.z).normalize();
      const side = new THREE.Vector3(-back.z, 0, back.x);
      const drift = (Math.random() - 0.5) * 0.36;
      bounce1Pos = new THREE.Vector3(back.x * 0.86 + side.x * drift, d12Data.restY, back.z * 0.86 + side.z * drift);
      bounce2Pos = new THREE.Vector3(back.x * 0.22 + side.x * drift * 0.4, d12Data.restY, back.z * 0.22 + side.z * drift * 0.4);
    } else {
      startPos = new THREE.Vector3(-3.2, 2.35 + Math.random() * 0.35, -0.75 + zJitter);
      bounce1Pos = new THREE.Vector3(-0.78 + (Math.random() - 0.5) * 0.25, d12Data.restY, 0.28 + zJitter * 0.22);
      bounce2Pos = new THREE.Vector3(-0.18 + (Math.random() - 0.5) * 0.14, d12Data.restY, 0.06 + zJitter * 0.08);
    }

    const travelDir = new THREE.Vector3().subVectors(endPos, startPos).setY(0).normalize();
    const rollAxis = new THREE.Vector3().crossVectors(new THREE.Vector3(0, 1, 0), travelDir).normalize();
    const tumbleAxis = new THREE.Vector3().crossVectors(rollAxis, new THREE.Vector3(0.15, 0.98, 0.1)).normalize();

    if (isSpecial) {
      prepareParticles(targetFace === 12);
    }
    resetVisualEffectsForIdle(null);

    return new Promise((resolve) => {
      activeRoll = {
        face: targetFace,
        startTime: performance.now(),
        bounceIndex: 0,
        settled: false,
        rollDuration,
        fxDuration,
        totalDuration: rollDuration + fxDuration,
        startPos,
        bounce1Pos,
        bounce2Pos,
        endPos,
        targetQuat,
        rollAxis,
        tumbleAxis,
        spinTotal: Math.PI * (6.2 + Math.random() * 1.6),
        tumbleTotal: Math.PI * (3.4 + Math.random() * 1.2) * (Math.random() > 0.5 ? 1 : -1),
        orbitStartRot: boardState?.orbitRingMesh ? boardState.orbitRingMesh.rotation.z : 0,
        tmpPos: new THREE.Vector3(),
        tmpQ1: new THREE.Quaternion(),
        tmpQ2: new THREE.Quaternion(),
        resolve,
      };
      rafId = requestAnimationFrame(tick);
    });
  }

  // ───────────── 컵: 꾹 눌러 담고, 흔들고, 놓으면 기울어져 쏟아진다 ─────────────
  // 흔드는 동안의 움직임은 실제로 계산한다(컵은 손을 따라오는 용수철, 주사위는 컵 안에서 미끄러지고 부딪힌다).
  // 다만 나오는 눈은 흔들기와 무관하다. cupRelease(face) 로 받은 눈에 맞춰 기존 굴림이 이어진다.
  const CUP_R_BOTTOM = 1.42;
  const CUP_R_TOP = 1.76;
  const CUP_HEIGHT = 1.7;
  const CUP_WALL = 0.14;
  const CUP_FLOOR_Y = 0.12;
  const CUP_DIE_R = 0.86;
  const CUP_DIE_LIFT = CUP_FLOOR_Y + d12Data.restY + 0.08;
  const CUP_BASE_POS = new THREE.Vector3(0, 0.55, 0.15);
  const CUP_POUR_POS = new THREE.Vector3(-1.9, 2.3, -2.5);
  const CUP_EXIT_POS = new THREE.Vector3(-2.7, 3.0, -3.9);
  const CUP_IN_MS = 230;
  const CUP_POUR_MS = 330;
  const CUP_RETREAT_MS = 560;
  const CUP_CANCEL_MS = 240;

  const CUP_THEMES = {
    obsidian: { outer: 0x211d31, outerRough: 0.42, outerMetal: 0.35, inner: 0x1a1629, rim: 0x8f6bff, rimEmissive: 0x3a1fa8 },
    velvet: { outer: 0x3b2619, outerRough: 0.8, outerMetal: 0.04, inner: 0x13242a, rim: 0xd9ae5f, rimEmissive: 0x000000 },
    aether: { outer: 0x48576d, outerRough: 0.3, outerMetal: 0.85, inner: 0x0c1420, rim: 0x5ce1ff, rimEmissive: 0x0b5a70 },
  };

  const cupGroup = new THREE.Group();
  cupGroup.visible = false;
  scene.add(cupGroup);

  const cupInnerGeo = new THREE.LatheGeometry(
    [
      new THREE.Vector2(0.001, CUP_FLOOR_Y),
      new THREE.Vector2(CUP_R_BOTTOM - 0.08, CUP_FLOOR_Y),
      new THREE.Vector2(CUP_R_BOTTOM, CUP_FLOOR_Y + 0.1),
      new THREE.Vector2(CUP_R_TOP, CUP_HEIGHT),
    ],
    56
  );
  const cupOuterGeo = new THREE.LatheGeometry(
    [
      new THREE.Vector2(0.001, 0),
      new THREE.Vector2(CUP_R_BOTTOM + CUP_WALL - 0.1, 0),
      new THREE.Vector2(CUP_R_BOTTOM + CUP_WALL, 0.1),
      new THREE.Vector2(CUP_R_TOP + CUP_WALL, CUP_HEIGHT),
    ],
    56
  );
  const cupRimGeo = new THREE.TorusGeometry(CUP_R_TOP + CUP_WALL / 2, CUP_WALL / 2 + 0.02, 12, 72);
  const cupInnerMat = new THREE.MeshStandardMaterial({ color: 0x0d0b14, roughness: 0.95, metalness: 0, side: THREE.DoubleSide });
  const cupOuterMat = new THREE.MeshStandardMaterial({ color: 0x211d31, roughness: 0.42, metalness: 0.35, side: THREE.DoubleSide });
  const cupRimMat = new THREE.MeshStandardMaterial({ color: 0x8f6bff, roughness: 0.3, metalness: 0.7, emissive: 0x3a1fa8, emissiveIntensity: 0.5 });
  const cupMats = [cupInnerMat, cupOuterMat, cupRimMat];
  const cupInnerMesh = new THREE.Mesh(cupInnerGeo, cupInnerMat);
  cupInnerMesh.receiveShadow = true;
  const cupOuterMesh = new THREE.Mesh(cupOuterGeo, cupOuterMat);
  cupOuterMesh.castShadow = true;
  const cupRimMesh = new THREE.Mesh(cupRimGeo, cupRimMat);
  cupRimMesh.rotation.x = Math.PI / 2;
  cupRimMesh.position.y = CUP_HEIGHT;
  cupGroup.add(cupInnerMesh, cupOuterMesh, cupRimMesh);

  // 컵 입구가 판 가운데를 향하도록 기울이는 회전
  const cupPourDir = new THREE.Vector3(-CUP_POUR_POS.x, 0, -CUP_POUR_POS.z).normalize();
  const cupPourAxis = new THREE.Vector3(cupPourDir.z, 0, -cupPourDir.x);
  const cupPourQuat = new THREE.Quaternion().setFromAxisAngle(cupPourAxis, THREE.MathUtils.degToRad(112));

  let cup = null;
  let cupRaf = null;
  let cupRetreat = null;
  const cupTarget = new THREE.Vector2(0, 0);
  const cupTmpV = new THREE.Vector3();
  const cupTmpQ = new THREE.Quaternion();
  const lerp = THREE.MathUtils.lerp;

  function setCupOpacity(opacity) {
    const o = Math.max(0, Math.min(1, opacity));
    for (const m of cupMats) {
      m.opacity = o;
      m.transparent = o < 0.999;
    }
  }

  function applyCupTheme(themeKey) {
    const c = CUP_THEMES[themeKey] || CUP_THEMES.obsidian;
    cupOuterMat.color.setHex(c.outer);
    cupOuterMat.roughness = c.outerRough;
    cupOuterMat.metalness = c.outerMetal;
    cupInnerMat.color.setHex(c.inner);
    cupRimMat.color.setHex(c.rim);
    cupRimMat.emissive.setHex(c.rimEmissive);
  }

  function hideCup() {
    cupGroup.visible = false;
    cupRetreat = null;
  }

  function stopCupLoop() {
    if (cupRaf !== null) {
      cancelAnimationFrame(cupRaf);
      cupRaf = null;
    }
  }

  function emitRattle(strength, kind, now) {
    if (!cup || now - cup.lastRattleAt < 26) return;
    cup.lastRattleAt = now;
    cup.rattles += 1;
    cup.energy = Math.min(1, cup.energy + 0.1 + strength * 0.16);
    callbacks.onRattle?.({ strength, kind, count: cup.rattles, energy: cup.energy });
  }

  function placeDieInCup(x, y, z) {
    cupGroup.updateMatrixWorld(true);
    cupTmpV.set(x, y, z);
    cupGroup.localToWorld(cupTmpV);
    dieMesh.position.copy(cupTmpV);
  }

  function spinDie(dt) {
    cupTmpV.copy(cup.omega).add(cup.spin);
    const speed = cupTmpV.length();
    if (speed < 1e-4) return;
    cupTmpQ.setFromAxisAngle(cupTmpV.divideScalar(speed), speed * dt);
    dieMesh.quaternion.premultiply(cupTmpQ);
  }

  function cupBegin() {
    if (disposed || cup) return false;
    if (activeRoll) finishActiveRoll(true);
    hideCup();
    resetVisualEffectsForIdle(null);
    cupTarget.set(0, 0);
    const now = performance.now();
    cup = {
      phase: 'in',
      t0: now,
      last: now,
      inFrom: CUP_BASE_POS.clone().setY(CUP_BASE_POS.y + 1.15),
      pos: new THREE.Vector3(),
      vel: new THREE.Vector3(),
      acc: new THREE.Vector3(),
      dieFrom: dieMesh.position.clone(),
      dp: new THREE.Vector3(),
      dv: new THREE.Vector3(),
      omega: new THREE.Vector3(),
      spin: new THREE.Vector3(7, 2, 3),
      rattles: 0,
      energy: 0,
      lastRattleAt: 0,
      lastMoveAt: 0,
      lastKickAt: now,
      release: null,
    };
    cupGroup.visible = true;
    setCupOpacity(0);
    stopCupLoop();
    cupRaf = requestAnimationFrame(cupTick);
    return true;
  }

  function cupMove(nx, nz) {
    cupTarget.set(Math.max(-1, Math.min(1, nx || 0)), Math.max(-1, Math.min(1, nz || 0)));
    if (cup) cup.lastMoveAt = performance.now();
  }

  function stepCupIn(now, dt) {
    const p = Math.min(1, (now - cup.t0) / CUP_IN_MS);
    const e = easeOutCubic(p);
    cup.pos.lerpVectors(cup.inFrom, CUP_BASE_POS, e);
    cupGroup.position.copy(cup.pos);
    cupGroup.quaternion.identity();
    cupGroup.scale.setScalar(1.12 - 0.12 * e);
    setCupOpacity((p - 0.12) / 0.55);

    const m = easeInOutCubic(p);
    dieMesh.position.set(
      lerp(cup.dieFrom.x, cup.pos.x, m),
      lerp(cup.dieFrom.y, cup.pos.y + CUP_DIE_LIFT, m) + Math.sin(p * Math.PI) * 1.7,
      lerp(cup.dieFrom.z, cup.pos.z, m)
    );
    spinDie(dt);
    updateContactShadow(cup.pos.x, d12Data.restY + 1.0, cup.pos.z);

    if (p >= 1) {
      cup.phase = 'held';
      cupGroup.scale.setScalar(1);
      cup.spin.set(0, 0, 0);
      cup.lastKickAt = now;
      emitRattle(0.6, 'floor', now);
      if (cup.release) startPour(now);
    }
  }

  function stepCupHeld(now, dt) {
    // 컵은 손(목표점)을 조금 늦게, 살짝 출렁이며 따라온다
    const tx = CUP_BASE_POS.x + cupTarget.x * 0.85;
    const tz = CUP_BASE_POS.z + cupTarget.y * 0.7;
    cup.acc.set((tx - cup.pos.x) * 420 - cup.vel.x * 24, 0, (tz - cup.pos.z) * 420 - cup.vel.z * 24);

    // 쥐고만 있어도 손목을 까딱이듯 한 번씩 달그락거린다 (트랙패드나 키보드로도 손맛이 나게).
    // 컵은 조금만 움찔하고, 안의 주사위를 직접 튕긴다.
    if (now - cup.lastMoveAt > 380 && now - cup.lastKickAt > 420) {
      const a = Math.random() * Math.PI * 2;
      cup.vel.x += Math.cos(a) * 2.4;
      cup.vel.z += Math.sin(a) * 2.4;
      cup.dv.x -= Math.cos(a) * 5.2;
      cup.dv.z -= Math.sin(a) * 5.2;
      cup.dv.y += 2.2;
      cup.lastKickAt = now;
    }

    cup.vel.addScaledVector(cup.acc, dt);
    cup.pos.addScaledVector(cup.vel, dt);
    cupGroup.position.copy(cup.pos);
    cupGroup.rotation.set(
      Math.max(-0.28, Math.min(0.28, cup.vel.z * 0.03)),
      0,
      Math.max(-0.28, Math.min(0.28, -cup.vel.x * 0.03))
    );

    // 주사위: 컵이 움직이는 반대쪽으로 쏠린다.
    // 실제보다 1.5배 크게 쏠리게 해서 손을 조금만 움직여도 벽에 닿는다.
    const dp = cup.dp;
    const dv = cup.dv;
    dv.x -= cup.acc.x * 1.5 * dt;
    dv.z -= cup.acc.z * 1.5 * dt;
    const friction = Math.exp(-2.0 * dt);
    dv.x *= friction;
    dv.z *= friction;
    const hSpeed = Math.hypot(dv.x, dv.z);
    if (hSpeed > 9) {
      dv.x *= 9 / hSpeed;
      dv.z *= 9 / hSpeed;
    }
    dp.x += dv.x * dt;
    dp.z += dv.z * dt;

    dv.y -= 34 * dt;
    dp.y += dv.y * dt;
    const onFloor = dp.y <= 0;
    if (onFloor) {
      const impact = -dv.y;
      dp.y = 0;
      if (impact > 1.6) {
        emitRattle(Math.min(1, impact / 9), 'floor', now);
        dv.y = impact * 0.32;
        cup.spin.x += (Math.random() - 0.5) * impact * 1.4;
        cup.spin.z += (Math.random() - 0.5) * impact * 1.4;
      } else {
        dv.y = 0;
      }
    }

    const maxR = CUP_R_BOTTOM - CUP_DIE_R + (CUP_R_TOP - CUP_R_BOTTOM) * Math.min(1, dp.y / CUP_HEIGHT);
    const r = Math.hypot(dp.x, dp.z);
    if (r > maxR) {
      const nx = dp.x / r;
      const nz = dp.z / r;
      dp.x = nx * maxR;
      dp.z = nz * maxR;
      const vn = dv.x * nx + dv.z * nz;
      if (vn > 0) {
        dv.x -= 1.55 * vn * nx;
        dv.z -= 1.55 * vn * nz;
        if (vn > 0.9) {
          emitRattle(Math.min(1, vn / 7), 'wall', now);
          dv.y += Math.min(5.5, vn * 0.75);
          cup.spin.x += nz * vn * 1.3 + (Math.random() - 0.5) * 2;
          cup.spin.z += -nx * vn * 1.3 + (Math.random() - 0.5) * 2;
          cup.spin.y += (Math.random() - 0.5) * vn * 1.2;
        }
      }
    }

    // 미끄러지는 만큼 굴러간다 + 부딪힐 때 얻은 회전은 서서히 잦아든다
    const blend = (1 - Math.exp(-8 * dt)) * (onFloor ? 1 : 0.25);
    cup.omega.x += (dv.z / CUP_DIE_R - cup.omega.x) * blend;
    cup.omega.z += (-dv.x / CUP_DIE_R - cup.omega.z) * blend;
    cup.spin.multiplyScalar(Math.exp(-2.4 * dt));
    cup.energy *= Math.exp(-1.3 * dt);

    placeDieInCup(dp.x, CUP_DIE_LIFT + dp.y, dp.z);
    spinDie(dt);
    updateContactShadow(cup.pos.x, d12Data.restY + 1.0, cup.pos.z);
  }

  function startPour(now) {
    cup.phase = 'pour';
    cup.pourT0 = now;
    cup.pourFromPos = cup.pos.clone();
    cup.pourFromQuat = cupGroup.quaternion.clone();
    cup.dieLocalFrom = new THREE.Vector3(cup.dp.x, CUP_DIE_LIFT + cup.dp.y, cup.dp.z);
    cup.spin.set(cupPourAxis.x * 9, 1.5, cupPourAxis.z * 9);
    callbacks.onPour?.();
  }

  // 컵이 기울며 주사위가 입구로 미끄러진다. 끝나면 기존 굴림에 넘긴다.
  function stepCupPour(now, dt) {
    const p = Math.min(1, (now - cup.pourT0) / CUP_POUR_MS);
    const e = easeInOutCubic(p);
    cup.pos.lerpVectors(cup.pourFromPos, CUP_POUR_POS, e);
    cupGroup.position.copy(cup.pos);
    cupGroup.quaternion.slerpQuaternions(cup.pourFromQuat, cupPourQuat, e);
    const s = p * p;
    const from = cup.dieLocalFrom;
    placeDieInCup(lerp(from.x, 0, s), lerp(from.y, CUP_HEIGHT * 0.92, s), lerp(from.z, 0, s));
    spinDie(dt);
    updateContactShadow(dieMesh.position.x, dieMesh.position.y, dieMesh.position.z);
    if (p < 1) return false;

    const rel = cup.release;
    const stats = { rattles: cup.rattles, heldMs: Math.round(now - cup.t0) };
    const startPos = dieMesh.position.clone();
    cup = null;
    cupRaf = null;
    cupRetreat = { t0: now };
    roll(rel.face, { ...rel.options, startPos }).then((res) => rel.resolve({ ...res, ...stats }));
    return true;
  }

  function stepCupCancel(now) {
    const p = Math.min(1, (now - cup.cancelT0) / CUP_CANCEL_MS);
    const e = easeOutCubic(p);
    dieMesh.position.set(
      lerp(cup.cancelDieFrom.x, 0, e),
      lerp(cup.cancelDieFrom.y, d12Data.restY, e) + Math.sin(p * Math.PI) * 0.7,
      lerp(cup.cancelDieFrom.z, 0, e)
    );
    dieMesh.quaternion.slerpQuaternions(cup.cancelQuatFrom, d12Data.faceTargets[currentFace - 1], e);
    cupGroup.position.set(cup.cancelCupFrom.x, cup.cancelCupFrom.y + e * 1.2, cup.cancelCupFrom.z);
    setCupOpacity(1 - p);
    updateContactShadow(dieMesh.position.x, dieMesh.position.y, dieMesh.position.z);
    if (p < 1) return false;

    cup = null;
    cupRaf = null;
    hideCup();
    dieMesh.position.set(0, d12Data.restY, 0);
    updateContactShadow(0, d12Data.restY, 0);
    resetVisualEffectsForIdle(currentFace);
    renderOnce();
    return true;
  }

  function cupTick(now) {
    if (disposed || !cup) {
      cupRaf = null;
      return;
    }
    const dt = Math.min(0.033, Math.max(0.001, (now - cup.last) / 1000));
    cup.last = now;
    if (cup.phase === 'in') stepCupIn(now, dt);
    else if (cup.phase === 'held') stepCupHeld(now, dt);
    else if (cup.phase === 'pour') {
      if (stepCupPour(now, dt)) return;
    } else if (cup.phase === 'cancel') {
      if (stepCupCancel(now)) return;
    }
    renderOnce();
    cupRaf = requestAnimationFrame(cupTick);
  }

  // 쏟고 난 컵은 잠깐 머물다 물러나며 사라진다 (굴림 루프에서 불린다)
  function updateCupRetreat(now) {
    if (!cupRetreat) return;
    const p = Math.min(1, (now - cupRetreat.t0) / CUP_RETREAT_MS);
    const m = Math.max(0, (p - 0.22) / 0.78);
    cupGroup.position.lerpVectors(CUP_POUR_POS, CUP_EXIT_POS, easeInOutCubic(m));
    setCupOpacity(1 - m * m);
    if (p >= 1) hideCup();
  }

  function cupRelease(face, options = {}) {
    if (disposed || !cup || cup.release || cup.phase === 'cancel') return Promise.resolve(null);
    const reduced =
      typeof options.reducedMotion === 'boolean'
        ? options.reducedMotion
        : Boolean(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
    if (reduced) {
      const stats = { rattles: cup.rattles, heldMs: Math.round(performance.now() - cup.t0) };
      stopCupLoop();
      cup = null;
      hideCup();
      return roll(face, { ...options, instant: true }).then((res) => ({ ...res, ...stats }));
    }
    return new Promise((resolve) => {
      cup.release = { face: clampFace(face), options, resolve };
      if (cup.phase === 'held') startPour(performance.now());
    });
  }

  function cupCancel() {
    if (!cup || cup.release || cup.phase === 'cancel') return false;
    cup.phase = 'cancel';
    cup.cancelT0 = performance.now();
    cup.cancelDieFrom = dieMesh.position.clone();
    cup.cancelQuatFrom = dieMesh.quaternion.clone();
    cup.cancelCupFrom = cupGroup.position.clone();
    return true;
  }

  function setTheme(name) {
    if (disposed || !THEME_CONFIGS[name]) return;
    if (name === currentTheme) return;
    applyTheme(name);
    renderOnce();
  }

  // 굴리는 중 판을 클릭하면 즉시 결과 상태로 건너뛰기
  function handlePointerDown() {
    if (activeRoll) {
      finishActiveRoll(true);
    }
  }
  renderer.domElement.addEventListener('pointerdown', handlePointerDown);

  function dispose() {
    if (disposed) return;
    if (activeRoll) {
      finishActiveRoll(true);
    }
    disposed = true;
    stopLoop();
    stopCupLoop();
    cup = null;
    cupInnerGeo.dispose();
    cupOuterGeo.dispose();
    cupRimGeo.dispose();
    for (const m of cupMats) m.dispose();
    renderer.domElement.removeEventListener('pointerdown', handlePointerDown);

    disposeDieAssets();
    disposeBoardAssets();
    d12Data.geometry.dispose();
    contactShadowGeo.dispose();
    contactShadowMat.dispose();
    contactShadowTex.dispose();
    floorGlowGeo.dispose();
    floorGlowMat.dispose();
    glowTex.dispose();
    for (const r of shockRings) {
      r.geo.dispose();
      r.mat.dispose();
    }
    particleGeo.dispose();
    particleMat.dispose();
    if (envRT) {
      envRT.dispose();
      envRT = null;
    }
    renderer.dispose();
    if (renderer.domElement.parentNode === container) {
      container.removeChild(renderer.domElement);
    }
  }

  applyTheme(currentTheme);
  resize();

  return {
    roll,
    cupBegin,
    cupMove,
    cupRelease,
    cupCancel,
    setTheme,
    resize,
    dispose,
  };
}
