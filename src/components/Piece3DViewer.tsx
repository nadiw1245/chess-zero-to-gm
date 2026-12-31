import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { Pause, Play, RotateCcw } from 'lucide-react';
import type { PieceFinish, PieceKind } from '../types/chess';
import {
  buildStauntonPiece,
  createAccentMaterial,
  createPieceMaterial,
  disposeObject3D,
} from '../utils/piece3DGeometry';
import { ChessPiece } from './ChessPieces';

interface Piece3DViewerProps {
  kind: PieceKind;
  initialFinish?: PieceFinish;
  compact?: boolean;
  label?: string;
}

const FINISH_OPTIONS: { id: PieceFinish; label: string; swatch: string }[] = [
  { id: 'ivory', label: 'Ivory', swatch: '#f4ecdd' },
  { id: 'obsidian', label: 'Obsidian', swatch: '#26211d' },
  { id: 'gold', label: 'Gold', swatch: '#d1a044' },
  { id: 'emerald', label: 'Emerald', swatch: '#2b664b' },
];

function checkWebGLSupport(): boolean {
  if (typeof window === 'undefined' || typeof document === 'undefined') {
    return false;
  }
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

export const Piece3DViewer: React.FC<Piece3DViewerProps> = ({
  kind,
  initialFinish = 'ivory',
  compact = false,
  label,
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const [finish, setFinish] = useState<PieceFinish>(initialFinish);
  const [autoSpin, setAutoSpin] = useState(true);
  const [webglReady] = useState<boolean>(() => checkWebGLSupport());

  // Mutable camera/turntable state shared with the animation loop
  const orbitRef = useRef({
    yaw: 0.45,
    pitch: 0.28,
    distance: compact ? 3.55 : 3.35,
    dragging: false,
    lastX: 0,
    lastY: 0,
  });
  const autoSpinRef = useRef(autoSpin);
  useEffect(() => {
    autoSpinRef.current = autoSpin;
  }, [autoSpin]);

  // References for swapping piece mesh cleanly without rebuilding WebGL context
  const pieceRootRef = useRef<THREE.Group | null>(null);

  // Setup Three.js scene once
  useEffect(() => {
    if (!webglReady) return;
    const container = containerRef.current;
    if (!container) return;

    const width = Math.max(container.clientWidth, 160);
    const height = Math.max(container.clientHeight, compact ? 160 : 280);

    const scene = new THREE.Scene();

    const camera = new THREE.PerspectiveCamera(34, width / height, 0.1, 50);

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
    renderer.toneMappingExposure = 1.08;
    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    // Warm tournament-hall three-point lighting
    const hemiLight = new THREE.HemisphereLight(0xfffaf0, 0x3b3126, 0.95);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight(0xfff3dc, 1.9);
    keyLight.position.set(3.2, 5.2, 3.8);
    keyLight.castShadow = true;
    keyLight.shadow.mapSize.width = 1024;
    keyLight.shadow.mapSize.height = 1024;
    keyLight.shadow.camera.near = 1;
    keyLight.shadow.camera.far = 14;
    keyLight.shadow.camera.left = -2;
    keyLight.shadow.camera.right = 2;
    keyLight.shadow.camera.top = 2.5;
    keyLight.shadow.camera.bottom = -1.5;
    scene.add(keyLight);

    const fillLight = new THREE.DirectionalLight(0xd9e8e0, 0.72);
    fillLight.position.set(-3.5, 2.2, 2.2);
    scene.add(fillLight);

    const rimLight = new THREE.DirectionalLight(0xf3d499, 0.9);
    rimLight.position.set(-1.8, 3.4, -4.0);
    scene.add(rimLight);

    // Sculpted walnut & brass display plinth
    const plinthGroup = new THREE.Group();
    const walnutMat = new THREE.MeshStandardMaterial({
      color: 0x3c2b20,
      roughness: 0.42,
      metalness: 0.08,
    });
    const brassMat = new THREE.MeshStandardMaterial({
      color: 0xb6842d,
      roughness: 0.3,
      metalness: 0.72,
    });
    const feltMat = new THREE.MeshStandardMaterial({
      color: 0x244d3a,
      roughness: 0.9,
      metalness: 0.0,
    });

    const baseDisk = new THREE.Mesh(
      new THREE.CylinderGeometry(0.95, 1.04, 0.16, 48),
      walnutMat
    );
    baseDisk.position.y = -0.09;
    baseDisk.receiveShadow = true;
    plinthGroup.add(baseDisk);

    const trimRing = new THREE.Mesh(
      new THREE.TorusGeometry(0.95, 0.018, 12, 48),
      brassMat
    );
    trimRing.rotation.x = Math.PI / 2;
    trimRing.position.y = -0.01;
    plinthGroup.add(trimRing);

    const feltTop = new THREE.Mesh(
      new THREE.CylinderGeometry(0.88, 0.88, 0.02, 48),
      feltMat
    );
    feltTop.position.y = -0.005;
    feltTop.receiveShadow = true;
    plinthGroup.add(feltTop);
    scene.add(plinthGroup);

    const pieceRoot = new THREE.Group();
    scene.add(pieceRoot);
    pieceRootRef.current = pieceRoot;

    // Initial piece geometry
    const mat = createPieceMaterial(finish);
    const accent = createAccentMaterial(finish);
    const initialPiece = buildStauntonPiece(kind, mat, accent, Math.PI / 2);
    initialPiece.scale.setScalar(1.0);
    pieceRoot.add(initialPiece);

    const updateCamera = () => {
      const { yaw, pitch, distance } = orbitRef.current;
      const targetY = 0.78;
      camera.position.set(
        Math.sin(yaw) * Math.cos(pitch) * distance,
        targetY + Math.sin(pitch) * distance,
        Math.cos(yaw) * Math.cos(pitch) * distance
      );
      camera.lookAt(0, targetY, 0);
    };

    const resizeObserver = new ResizeObserver(() => {
      const w = Math.max(container.clientWidth, 160);
      const h = Math.max(container.clientHeight, compact ? 160 : 280);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    });
    resizeObserver.observe(container);

    let rafId = 0;
    let lastTime = performance.now();

    const animate = (now: number) => {
      const dt = Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;
      if (autoSpinRef.current && !orbitRef.current.dragging) {
        orbitRef.current.yaw += dt * 0.62;
      }
      updateCamera();
      renderer.render(scene, camera);
      rafId = requestAnimationFrame(animate);
    };
    rafId = requestAnimationFrame(animate);

    return () => {
      cancelAnimationFrame(rafId);
      resizeObserver.disconnect();
      disposeObject3D(scene);
      renderer.dispose();
      pieceRootRef.current = null;
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
    // Mount scene once; piece/finish updates run in the lightweight swap effect below.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [webglReady, compact]);

  // Swap sculpted piece mesh cleanly whenever `kind` or `finish` changes
  useEffect(() => {
    const root = pieceRootRef.current;
    if (!root) return;
    while (root.children.length > 0) {
      const child = root.children[0];
      root.remove(child);
      disposeObject3D(child);
    }
    const mat = createPieceMaterial(finish);
    const accent = createAccentMaterial(finish);
    const model = buildStauntonPiece(kind, mat, accent, Math.PI / 2);
    // Keep tallest pieces framed comfortably with balanced visual presence
    const scale = kind === 'p' ? 1.15 : kind === 'r' ? 1.08 : kind === 'k' ? 0.94 : 1.0;
    model.scale.setScalar(scale);
    root.add(model);
  }, [kind, finish]);

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    orbitRef.current.dragging = true;
    orbitRef.current.lastX = e.clientX;
    orbitRef.current.lastY = e.clientY;
    e.currentTarget.setPointerCapture?.(e.pointerId);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!orbitRef.current.dragging) return;
    const dx = e.clientX - orbitRef.current.lastX;
    const dy = e.clientY - orbitRef.current.lastY;
    orbitRef.current.lastX = e.clientX;
    orbitRef.current.lastY = e.clientY;
    orbitRef.current.yaw -= dx * 0.012;
    orbitRef.current.pitch = Math.max(
      0.08,
      Math.min(0.95, orbitRef.current.pitch + dy * 0.008)
    );
  };

  const handlePointerUp = () => {
    orbitRef.current.dragging = false;
  };

  const handleReset = () => {
    orbitRef.current.yaw = 0.45;
    orbitRef.current.pitch = 0.28;
    orbitRef.current.distance = compact ? 3.55 : 3.35;
    setAutoSpin(true);
  };

  const fallbackCode = `${finish === 'obsidian' ? 'b' : 'w'}${kind.toUpperCase()}`;

  return (
    <div className={`piece-3d-shell ${compact ? 'compact' : ''}`}>
      <div
        ref={containerRef}
        className="piece-3d-stage"
        aria-label={label ? `${label} interactive 3D model` : `Interactive 3D chess ${kind}`}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
      >
        {!webglReady && (
          <div className="piece-3d-fallback">
            <ChessPiece code={fallbackCode} className="piece-svg" />
          </div>
        )}
      </div>

      <div className="piece-3d-hud">
        <div className="piece-finish-row" role="group" aria-label="3D piece material">
          {FINISH_OPTIONS.map((opt) => (
            <button
              key={opt.id}
              type="button"
              id={compact ? undefined : `finish-btn-${opt.id}`}
              className={`finish-pill ${finish === opt.id ? 'active' : ''}`}
              onClick={() => setFinish(opt.id)}
              title={`${opt.label} finish`}
            >
              <span
                className="finish-dot"
                style={{ background: opt.swatch }}
                aria-hidden="true"
              />
              {!compact && <span>{opt.label}</span>}
            </button>
          ))}
        </div>

        <div className="piece-3d-actions">
          <button
            type="button"
            id={compact ? undefined : 'piece-3d-spin-btn'}
            className="viewer-mini-btn"
            onClick={() => setAutoSpin((v) => !v)}
            title={autoSpin ? 'Pause rotation' : 'Resume auto-spin'}
            aria-label={autoSpin ? 'Pause 3D rotation' : 'Start 3D rotation'}
          >
            {autoSpin ? <Pause size={13} /> : <Play size={13} fill="currentColor" />}
          </button>
          <button
            type="button"
            id={compact ? undefined : 'piece-3d-reset-btn'}
            className="viewer-mini-btn"
            onClick={handleReset}
            title="Reset camera angle"
            aria-label="Reset 3D camera"
          >
            <RotateCcw size={13} />
          </button>
        </div>
      </div>

      {!compact && (
        <div className="piece-3d-hint">Drag anywhere on the studio stage to rotate 360°</div>
      )}
    </div>
  );
};
