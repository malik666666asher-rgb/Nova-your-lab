import React, {useEffect, useRef, useState} from 'react';
import * as THREE from 'three';
import {OrbitControls} from 'three/examples/jsm/controls/OrbitControls.js';
import {RoomEnvironment} from 'three/examples/jsm/environments/RoomEnvironment.js';
import {Maximize2, Minimize2, Pause, Play, RotateCcw, Globe} from 'lucide-react';
import {CONSTELLATIONS, SOLAR_SYSTEM, type CelestialBody} from '../data/spaceData';
import {useApp} from '../context/AppContext';
import {getEffectiveGraphics} from '../utils/deviceIntelligence';
import {
  buildDeepSpaceTexture,
  buildPlanetTextures,
  buildSaturnRingTexture,
  createAtmosphereMaterial,
  createEarthShaderMaterial,
  createSunMaterial,
} from '../three/planetaryAssets';

const _targetPos = new THREE.Vector3();
const _camGoal = new THREE.Vector3();
const _planetWorldPos = new THREE.Vector3();

const SolarSystem2D: React.FC<{
  selectedId: string;
  playing: boolean;
  speed: number;
  resetSignal: number;
  onSelect: (body: CelestialBody) => void;
}> = ({selectedId, playing, speed, resetSignal, onSelect}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const angleRef = useRef<number>(0);
  const playingRef = useRef(playing);
  const speedRef = useRef(speed);
  const selectedRef = useRef(selectedId);
  playingRef.current = playing;
  speedRef.current = speed;
  selectedRef.current = selectedId;

  useEffect(() => {
    angleRef.current = 0;
  }, [resetSignal]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let raf = 0;
    let last = performance.now();
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);

    const draw = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      if (playingRef.current && !document.hidden) {
        angleRef.current += dt * 0.45 * speedRef.current;
      }

      const rect = canvas.getBoundingClientRect();
      const w = Math.max(280, rect.width);
      const h = Math.max(280, rect.height);
      if (canvas.width !== Math.round(w * dpr) || canvas.height !== Math.round(h * dpr)) {
        canvas.width = Math.round(w * dpr);
        canvas.height = Math.round(h * dpr);
      }
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.fillStyle = '#050811';
      ctx.fillRect(0, 0, w, h);

      const cx = w / 2;
      const cy = h / 2;
      const scale = Math.min(w, h) / 62;

      ctx.fillStyle = 'rgba(226,232,240,0.45)';
      for (let i = 0; i < 42; i++) {
        ctx.fillRect((i * 197) % w, (i * 113) % h, 1.5, 1.5);
      }

      SOLAR_SYSTEM.filter((b) => b.id !== 'moon').forEach((body, idx) => {
        if (body.orbitRadiusScene > 0) {
          ctx.beginPath();
          ctx.strokeStyle =
            selectedRef.current === body.id ? 'rgba(6,182,212,0.85)' : 'rgba(148,163,184,0.22)';
          ctx.lineWidth = selectedRef.current === body.id ? 1.6 : 1;
          ctx.arc(cx, cy, body.orbitRadiusScene * scale, 0, Math.PI * 2);
          ctx.stroke();
        }
        const a = body.orbitSpeed === 0 ? 0 : angleRef.current * body.orbitSpeed + idx * 0.9;
        const bx = cx + Math.cos(a) * body.orbitRadiusScene * scale;
        const by = cy + Math.sin(a) * body.orbitRadiusScene * scale;
        const br = Math.max(body.id === 'sun' ? 14 : 4.5, body.radiusScene * scale * 1.15);

        if (body.hasRings) {
          ctx.beginPath();
          ctx.strokeStyle = 'rgba(226,232,240,0.55)';
          ctx.lineWidth = 2.5;
          ctx.ellipse(bx, by, br * 1.9, br * 0.65, -0.35, 0, Math.PI * 2);
          ctx.stroke();
        }

        ctx.beginPath();
        ctx.fillStyle = body.color;
        ctx.arc(bx, by, br, 0, Math.PI * 2);
        ctx.fill();

        if (selectedRef.current === body.id) {
          ctx.beginPath();
          ctx.strokeStyle = '#22D3EE';
          ctx.lineWidth = 2;
          ctx.arc(bx, by, br + 4, 0, Math.PI * 2);
          ctx.stroke();
        }

        ctx.fillStyle = '#CBD5E1';
        ctx.font = '11px Plus Jakarta Sans, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(body.name, bx, by + br + 13);

        if (body.id === 'earth') {
          const moon = SOLAR_SYSTEM.find((m) => m.id === 'moon');
          if (moon) {
            const ma = angleRef.current * 4.2;
            ctx.beginPath();
            ctx.fillStyle = moon.color;
            ctx.arc(bx + Math.cos(ma) * (br + 11), by + Math.sin(ma) * (br + 11), 2.5, 0, Math.PI * 2);
            ctx.fill();
          }
        }
      });

      raf = requestAnimationFrame(draw);
    };

    raf = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(raf);
  }, []);

  const handleClick = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    const cx = rect.width / 2;
    const cy = rect.height / 2;
    const scale = Math.min(rect.width, rect.height) / 62;

    let closest: CelestialBody | null = null;
    let bestDist = 26;
    SOLAR_SYSTEM.filter((b) => b.id !== 'moon').forEach((body, idx) => {
      const a = body.orbitSpeed === 0 ? 0 : angleRef.current * body.orbitSpeed + idx * 0.9;
      const bx = cx + Math.cos(a) * body.orbitRadiusScene * scale;
      const by = cy + Math.sin(a) * body.orbitRadiusScene * scale;
      const d = Math.hypot(x - bx, y - by);
      if (d < bestDist) {
        bestDist = d;
        closest = body;
      }
    });
    if (closest) onSelect(closest);
  };

  return (
    <canvas
      ref={canvasRef}
      onClick={handleClick}
      className="w-full h-full cursor-pointer block"
      aria-label="Interactive 2D solar system simulation"
    />
  );
};

interface SolarSystem3DProps {
  selectedId: string;
  focusMode: boolean;
  playing: boolean;
  speed: number;
  resetSignal: number;
  textureWidth: number;
  sphereSegments: number;
  atmosphereEffects: boolean;
  antialias: boolean;
  particleDensity: number;
  pixelRatioCap: number;
  isSoftwareGl: boolean;
  onSelect: (body: CelestialBody) => void;
  onLoadProgress: (pct: number, label: string) => void;
  onContextLost: () => void;
}

const SolarSystem3D: React.FC<SolarSystem3DProps> = ({
  selectedId,
  focusMode,
  playing,
  speed,
  resetSignal,
  textureWidth,
  sphereSegments,
  atmosphereEffects,
  antialias,
  particleDensity,
  pixelRatioCap,
  isSoftwareGl,
  onSelect,
  onLoadProgress,
  onContextLost,
}) => {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const playingRef = useRef(playing);
  const speedRef = useRef(speed);
  const selectedRef = useRef(selectedId);
  const focusRef = useRef(focusMode);
  const onSelectRef = useRef(onSelect);
  const onLostRef = useRef(onContextLost);
  const onProgRef = useRef(onLoadProgress);
  const angleRef = useRef(0.6);
  const userDraggedRef = useRef(false);
  const controlsRef = useRef<OrbitControls | null>(null);
  const cameraRef = useRef<THREE.PerspectiveCamera | null>(null);

  playingRef.current = playing;
  speedRef.current = speed;
  selectedRef.current = selectedId;
  focusRef.current = focusMode;
  onSelectRef.current = onSelect;
  onLostRef.current = onContextLost;
  onProgRef.current = onLoadProgress;

  useEffect(() => {
    userDraggedRef.current = false;
  }, [selectedId, focusMode]);

  useEffect(() => {
    angleRef.current = 0.6;
    userDraggedRef.current = false;
    if (cameraRef.current && controlsRef.current) {
      cameraRef.current.position.set(0, 22, 42);
      controlsRef.current.target.set(0, 0, 0);
      controlsRef.current.update();
    }
  }, [resetSignal]);

  useEffect(() => {
    const mount = mountRef.current;
    if (!mount) return;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: antialias && !isSoftwareGl,
        powerPreference: 'high-performance',
      });
    } catch {
      onLostRef.current();
      return;
    }

    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.12;
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, pixelRatioCap));
    renderer.setSize(mount.clientWidth || 720, mount.clientHeight || 480);
    mount.appendChild(renderer.domElement);

    const handleLost = (e: Event) => {
      e.preventDefault();
      onLostRef.current();
    };
    renderer.domElement.addEventListener('webglcontextlost', handleLost);

    const scene = new THREE.Scene();
    scene.background = new THREE.Color('#04070F');

    const pmrem = new THREE.PMREMGenerator(renderer);
    const envScene = new RoomEnvironment();
    const envRT = pmrem.fromScene(envScene, 0.04);
    scene.environment = envRT.texture;
    envScene.dispose();
    pmrem.dispose();

    const camera = new THREE.PerspectiveCamera(
      44,
      (mount.clientWidth || 720) / (mount.clientHeight || 480),
      0.1,
      600,
    );
    camera.position.set(0, 22, 42);
    cameraRef.current = camera;

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = !isSoftwareGl;
    controls.dampingFactor = 0.055;
    controls.minDistance = 2.2;
    controls.maxDistance = 120;
    controls.addEventListener('start', () => {
      userDraggedRef.current = true;
    });
    controlsRef.current = controls;

    // Deep-space sky dome + colored instanced stars
    const skyTex = buildDeepSpaceTexture(Math.max(512, textureWidth));
    const skyDome = new THREE.Mesh(
      new THREE.SphereGeometry(220, 32, 24),
      new THREE.MeshBasicMaterial({map: skyTex, side: THREE.BackSide, depthWrite: false}),
    );
    scene.add(skyDome);

    const starCount = Math.round(900 * particleDensity);
    const starGeo = new THREE.SphereGeometry(0.11, 6, 6);
    const starMat = new THREE.MeshBasicMaterial({color: '#FFFFFF'});
    const stars = new THREE.InstancedMesh(starGeo, starMat, starCount);
    const dummy = new THREE.Object3D();
    const sColor = new THREE.Color();
    for (let i = 0; i < starCount; i++) {
      const r = 75 + Math.random() * 115;
      const th = Math.random() * Math.PI * 2;
      const ph = Math.acos(2 * Math.random() - 1);
      dummy.position.set(r * Math.sin(ph) * Math.cos(th), r * Math.cos(ph), r * Math.sin(ph) * Math.sin(th));
      const sc = 0.45 + Math.random() * 1.15;
      dummy.scale.set(sc, sc, sc);
      dummy.updateMatrix();
      stars.setMatrixAt(i, dummy.matrix);
      const tint = Math.random();
      if (tint < 0.2) sColor.set('#BAE6FD');
      else if (tint > 0.85) sColor.set('#FEF08A');
      else sColor.set('#F8FAFC');
      stars.setColorAt(i, sColor);
    }
    stars.computeBoundingSphere();
    if (stars.instanceColor) stars.instanceColor.needsUpdate = true;
    scene.add(stars);

    // Central Solar lighting + cool fill so dark sides still read clearly
    const sunPoint = new THREE.PointLight('#FFF5E0', 220, 260, 1.35);
    sunPoint.position.set(0, 0, 0);
    scene.add(sunPoint);
    scene.add(new THREE.HemisphereLight('#93C5FD', '#090F1E', 0.28));

    const maxAniso = Math.max(1, renderer.capabilities.getMaxAnisotropy());
    const meshes: {body: CelestialBody; mesh: THREE.Mesh; idx: number}[] = [];
    const clickableMeshes: THREE.Object3D[] = [];
    const disposables: (THREE.Texture | THREE.Material | THREE.BufferGeometry)[] = [skyTex, starGeo, starMat];

    let sunMat: THREE.ShaderMaterial | null = null;
    let earthShaderMat: THREE.ShaderMaterial | null = null;
    let earthMesh: THREE.Mesh | null = null;
    let moonMesh: THREE.Mesh | null = null;
    let disposed = false;
    let frameId = 0;
    let buildTimerId = 0;

    // Build Sun immediately
    const sunBody = SOLAR_SYSTEM[0];
    sunMat = createSunMaterial();
    const sunGeo = new THREE.SphereGeometry(sunBody.radiusScene, sphereSegments, Math.round(sphereSegments * 0.75));
    const sunMesh = new THREE.Mesh(sunGeo, sunMat);
    sunMesh.userData.body = sunBody;
    scene.add(sunMesh);
    meshes.push({body: sunBody, mesh: sunMesh, idx: 0});
    clickableMeshes.push(sunMesh);
    disposables.push(sunGeo, sunMat);

    if (atmosphereEffects) {
      const coronaGeo = new THREE.SphereGeometry(sunBody.radiusScene * 1.42, 32, 24);
      const coronaMat = createAtmosphereMaterial('#F97316', 0.85, 2.6);
      const corona = new THREE.Mesh(coronaGeo, coronaMat);
      sunMesh.add(corona);
      disposables.push(coronaGeo, coronaMat);
    }

    // Build orbit rings
    SOLAR_SYSTEM.forEach((b) => {
      if (b.id === 'moon' || b.orbitRadiusScene <= 0) return;
      const oGeo = new THREE.RingGeometry(b.orbitRadiusScene - 0.035, b.orbitRadiusScene + 0.035, 96);
      const oMat = new THREE.MeshBasicMaterial({
        color: '#475569',
        side: THREE.DoubleSide,
        transparent: true,
        opacity: 0.34,
      });
      const ring = new THREE.Mesh(oGeo, oMat);
      ring.rotation.x = -Math.PI / 2;
      scene.add(ring);
      disposables.push(oGeo, oMat);
    });

    // Progressive asynchronous planetary texture generation so UI never locks
    const others = SOLAR_SYSTEM.slice(1);
    let buildIdx = 0;

    const buildNextPlanet = () => {
      if (disposed) return;
      if (buildIdx >= others.length) {
        onProgRef.current(100, 'Ready');
        return;
      }
      const body = others[buildIdx];
      const realIdx = buildIdx + 1;
      onProgRef.current(Math.round((buildIdx / others.length) * 100), `Synthesizing ${body.name} surface maps…`);

      const texWidth =
        body.id === 'earth' || body.id === 'jupiter' || body.id === 'saturn'
          ? textureWidth
          : Math.max(256, Math.round(textureWidth * 0.5));
      const texSet = buildPlanetTextures(body.id, texWidth, maxAniso);
      disposables.push(texSet.map, texSet.bumpMap);
      if (texSet.roughnessMap) disposables.push(texSet.roughnessMap);
      if (texSet.nightMap) disposables.push(texSet.nightMap);
      if (texSet.cloudMap) disposables.push(texSet.cloudMap);

      const segs = body.id === 'moon' ? 24 : sphereSegments;
      const geo = new THREE.SphereGeometry(body.radiusScene, segs, Math.round(segs * 0.75));
      let mat: THREE.Material;

      if (body.id === 'earth' && texSet.nightMap && texSet.cloudMap) {
        earthShaderMat = createEarthShaderMaterial(texSet.map, texSet.nightMap, texSet.cloudMap);
        mat = earthShaderMat;
      } else {
        mat = new THREE.MeshStandardMaterial({
          map: texSet.map,
          bumpMap: texSet.bumpMap,
          bumpScale: body.id === 'mercury' || body.id === 'moon' ? 0.045 : body.id === 'mars' ? 0.032 : 0.015,
          roughnessMap: texSet.roughnessMap,
          roughness: body.id === 'jupiter' || body.id === 'saturn' || body.id === 'neptune' ? 0.85 : 0.9,
          metalness: 0.02,
        });
      }

      const mesh = new THREE.Mesh(geo, mat);
      mesh.userData.body = body;
      if (body.id === 'jupiter' || body.id === 'saturn') mesh.scale.set(1, 0.935, 1); // oblate gas giant
      if (body.id === 'uranus') mesh.rotation.z = (98 * Math.PI) / 180;
      if (body.id === 'saturn') mesh.rotation.z = (26.7 * Math.PI) / 180;
      if (body.id === 'earth') mesh.rotation.z = (23.4 * Math.PI) / 180;

      // Atmospheric Fresnel shell for gas & atmosphere worlds
      if (atmosphereEffects && ['earth', 'venus', 'mars', 'jupiter', 'saturn', 'uranus', 'neptune'].includes(body.id)) {
        const glowHex =
          body.id === 'earth'
            ? '#38BDF8'
            : body.id === 'venus'
              ? '#FDE68A'
              : body.id === 'mars'
                ? '#FB923C'
                : body.id === 'uranus'
                  ? '#67E8F9'
                  : body.id === 'neptune'
                    ? '#60A5FA'
                    : '#FCD34D';
        const atmoGeo = new THREE.SphereGeometry(body.radiusScene * 1.075, 32, 24);
        const atmoMat = createAtmosphereMaterial(
          glowHex,
          body.id === 'mars' ? 0.35 : body.id === 'earth' ? 0.58 : 0.28,
          body.id === 'earth' ? 3.5 : 4.2,
        );
        mesh.add(new THREE.Mesh(atmoGeo, atmoMat));
        disposables.push(atmoGeo, atmoMat);
      }

      // High-detail radial rings for Saturn & tilted faint ring for Uranus
      if (body.id === 'saturn' || body.id === 'uranus') {
        const isUr = body.id === 'uranus';
        const inner = body.radiusScene * (isUr ? 1.48 : 1.32);
        const outer = body.radiusScene * (isUr ? 1.85 : 2.38);
        const rGeo = new THREE.RingGeometry(inner, outer, 96, 1);
        // Remap UVs radially so 1D radial ring texture maps cleanly from inner (0) to outer (1)
        const pos = rGeo.attributes.position;
        const uv = rGeo.attributes.uv;
        const v3 = new THREE.Vector3();
        for (let k = 0; k < pos.count; k++) {
          v3.fromBufferAttribute(pos, k);
          const dist = v3.length();
          uv.setXY(k, (dist - inner) / (outer - inner), 0.5);
        }
        const rTex = buildSaturnRingTexture(isUr);
        const rMat = new THREE.MeshStandardMaterial({
          map: rTex,
          side: THREE.DoubleSide,
          transparent: true,
          opacity: isUr ? 0.55 : 0.96,
          roughness: 0.78,
          depthWrite: false,
        });
        const ringMesh = new THREE.Mesh(rGeo, rMat);
        ringMesh.rotation.x = -Math.PI / 2;
        mesh.add(ringMesh);
        disposables.push(rGeo, rMat, rTex);
      }

      scene.add(mesh);
      disposables.push(geo, mat);
      clickableMeshes.push(mesh);

      if (body.id === 'moon') {
        moonMesh = mesh;
      } else {
        if (body.id === 'earth') earthMesh = mesh;
        meshes.push({body, mesh, idx: realIdx});
      }

      buildIdx++;
      buildTimerId = window.setTimeout(buildNextPlanet, 18);
    };

    buildTimerId = window.setTimeout(buildNextPlanet, 16);

    const raycaster = new THREE.Raycaster();
    const pointer = new THREE.Vector2();
    const onPointerDown = (e: PointerEvent) => {
      const rect = renderer.domElement.getBoundingClientRect();
      pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(pointer, camera);
      const hits = raycaster.intersectObjects(clickableMeshes, false);
      if (hits.length > 0 && hits[0].object.userData.body) {
        onSelectRef.current(hits[0].object.userData.body as CelestialBody);
      }
    };
    renderer.domElement.addEventListener('pointerdown', onPointerDown);

    const onResize = () => {
      if (!mount) return;
      const w = mount.clientWidth || 720;
      const h = mount.clientHeight || 480;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener('resize', onResize);

    function afterDraw(cb: () => void) {
      const gl = renderer.getContext() as WebGL2RenderingContext;
      const sync = gl.fenceSync?.(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
      gl.flush();
      let polls = 0;
      const poll = () => {
        if (disposed) {
          if (sync) gl.deleteSync(sync);
          return;
        }
        polls++;
        const st = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
        if (st === gl.UNSIGNALED && polls < 40) frameId = window.setTimeout(poll, 6);
        else {
          if (sync) gl.deleteSync(sync);
          frameId = window.setTimeout(cb, 80);
        }
      };
      frameId = window.setTimeout(poll, 6);
    }

    let lastTime = performance.now();
    let cloudTime = 0;

    const tick = () => {
      if (disposed) return;
      const now = performance.now();
      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;

      if (playingRef.current && !document.hidden) {
        angleRef.current += dt * 0.28 * speedRef.current;
        cloudTime += dt * 0.015 * speedRef.current;
      }

      if (sunMat) sunMat.uniforms.time.value += dt * (playingRef.current ? 1 : 0.1);
      if (earthShaderMat) earthShaderMat.uniforms.cloudOffset.value = cloudTime;

      let focusedMesh: THREE.Mesh | null = null;
      let focusedRadius = 1.0;

      for (const item of meshes) {
        if (item.body.orbitRadiusScene > 0) {
          const a = angleRef.current * item.body.orbitSpeed + item.idx * 0.9;
          item.mesh.position.set(
            Math.cos(a) * item.body.orbitRadiusScene,
            0,
            Math.sin(a) * item.body.orbitRadiusScene,
          );
        }
        item.mesh.rotation.y += dt * (item.body.id === 'sun' ? 0.08 : 0.24) * (playingRef.current ? 1 : 0.1);
        if (item.body.id === selectedRef.current) {
          focusedMesh = item.mesh;
          focusedRadius = item.body.radiusScene;
        }
      }

      if (moonMesh && earthMesh) {
        const ma = angleRef.current * 4.2;
        moonMesh.position.set(
          earthMesh.position.x + Math.cos(ma) * 1.48,
          0.1,
          earthMesh.position.z + Math.sin(ma) * 1.48,
        );
        moonMesh.rotation.y = -ma;
        if (selectedRef.current === 'moon') {
          focusedMesh = moonMesh;
          focusedRadius = 0.25;
        }
      }

      // Smooth damped camera focus tracking when a planet is inspected
      if (focusRef.current && focusedMesh) {
        focusedMesh.getWorldPosition(_planetWorldPos);
        const damp = 1 - Math.exp(-3.8 * dt);
        controls.target.lerp(_planetWorldPos, damp);
        if (!userDraggedRef.current) {
          const dist = Math.max(3.1, focusedRadius * 4.6);
          _targetPos.copy(_planetWorldPos).add(new THREE.Vector3(dist * 0.8, dist * 0.38, dist * 0.85));
          _camGoal.copy(camera.position).lerp(_targetPos, damp);
          camera.position.copy(_camGoal);
        }
      }

      controls.update();
      renderer.render(scene, camera);

      if (isSoftwareGl) afterDraw(tick);
      else frameId = requestAnimationFrame(tick);
    };

    tick();

    return () => {
      disposed = true;
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      clearTimeout(buildTimerId);
      window.removeEventListener('resize', onResize);
      renderer.domElement.removeEventListener('pointerdown', onPointerDown);
      renderer.domElement.removeEventListener('webglcontextlost', handleLost);
      controls.dispose();
      envRT.dispose();
      disposables.forEach((d) => d.dispose());
      renderer.dispose();
      if (renderer.domElement.parentNode === mount) mount.removeChild(renderer.domElement);
    };
  }, [textureWidth, sphereSegments, atmosphereEffects, antialias, particleDensity, pixelRatioCap, isSoftwareGl]);

  return <div ref={mountRef} className="w-full h-full" />;
};

export const SpaceExplorerView: React.FC = () => {
  const {resolvedMode, settings, capabilities, markPlanetExplored} = useApp();
  const [selected, setSelected] = useState<CelestialBody>(SOLAR_SYSTEM[3]); // Earth
  const [focusMode, setFocusMode] = useState(false);
  const [playing, setPlaying] = useState(true);
  const [speed, setSpeed] = useState(1);
  const [resetSignal, setResetSignal] = useState(0);
  const [earthWeightKg, setEarthWeightKg] = useState(60);
  const [force2D, setForce2D] = useState(false);
  const [loadPct, setLoadPct] = useState(100);
  const [loadLabel, setLoadLabel] = useState('Ready');
  const [isFullscreen, setIsFullscreen] = useState(false);
  const stageRef = useRef<HTMLDivElement | null>(null);

  const gfx = getEffectiveGraphics(
    settings.performanceMode,
    resolvedMode,
    settings.customGraphics,
    capabilities.isSoftwareGl,
  );
  const use3D = !force2D && capabilities.hasWebGL && resolvedMode !== 'eco';

  const handleSelect = (body: CelestialBody, shouldFocus = false) => {
    setSelected(body);
    if (shouldFocus) setFocusMode(true);
    markPlanetExplored(body.id, body.name);
  };

  const toggleFullscreen = async () => {
    const el = stageRef.current;
    if (!el) return;
    try {
      if (!document.fullscreenElement) {
        await el.requestFullscreen();
        setIsFullscreen(true);
      } else {
        await document.exitFullscreen();
        setIsFullscreen(false);
      }
    } catch {
      // Ignore if fullscreen blocked in iframe
    }
  };

  useEffect(() => {
    const onFs = () => setIsFullscreen(Boolean(document.fullscreenElement));
    document.addEventListener('fullscreenchange', onFs);
    return () => document.removeEventListener('fullscreenchange', onFs);
  }, []);

  return (
    <div className="space-y-6 pb-10">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white">
            Space Explorer
          </h1>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
            Procedural PBR planetary maps ({gfx.textureWidth}×{gfx.textureWidth / 2}), GLSL Rayleigh atmospheres, day/night Earth shaders & Cassini rings. Distances and radii are artistically scaled for visual inspection.
          </p>
        </div>

        <div className="flex items-center gap-1 p-1 rounded-lg bg-slate-200/70 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 self-start">
          <button
            type="button"
            onClick={() => setForce2D(true)}
            className={`min-h-[36px] px-3 rounded-md text-xs font-medium cursor-pointer ${
              !use3D ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow-sm' : 'text-slate-600 dark:text-slate-400'
            }`}
          >
            2D Orbit
          </button>
          <button
            type="button"
            disabled={!capabilities.hasWebGL}
            onClick={() => setForce2D(false)}
            className={`min-h-[36px] px-3 rounded-md text-xs font-medium ${
              !capabilities.hasWebGL
                ? 'opacity-40 cursor-not-allowed'
                : use3D
                  ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow-sm cursor-pointer'
                  : 'text-slate-600 dark:text-slate-400 cursor-pointer'
            }`}
          >
            3D PBR View
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-5">
        <div
          ref={stageRef}
          className="xl:col-span-2 flex flex-col rounded-2xl border border-slate-200 dark:border-slate-800 overflow-hidden bg-[#04070F]"
        >
          <div className={`relative w-full ${isFullscreen ? 'flex-1 min-h-[75vh]' : 'h-[400px] sm:h-[500px]'}`}>
            {use3D ? (
              <SolarSystem3D
                selectedId={selected.id}
                focusMode={focusMode}
                playing={playing}
                speed={speed}
                resetSignal={resetSignal}
                textureWidth={gfx.textureWidth}
                sphereSegments={gfx.sphereSegments}
                atmosphereEffects={gfx.atmosphereEffects}
                antialias={gfx.antialias}
                particleDensity={gfx.particleDensity}
                pixelRatioCap={gfx.pixelRatioCap}
                isSoftwareGl={capabilities.isSoftwareGl}
                onSelect={(b) => handleSelect(b, true)}
                onLoadProgress={(pct, lbl) => {
                  setLoadPct(pct);
                  setLoadLabel(lbl);
                }}
                onContextLost={() => setForce2D(true)}
              />
            ) : (
              <SolarSystem2D
                selectedId={selected.id}
                playing={playing}
                speed={speed}
                resetSignal={resetSignal}
                onSelect={(b) => handleSelect(b, false)}
              />
            )}

            {use3D && loadPct < 100 && (
              <div className="absolute top-3 left-3 rounded-lg bg-[#070B14]/90 border border-slate-700 px-3 py-1.5 text-xs text-cyan-300 font-mono">
                {loadLabel} ({loadPct}%)
              </div>
            )}
          </div>

          {/* Solid Bottom Dock (no backdrop-filter over WebGL) */}
          <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-3 border-t border-slate-800 bg-[#0A1020] text-slate-200">
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => setPlaying((p) => !p)}
                className="inline-flex items-center gap-1.5 min-h-[38px] px-3.5 rounded-lg bg-cyan-600 hover:bg-cyan-500 text-white text-xs font-semibold cursor-pointer"
              >
                {playing ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
                <span>{playing ? 'Pause' : 'Play'}</span>
              </button>
              {use3D && (
                <button
                  type="button"
                  onClick={() => setFocusMode((f) => !f)}
                  className={`inline-flex items-center gap-1.5 min-h-[38px] px-3 rounded-lg border text-xs font-medium cursor-pointer ${
                    focusMode ? 'border-cyan-500 bg-cyan-500/20 text-cyan-300' : 'border-slate-700 hover:bg-slate-800'
                  }`}
                >
                  <Globe className="w-3.5 h-3.5" />
                  <span>{focusMode ? 'System View' : `Focus ${selected.name}`}</span>
                </button>
              )}
              <button
                type="button"
                onClick={() => {
                  setFocusMode(false);
                  setResetSignal((n) => n + 1);
                }}
                className="inline-flex items-center gap-1.5 min-h-[38px] px-3 rounded-lg border border-slate-700 hover:bg-slate-800 text-xs font-medium cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Reset</span>
              </button>
              <button
                type="button"
                onClick={toggleFullscreen}
                aria-label="Toggle fullscreen"
                className="inline-flex items-center justify-center min-h-[38px] min-w-[38px] rounded-lg border border-slate-700 hover:bg-slate-800 cursor-pointer"
              >
                {isFullscreen ? <Minimize2 className="w-3.5 h-3.5" /> : <Maximize2 className="w-3.5 h-3.5" />}
              </button>
            </div>
            <label className="flex items-center gap-3 text-xs">
              <span className="text-slate-400">Speed</span>
              <input
                type="range"
                min={0.1}
                max={4}
                step={0.1}
                value={speed}
                onChange={(e) => setSpeed(Number(e.target.value))}
                className="nova-slider w-24 sm:w-32"
              />
              <span className="font-mono tabular-nums w-8 text-right">{speed.toFixed(1)}×</span>
            </label>
          </div>
        </div>

        {/* Selected Body Information Panel */}
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0D1526] p-6 space-y-5">
          <div className="flex items-center gap-3">
            <span className="w-10 h-10 rounded-full shrink-0 border border-white/20" style={{backgroundColor: selected.color}} aria-hidden="true" />
            <div>
              <p className="text-xs text-slate-500 dark:text-slate-400">{selected.type}</p>
              <h2 className="font-display text-2xl font-bold text-slate-900 dark:text-white">{selected.name}</h2>
            </div>
          </div>

          <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">{selected.description}</p>

          <dl className="grid grid-cols-2 gap-x-4 gap-y-3 text-sm border-t border-b border-slate-200 dark:border-slate-800 py-4">
            <div><dt className="text-xs text-slate-500">Distance</dt><dd className="font-mono font-medium mt-0.5 text-xs">{selected.distanceLabel}</dd></div>
            <div><dt className="text-xs text-slate-500">Diameter</dt><dd className="font-mono font-medium mt-0.5 text-xs">{selected.diameterKm}</dd></div>
            <div><dt className="text-xs text-slate-500">Day Length</dt><dd className="font-medium mt-0.5 text-xs">{selected.dayLength}</dd></div>
            <div><dt className="text-xs text-slate-500">Year Length</dt><dd className="font-medium mt-0.5 text-xs">{selected.yearLength}</dd></div>
            <div><dt className="text-xs text-slate-500">Avg. Temp</dt><dd className="font-mono font-medium mt-0.5 text-xs">{selected.avgTemp}</dd></div>
            <div><dt className="text-xs text-slate-500">Known Moons</dt><dd className="font-mono font-medium mt-0.5 text-xs">{selected.moonsCount}</dd></div>
          </dl>

          <div className="space-y-2">
            <div className="flex items-center justify-between text-xs">
              <span className="font-medium text-slate-700 dark:text-slate-300">Gravity Comparison (Earth mass)</span>
              <span className="font-mono text-slate-500 tabular-nums">{earthWeightKg} kg</span>
            </div>
            <input type="range" min={10} max={150} value={earthWeightKg} onChange={(e) => setEarthWeightKg(Number(e.target.value))} className="nova-slider w-full" />
            <p className="text-sm text-slate-700 dark:text-slate-200">
              Weight on <strong>{selected.name}</strong>:{' '}
              <span className="font-mono font-semibold text-cyan-600 dark:text-cyan-400 tabular-nums">
                {(earthWeightKg * selected.gravityRatio).toFixed(1)} kg-force
              </span>{' '}
              <span className="text-xs text-slate-500">({selected.gravityRatio}g)</span>
            </p>
          </div>

          <div>
            <p className="text-xs text-slate-500 mb-1.5">Notable Missions</p>
            <p className="text-sm text-slate-700 dark:text-slate-300">{selected.missions.join(' · ')}</p>
          </div>
        </div>
      </div>

      {/* Quick Planet Selector Strip */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1">
        {SOLAR_SYSTEM.map((body) => (
          <button
            key={body.id}
            type="button"
            onClick={() => handleSelect(body, use3D)}
            className={`inline-flex items-center gap-2 min-h-[40px] px-3.5 rounded-lg border text-sm font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
              selected.id === body.id
                ? 'border-cyan-500 bg-cyan-500/10 text-cyan-700 dark:text-cyan-300'
                : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0D1526] text-slate-700 dark:text-slate-300 hover:border-slate-400'
            }`}
          >
            <span className="w-3 h-3 rounded-full shrink-0" style={{backgroundColor: body.color}} aria-hidden="true" />
            {body.name}
          </button>
        ))}
      </div>

      {/* Constellations Reference */}
      <section className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0D1526] p-6">
        <h2 className="font-display text-lg font-semibold text-slate-900 dark:text-white">Major Constellations Guide</h2>
        <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
          {CONSTELLATIONS.map((c) => (
            <div key={c.name} className="border-t border-slate-200 dark:border-slate-800 pt-3">
              <p className="font-medium text-sm text-slate-900 dark:text-white">{c.name}</p>
              <p className="text-xs text-cyan-600 dark:text-cyan-400 mt-0.5">{c.season}</p>
              <p className="text-xs text-slate-600 dark:text-slate-400 mt-1.5 leading-relaxed">{c.highlight}</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
};
