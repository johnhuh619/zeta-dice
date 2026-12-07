import * as THREE from 'three';

const PHI = (1 + Math.sqrt(5)) / 2;
const INV_PHI = 1 / PHI;
const DIE_RADIUS = 0.94;
const BEVEL_INSET = 0.885;
const UV_PENTAGON_SCALE = 0.88;
const BOARD_VISUAL_RADIUS = 2.15;

// 마주 보는 두 면의 합이 항상 13이 되도록 정반대 법선 배치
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

const RAW_VERTICES = [
  [1, 1, 1], [1, 1, -1], [1, -1, 1], [1, -1, -1],
  [-1, 1, 1], [-1, 1, -1], [-1, -1, 1], [-1, -1, -1],
  [0, PHI, INV_PHI], [0, PHI, -INV_PHI], [0, -PHI, INV_PHI], [0, -PHI, -INV_PHI],
  [INV_PHI, 0, PHI], [INV_PHI, 0, -PHI], [-INV_PHI, 0, PHI], [-INV_PHI, 0, -PHI],
  [PHI, INV_PHI, 0], [PHI, -INV_PHI, 0], [-PHI, INV_PHI, 0], [-PHI, -INV_PHI, 0],
];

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
  if (!Number.isFinite(n)) return 10;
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

function mulberry32(seed) {
  let a = seed >>> 0;
  return function next() {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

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
    const faceVertIds = [];
    for (let vi = 0; vi < rawVerts.length; vi++) {
      if (rawVerts[vi].dot(normal) > 1.0) {
        faceVertIds.push(vi);
      }
    }

    const center = new THREE.Vector3();
    for (const vi of faceVertIds) center.add(verts[vi]);
    center.divideScalar(faceVertIds.length);

    const apexVec = new THREE.Vector3().subVectors(verts[faceVertIds[0]], center);
    const wAxis = apexVec.clone().normalize();
    const uAxis = new THREE.Vector3().crossVectors(wAxis, normal).normalize();

    faceVertIds.sort((ia, ib) => {
      const da = new THREE.Vector3().subVectors(verts[ia], center);
      const db = new THREE.Vector3().subVectors(verts[ib], center);
      return Math.atan2(da.dot(wAxis), da.dot(uAxis)) - Math.atan2(db.dot(wAxis), db.dot(uAxis));
    });

    const insetPts = faceVertIds.map((vi) => center.clone().lerp(verts[vi], BEVEL_INSET));
    const insetRadius = insetPts[0].distanceTo(center);

    const localBasis = new THREE.Matrix4().makeBasis(uAxis, wAxis, normal);
    const rotMatrix = new THREE.Matrix4().multiplyMatrices(
      WORLD_BASIS_MATRIX,
      localBasis.clone().transpose()
    );
    faceTargets[f] = new THREE.Quaternion().setFromRotationMatrix(rotMatrix);

    const startVertex = positions.length / 3;
    const faceUVs = insetPts.map((pt) => {
      const d = new THREE.Vector3().subVectors(pt, center);
      return [
        0.5 + (d.dot(uAxis) / (2 * insetRadius)) * UV_PENTAGON_SCALE,
        0.5 + (d.dot(wAxis) / (2 * insetRadius)) * UV_PENTAGON_SCALE,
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
      halfEdges.set(`${vi}_${vj}`, {
        vi,
        vj,
        ptI: insetPts[k],
        ptJ: insetPts[(k + 1) % 5],
        normal,
      });
      cornerBuckets[vi].push(insetPts[k]);
    }

    faces.push({ normal, center });
  }

  const bevelStart = positions.length / 3;
  const zeroUV = [0.5, 0.5];

  for (const edge of halfEdges.values()) {
    if (edge.vi > edge.vj) continue;
    const twin = halfEdges.get(`${edge.vj}_${edge.vi}`);
    if (!twin) continue;
    const bevelNormal = new THREE.Vector3().addVectors(edge.normal, twin.normal).normalize();
    pushTri(edge.ptI, twin.ptJ, twin.ptI, bevelNormal, bevelNormal, bevelNormal, zeroUV, zeroUV, zeroUV, bevelNormal);
    pushTri(edge.ptI, twin.ptI, edge.ptJ, bevelNormal, bevelNormal, bevelNormal, zeroUV, zeroUV, zeroUV, bevelNormal);
  }

  for (let vi = 0; vi < cornerBuckets.length; vi++) {
    const pts = cornerBuckets[vi];
    if (pts.length !== 3) continue;
    const cornerNormal = verts[vi].clone().normalize();
    pushTri(pts[0], pts[1], pts[2], cornerNormal, cornerNormal, cornerNormal, zeroUV, zeroUV, zeroUV, cornerNormal);
  }

  groups.push({ start: bevelStart, count: positions.length / 3 - bevelStart, materialIndex: 12 });

  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geometry.setAttribute('normal', new THREE.Float32BufferAttribute(normals, 3));
  geometry.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  for (const g of groups) {
    geometry.addGroup(g.start, g.count, g.materialIndex);
  }

  return { geometry, faceTargets, restY: faces[0].center.length(), circumRadius: radius };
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

  const bgGrad = ctx.createRadialGradient(cx, cy - 36, 18, cx, cy, pentR * 1.12);
  bgGrad.addColorStop(0, cfg.baseBg[0]);
  bgGrad.addColorStop(1, cfg.baseBg[1]);
  ctx.fillStyle = bgGrad;
  ctx.fillRect(0, 0, size, size);

  const rand = mulberry32(faceNumber * 997 + themeKey.length * 131);
  if (themeKey === 'aether') {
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
    ctx.fillStyle = cfg.noiseTint;
    for (let i = 0; i < 240; i++) {
      ctx.beginPath();
      ctx.arc(rand() * size, rand() * size, 0.8 + rand() * 2.2, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  ctx.save();
  drawPentagonPath(ctx, cx, cy, pentR * 0.99);
  ctx.strokeStyle = 'rgba(0, 0, 0, 0.34)';
  ctx.lineWidth = 18;
  ctx.stroke();
  ctx.restore();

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
    ctx.fillStyle = faceNumber === 12 ? cfg.accent12Color : faceNumber === 1 ? cfg.accent1Color : cfg.borderColor;
    for (let i = 0; i < 5; i++) {
      const ang = -Math.PI / 2 + (i * Math.PI * 2) / 5;
      ctx.beginPath();
      ctx.arc(cx + Math.cos(ang) * pentR * 0.72, cy + Math.sin(ang) * pentR * 0.72, 3.2, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (themeKey === 'velvet') {
    drawPentagonPath(ctx, cx, cy, pentR * 0.78);
    ctx.strokeStyle = 'rgba(235, 200, 128, 0.22)';
    ctx.lineWidth = 1.5;
    ctx.stroke();
  } else if (themeKey === 'aether') {
    ctx.strokeStyle = 'rgba(148, 224, 255, 0.45)';
    ctx.lineWidth = 2;
    for (let i = 0; i < 5; i++) {
      const ang = -Math.PI / 2 + (i * Math.PI * 2) / 5;
      ctx.beginPath();
      ctx.moveTo(cx + Math.cos(ang) * pentR * 0.78, cy + Math.sin(ang) * pentR * 0.78);
      ctx.lineTo(cx + Math.cos(ang) * pentR * 0.89, cy + Math.sin(ang) * pentR * 0.89);
      ctx.stroke();
    }
  }
  ctx.restore();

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

  const bumpCanvas = document.createElement('canvas');
  bumpCanvas.width = 256;
  bumpCanvas.height = 256;
  const bCtx = bumpCanvas.getContext('2d');
  bCtx.fillStyle = '#c8c8c8';
  bCtx.fillRect(0, 0, 256, 256);

  bCtx.save();
  drawPentagonPath(bCtx, 128, 128, 128 * UV_PENTAGON_SCALE * 0.84);
  bCtx.strokeStyle = '#606060';
  bCtx.lineWidth = 2.5;
  bCtx.stroke();
  bCtx.font = `${cfg.fontWeight} ${Math.round(fontSize * 0.5)}px ${cfg.fontFamily}`;
  bCtx.textAlign = 'center';
  bCtx.textBaseline = 'middle';
  bCtx.fillStyle = '#363636';
  bCtx.fillText(label, 128, 134);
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

    for (let i = 0; i < 12; i++) {
      const a = (i * Math.PI * 2) / 12 - Math.PI / 2;
      rCtx.lineWidth = i % 3 === 0 ? 3 : 1.6;
      rCtx.beginPath();
      rCtx.moveTo(cx + Math.cos(a) * 324, cy + Math.sin(a) * 324);
      rCtx.lineTo(cx + Math.cos(a) * 356, cy + Math.sin(a) * 356);
      rCtx.stroke();

      rCtx.fillStyle = 'rgba(255, 255, 255, 0.65)';
      rCtx.beginPath();
      rCtx.arc(cx + Math.cos(a) * 292, cy + Math.sin(a) * 292, i % 3 === 0 ? 4.2 : 2.4, 0, Math.PI * 2);
      rCtx.fill();
    }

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
    const shMat = new THREE.MeshBasicMaterial({ map: shTex, transparent: true, depthWrite: false });
    const shMesh = new THREE.Mesh(shGeo, shMat);
    shMesh.rotation.x = -Math.PI / 2;
    shMesh.position.y = -0.008;
    group.add(shMesh);
    track(shGeo, shMat, shTex);

    const fc = document.createElement('canvas');
    fc.width = 1024;
    fc.height = 1024;
    const fCtx = fc.getContext('2d');
    const feltGrad = fCtx.createRadialGradient(512, 512, 30, 512, 512, 460);
    feltGrad.addColorStop(0, '#1e2531');
    feltGrad.addColorStop(0.75, '#151a24');
    feltGrad.addColorStop(1, '#0e1118');
    fCtx.fillStyle = feltGrad;
    fCtx.fillRect(0, 0, 1024, 1024);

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
    const feltMat = new THREE.MeshStandardMaterial({ map: feltTex, roughness: 0.94, metalness: 0.04 });
    const feltMesh = new THREE.Mesh(feltGeo, feltMat);
    feltMesh.rotation.x = -Math.PI / 2;
    feltMesh.rotation.z = Math.PI / 8;
    feltMesh.receiveShadow = true;
    group.add(feltMesh);
    track(feltGeo, feltMat, feltTex);

    const makeOctagonPath = (r) => {
      const pts = [];
      for (let i = 0; i < 8; i++) {
        const a = Math.PI / 8 + (i * Math.PI * 2) / 8;
        pts.push(new THREE.Vector2(Math.cos(a) * r, Math.sin(a) * r));
      }
      return pts;
    };

    const rimShape = new THREE.Shape(makeOctagonPath(2.16));
    rimShape.holes.push(new THREE.Path(makeOctagonPath(1.94).reverse()));

    const rimGeo = new THREE.ExtrudeGeometry(rimShape, {
      depth: 0.14,
      bevelEnabled: true,
      bevelThickness: 0.03,
      bevelSize: 0.025,
      bevelSegments: 2,
    });
    const rimMat = new THREE.MeshStandardMaterial({ color: 0x1b1817, roughness: 0.56, metalness: 0.18 });
    const rimMesh = new THREE.Mesh(rimGeo, rimMat);
    rimMesh.rotation.x = -Math.PI / 2;
    rimMesh.position.y = -0.01;
    rimMesh.castShadow = true;
    rimMesh.receiveShadow = true;
    group.add(rimMesh);
    track(rimGeo, rimMat);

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

    const oc = document.createElement('canvas');
    oc.width = 1024;
    oc.height = 1024;
    const oCtx = oc.getContext('2d');

    oCtx.strokeStyle = 'rgba(255, 255, 255, 0.85)';
    oCtx.lineWidth = 2.2;
    oCtx.beginPath();
    oCtx.arc(cx, cy, 352, 0, Math.PI * 2);
    oCtx.stroke();

    oCtx.save();
    oCtx.setLineDash([28, 18]);
    oCtx.strokeStyle = 'rgba(255, 255, 255, 0.45)';
    oCtx.lineWidth = 1.6;
    oCtx.beginPath();
    oCtx.arc(cx, cy, 386, 0, Math.PI * 2);
    oCtx.stroke();
    oCtx.restore();

    oCtx.strokeStyle = 'rgba(255, 255, 255, 0.35)';
    oCtx.lineWidth = 1.4;
    oCtx.beginPath();
    oCtx.arc(cx, cy, 240, 0, Math.PI * 2);
    oCtx.stroke();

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

/**
 * 시안 E 전용 3D 주사위 무대.
 * - 확대형(zoom): 여백 전체 크기로 그린 판을 외부 CSS transform으로 축소·확대
 * - 비행형(flight): 작은 판을 여백 왼쪽 아래 앵커에 두고 주사위가 여백 위쪽에서 날아와 착지
 * - onLand 콜백으로 주사위가 멈춘 즉시 결과를 알리고, 12/1 연출 뒤 잔광 없이 조용히 복귀
 */
export function createDiceStageE(container, { theme = 'obsidian', mode = 'zoom' } = {}) {
  if (!container) {
    throw new Error('createDiceStageE requires a valid container element.');
  }

  let currentTheme = THEME_CONFIGS[theme] ? theme : 'obsidian';
  let currentMode = mode === 'flight' ? 'flight' : 'zoom';
  let currentFace = 10;
  let disposed = false;
  let rafId = null;
  let activeRoll = null;

  let viewW = Math.max(1, container.clientWidth || 400);
  let viewH = Math.max(1, container.clientHeight || 720);

  // 여백 내 작은 판의 픽셀 기준 위치 (e.js에서 setAnchor로 갱신)
  let anchor = { cx: 78, cy: Math.max(80, viewH - 78), sizePx: 130 };
  const anchorWorld = new THREE.Vector3(0, 0, 0);
  let dockScale = 0.36;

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

  const camera = new THREE.PerspectiveCamera(CAMERA_FOV, 1, 0.5, 90);
  const baseCameraPos = new THREE.Vector3(0, 12, 5);
  const lookAtTarget = new THREE.Vector3(0, 0.08, 0);

  const raycaster = new THREE.Raycaster();
  const groundPlane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);
  const tmpNdc = new THREE.Vector2();

  const ambientLight = new THREE.AmbientLight(0xffffff, 0.8);
  const hemiLight = new THREE.HemisphereLight(0xffffff, 0x111111, 0.6);
  const keyLight = new THREE.DirectionalLight(0xffffff, 2.3);
  keyLight.castShadow = true;
  keyLight.shadow.mapSize.set(1024, 1024);
  keyLight.shadow.camera.near = 1;
  keyLight.shadow.camera.far = 26;
  keyLight.shadow.camera.left = -5.5;
  keyLight.shadow.camera.right = 5.5;
  keyLight.shadow.camera.top = 5.5;
  keyLight.shadow.camera.bottom = -5.5;
  keyLight.shadow.bias = -0.0005;
  keyLight.shadow.radius = 3;

  const rimLight = new THREE.DirectionalLight(0x6f42ff, 2.0);
  const accentLight = new THREE.PointLight(0x5b2bf0, 0.9, 10, 1.8);

  scene.add(ambientLight, hemiLight, keyLight, keyLight.target, rimLight, accentLight);

  const d12Data = buildBeveledDodecahedronData(DIE_RADIUS);
  const dieMesh = new THREE.Mesh(d12Data.geometry, []);
  dieMesh.castShadow = true;
  dieMesh.receiveShadow = false;
  dieMesh.position.set(0, d12Data.restY, 0);
  dieMesh.quaternion.copy(d12Data.faceTargets[currentFace - 1]);
  scene.add(dieMesh);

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

  let envRT = null;
  let boardState = null;
  let dieMaterials = [];
  let dieTextures = [];
  let baseRuneColor = new THREE.Color(0x7c54ff);
  let baseRuneOpacity = 0.42;

  function screenToGround(px, py) {
    const ndcX = (px / viewW) * 2 - 1;
    const ndcY = -(py / viewH) * 2 + 1;
    raycaster.setFromCamera(tmpNdc.set(ndcX, ndcY), camera);
    const hit = new THREE.Vector3();
    if (!raycaster.ray.intersectPlane(groundPlane, hit)) {
      return new THREE.Vector3(0, 0, 0);
    }
    return hit;
  }

  function updateFlightAnchorWorld() {
    camera.position.copy(baseCameraPos);
    camera.lookAt(lookAtTarget);
    camera.updateMatrixWorld(true);

    const centerHit = screenToGround(anchor.cx, anchor.cy);
    const edgeHit = screenToGround(anchor.cx + anchor.sizePx * 0.5, anchor.cy);
    anchorWorld.copy(centerHit);
    anchorWorld.y = 0;

    const worldHalf = edgeHit.distanceTo(centerHit);
    dockScale = THREE.MathUtils.clamp(worldHalf / BOARD_VISUAL_RADIUS, 0.16, 1.15);
  }

  function applyModeLayout() {
    const cfg = THEME_CONFIGS[currentTheme];
    if (currentMode === 'flight') {
      updateFlightAnchorWorld();
      if (boardState) {
        boardState.group.position.set(anchorWorld.x, 0, anchorWorld.z);
        boardState.group.scale.setScalar(dockScale);
      }
      keyLight.target.position.set(anchorWorld.x, 0, anchorWorld.z);
      keyLight.target.updateMatrixWorld();
      keyLight.position.set(
        anchorWorld.x + cfg.lights.key[2][0],
        cfg.lights.key[2][1],
        anchorWorld.z + cfg.lights.key[2][2]
      );
      accentLight.position.set(anchorWorld.x, cfg.lights.accent[2][1], anchorWorld.z);
      if (!activeRoll) {
        dieMesh.scale.setScalar(dockScale);
        dieMesh.position.set(anchorWorld.x, d12Data.restY * dockScale, anchorWorld.z);
        dieMesh.quaternion.copy(d12Data.faceTargets[currentFace - 1]);
        updateContactShadow(anchorWorld.x, d12Data.restY * dockScale, anchorWorld.z, dockScale, 1);
      }
    } else {
      if (boardState) {
        boardState.group.position.set(0, 0, 0);
        boardState.group.scale.setScalar(1);
      }
      keyLight.target.position.set(0, 0, 0);
      keyLight.target.updateMatrixWorld();
      keyLight.position.set(...cfg.lights.key[2]);
      accentLight.position.set(...cfg.lights.accent[2]);
      if (!activeRoll) {
        dieMesh.scale.setScalar(1);
        dieMesh.position.set(0, d12Data.restY, 0);
        dieMesh.quaternion.copy(d12Data.faceTargets[currentFace - 1]);
        updateContactShadow(0, d12Data.restY, 0, 1, 1);
      }
    }
  }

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

  // 평소/잠김 상태에서는 12·1 잔광이나 붉은 빛이 남지 않게 깔끔히 초기화
  function resetVisualEffectsQuiet() {
    const cfg = THEME_CONFIGS[currentTheme];
    camera.position.copy(baseCameraPos);
    camera.lookAt(lookAtTarget);

    keyLight.intensity = cfg.lights.key[1];
    rimLight.color.setHex(cfg.lights.rim[0]);
    rimLight.intensity = cfg.lights.rim[1];
    accentLight.color.setHex(cfg.lights.accent[0]);
    accentLight.intensity = cfg.lights.accent[1];

    for (let i = 0; i < 12; i++) {
      if (dieMaterials[i]) {
        dieMaterials[i].emissive.setHex(0x000000);
        dieMaterials[i].emissiveIntensity = 0;
      }
    }

    floorGlowMat.opacity = 0;
    if (boardState?.runeOverlayMat) {
      boardState.runeOverlayMat.color.copy(baseRuneColor);
      boardState.runeOverlayMat.opacity = baseRuneOpacity;
    }

    for (const r of shockRings) {
      r.mesh.visible = false;
      r.mat.opacity = 0;
    }
    particlePoints.visible = false;
    particleMat.opacity = 0;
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

    ambientLight.color.setHex(cfg.lights.ambient[0]);
    ambientLight.intensity = cfg.lights.ambient[1];
    hemiLight.color.setHex(cfg.lights.hemi[0]);
    hemiLight.groundColor.setHex(cfg.lights.hemi[1]);
    hemiLight.intensity = cfg.lights.hemi[2];
    keyLight.color.setHex(cfg.lights.key[0]);
    keyLight.intensity = cfg.lights.key[1];
    rimLight.color.setHex(cfg.lights.rim[0]);
    rimLight.intensity = cfg.lights.rim[1];
    rimLight.position.set(...cfg.lights.rim[2]);
    accentLight.color.setHex(cfg.lights.accent[0]);
    accentLight.intensity = cfg.lights.accent[1];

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

    disposeBoardAssets();
    boardState = buildBoardGroup(currentTheme, maxAnisotropy);
    scene.add(boardState.group);

    if (boardState.runeOverlayMat) {
      baseRuneColor.copy(boardState.runeOverlayMat.color);
      baseRuneOpacity = boardState.runeOverlayMat.opacity;
    }

    applyModeLayout();

    if (activeRoll) {
      if (activeRoll.fxDuration > 0) {
        prepareParticles(activeRoll.face === 12);
      }
      activeRoll.orbitStartRot = boardState.orbitRingMesh ? boardState.orbitRingMesh.rotation.z : 0;
    } else {
      resetVisualEffectsQuiet();
    }
  }

  function updateContactShadow(x, y, z, scaleFactor = 1, alphaMul = 1) {
    const restH = d12Data.restY * scaleFactor;
    const heightAbove = Math.max(0, y - restH);
    const spread = (1 + heightAbove * 0.28) * scaleFactor;
    const opacity = Math.max(0.08, 0.58 - heightAbove * 0.16) * alphaMul;
    contactShadowMesh.position.set(x, 0.002, z);
    contactShadowMesh.scale.set(spread, spread, 1);
    contactShadowMat.opacity = opacity;
  }

  function renderOnce() {
    if (disposed) return;
    renderer.render(scene, camera);
  }

  function fitCamera(width, height) {
    viewW = Math.max(1, width);
    viewH = Math.max(1, height);
    const aspect = viewW / viewH;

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
    camera.updateMatrixWorld(true);
  }

  function resize() {
    if (disposed) return;
    const width = container.clientWidth;
    const height = container.clientHeight;
    if (!width || !height) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    renderer.setPixelRatio(dpr);
    renderer.setSize(width, height, false);
    fitCamera(width, height);
    applyModeLayout();
    renderOnce();
  }

  /**
   * 확대형(zoom)에서 CSS transform 계산에 필요한 판의 중심 픽셀과 지름을 반환한다.
   */
  function getZoomMetrics() {
    camera.position.copy(baseCameraPos);
    camera.lookAt(lookAtTarget);
    camera.updateMatrixWorld(true);

    const projectToPx = (vec) => {
      const p = vec.clone().project(camera);
      return {
        x: (p.x * 0.5 + 0.5) * viewW,
        y: (-p.y * 0.5 + 0.5) * viewH,
      };
    };

    const center = projectToPx(new THREE.Vector3(0, 0, 0));
    const leftEdge = projectToPx(new THREE.Vector3(-BOARD_VISUAL_RADIUS, 0, 0));
    const rightEdge = projectToPx(new THREE.Vector3(BOARD_VISUAL_RADIUS, 0, 0));
    const diameterPx = Math.max(40, Math.abs(rightEdge.x - leftEdge.x));

    return {
      boardCenterX: center.x,
      boardCenterY: center.y,
      boardDiameterPx: diameterPx,
      width: viewW,
      height: viewH,
    };
  }

  function stopLoop() {
    if (rafId !== null) {
      cancelAnimationFrame(rafId);
      rafId = null;
    }
  }

  function notifyLanded(rollState, skipped) {
    if (rollState.landed) return;
    rollState.landed = true;
    if (typeof rollState.onLand === 'function') {
      rollState.onLand({ face: rollState.face, skipped });
    }
  }

  function finishActiveRoll(skipped) {
    if (!activeRoll) return;
    const rollState = activeRoll;
    activeRoll = null;
    stopLoop();

    currentFace = rollState.face;
    const endScale = rollState.endScale;
    dieMesh.scale.setScalar(endScale);
    dieMesh.position.set(rollState.endPos.x, d12Data.restY * endScale, rollState.endPos.z);
    dieMesh.quaternion.copy(rollState.targetQuat);
    updateContactShadow(rollState.endPos.x, d12Data.restY * endScale, rollState.endPos.z, endScale, 1);
    resetVisualEffectsQuiet();
    renderOnce();

    notifyLanded(rollState, skipped);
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
      seed.speed = isSuccess ? 0.8 + Math.random() * 1.65 : 1.05 + Math.random() * 1.65;
      seed.upSpeed = isSuccess ? 1.35 + Math.random() * 2.0 : 0.16 + Math.random() * 0.4;
      seed.radius = 0.25 + Math.random() * 0.35;
      seed.swirl = (Math.random() > 0.5 ? 1 : -1) * (0.9 + Math.random() * 1.4);
      seed.delay = Math.random() * 0.14;

      tmpColor.copy(c1).lerp(c2, Math.random() * 0.65);
      particleColors[i * 3] = tmpColor.r;
      particleColors[i * 3 + 1] = tmpColor.g;
      particleColors[i * 3 + 2] = tmpColor.b;
    }
    particleGeo.attributes.color.needsUpdate = true;
    particleMat.size = isSuccess ? 0.26 : 0.23;
  }

  // 확대형(zoom) 기본 포물선 궤적
  function evaluateZoomPose(rollState, u) {
    const { startPos, bounce1Pos, bounce2Pos, endPos } = rollState;
    const restY = d12Data.restY;
    const cornerLift = (d12Data.circumRadius - restY) * 0.5;
    const pos = rollState.tmpPos;

    if (u < 0.42) {
      const p = u / 0.42;
      pos.x = THREE.MathUtils.lerp(startPos.x, bounce1Pos.x, p);
      pos.z = THREE.MathUtils.lerp(startPos.z, bounce1Pos.z, p);
      pos.y = THREE.MathUtils.lerp(startPos.y, restY + cornerLift, p * p) + Math.sin(p * Math.PI) * 0.85;
    } else if (u < 0.72) {
      const p = (u - 0.42) / 0.3;
      const eased = easeOutCubic(p);
      pos.x = THREE.MathUtils.lerp(bounce1Pos.x, bounce2Pos.x, eased);
      pos.z = THREE.MathUtils.lerp(bounce1Pos.z, bounce2Pos.z, eased);
      pos.y = restY + cornerLift * (1 - p * 0.35) + Math.sin(p * Math.PI) * 0.68;
    } else if (u < 0.88) {
      const p = (u - 0.72) / 0.16;
      const eased = easeOutCubic(p);
      pos.x = THREE.MathUtils.lerp(bounce2Pos.x, endPos.x, eased * 0.85);
      pos.z = THREE.MathUtils.lerp(bounce2Pos.z, endPos.z, eased * 0.85);
      pos.y = restY + cornerLift * 0.65 * (1 - p) + Math.sin(p * Math.PI) * 0.18;
    } else {
      const p = (u - 0.88) / 0.12;
      const eased = easeOutCubic(p);
      pos.x = THREE.MathUtils.lerp(THREE.MathUtils.lerp(bounce2Pos.x, endPos.x, 0.85), endPos.x, eased);
      pos.z = THREE.MathUtils.lerp(THREE.MathUtils.lerp(bounce2Pos.z, endPos.z, 0.85), endPos.z, eased);
      pos.y = restY;
    }

    dieMesh.position.copy(pos);
    dieMesh.scale.setScalar(1);
    updateContactShadow(pos.x, pos.y, pos.z, 1, 1);
  }

  // 비행형(flight): 여백 위쪽에서 크게 날아와 작은 판에 가까워지며 축소·착지
  function evaluateFlightPose(rollState, u) {
    const { startPos, midPos, bounce1Pos, bounce2Pos, endPos, flyScale, endScale } = rollState;
    const restY = d12Data.restY * endScale;
    const pos = rollState.tmpPos;
    let curScale = endScale;
    let shadowAlpha = 1;

    if (u < 0.6) {
      // 2차 베지어 호를 그리며 여백을 가로질러 비행
      const p = u / 0.6;
      const eased = easeInOutCubic(p);
      const inv = 1 - eased;
      pos.set(
        inv * inv * startPos.x + 2 * inv * eased * midPos.x + eased * eased * bounce1Pos.x,
        inv * inv * startPos.y + 2 * inv * eased * midPos.y + eased * eased * bounce1Pos.y,
        inv * inv * startPos.z + 2 * inv * eased * midPos.z + eased * eased * bounce1Pos.z
      );

      // 등장 초반에 빠르게 커졌다가 판에 가까워지며 작은 판 크기로 축소
      if (p < 0.18) {
        curScale = THREE.MathUtils.lerp(flyScale * 0.72, flyScale, easeOutCubic(p / 0.18));
      } else {
        const sp = (p - 0.18) / 0.82;
        curScale = THREE.MathUtils.lerp(flyScale, endScale * 1.12, easeInOutCubic(sp));
      }
      shadowAlpha = p < 0.35 ? 0 : (p - 0.35) / 0.65;
    } else if (u < 0.82) {
      // 작은 판 위 첫 번째 바운스
      const p = (u - 0.6) / 0.22;
      const eased = easeOutCubic(p);
      pos.x = THREE.MathUtils.lerp(bounce1Pos.x, bounce2Pos.x, eased);
      pos.z = THREE.MathUtils.lerp(bounce1Pos.z, bounce2Pos.z, eased);
      pos.y = restY + Math.sin(p * Math.PI) * (0.72 * endScale);
      curScale = THREE.MathUtils.lerp(endScale * 1.12, endScale, eased);
      shadowAlpha = 1;
    } else {
      // 두 번째 미세 바운스 후 정중앙 안착
      const p = (u - 0.82) / 0.18;
      const eased = easeOutCubic(p);
      pos.x = THREE.MathUtils.lerp(bounce2Pos.x, endPos.x, eased);
      pos.z = THREE.MathUtils.lerp(bounce2Pos.z, endPos.z, eased);
      pos.y = restY + Math.sin(p * Math.PI) * (0.16 * endScale);
      curScale = endScale;
      shadowAlpha = 1;
    }

    dieMesh.position.copy(pos);
    dieMesh.scale.setScalar(curScale);
    updateContactShadow(pos.x, pos.y, pos.z, curScale, shadowAlpha);
  }

  function evaluateRotation(rollState, u) {
    const spinRemain = 1 - easeOutQuart(u);
    const tumbleRemain = u >= 0.92 ? 0 : 1 - easeOutCubic(u / 0.92);

    const angle1 = -rollState.spinTotal * spinRemain;
    const angle2 = -rollState.tumbleTotal * tumbleRemain;

    const q1 = rollState.tmpQ1.setFromAxisAngle(rollState.rollAxis, angle1);
    const q2 = rollState.tmpQ2.setFromAxisAngle(rollState.tumbleAxis, angle2);

    dieMesh.quaternion.copy(q1).multiply(q2).multiply(rollState.targetQuat);

    if (u > 0.88 && u < 1) {
      const sp = (u - 0.88) / 0.12;
      const wobble = Math.sin(sp * Math.PI * 2) * (1 - sp) * 0.06;
      const qWobble = rollState.tmpQ1.setFromAxisAngle(rollState.rollAxis, wobble);
      dieMesh.quaternion.premultiply(qWobble);
    }
  }

  // 12 / 1 연출은 후반(p: 0.72→1.0)에 0으로 부드럽게 꺼져 화면에 빛이나 붉은 색이 남지 않음
  function updateSpecialEffects(rollState, fxProgress) {
    const cfg = THEME_CONFIGS[currentTheme];
    const isSuccess = rollState.face === 12;
    const isFail = rollState.face === 1;
    if (!isSuccess && !isFail) return;

    const p = Math.max(0, Math.min(1, fxProgress));
    const tailFade = p > 0.72 ? 1 - easeOutCubic((p - 0.72) / 0.28) : 1;
    const endX = rollState.endPos.x;
    const endZ = rollState.endPos.z;
    const isFlight = rollState.mode === 'flight';
    const fxSpread = isFlight ? 1.55 : 1.05;

    if (isSuccess) {
      const pulse = Math.sin(Math.min(1, p * 1.15) * Math.PI) * tailFade;

      floorGlowMat.color.setHex(cfg.fx.critSuccessColor);
      floorGlowMat.opacity = pulse * 0.68;
      floorGlowMesh.position.set(endX, 0.008, endZ);
      floorGlowMesh.scale.setScalar((0.75 + easeOutCubic(p) * 0.9) * fxSpread);

      accentLight.color.setHex(cfg.fx.critSuccessColor);
      accentLight.intensity = cfg.lights.accent[1] + pulse * 3.8;
      rimLight.color.setHex(cfg.fx.critSuccessColor);
      rimLight.intensity = cfg.lights.rim[1] + pulse * 1.4;

      if (dieMaterials[11]) {
        dieMaterials[11].emissive.setHex(cfg.die.emissive12);
        dieMaterials[11].emissiveIntensity = pulse * 0.85;
      }

      if (boardState?.runeOverlayMat) {
        const tmpCol = baseRuneColor.clone().lerp(new THREE.Color(cfg.fx.critSuccessColor), tailFade);
        boardState.runeOverlayMat.color.copy(tmpCol);
        boardState.runeOverlayMat.opacity = baseRuneOpacity + pulse * 0.48;
      }
      if (boardState?.orbitRingMesh) {
        boardState.orbitRingMesh.rotation.z = rollState.orbitStartRot + easeOutCubic(p) * Math.PI * 0.55;
      }

      shockRings.forEach((ring, idx) => {
        const rp = Math.max(0, Math.min(1, (p - idx * 0.14) / 0.8));
        if (rp <= 0 || rp >= 1) {
          ring.mesh.visible = false;
          return;
        }
        ring.mesh.visible = true;
        ring.mesh.position.set(endX, 0.014 + idx * 0.004, endZ);
        ring.mat.color.setHex(idx === 0 ? cfg.fx.critSuccessColor : cfg.fx.critSuccessSub);
        const startR = isFlight ? rollState.endScale * 0.85 : 0.65;
        const s = startR + easeOutCubic(rp) * (2.6 + idx * 0.45) * fxSpread;
        ring.mesh.scale.setScalar(s);
        ring.mat.opacity = (1 - rp) * tailFade * (idx === 0 ? 0.78 : 0.55);
      });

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
        const r = seed.radius * rollState.endScale + easeOutCubic(lp) * seed.speed * 1.75 * fxSpread;
        // 비행형에서는 오른쪽·위쪽 빈 여백으로 입자가 더 시원하게 퍼지도록 약간의 편향 부여
        const driftX = isFlight ? easeOutCubic(lp) * 1.15 : 0;
        const driftZ = isFlight ? -easeOutCubic(lp) * 1.65 : 0;
        particlePositions[i * 3] = endX + Math.cos(angle) * r + driftX;
        particlePositions[i * 3 + 1] = 0.08 + easeOutCubic(lp) * seed.upSpeed * 1.15;
        particlePositions[i * 3 + 2] = endZ + Math.sin(angle) * r + driftZ;
      }
      particleGeo.attributes.position.needsUpdate = true;
      particleMat.opacity = Math.sin(p * Math.PI) * 0.92 * tailFade;

      if (currentTheme === 'obsidian' || currentTheme === 'aether') {
        const lift = Math.sin(p * Math.PI) * 0.12 * rollState.endScale;
        dieMesh.position.y = d12Data.restY * rollState.endScale + lift;
        updateContactShadow(endX, dieMesh.position.y, endZ, rollState.endScale, 1);
      }
    } else {
      const shakeDecay = Math.max(0, 1 - p / 0.4);
      if (shakeDecay > 0) {
        const amp = shakeDecay * shakeDecay * 0.08;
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

      const dip = Math.sin(Math.min(1, p * 1.1) * Math.PI) * tailFade;
      const flicker =
        currentTheme === 'velvet' && p < 0.32
          ? 0.58 + 0.42 * Math.abs(Math.sin(p * 36))
          : currentTheme === 'aether' && p < 0.36
            ? Math.floor(p * 24) % 2 === 0 ? 0.58 : 0.94
            : 1;

      keyLight.intensity = cfg.lights.key[1] * (1 - dip * 0.44) * flicker;
      rimLight.color.copy(new THREE.Color(cfg.lights.rim[0]).lerp(new THREE.Color(cfg.fx.critFailColor), tailFade));
      rimLight.intensity = cfg.lights.rim[1] + dip * 2.0;
      accentLight.color.copy(new THREE.Color(cfg.lights.accent[0]).lerp(new THREE.Color(cfg.fx.critFailColor), tailFade));
      accentLight.intensity = cfg.lights.accent[1] + dip * 2.4;

      if (dieMaterials[0]) {
        dieMaterials[0].emissive.setHex(cfg.die.emissive1);
        dieMaterials[0].emissiveIntensity = dip * 0.8;
      }

      floorGlowMat.color.setHex(cfg.fx.critFailColor);
      floorGlowMat.opacity = dip * 0.56;
      floorGlowMesh.position.set(endX, 0.008, endZ);
      floorGlowMesh.scale.setScalar((1.45 - easeOutCubic(p) * 0.45) * fxSpread);

      if (boardState?.runeOverlayMat) {
        const tmpCol = baseRuneColor.clone().lerp(new THREE.Color(cfg.fx.critFailColor), tailFade);
        boardState.runeOverlayMat.color.copy(tmpCol);
        boardState.runeOverlayMat.opacity = (baseRuneOpacity + dip * 0.38) * flicker;
      }

      const ring0 = shockRings[0];
      const rp0 = Math.min(1, p / 0.72);
      if (rp0 < 1) {
        ring0.mesh.visible = true;
        ring0.mesh.position.set(endX, 0.014, endZ);
        ring0.mat.color.setHex(cfg.fx.critFailColor);
        const startR = 2.65 * fxSpread;
        const endR = Math.max(0.45, rollState.endScale * 0.9);
        ring0.mesh.scale.setScalar(THREE.MathUtils.lerp(startR, endR, easeOutCubic(rp0)));
        ring0.mat.opacity = Math.sin(rp0 * Math.PI) * 0.68 * tailFade;
      } else {
        ring0.mesh.visible = false;
      }
      shockRings[1].mesh.visible = false;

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
        const r = seed.radius * rollState.endScale + easeOutCubic(lp) * seed.speed * 1.7 * fxSpread;
        const driftX = isFlight ? easeOutCubic(lp) * 0.9 : 0;
        const driftZ = isFlight ? -easeOutCubic(lp) * 1.1 : 0;
        particlePositions[i * 3] = endX + Math.cos(angle) * r + driftX;
        particlePositions[i * 3 + 1] = 0.06 + Math.sin(lp * Math.PI) * seed.upSpeed;
        particlePositions[i * 3 + 2] = endZ + Math.sin(angle) * r + driftZ;
      }
      particleGeo.attributes.position.needsUpdate = true;
      particleMat.opacity = Math.sin(p * Math.PI) * 0.8 * tailFade;
    }
  }

  function tick(now) {
    if (disposed || !activeRoll) {
      rafId = null;
      return;
    }

    const elapsed = Math.max(0, now - activeRoll.startTime);
    const rollU = Math.min(1, elapsed / activeRoll.rollDuration);

    if (rollU < 1) {
      if (activeRoll.mode === 'flight') {
        evaluateFlightPose(activeRoll, rollU);
      } else {
        evaluateZoomPose(activeRoll, rollU);
      }
      evaluateRotation(activeRoll, rollU);
    } else {
      const endScale = activeRoll.endScale;
      dieMesh.scale.setScalar(endScale);
      dieMesh.position.set(activeRoll.endPos.x, d12Data.restY * endScale, activeRoll.endPos.z);
      dieMesh.quaternion.copy(activeRoll.targetQuat);
      updateContactShadow(activeRoll.endPos.x, d12Data.restY * endScale, activeRoll.endPos.z, endScale, 1);

      // 주사위가 멈춘 정확한 프레임에 결과 콜백 즉시 실행
      notifyLanded(activeRoll, false);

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

    const isFlight = currentMode === 'flight';
    if (isFlight) {
      updateFlightAnchorWorld();
    }
    const endScale = isFlight ? dockScale : 1;
    const endPos = isFlight
      ? new THREE.Vector3(anchorWorld.x, d12Data.restY * endScale, anchorWorld.z)
      : new THREE.Vector3(0, d12Data.restY, 0);
    const targetQuat = d12Data.faceTargets[targetFace - 1].clone();

    if (prefersReduced || options.instant) {
      currentFace = targetFace;
      dieMesh.scale.setScalar(endScale);
      dieMesh.position.copy(endPos);
      dieMesh.quaternion.copy(targetQuat);
      updateContactShadow(endPos.x, endPos.y, endPos.z, endScale, 1);
      resetVisualEffectsQuiet();
      renderOnce();
      if (typeof options.onLand === 'function') {
        options.onLand({ face: targetFace, skipped: true });
      }
      return Promise.resolve({ face: targetFace, skipped: true });
    }

    const isSpecial = (targetFace === 12 || targetFace === 1) && !options.disableFx;
    const rollDuration = options.duration ?? (isSpecial ? 960 : 440);
    const fxDuration = options.fxDuration ?? (isSpecial ? 900 : 0);

    let startPos;
    let midPos = null;
    let bounce1Pos;
    let bounce2Pos;
    let flyScale = 1;

    if (isFlight) {
      // 여백 위쪽에서 출발해 여백 가운데를 가로질러 왼쪽 아래 작은 판으로 진입
      const maxFlightSpanX = Math.min(viewW - 44, Math.max(anchor.cx + 155, Math.min(viewW * 0.74, 420)));
      const startPxX = maxFlightSpanX + (Math.random() - 0.5) * 24;
      const startPxY = Math.max(54, viewH * (isSpecial ? 0.12 : 0.16)) + (Math.random() - 0.5) * 18;

      const midPxX = THREE.MathUtils.lerp(startPxX, anchor.cx, 0.48) + (Math.random() - 0.5) * 26;
      const midPxY = viewH * (isSpecial ? 0.44 : 0.49);

      const startGround = screenToGround(startPxX, startPxY);
      const midGround = screenToGround(midPxX, midPxY);

      startPos = startGround.clone().lerp(baseCameraPos, isSpecial ? 0.32 : 0.24);
      midPos = midGround.clone().lerp(baseCameraPos, isSpecial ? 0.28 : 0.2);

      const b1Off = 0.72 * endScale;
      const b2Off = 0.22 * endScale;
      bounce1Pos = new THREE.Vector3(anchorWorld.x + b1Off, d12Data.restY * endScale, anchorWorld.z - b1Off * 0.75);
      bounce2Pos = new THREE.Vector3(anchorWorld.x + b2Off, d12Data.restY * endScale, anchorWorld.z - b2Off * 0.55);
      flyScale = Math.min(1.35, endScale * (isSpecial ? 2.65 : 2.15));
    } else {
      const zJitter = (Math.random() - 0.5) * 1.1;
      startPos = new THREE.Vector3(-3.0, 2.2 + Math.random() * 0.3, -0.65 + zJitter);
      bounce1Pos = new THREE.Vector3(-0.72 + (Math.random() - 0.5) * 0.22, d12Data.restY, 0.22 + zJitter * 0.2);
      bounce2Pos = new THREE.Vector3(-0.16 + (Math.random() - 0.5) * 0.12, d12Data.restY, 0.05 + zJitter * 0.08);
    }

    const travelDir = new THREE.Vector3().subVectors(endPos, startPos).setY(0);
    if (travelDir.lengthSq() < 0.001) travelDir.set(1, 0, 0);
    else travelDir.normalize();

    const rollAxis = new THREE.Vector3().crossVectors(new THREE.Vector3(0, 1, 0), travelDir).normalize();
    const tumbleAxis = new THREE.Vector3().crossVectors(rollAxis, new THREE.Vector3(0.15, 0.98, 0.1)).normalize();

    if (fxDuration > 0) {
      prepareParticles(targetFace === 12);
    }
    resetVisualEffectsQuiet();

    return new Promise((resolve) => {
      activeRoll = {
        mode: currentMode,
        face: targetFace,
        startTime: performance.now(),
        rollDuration,
        fxDuration,
        totalDuration: rollDuration + fxDuration,
        startPos,
        midPos,
        bounce1Pos,
        bounce2Pos,
        endPos,
        endScale,
        flyScale,
        targetQuat,
        rollAxis,
        tumbleAxis,
        spinTotal: Math.PI * (isSpecial ? 6.4 : 4.2 + Math.random() * 1.0),
        tumbleTotal: Math.PI * (isSpecial ? 3.6 : 2.2 + Math.random() * 0.8) * (Math.random() > 0.5 ? 1 : -1),
        orbitStartRot: boardState?.orbitRingMesh ? boardState.orbitRingMesh.rotation.z : 0,
        tmpPos: new THREE.Vector3(),
        tmpQ1: new THREE.Quaternion(),
        tmpQ2: new THREE.Quaternion(),
        onLand: options.onLand,
        landed: false,
        resolve,
      };
      rafId = requestAnimationFrame(tick);
    });
  }

  function setTheme(name) {
    if (disposed || !THEME_CONFIGS[name]) return;
    if (name === currentTheme) return;
    applyTheme(name);
    renderOnce();
  }

  function setMode(nextMode) {
    const normalized = nextMode === 'flight' ? 'flight' : 'zoom';
    if (disposed || normalized === currentMode) return;
    if (activeRoll) {
      finishActiveRoll(true);
    }
    currentMode = normalized;
    applyModeLayout();
    renderOnce();
  }

  function setAnchor(nextAnchor) {
    if (disposed || !nextAnchor) return;
    anchor = {
      cx: Number(nextAnchor.cx) || anchor.cx,
      cy: Number(nextAnchor.cy) || anchor.cy,
      sizePx: Math.max(80, Number(nextAnchor.sizePx) || anchor.sizePx),
    };
    if (currentMode === 'flight' && !activeRoll) {
      applyModeLayout();
      renderOnce();
    }
  }

  function skip() {
    if (activeRoll) {
      finishActiveRoll(true);
    }
  }

  function dispose() {
    if (disposed) return;
    if (activeRoll) {
      finishActiveRoll(true);
    }
    disposed = true;
    stopLoop();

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
    skip,
    setTheme,
    setMode,
    setAnchor,
    getZoomMetrics,
    resize,
    dispose,
  };
}
