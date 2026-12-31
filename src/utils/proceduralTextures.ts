import * as THREE from 'three';
import type { PieceFinish } from '../types/chess';

export type BoardTextureVariant =
  | 'maple'
  | 'walnut'
  | 'mahogany'
  | 'creamMaple'
  | 'rosewood'
  | 'emeraldFrame'
  | 'marbleLight'
  | 'slateDark'
  | 'charcoalFrame';

export interface PBRTexturePair {
  map: THREE.CanvasTexture;
  bumpMap: THREE.CanvasTexture;
}

const woodCache = new Map<BoardTextureVariant, PBRTexturePair>();
const pieceCache = new Map<PieceFinish, PBRTexturePair>();
let feltCache: PBRTexturePair | null = null;
const sharedTextureSet = new Set<THREE.Texture>();

export function isSharedTexture(tex: THREE.Texture | null | undefined): boolean {
  return Boolean(tex && sharedTextureSet.has(tex));
}

// Deterministic fast pseudo-random hash so textures look identical every render
function seededNoise(x: number, y: number, seed: number): number {
  const n = Math.sin(x * 127.1 + y * 311.7 + seed * 74.7) * 43758.5453123;
  return n - Math.floor(n);
}

function fbm(x: number, y: number, seed: number): number {
  let value = 0;
  let amp = 0.5;
  let freq = 1;
  for (let i = 0; i < 4; i++) {
    const ix = Math.floor(x * freq);
    const iy = Math.floor(y * freq);
    const fx = x * freq - ix;
    const fy = y * freq - iy;
    const u = fx * fx * (3 - 2 * fx);
    const v = fy * fy * (3 - 2 * fy);
    const a = seededNoise(ix, iy, seed + i * 11);
    const b = seededNoise(ix + 1, iy, seed + i * 11);
    const c = seededNoise(ix, iy + 1, seed + i * 11);
    const d = seededNoise(ix + 1, iy + 1, seed + i * 11);
    value += amp * (a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v);
    freq *= 2.05;
    amp *= 0.5;
  }
  return value;
}

function hexToRgb(hex: number): [number, number, number] {
  return [(hex >> 16) & 255, (hex >> 8) & 255, hex & 255];
}

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

function clampByte(n: number): number {
  return Math.max(0, Math.min(255, Math.round(n)));
}

function registerTexture(tex: THREE.CanvasTexture, isColor: boolean, repeat = 1): THREE.CanvasTexture {
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeat, repeat);
  tex.anisotropy = 4;
  if (isColor) {
    tex.colorSpace = THREE.SRGBColorSpace;
  }
  tex.needsUpdate = true;
  sharedTextureSet.add(tex);
  return tex;
}

function buildWoodCanvasPair(
  baseHex: number,
  grainHex: number,
  seed: number,
  streakFreq = 12,
  size = 512,
  isMarble = false
): PBRTexturePair {
  const colorCanvas = document.createElement('canvas');
  colorCanvas.width = size;
  colorCanvas.height = size;
  const cCtx = colorCanvas.getContext('2d')!;
  const cImg = cCtx.createImageData(size, size);

  const bumpCanvas = document.createElement('canvas');
  bumpCanvas.width = size;
  bumpCanvas.height = size;
  const bCtx = bumpCanvas.getContext('2d')!;
  const bImg = bCtx.createImageData(size, size);

  const [br, bg, bb] = hexToRgb(baseHex);
  const [gr, gg, gb] = hexToRgb(grainHex);

  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const nx = x / size;
      const ny = y / size;

      let t = 0;
      if (isMarble) {
        const warp = fbm(nx * 4.2, ny * 4.2, seed) * 2.4;
        const vein = Math.abs(Math.sin((nx * 3.1 + ny * 2.4 + warp) * Math.PI));
        t = Math.pow(1 - vein, 5.5) * 0.85 + fbm(nx * 8, ny * 8, seed + 29) * 0.14;
      } else {
        const warp = fbm(nx * 2.6, ny * 8.2, seed) * 1.45;
        const ring = Math.sin((nx * streakFreq + warp) * Math.PI * 2) * 0.5 + 0.5;
        const fine = fbm(nx * 34, ny * 5, seed + 17);
        const pore = seededNoise(x * 0.5, y * 2.0, seed + 3);
        t = ring * 0.58 + fine * 0.34 + (pore > 0.92 ? 0.18 : 0);
      }
      t = Math.max(0, Math.min(1, t));

      const idx = (y * size + x) * 4;
      cImg.data[idx] = clampByte(lerp(br, gr, t));
      cImg.data[idx + 1] = clampByte(lerp(bg, gg, t));
      cImg.data[idx + 2] = clampByte(lerp(bb, gb, t));
      cImg.data[idx + 3] = 255;

      const bVal = clampByte(isMarble ? 130 + (1 - t) * 70 : 110 + (1 - t) * 95);
      bImg.data[idx] = bVal;
      bImg.data[idx + 1] = bVal;
      bImg.data[idx + 2] = bVal;
      bImg.data[idx + 3] = 255;
    }
  }

  cCtx.putImageData(cImg, 0, 0);
  bCtx.putImageData(bImg, 0, 0);

  return {
    map: registerTexture(new THREE.CanvasTexture(colorCanvas), true),
    bumpMap: registerTexture(new THREE.CanvasTexture(bumpCanvas), false),
  };
}

export function getWoodTextures(variant: BoardTextureVariant): PBRTexturePair | null {
  if (typeof document === 'undefined') return null;
  const cached = woodCache.get(variant);
  if (cached) return cached;

  let pair: PBRTexturePair;
  switch (variant) {
    case 'maple':
      pair = buildWoodCanvasPair(0xf0dec0, 0xd1b387, 1, 10, 256);
      break;
    case 'walnut':
      pair = buildWoodCanvasPair(0x8c5e3a, 0x52321c, 7, 13, 256);
      break;
    case 'mahogany':
      pair = buildWoodCanvasPair(0x452218, 0x26110b, 13, 15, 256);
      break;
    case 'creamMaple':
      pair = buildWoodCanvasPair(0xf0eed9, 0xd5d2b3, 19, 9, 256);
      break;
    case 'rosewood':
      pair = buildWoodCanvasPair(0x4e7442, 0x2d4b26, 23, 12, 256);
      break;
    case 'emeraldFrame':
      pair = buildWoodCanvasPair(0x213528, 0x111f16, 29, 14, 256);
      break;
    case 'marbleLight':
      pair = buildWoodCanvasPair(0xeaecef, 0xbec5cf, 31, 6, 256, true);
      break;
    case 'slateDark':
      pair = buildWoodCanvasPair(0x526070, 0x313a45, 37, 6, 256, true);
      break;
    case 'charcoalFrame':
      pair = buildWoodCanvasPair(0x232930, 0x14181d, 41, 14, 256);
      break;
  }

  woodCache.set(variant, pair);
  return pair;
}

export function getPieceSurfaceTextures(finish: PieceFinish): PBRTexturePair | null {
  if (typeof document === 'undefined') return null;
  const cached = pieceCache.get(finish);
  if (cached) return cached;

  let pair: PBRTexturePair;
  switch (finish) {
    case 'ivory':
      // Fine antique carved boxwood / ivory striation
      pair = buildWoodCanvasPair(0xf5eedf, 0xe2d4ba, 51, 16, 256);
      break;
    case 'obsidian':
      // Rich French-polished ebony grain
      pair = buildWoodCanvasPair(0x28211c, 0x14100d, 61, 18, 256);
      break;
    case 'gold':
      // Brushed antique sovereign gilt brass
      pair = buildWoodCanvasPair(0xd6a648, 0xa87a24, 71, 24, 256);
      break;
    case 'emerald':
      // Imperial carved nephrite jade veining
      pair = buildWoodCanvasPair(0x286649, 0x163d2c, 83, 8, 256, true);
      break;
  }

  pieceCache.set(finish, pair);
  return pair;
}

export function getFeltTexture(): PBRTexturePair | null {
  if (typeof document === 'undefined') return null;
  if (feltCache) return feltCache;

  const size = 256;
  const colorCanvas = document.createElement('canvas');
  colorCanvas.width = size;
  colorCanvas.height = size;
  const cCtx = colorCanvas.getContext('2d')!;
  const cImg = cCtx.createImageData(size, size);

  const bumpCanvas = document.createElement('canvas');
  bumpCanvas.width = size;
  bumpCanvas.height = size;
  const bCtx = bumpCanvas.getContext('2d')!;
  const bImg = bCtx.createImageData(size, size);

  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const weave = ((x + y) % 2 === 0 ? 0.08 : 0) + seededNoise(x, y, 97) * 0.25;
      const idx = (y * size + x) * 4;
      cImg.data[idx] = clampByte(lerp(24, 42, weave));
      cImg.data[idx + 1] = clampByte(lerp(66, 94, weave));
      cImg.data[idx + 2] = clampByte(lerp(48, 69, weave));
      cImg.data[idx + 3] = 255;

      const b = clampByte(90 + weave * 140);
      bImg.data[idx] = b;
      bImg.data[idx + 1] = b;
      bImg.data[idx + 2] = b;
      bImg.data[idx + 3] = 255;
    }
  }

  cCtx.putImageData(cImg, 0, 0);
  bCtx.putImageData(bImg, 0, 0);

  feltCache = {
    map: registerTexture(new THREE.CanvasTexture(colorCanvas), true, 2),
    bumpMap: registerTexture(new THREE.CanvasTexture(bumpCanvas), false, 2),
  };
  return feltCache;
}
