// 12면체 주사위의 모양과 겉면입니다. 시안(prototypes/dice-click/stage-click.js)에서 옮겨 왔습니다.
// 모서리를 깎은 정십이면체, 면마다 숫자를 그린 텍스처, 반사에 쓰는 환경맵을 만듭니다.
// 판과 굴림 연출은 table-stage.ts에 있습니다.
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

  // 흐림 값이 0.04를 넘으면 three.js가 표본 수 한도를 넘는다는 경고를 콘솔에 남긴다.
  const rt = pmrem.fromScene(envScene, 0.04);
  pmrem.dispose();
  tempGeos.forEach((g) => g.dispose());
  tempMats.forEach((m) => m.dispose());
  return rt;
}

export { DIE_RADIUS, THEME_CONFIGS, buildBeveledDodecahedronData, createFaceTextures, createProceduralEnvMap };
