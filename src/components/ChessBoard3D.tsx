import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Chess } from 'chess.js';
import type { Square } from 'chess.js';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { Camera, RotateCcw } from 'lucide-react';
import type {
  ArrowColor,
  BoardArrow,
  BoardTheme,
  PieceKind,
  SquareHighlight,
} from '../types/chess';
import {
  computeSquareControl,
  FILES,
  getKingSquareInCheck,
  RANKS,
} from '../utils/chessEngine';
import {
  buildStauntonPiece,
  createAccentMaterial,
  createPieceMaterial,
  disposeObject3D,
} from '../utils/piece3DGeometry';
import {
  type BoardTextureVariant,
  getFeltTexture,
  getWoodTextures,
} from '../utils/proceduralTextures';
import { ChessBoard } from './ChessBoard';
import { ChessPiece } from './ChessPieces';

interface ChessBoard3DProps {
  fen: string;
  orientation?: 'white' | 'black';
  boardTheme?: BoardTheme;
  interactive?: boolean;
  lastMove?: { from: string; to: string } | null;
  arrows?: BoardArrow[];
  highlights?: SquareHighlight[];
  showHeatmap?: boolean;
  onMove?: (move: { from: string; to: string; promotion?: string }) => boolean;
}

type CameraPreset = 'tournament' | 'tactical' | 'showcase';

const BOARD_THEME_VARIANTS: Record<
  BoardTheme,
  {
    light: BoardTextureVariant;
    dark: BoardTextureVariant;
    frame: BoardTextureVariant;
    trimHex: number;
    lastLightTint: number;
    lastDarkTint: number;
  }
> = {
  walnut: {
    light: 'maple',
    dark: 'walnut',
    frame: 'mahogany',
    trimHex: 0xc99c43,
    lastLightTint: 0xe6d476,
    lastDarkTint: 0xc4ab42,
  },
  emerald: {
    light: 'creamMaple',
    dark: 'rosewood',
    frame: 'emeraldFrame',
    trimHex: 0xc99c43,
    lastLightTint: 0xece872,
    lastDarkTint: 0xb6c443,
  },
  slate: {
    light: 'marbleLight',
    dark: 'slateDark',
    frame: 'charcoalFrame',
    trimHex: 0xa2b0bf,
    lastLightTint: 0xc5d89e,
    lastDarkTint: 0x8aa872,
  },
};

const ARROW_HEX: Record<ArrowColor, number> = {
  emerald: 0x1d7a55,
  gold: 0xc9952c,
  crimson: 0xa92e29,
  sky: 0x256284,
};

const HIGHLIGHT_HEX: Record<SquareHighlight['type'], number> = {
  key: 0x247d58,
  target: 0xc9952c,
  danger: 0xb4302b,
  plan: 0x256284,
};

const PRESET_CAMERA: Record<CameraPreset, { pitch: number; dist: number; yawOffset: number }> = {
  tournament: { pitch: 0.84, dist: 13.7, yawOffset: 0 },
  tactical: { pitch: 1.24, dist: 14.1, yawOffset: 0 },
  showcase: { pitch: 0.52, dist: 13.6, yawOffset: 0.28 },
};

function checkWebGL(): boolean {
  if (typeof window === 'undefined' || typeof document === 'undefined') return false;
  try {
    const canvas = document.createElement('canvas');
    return Boolean(
      window.WebGLRenderingContext &&
        (canvas.getContext('webgl2') || canvas.getContext('webgl'))
    );
  } catch {
    return false;
  }
}

function sqToWorld(sq: string): { x: number; z: number } {
  const file = sq.charCodeAt(0) - 97;
  const rank = parseInt(sq[1], 10) - 1;
  return { x: file - 3.5, z: 3.5 - rank };
}

function makeEngravedLabelTexture(char: string, color: string): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 64;
  canvas.height = 64;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.clearRect(0, 0, 64, 64);
    ctx.font = '600 32px "Cinzel", Georgia, serif';
    ctx.fillStyle = color;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(char, 32, 34);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

export const ChessBoard3D: React.FC<ChessBoard3DProps> = (props) => {
  const {
    fen,
    orientation = 'white',
    boardTheme = 'walnut',
    interactive = true,
    lastMove = null,
    arrows = [],
    highlights = [],
    showHeatmap = false,
    onMove,
  } = props;

  const [webglReady] = useState<boolean>(() => checkWebGL());
  const [preset, setPreset] = useState<CameraPreset>('tournament');
  const [selectedSquare, setSelectedSquare] = useState<Square | null>(null);
  const [pendingPromotion, setPendingPromotion] = useState<{
    from: Square;
    to: Square;
    color: 'w' | 'b';
  } | null>(null);

  const stageRef = useRef<HTMLDivElement>(null);
  const tileMeshesRef = useRef<Map<string, THREE.Mesh>>(new Map());
  const piecesGroupRef = useRef<THREE.Group | null>(null);
  const overlaysGroupRef = useRef<THREE.Group | null>(null);
  const frameMeshRef = useRef<THREE.Mesh | null>(null);
  const skirtMeshRef = useRef<THREE.Mesh | null>(null);
  const trimMeshRef = useRef<THREE.Mesh | null>(null);
  const cameraObjRef = useRef<THREE.PerspectiveCamera | null>(null);
  const animStateRef = useRef<{
    mesh: THREE.Object3D;
    from: THREE.Vector3;
    to: THREE.Vector3;
    startTime: number;
    duration: number;
    isKnight: boolean;
  } | null>(null);
  const orbitRef = useRef({
    yaw: orientation === 'white' ? 0 : Math.PI,
    pitch: PRESET_CAMERA.tournament.pitch,
    dist: PRESET_CAMERA.tournament.dist,
    dragging: false,
    moved: false,
    lastX: 0,
    lastY: 0,
  });

  useEffect(() => {
    const baseYaw = orientation === 'white' ? 0 : Math.PI;
    orbitRef.current.yaw = baseYaw + PRESET_CAMERA[preset].yawOffset;
    orbitRef.current.pitch = PRESET_CAMERA[preset].pitch;
    orbitRef.current.dist = PRESET_CAMERA[preset].dist;
  }, [orientation, preset]);

  const game = useMemo(() => {
    try {
      return new Chess(fen);
    } catch {
      return new Chess();
    }
  }, [fen]);

  const checkSquare = useMemo(() => getKingSquareInCheck(game), [game]);
  const squareControl = useMemo(
    () => (showHeatmap ? computeSquareControl(fen) : null),
    [showHeatmap, fen]
  );

  const legalTargets = useMemo(() => {
    if (!selectedSquare || !interactive) return new Map<string, boolean>();
    const map = new Map<string, boolean>();
    const moves = game.moves({ square: selectedSquare, verbose: true });
    for (const m of moves) {
      map.set(m.to, Boolean(m.captured || m.flags.includes('e')));
    }
    return map;
  }, [selectedSquare, game, interactive]);

  const stateRef = useRef({
    fen,
    game,
    interactive,
    selectedSquare,
    legalTargets,
    onMove,
    pendingPromotion,
  });
  useEffect(() => {
    stateRef.current = {
      fen,
      game,
      interactive,
      selectedSquare,
      legalTargets,
      onMove,
      pendingPromotion,
    };
  }, [fen, game, interactive, selectedSquare, legalTargets, onMove, pendingPromotion]);

  // Persistent heirloom WebGL scene
  useEffect(() => {
    if (!webglReady) return;
    const container = stageRef.current;
    if (!container) return;

    const width = Math.max(container.clientWidth, 260);
    const height = Math.max(container.clientHeight, 260);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(36, width / height, 0.1, 80);
    cameraObjRef.current = camera;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: true,
        preserveDrawingBuffer: true,
      });
    } catch {
      return;
    }

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(width, height);
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.07;
    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    // Realistic room environment reflections for lacquered wood, gilt brass & Staunton pieces
    const pmrem = new THREE.PMREMGenerator(renderer);
    const envTarget = pmrem.fromScene(new RoomEnvironment(), 0.04);
    scene.environment = envTarget.texture;
    pmrem.dispose();

    // Warm candlelight + museum gallery lighting
    scene.add(new THREE.HemisphereLight(0xfff9ee, 0x38281c, 0.85));

    const key = new THREE.DirectionalLight(0xfff1d6, 1.9);
    key.position.set(5.8, 11.5, 6.2);
    key.castShadow = true;
    key.shadow.mapSize.width = 2048;
    key.shadow.mapSize.height = 2048;
    key.shadow.camera.near = 1;
    key.shadow.camera.far = 32;
    key.shadow.camera.left = -6.8;
    key.shadow.camera.right = 6.8;
    key.shadow.camera.top = 6.8;
    key.shadow.camera.bottom = -6.8;
    key.shadow.bias = -0.00045;
    scene.add(key);

    const fill = new THREE.DirectionalLight(0xd9e6df, 0.58);
    fill.position.set(-7.5, 6.2, 4.2);
    scene.add(fill);

    const rim = new THREE.DirectionalLight(0xf3ce84, 0.85);
    rim.position.set(-3, 7.2, -8.5);
    scene.add(rim);

    // Grounded royal baize salon tabletop surface underneath the cabinet board
    const feltTex = getFeltTexture();
    const tabletop = new THREE.Mesh(
      new THREE.PlaneGeometry(34, 34),
      new THREE.MeshStandardMaterial({
        color: feltTex ? 0x6c655c : 0x1c1713,
        roughness: 0.96,
        metalness: 0.0,
        ...(feltTex
          ? { map: feltTex.map, bumpMap: feltTex.bumpMap, bumpScale: 0.01 }
          : {}),
      })
    );
    tabletop.rotation.x = -Math.PI / 2;
    tabletop.position.y = -0.62;
    tabletop.receiveShadow = true;
    scene.add(tabletop);

    const themeSpec = BOARD_THEME_VARIANTS[boardTheme];
    const frameTex = getWoodTextures(themeSpec.frame);

    // Layered stepped mahogany heirloom cabinet frame
    const skirtMesh = new THREE.Mesh(
      new THREE.BoxGeometry(9.64, 0.24, 9.64),
      new THREE.MeshPhysicalMaterial({
        color: 0xffffff,
        roughness: 0.42,
        metalness: 0.05,
        clearcoat: 0.45,
        ...(frameTex
          ? { map: frameTex.map, bumpMap: frameTex.bumpMap, bumpScale: 0.015 }
          : { color: 0x3b2418 }),
      })
    );
    skirtMesh.position.y = -0.49;
    skirtMesh.receiveShadow = true;
    skirtMesh.castShadow = true;
    scene.add(skirtMesh);
    skirtMeshRef.current = skirtMesh;

    const frameMesh = new THREE.Mesh(
      new THREE.BoxGeometry(9.18, 0.34, 9.18),
      new THREE.MeshPhysicalMaterial({
        color: 0xffffff,
        roughness: 0.32,
        metalness: 0.06,
        clearcoat: 0.68,
        clearcoatRoughness: 0.2,
        ...(frameTex
          ? { map: frameTex.map, bumpMap: frameTex.bumpMap, bumpScale: 0.014 }
          : { color: 0x45261a }),
      })
    );
    frameMesh.position.y = -0.21;
    frameMesh.receiveShadow = true;
    frameMesh.castShadow = true;
    scene.add(frameMesh);
    frameMeshRef.current = frameMesh;

    // Inlaid brushed brass border strip surrounding the 64 squares
    const brassMat = new THREE.MeshPhysicalMaterial({
      color: themeSpec.trimHex,
      roughness: 0.26,
      metalness: 0.88,
      clearcoat: 0.3,
      envMapIntensity: 1.5,
    });
    const trimMesh = new THREE.Mesh(new THREE.BoxGeometry(8.16, 0.085, 8.16), brassMat);
    trimMesh.position.y = -0.052;
    trimMesh.receiveShadow = true;
    scene.add(trimMesh);
    trimMeshRef.current = trimMesh;

    // Subtle brass corner medallion caps
    const cornerGeom = new THREE.CylinderGeometry(0.14, 0.16, 0.04, 16);
    for (const [cx, cz] of [
      [-4.46, -4.46],
      [4.46, -4.46],
      [-4.46, 4.46],
      [4.46, 4.46],
    ]) {
      const cap = new THREE.Mesh(cornerGeom, brassMat);
      cap.position.set(cx, -0.03, cz);
      cap.receiveShadow = true;
      scene.add(cap);
    }

    // 64 individually textured clickable square tiles
    const tileGeom = new THREE.BoxGeometry(1, 0.082, 1);
    const tileMap = new Map<string, THREE.Mesh>();
    for (let r = 0; r < 8; r++) {
      for (let f = 0; f < 8; f++) {
        const sq = `${FILES[f]}${RANKS[r]}`;
        const mat = new THREE.MeshPhysicalMaterial({
          color: 0xffffff,
          roughness: 0.34,
          metalness: 0.03,
          clearcoat: 0.52,
          clearcoatRoughness: 0.24,
          envMapIntensity: 1.15,
        });
        const tile = new THREE.Mesh(tileGeom, mat);
        const pos = sqToWorld(sq);
        tile.position.set(pos.x, -0.041, pos.z);
        tile.receiveShadow = true;
        tile.userData = { square: sq };
        scene.add(tile);
        tileMap.set(sq, tile);
      }
    }
    tileMeshesRef.current = tileMap;

    // Gilded Cinzel serif coordinate engravings around the mahogany rim
    const labelsGroup = new THREE.Group();
    scene.add(labelsGroup);

    const planeGeom = new THREE.PlaneGeometry(0.42, 0.42);
    const labelColor = '#dec185';
    FILES.forEach((f, idx) => {
      const tex = makeEngravedLabelTexture(f.toUpperCase(), labelColor);
      const mat = new THREE.MeshBasicMaterial({ map: tex, transparent: true, opacity: 0.92 });
      const south = new THREE.Mesh(planeGeom, mat);
      south.rotation.x = -Math.PI / 2;
      south.position.set(idx - 3.5, -0.036, 4.32);
      labelsGroup.add(south);
      const north = new THREE.Mesh(planeGeom, mat);
      north.rotation.x = -Math.PI / 2;
      north.rotation.z = Math.PI;
      north.position.set(idx - 3.5, -0.036, -4.32);
      labelsGroup.add(north);
    });
    for (let i = 0; i < 8; i++) {
      const tex = makeEngravedLabelTexture(String(i + 1), labelColor);
      const mat = new THREE.MeshBasicMaterial({ map: tex, transparent: true, opacity: 0.92 });
      const west = new THREE.Mesh(planeGeom, mat);
      west.rotation.x = -Math.PI / 2;
      west.position.set(-4.32, -0.036, 3.5 - i);
      labelsGroup.add(west);
      const east = new THREE.Mesh(planeGeom, mat);
      east.rotation.x = -Math.PI / 2;
      east.rotation.z = Math.PI;
      east.position.set(4.32, -0.036, 3.5 - i);
      labelsGroup.add(east);
    }

    const overlaysGroup = new THREE.Group();
    scene.add(overlaysGroup);
    overlaysGroupRef.current = overlaysGroup;

    const piecesGroup = new THREE.Group();
    scene.add(piecesGroup);
    piecesGroupRef.current = piecesGroup;

    const resizeObserver = new ResizeObserver(() => {
      const w = Math.max(container.clientWidth, 260);
      const h = Math.max(container.clientHeight, 260);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    });
    resizeObserver.observe(container);

    let rafId = 0;
    const animate = (now: number) => {
      const { yaw, pitch, dist } = orbitRef.current;
      camera.position.set(
        Math.sin(yaw) * Math.cos(pitch) * dist,
        Math.sin(pitch) * dist,
        Math.cos(yaw) * Math.cos(pitch) * dist
      );
      camera.lookAt(0, 0.14, 0);

      const anim = animStateRef.current;
      if (anim) {
        const t = Math.min(1, (now - anim.startTime) / anim.duration);
        const eased = 1 - Math.pow(1 - t, 3);
        anim.mesh.position.lerpVectors(anim.from, anim.to, eased);
        anim.mesh.position.y += Math.sin(t * Math.PI) * (anim.isKnight ? 1.15 : 0.24);
        if (t >= 1) {
          anim.mesh.position.copy(anim.to);
          animStateRef.current = null;
        }
      }

      renderer.render(scene, camera);
      rafId = requestAnimationFrame(animate);
    };
    rafId = requestAnimationFrame(animate);

    return () => {
      cancelAnimationFrame(rafId);
      resizeObserver.disconnect();
      disposeObject3D(scene);
      envTarget.dispose();
      renderer.dispose();
      piecesGroupRef.current = null;
      overlaysGroupRef.current = null;
      cameraObjRef.current = null;
      animStateRef.current = null;
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
    // Mount WebGL scene once per lifecycle.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [webglReady]);

  // Apply PBR wood/marble textures + dynamic highlight tints to tiles & cabinet frame
  useEffect(() => {
    const spec = BOARD_THEME_VARIANTS[boardTheme];
    const lightTex = getWoodTextures(spec.light);
    const darkTex = getWoodTextures(spec.dark);
    const frameTex = getWoodTextures(spec.frame);

    for (const ref of [frameMeshRef, skirtMeshRef]) {
      if (ref.current) {
        const fm = ref.current.material as THREE.MeshPhysicalMaterial;
        if (frameTex) {
          fm.map = frameTex.map;
          fm.bumpMap = frameTex.bumpMap;
          fm.color.setHex(0xffffff);
          fm.needsUpdate = true;
        }
      }
    }
    if (trimMeshRef.current) {
      (trimMeshRef.current.material as THREE.MeshPhysicalMaterial).color.setHex(spec.trimHex);
    }

    const highlightMap = new Map(highlights.map((h) => [h.square, h]));

    tileMeshesRef.current.forEach((mesh, sq) => {
      const f = sq.charCodeAt(0) - 97;
      const r = 8 - parseInt(sq[1], 10);
      const isLight = (f + r) % 2 === 0;
      const mat = mesh.material as THREE.MeshPhysicalMaterial;
      const texPair = isLight ? lightTex : darkTex;

      if (texPair && mat.map !== texPair.map) {
        mat.map = texPair.map;
        mat.bumpMap = texPair.bumpMap;
        mat.bumpScale = 0.008;
        mat.needsUpdate = true;
      }

      // White tint preserves natural wood/stone grain; highlights blend smoothly over grain
      let tint = new THREE.Color(0xffffff);
      if (lastMove && (lastMove.from === sq || lastMove.to === sq)) {
        tint.lerp(
          new THREE.Color(isLight ? spec.lastLightTint : spec.lastDarkTint),
          0.55
        );
      }

      const hl = highlightMap.get(sq);
      if (hl) {
        tint.lerp(new THREE.Color(HIGHLIGHT_HEX[hl.type]), 0.45);
      }

      if (showHeatmap && squareControl) {
        const ctrl = squareControl[sq];
        const diff = ctrl.whiteAttackers - ctrl.blackAttackers;
        if (diff > 0) {
          tint.lerp(new THREE.Color(0x288056), Math.min(0.62, 0.24 + diff * 0.12));
        } else if (diff < 0) {
          tint.lerp(new THREE.Color(0xb83b2e), Math.min(0.62, 0.24 + Math.abs(diff) * 0.12));
        } else if (ctrl.whiteAttackers > 0 && ctrl.blackAttackers > 0) {
          tint.lerp(new THREE.Color(0xc9952c), 0.45);
        }
      }

      if (selectedSquare === sq) {
        tint.lerp(new THREE.Color(0x257c58), 0.56);
      }
      if (checkSquare === sq) {
        tint = tint.lerp(new THREE.Color(0xd62d22), 0.72);
      }

      mat.color.copy(tint);
    });
  }, [boardTheme, lastMove, highlights, showHeatmap, squareControl, selectedSquare, checkSquare]);

  // Rebuild sculpted 1849 Staunton 3D pieces for current FEN
  useEffect(() => {
    const group = piecesGroupRef.current;
    if (!group) return;
    animStateRef.current = null;
    while (group.children.length > 0) {
      const child = group.children[0];
      group.remove(child);
      disposeObject3D(child);
    }

    const whiteMat = createPieceMaterial('ivory');
    const whiteAccent = createAccentMaterial('ivory');
    const blackMat = createPieceMaterial('obsidian');
    const blackAccent = createAccentMaterial('obsidian');

    const board = game.board();
    for (let r = 0; r < 8; r++) {
      for (let f = 0; f < 8; f++) {
        const piece = board[r][f];
        if (!piece) continue;
        const sq = `${FILES[f]}${RANKS[r]}`;
        const isWhite = piece.color === 'w';
        const facingAngle = isWhite ? Math.PI / 2 : -Math.PI / 2;
        const model = buildStauntonPiece(
          piece.type as PieceKind,
          isWhite ? whiteMat.clone() : blackMat.clone(),
          isWhite ? whiteAccent.clone() : blackAccent.clone(),
          facingAngle
        );

        const targetPos = sqToWorld(sq);
        const lift = selectedSquare === sq ? 0.24 : 0;
        model.position.set(targetPos.x, lift, targetPos.z);
        model.traverse((obj) => {
          obj.userData = { square: sq };
        });
        model.userData = { square: sq };
        group.add(model);

        if (lastMove && lastMove.to === sq && selectedSquare !== sq) {
          const fromPos = sqToWorld(lastMove.from);
          const fromVec = new THREE.Vector3(fromPos.x, 0, fromPos.z);
          const toVec = new THREE.Vector3(targetPos.x, 0, targetPos.z);
          if (fromVec.distanceTo(toVec) > 0.1) {
            model.position.copy(fromVec);
            animStateRef.current = {
              mesh: model,
              from: fromVec,
              to: toVec,
              startTime: performance.now(),
              duration: piece.type === 'n' ? 320 : 230,
              isKnight: piece.type === 'n',
            };
          }
        }
      }
    }
    whiteMat.dispose();
    whiteAccent.dispose();
    blackMat.dispose();
    blackAccent.dispose();
  }, [game, lastMove, selectedSquare]);

  // Build 3D legal move pads, highlights, and brass-styled coaching arrows
  useEffect(() => {
    const group = overlaysGroupRef.current;
    if (!group) return;
    while (group.children.length > 0) {
      const child = group.children[0];
      group.remove(child);
      disposeObject3D(child);
    }

    legalTargets.forEach((isCapture, sq) => {
      const pos = sqToWorld(sq);
      if (isCapture) {
        const ring = new THREE.Mesh(
          new THREE.RingGeometry(0.32, 0.44, 32),
          new THREE.MeshBasicMaterial({
            color: 0xb83b2e,
            side: THREE.DoubleSide,
            transparent: true,
            opacity: 0.88,
          })
        );
        ring.rotation.x = -Math.PI / 2;
        ring.position.set(pos.x, 0.025, pos.z);
        ring.userData = { square: sq };
        group.add(ring);
      } else {
        const dot = new THREE.Mesh(
          new THREE.CylinderGeometry(0.15, 0.15, 0.032, 24),
          new THREE.MeshBasicMaterial({
            color: 0x1d7a55,
            transparent: true,
            opacity: 0.88,
          })
        );
        dot.position.set(pos.x, 0.02, pos.z);
        dot.userData = { square: sq };
        group.add(dot);
      }
    });

    for (const h of highlights) {
      const pos = sqToWorld(h.square);
      const border = new THREE.Mesh(
        new THREE.RingGeometry(0.38, 0.47, 4),
        new THREE.MeshBasicMaterial({
          color: HIGHLIGHT_HEX[h.type],
          side: THREE.DoubleSide,
          transparent: true,
          opacity: 0.88,
        })
      );
      border.rotation.x = -Math.PI / 2;
      border.rotation.z = Math.PI / 4;
      border.position.set(pos.x, 0.022, pos.z);
      group.add(border);
    }

    for (const a of arrows) {
      const start = sqToWorld(a.from);
      const end = sqToWorld(a.to);
      const sVec = new THREE.Vector3(start.x, 0.25, start.z);
      const eVec = new THREE.Vector3(end.x, 0.25, end.z);
      const dir = new THREE.Vector3().subVectors(eVec, sVec);
      const len = dir.length();
      if (len < 0.2) continue;
      dir.normalize();

      const colorHex = ARROW_HEX[a.color];
      const mat = new THREE.MeshPhysicalMaterial({
        color: colorHex,
        emissive: colorHex,
        emissiveIntensity: 0.22,
        roughness: 0.28,
        metalness: 0.25,
        clearcoat: 0.5,
        transparent: true,
        opacity: 0.92,
      });

      const shaftLen = Math.max(0.2, len - 0.48);
      const shaftGeom = new THREE.CylinderGeometry(0.062, 0.062, shaftLen, 16);
      const shaft = new THREE.Mesh(shaftGeom, mat);
      const mid = new THREE.Vector3().addVectors(
        sVec,
        dir.clone().multiplyScalar(0.18 + shaftLen / 2)
      );
      shaft.position.copy(mid);
      shaft.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir);
      group.add(shaft);

      const headGeom = new THREE.ConeGeometry(0.17, 0.36, 18);
      const head = new THREE.Mesh(headGeom, mat);
      head.position.copy(eVec.clone().sub(dir.clone().multiplyScalar(0.18)));
      head.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir);
      group.add(head);
    }
  }, [legalTargets, highlights, arrows]);

  const handleSquareSelect = (sq: Square) => {
    const st = stateRef.current;
    if (!st.interactive || st.pendingPromotion) return;

    if (st.selectedSquare) {
      if (st.selectedSquare === sq) {
        setSelectedSquare(null);
        return;
      }
      if (st.legalTargets.has(sq)) {
        const moves = st.game.moves({ square: st.selectedSquare, verbose: true });
        const matching = moves.filter((m) => m.to === sq);
        const hasPromo = matching.some((m) => m.promotion);
        if (hasPromo) {
          const piece = st.game.get(st.selectedSquare);
          if (piece) {
            setPendingPromotion({ from: st.selectedSquare, to: sq, color: piece.color });
            setSelectedSquare(null);
            return;
          }
        }
        st.onMove?.({ from: st.selectedSquare, to: sq });
        setSelectedSquare(null);
        return;
      }
    }

    const piece = st.game.get(sq);
    if (piece && piece.color === st.game.turn()) {
      setSelectedSquare(sq);
    } else {
      setSelectedSquare(null);
    }
  };

  const handlePromotionPick = (promo: 'q' | 'r' | 'b' | 'n') => {
    if (!pendingPromotion || !onMove) return;
    onMove({
      from: pendingPromotion.from,
      to: pendingPromotion.to,
      promotion: promo,
    });
    setPendingPromotion(null);
    setSelectedSquare(null);
  };

  const raycastSquare = (clientX: number, clientY: number): Square | null => {
    const el = stageRef.current;
    const camera = cameraObjRef.current;
    if (!el || !camera) return null;
    const rect = el.getBoundingClientRect();
    const ndcX = ((clientX - rect.left) / rect.width) * 2 - 1;
    const ndcY = -((clientY - rect.top) / rect.height) * 2 + 1;

    const raycaster = new THREE.Raycaster();
    raycaster.setFromCamera(new THREE.Vector2(ndcX, ndcY), camera);

    const targets: THREE.Object3D[] = [...tileMeshesRef.current.values()];
    if (piecesGroupRef.current) targets.push(...piecesGroupRef.current.children);
    const hits = raycaster.intersectObjects(targets, true);
    for (const hit of hits) {
      let obj: THREE.Object3D | null = hit.object;
      while (obj) {
        if (obj.userData && typeof obj.userData.square === 'string') {
          return obj.userData.square as Square;
        }
        obj = obj.parent;
      }
    }
    return null;
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    orbitRef.current.dragging = true;
    orbitRef.current.moved = false;
    orbitRef.current.lastX = e.clientX;
    orbitRef.current.lastY = e.clientY;
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!orbitRef.current.dragging) return;
    const dx = e.clientX - orbitRef.current.lastX;
    const dy = e.clientY - orbitRef.current.lastY;
    if (Math.abs(dx) > 4 || Math.abs(dy) > 4) {
      orbitRef.current.moved = true;
    }
    if (orbitRef.current.moved) {
      orbitRef.current.lastX = e.clientX;
      orbitRef.current.lastY = e.clientY;
      orbitRef.current.yaw -= dx * 0.008;
      orbitRef.current.pitch = Math.max(
        0.38,
        Math.min(1.42, orbitRef.current.pitch + dy * 0.006)
      );
    }
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    const wasDrag = orbitRef.current.moved;
    orbitRef.current.dragging = false;
    orbitRef.current.moved = false;
    if (!wasDrag) {
      const sq = raycastSquare(e.clientX, e.clientY);
      if (sq) handleSquareSelect(sq);
    }
  };

  if (!webglReady) {
    return <ChessBoard {...props} />;
  }

  return (
    <div className="board-3d-shell" aria-label="Interactive 3D Chessboard">
      <div className="board-3d-hud">
        <div className="cam-preset-group" role="group" aria-label="3D camera angle">
          <Camera size={13} style={{ color: 'var(--ink-muted)' }} />
          {(
            [
              { id: 'tournament', label: '3D Angle' },
              { id: 'tactical', label: 'Top View' },
              { id: 'showcase', label: 'Showcase' },
            ] as const
          ).map((p) => (
            <button
              key={p.id}
              type="button"
              id={`cam-preset-${p.id}`}
              className={`cam-pill ${preset === p.id ? 'active' : ''}`}
              onClick={() => setPreset(p.id)}
            >
              {p.label}
            </button>
          ))}
        </div>
        <button
          type="button"
          className="viewer-mini-btn"
          onClick={() => {
            const baseYaw = orientation === 'white' ? 0 : Math.PI;
            orbitRef.current.yaw = baseYaw + PRESET_CAMERA[preset].yawOffset;
            orbitRef.current.pitch = PRESET_CAMERA[preset].pitch;
            orbitRef.current.dist = PRESET_CAMERA[preset].dist;
          }}
          title="Reset 3D camera"
          aria-label="Reset 3D camera"
        >
          <RotateCcw size={13} />
        </button>
      </div>

      <div
        ref={stageRef}
        className="board-3d-stage"
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={() => {
          orbitRef.current.dragging = false;
        }}
      />

      {pendingPromotion && (
        <div className="promo-overlay">
          <div className="promo-card">
            <div className="promo-title">Promote Pawn To</div>
            <div className="promo-options">
              {(['q', 'r', 'b', 'n'] as const).map((p) => (
                <button
                  key={p}
                  type="button"
                  id={`promo-3d-${p}`}
                  className="promo-choice"
                  onClick={() => handlePromotionPick(p)}
                  aria-label={`Promote to ${p}`}
                >
                  <ChessPiece
                    code={`${pendingPromotion.color}${p.toUpperCase()}`}
                    className="piece-svg"
                  />
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
