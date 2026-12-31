import * as THREE from 'three';
import type { PieceFinish, PieceKind } from '../types/chess';
import { getPieceSurfaceTextures, isSharedTexture } from './proceduralTextures';

const LATHE_SEGMENTS = 56;

function makeLathe(points: [number, number][]): THREE.LatheGeometry {
  const vecs = points.map(([x, y]) => new THREE.Vector2(x, y));
  const geom = new THREE.LatheGeometry(vecs, LATHE_SEGMENTS);
  geom.computeVertexNormals();
  return geom;
}

export function createPieceMaterial(finish: PieceFinish): THREE.MeshPhysicalMaterial {
  const textures = getPieceSurfaceTextures(finish);
  const baseProps = textures
    ? {
        map: textures.map,
        bumpMap: textures.bumpMap,
        bumpScale: finish === 'gold' ? 0.008 : 0.012,
      }
    : {};

  switch (finish) {
    case 'ivory':
      return new THREE.MeshPhysicalMaterial({
        color: 0xffffff,
        roughness: 0.28,
        metalness: 0.04,
        clearcoat: 0.62,
        clearcoatRoughness: 0.2,
        envMapIntensity: 1.25,
        ...baseProps,
      });
    case 'obsidian':
      return new THREE.MeshPhysicalMaterial({
        color: 0xffffff,
        roughness: 0.22,
        metalness: 0.08,
        clearcoat: 0.85,
        clearcoatRoughness: 0.14,
        envMapIntensity: 1.45,
        ...baseProps,
      });
    case 'gold':
      return new THREE.MeshPhysicalMaterial({
        color: 0xffffff,
        roughness: 0.24,
        metalness: 0.84,
        clearcoat: 0.45,
        clearcoatRoughness: 0.22,
        envMapIntensity: 1.55,
        ...baseProps,
      });
    case 'emerald':
      return new THREE.MeshPhysicalMaterial({
        color: 0xffffff,
        roughness: 0.2,
        metalness: 0.12,
        clearcoat: 0.88,
        clearcoatRoughness: 0.15,
        envMapIntensity: 1.4,
        ...baseProps,
      });
  }
}

export function createAccentMaterial(finish: PieceFinish): THREE.MeshPhysicalMaterial {
  if (finish === 'gold') {
    return new THREE.MeshPhysicalMaterial({
      color: 0x2a1f16,
      roughness: 0.36,
      metalness: 0.3,
      clearcoat: 0.4,
      envMapIntensity: 1.15,
    });
  }
  if (finish === 'obsidian') {
    return new THREE.MeshPhysicalMaterial({
      color: 0xc99c43,
      roughness: 0.26,
      metalness: 0.86,
      clearcoat: 0.4,
      envMapIntensity: 1.5,
    });
  }
  return new THREE.MeshPhysicalMaterial({
    color: 0x1d4d3a,
    roughness: 0.72,
    metalness: 0.08,
    clearcoat: 0.12,
    envMapIntensity: 0.9,
  });
}

function buildKnightHeadGeometry(): THREE.ExtrudeGeometry {
  const shape = new THREE.Shape();
  // Classic 1849 Jaques-of-London sculpted Staunton horse silhouette
  shape.moveTo(-0.23, 0.0);
  shape.lineTo(0.24, 0.0);
  // Broad muscular chest curving gracefully to throat
  shape.bezierCurveTo(0.27, 0.16, 0.2, 0.33, 0.13, 0.43);
  // Sculpted jawline & chin undercut
  shape.lineTo(0.18, 0.46);
  shape.lineTo(0.34, 0.41);
  // Roman-arched muzzle & nostril ridge
  shape.bezierCurveTo(0.41, 0.43, 0.43, 0.51, 0.39, 0.57);
  shape.lineTo(0.31, 0.62);
  // Concave noble nasal bridge rising to brow
  shape.bezierCurveTo(0.24, 0.68, 0.17, 0.76, 0.14, 0.82);
  // Base of sculpted ears & crest
  shape.lineTo(0.1, 0.92);
  shape.lineTo(0.02, 0.85);
  shape.lineTo(-0.07, 0.9);
  shape.lineTo(-0.12, 0.82);
  // Proud sweeping arched neck / dorsal mane curve
  shape.bezierCurveTo(-0.28, 0.7, -0.34, 0.44, -0.28, 0.18);
  shape.lineTo(-0.23, 0.0);

  const extrude = new THREE.ExtrudeGeometry(shape, {
    depth: 0.24,
    bevelEnabled: true,
    bevelThickness: 0.055,
    bevelSize: 0.038,
    bevelSegments: 5,
    curveSegments: 22,
  });
  extrude.center();
  extrude.computeBoundingBox();
  if (extrude.boundingBox) {
    extrude.translate(0, -extrude.boundingBox.min.y, 0);
  }
  extrude.computeVertexNormals();
  return extrude;
}

/**
 * Builds a museum-grade 1849 Staunton 3D chess piece centered at (0, 0, 0)
 * resting cleanly on y = 0 with authentic weighted tournament proportions.
 */
export function buildStauntonPiece(
  kind: PieceKind,
  material: THREE.Material,
  accentMaterial: THREE.Material,
  facingAngle = 0
): THREE.Group {
  const group = new THREE.Group();
  group.name = `piece-${kind}`;

  const addMesh = (
    geom: THREE.BufferGeometry,
    mat: THREE.Material,
    pos?: [number, number, number],
    rot?: [number, number, number],
    scale?: [number, number, number]
  ) => {
    const mesh = new THREE.Mesh(geom, mat);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    if (pos) mesh.position.set(pos[0], pos[1], pos[2]);
    if (rot) mesh.rotation.set(rot[0], rot[1], rot[2]);
    if (scale) mesh.scale.set(scale[0], scale[1], scale[2]);
    group.add(mesh);
    return mesh;
  };

  // Weighted royal baize / gilded bottom rim
  const feltRadius =
    kind === 'k' || kind === 'q' ? 0.39 : kind === 'p' ? 0.32 : 0.355;
  addMesh(
    new THREE.CylinderGeometry(feltRadius, feltRadius + 0.014, 0.032, LATHE_SEGMENTS),
    accentMaterial,
    [0, 0.016, 0]
  );

  if (kind === 'p') {
    const body = makeLathe([
      [0.0, 0.032],
      [0.33, 0.032],
      [0.335, 0.085],
      [0.31, 0.125],
      [0.255, 0.165],
      [0.27, 0.2],
      [0.23, 0.24],
      [0.145, 0.45],
      [0.12, 0.67],
      [0.21, 0.705],
      [0.22, 0.74],
      [0.195, 0.775],
      [0.115, 0.805],
      [0.0, 0.805],
    ]);
    addMesh(body, material);
    addMesh(
      new THREE.TorusGeometry(0.195, 0.013, 10, 36),
      accentMaterial,
      [0, 0.735, 0],
      [Math.PI / 2, 0, 0]
    );
    addMesh(new THREE.SphereGeometry(0.195, 32, 24), material, [0, 0.96, 0]);
  } else if (kind === 'r') {
    const body = makeLathe([
      [0.0, 0.032],
      [0.365, 0.032],
      [0.37, 0.095],
      [0.335, 0.135],
      [0.275, 0.18],
      [0.285, 0.22],
      [0.255, 0.26],
      [0.195, 0.52],
      [0.17, 0.82],
      [0.255, 0.9],
      [0.275, 0.94],
      [0.27, 1.075],
      [0.19, 1.075],
      [0.185, 0.97],
      [0.0, 0.97],
    ]);
    addMesh(body, material);

    // Subtle brass corbel collar beneath the parapet
    addMesh(
      new THREE.TorusGeometry(0.245, 0.016, 12, 40),
      accentMaterial,
      [0, 0.895, 0],
      [Math.PI / 2, 0, 0]
    );

    // Recessed dark turret interior disk
    addMesh(
      new THREE.CylinderGeometry(0.185, 0.185, 0.03, 36),
      accentMaterial,
      [0, 0.98, 0]
    );

    // 6 sculpted turret battlements (crenellations)
    const merlonGeom = new THREE.BoxGeometry(0.118, 0.145, 0.088);
    for (let i = 0; i < 6; i++) {
      const angle = (i / 6) * Math.PI * 2;
      const r = 0.225;
      addMesh(
        merlonGeom,
        material,
        [Math.cos(angle) * r, 1.135, Math.sin(angle) * r],
        [0, -angle + Math.PI / 2, 0]
      );
    }
  } else if (kind === 'n') {
    const pedestal = makeLathe([
      [0.0, 0.032],
      [0.365, 0.032],
      [0.37, 0.095],
      [0.335, 0.135],
      [0.275, 0.18],
      [0.285, 0.225],
      [0.245, 0.275],
      [0.215, 0.365],
      [0.24, 0.405],
      [0.205, 0.445],
      [0.0, 0.445],
    ]);
    addMesh(pedestal, material);

    addMesh(
      new THREE.TorusGeometry(0.228, 0.016, 12, 40),
      accentMaterial,
      [0, 0.395, 0],
      [Math.PI / 2, 0, 0]
    );

    const headGroup = new THREE.Group();
    headGroup.position.set(0, 0.415, 0);
    headGroup.rotation.y = facingAngle;
    headGroup.scale.setScalar(0.96);

    const headMesh = new THREE.Mesh(buildKnightHeadGeometry(), material);
    headMesh.castShadow = true;
    headMesh.receiveShadow = true;
    headGroup.add(headMesh);

    // Sculpted dorsal mane ridge notched segments along the crest
    const maneGeom = new THREE.BoxGeometry(0.065, 0.085, 0.13);
    const manePositions: [number, number, number][] = [
      [-0.17, 0.72, 0.45],
      [-0.24, 0.59, 0.32],
      [-0.27, 0.45, 0.18],
      [-0.27, 0.31, 0.05],
    ];
    for (const [mx, my, rotZ] of manePositions) {
      const m = new THREE.Mesh(maneGeom, material);
      m.position.set(mx, my, 0);
      m.rotation.z = rotZ;
      m.castShadow = true;
      m.receiveShadow = true;
      headGroup.add(m);
    }

    // Twin sculpted 3D pointed ears
    const earGeom = new THREE.ConeGeometry(0.048, 0.16, 12);
    for (const zOff of [-0.075, 0.075]) {
      const ear = new THREE.Mesh(earGeom, material);
      ear.position.set(0.04, 0.91, zOff);
      ear.rotation.z = -0.22;
      ear.castShadow = true;
      headGroup.add(ear);
    }

    // Subtle accent bridle / eye studs
    const eyeGeom = new THREE.SphereGeometry(0.022, 12, 10);
    for (const zOff of [-0.155, 0.155]) {
      const eye = new THREE.Mesh(eyeGeom, accentMaterial);
      eye.position.set(0.145, 0.69, zOff);
      headGroup.add(eye);
    }

    group.add(headGroup);
  } else if (kind === 'b') {
    const body = makeLathe([
      [0.0, 0.032],
      [0.365, 0.032],
      [0.37, 0.095],
      [0.335, 0.14],
      [0.275, 0.185],
      [0.285, 0.23],
      [0.245, 0.28],
      [0.16, 0.58],
      [0.13, 0.87],
      [0.23, 0.915],
      [0.235, 0.955],
      [0.195, 0.99],
      [0.145, 1.025],
      [0.215, 1.185],
      [0.195, 1.325],
      [0.105, 1.44],
      [0.04, 1.475],
      [0.0, 1.475],
    ]);
    addMesh(body, material);

    // Double collar accent ring
    addMesh(
      new THREE.TorusGeometry(0.21, 0.018, 12, 40),
      accentMaterial,
      [0, 0.935, 0],
      [Math.PI / 2, 0, 0]
    );
    addMesh(
      new THREE.TorusGeometry(0.17, 0.013, 10, 36),
      accentMaterial,
      [0, 1.005, 0],
      [Math.PI / 2, 0, 0]
    );
    // Inlaid diagonal Staunton mitre cleft line
    addMesh(
      new THREE.BoxGeometry(0.022, 0.22, 0.34),
      accentMaterial,
      [0.075, 1.29, 0],
      [0, 0, -0.58]
    );
    // Delicate bishop top finial orb
    addMesh(new THREE.SphereGeometry(0.068, 24, 18), material, [0, 1.525, 0]);
  } else if (kind === 'q') {
    const body = makeLathe([
      [0.0, 0.032],
      [0.39, 0.032],
      [0.395, 0.1],
      [0.355, 0.15],
      [0.295, 0.2],
      [0.31, 0.245],
      [0.265, 0.3],
      [0.17, 0.68],
      [0.14, 1.04],
      [0.255, 1.095],
      [0.265, 1.14],
      [0.22, 1.18],
      [0.17, 1.225],
      [0.275, 1.47],
      [0.23, 1.515],
      [0.17, 1.49],
      [0.12, 1.57],
      [0.04, 1.6],
      [0.0, 1.6],
    ]);
    addMesh(body, material);

    addMesh(
      new THREE.TorusGeometry(0.245, 0.02, 12, 44),
      accentMaterial,
      [0, 1.125, 0],
      [Math.PI / 2, 0, 0]
    );
    addMesh(
      new THREE.TorusGeometry(0.195, 0.014, 10, 40),
      accentMaterial,
      [0, 1.205, 0],
      [Math.PI / 2, 0, 0]
    );

    // 8 sculpted radial coronet spikes + glistening pearls
    const spikeGeom = new THREE.ConeGeometry(0.036, 0.11, 10);
    const pearlGeom = new THREE.SphereGeometry(0.044, 16, 12);
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      addMesh(
        spikeGeom,
        material,
        [Math.cos(a) * 0.235, 1.5, Math.sin(a) * 0.235],
        [Math.sin(a) * 0.22, 0, -Math.cos(a) * 0.22]
      );
      addMesh(pearlGeom, accentMaterial, [
        Math.cos(a) * 0.252,
        1.56,
        Math.sin(a) * 0.252,
      ]);
    }
    // Sovereign crown orb + delicate finial pin
    addMesh(new THREE.SphereGeometry(0.082, 24, 18), material, [0, 1.655, 0]);
    addMesh(new THREE.SphereGeometry(0.032, 14, 12), accentMaterial, [0, 1.745, 0]);
  } else if (kind === 'k') {
    const body = makeLathe([
      [0.0, 0.032],
      [0.405, 0.032],
      [0.41, 0.105],
      [0.37, 0.155],
      [0.305, 0.21],
      [0.32, 0.255],
      [0.275, 0.31],
      [0.18, 0.74],
      [0.15, 1.15],
      [0.27, 1.2],
      [0.28, 1.245],
      [0.235, 1.285],
      [0.18, 1.33],
      [0.265, 1.565],
      [0.23, 1.645],
      [0.135, 1.7],
      [0.04, 1.725],
      [0.0, 1.725],
    ]);
    addMesh(body, material);

    // Imperial double collar rings
    addMesh(
      new THREE.TorusGeometry(0.255, 0.021, 12, 44),
      accentMaterial,
      [0, 1.23, 0],
      [Math.PI / 2, 0, 0]
    );
    addMesh(
      new THREE.TorusGeometry(0.205, 0.015, 10, 40),
      accentMaterial,
      [0, 1.31, 0],
      [Math.PI / 2, 0, 0]
    );

    // Chamfered Royal Patonce Cross with center gilded boss
    addMesh(new THREE.BoxGeometry(0.072, 0.27, 0.072), material, [0, 1.855, 0]);
    addMesh(new THREE.BoxGeometry(0.22, 0.068, 0.072), material, [0, 1.895, 0]);
    // Flared cross arm caps
    addMesh(new THREE.BoxGeometry(0.105, 0.036, 0.08), material, [0, 1.985, 0]);
    addMesh(new THREE.BoxGeometry(0.036, 0.1, 0.08), material, [-0.115, 1.895, 0]);
    addMesh(new THREE.BoxGeometry(0.036, 0.1, 0.08), material, [0.115, 1.895, 0]);
    addMesh(new THREE.SphereGeometry(0.038, 14, 12), accentMaterial, [0, 1.895, 0.03]);
    addMesh(new THREE.SphereGeometry(0.038, 14, 12), accentMaterial, [0, 1.895, -0.03]);
  }

  return group;
}

export function disposeObject3D(root: THREE.Object3D): void {
  root.traverse((obj) => {
    if (obj instanceof THREE.Mesh) {
      obj.geometry?.dispose();
      const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
      for (const m of mats) {
        if (!m) continue;
        // Preserve shared cached procedural CanvasTextures across mounts/swaps
        if (m instanceof THREE.MeshStandardMaterial) {
          if (m.map && !isSharedTexture(m.map)) m.map.dispose();
          if (m.bumpMap && !isSharedTexture(m.bumpMap)) m.bumpMap.dispose();
        }
        m.dispose();
      }
    }
  });
}
