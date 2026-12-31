import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Chess } from 'chess.js';
import type { Square } from 'chess.js';
import * as THREE from 'three';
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

const BOARD_PALETTES: Record<
  BoardTheme,
  { light: number; dark: number; frame: number; trim: number; lastLight: number; lastDark: number }
> = {
  walnut: {
    light: 0xf0d9b5,
    dark: 0x9b6d47,
    frame: 0x3b281c,
    trim: 0xb6842d,
    lastLight: 0xe5d87e,
    lastDark: 0xb6a644,
  },
  emerald: {
    light: 0xeeeed2,
    dark: 0x5c8044,
    frame: 0x26382b,
    trim: 0xb6842d,
    lastLight: 0xf0f074,
    lastDark: 0xaebb32,
  },
  slate: {
    light: 0xe4e8ed,
    dark: 0x627285,
    frame: 0x252c36,
    trim: 0x8ea0b2,
    lastLight: 0xc2d59d,
    lastDark: 0x7b9663,
  },
};

const ARROW_HEX: Record<ArrowColor, number> = {
  emerald: 0x287856,
  gold: 0xc7922e,
  crimson: 0xb83b2e,
  sky: 0x2c6485,
};

const HIGHLIGHT_HEX: Record<SquareHighlight['type'], number> = {
  key: 0x287856,
  target: 0xc7922e,
  danger: 0xb83b2e,
  plan: 0x2c6485,
};

const PRESET_CAMERA: Record<CameraPreset, { pitch: number; dist: number; yawOffset: number }> = {
  tournament: { pitch: 0.84, dist: 13.6, yawOffset: 0 },
  tactical: { pitch: 1.24, dist: 14.0, yawOffset: 0 },
  showcase: { pitch: 0.52, dist: 13.5, yawOffset: 0.28 },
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
  const file = sq.charCodeAt(0) - 97; // 0..7 (a..h)
  const rank = parseInt(sq[1], 10) - 1; // 0..7 (1..8)
  return { x: file - 3.5, z: 3.5 - rank };
}

function makeLabelTexture(char: string, color: string): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 64;
  canvas.height = 64;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.clearRect(0, 0, 64, 64);
    ctx.font = 'bold 34px "JetBrains Mono", monospace';
    ctx.fillStyle = color;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(char, 32, 34);
  }
  const tex = new THREE.CanvasTexture(canvas);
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
  const labelsGroupRef = useRef<THREE.Group | null>(null);
  const frameMeshRef = useRef<THREE.Mesh | null>(null);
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

  // Sync camera target yaw when orientation or preset changes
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

  // Keep latest props available for pointer click raycasting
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

  // Build persistent WebGL board scene once
  useEffect(() => {
    if (!webglReady) return;
    const container = stageRef.current;
    if (!container) return;

    const width = Math.max(container.clientWidth, 260);
    const height = Math.max(container.clientHeight, 260);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(37, width / height, 0.1, 80);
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
    renderer.toneMappingExposure = 1.06;
    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    // Three-point tournament lighting
    scene.add(new THREE.HemisphereLight(0xfffaf2, 0x3b3026, 0.92));

    const key = new THREE.DirectionalLight(0xfff4e0, 1.85);
    key.position.set(5.5, 11, 6.2);
    key.castShadow = true;
    key.shadow.mapSize.width = 2048;
    key.shadow.mapSize.height = 2048;
    key.shadow.camera.near = 1;
    key.shadow.camera.far = 30;
    key.shadow.camera.left = -6.5;
    key.shadow.camera.right = 6.5;
    key.shadow.camera.top = 6.5;
    key.shadow.camera.bottom = -6.5;
    key.shadow.bias = -0.0005;
    scene.add(key);

    const fill = new THREE.DirectionalLight(0xd9e8df, 0.6);
    fill.position.set(-7, 6, 4);
    scene.add(fill);

    const rim = new THREE.DirectionalLight(0xf2d194, 0.65);
    rim.position.set(-3, 7, -8);
    scene.add(rim);

    // Wooden tournament board frame + brass trim
    const frameMesh = new THREE.Mesh(
      new THREE.BoxGeometry(9.0, 0.44, 9.0),
      new THREE.MeshStandardMaterial({
        color: BOARD_PALETTES[boardTheme].frame,
        roughness: 0.48,
        metalness: 0.08,
      })
    );
    frameMesh.position.y = -0.26;
    frameMesh.receiveShadow = true;
    frameMesh.castShadow = true;
    scene.add(frameMesh);
    frameMeshRef.current = frameMesh;

    const trimMesh = new THREE.Mesh(
      new THREE.BoxGeometry(8.14, 0.08, 8.14),
      new THREE.MeshStandardMaterial({
        color: BOARD_PALETTES[boardTheme].trim,
        roughness: 0.34,
        metalness: 0.6,
      })
    );
    trimMesh.position.y = -0.05;
    trimMesh.receiveShadow = true;
    scene.add(trimMesh);
    trimMeshRef.current = trimMesh;

    // 64 individual clickable square tiles
    const tileGeom = new THREE.BoxGeometry(1, 0.08, 1);
    const tileMap = new Map<string, THREE.Mesh>();
    for (let r = 0; r < 8; r++) {
      for (let f = 0; f < 8; f++) {
        const sq = `${FILES[f]}${RANKS[r]}`;
        const mat = new THREE.MeshStandardMaterial({
          color: (f + r) % 2 === 0 ? 0xf0d9b5 : 0x9b6d47,
          roughness: 0.46,
          metalness: 0.04,
        });
        const tile = new THREE.Mesh(tileGeom, mat);
        const pos = sqToWorld(sq);
        tile.position.set(pos.x, -0.04, pos.z);
        tile.receiveShadow = true;
        tile.userData = { square: sq };
        scene.add(tile);
        tileMap.set(sq, tile);
      }
    }
    tileMeshesRef.current = tileMap;

    // Coordinate border labels group
    const labelsGroup = new THREE.Group();
    scene.add(labelsGroup);
    labelsGroupRef.current = labelsGroup;

    const addLabels = () => {
      const planeGeom = new THREE.PlaneGeometry(0.42, 0.42);
      const col = '#d9ccb8';
      FILES.forEach((f, idx) => {
        const tex = makeLabelTexture(f.toUpperCase(), col);
        const mat = new THREE.MeshBasicMaterial({ map: tex, transparent: true, opacity: 0.86 });
        const south = new THREE.Mesh(planeGeom, mat);
        south.rotation.x = -Math.PI / 2;
        south.position.set(idx - 3.5, -0.032, 4.24);
        labelsGroup.add(south);
        const north = new THREE.Mesh(planeGeom, mat);
        north.rotation.x = -Math.PI / 2;
        north.rotation.z = Math.PI;
        north.position.set(idx - 3.5, -0.032, -4.24);
        labelsGroup.add(north);
      });
      for (let i = 0; i < 8; i++) {
        const rankStr = String(i + 1);
        const tex = makeLabelTexture(rankStr, col);
        const mat = new THREE.MeshBasicMaterial({ map: tex, transparent: true, opacity: 0.86 });
        const west = new THREE.Mesh(planeGeom, mat);
        west.rotation.x = -Math.PI / 2;
        west.position.set(-4.24, -0.032, 3.5 - i);
        labelsGroup.add(west);
        const east = new THREE.Mesh(planeGeom, mat);
        east.rotation.x = -Math.PI / 2;
        east.rotation.z = Math.PI;
        east.position.set(4.24, -0.032, 3.5 - i);
        labelsGroup.add(east);
      }
    };
    addLabels();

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
      camera.lookAt(0, 0.15, 0);

      // Smooth piece move animation with parabolic arc for Knights
      const anim = animStateRef.current;
      if (anim) {
        const t = Math.min(1, (now - anim.startTime) / anim.duration);
        const eased = 1 - Math.pow(1 - t, 3);
        anim.mesh.position.lerpVectors(anim.from, anim.to, eased);
        if (anim.isKnight) {
          anim.mesh.position.y += Math.sin(t * Math.PI) * 1.1;
        } else {
          anim.mesh.position.y += Math.sin(t * Math.PI) * 0.22;
        }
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
      renderer.dispose();
      piecesGroupRef.current = null;
      overlaysGroupRef.current = null;
      labelsGroupRef.current = null;
      cameraObjRef.current = null;
      animStateRef.current = null;
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
    // Mount WebGL scene once per component lifecycle.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [webglReady]);

  // Update board theme colors, lastMove tint, heatmap tint, and check glow
  useEffect(() => {
    const palette = BOARD_PALETTES[boardTheme];
    if (frameMeshRef.current) {
      (frameMeshRef.current.material as THREE.MeshStandardMaterial).color.setHex(
        palette.frame
      );
    }
    if (trimMeshRef.current) {
      (trimMeshRef.current.material as THREE.MeshStandardMaterial).color.setHex(
        palette.trim
      );
    }

    const highlightMap = new Map(highlights.map((h) => [h.square, h]));

    tileMeshesRef.current.forEach((mesh, sq) => {
      const f = sq.charCodeAt(0) - 97;
      const r = 8 - parseInt(sq[1], 10);
      const isLight = (f + r) % 2 === 0;
      const mat = mesh.material as THREE.MeshStandardMaterial;

      let color = isLight ? palette.light : palette.dark;
      if (lastMove && (lastMove.from === sq || lastMove.to === sq)) {
        color = isLight ? palette.lastLight : palette.lastDark;
      }

      const hl = highlightMap.get(sq);
      if (hl) {
        color = new THREE.Color(color).lerp(new THREE.Color(HIGHLIGHT_HEX[hl.type]), 0.45).getHex();
      }

      if (showHeatmap && squareControl) {
        const ctrl = squareControl[sq];
        const diff = ctrl.whiteAttackers - ctrl.blackAttackers;
        if (diff > 0) {
          color = new THREE.Color(color)
            .lerp(new THREE.Color(0x288056), Math.min(0.58, 0.2 + diff * 0.12))
            .getHex();
        } else if (diff < 0) {
          color = new THREE.Color(color)
            .lerp(new THREE.Color(0xb83b2e), Math.min(0.58, 0.2 + Math.abs(diff) * 0.12))
            .getHex();
        } else if (ctrl.whiteAttackers > 0 && ctrl.blackAttackers > 0) {
          color = new THREE.Color(color).lerp(new THREE.Color(0xc7922e), 0.42).getHex();
        }
      }

      if (selectedSquare === sq) {
        color = new THREE.Color(color).lerp(new THREE.Color(0x287856), 0.56).getHex();
      }
      if (checkSquare === sq) {
        color = new THREE.Color(color).lerp(new THREE.Color(0xdc3024), 0.72).getHex();
      }

      mat.color.setHex(color);
    });
  }, [boardTheme, lastMove, highlights, showHeatmap, squareControl, selectedSquare, checkSquare]);

  // Rebuild 3D piece meshes for current FEN + trigger smooth glide on lastMove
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
        // Face horses toward opposing army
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

  // Build 3D legal move pads, highlight rings, and hovering coaching arrows
  useEffect(() => {
    const group = overlaysGroupRef.current;
    if (!group) return;
    while (group.children.length > 0) {
      const child = group.children[0];
      group.remove(child);
      disposeObject3D(child);
    }

    // Legal destination pads & capture rings
    legalTargets.forEach((isCapture, sq) => {
      const pos = sqToWorld(sq);
      if (isCapture) {
        const ring = new THREE.Mesh(
          new THREE.RingGeometry(0.32, 0.44, 32),
          new THREE.MeshBasicMaterial({
            color: 0xb83b2e,
            side: THREE.DoubleSide,
            transparent: true,
            opacity: 0.85,
          })
        );
        ring.rotation.x = -Math.PI / 2;
        ring.position.set(pos.x, 0.025, pos.z);
        ring.userData = { square: sq };
        group.add(ring);
      } else {
        const dot = new THREE.Mesh(
          new THREE.CylinderGeometry(0.15, 0.15, 0.03, 24),
          new THREE.MeshBasicMaterial({
            color: 0x287856,
            transparent: true,
            opacity: 0.85,
          })
        );
        dot.position.set(pos.x, 0.02, pos.z);
        dot.userData = { square: sq };
        group.add(dot);
      }
    });

    // Pattern highlight borders
    for (const h of highlights) {
      const pos = sqToWorld(h.square);
      const border = new THREE.Mesh(
        new THREE.RingGeometry(0.38, 0.47, 4),
        new THREE.MeshBasicMaterial({
          color: HIGHLIGHT_HEX[h.type],
          side: THREE.DoubleSide,
          transparent: true,
          opacity: 0.86,
        })
      );
      border.rotation.x = -Math.PI / 2;
      border.rotation.z = Math.PI / 4;
      border.position.set(pos.x, 0.022, pos.z);
      group.add(border);
    }

    // 3D Coaching arrows hovering slightly above board
    for (const a of arrows) {
      const start = sqToWorld(a.from);
      const end = sqToWorld(a.to);
      const sVec = new THREE.Vector3(start.x, 0.24, start.z);
      const eVec = new THREE.Vector3(end.x, 0.24, end.z);
      const dir = new THREE.Vector3().subVectors(eVec, sVec);
      const len = dir.length();
      if (len < 0.2) continue;
      dir.normalize();

      const colorHex = ARROW_HEX[a.color];
      const mat = new THREE.MeshStandardMaterial({
        color: colorHex,
        emissive: colorHex,
        emissiveIntensity: 0.25,
        roughness: 0.35,
        transparent: true,
        opacity: 0.9,
      });

      const shaftLen = Math.max(0.2, len - 0.48);
      const shaftGeom = new THREE.CylinderGeometry(0.065, 0.065, shaftLen, 16);
      const shaft = new THREE.Mesh(shaftGeom, mat);
      const mid = new THREE.Vector3().addVectors(sVec, dir.clone().multiplyScalar(0.18 + shaftLen / 2));
      shaft.position.copy(mid);
      shaft.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir);
      group.add(shaft);

      const headGeom = new THREE.ConeGeometry(0.175, 0.36, 18);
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
