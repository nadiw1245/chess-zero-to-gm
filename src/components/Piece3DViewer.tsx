import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { Pause, Play, RotateCcw } from 'lucide-react';
import type { PieceFinish, PieceKind } from '../types/chess';
import {
  buildStauntonPiece,
  createAccentMaterial,
  createPieceMaterial,
  disposeObject3D,
} from '../utils/piece3DGeometry';
import { getFeltTexture, getWoodTextures } from '../utils/proceduralTextures';
import { ChessPiece } from './ChessPieces';

interface Piece3DViewerProps {
  kind: PieceKind;
  initialFinish?: PieceFinish;
  compact?: boolean;
  label?: string;
}

const FINISH_OPTIONS: { id: PieceFinish; label: string; swatch: string }[] = [
  { id: 'ivory', label: 'Ivory', swatch: '#f3ebdc' },
  { id: 'obsidian', label: 'Ebony', swatch: '#241e1a' },
  { id: 'gold', label: 'Royal Gold', swatch: '#d2a243' },
  { id: 'emerald', label: 'Jade', swatch: '#266146' },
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

  const orbitRef = useRef({
    yaw: 0.45,
    pitch: 0.25,
    distance: compact ? 3.5 : 3.35,
    dragging: false,
    lastX: 0,
    lastY: 0,
  });
  const autoSpinRef = useRef(autoSpin);
  useEffect(() => {
    autoSpinRef.current = autoSpin;
  }, [autoSpin]);

  const pieceRootRef = useRef<THREE.Group | null>(null);

  useEffect(() => {
    if (!webglReady) return;
    const container = containerRef.current;
    if (!container) return;

    const width = Math.max(container.clientWidth, 160);
    const height = Math.max(container.clientHeight, compact ? 160 : 280);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(33, width / height, 0.1, 50);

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

    // Photorealistic studio reflections for ivory, lacquered ebony, gilt brass & jade
    const pmrem = new THREE.PMREMGenerator(renderer);
    const envTarget = pmrem.fromScene(new RoomEnvironment(), 0.04);
    scene.environment = envTarget.texture;
    pmrem.dispose();

    // Warm candlelight + museum gallery three-point lighting
    scene.add(new THREE.HemisphereLight(0xfff8eb, 0x3b2c20, 0.85));

    const keyLight = new THREE.DirectionalLight(0xfff0d4, 2.0);
    keyLight.position.set(3.4, 5.4, 3.8);
    keyLight.castShadow = true;
    keyLight.shadow.mapSize.width = 1024;
    keyLight.shadow.mapSize.height = 1024;
    keyLight.shadow.camera.near = 1;
    keyLight.shadow.camera.far = 14;
    keyLight.shadow.camera.left = -2;
    keyLight.shadow.camera.right = 2;
    keyLight.shadow.camera.top = 2.6;
    keyLight.shadow.camera.bottom = -1.5;
    keyLight.shadow.bias = -0.0004;
    scene.add(keyLight);

    const fillLight = new THREE.DirectionalLight(0xdce6e0, 0.65);
    fillLight.position.set(-3.8, 2.5, 2.0);
    scene.add(fillLight);

    const rimLight = new THREE.DirectionalLight(0xf3cf88, 1.05);
    rimLight.position.set(-1.6, 3.6, -4.2);
    scene.add(rimLight);

    // Heirloom multi-tiered mahogany & walnut display plinth with brass inlay & woven baize top
    const plinthGroup = new THREE.Group();
    const mahoganyTex = getWoodTextures('mahogany');
    const walnutTex = getWoodTextures('walnut');
    const feltTex = getFeltTexture();

    const mahoganyMat = new THREE.MeshPhysicalMaterial({
      color: 0xffffff,
      roughness: 0.34,
      metalness: 0.06,
      clearcoat: 0.55,
      clearcoatRoughness: 0.25,
      ...(mahoganyTex
        ? { map: mahoganyTex.map, bumpMap: mahoganyTex.bumpMap, bumpScale: 0.014 }
        : { color: 0x3f2117 }),
    });
    const walnutMat = new THREE.MeshPhysicalMaterial({
      color: 0xffffff,
      roughness: 0.38,
      metalness: 0.05,
      clearcoat: 0.4,
      ...(walnutTex
        ? { map: walnutTex.map, bumpMap: walnutTex.bumpMap, bumpScale: 0.012 }
        : { color: 0x5c3c24 }),
    });
    const brassMat = new THREE.MeshPhysicalMaterial({
      color: 0xc99c43,
      roughness: 0.26,
      metalness: 0.88,
      clearcoat: 0.3,
      envMapIntensity: 1.5,
    });
    const feltMat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      roughness: 0.94,
      metalness: 0.0,
      ...(feltTex
        ? { map: feltTex.map, bumpMap: feltTex.bumpMap, bumpScale: 0.015 }
        : { color: 0x1d4d3a }),
    });

    const lowerBase = new THREE.Mesh(
      new THREE.CylinderGeometry(1.06, 1.14, 0.11, 64),
      mahoganyMat
    );
    lowerBase.position.y = -0.155;
    lowerBase.receiveShadow = true;
    plinthGroup.add(lowerBase);

    const upperBase = new THREE.Mesh(
      new THREE.CylinderGeometry(0.94, 1.0, 0.09, 64),
      walnutMat
    );
    upperBase.position.y = -0.055;
    upperBase.receiveShadow = true;
    plinthGroup.add(upperBase);

    const outerBrass = new THREE.Mesh(
      new THREE.TorusGeometry(0.995, 0.016, 14, 64),
      brassMat
    );
    outerBrass.rotation.x = Math.PI / 2;
    outerBrass.position.y = -0.1;
    plinthGroup.add(outerBrass);

    const innerBrass = new THREE.Mesh(
      new THREE.TorusGeometry(0.915, 0.02, 14, 64),
      brassMat
    );
    innerBrass.rotation.x = Math.PI / 2;
    innerBrass.position.y = -0.008;
    plinthGroup.add(innerBrass);

    const feltTop = new THREE.Mesh(
      new THREE.CylinderGeometry(0.9, 0.9, 0.022, 64),
      feltMat
    );
    feltTop.position.y = -0.006;
    feltTop.receiveShadow = true;
    plinthGroup.add(feltTop);
    scene.add(plinthGroup);

    const pieceRoot = new THREE.Group();
    scene.add(pieceRoot);
    pieceRootRef.current = pieceRoot;

    const mat = createPieceMaterial(finish);
    const accent = createAccentMaterial(finish);
    const initialPiece = buildStauntonPiece(kind, mat, accent, Math.PI / 2);
    const scale = kind === 'p' ? 1.15 : kind === 'r' ? 1.06 : kind === 'k' ? 0.92 : 1.0;
    initialPiece.scale.setScalar(scale);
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
        orbitRef.current.yaw += dt * 0.56;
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
      envTarget.dispose();
      renderer.dispose();
      pieceRootRef.current = null;
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
    // Mount scene once; piece/finish updates run in the swap effect below.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [webglReady, compact]);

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
    const scale = kind === 'p' ? 1.15 : kind === 'r' ? 1.06 : kind === 'k' ? 0.92 : 1.0;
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
    orbitRef.current.pitch = 0.25;
    orbitRef.current.distance = compact ? 3.5 : 3.35;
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
        <div className="piece-3d-hint">Drag to inspect 1849 Staunton craft 360°</div>
      )}
    </div>
  );
};
