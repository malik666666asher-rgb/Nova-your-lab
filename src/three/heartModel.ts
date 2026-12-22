import * as THREE from 'three';

export interface HeartStructureInfo {
  id: string;
  name: string;
  category: 'Chamber' | 'Great Vessel' | 'Valve' | 'Coronary' | 'Septum';
  bloodType: 'Oxygenated (Arterial)' | 'Deoxygenated (Venous)' | 'Both / Structural';
  summary: string;
  flowRole: string;
  focusTarget: [number, number, number];
  focusOffset: [number, number, number];
  cutawayRecommended?: boolean;
}

export const HEART_STRUCTURES: HeartStructureInfo[] = [
  {
    id: 'right_atrium',
    name: 'Right Atrium',
    category: 'Chamber',
    bloodType: 'Deoxygenated (Venous)',
    summary:
      'Upper-right receiving chamber with thin muscular walls and the sinoatrial (SA) natural pacemaker node.',
    flowRole:
      'Collects returning deoxygenated blood from the Superior and Inferior Vena Cava and passes it through the Tricuspid Valve into the Right Ventricle.',
    focusTarget: [-0.55, 0.35, 0.08],
    focusOffset: [-1.8, 0.7, 2.3],
    cutawayRecommended: true,
  },
  {
    id: 'right_ventricle',
    name: 'Right Ventricle',
    category: 'Chamber',
    bloodType: 'Deoxygenated (Venous)',
    summary:
      'Crescent-shaped lower-right pumping chamber forming most of the anterior surface of the heart.',
    flowRole:
      'Contracts during systole to eject deoxygenated blood upward through the Pulmonary Valve into the Pulmonary Trunk toward both lungs.',
    focusTarget: [-0.36, -0.35, 0.3],
    focusOffset: [-1.1, -0.2, 2.6],
    cutawayRecommended: true,
  },
  {
    id: 'left_atrium',
    name: 'Left Atrium',
    category: 'Chamber',
    bloodType: 'Oxygenated (Arterial)',
    summary:
      'Upper-left posterior chamber receiving freshly oxygenated blood returning from the lungs.',
    flowRole:
      'Collects oxygenated blood from the four Pulmonary Veins and empties through the Mitral (Bicuspid) Valve into the Left Ventricle.',
    focusTarget: [0.46, 0.42, -0.22],
    focusOffset: [1.9, 0.9, -2.0],
    cutawayRecommended: true,
  },
  {
    id: 'left_ventricle',
    name: 'Left Ventricle',
    category: 'Chamber',
    bloodType: 'Oxygenated (Arterial)',
    summary:
      'Thickest, strongest chamber of the heart forming the apex, with myocardium roughly 3× thicker than the right ventricle.',
    flowRole:
      'Generates high systemic pressure to pump oxygenated blood through the Aortic Valve into the Aorta and out to the entire body.',
    focusTarget: [0.35, -0.45, 0.05],
    focusOffset: [1.6, -0.25, 2.5],
    cutawayRecommended: true,
  },
  {
    id: 'septum',
    name: 'Interventricular Septum',
    category: 'Septum',
    bloodType: 'Both / Structural',
    summary:
      'Dense muscular and membranous wall cleanly dividing the left and right ventricles to prevent mixing of blood.',
    flowRole:
      'Keeps oxygen-rich systemic blood completely separated from oxygen-poor pulmonary blood while housing the bundle branches for electrical conduction.',
    focusTarget: [0.02, -0.38, 0.06],
    focusOffset: [0.4, 0.1, 2.3],
    cutawayRecommended: true,
  },
  {
    id: 'aorta',
    name: 'Aortic Arch & Branches',
    category: 'Great Vessel',
    bloodType: 'Oxygenated (Arterial)',
    summary:
      'Largest elastic artery in the body, arching posteriorly with three major superior branches supplying the head and arms.',
    flowRole:
      'Distributes pressurized oxygenated blood from the Left Ventricle to the Brachiocephalic, Left Common Carotid, Left Subclavian arteries, and descending systemic circulation.',
    focusTarget: [0.06, 1.12, 0.02],
    focusOffset: [1.2, 1.5, 2.8],
  },
  {
    id: 'pulmonary_artery',
    name: 'Pulmonary Trunk & Arteries',
    category: 'Great Vessel',
    bloodType: 'Deoxygenated (Venous)',
    summary:
      'Wide vessel rising anteriorly from the Right Ventricle and bifurcating into the Left and Right Pulmonary Arteries.',
    flowRole:
      'Uniquely carries deoxygenated blood away from the heart directly into the left and right lung capillary beds for oxygen pickup and CO₂ release.',
    focusTarget: [-0.08, 0.78, 0.36],
    focusOffset: [-1.4, 1.1, 2.8],
  },
  {
    id: 'pulmonary_veins',
    name: 'Pulmonary Veins',
    category: 'Great Vessel',
    bloodType: 'Oxygenated (Arterial)',
    summary:
      'Four paired veins (two left, two right) delivering freshly oxygenated blood back from the lungs into the Left Atrium.',
    flowRole:
      'Return oxygen-rich blood directly to the Left Atrium to prepare for systemic ejection.',
    focusTarget: [0.64, 0.45, -0.28],
    focusOffset: [2.4, 0.8, -1.8],
  },
  {
    id: 'vena_cava',
    name: 'Superior & Inferior Vena Cava',
    category: 'Great Vessel',
    bloodType: 'Deoxygenated (Venous)',
    summary:
      'Two massive systemic veins returning low-pressure blood from the upper and lower halves of the body.',
    flowRole:
      'Drain venous blood from head, arms, torso, and legs continuously into the Right Atrium.',
    focusTarget: [-0.66, 0.96, -0.08],
    focusOffset: [-2.3, 1.1, 1.8],
  },
  {
    id: 'coronary_arteries',
    name: 'Coronary Arteries',
    category: 'Coronary',
    bloodType: 'Oxygenated (Arterial)',
    summary:
      'Fine branching arteries coursing across the outer epicardial surface, including the Left Anterior Descending (LAD) and Right Coronary Artery (RCA).',
    flowRole:
      'Supply oxygen and nutrients directly to the continuously contracting myocardium itself.',
    focusTarget: [0.1, -0.1, 0.62],
    focusOffset: [0.8, 0.1, 2.5],
  },
  {
    id: 'valves',
    name: 'Four Heart Valves',
    category: 'Valve',
    bloodType: 'Both / Structural',
    summary:
      'Tricuspid, Pulmonary, Mitral (Bicuspid), and Aortic fibrous flap valves enforcing strict one-way blood flow.',
    flowRole:
      'Open cleanly under forward pressure and snap shut to prevent backflow — producing the classic "lub-dub" heartbeat sounds.',
    focusTarget: [-0.02, 0.15, 0.18],
    focusOffset: [0.5, 0.5, 2.2],
    cutawayRecommended: true,
  },
];

// Deterministic pseudo-random helper
function hash2(x: number, y: number): number {
  const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453123;
  return s - Math.floor(s);
}

function makeMyocardiumTextures(texSize: number): {
  albedo: THREE.CanvasTexture;
  bump: THREE.CanvasTexture;
  roughness: THREE.CanvasTexture;
} {
  const size = Math.max(256, Math.min(512, texSize));
  const cAlb = document.createElement('canvas');
  cAlb.width = size;
  cAlb.height = size;
  const ctxA = cAlb.getContext('2d')!;

  const cBump = document.createElement('canvas');
  cBump.width = size;
  cBump.height = size;
  const ctxB = cBump.getContext('2d')!;

  const cRough = document.createElement('canvas');
  cRough.width = size;
  cRough.height = size;
  const ctxR = cRough.getContext('2d')!;

  ctxA.fillStyle = '#8F2631';
  ctxA.fillRect(0, 0, size, size);
  ctxB.fillStyle = '#808080';
  ctxB.fillRect(0, 0, size, size);
  ctxR.fillStyle = '#686868';
  ctxR.fillRect(0, 0, size, size);

  // Striated spiraling cardiac muscle fiber bundles
  for (let i = 0; i < 520; i++) {
    const x0 = hash2(i, 1.3) * size;
    const y0 = hash2(i, 7.9) * size;
    const len = 30 + hash2(i, 3.7) * 90;
    const angle = 0.35 + (hash2(i, 5.1) - 0.5) * 0.45;
    const x1 = x0 + Math.cos(angle) * len;
    const y1 = y0 + Math.sin(angle) * len;
    const bright = hash2(i, 9.2);

    ctxA.strokeStyle =
      bright > 0.65
        ? 'rgba(182, 68, 76, 0.28)'
        : bright > 0.25
          ? 'rgba(116, 22, 34, 0.32)'
          : 'rgba(218, 178, 134, 0.14)'; // subtle epicardial adipose marbling
    ctxA.lineWidth = 1.2 + bright * 2.2;
    ctxA.beginPath();
    ctxA.moveTo(x0, y0);
    ctxA.lineTo(x1, y1);
    ctxA.stroke();

    const bv = Math.floor(105 + bright * 90);
    ctxB.strokeStyle = `rgba(${bv},${bv},${bv},0.36)`;
    ctxB.lineWidth = 1.5;
    ctxB.beginPath();
    ctxB.moveTo(x0, y0);
    ctxB.lineTo(x1, y1);
    ctxB.stroke();

    const rv = Math.floor(70 + (1 - bright) * 70);
    ctxR.strokeStyle = `rgba(${rv},${rv},${rv},0.28)`;
    ctxR.lineWidth = 2;
    ctxR.beginPath();
    ctxR.moveTo(x0, y0);
    ctxR.lineTo(x1, y1);
    ctxR.stroke();
  }

  // Fine capillary micro-network
  for (let i = 0; i < 64; i++) {
    ctxA.strokeStyle = 'rgba(65, 16, 30, 0.38)';
    ctxA.lineWidth = 0.9;
    ctxA.beginPath();
    let cx = hash2(i, 21.4) * size;
    let cy = hash2(i, 14.8) * size;
    ctxA.moveTo(cx, cy);
    for (let s = 0; s < 5; s++) {
      cx += (hash2(i * 7 + s, 2.2) - 0.5) * 32;
      cy += hash2(i * 7 + s, 8.8) * 28;
      ctxA.lineTo(cx, cy);
    }
    ctxA.stroke();
  }

  const albedo = new THREE.CanvasTexture(cAlb);
  albedo.colorSpace = THREE.SRGBColorSpace;
  albedo.wrapS = albedo.wrapT = THREE.RepeatWrapping;

  const bump = new THREE.CanvasTexture(cBump);
  bump.wrapS = bump.wrapT = THREE.RepeatWrapping;

  const roughness = new THREE.CanvasTexture(cRough);
  roughness.wrapS = roughness.wrapT = THREE.RepeatWrapping;

  return {albedo, bump, roughness};
}

function makeChamberGeometry(
  rx: number,
  ry: number,
  rz: number,
  taperBottom: number,
  openFront = false,
): THREE.BufferGeometry {
  const segU = 36;
  const segV = 26;
  const phiLength = openFront ? Math.PI * 1.15 : Math.PI * 2;
  const phiStart = openFront ? Math.PI * 0.92 : 0;
  const geo = new THREE.SphereGeometry(1, segU, segV, phiStart, phiLength, 0, Math.PI);
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    let x = pos.getX(i);
    let y = pos.getY(i);
    let z = pos.getZ(i);
    // Taper inferiorly toward cardiac apex
    const t = Math.max(0, -y);
    const taper = 1 - t * taperBottom;
    // Slight organic asymmetry & surface undulation
    const organic = 1 + 0.04 * Math.sin(x * 4.2 + y * 3.1) + 0.025 * Math.cos(z * 5.0 - y * 2.4);
    x = x * rx * taper * organic + t * 0.14;
    y = y * ry;
    z = z * rz * taper * organic;
    pos.setXYZ(i, x, y, z);
  }
  geo.computeVertexNormals();
  return geo;
}

export interface BloodFlowParticleState {
  mesh: THREE.InstancedMesh;
  curve: THREE.CatmullRomCurve3;
  count: number;
  offsets: number[];
  speeds: number[];
}

export interface HeartRig {
  root: THREE.Group;
  cutawayCoverGroup: THREE.Group;
  atriaGroup: THREE.Group;
  ventriclesGroup: THREE.Group;
  valveMeshes: THREE.Mesh[];
  bloodFlowGroup: THREE.Group;
  flowStreams: BloodFlowParticleState[];
  interactiveMeshes: THREE.Object3D[];
  structureMaterials: Map<string, THREE.MeshPhysicalMaterial[]>;
  updateBeat: (phase: number) => void;
  updateBloodFlow: (dt: number, bpmScale: number) => void;
  setCutaway: (enabled: boolean) => void;
  setBloodFlowVisible: (enabled: boolean) => void;
  highlightStructure: (id: string | null) => void;
  dispose: () => void;
}

function tagStructure(
  obj: THREE.Object3D,
  structureId: string,
  interactiveMeshes: THREE.Object3D[],
  matMap: Map<string, THREE.MeshPhysicalMaterial[]>,
  mat?: THREE.MeshPhysicalMaterial,
) {
  obj.userData.structureId = structureId;
  interactiveMeshes.push(obj);
  if (mat) {
    const arr = matMap.get(structureId) || [];
    arr.push(mat);
    matMap.set(structureId, arr);
  }
}

export function buildHeartRig(texSize = 512, particleDensity = 1.0): HeartRig {
  const root = new THREE.Group();
  const atriaGroup = new THREE.Group();
  const ventriclesGroup = new THREE.Group();
  const cutawayCoverGroup = new THREE.Group();
  const bloodFlowGroup = new THREE.Group();
  const valveMeshes: THREE.Mesh[] = [];
  const interactiveMeshes: THREE.Object3D[] = [];
  const structureMaterials = new Map<string, THREE.MeshPhysicalMaterial[]>();

  const textures = makeMyocardiumTextures(texSize);

  const makeMat = (hex: string, roughness = 0.36, clearcoat = 0.48, extra?: Partial<THREE.MeshPhysicalMaterialParameters>) =>
    new THREE.MeshPhysicalMaterial({
      color: hex,
      map: textures.albedo,
      bumpMap: textures.bump,
      bumpScale: 0.032,
      roughnessMap: textures.roughness,
      roughness,
      metalness: 0.02,
      clearcoat,
      clearcoatRoughness: 0.3,
      sheen: 0.25,
      sheenColor: new THREE.Color('#FFB4B8'),
      ...extra,
    });

  // Slightly cooler bluish tint for venous great vessels, bright crimson for arterial
  const matLV = makeMat('#C44A54', 0.35);
  const matRV = makeMat('#A93B4A', 0.38);
  const matLA = makeMat('#D05B65', 0.36);
  const matRA = makeMat('#9B4154', 0.4);
  const matSeptum = new THREE.MeshPhysicalMaterial({
    color: '#A5323E',
    bumpMap: textures.bump,
    bumpScale: 0.025,
    roughness: 0.55,
    clearcoat: 0.2,
    side: THREE.DoubleSide,
  });
  const matInterior = new THREE.MeshPhysicalMaterial({
    color: '#731C28',
    bumpMap: textures.bump,
    bumpScale: 0.045,
    roughness: 0.42,
    clearcoat: 0.35,
    side: THREE.DoubleSide,
  });
  const matAorta = new THREE.MeshPhysicalMaterial({
    color: '#D9434F',
    roughness: 0.32,
    clearcoat: 0.45,
    clearcoatRoughness: 0.28,
    bumpMap: textures.bump,
    bumpScale: 0.015,
  });
  const matPulmArt = new THREE.MeshPhysicalMaterial({
    color: '#4E6FB8',
    roughness: 0.34,
    clearcoat: 0.42,
    clearcoatRoughness: 0.3,
    bumpMap: textures.bump,
    bumpScale: 0.015,
  });
  const matVenaCava = new THREE.MeshPhysicalMaterial({
    color: '#3F5FA3',
    roughness: 0.36,
    clearcoat: 0.38,
    clearcoatRoughness: 0.34,
    bumpMap: textures.bump,
    bumpScale: 0.014,
  });
  const matPulmVein = new THREE.MeshPhysicalMaterial({
    color: '#C94452',
    roughness: 0.34,
    clearcoat: 0.42,
    clearcoatRoughness: 0.3,
  });
  const matCoronaryRed = new THREE.MeshPhysicalMaterial({
    color: '#E12D39',
    roughness: 0.3,
    clearcoat: 0.55,
  });
  const matCoronaryBlue = new THREE.MeshPhysicalMaterial({
    color: '#2E589E',
    roughness: 0.34,
    clearcoat: 0.5,
  });
  const matValve = new THREE.MeshPhysicalMaterial({
    color: '#F3DFD2',
    roughness: 0.48,
    clearcoat: 0.3,
    side: THREE.DoubleSide,
  });
  const matFat = new THREE.MeshPhysicalMaterial({
    color: '#E2B778',
    roughness: 0.55,
    clearcoat: 0.25,
    transparent: true,
    opacity: 0.72,
  });

  // Posterior muscular core chambers (always visible, hollow interior backing for cutaway)
  const lvBack = new THREE.Mesh(makeChamberGeometry(0.64, 0.92, 0.58, 0.58, true), matInterior);
  lvBack.position.set(0.28, -0.32, -0.02);
  lvBack.rotation.z = 0.28;
  ventriclesGroup.add(lvBack);
  tagStructure(lvBack, 'left_ventricle', interactiveMeshes, structureMaterials, matLV);

  // Outer LV posterior wall so back looks completely solid & sculpted
  const lvOuterBack = new THREE.Mesh(makeChamberGeometry(0.68, 0.96, 0.62, 0.58, true), matLV);
  lvOuterBack.position.set(0.28, -0.32, -0.04);
  lvOuterBack.rotation.z = 0.28;
  ventriclesGroup.add(lvOuterBack);
  tagStructure(lvOuterBack, 'left_ventricle', interactiveMeshes, structureMaterials, matLV);

  // RV posterior inner wall
  const rvBack = new THREE.Mesh(makeChamberGeometry(0.56, 0.8, 0.52, 0.54, true), matInterior);
  rvBack.position.set(-0.28, -0.26, 0.08);
  rvBack.rotation.z = 0.18;
  ventriclesGroup.add(rvBack);
  tagStructure(rvBack, 'right_ventricle', interactiveMeshes, structureMaterials, matRV);

  const rvOuterBack = new THREE.Mesh(makeChamberGeometry(0.6, 0.84, 0.56, 0.54, true), matRV);
  rvOuterBack.position.set(-0.28, -0.26, 0.06);
  rvOuterBack.rotation.z = 0.18;
  ventriclesGroup.add(rvOuterBack);
  tagStructure(rvOuterBack, 'right_ventricle', interactiveMeshes, structureMaterials, matRV);

  // Thick Interventricular Septum dividing LV and RV
  const septumGeo = new THREE.BoxGeometry(0.16, 1.28, 0.72, 4, 10, 4);
  const sPos = septumGeo.attributes.position;
  for (let i = 0; i < sPos.count; i++) {
    const y = sPos.getY(i);
    const x = sPos.getX(i);
    const taper = 1 - Math.max(0, -y) * 0.45;
    sPos.setX(i, x * (y > 0.2 ? 0.85 : 1.15) - y * 0.18);
    sPos.setZ(i, sPos.getZ(i) * taper);
  }
  septumGeo.computeVertexNormals();
  const septumMesh = new THREE.Mesh(septumGeo, matSeptum);
  septumMesh.position.set(0.02, -0.34, 0.02);
  ventriclesGroup.add(septumMesh);
  tagStructure(septumMesh, 'septum', interactiveMeshes, structureMaterials, matSeptum);

  // Anterior Cutaway Shell (hides cleanly in Cutaway Mode to reveal chambers, septum & valves)
  const lvFrontShell = new THREE.Mesh(makeChamberGeometry(0.68, 0.96, 0.62, 0.58, true), matLV);
  lvFrontShell.position.set(0.28, -0.32, 0.01);
  lvFrontShell.rotation.y = Math.PI;
  lvFrontShell.rotation.z = -0.28;
  cutawayCoverGroup.add(lvFrontShell);
  tagStructure(lvFrontShell, 'left_ventricle', interactiveMeshes, structureMaterials, matLV);

  const rvFrontShell = new THREE.Mesh(makeChamberGeometry(0.6, 0.84, 0.56, 0.54, true), matRV);
  rvFrontShell.position.set(-0.28, -0.26, 0.11);
  rvFrontShell.rotation.y = Math.PI;
  rvFrontShell.rotation.z = -0.18;
  cutawayCoverGroup.add(rvFrontShell);
  tagStructure(rvFrontShell, 'right_ventricle', interactiveMeshes, structureMaterials, matRV);

  // Epicardial fat bands hugging the anterior interventricular & AV grooves
  const avFatCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.78, 0.18, 0.34),
    new THREE.Vector3(-0.25, 0.12, 0.56),
    new THREE.Vector3(0.32, 0.06, 0.5),
    new THREE.Vector3(0.76, 0.12, 0.14),
  ]);
  const avFat = new THREE.Mesh(new THREE.TubeGeometry(avFatCurve, 28, 0.055, 8, false), matFat);
  cutawayCoverGroup.add(avFat);

  const ladFatCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0.06, 0.16, 0.58),
    new THREE.Vector3(0.14, -0.15, 0.64),
    new THREE.Vector3(0.26, -0.58, 0.52),
    new THREE.Vector3(0.4, -0.96, 0.25),
  ]);
  const ladFat = new THREE.Mesh(new THREE.TubeGeometry(ladFatCurve, 24, 0.045, 8, false), matFat);
  cutawayCoverGroup.add(ladFat);

  // Coronary Arteries & Cardiac Vein wrapping over the anterior epicardium
  const ladCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0.08, 0.25, 0.54),
    new THREE.Vector3(0.13, -0.05, 0.66),
    new THREE.Vector3(0.22, -0.42, 0.62),
    new THREE.Vector3(0.34, -0.78, 0.44),
    new THREE.Vector3(0.46, -1.04, 0.16),
  ]);
  const ladMesh = new THREE.Mesh(new THREE.TubeGeometry(ladCurve, 32, 0.026, 8, false), matCoronaryRed);
  cutawayCoverGroup.add(ladMesh);
  tagStructure(ladMesh, 'coronary_arteries', interactiveMeshes, structureMaterials, matCoronaryRed);

  // LAD Diagonal branches
  const diag1 = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0.16, -0.16, 0.65),
    new THREE.Vector3(0.4, -0.34, 0.58),
    new THREE.Vector3(0.62, -0.56, 0.42),
  ]);
  const diag1Mesh = new THREE.Mesh(new THREE.TubeGeometry(diag1, 18, 0.016, 6, false), matCoronaryRed);
  cutawayCoverGroup.add(diag1Mesh);
  tagStructure(diag1Mesh, 'coronary_arteries', interactiveMeshes, structureMaterials, matCoronaryRed);

  // Right Coronary Artery (RCA)
  const rcaCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.08, 0.24, 0.52),
    new THREE.Vector3(-0.38, 0.16, 0.54),
    new THREE.Vector3(-0.62, -0.12, 0.46),
    new THREE.Vector3(-0.56, -0.52, 0.36),
    new THREE.Vector3(-0.24, -0.78, 0.24),
  ]);
  const rcaMesh = new THREE.Mesh(new THREE.TubeGeometry(rcaCurve, 28, 0.024, 8, false), matCoronaryRed);
  cutawayCoverGroup.add(rcaMesh);
  tagStructure(rcaMesh, 'coronary_arteries', interactiveMeshes, structureMaterials, matCoronaryRed);

  // Great Cardiac Vein companion
  const gcvCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0.32, -0.9, 0.3),
    new THREE.Vector3(0.17, -0.4, 0.63),
    new THREE.Vector3(0.08, 0.06, 0.65),
    new THREE.Vector3(0.48, 0.16, 0.46),
  ]);
  const gcvMesh = new THREE.Mesh(new THREE.TubeGeometry(gcvCurve, 28, 0.02, 7, false), matCoronaryBlue);
  cutawayCoverGroup.add(gcvMesh);
  tagStructure(gcvMesh, 'coronary_arteries', interactiveMeshes, structureMaterials, matCoronaryBlue);

  // Right Atrium + Auricle (anterior flap in cutaway)
  const raBack = new THREE.Mesh(new THREE.SphereGeometry(0.46, 28, 22), matRA);
  raBack.scale.set(0.95, 1.05, 0.88);
  raBack.position.set(-0.58, 0.34, -0.02);
  atriaGroup.add(raBack);
  tagStructure(raBack, 'right_atrium', interactiveMeshes, structureMaterials, matRA);

  const raAuricle = new THREE.Mesh(new THREE.SphereGeometry(0.24, 18, 14), matRA);
  raAuricle.scale.set(1.25, 0.82, 0.72);
  raAuricle.position.set(-0.42, 0.44, 0.36);
  cutawayCoverGroup.add(raAuricle);
  tagStructure(raAuricle, 'right_atrium', interactiveMeshes, structureMaterials, matRA);

  // Left Atrium + Auricle
  const laMesh = new THREE.Mesh(new THREE.SphereGeometry(0.44, 28, 22), matLA);
  laMesh.scale.set(1.06, 0.92, 0.88);
  laMesh.position.set(0.46, 0.42, -0.22);
  atriaGroup.add(laMesh);
  tagStructure(laMesh, 'left_atrium', interactiveMeshes, structureMaterials, matLA);

  const laAuricle = new THREE.Mesh(new THREE.SphereGeometry(0.22, 18, 14), matLA);
  laAuricle.scale.set(1.2, 0.78, 0.7);
  laAuricle.position.set(0.56, 0.42, 0.24);
  atriaGroup.add(laAuricle);
  tagStructure(laAuricle, 'left_atrium', interactiveMeshes, structureMaterials, matLA);

  // Four Heart Valves (Tricuspid, Pulmonary, Mitral, Aortic)
  const valveSpecs: [string, THREE.Vector3, THREE.Euler, number][] = [
    ['tricuspid', new THREE.Vector3(-0.34, 0.14, 0.12), new THREE.Euler(Math.PI / 2, 0, -0.15), 0.19],
    ['pulmonary', new THREE.Vector3(-0.18, 0.38, 0.28), new THREE.Euler(Math.PI / 2 - 0.3, 0.1, 0), 0.15],
    ['mitral', new THREE.Vector3(0.32, 0.16, 0.0), new THREE.Euler(Math.PI / 2, 0, 0.18), 0.19],
    ['aortic', new THREE.Vector3(0.08, 0.34, 0.06), new THREE.Euler(Math.PI / 2 - 0.15, -0.1, 0), 0.15],
  ];
  valveSpecs.forEach(([vName, pos, rot, radius]) => {
    const ring = new THREE.Mesh(new THREE.TorusGeometry(radius, 0.032, 12, 24), matValve);
    ring.position.copy(pos);
    ring.rotation.copy(rot);
    ring.name = `valve_${vName}`;
    root.add(ring);
    tagStructure(ring, 'valves', interactiveMeshes, structureMaterials, matValve);

    // Inner valve leaflet flap (pulses during beat)
    const flap = new THREE.Mesh(new THREE.CircleGeometry(radius * 0.88, 16), matValve);
    flap.position.copy(pos);
    flap.rotation.copy(rot);
    root.add(flap);
    valveMeshes.push(flap);
    tagStructure(flap, 'valves', interactiveMeshes, structureMaterials, matValve);
  });

  // GREAT VESSELS
  // 1. Aortic Arch + Descending Aorta
  const aortaCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0.06, 0.28, 0.05),
    new THREE.Vector3(0.14, 0.88, 0.14),
    new THREE.Vector3(0.08, 1.24, 0.02),
    new THREE.Vector3(-0.08, 1.18, -0.32),
    new THREE.Vector3(-0.1, 0.45, -0.52),
    new THREE.Vector3(-0.04, -0.78, -0.54),
  ]);
  const aortaMesh = new THREE.Mesh(new THREE.TubeGeometry(aortaCurve, 44, 0.17, 18, false), matAorta);
  root.add(aortaMesh);
  tagStructure(aortaMesh, 'aorta', interactiveMeshes, structureMaterials, matAorta);

  // 3 Superior Aortic Branches
  const branches: THREE.CatmullRomCurve3[] = [
    new THREE.CatmullRomCurve3([
      new THREE.Vector3(-0.06, 1.18, 0.06),
      new THREE.Vector3(-0.16, 1.62, 0.04),
    ]), // Brachiocephalic
    new THREE.CatmullRomCurve3([
      new THREE.Vector3(0.04, 1.24, -0.02),
      new THREE.Vector3(0.05, 1.68, -0.05),
    ]), // Left Common Carotid
    new THREE.CatmullRomCurve3([
      new THREE.Vector3(0.14, 1.18, -0.14),
      new THREE.Vector3(0.24, 1.62, -0.18),
    ]), // Left Subclavian
  ];
  branches.forEach((curve, idx) => {
    const r = idx === 0 ? 0.075 : 0.06;
    const bm = new THREE.Mesh(new THREE.TubeGeometry(curve, 14, r, 12, false), matAorta);
    root.add(bm);
    tagStructure(bm, 'aorta', interactiveMeshes, structureMaterials, matAorta);
  });

  // 2. Pulmonary Trunk bifurcating into Left & Right Pulmonary Arteries
  const pulmTrunkCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.22, 0.18, 0.28),
    new THREE.Vector3(-0.12, 0.68, 0.36),
    new THREE.Vector3(0.06, 0.88, 0.22),
  ]);
  const pulmTrunk = new THREE.Mesh(new THREE.TubeGeometry(pulmTrunkCurve, 26, 0.15, 16, false), matPulmArt);
  root.add(pulmTrunk);
  tagStructure(pulmTrunk, 'pulmonary_artery', interactiveMeshes, structureMaterials, matPulmArt);

  const lpaCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0.05, 0.86, 0.2),
    new THREE.Vector3(0.42, 0.86, 0.05),
    new THREE.Vector3(0.84, 0.82, -0.14),
  ]);
  const lpaMesh = new THREE.Mesh(new THREE.TubeGeometry(lpaCurve, 18, 0.11, 14, false), matPulmArt);
  root.add(lpaMesh);
  tagStructure(lpaMesh, 'pulmonary_artery', interactiveMeshes, structureMaterials, matPulmArt);

  const rpaCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0.02, 0.84, 0.18),
    new THREE.Vector3(-0.38, 0.82, -0.05),
    new THREE.Vector3(-0.88, 0.8, -0.18),
  ]);
  const rpaMesh = new THREE.Mesh(new THREE.TubeGeometry(rpaCurve, 18, 0.11, 14, false), matPulmArt);
  root.add(rpaMesh);
  tagStructure(rpaMesh, 'pulmonary_artery', interactiveMeshes, structureMaterials, matPulmArt);

  // 3. Superior & Inferior Vena Cava
  const svcCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.62, 0.54, -0.08),
    new THREE.Vector3(-0.66, 1.08, -0.08),
    new THREE.Vector3(-0.68, 1.56, -0.06),
  ]);
  const svcMesh = new THREE.Mesh(new THREE.TubeGeometry(svcCurve, 18, 0.145, 16, false), matVenaCava);
  root.add(svcMesh);
  tagStructure(svcMesh, 'vena_cava', interactiveMeshes, structureMaterials, matVenaCava);

  const ivcCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.56, 0.1, -0.18),
    new THREE.Vector3(-0.56, -0.68, -0.22),
    new THREE.Vector3(-0.54, -1.16, -0.24),
  ]);
  const ivcMesh = new THREE.Mesh(new THREE.TubeGeometry(ivcCurve, 16, 0.145, 16, false), matVenaCava);
  root.add(ivcMesh);
  tagStructure(ivcMesh, 'vena_cava', interactiveMeshes, structureMaterials, matVenaCava);

  // 4. Four Pulmonary Veins entering Left Atrium
  const pvCurves: THREE.CatmullRomCurve3[] = [
    new THREE.CatmullRomCurve3([new THREE.Vector3(0.58, 0.54, -0.2), new THREE.Vector3(1.06, 0.62, -0.28)]),
    new THREE.CatmullRomCurve3([new THREE.Vector3(0.58, 0.36, -0.24), new THREE.Vector3(1.04, 0.32, -0.34)]),
    new THREE.CatmullRomCurve3([new THREE.Vector3(0.18, 0.52, -0.34), new THREE.Vector3(-0.34, 0.58, -0.42)]),
    new THREE.CatmullRomCurve3([new THREE.Vector3(0.18, 0.36, -0.36), new THREE.Vector3(-0.32, 0.34, -0.46)]),
  ];
  pvCurves.forEach((curve) => {
    const pv = new THREE.Mesh(new THREE.TubeGeometry(curve, 12, 0.068, 10, false), matPulmVein);
    root.add(pv);
    tagStructure(pv, 'pulmonary_veins', interactiveMeshes, structureMaterials, matPulmVein);
  });

  // Animated Blood-Flow Particle Streams (Deoxygenated Blue & Oxygenated Crimson)
  const flowStreams: BloodFlowParticleState[] = [];
  const countPerStream = Math.max(8, Math.round(20 * particleDensity));
  const dropletGeo = new THREE.SphereGeometry(0.052, 10, 8);
  const venousFlowMat = new THREE.MeshBasicMaterial({color: '#60A5FA'});
  const arterialFlowMat = new THREE.MeshBasicMaterial({color: '#FF6B7A'});

  const makeStream = (pts: THREE.Vector3[], mat: THREE.MeshBasicMaterial, count: number) => {
    const curve = new THREE.CatmullRomCurve3(pts);
    const mesh = new THREE.InstancedMesh(dropletGeo, mat, count);
    const offsets: number[] = [];
    const speeds: number[] = [];
    for (let i = 0; i < count; i++) {
      offsets.push(i / count);
      speeds.push(0.28 + (i % 3) * 0.02);
    }
    bloodFlowGroup.add(mesh);
    flowStreams.push({mesh, curve, count, offsets, speeds});
  };

  // Deoxygenated circuit: SVC -> RA -> RV -> Pulmonary Trunk -> L/R Pulmonary Arteries
  makeStream(
    [
      new THREE.Vector3(-0.66, 1.48, -0.06),
      new THREE.Vector3(-0.56, 0.48, 0.08),
      new THREE.Vector3(-0.34, 0.14, 0.18),
      new THREE.Vector3(-0.3, -0.46, 0.28),
      new THREE.Vector3(-0.18, 0.36, 0.3),
      new THREE.Vector3(-0.08, 0.84, 0.24),
      new THREE.Vector3(0.78, 0.82, -0.12),
    ],
    venousFlowMat,
    countPerStream,
  );
  // Second venous branch to right lung
  makeStream(
    [
      new THREE.Vector3(-0.54, -1.08, -0.22),
      new THREE.Vector3(-0.5, 0.22, 0.02),
      new THREE.Vector3(-0.28, -0.35, 0.26),
      new THREE.Vector3(-0.1, 0.72, 0.34),
      new THREE.Vector3(-0.82, 0.8, -0.16),
    ],
    venousFlowMat,
    Math.max(6, Math.round(countPerStream * 0.75)),
  );
  // Oxygenated circuit: Pulmonary Veins -> LA -> LV -> Aortic Arch
  makeStream(
    [
      new THREE.Vector3(1.0, 0.56, -0.26),
      new THREE.Vector3(0.46, 0.42, -0.1),
      new THREE.Vector3(0.32, 0.14, 0.06),
      new THREE.Vector3(0.3, -0.58, 0.16),
      new THREE.Vector3(0.1, 0.28, 0.1),
      new THREE.Vector3(0.12, 1.18, 0.08),
      new THREE.Vector3(-0.08, 1.05, -0.36),
      new THREE.Vector3(-0.04, -0.72, -0.52),
    ],
    arterialFlowMat,
    countPerStream,
  );

  root.add(atriaGroup, ventriclesGroup, cutawayCoverGroup, bloodFlowGroup);

  // Anatomical slight tilt (apex inferior-anterior-left from viewer's right)
  root.rotation.set(0.08, -0.18, -0.06);

  const tmpPos = new THREE.Vector3();
  const tmpMat = new THREE.Matrix4();
  const tmpScale = new THREE.Vector3(1, 1, 1);
  const tmpQuat = new THREE.Quaternion();

  const updateBloodFlow = (dt: number, bpmScale: number) => {
    flowStreams.forEach((stream) => {
      for (let i = 0; i < stream.count; i++) {
        stream.offsets[i] = (stream.offsets[i] + dt * stream.speeds[i] * bpmScale) % 1;
        stream.curve.getPointAt(stream.offsets[i], tmpPos);
        const s = 0.78 + 0.35 * Math.sin(stream.offsets[i] * Math.PI);
        tmpScale.set(s, s, s);
        tmpMat.compose(tmpPos, tmpQuat, tmpScale);
        stream.mesh.setMatrixAt(i, tmpMat);
      }
      stream.mesh.instanceMatrix.needsUpdate = true;
    });
  };

  // Initialize particle matrices immediately
  updateBloodFlow(0, 1);

  // Physiologically shaped lub-dub cardiac cycle
  const updateBeat = (phase: number) => {
    const p = phase % 1;
    // Atrial systole (small pulse before ventricular contraction)
    const atrialPulse = Math.exp(-Math.pow((p - 0.08) / 0.055, 2));
    // Ventricular systole ("lub" peak)
    const ventPulse =
      Math.exp(-Math.pow((p - 0.28) / 0.075, 2)) + 0.32 * Math.exp(-Math.pow((p - 0.44) / 0.065, 2));

    const aS = 1 + atrialPulse * 0.032 - ventPulse * 0.014;
    const vS = 1 + ventPulse * 0.048 - atrialPulse * 0.008;

    atriaGroup.scale.set(aS, 1 - atrialPulse * 0.018, aS);
    ventriclesGroup.scale.set(vS, 1 + ventPulse * 0.028, vS);
    cutawayCoverGroup.scale.copy(ventriclesGroup.scale);

    // Subtle valve leaflet flicker
    valveMeshes.forEach((flap, i) => {
      const open = i === 0 || i === 2 ? atrialPulse : ventPulse;
      flap.scale.set(1 - open * 0.45, 1 - open * 0.45, 1);
    });
  };

  const setCutaway = (enabled: boolean) => {
    cutawayCoverGroup.visible = !enabled;
  };

  const setBloodFlowVisible = (enabled: boolean) => {
    bloodFlowGroup.visible = enabled;
  };

  const highlightStructure = (id: string | null) => {
    structureMaterials.forEach((mats, key) => {
      const active = id !== null && key === id;
      mats.forEach((m) => {
        m.emissive.set(active ? '#FFFFFF' : '#000000');
        m.emissiveIntensity = active ? 0.16 : 0;
      });
    });
  };

  const dispose = () => {
    textures.albedo.dispose();
    textures.bump.dispose();
    textures.roughness.dispose();
    root.traverse((obj) => {
      const mesh = obj as THREE.Mesh;
      if (mesh.geometry) mesh.geometry.dispose();
      const mat = mesh.material;
      if (Array.isArray(mat)) mat.forEach((m) => m.dispose());
      else if (mat) mat.dispose();
    });
  };

  return {
    root,
    cutawayCoverGroup,
    atriaGroup,
    ventriclesGroup,
    valveMeshes,
    bloodFlowGroup,
    flowStreams,
    interactiveMeshes,
    structureMaterials,
    updateBeat,
    updateBloodFlow,
    setCutaway,
    setBloodFlowVisible,
    highlightStructure,
    dispose,
  };
}
