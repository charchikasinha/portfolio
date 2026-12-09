'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import * as THREE from 'three';

type CandyMode = 'flower' | 'heart' | 'random';

type FlowerPalette = {
  petal: string;
  sheen: string;
  crevice: string;
  dot: string;
  center: string;
};

// Luminous matte-foam flower palettes with soft cream-white polka dots
const FLOWER_PALETTES: FlowerPalette[] = [
  { petal: '#B9DC58', sheen: '#EBF9B5', crevice: '#668C1E', dot: 'rgba(255,255,245,0.44)', center: '#FFB238' },
  { petal: '#F7D2E4', sheen: '#FFF5FA', crevice: '#BF84A4', dot: 'rgba(255,255,255,0.52)', center: '#AD7CE8' },
  { petal: '#F9C9D6', sheen: '#FFF0F4', crevice: '#C87890', dot: 'rgba(255,255,255,0.50)', center: '#E8291C' },
  { petal: '#FF6F47', sheen: '#FFC2AE', crevice: '#B82E0E', dot: 'rgba(255,248,244,0.38)', center: '#FAD2DF' },
  { petal: '#F4EC96', sheen: '#FFFCE0', crevice: '#B0A034', dot: 'rgba(255,255,248,0.52)', center: '#FF863A' },
  { petal: '#C998F5', sheen: '#EEDBFF', crevice: '#7440B2', dot: 'rgba(255,252,255,0.42)', center: '#BCE656' },
  { petal: '#FF96C4', sheen: '#FFD8EA', crevice: '#C4427E', dot: 'rgba(255,252,254,0.44)', center: '#FFE24A' },
  { petal: '#B5CEFA', sheen: '#E8F1FF', crevice: '#6682CA', dot: 'rgba(255,255,255,0.48)', center: '#B6E44E' },
];

// All-red matte-candy hearts with rich dark-red polka dots
const HEART_PALETTES = [
  { base: '#EE2B3B', sheen: '#FF8A94', crevice: '#8A0B18', dot: 'rgba(108,6,18,0.46)' }, // classic candy cherry
  { base: '#E01E37', sheen: '#FF7D8F', crevice: '#7A0816', dot: 'rgba(92,4,14,0.48)' },  // deep ruby red
  { base: '#F43F4E', sheen: '#FF9AA3', crevice: '#9A1120', dot: 'rgba(118,10,22,0.44)' }, // bright strawberry red
];

const CLOVER_PALETTES = [
  { base: '#5BD14E', sheen: '#BEF7B4', crevice: '#1E7A1A', dot: 'rgba(255,255,245,0.42)' },
  { base: '#7CE052', sheen: '#D4FAAD', crevice: '#348A18', dot: 'rgba(255,255,245,0.42)' },
];

const STAR_PALETTES = [
  { base: '#FFE44D', sheen: '#FFF8B8', crevice: '#C49208', dot: 'rgba(255,255,252,0.52)' },
  { base: '#FF92C4', sheen: '#FFD4E9', crevice: '#BD3A78', dot: 'rgba(255,252,255,0.46)' },
  { base: '#9BC8FF', sheen: '#DCEBFF', crevice: '#4476C2', dot: 'rgba(255,255,255,0.48)' },
];

const WAVE_COUNTS = [4, 8, 12, 18, 27, 40, 60];
const MAX_PACKING_RATIO = 0.80;
const HARD_CAP = 320;

// Shared parametric sculpted matte-foam shell builder from any 2D polar contour (x(t), y(t))!
type ContourPoint = {
  x: number;
  y: number;
  scoop?: number;
  notchAO?: number;
};

function buildSculptedCandyMesh(
  samplePerimeter: (t01: number) => ContourPoint,
  segTheta: number,
  creviceHex: string,
  baseHex: string,
  opts?: { halfWall?: number; bevelH?: number; centerDimple?: number; curl?: number; dome?: number }
): THREE.BufferGeometry {
  const segU = 13;
  const halfWall = opts?.halfWall ?? 0.16;
  const bevelH = opts?.bevelH ?? 0.085;
  const bevelStart = 0.84;
  const centerDimple = opts?.centerDimple ?? 0.055;
  const curl = opts?.curl ?? 0.065;
  const dome = opts?.dome ?? 0.0;

  const positions: number[] = [];
  const uvs: number[] = [];
  const colors: number[] = [];
  const indices: number[] = [];

  const baseCol = new THREE.Color(baseHex);
  const crevCol = new THREE.Color(creviceHex);
  const aoRatio = new THREE.Color(
    Math.min(1, crevCol.r / Math.max(0.08, baseCol.r)),
    Math.min(1, crevCol.g / Math.max(0.08, baseCol.g)),
    Math.min(1, crevCol.b / Math.max(0.08, baseCol.b))
  );
  const whiteCol = new THREE.Color(1, 1, 1);
  const tmpCol = new THREE.Color();

  const perim: ContourPoint[] = [];
  for (let it = 0; it <= segTheta; it++) {
    perim.push(samplePerimeter(it / segTheta));
  }

  function pushVert(x: number, y: number, z: number, ao: number) {
    positions.push(x, y, z);
    uvs.push(x * 0.5 + 0.5, y * 0.5 + 0.5);
    tmpCol.copy(aoRatio).lerp(whiteCol, ao);
    colors.push(tmpCol.r, tmpCol.g, tmpCol.b);
  }

  function buildCap(side: 1 | -1) {
    const centerIdx = positions.length / 3;
    const centerZ = side * (halfWall + bevelH - centerDimple + dome);
    pushVert(0, 0, centerZ, centerDimple > 0 ? 0.74 : 1.0);

    const ringStart = positions.length / 3;
    for (let iu = 1; iu <= segU; iu++) {
      const u = iu / segU;
      for (let it = 0; it <= segTheta; it++) {
        const pt = perim[it];
        const x = pt.x * u;
        const y = pt.y * u;

        let zMag = halfWall + bevelH;
        if (u > bevelStart) {
          const bt = (u - bevelStart) / (1 - bevelStart);
          zMag = halfWall + bevelH * Math.sqrt(Math.max(0, 1 - bt * bt));
        }

        const scoopBell = Math.sin(Math.min(1, Math.max(0, (u - 0.18) / 0.70)) * Math.PI);
        const scoop = -(pt.scoop ?? 0) * scoopBell;
        const dimple = centerDimple > 0 && u < 0.30 ? -centerDimple * Math.pow(1 - u / 0.30, 2) : 0;
        const domeLift = dome * (1 - u * u);
        const edgeCurl = curl * u * u;

        const z = side * (zMag + scoop + dimple + domeLift) + edgeCurl;

        const centerAO = centerDimple > 0 && u < 0.34 ? 0.76 + 0.24 * (u / 0.34) : 1.0;
        const notchAO = 1.0 - (pt.notchAO ?? 0) * (1 - u * 0.3);
        const sideAO = side === -1 ? 0.86 : 1.0;
        const ao = Math.min(1, Math.max(0.54, centerAO * notchAO * sideAO));

        pushVert(x, y, z, ao);
      }
    }

    const stride = segTheta + 1;
    for (let it = 0; it < segTheta; it++) {
      const a = ringStart + it;
      const b = ringStart + it + 1;
      if (side === 1) indices.push(centerIdx, a, b);
      else indices.push(centerIdx, b, a);
    }
    for (let iu = 1; iu < segU; iu++) {
      const r0 = ringStart + (iu - 1) * stride;
      const r1 = ringStart + iu * stride;
      for (let it = 0; it < segTheta; it++) {
        const a = r0 + it;
        const b = r0 + it + 1;
        const c = r1 + it;
        const d = r1 + it + 1;
        if (side === 1) indices.push(a, c, b, b, c, d);
        else indices.push(a, b, c, b, d, c);
      }
    }
    return { outerRingStart: ringStart + (segU - 1) * stride };
  }

  const topCap = buildCap(1);
  const botCap = buildCap(-1);

  const wallBands = 4;
  const wallStart = positions.length / 3;
  const stride = segTheta + 1;

  for (let ib = 0; ib <= wallBands; ib++) {
    const f = ib / wallBands;
    for (let it = 0; it <= segTheta; it++) {
      const topIdx = (topCap.outerRingStart + it) * 3;
      const botIdx = (botCap.outerRingStart + it) * 3;
      const x = positions[topIdx] * (1 - f) + positions[botIdx] * f;
      const y = positions[topIdx + 1] * (1 - f) + positions[botIdx + 1] * f;
      const z = positions[topIdx + 2] * (1 - f) + positions[botIdx + 2] * f;
      const wallAO = 0.94 - f * 0.34;
      pushVert(x, y, z, wallAO);
    }
  }

  for (let ib = 0; ib < wallBands; ib++) {
    const r0 = wallStart + ib * stride;
    const r1 = wallStart + (ib + 1) * stride;
    for (let it = 0; it < segTheta; it++) {
      const a = r0 + it;
      const b = r0 + it + 1;
      const c = r1 + it;
      const d = r1 + it + 1;
      indices.push(a, c, b, b, c, d);
    }
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geo.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return geo;
}

// 1) Flower contour (4 or 5 petals)
function createFlowerGeometry(petals: 4 | 5, creviceHex: string, baseHex: string) {
  const innerR = petals === 4 ? 0.22 : 0.25;
  return buildSculptedCandyMesh(
    (t01) => {
      const theta = t01 * Math.PI * 2;
      const step = (Math.PI * 2) / petals;
      const local = (((theta % step) + step) % step) / step;
      const absT = Math.abs((local - 0.5) * 2);
      const profile = Math.pow(Math.max(0, 1 - Math.pow(absT, 2.75)), 0.52);
      const tipShape = 1.0 + 0.045 * Math.cos(absT * Math.PI * 2);
      const R = innerR + (1.0 - innerR) * profile * tipShape;
      const centerWave = Math.cos(Math.min(1, absT * 1.15) * (Math.PI * 0.5));
      return {
        x: Math.cos(theta) * R,
        y: Math.sin(theta) * R,
        scoop: 0.055 * centerWave * centerWave * profile,
        notchAO: 0.22 * Math.pow(absT, 5),
      };
    },
    petals * 36,
    creviceHex,
    baseHex,
    { halfWall: 0.16, bevelH: 0.085, centerDimple: 0.065, curl: 0.08 }
  );
}

// 2) Chubby sculpted 3D Candy Heart contour (smooth center, no crease artifact)
function createHeartGeometry(creviceHex: string, baseHex: string) {
  return buildSculptedCandyMesh(
    (t01) => {
      const a = (1 - t01) * Math.PI * 2;
      const rawX = 16 * Math.pow(Math.sin(a), 3);
      const rawY = 13 * Math.cos(a) - 5 * Math.cos(2 * a) - 2 * Math.cos(3 * a) - Math.cos(4 * a);
      const x = rawX / 16.5;
      const y = (rawY + 2.2) / 16.5;
      const topCleft = Math.exp(-Math.pow(a < Math.PI ? a : Math.PI * 2 - a, 2) * 14);
      return {
        x,
        y,
        scoop: 0,
        notchAO: 0.14 * topCleft,
      };
    },
    128,
    creviceHex,
    baseHex,
    { halfWall: 0.17, bevelH: 0.11, centerDimple: 0, curl: 0, dome: 0.10 }
  );
}

// 3) Plump 4-leaf Lucky Clover contour
function createCloverGeometry(creviceHex: string, baseHex: string) {
  return buildSculptedCandyMesh(
    (t01) => {
      const theta = t01 * Math.PI * 2;
      const step = (Math.PI * 2) / 4;
      const local = (((theta % step) + step) % step) / step;
      const absT = Math.abs((local - 0.5) * 2); // 0 = leaf center, 1 = notch between leaves
      // Heart-notched clover leaf! Slight cute dimple right at the outer tip (absT ≈ 0)
      const lobe = Math.pow(Math.max(0, 1 - Math.pow(absT, 2.5)), 0.50);
      const heartDip = 1.0 - 0.16 * Math.exp(-absT * absT * 18);
      const R = 0.20 + 0.84 * lobe * heartDip;
      return {
        x: Math.cos(theta) * R,
        y: Math.sin(theta) * R,
        scoop: 0.045 * lobe,
        notchAO: 0.24 * Math.pow(absT, 5),
      };
    },
    144,
    creviceHex,
    baseHex,
    { halfWall: 0.15, bevelH: 0.085, centerDimple: 0.045, curl: 0.06 }
  );
}

// 4) Plump rounded 5-point Candy Star contour
function createStarGeometry(creviceHex: string, baseHex: string) {
  return buildSculptedCandyMesh(
    (t01) => {
      const theta = t01 * Math.PI * 2 + Math.PI / 2;
      const wave = Math.cos(5 * (theta - Math.PI / 2));
      // Soft rounded-tip star (squishy plush star, not sharp points!)
      const R = 0.72 + 0.30 * Math.sign(wave) * Math.pow(Math.abs(wave), 0.82);
      const valley = Math.max(0, -wave);
      return {
        x: Math.cos(theta) * R,
        y: Math.sin(theta) * R,
        scoop: 0,
        notchAO: 0.18 * valley * valley,
      };
    },
    140,
    creviceHex,
    baseHex,
    { halfWall: 0.15, bevelH: 0.10, centerDimple: 0, curl: 0.02, dome: 0.11 }
  );
}

// 5) Plump Candy Smiley Coin contour
function createCoinGeometry(creviceHex: string, baseHex: string) {
  return buildSculptedCandyMesh(
    (t01) => {
      const theta = t01 * Math.PI * 2;
      return { x: Math.cos(theta) * 0.90, y: Math.sin(theta) * 0.90, scoop: 0, notchAO: 0 };
    },
    72,
    creviceHex,
    baseHex,
    { halfWall: 0.16, bevelH: 0.10, centerDimple: 0, curl: 0, dome: 0.07 }
  );
}

// 6) Smoothly subdivided 3D Matte-Foam Rainbow Arch (perfectly curved concentric stripes!)
function createRainbowGeometry(): THREE.BufferGeometry {
  const segArc = 48;
  const segRad = 12;
  const innerR = 0.42;
  const outerR = 1.00;
  const halfWall = 0.15;
  const bevelH = 0.085;
  const yShift = -0.34;

  const positions: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];

  function pushV(x: number, y: number, z: number, u: number, v: number) {
    positions.push(x, y, z);
    uvs.push(u, v);
  }

  // Smooth rounded bevel height across both radial (v) and end-cap (u) edges
  function archZ(u: number, v: number) {
    const edgeV = Math.min(v, 1 - v);
    const edgeU = Math.min(u, 1 - u);
    const bevelMarginV = 0.16;
    const bevelMarginU = 0.07;
    let factor = 1.0;
    if (edgeV < bevelMarginV) {
      const t = 1 - edgeV / bevelMarginV;
      factor = Math.min(factor, Math.sqrt(Math.max(0, 1 - t * t)));
    }
    if (edgeU < bevelMarginU) {
      const t = 1 - edgeU / bevelMarginU;
      factor = Math.min(factor, Math.sqrt(Math.max(0, 1 - t * t)));
    }
    return halfWall + bevelH * factor;
  }

  const stride = segArc + 1;
  // Build front (+1) and back (-1) curved arch faces
  function buildFace(side: 1 | -1) {
    const start = positions.length / 3;
    for (let ir = 0; ir <= segRad; ir++) {
      const v = ir / segRad;
      const r = innerR + (outerR - innerR) * v;
      for (let ia = 0; ia <= segArc; ia++) {
        const u = ia / segArc;
        const ang = (1 - u) * Math.PI; // pi (left) -> 0 (right)
        const x = Math.cos(ang) * r;
        const y = Math.sin(ang) * r + yShift;
        const z = side * archZ(u, v);
        pushV(x, y, z, u, v);
      }
    }
    for (let ir = 0; ir < segRad; ir++) {
      for (let ia = 0; ia < segArc; ia++) {
        const a = start + ir * stride + ia;
        const b = a + 1;
        const c = a + stride;
        const d = c + 1;
        if (side === 1) indices.push(a, b, c, b, d, c);
        else indices.push(a, c, b, b, c, d);
      }
    }
    return start;
  }

  const frontStart = buildFace(1);
  const backStart = buildFace(-1);

  // Stitch perimeter wall between two ring vertex lists
  function stitchWall(frontIdxList: number[], backIdxList: number[], flip: boolean) {
    const wallStart = positions.length / 3;
    const count = frontIdxList.length;
    for (let i = 0; i < count; i++) {
      const fi = frontIdxList[i];
      pushV(positions[fi * 3], positions[fi * 3 + 1], positions[fi * 3 + 2], uvs[fi * 2], uvs[fi * 2 + 1]);
    }
    for (let i = 0; i < count; i++) {
      const bi = backIdxList[i];
      pushV(positions[bi * 3], positions[bi * 3 + 1], positions[bi * 3 + 2], uvs[bi * 2], uvs[bi * 2 + 1]);
    }
    for (let i = 0; i < count - 1; i++) {
      const a = wallStart + i;
      const b = wallStart + i + 1;
      const c = wallStart + count + i;
      const d = wallStart + count + i + 1;
      if (flip) indices.push(a, b, c, b, d, c);
      else indices.push(a, c, b, b, c, d);
    }
  }

  // Outer arch rim (ir = segRad)
  const outerF: number[] = [], outerB: number[] = [];
  const innerF: number[] = [], innerB: number[] = [];
  for (let ia = 0; ia <= segArc; ia++) {
    outerF.push(frontStart + segRad * stride + ia);
    outerB.push(backStart + segRad * stride + ia);
    innerF.push(frontStart + ia);
    innerB.push(backStart + ia);
  }
  stitchWall(outerF, outerB, true);
  stitchWall(innerF, innerB, false);

  // Left & Right flat bottom feet (ia = 0 and ia = segArc)
  const leftF: number[] = [], leftB: number[] = [];
  const rightF: number[] = [], rightB: number[] = [];
  for (let ir = 0; ir <= segRad; ir++) {
    leftF.push(frontStart + ir * stride);
    leftB.push(backStart + ir * stride);
    rightF.push(frontStart + ir * stride + segArc);
    rightB.push(backStart + ir * stride + segArc);
  }
  stitchWall(leftF, leftB, true);
  stitchWall(rightF, rightB, false);

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return geo;
}

function createRainbowTexture(): THREE.CanvasTexture {
  const size = 256;
  const c = document.createElement('canvas');
  c.width = size;
  c.height = size;
  const ctx = c.getContext('2d')!;
  // Inner -> Outer rainbow candy stripes
  const bands = ['#C998F5', '#9BC8FF', '#8EE064', '#FFF066', '#FF9F47', '#FF634A'];
  const bh = size / bands.length;
  bands.forEach((col, i) => {
    ctx.fillStyle = col;
    ctx.fillRect(0, size - (i + 1) * bh, size, bh + 1);
  });
  // Soft light cream polka dots across the rainbow!
  ctx.fillStyle = 'rgba(255,255,252,0.46)';
  for (let i = 0; i < bands.length; i++) {
    const cy = size - (i + 0.5) * bh;
    for (let x = 16; x < size; x += 36) {
      const off = (i % 2) * 18;
      ctx.beginPath();
      ctx.arc((x + off) % size, cy, 4.2, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createPolkaTexture(baseHex: string, dotRgba: string): THREE.CanvasTexture {
  const size = 256;
  const c = document.createElement('canvas');
  c.width = size;
  c.height = size;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = baseHex;
  ctx.fillRect(0, 0, size, size);

  ctx.fillStyle = dotRgba;
  const spacing = 46;
  const r = 4.6;
  for (let y = 0; y < size + spacing; y += spacing) {
    const off = (Math.round(y / spacing) % 2) * (spacing / 2);
    for (let x = -spacing; x < size + spacing; x += spacing) {
      ctx.beginPath();
      ctx.arc(x + off, y, r, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createSmileyTexture(): THREE.CanvasTexture {
  const size = 256;
  const c = document.createElement('canvas');
  c.width = size;
  c.height = size;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = '#FFE24A';
  ctx.fillRect(0, 0, size, size);

  // Subtle light polka dots around outer ring
  ctx.fillStyle = 'rgba(255,255,250,0.44)';
  const spacing = 44;
  for (let y = 0; y < size + spacing; y += spacing) {
    const off = (Math.round(y / spacing) % 2) * (spacing / 2);
    for (let x = -spacing; x < size + spacing; x += spacing) {
      ctx.beginPath();
      ctx.arc(x + off, y, 4.4, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // Cute rosy blush cheeks
  ctx.fillStyle = 'rgba(255, 118, 152, 0.42)';
  ctx.beginPath();
  ctx.ellipse(76, 144, 17, 11, 0, 0, Math.PI * 2);
  ctx.ellipse(180, 144, 17, 11, 0, 0, Math.PI * 2);
  ctx.fill();

  // Happy dark eyes + curved smile
  ctx.fillStyle = '#2B2522';
  ctx.beginPath();
  ctx.ellipse(96, 108, 10, 14, 0, 0, Math.PI * 2);
  ctx.ellipse(160, 108, 10, 14, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeStyle = '#2B2522';
  ctx.lineWidth = 10;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.arc(128, 128, 42, 0.22 * Math.PI, 0.78 * Math.PI);
  ctx.stroke();

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

type Body = {
  mesh: THREE.Group;
  x: number;
  y: number;
  z: number;
  vx: number;
  vy: number;
  r: number;
  baseScale: number;
  targetScale: number;
  scale: number;
  vrx: number;
  vry: number;
  vrz: number;
  age: number;
  originX: number;
  originY: number;
  contacts: number;
};

export default function BloomCanvas() {
  const hostRef = useRef<HTMLDivElement>(null);
  const pointerDownRef = useRef<((clientX: number, clientY: number) => void) | null>(null);
  const pointerMoveRef = useRef<((clientX: number, clientY: number) => void) | null>(null);
  const resetRef = useRef<(() => void) | null>(null);

  const [activeMode, setActiveMode] = useState<CandyMode | null>(null);
  const [hoveredMode, setHoveredMode] = useState<CandyMode | null>(null);
  const [count, setCount] = useState(0);
  const [nextBatch, setNextBatch] = useState(WAVE_COUNTS[0]);
  const [isFull, setIsFull] = useState(false);
  const [stillMode, setStillMode] = useState(false);
  const [returnHref, setReturnHref] = useState('/');

  useEffect(() => {
    try {
      const saved = sessionStorage.getItem('charchika-bloom-return');
      if (saved && saved.startsWith('/') && !saved.startsWith('/bloom')) {
        setReturnHref(saved);
      }
    } catch {
      // ignore
    }
  }, []);

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;

    const params = new URLSearchParams(window.location.search);
    const stillParam = params.get('still');
    const isCharm = stillParam === 'charm';
    const isStill = stillParam === '1' || stillParam === 'candies' || isCharm;
    setStillMode(isStill);

    let width = window.innerWidth;
    let height = window.innerHeight;

    const scene = new THREE.Scene();
    scene.background = isCharm ? null : new THREE.Color('#F7F6F2');

    const camera = new THREE.PerspectiveCamera(30, width / height, 0.1, 100);
    camera.position.set(0, 0, isCharm ? 7.2 : 26);

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: isCharm, preserveDrawingBuffer: isStill });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(width, height);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.NoToneMapping;
    renderer.shadowMap.enabled = !isCharm;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    if (isCharm) renderer.setClearColor(0x000000, 0);
    host.appendChild(renderer.domElement);

    const hemi = new THREE.HemisphereLight('#FFFFFF', '#E6DCE8', 1.35);
    scene.add(hemi);

    const key = new THREE.DirectionalLight('#FFFFFF', 1.15);
    key.position.set(-4, 11, 14);
    key.castShadow = true;
    key.shadow.mapSize.width = 2048;
    key.shadow.mapSize.height = 2048;
    key.shadow.camera.near = 2;
    key.shadow.camera.far = 40;
    key.shadow.camera.left = -14;
    key.shadow.camera.right = 14;
    key.shadow.camera.top = 10;
    key.shadow.camera.bottom = -10;
    key.shadow.bias = -0.0005;
    key.shadow.radius = 4;
    scene.add(key);

    const rim = new THREE.DirectionalLight('#FFF5FA', 0.45);
    rim.position.set(9, -6, 10);
    scene.add(rim);

    // --- Pre-build all 3D matte-candy assets ---
    const centerGeo = new THREE.SphereGeometry(0.31, 28, 22);
    centerGeo.scale(1, 1, 0.68);

    const flowerAssets = FLOWER_PALETTES.map((p) => {
      const g4 = createFlowerGeometry(4, p.crevice, p.petal);
      const g5 = createFlowerGeometry(5, p.crevice, p.petal);
      const tex = createPolkaTexture(p.petal, p.dot);
      const petalMat = new THREE.MeshPhysicalMaterial({
        vertexColors: true,
        map: tex,
        roughness: 0.78,
        metalness: 0,
        sheen: 0.45,
        sheenRoughness: 0.72,
        sheenColor: new THREE.Color(p.sheen),
      });
      const centerMat = new THREE.MeshPhysicalMaterial({
        color: new THREE.Color(p.center),
        roughness: 0.68,
        metalness: 0,
        sheen: 0.35,
        sheenRoughness: 0.65,
        sheenColor: new THREE.Color('#FFFFFF'),
      });
      return { g4, g5, tex, petalMat, centerMat };
    });

    const heartAssets = HEART_PALETTES.map((p) => {
      const geo = createHeartGeometry(p.crevice, p.base);
      const tex = createPolkaTexture(p.base, p.dot);
      const mat = new THREE.MeshPhysicalMaterial({
        vertexColors: true,
        map: tex,
        roughness: 0.74,
        metalness: 0,
        sheen: 0.45,
        sheenRoughness: 0.68,
        sheenColor: new THREE.Color(p.sheen),
      });
      return { geo, tex, mat };
    });

    const cloverAssets = CLOVER_PALETTES.map((p) => {
      const geo = createCloverGeometry(p.crevice, p.base);
      const tex = createPolkaTexture(p.base, p.dot);
      const mat = new THREE.MeshPhysicalMaterial({
        vertexColors: true,
        map: tex,
        roughness: 0.78,
        metalness: 0,
        sheen: 0.42,
        sheenRoughness: 0.72,
        sheenColor: new THREE.Color(p.sheen),
      });
      const stemMat = new THREE.MeshPhysicalMaterial({
        color: new THREE.Color(p.base),
        roughness: 0.78,
        metalness: 0,
        sheen: 0.35,
        sheenRoughness: 0.72,
        sheenColor: new THREE.Color(p.sheen),
      });
      return { geo, tex, mat, stemMat };
    });
    const stemGeo = new THREE.CapsuleGeometry(0.085, 0.36, 8, 12);

    const starAssets = STAR_PALETTES.map((p) => {
      const geo = createStarGeometry(p.crevice, p.base);
      const tex = createPolkaTexture(p.base, p.dot);
      const mat = new THREE.MeshPhysicalMaterial({
        vertexColors: true,
        map: tex,
        roughness: 0.74,
        metalness: 0,
        sheen: 0.45,
        sheenRoughness: 0.70,
        sheenColor: new THREE.Color(p.sheen),
      });
      return { geo, tex, mat };
    });

    const smileyGeo = createCoinGeometry('#C99610', '#FFE24A');
    const smileyTex = createSmileyTexture();
    const smileyMat = new THREE.MeshPhysicalMaterial({
      vertexColors: true,
      map: smileyTex,
      roughness: 0.74,
      metalness: 0,
      sheen: 0.40,
      sheenRoughness: 0.68,
      sheenColor: new THREE.Color('#FFF8B8'),
    });

    const rainbowGeo = createRainbowGeometry();
    const rainbowTex = createRainbowTexture();
    const rainbowMat = new THREE.MeshPhysicalMaterial({
      map: rainbowTex,
      roughness: 0.76,
      metalness: 0,
      sheen: 0.40,
      sheenRoughness: 0.70,
      sheenColor: new THREE.Color('#FFFFFF'),
    });

    const makeFlower = (petals: 4 | 5, idx: number) => {
      const group = new THREE.Group();
      const a = flowerAssets[idx % flowerAssets.length];
      const m = new THREE.Mesh(petals === 4 ? a.g4 : a.g5, a.petalMat);
      m.castShadow = true;
      m.receiveShadow = true;
      const cf = new THREE.Mesh(centerGeo, a.centerMat);
      cf.position.z = 0.16;
      cf.castShadow = true;
      cf.receiveShadow = true;
      const cb = new THREE.Mesh(centerGeo, a.centerMat);
      cb.position.z = -0.16;
      cb.castShadow = true;
      cb.receiveShadow = true;
      group.add(m, cf, cb);
      return group;
    };

    const makeHeart = (idx: number) => {
      const group = new THREE.Group();
      const a = heartAssets[idx % heartAssets.length];
      const m = new THREE.Mesh(a.geo, a.mat);
      m.castShadow = true;
      m.receiveShadow = true;
      group.add(m);
      return group;
    };

    const makeClover = (idx: number) => {
      const group = new THREE.Group();
      const a = cloverAssets[idx % cloverAssets.length];
      const m = new THREE.Mesh(a.geo, a.mat);
      m.castShadow = true;
      m.receiveShadow = true;
      const stem = new THREE.Mesh(stemGeo, a.stemMat);
      stem.position.set(0.06, -0.78, 0);
      stem.rotation.z = 0.22;
      stem.castShadow = true;
      stem.receiveShadow = true;
      group.add(m, stem);
      return group;
    };

    const makeStar = (idx: number) => {
      const group = new THREE.Group();
      const a = starAssets[idx % starAssets.length];
      const m = new THREE.Mesh(a.geo, a.mat);
      m.castShadow = true;
      m.receiveShadow = true;
      group.add(m);
      return group;
    };

    const makeSmiley = () => {
      const group = new THREE.Group();
      const m = new THREE.Mesh(smileyGeo, smileyMat);
      m.castShadow = true;
      m.receiveShadow = true;
      group.add(m);
      return group;
    };

    const makeRainbow = () => {
      const group = new THREE.Group();
      const m = new THREE.Mesh(rainbowGeo, rainbowMat);
      m.castShadow = true;
      m.receiveShadow = true;
      group.add(m);
      return group;
    };

    const makeCandyForMode = (activeMode: CandyMode) => {
      if (activeMode === 'flower') {
        return makeFlower(Math.random() < 0.55 ? 4 : 5, Math.floor(Math.random() * FLOWER_PALETTES.length));
      }
      if (activeMode === 'heart') {
        return makeHeart(Math.floor(Math.random() * HEART_PALETTES.length));
      }
      // Random mix: rainbows, green clovers, red hearts, smileys, stars, & flowers!
      const roll = Math.random();
      if (roll < 0.18) return makeRainbow();
      if (roll < 0.35) return makeClover(Math.floor(Math.random() * CLOVER_PALETTES.length));
      if (roll < 0.52) return makeHeart(Math.floor(Math.random() * HEART_PALETTES.length));
      if (roll < 0.69) return makeSmiley();
      if (roll < 0.85) return makeStar(Math.floor(Math.random() * STAR_PALETTES.length));
      return makeFlower(Math.random() < 0.55 ? 4 : 5, Math.floor(Math.random() * FLOWER_PALETTES.length));
    };

    // ?still=charm (single transparent flower for corner charm) or ?still=candies
    if (isCharm) {
      const hero = makeFlower(4, 0);
      hero.position.set(0, 0, 0);
      hero.scale.setScalar(1.38);
      hero.rotation.set(0.38, -0.32, -0.16);
      scene.add(hero);
      renderer.render(scene, camera);
    } else if (isStill) {
      const samples: { g: THREE.Group; x: number; y: number; rx: number; ry: number; rz: number }[] = [
        { g: makeFlower(4, 0), x: -4.6, y: 1.8, rx: 0.48, ry: -0.32, rz: -0.2 },
        { g: makeHeart(0), x: -1.5, y: 1.8, rx: 0.38, ry: 0.32, rz: -0.12 },
        { g: makeRainbow(), x: 1.6, y: 1.8, rx: 0.35, ry: -0.35, rz: 0.08 },
        { g: makeClover(0), x: 4.7, y: 1.8, rx: 0.44, ry: 0.28, rz: -0.1 },
        { g: makeSmiley(), x: -3.1, y: -2.0, rx: 0.34, ry: -0.28, rz: 0.08 },
        { g: makeStar(0), x: 0.0, y: -2.0, rx: 0.44, ry: 0.34, rz: -0.15 },
        { g: makeHeart(1), x: 3.1, y: -2.0, rx: 0.42, ry: -0.36, rz: 0.16 },
      ];
      for (const s of samples) {
        s.g.position.set(s.x, s.y, 0);
        s.g.scale.setScalar(1.22);
        s.g.rotation.set(s.rx, s.ry, s.rz);
        scene.add(s.g);
      }
      renderer.render(scene, camera);
    }

    const bodies: Body[] = [];
    let clickIdx = 0;
    let chosenMode: CandyMode | null = null;
    let hoveredOpt: CandyMode | null = null;
    let elapsed = 0;

    const getWorldBounds = () => {
      const vFovRad = (camera.fov * Math.PI) / 180;
      const halfH = Math.tan(vFovRad / 2) * camera.position.z;
      const halfW = halfH * camera.aspect;
      return { halfW, halfH };
    };

    // --- 3 Real Floating 3D Selector Candies in a Centered Top Row (Zero Boxes!) ---
    type SelectorCandy = {
      id: CandyMode;
      group: THREE.Group;
      baseRx: number;
      baseRy: number;
      baseRz: number;
      phase: number;
      curScale: number;
    };

    const selectorCandies: SelectorCandy[] = isStill
      ? []
      : [
          { id: 'flower', group: makeFlower(4, 0), baseRx: 0.36, baseRy: -0.28, baseRz: -0.14, phase: 0, curScale: 1 },
          { id: 'heart', group: makeHeart(0), baseRx: 0.28, baseRy: 0.24, baseRz: -0.06, phase: 1.6, curScale: 1 },
          { id: 'random', group: makeRainbow(), baseRx: 0.28, baseRy: -0.22, baseRz: 0.05, phase: 3.2, curScale: 1 },
        ];

    const layoutSelectorCandies = () => {
      if (isStill) return;
      const { halfW, halfH } = getWorldBounds();
      const sFactor = Math.min(1, Math.max(0.68, Math.min(width, height) / 760));
      const spacing = Math.min(2.75, halfW * 0.56);
      const topY = halfH - 3.65 * sFactor;
      const xs = [-spacing, 0, spacing];
      selectorCandies.forEach((sc, i) => {
        sc.group.position.set(xs[i], topY, 1.5);
        sc.group.rotation.set(sc.baseRx, sc.baseRy, sc.baseRz);
        sc.group.scale.setScalar(0.96 * sFactor);
      });
    };

    for (const sc of selectorCandies) scene.add(sc.group);
    layoutSelectorCandies();

    const getFillRatio = () => {
      const { halfW, halfH } = getWorldBounds();
      const viewArea = Math.max(1, 4 * halfW * halfH);
      let occupied = 0;
      for (let i = 0; i < bodies.length; i++) {
        const effR = bodies[i].targetScale * 0.88;
        occupied += Math.PI * effR * effR;
      }
      return { ratio: occupied / viewArea, viewArea, occupied };
    };

    const screenToWorld = (clientX: number, clientY: number) => {
      const { halfW, halfH } = getWorldBounds();
      const wx = (clientX / width - 0.5) * 2 * halfW;
      const wy = (0.5 - clientY / height) * 2 * halfH;
      return { wx, wy };
    };

    // Hit-test the 3 floating 3D selector candies in world space
    const hitTestSelector = (clientX: number, clientY: number): SelectorCandy | null => {
      if (chosenMode !== null || isStill) return null;
      const { wx, wy } = screenToWorld(clientX, clientY);
      const sFactor = Math.min(1, Math.max(0.68, Math.min(width, height) / 760));
      const hitR = 1.25 * sFactor;
      for (const sc of selectorCandies) {
        if (Math.hypot(wx - sc.group.position.x, wy - sc.group.position.y) <= hitR) {
          return sc;
        }
      }
      return null;
    };

    const spawnWaveAt = (wx: number, wy: number, modeToSpawn: CandyMode) => {
      const { ratio, viewArea, occupied } = getFillRatio();
      if (ratio >= MAX_PACKING_RATIO || bodies.length >= HARD_CAP) {
        setIsFull(true);
        return;
      }

      const rawBatch =
        clickIdx < WAVE_COUNTS.length
          ? WAVE_COUNTS[clickIdx]
          : Math.round(WAVE_COUNTS[WAVE_COUNTS.length - 1] * Math.pow(1.5, clickIdx - WAVE_COUNTS.length + 1));

      const sizeFactor = Math.min(1, Math.max(0.68, Math.min(width, height) / 760));
      const avgArea = Math.PI * Math.pow(0.86 * sizeFactor * 0.88, 2);
      const remainingArea = Math.max(0, viewArea * MAX_PACKING_RATIO - occupied);
      const roomFor = Math.max(1, Math.floor(remainingArea / avgArea));
      const batch = Math.min(rawBatch, roomFor, HARD_CAP - bodies.length);

      for (let i = 0; i < batch; i++) {
        const group = makeCandyForMode(modeToSpawn);

        const ang = (Math.PI * 2 * i) / batch + (Math.random() - 0.5) * 0.45;
        const speed = 0.075 + Math.random() * 0.085;
        const baseScale = (0.68 + Math.random() * 0.42) * sizeFactor;
        const x = wx + Math.cos(ang) * (0.20 + Math.random() * 0.42);
        const y = wy + Math.sin(ang) * (0.20 + Math.random() * 0.42);
        const z = (Math.random() - 0.5) * 3.2;

        group.position.set(x, y, z);
        group.scale.setScalar(0.05);
        const rzSpread = modeToSpawn === 'flower' ? Math.PI * 2 : 0.7;
        group.rotation.set(
          (Math.random() - 0.5) * 1.1,
          (Math.random() - 0.5) * 1.1,
          (Math.random() - 0.5) * rzSpread
        );
        scene.add(group);

        bodies.push({
          mesh: group,
          x,
          y,
          z,
          vx: Math.cos(ang) * speed,
          vy: Math.sin(ang) * speed + 0.025,
          r: baseScale * 0.94,
          baseScale,
          targetScale: baseScale,
          scale: 0.05,
          vrx: (Math.random() - 0.5) * 0.011,
          vry: (Math.random() - 0.5) * 0.011,
          vrz: (Math.random() - 0.5) * 0.008,
          age: 0,
          originX: wx,
          originY: wy,
          contacts: 0,
        });
      }

      clickIdx += 1;
      const upcoming =
        clickIdx < WAVE_COUNTS.length
          ? WAVE_COUNTS[clickIdx]
          : Math.round(WAVE_COUNTS[WAVE_COUNTS.length - 1] * Math.pow(1.5, clickIdx - WAVE_COUNTS.length + 1));

      setCount(bodies.length);
      setNextBatch(upcoming);
      const after = getFillRatio();
      setIsFull(after.ratio >= MAX_PACKING_RATIO || bodies.length >= HARD_CAP);
    };

    pointerMoveRef.current = (clientX: number, clientY: number) => {
      const hit = hitTestSelector(clientX, clientY);
      const nextId = hit ? hit.id : null;
      if (nextId !== hoveredOpt) {
        hoveredOpt = nextId;
        setHoveredMode(nextId);
      }
    };

    pointerDownRef.current = (clientX: number, clientY: number) => {
      if (isStill) return;
      // Before a candy style is chosen, clicking one of the 3 floating 3D candies locks it in & bursts the first 4!
      if (chosenMode === null) {
        const hit = hitTestSelector(clientX, clientY);
        if (!hit) return;
        chosenMode = hit.id;
        hoveredOpt = null;
        setActiveMode(hit.id);
        setHoveredMode(null);
        // Hide the 3 selector candies until Clear
        for (const sc of selectorCandies) sc.group.visible = false;
        spawnWaveAt(hit.group.position.x, hit.group.position.y, hit.id);
        return;
      }

      const { wx, wy } = screenToWorld(clientX, clientY);
      spawnWaveAt(wx, wy, chosenMode);
    };

    resetRef.current = () => {
      for (const b of bodies) scene.remove(b.mesh);
      bodies.length = 0;
      clickIdx = 0;
      chosenMode = null;
      hoveredOpt = null;
      setActiveMode(null);
      setHoveredMode(null);
      setCount(0);
      setNextBatch(WAVE_COUNTS[0]);
      setIsFull(false);
      // Bring the 3 floating 3D selector candies right back!
      layoutSelectorCandies();
      for (const sc of selectorCandies) {
        sc.curScale = 0.08;
        sc.group.visible = true;
      }
    };

    const onResize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      camera.aspect = width / height;
      camera.updateProjectionMatrix();
      renderer.setSize(width, height);
      if (isStill) {
        renderer.render(scene, camera);
        return;
      }

      layoutSelectorCandies();

      const { halfW, halfH } = getWorldBounds();
      const viewArea = Math.max(1, 4 * halfW * halfH);
      let baseOccupied = 0;
      for (let i = 0; i < bodies.length; i++) {
        const effR = bodies[i].baseScale * 0.88;
        baseOccupied += Math.PI * effR * effR;
      }
      const fitScale = baseOccupied > viewArea * MAX_PACKING_RATIO
        ? Math.sqrt((viewArea * MAX_PACKING_RATIO) / baseOccupied)
        : 1.0;

      for (let i = 0; i < bodies.length; i++) {
        const b = bodies[i];
        b.targetScale = b.baseScale * fitScale;
        b.r = b.targetScale * 0.94;
        const pad = b.r * 0.86;
        b.x = Math.max(-halfW + pad, Math.min(halfW - pad, b.x));
        b.y = Math.max(-halfH + pad, Math.min(halfH - pad, b.y));
        b.vrx = 0;
        b.vry = 0;
        b.vrz = 0;
      }

      const after = getFillRatio();
      setIsFull(after.ratio >= MAX_PACKING_RATIO || bodies.length >= HARD_CAP);
    };
    window.addEventListener('resize', onResize);

    let raf = 0;
    const tick = () => {
      if (isStill) return;
      elapsed += 0.025;

      const { halfW, halfH } = getWorldBounds();

      // Gentle idle hover & bob on the 3 floating 3D selector candies while visible
      if (chosenMode === null) {
        const sFactor = Math.min(1, Math.max(0.68, Math.min(width, height) / 760));
        const topY = halfH - 3.65 * sFactor;
        for (const sc of selectorCandies) {
          const isHov = hoveredOpt === sc.id;
          const goalScale = (isHov ? 1.15 : 0.96) * sFactor;
          sc.curScale += (goalScale - sc.curScale) * 0.16;
          sc.group.scale.setScalar(sc.curScale);
          sc.group.position.y = topY + Math.sin(elapsed + sc.phase) * 0.09 + (isHov ? 0.12 : 0);
          sc.group.rotation.y = sc.baseRy + Math.sin(elapsed * 0.7 + sc.phase) * 0.14;
          sc.group.rotation.x = sc.baseRx + Math.cos(elapsed * 0.55 + sc.phase) * 0.07;
        }
      }
      const gravity = -0.0052;
      const airDrag = 0.968;
      const bounce = 0.08;

      const n = bodies.length;
      for (let i = 0; i < n; i++) {
        const b = bodies[i];
        b.age += 1;
        b.contacts = 0;
        b.scale += (b.targetScale - b.scale) * 0.13;

        if (b.age >= 10 && b.age <= 34) {
          b.vx += (b.originX - b.x) * 0.0052;
          b.vy += (b.originY - b.y) * 0.0052 + gravity * 0.25;
        } else {
          b.vy += gravity;
        }
      }

      for (let pass = 0; pass < 4; pass++) {
        for (let i = 0; i < n; i++) {
          const a = bodies[i];
          for (let j = i + 1; j < n; j++) {
            const b = bodies[j];
            const dx = b.x - a.x;
            const dy = b.y - a.y;
            const minDist = (a.r + b.r) * 0.86;
            const attractRange = 5.6;
            const d2 = dx * dx + dy * dy;
            if (d2 < 0.0001 || d2 >= attractRange * attractRange) continue;

            const d = Math.sqrt(d2);
            const nx = dx / d;
            const ny = dy / d;

            if (d < minDist) {
              const overlap = (minDist - d) * 0.48;
              a.x -= nx * overlap;
              a.y -= ny * overlap;
              b.x += nx * overlap;
              b.y += ny * overlap;

              if (pass === 0) {
                a.contacts += 1;
                b.contacts += 1;
              }

              const rvx = b.vx - a.vx;
              const rvy = b.vy - a.vy;
              const rel = rvx * nx + rvy * ny;
              if (rel < 0) {
                const imp = -rel * (0.5 + bounce * 0.5);
                a.vx -= nx * imp;
                a.vy -= ny * imp;
                b.vx += nx * imp;
                b.vy += ny * imp;

                const tx = -ny;
                const ty = nx;
                const fric = (rvx * tx + rvy * ty) * 0.08;
                a.vx += tx * fric;
                a.vy += ty * fric;
                b.vx -= tx * fric;
                b.vy -= ty * fric;
              }
            } else if (pass === 0 && a.age < 52 && b.age < 52) {
              const pull = (1 - d / attractRange) * 0.00085;
              a.vx += nx * pull;
              a.vy += ny * pull;
              b.vx -= nx * pull;
              b.vy -= ny * pull;
            }
          }
        }
      }

      for (let i = 0; i < n; i++) {
        const b = bodies[i];
        b.vx *= airDrag;
        b.vy *= airDrag;
        b.x += b.vx;
        b.y += b.vy;

        const pad = b.r * 0.86;
        let hitFloor = false;
        if (b.x < -halfW + pad) {
          b.x = -halfW + pad;
          b.vx = Math.abs(b.vx) * bounce;
        } else if (b.x > halfW - pad) {
          b.x = halfW - pad;
          b.vx = -Math.abs(b.vx) * bounce;
        }

        if (b.y < -halfH + pad) {
          b.y = -halfH + pad;
          b.vy = Math.abs(b.vy) * bounce;
          if (Math.abs(b.vy) < 0.012) b.vy = 0;
          b.vx *= 0.82;
          hitFloor = true;
          b.contacts += 1;
        } else if (b.y > halfH - pad) {
          b.y = halfH - pad;
          b.vy = -Math.abs(b.vy) * bounce;
        }

        const rotDecay = hitFloor || b.contacts >= 1 || b.age > 65 ? 0.78 : 0.96;
        b.vrx *= rotDecay;
        b.vry *= rotDecay;
        b.vrz *= rotDecay;
        if (Math.abs(b.vrx) < 0.0018) b.vrx = 0;
        if (Math.abs(b.vry) < 0.0018) b.vry = 0;
        if (Math.abs(b.vrz) < 0.0018) b.vrz = 0;

        b.mesh.position.set(b.x, b.y, b.z);
        b.mesh.scale.setScalar(b.scale);
        b.mesh.rotation.x += b.vrx;
        b.mesh.rotation.y += b.vry;
        b.mesh.rotation.z += b.vrz;
      }

      renderer.render(scene, camera);
      raf = requestAnimationFrame(tick);
    };

    if (!isStill) raf = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('resize', onResize);
      centerGeo.dispose();
      stemGeo.dispose();
      smileyGeo.dispose();
      smileyTex.dispose();
      smileyMat.dispose();
      rainbowGeo.dispose();
      rainbowTex.dispose();
      rainbowMat.dispose();
      flowerAssets.forEach((a) => {
        a.g4.dispose();
        a.g5.dispose();
        a.tex.dispose();
        a.petalMat.dispose();
        a.centerMat.dispose();
      });
      heartAssets.forEach((a) => {
        a.geo.dispose();
        a.tex.dispose();
        a.mat.dispose();
      });
      cloverAssets.forEach((a) => {
        a.geo.dispose();
        a.tex.dispose();
        a.mat.dispose();
        a.stemMat.dispose();
      });
      starAssets.forEach((a) => {
        a.geo.dispose();
        a.tex.dispose();
        a.mat.dispose();
      });
      renderer.dispose();
      if (renderer.domElement.parentNode === host) {
        host.removeChild(renderer.domElement);
      }
    };
  }, []);

  const cursorStyle = stillMode
    ? 'default'
    : activeMode === null
      ? (hoveredMode ? 'pointer' : 'default')
      : 'pointer';

  return (
    <div
      style={{ position: 'fixed', inset: 0, background: stillMode ? 'transparent' : '#F7F6F2', overflow: 'hidden', userSelect: 'none' }}
      onPointerDown={(e) => pointerDownRef.current?.(e.clientX, e.clientY)}
      onPointerMove={(e) => pointerMoveRef.current?.(e.clientX, e.clientY)}
    >
      <div ref={hostRef} style={{ width: '100%', height: '100%', cursor: cursorStyle }} />

      {/* Quiet corner back link returning to whichever page the visitor came from */}
      {!stillMode && (
        <Link
          href={returnHref}
          className="mono muted"
          onPointerDown={(e) => e.stopPropagation()}
          style={{
            position: 'fixed',
            top: 24,
            left: 28,
            zIndex: 10,
            padding: '6px 0',
          }}
        >
          ← Back
        </Link>
      )}

      {/* Minimal HUD once active (locked to chosen candy until Clear) */}
      {!stillMode && count > 0 && (
        <div
          className="mono"
          style={{
            position: 'fixed',
            bottom: 22,
            left: 28,
            right: 28,
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            pointerEvents: 'none',
          }}
        >
          <span
            style={{
              background: 'rgba(247,246,242,0.9)',
              border: '1px solid var(--ink)',
              padding: '6px 10px',
            }}
          >
            {count} {activeMode === 'heart' ? 'hearts' : activeMode === 'flower' ? 'flowers' : 'candies'}{' '}
            {isFull ? '· full' : `· next +${nextBatch}`}
          </span>
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              resetRef.current?.();
            }}
            onPointerDown={(e) => e.stopPropagation()}
            style={{
              pointerEvents: 'auto',
              background: '#F7F6F2',
              border: '1px solid var(--ink)',
              padding: '6px 12px',
              cursor: 'pointer',
              fontFamily: 'var(--mono)',
              fontSize: 11,
              letterSpacing: '.14em',
              textTransform: 'uppercase',
            }}
          >
            Clear
          </button>
        </div>
      )}
    </div>
  );
}
