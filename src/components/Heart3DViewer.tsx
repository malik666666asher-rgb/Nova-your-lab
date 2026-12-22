import React, {useEffect, useRef, useState} from 'react';
import * as THREE from 'three';
import {OrbitControls} from 'three/examples/jsm/controls/OrbitControls.js';
import {RoomEnvironment} from 'three/examples/jsm/environments/RoomEnvironment.js';
import {
  Activity,
  Droplets,
  Layers,
  Maximize2,
  Minimize2,
  Pause,
  Play,
  RotateCcw,
} from 'lucide-react';
import {buildHeartRig, HEART_STRUCTURES, type HeartRig, type HeartStructureInfo} from '../three/heartModel';
import type {EffectiveGraphics} from '../utils/deviceIntelligence';

interface Heart3DViewerProps {
  graphics: EffectiveGraphics;
  isSoftwareGl: boolean;
  onContextLost: () => void;
}

export const Heart3DViewer: React.FC<Heart3DViewerProps> = ({
  graphics,
  isSoftwareGl,
  onContextLost,
}) => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const mountRef = useRef<HTMLDivElement | null>(null);
  const rigRef = useRef<HeartRig | null>(null);
  const focusGoalRef = useRef<{pos: THREE.Vector3; target: THREE.Vector3} | null>(null);
  const defaultPos = useRef(new THREE.Vector3(0.4, 0.45, 4.4));
  const defaultTarget = useRef(new THREE.Vector3(0, 0.1, 0));

  const [selected, setSelected] = useState<HeartStructureInfo>(HEART_STRUCTURES[3]); // Left Ventricle
  const [cutaway, setCutaway] = useState(false);
  const [beating, setBeating] = useState(true);
  const [bpm, setBpm] = useState(72);
  const [showFlow, setShowFlow] = useState(true);
  const [isFullscreen, setIsFullscreen] = useState(false);

  const beatingRef = useRef(beating);
  const bpmRef = useRef(bpm);
  const showFlowRef = useRef(showFlow);
  const cutawayRef = useRef(cutaway);
  const onLostRef = useRef(onContextLost);

  beatingRef.current = beating;
  bpmRef.current = bpm;
  showFlowRef.current = showFlow;
  cutawayRef.current = cutaway;
  onLostRef.current = onContextLost;

  useEffect(() => {
    const mount = mountRef.current;
    if (!mount) return;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: graphics.antialias && !isSoftwareGl,
        powerPreference: 'high-performance',
      });
    } catch {
      onLostRef.current();
      return;
    }

    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.08;
    renderer.shadowMap.enabled = graphics.shadows && !isSoftwareGl;
    if (renderer.shadowMap.enabled) {
      renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    }
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, graphics.pixelRatioCap));
    renderer.setSize(mount.clientWidth || 640, mount.clientHeight || 520);
    mount.appendChild(renderer.domElement);

    const handleLost = (e: Event) => {
      e.preventDefault();
      onLostRef.current();
    };
    renderer.domElement.addEventListener('webglcontextlost', handleLost);

    const scene = new THREE.Scene();
    scene.background = new THREE.Color('#070B16');

    const pmrem = new THREE.PMREMGenerator(renderer);
    const envScene = new RoomEnvironment();
    const envRT = pmrem.fromScene(envScene, 0.04);
    scene.environment = envRT.texture;
    envScene.dispose();
    pmrem.dispose();

    const camera = new THREE.PerspectiveCamera(
      38,
      (mount.clientWidth || 640) / (mount.clientHeight || 520),
      0.1,
      40,
    );
    camera.position.copy(defaultPos.current);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.target.copy(defaultTarget.current);
    controls.enableDamping = !isSoftwareGl;
    controls.dampingFactor = 0.07;
    controls.enablePan = true;
    controls.minDistance = 1.8;
    controls.maxDistance = 8.0;
    controls.update();

    // Cancel camera tween if user drags manually
    const cancelTween = () => {
      focusGoalRef.current = null;
    };
    controls.addEventListener('start', cancelTween);

    // Clinical 3-point wet-tissue lighting
    scene.add(new THREE.HemisphereLight('#DCEBFF', '#1E1018', 0.72));

    const key = new THREE.DirectionalLight('#FFF5EE', 1.85);
    key.position.set(3.2, 4.5, 4.2);
    if (renderer.shadowMap.enabled) {
      key.castShadow = true;
      key.shadow.mapSize.set(1024, 1024);
      key.shadow.bias = -0.0005;
    }
    scene.add(key);

    const rim = new THREE.DirectionalLight('#7DD3FC', 0.95);
    rim.position.set(-3.5, 2.2, -3.5);
    scene.add(rim);

    const warmFill = new THREE.PointLight('#FF9BA4', 0.65, 10);
    warmFill.position.set(-1.5, -2.0, 2.5);
    scene.add(warmFill);

    const rig = buildHeartRig(graphics.textureWidth, graphics.particleDensity);
    rig.setCutaway(cutawayRef.current);
    rig.setBloodFlowVisible(showFlowRef.current);
    scene.add(rig.root);
    rigRef.current = rig;

    // Raycast click to select individual heart structures
    const raycaster = new THREE.Raycaster();
    const pointer = new THREE.Vector2();
    let pointerDownPos = {x: 0, y: 0};

    const onPointerDown = (e: PointerEvent) => {
      pointerDownPos = {x: e.clientX, y: e.clientY};
    };
    const onPointerUp = (e: PointerEvent) => {
      const dx = e.clientX - pointerDownPos.x;
      const dy = e.clientY - pointerDownPos.y;
      if (Math.hypot(dx, dy) > 6) return;
      const rect = renderer.domElement.getBoundingClientRect();
      pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(pointer, camera);
      const hits = raycaster.intersectObjects(rig.interactiveMeshes, false);
      const visibleHit = hits.find((h) => {
        let cur: THREE.Object3D | null = h.object;
        while (cur) {
          if (!cur.visible) return false;
          cur = cur.parent;
        }
        return Boolean(h.object.userData.structureId);
      });
      if (visibleHit) {
        const sid = visibleHit.object.userData.structureId as string;
        const found = HEART_STRUCTURES.find((s) => s.id === sid);
        if (found) {
          setSelected(found);
          rig.highlightStructure(found.id);
        }
      }
    };
    renderer.domElement.addEventListener('pointerdown', onPointerDown);
    renderer.domElement.addEventListener('pointerup', onPointerUp);

    let disposed = false;
    let rafId = 0;
    let timeoutId = 0;
    let pausedByVisibility = document.hidden;
    let beatPhase = 0;
    let lastTime = performance.now();

    const afterDraw = (cb: () => void) => {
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
        if (st === gl.UNSIGNALED && polls < 40) timeoutId = window.setTimeout(poll, 6);
        else {
          if (sync) gl.deleteSync(sync);
          timeoutId = window.setTimeout(cb, 80);
        }
      };
      timeoutId = window.setTimeout(poll, 6);
    };

    const tick = () => {
      if (disposed || pausedByVisibility) return;
      const now = performance.now();
      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;

      const beatsPerSec = bpmRef.current / 60;
      if (beatingRef.current) {
        beatPhase = (beatPhase + dt * beatsPerSec) % 1;
        rig.updateBeat(beatPhase);
      }
      if (showFlowRef.current) {
        rig.updateBloodFlow(dt, beatsPerSec);
      }

      if (focusGoalRef.current) {
        const alpha = 1 - Math.exp(-5.5 * dt);
        camera.position.lerp(focusGoalRef.current.pos, alpha);
        controls.target.lerp(focusGoalRef.current.target, alpha);
        if (camera.position.distanceTo(focusGoalRef.current.pos) < 0.02) {
          focusGoalRef.current = null;
        }
      }

      controls.update();
      renderer.render(scene, camera);

      if (isSoftwareGl) {
        afterDraw(() => {
          rafId = requestAnimationFrame(tick);
        });
      } else {
        rafId = requestAnimationFrame(tick);
      }
    };

    const onVisibility = () => {
      pausedByVisibility = document.hidden;
      if (!pausedByVisibility && !disposed) {
        lastTime = performance.now();
        tick();
      }
    };
    document.addEventListener('visibilitychange', onVisibility);

    const onResize = () => {
      const w = mount.clientWidth || 640;
      const h = mount.clientHeight || 520;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener('resize', onResize);

    const onFsChange = () => {
      setIsFullscreen(Boolean(document.fullscreenElement));
      window.setTimeout(onResize, 80);
    };
    document.addEventListener('fullscreenchange', onFsChange);

    tick();

    return () => {
      disposed = true;
      cancelAnimationFrame(rafId);
      clearTimeout(timeoutId);
      document.removeEventListener('visibilitychange', onVisibility);
      document.removeEventListener('fullscreenchange', onFsChange);
      window.removeEventListener('resize', onResize);
      controls.removeEventListener('start', cancelTween);
      renderer.domElement.removeEventListener('pointerdown', onPointerDown);
      renderer.domElement.removeEventListener('pointerup', onPointerUp);
      renderer.domElement.removeEventListener('webglcontextlost', handleLost);
      controls.dispose();
      envRT.dispose();
      rig.dispose();
      rigRef.current = null;
      renderer.dispose();
      if (renderer.domElement.parentNode === mount) mount.removeChild(renderer.domElement);
    };
  }, [graphics.antialias, graphics.particleDensity, graphics.pixelRatioCap, graphics.shadows, graphics.textureWidth, isSoftwareGl]);

  useEffect(() => {
    rigRef.current?.setCutaway(cutaway);
  }, [cutaway]);

  useEffect(() => {
    rigRef.current?.setBloodFlowVisible(showFlow);
  }, [showFlow]);

  useEffect(() => {
    rigRef.current?.highlightStructure(selected.id);
  }, [selected]);

  const handleFocus = (st: HeartStructureInfo) => {
    setSelected(st);
    if (st.cutawayRecommended && !cutaway) {
      setCutaway(true);
    }
    focusGoalRef.current = {
      target: new THREE.Vector3(...st.focusTarget),
      pos: new THREE.Vector3(...st.focusOffset),
    };
  };

  const handleReset = () => {
    focusGoalRef.current = {
      target: defaultTarget.current.clone(),
      pos: defaultPos.current.clone(),
    };
  };

  const toggleFullscreen = async () => {
    if (!containerRef.current) return;
    if (!document.fullscreenElement) {
      await containerRef.current.requestFullscreen?.();
    } else {
      await document.exitFullscreen?.();
    }
  };

  return (
    <div ref={containerRef} className="grid grid-cols-1 lg:grid-cols-12 gap-5 bg-transparent">
      {/* 3D Heart Viewport */}
      <div className="lg:col-span-7 relative rounded-2xl border border-slate-200 dark:border-slate-800 bg-[#070B16] overflow-hidden flex flex-col min-h-[500px] sm:min-h-[580px]">
        <div ref={mountRef} className="flex-1 w-full h-full min-h-[440px]" />

        {/* Top compact toolbar (solid dark background, no backdrop-blur over WebGL) */}
        <div className="flex flex-wrap items-center justify-between gap-2 px-3.5 py-2.5 bg-[#0A1020] border-t border-slate-800 text-xs">
          <div className="flex flex-wrap items-center gap-1.5">
            <button
              type="button"
              onClick={() => setBeating((b) => !b)}
              className={`inline-flex items-center gap-1.5 min-h-[34px] px-3 rounded-lg font-medium border cursor-pointer ${
                beating
                  ? 'border-rose-500/60 bg-rose-500/20 text-rose-200'
                  : 'border-slate-700 bg-slate-900 text-slate-300'
              }`}
            >
              {beating ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
              {beating ? 'Beating' : 'Paused'}
            </button>

            <button
              type="button"
              onClick={() => setCutaway((c) => !c)}
              className={`inline-flex items-center gap-1.5 min-h-[34px] px-3 rounded-lg font-medium border cursor-pointer ${
                cutaway
                  ? 'border-cyan-500 bg-cyan-500/20 text-cyan-200'
                  : 'border-slate-700 bg-slate-900 text-slate-300'
              }`}
            >
              <Layers className="w-3.5 h-3.5" />
              Cutaway
            </button>

            <button
              type="button"
              onClick={() => setShowFlow((f) => !f)}
              className={`inline-flex items-center gap-1.5 min-h-[34px] px-3 rounded-lg font-medium border cursor-pointer ${
                showFlow
                  ? 'border-blue-500 bg-blue-500/20 text-blue-200'
                  : 'border-slate-700 bg-slate-900 text-slate-300'
              }`}
            >
              <Droplets className="w-3.5 h-3.5" />
              Blood Flow
            </button>
          </div>

          <div className="flex items-center gap-2">
            <label className="inline-flex items-center gap-2 text-slate-300">
              <Activity className="w-3.5 h-3.5 text-rose-400" />
              <span className="font-mono tabular-nums w-14">{bpm} BPM</span>
              <input
                type="range"
                min={45}
                max={160}
                value={bpm}
                onChange={(e) => setBpm(Number(e.target.value))}
                className="w-20 accent-rose-500 cursor-pointer"
                aria-label="Heart rate BPM"
              />
            </label>

            <button
              type="button"
              onClick={handleReset}
              title="Reset camera"
              className="inline-flex items-center justify-center w-8 h-8 rounded-lg border border-slate-700 bg-slate-900 text-slate-300 hover:bg-slate-800 cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
            </button>

            <button
              type="button"
              onClick={toggleFullscreen}
              title={isFullscreen ? 'Exit fullscreen' : 'Fullscreen'}
              className="inline-flex items-center justify-center w-8 h-8 rounded-lg border border-slate-700 bg-slate-900 text-slate-300 hover:bg-slate-800 cursor-pointer"
            >
              {isFullscreen ? <Minimize2 className="w-3.5 h-3.5" /> : <Maximize2 className="w-3.5 h-3.5" />}
            </button>
          </div>
        </div>

        {/* Minimal legend overlay inside viewport */}
        <div className="absolute top-3 left-3 flex items-center gap-3 px-2.5 py-1.5 rounded-lg bg-[#070B16]/90 border border-slate-800 text-[11px] text-slate-300 pointer-events-none">
          <span className="inline-flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-[#60A5FA]" /> Deoxygenated
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-[#FF6B7A]" /> Oxygenated
          </span>
        </div>
        <p className="absolute top-3 right-3 text-[11px] text-slate-400 pointer-events-none hidden sm:block">
          Drag to orbit · Right-drag to pan · Click structure
        </p>
      </div>

      {/* Structure Inspector & Blood Flow Pathway */}
      <div className="lg:col-span-5 flex flex-col gap-4">
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0D1526] p-5 space-y-3">
          <div className="flex items-start justify-between gap-2">
            <div>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                {selected.category} · {selected.bloodType}
              </p>
              <h2 className="mt-0.5 font-display text-xl font-bold text-slate-900 dark:text-white">
                {selected.name}
              </h2>
            </div>
            <span
              className={`w-3 h-3 rounded-full mt-2 shrink-0 ${
                selected.bloodType.startsWith('Oxygen')
                  ? 'bg-rose-500'
                  : selected.bloodType.startsWith('Deoxygen')
                    ? 'bg-blue-500'
                    : 'bg-slate-400'
              }`}
              aria-hidden="true"
            />
          </div>

          <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
            {selected.summary}
          </p>

          <div className="rounded-xl bg-slate-50 dark:bg-slate-900/80 border border-slate-200 dark:border-slate-800 p-3.5 text-sm">
            <p className="text-xs font-semibold text-cyan-600 dark:text-cyan-400 mb-1">
              Role in Cardiac Blood Flow
            </p>
            <p className="text-slate-700 dark:text-slate-300 leading-relaxed">{selected.flowRole}</p>
          </div>

          <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-relaxed">
            Self-contained procedural 3D educational heart model with striated myocardium PBR textures (no external network assets required). Not a medical diagnostic tool.
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0D1526] p-4 space-y-2.5">
          <div className="flex items-center justify-between">
            <h3 className="font-display text-sm font-semibold text-slate-900 dark:text-white">
              Inspect Structures
            </h3>
            <span className="text-[11px] text-slate-500">Click to focus camera</span>
          </div>
          <div className="grid grid-cols-2 gap-1.5 max-h-[250px] overflow-y-auto pr-1">
            {HEART_STRUCTURES.map((st) => (
              <button
                key={st.id}
                type="button"
                onClick={() => handleFocus(st)}
                className={`text-left px-2.5 py-2 rounded-lg border text-xs font-medium transition-colors cursor-pointer ${
                  selected.id === st.id
                    ? 'border-cyan-500 bg-cyan-500/10 text-cyan-700 dark:text-cyan-300'
                    : 'border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 hover:border-slate-400'
                }`}
              >
                {st.name}
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
