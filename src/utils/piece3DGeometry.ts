import * as THREE from 'three';
import type { PieceFinish, PieceKind } from '../types/chess';

const LATHE_SEGMENTS = 36;

function makeLathe(points: [number, number][]): THREE.LatheGeometry {
  const vecs = points.map(([x, y]) => new THREE.Vector2(x, y));
  const geom = new THREE.LatheGeometry(vecs, LATHE_SEGMENTS);
  geom.computeVertexNormals();
  return geom;
}

export function createPieceMaterial(finish: PieceFinish): THREE.MeshStandardMaterial {
  switch (finish) {
    case 'ivory':
      return new THREE.MeshStandardMaterial({
        color: 0xf4ecdd,
        roughness: 0.28,
        metalness: 0.06,
      });
    case 'obsidian':
      return new THREE.MeshStandardMaterial({
        color: 0x26211d,
        roughness: 0.24,
        metalness: 0.14,
      });
    case 'gold':
      return new THREE.MeshStandardMaterial({
        color: 0xd1a044,
        roughness: 0.24,
        metalness: 0.78,
      });
    case 'emerald':
      return new THREE.MeshStandardMaterial({
        color: 0x2b664b,
        roughness: 0.26,
        metalness: 0.18,
      });
  }
}

export function createAccentMaterial(finish: PieceFinish): THREE.MeshStandardMaterial {
  if (finish === 'gold') {
    return new THREE.MeshStandardMaterial({
      color: 0x25201b,
      roughness: 0.35,
      metalness: 0.2,
    });
  }
  return new THREE.MeshStandardMaterial({
    color: finish === 'obsidian' ? 0xc29848 : 0x285943,
    roughness: 0.32,
    metalness: 0.45,
  });
}

function buildKnightHeadGeometry(): THREE.ExtrudeGeometry {
  const shape = new THREE.Shape();
  // Classic sculpted Staunton horse profile in XY plane (X = front/back, Y = height)
  shape.moveTo(-0.22, 0.0);
  shape.lineTo(0.22, 0.0);
  // Chest curve rising to throat
  shape.bezierCurveTo(0.24, 0.18, 0.17, 0.34, 0.12, 0.45);
  // Jawline & snout
  shape.lineTo(0.32, 0.43);
  shape.bezierCurveTo(0.38, 0.45, 0.4, 0.53, 0.36, 0.58);
  // Forehead up to ears
  shape.lineTo(0.14, 0.78);
  shape.lineTo(0.11, 0.93);
  shape.lineTo(0.03, 0.85);
  shape.lineTo(-0.04, 0.94);
  shape.lineTo(-0.1, 0.82);
  // Flowing arched mane back down to base
  shape.bezierCurveTo(-0.26, 0.68, -0.31, 0.42, -0.26, 0.18);
  shape.lineTo(-0.22, 0.0);

  const extrude = new THREE.ExtrudeGeometry(shape, {
    depth: 0.26,
    bevelEnabled: true,
    bevelThickness: 0.045,
    bevelSize: 0.035,
    bevelSegments: 4,
    curveSegments: 16,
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
 * Builds a complete, sculpted 3D Staunton chess piece centered at (0, 0, 0)
 * resting cleanly on y = 0 with realistic tournament height ratios.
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
    rot?: [number, number, number]
  ) => {
    const mesh = new THREE.Mesh(geom, mat);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    if (pos) mesh.position.set(pos[0], pos[1], pos[2]);
    if (rot) mesh.rotation.set(rot[0], rot[1], rot[2]);
    group.add(mesh);
    return mesh;
  };

  // Weighted felt accent ring at the very bottom
  const feltRadius =
    kind === 'k' || kind === 'q' ? 0.37 : kind === 'p' ? 0.31 : 0.34;
  addMesh(
    new THREE.CylinderGeometry(feltRadius, feltRadius + 0.012, 0.035, LATHE_SEGMENTS),
    accentMaterial,
    [0, 0.0175, 0]
  );

  if (kind === 'p') {
    const body = makeLathe([
      [0.0, 0.035],
      [0.32, 0.035],
      [0.32, 0.1],
      [0.27, 0.15],
      [0.24, 0.2],
      [0.14, 0.45],
      [0.12, 0.68],
      [0.2, 0.72],
      [0.2, 0.77],
      [0.11, 0.81],
      [0.0, 0.81],
    ]);
    addMesh(body, material);
    addMesh(new THREE.SphereGeometry(0.19, 28, 22), material, [0, 0.96, 0]);
  } else if (kind === 'r') {
    const body = makeLathe([
      [0.0, 0.035],
      [0.35, 0.035],
      [0.35, 0.11],
      [0.29, 0.17],
      [0.26, 0.24],
      [0.19, 0.48],
      [0.17, 0.86],
      [0.26, 0.94],
      [0.26, 1.07],
      [0.18, 1.07],
      [0.18, 1.0],
      [0.0, 1.0],
    ]);
    addMesh(body, material);

    // 6 sculpted turret battlements around the crown
    const merlonGeom = new THREE.BoxGeometry(0.11, 0.14, 0.08);
    for (let i = 0; i < 6; i++) {
      const angle = (i / 6) * Math.PI * 2;
      const r = 0.215;
      addMesh(
        merlonGeom,
        material,
        [Math.cos(angle) * r, 1.13, Math.sin(angle) * r],
        [0, -angle + Math.PI / 2, 0]
      );
    }
  } else if (kind === 'n') {
    const pedestal = makeLathe([
      [0.0, 0.035],
      [0.35, 0.035],
      [0.35, 0.11],
      [0.29, 0.18],
      [0.26, 0.25],
      [0.21, 0.36],
      [0.23, 0.41],
      [0.19, 0.45],
      [0.0, 0.45],
    ]);
    addMesh(pedestal, material);

    const head = buildKnightHeadGeometry();
    const headMesh = addMesh(head, material, [0, 0.42, 0], [0, facingAngle, 0]);
    headMesh.scale.set(0.95, 0.95, 0.95);
  } else if (kind === 'b') {
    const body = makeLathe([
      [0.0, 0.035],
      [0.35, 0.035],
      [0.35, 0.11],
      [0.29, 0.18],
      [0.25, 0.25],
      [0.16, 0.56],
      [0.13, 0.88],
      [0.22, 0.93],
      [0.22, 0.98],
      [0.15, 1.02],
      [0.21, 1.18],
      [0.17, 1.34],
      [0.08, 1.44],
      [0.0, 1.46],
    ]);
    addMesh(body, material);
    addMesh(
      new THREE.TorusGeometry(0.185, 0.022, 12, 28),
      accentMaterial,
      [0, 0.955, 0],
      [Math.PI / 2, 0, 0]
    );
    addMesh(new THREE.SphereGeometry(0.065, 20, 16), material, [0, 1.5, 0]);
  } else if (kind === 'q') {
    const body = makeLathe([
      [0.0, 0.035],
      [0.38, 0.035],
      [0.38, 0.12],
      [0.32, 0.19],
      [0.27, 0.27],
      [0.17, 0.65],
      [0.14, 1.06],
      [0.25, 1.12],
      [0.25, 1.18],
      [0.17, 1.24],
      [0.27, 1.46],
      [0.22, 1.5],
      [0.16, 1.48],
      [0.11, 1.56],
      [0.0, 1.58],
    ]);
    addMesh(body, material);
    addMesh(
      new THREE.TorusGeometry(0.22, 0.022, 12, 28),
      accentMaterial,
      [0, 1.15, 0],
      [Math.PI / 2, 0, 0]
    );
    const pearlGeom = new THREE.SphereGeometry(0.042, 14, 12);
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      addMesh(pearlGeom, material, [Math.cos(a) * 0.23, 1.52, Math.sin(a) * 0.23]);
    }
    addMesh(new THREE.SphereGeometry(0.075, 20, 16), material, [0, 1.63, 0]);
  } else if (kind === 'k') {
    const body = makeLathe([
      [0.0, 0.035],
      [0.39, 0.035],
      [0.39, 0.12],
      [0.33, 0.2],
      [0.28, 0.29],
      [0.18, 0.72],
      [0.15, 1.16],
      [0.26, 1.22],
      [0.26, 1.28],
      [0.18, 1.34],
      [0.26, 1.56],
      [0.22, 1.64],
      [0.12, 1.69],
      [0.0, 1.71],
    ]);
    addMesh(body, material);
    addMesh(
      new THREE.TorusGeometry(0.235, 0.024, 12, 28),
      accentMaterial,
      [0, 1.25, 0],
      [Math.PI / 2, 0, 0]
    );
    // Sculpted 3D Royal Cross
    addMesh(new THREE.BoxGeometry(0.075, 0.26, 0.075), material, [0, 1.83, 0]);
    addMesh(new THREE.BoxGeometry(0.21, 0.07, 0.075), material, [0, 1.87, 0]);
  }

  return group;
}

export function disposeObject3D(root: THREE.Object3D): void {
  root.traverse((obj) => {
    if (obj instanceof THREE.Mesh) {
      obj.geometry?.dispose();
      if (Array.isArray(obj.material)) {
        obj.material.forEach((m) => m.dispose());
      } else {
        obj.material?.dispose();
      }
    }
  });
}
