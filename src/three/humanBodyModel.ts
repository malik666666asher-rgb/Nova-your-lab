import * as THREE from 'three';

export type AnatomyLayerId =
  | 'skin'
  | 'muscular'
  | 'skeletal'
  | 'nervous'
  | 'circulatory'
  | 'respiratory'
  | 'digestive';

export interface AnatomyLayerDef {
  id: AnatomyLayerId;
  label: string;
  color: string;
  summary: string;
}

export const ANATOMY_LAYERS: AnatomyLayerDef[] = [
  {id: 'skin', label: 'External Skin', color: '#E2B49A', summary: 'Translucent contoured integumentary envelope'},
  {id: 'muscular', label: 'Muscular', color: '#C94E5A', summary: 'Striated pectorals, core, deltoids, arms & legs'},
  {id: 'skeletal', label: 'Skeletal', color: '#E8E4D8', summary: 'Skull, curved spine, ribcage, pelvis & long bones'},
  {id: 'nervous', label: 'Nervous', color: '#38BDF8', summary: 'Lobed brain, cerebellum, spinal cord & nerve plexus'},
  {id: 'circulatory', label: 'Circulatory', color: '#EF4444', summary: 'Heart, aortic arch, vena cava, arteries & veins'},
  {id: 'respiratory', label: 'Respiratory', color: '#2DD4BF', summary: 'Trachea, bronchi, multi-lobe lungs & diaphragm'},
  {id: 'digestive', label: 'Digestive', color: '#F59E0B', summary: 'Esophagus, liver, stomach, pancreas & intestines'},
];

function createStriatedMuscleTexture(): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = '#9D333E';
  ctx.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 240; i++) {
    const x = (i * 19.7) % 256;
    ctx.strokeStyle = i % 3 === 0 ? 'rgba(220, 120, 125, 0.25)' : 'rgba(95, 22, 30, 0.35)';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.bezierCurveTo(x + 8, 85, x - 8, 170, x, 256);
    ctx.stroke();
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  return tex;
}

function createBoneTexture(): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 128;
  c.height = 128;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = '#E6E0D0';
  ctx.fillRect(0, 0, 128, 128);
  for (let i = 0; i < 160; i++) {
    const x = (i * 37.3) % 128;
    const y = (i * 53.1) % 128;
    ctx.fillStyle = i % 2 === 0 ? 'rgba(210, 198, 176, 0.35)' : 'rgba(255, 252, 244, 0.3)';
    ctx.fillRect(x, y, 6 + (i % 8), 2);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function tagOrgan(obj: THREE.Object3D, organId: string, list: THREE.Object3D[]) {
  obj.userData.organId = organId;
  list.push(obj);
}

export interface HumanBodyRig {
  root: THREE.Group;
  layers: Record<AnatomyLayerId, THREE.Group>;
  interactiveMeshes: THREE.Object3D[];
  setLayerVisibility: (vis: Record<AnatomyLayerId, boolean>) => void;
  setSkinOpacity: (opacity: number) => void;
  dispose: () => void;
}

export function buildHumanBodyRig(): HumanBodyRig {
  const root = new THREE.Group();
  const interactiveMeshes: THREE.Object3D[] = [];

  const muscleTex = createStriatedMuscleTexture();
  const boneTex = createBoneTexture();

  const layers: Record<AnatomyLayerId, THREE.Group> = {
    skin: new THREE.Group(),
    muscular: new THREE.Group(),
    skeletal: new THREE.Group(),
    nervous: new THREE.Group(),
    circulatory: new THREE.Group(),
    respiratory: new THREE.Group(),
    digestive: new THREE.Group(),
  };

  // Materials
  const skinMat = new THREE.MeshPhysicalMaterial({
    color: '#D8A98E',
    transparent: true,
    opacity: 0.24,
    roughness: 0.45,
    clearcoat: 0.15,
    depthWrite: false,
    side: THREE.FrontSide,
  });
  const muscleMat = new THREE.MeshPhysicalMaterial({
    color: '#C24652',
    map: muscleTex,
    bumpMap: muscleTex,
    bumpScale: 0.015,
    roughness: 0.48,
    transparent: true,
    opacity: 0.72,
    depthWrite: false,
  });
  const boneMat = new THREE.MeshStandardMaterial({
    color: '#EAE3D2',
    map: boneTex,
    roughness: 0.56,
    metalness: 0.04,
  });
  const nerveMat = new THREE.MeshStandardMaterial({
    color: '#38BDF8',
    emissive: '#0284C7',
    emissiveIntensity: 0.25,
    roughness: 0.35,
  });
  const brainMat = new THREE.MeshPhysicalMaterial({
    color: '#E5A3B2',
    bumpMap: muscleTex,
    bumpScale: 0.02,
    roughness: 0.42,
    clearcoat: 0.3,
  });
  const arteryMat = new THREE.MeshPhysicalMaterial({
    color: '#DC2626',
    roughness: 0.32,
    clearcoat: 0.45,
  });
  const veinMat = new THREE.MeshPhysicalMaterial({
    color: '#2563EB',
    roughness: 0.34,
    clearcoat: 0.4,
  });
  const lungMat = new THREE.MeshPhysicalMaterial({
    color: '#D87C88',
    roughness: 0.52,
    clearcoat: 0.22,
    transparent: true,
    opacity: 0.9,
  });
  const tracheaMat = new THREE.MeshStandardMaterial({
    color: '#BBD6E2',
    roughness: 0.48,
  });
  const liverMat = new THREE.MeshPhysicalMaterial({
    color: '#8C352E',
    roughness: 0.34,
    clearcoat: 0.42,
  });
  const stomachMat = new THREE.MeshPhysicalMaterial({
    color: '#D97B59',
    roughness: 0.42,
    clearcoat: 0.35,
  });
  const intestineMat = new THREE.MeshPhysicalMaterial({
    color: '#D99B7A',
    roughness: 0.46,
    clearcoat: 0.3,
  });
  const kidneyMat = new THREE.MeshPhysicalMaterial({
    color: '#7E2F42',
    roughness: 0.38,
    clearcoat: 0.35,
  });

  // ------------------------------------------------------------------
  // 1. EXTERNAL SKIN (smooth sculpted Lathe torso + organic head/limbs)
  // ------------------------------------------------------------------
  const torsoProfile = [
    new THREE.Vector2(0.0, -0.06),
    new THREE.Vector2(0.24, 0.02), // hips
    new THREE.Vector2(0.25, 0.14),
    new THREE.Vector2(0.2, 0.34), // waist
    new THREE.Vector2(0.23, 0.56),
    new THREE.Vector2(0.29, 0.88), // chest
    new THREE.Vector2(0.32, 1.06), // shoulders
    new THREE.Vector2(0.11, 1.18), // neck base
    new THREE.Vector2(0.095, 1.32), // upper neck
  ];
  const torsoSkin = new THREE.Mesh(new THREE.LatheGeometry(torsoProfile, 32), skinMat);
  torsoSkin.scale.set(1.22, 1.0, 0.72);
  layers.skin.add(torsoSkin);
  tagOrgan(torsoSkin, 'skin', interactiveMeshes);

  const headSkin = new THREE.Mesh(new THREE.SphereGeometry(0.19, 28, 24), skinMat);
  headSkin.scale.set(0.88, 1.12, 0.96);
  headSkin.position.set(0, 1.54, 0.02);
  layers.skin.add(headSkin);

  const buildLimb = (
    points: [number, number, number][],
    radii: number[],
    mat: THREE.Material,
    target: THREE.Group,
    organId?: string,
  ) => {
    const curve = new THREE.CatmullRomCurve3(points.map((p) => new THREE.Vector3(...p)));
    const geo = new THREE.TubeGeometry(curve, 24, radii[0], 14, false);
    const pos = geo.attributes.position;
    const radialSegs = 15;
    for (let i = 0; i <= 24; i++) {
      const t = i / 24;
      const rScale =
        t < 0.5
          ? 1 + (radii[1] / radii[0] - 1) * (t * 2)
          : radii[1] / radii[0] + (radii[2] / radii[0] - radii[1] / radii[0]) * ((t - 0.5) * 2);
      const center = curve.getPointAt(t);
      for (let j = 0; j < radialSegs; j++) {
        const idx = i * radialSegs + j;
        if (idx >= pos.count) break;
        const vx = pos.getX(idx) - center.x;
        const vy = pos.getY(idx) - center.y;
        const vz = pos.getZ(idx) - center.z;
        pos.setXYZ(idx, center.x + vx * rScale, center.y + vy * rScale, center.z + vz * rScale);
      }
    }
    geo.computeVertexNormals();
    const m = new THREE.Mesh(geo, mat);
    target.add(m);
    if (organId) tagOrgan(m, organId, interactiveMeshes);
  };

  // Arms
  buildLimb(
    [
      [-0.36, 1.08, 0],
      [-0.46, 0.72, 0.03],
      [-0.52, 0.34, 0.06],
      [-0.55, 0.06, 0.08],
    ],
    [0.095, 0.072, 0.048],
    skinMat,
    layers.skin,
  );
  buildLimb(
    [
      [0.36, 1.08, 0],
      [0.46, 0.72, 0.03],
      [0.52, 0.34, 0.06],
      [0.55, 0.06, 0.08],
    ],
    [0.095, 0.072, 0.048],
    skinMat,
    layers.skin,
  );
  // Legs
  buildLimb(
    [
      [-0.16, 0.04, 0],
      [-0.17, -0.45, 0.02],
      [-0.16, -0.92, 0],
      [-0.15, -1.28, 0.02],
    ],
    [0.14, 0.105, 0.068],
    skinMat,
    layers.skin,
  );
  buildLimb(
    [
      [0.16, 0.04, 0],
      [0.17, -0.45, 0.02],
      [0.16, -0.92, 0],
      [0.15, -1.28, 0.02],
    ],
    [0.14, 0.105, 0.068],
    skinMat,
    layers.skin,
  );

  // ------------------------------------------------------------------
  // 2. MUSCULAR SYSTEM (pectorals, abs, deltoids, biceps, quads, calves)
  // ------------------------------------------------------------------
  [-1, 1].forEach((side) => {
    // Pectoral
    const pec = new THREE.Mesh(new THREE.SphereGeometry(0.14, 20, 16), muscleMat);
    pec.scale.set(1.25, 0.85, 0.45);
    pec.position.set(side * 0.145, 0.94, 0.145);
    layers.muscular.add(pec);
    tagOrgan(pec, 'quadriceps', interactiveMeshes);

    // Deltoid
    const delt = new THREE.Mesh(new THREE.SphereGeometry(0.11, 18, 14), muscleMat);
    delt.scale.set(0.95, 1.15, 0.95);
    delt.position.set(side * 0.35, 1.04, 0.01);
    layers.muscular.add(delt);

    // Bicep
    buildLimb(
      [
        [side * 0.37, 0.96, 0.02],
        [side * 0.43, 0.72, 0.04],
        [side * 0.48, 0.45, 0.05],
      ],
      [0.062, 0.068, 0.042],
      muscleMat,
      layers.muscular,
      'quadriceps',
    );

    // Quadriceps
    buildLimb(
      [
        [side * 0.16, 0.0, 0.04],
        [side * 0.17, -0.3, 0.05],
        [side * 0.16, -0.58, 0.03],
      ],
      [0.095, 0.105, 0.065],
      muscleMat,
      layers.muscular,
      'quadriceps',
    );

    // Gastrocnemius (calf)
    buildLimb(
      [
        [side * 0.16, -0.68, -0.02],
        [side * 0.16, -0.92, -0.03],
        [side * 0.15, -1.18, 0],
      ],
      [0.058, 0.072, 0.038],
      muscleMat,
      layers.muscular,
      'quadriceps',
    );

    // Rectus abdominis segments
    for (let r = 0; r < 3; r++) {
      const ab = new THREE.Mesh(new THREE.SphereGeometry(0.062, 12, 10), muscleMat);
      ab.scale.set(1.15, 0.9, 0.45);
      ab.position.set(side * 0.072, 0.68 - r * 0.16, 0.16);
      layers.muscular.add(ab);
    }
  });

  // ------------------------------------------------------------------
  // 3. SKELETAL SYSTEM (skull, spine, curved ribcage, pelvis, limbs)
  // ------------------------------------------------------------------
  const cranium = new THREE.Mesh(new THREE.SphereGeometry(0.165, 24, 20), boneMat);
  cranium.scale.set(0.88, 1.0, 1.02);
  cranium.position.set(0, 1.56, 0.0);
  layers.skeletal.add(cranium);
  tagOrgan(cranium, 'ribcage', interactiveMeshes);

  const jaw = new THREE.Mesh(new THREE.SphereGeometry(0.1, 18, 14), boneMat);
  jaw.scale.set(0.95, 0.85, 0.8);
  jaw.position.set(0, 1.4, 0.06);
  layers.skeletal.add(jaw);

  // Vertebral column with physiological S-curve
  const spineCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, 1.38, -0.04),
    new THREE.Vector3(0, 1.12, -0.08),
    new THREE.Vector3(0, 0.82, -0.14),
    new THREE.Vector3(0, 0.42, -0.07),
    new THREE.Vector3(0, 0.08, -0.1),
  ]);
  for (let i = 0; i < 20; i++) {
    const pt = spineCurve.getPointAt(i / 19);
    const vert = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.038, 0.045, 10), boneMat);
    vert.position.copy(pt);
    layers.skeletal.add(vert);
    tagOrgan(vert, 'ribcage', interactiveMeshes);
  }

  // Sternum
  const sternum = new THREE.Mesh(new THREE.BoxGeometry(0.065, 0.34, 0.025), boneMat);
  sternum.position.set(0, 0.9, 0.145);
  layers.skeletal.add(sternum);

  // Curved Rib Pairs (10 pairs)
  for (let r = 0; r < 10; r++) {
    const y = 1.07 - r * 0.056;
    const width = 0.21 + Math.sin((r / 9) * Math.PI) * 0.095;
    const depth = 0.14 + Math.sin((r / 9) * Math.PI) * 0.055;
    [-1, 1].forEach((side) => {
      const ribPts = [
        new THREE.Vector3(0, y + 0.02, -0.11),
        new THREE.Vector3(side * width * 0.72, y + 0.01, -0.06),
        new THREE.Vector3(side * width, y - 0.015, 0.04),
        new THREE.Vector3(r < 7 ? side * 0.04 : side * width * 0.55, y - 0.035, depth),
      ];
      const rib = new THREE.Mesh(
        new THREE.TubeGeometry(new THREE.CatmullRomCurve3(ribPts), 16, 0.012, 6, false),
        boneMat,
      );
      layers.skeletal.add(rib);
      tagOrgan(rib, 'ribcage', interactiveMeshes);
    });
  }

  // Clavicles & Pelvis
  [-1, 1].forEach((side) => {
    const clav = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, 1.11, 0.12),
      new THREE.Vector3(side * 0.18, 1.14, 0.08),
      new THREE.Vector3(side * 0.34, 1.1, 0.0),
    ]);
    layers.skeletal.add(new THREE.Mesh(new THREE.TubeGeometry(clav, 12, 0.015, 7, false), boneMat));

    // Iliac crest pelvis ring
    const pelvis = new THREE.Mesh(new THREE.TorusGeometry(0.14, 0.036, 10, 20, Math.PI * 1.15), boneMat);
    pelvis.position.set(side * 0.09, 0.08, -0.01);
    pelvis.rotation.set(Math.PI / 2 - 0.25, side * 0.25, side * -0.5);
    layers.skeletal.add(pelvis);

    // Humerus & radius/ulna
    buildLimb(
      [
        [side * 0.35, 1.07, 0],
        [side * 0.44, 0.72, 0.02],
        [side * 0.51, 0.34, 0.05],
      ],
      [0.028, 0.022, 0.018],
      boneMat,
      layers.skeletal,
    );
    // Femur & tibia
    buildLimb(
      [
        [side * 0.16, 0.05, 0],
        [side * 0.16, -0.58, 0.01],
        [side * 0.15, -1.24, 0.01],
      ],
      [0.038, 0.032, 0.026],
      boneMat,
      layers.skeletal,
    );
  });

  // ------------------------------------------------------------------
  // 4. NERVOUS SYSTEM (lobed brain, cerebellum, spinal cord & plexus)
  // ------------------------------------------------------------------
  [-1, 1].forEach((side) => {
    const hemi = new THREE.Mesh(new THREE.SphereGeometry(0.1, 22, 18), brainMat);
    hemi.scale.set(0.76, 0.92, 1.24);
    hemi.position.set(side * 0.058, 1.59, 0.01);
    layers.nervous.add(hemi);
    tagOrgan(hemi, 'brain', interactiveMeshes);
  });
  const cerebellum = new THREE.Mesh(new THREE.SphereGeometry(0.068, 16, 12), brainMat);
  cerebellum.scale.set(1.3, 0.68, 0.85);
  cerebellum.position.set(0, 1.49, -0.075);
  layers.nervous.add(cerebellum);
  tagOrgan(cerebellum, 'brain', interactiveMeshes);

  const cord = new THREE.Mesh(new THREE.TubeGeometry(spineCurve, 28, 0.018, 8, false), nerveMat);
  layers.nervous.add(cord);
  tagOrgan(cord, 'spinal-cord', interactiveMeshes);

  // Peripheral nerve branches into arms & legs
  [-1, 1].forEach((side) => {
    const brachial = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, 1.18, -0.04),
      new THREE.Vector3(side * 0.34, 1.06, 0.0),
      new THREE.Vector3(side * 0.45, 0.68, 0.03),
      new THREE.Vector3(side * 0.54, 0.14, 0.07),
    ]);
    layers.nervous.add(new THREE.Mesh(new THREE.TubeGeometry(brachial, 22, 0.009, 6, false), nerveMat));

    const sciatic = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, 0.2, -0.08),
      new THREE.Vector3(side * 0.16, 0.0, -0.03),
      new THREE.Vector3(side * 0.17, -0.58, 0.0),
      new THREE.Vector3(side * 0.16, -1.2, 0.01),
    ]);
    layers.nervous.add(new THREE.Mesh(new THREE.TubeGeometry(sciatic, 22, 0.01, 6, false), nerveMat));
  });

  // ------------------------------------------------------------------
  // 5. CIRCULATORY SYSTEM (anatomical mini heart + arterial/venous trees)
  // ------------------------------------------------------------------
  const heartBody = new THREE.Mesh(
    new THREE.SphereGeometry(0.115, 24, 18),
    new THREE.MeshPhysicalMaterial({color: '#C82D3C', roughness: 0.32, clearcoat: 0.5}),
  );
  heartBody.scale.set(0.92, 1.22, 0.85);
  heartBody.position.set(0.055, 0.9, 0.065);
  heartBody.rotation.z = -0.32;
  layers.circulatory.add(heartBody);
  tagOrgan(heartBody, 'heart', interactiveMeshes);

  const aortaMain = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0.05, 0.98, 0.05),
    new THREE.Vector3(0.03, 1.12, 0.02),
    new THREE.Vector3(-0.02, 1.0, -0.03),
    new THREE.Vector3(-0.02, 0.18, -0.02),
  ]);
  const aortaMesh = new THREE.Mesh(new THREE.TubeGeometry(aortaMain, 24, 0.024, 10, false), arteryMat);
  layers.circulatory.add(aortaMesh);
  tagOrgan(aortaMesh, 'heart', interactiveMeshes);

  const vcMain = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0.0, 1.26, -0.01),
    new THREE.Vector3(-0.04, 0.96, 0.01),
    new THREE.Vector3(-0.05, 0.18, -0.01),
  ]);
  layers.circulatory.add(new THREE.Mesh(new THREE.TubeGeometry(vcMain, 20, 0.022, 10, false), veinMat));

  [-1, 1].forEach((side) => {
    const carotid = new THREE.CatmullRomCurve3([
      new THREE.Vector3(side * 0.02, 1.1, 0.02),
      new THREE.Vector3(side * 0.05, 1.48, 0.02),
    ]);
    layers.circulatory.add(new THREE.Mesh(new THREE.TubeGeometry(carotid, 10, 0.011, 6, false), arteryMat));

    const femArt = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-0.02, 0.18, -0.02),
      new THREE.Vector3(side * 0.14, 0.02, 0.02),
      new THREE.Vector3(side * 0.15, -0.88, 0.01),
    ]);
    layers.circulatory.add(new THREE.Mesh(new THREE.TubeGeometry(femArt, 18, 0.014, 6, false), arteryMat));

    const femVein = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-0.05, 0.18, -0.01),
      new THREE.Vector3(side * 0.17, 0.02, 0.01),
      new THREE.Vector3(side * 0.17, -0.88, 0.0),
    ]);
    layers.circulatory.add(new THREE.Mesh(new THREE.TubeGeometry(femVein, 18, 0.014, 6, false), veinMat));
  });

  // ------------------------------------------------------------------
  // 6. RESPIRATORY SYSTEM (trachea rings, bronchi, sculpted lungs, diaphragm)
  // ------------------------------------------------------------------
  const trachea = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.03, 0.28, 12), tracheaMat);
  trachea.position.set(0, 1.18, 0.04);
  layers.respiratory.add(trachea);
  tagOrgan(trachea, 'lungs', interactiveMeshes);

  const rightLung = new THREE.Mesh(new THREE.SphereGeometry(0.145, 24, 18), lungMat);
  rightLung.scale.set(0.84, 1.48, 0.72);
  rightLung.position.set(-0.155, 0.92, 0.02);
  layers.respiratory.add(rightLung);
  tagOrgan(rightLung, 'lungs', interactiveMeshes);

  const leftLung = new THREE.Mesh(new THREE.SphereGeometry(0.135, 24, 18), lungMat);
  leftLung.scale.set(0.76, 1.42, 0.68);
  leftLung.position.set(0.165, 0.92, 0.01);
  layers.respiratory.add(leftLung);
  tagOrgan(leftLung, 'lungs', interactiveMeshes);

  const diaphragm = new THREE.Mesh(
    new THREE.SphereGeometry(0.27, 20, 12, 0, Math.PI * 2, 0, Math.PI * 0.45),
    muscleMat,
  );
  diaphragm.scale.set(1.0, 0.42, 0.56);
  diaphragm.position.set(0, 0.65, 0.03);
  layers.respiratory.add(diaphragm);

  // ------------------------------------------------------------------
  // 7. DIGESTIVE & URINARY ORGANS (liver, stomach, intestines, kidneys, bladder)
  // ------------------------------------------------------------------
  const liver = new THREE.Mesh(new THREE.SphereGeometry(0.16, 22, 16), liverMat);
  liver.scale.set(1.22, 0.68, 0.72);
  liver.position.set(-0.11, 0.64, 0.075);
  liver.rotation.z = 0.22;
  layers.digestive.add(liver);
  tagOrgan(liver, 'liver', interactiveMeshes);

  const stomachCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0.02, 0.68, 0.06),
    new THREE.Vector3(0.12, 0.6, 0.085),
    new THREE.Vector3(0.14, 0.49, 0.095),
    new THREE.Vector3(0.05, 0.48, 0.08),
  ]);
  const stomach = new THREE.Mesh(new THREE.TubeGeometry(stomachCurve, 22, 0.062, 12, false), stomachMat);
  layers.digestive.add(stomach);
  tagOrgan(stomach, 'stomach', interactiveMeshes);

  // Coiled small intestine
  const coilPts: THREE.Vector3[] = [];
  for (let i = 0; i < 48; i++) {
    const t = i / 47;
    const x = Math.sin(t * Math.PI * 7) * 0.115;
    const y = 0.42 - t * 0.24;
    const z = 0.075 + Math.cos(t * Math.PI * 6) * 0.03;
    coilPts.push(new THREE.Vector3(x, y, z));
  }
  const smallIntestine = new THREE.Mesh(
    new THREE.TubeGeometry(new THREE.CatmullRomCurve3(coilPts), 68, 0.024, 8, false),
    intestineMat,
  );
  layers.digestive.add(smallIntestine);
  tagOrgan(smallIntestine, 'intestines', interactiveMeshes);

  // Large intestine frame
  const colonPts = [
    new THREE.Vector3(-0.15, 0.2, 0.06),
    new THREE.Vector3(-0.16, 0.44, 0.07),
    new THREE.Vector3(0.0, 0.46, 0.1),
    new THREE.Vector3(0.16, 0.44, 0.07),
    new THREE.Vector3(0.15, 0.2, 0.06),
    new THREE.Vector3(0.02, 0.14, 0.05),
  ];
  const colon = new THREE.Mesh(
    new THREE.TubeGeometry(new THREE.CatmullRomCurve3(colonPts), 40, 0.034, 10, false),
    intestineMat,
  );
  layers.digestive.add(colon);
  tagOrgan(colon, 'intestines', interactiveMeshes);

  // Kidneys (posterior)
  [-1, 1].forEach((side) => {
    const kidney = new THREE.Mesh(new THREE.SphereGeometry(0.055, 16, 12), kidneyMat);
    kidney.scale.set(0.75, 1.3, 0.65);
    kidney.position.set(side * 0.11, 0.52, -0.05);
    layers.digestive.add(kidney);
    tagOrgan(kidney, 'kidneys', interactiveMeshes);
  });

  // Urinary bladder
  const bladder = new THREE.Mesh(
    new THREE.SphereGeometry(0.055, 14, 12),
    new THREE.MeshPhysicalMaterial({color: '#A78BFA', roughness: 0.4, clearcoat: 0.3}),
  );
  bladder.position.set(0, 0.14, 0.07);
  layers.digestive.add(bladder);
  tagOrgan(bladder, 'bladder', interactiveMeshes);

  (Object.keys(layers) as AnatomyLayerId[]).forEach((k) => root.add(layers[k]));

  const setLayerVisibility = (vis: Record<AnatomyLayerId, boolean>) => {
    (Object.keys(layers) as AnatomyLayerId[]).forEach((k) => {
      layers[k].visible = vis[k];
    });
  };

  const setSkinOpacity = (opacity: number) => {
    skinMat.opacity = opacity;
    layers.skin.visible = opacity > 0.02;
  };

  const dispose = () => {
    muscleTex.dispose();
    boneTex.dispose();
    root.traverse((obj) => {
      const m = obj as THREE.Mesh;
      if (m.geometry) m.geometry.dispose();
      if (Array.isArray(m.material)) matListDispose(m.material);
      else if (m.material) m.material.dispose();
    });
  };

  return {
    root,
    layers,
    interactiveMeshes,
    setLayerVisibility,
    setSkinOpacity,
    dispose,
  };
}

function matListDispose(mats: THREE.Material[]) {
  mats.forEach((m) => m.dispose());
}
