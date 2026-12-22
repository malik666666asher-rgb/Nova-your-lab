import React, {useEffect, useMemo, useRef, useState} from 'react';
import * as THREE from 'three';
import {OrbitControls} from 'three/examples/jsm/controls/OrbitControls.js';
import {RoomEnvironment} from 'three/examples/jsm/environments/RoomEnvironment.js';
import {GLTFLoader} from 'three/examples/jsm/loaders/GLTFLoader.js';
import {
  Crosshair,
  Heart,
  Layers,
  Maximize2,
  Minimize2,
  RotateCcw,
  Upload,
  X,
} from 'lucide-react';
import {BODY_SYSTEMS, ORGANS, type OrganInfo} from '../data/anatomyData';
import {useApp} from '../context/AppContext';
import {getEffectiveGraphics, type EffectiveGraphics} from '../utils/deviceIntelligence';
import {
  ANATOMY_LAYERS,
  buildHumanBodyRig,
  type AnatomyLayerId,
  type HumanBodyRig,
} from '../three/humanBodyModel';
import {Heart3DViewer} from '../components/Heart3DViewer';

const DEFAULT_LAYERS: Record<AnatomyLayerId, boolean> = {
  skin: true,
  muscular: false,
  skeletal: true,
  nervous: true,
  circulatory: true,
  respiratory: true,
  digestive: true,
};

const Anatomy7LayerViewer: React.FC<{
  selectedOrgan: OrganInfo;
  layerVis: Record<AnatomyLayerId, boolean>;
  skinOpacity: number;
  graphics: EffectiveGraphics;
  isSoftwareGl: boolean;
  customModelUrl: string | null;
  focusRequestToken: number;
  resetRequestToken: number;
  onSelect: (organ: OrganInfo) => void;
  onCustomModelError: (msg: string) => void;
  onCustomModelLoaded: () => void;
  onContextLost: () => void;
}> = ({
  selectedOrgan,
  layerVis,
  skinOpacity,
  graphics,
  isSoftwareGl,
  customModelUrl,
  focusRequestToken,
  resetRequestToken,
  onSelect,
  onCustomModelError,
  onCustomModelLoaded,
  onContextLost,
}) => {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const rigRef = useRef<HumanBodyRig | null>(null);
  const customGroupRef = useRef<THREE.Group | null>(null);
  const focusGoalRef = useRef<{pos: THREE.Vector3; target: THREE.Vector3} | null>(null);
  const requestRenderRef = useRef<(() => void) | null>(null);

  const onSelectRef = useRef(onSelect);
  const onLostRef = useRef(onContextLost);
  const onErrRef = useRef(onCustomModelError);
  const onLoadedRef = useRef(onCustomModelLoaded);
  onSelectRef.current = onSelect;
  onLostRef.current = onContextLost;
  onErrRef.current = onCustomModelError;
  onLoadedRef.current = onCustomModelLoaded;

  const layerVisRef = useRef(layerVis);
  const skinOpacityRef = useRef(skinOpacity);
  layerVisRef.current = layerVis;
  skinOpacityRef.current = skinOpacity;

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
    renderer.toneMappingExposure = 1.05;
    renderer.shadowMap.enabled = graphics.shadows && !isSoftwareGl;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, graphics.pixelRatioCap));
    renderer.setSize(mount.clientWidth || 480, mount.clientHeight || 540);
    mount.appendChild(renderer.domElement);

    const handleLost = (e: Event) => {
      e.preventDefault();
      onLostRef.current();
    };
    renderer.domElement.addEventListener('webglcontextlost', handleLost);

    const scene = new THREE.Scene();
    scene.background = new THREE.Color('#070C18');
    const pmrem = new THREE.PMREMGenerator(renderer);
    const envScene = new RoomEnvironment();
    const envRT = pmrem.fromScene(envScene, 0.04);
    scene.environment = envRT.texture;
    envScene.dispose();
    pmrem.dispose();

    const camera = new THREE.PerspectiveCamera(
      36,
      (mount.clientWidth || 480) / (mount.clientHeight || 540),
      0.1,
      50,
    );
    camera.position.set(0, 0.55, 4.9);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.target.set(0, 0.35, 0);
    controls.enableDamping = !isSoftwareGl;
    controls.dampingFactor = 0.07;
    controls.enablePan = true;
    controls.minDistance = 1.2;
    controls.maxDistance = 8.5;
    controls.update();

    const cancelTween = () => {
      focusGoalRef.current = null;
    };
    controls.addEventListener('start', cancelTween);

    scene.add(new THREE.HemisphereLight('#DCEBFF', '#0F172A', 0.85));
    const key = new THREE.DirectionalLight('#FFF8F2', 1.65);
    key.position.set(3.2, 4.4, 4.2);
    scene.add(key);
    const rim = new THREE.DirectionalLight('#7DD3FC', 0.9);
    rim.position.set(-3.0, 2.0, -3.2);
    scene.add(rim);

    // Subtle circular pedestal disk
    const pedestal = new THREE.Mesh(
      new THREE.CylinderGeometry(0.95, 1.05, 0.06, 48),
      new THREE.MeshStandardMaterial({color: '#0F172A', roughness: 0.65, metalness: 0.25}),
    );
    pedestal.position.set(0, -1.34, 0);
    scene.add(pedestal);

    const rig = buildHumanBodyRig();
    rig.setLayerVisibility(layerVisRef.current);
    rig.setSkinOpacity(skinOpacityRef.current);
    scene.add(rig.root);
    rigRef.current = rig;

    const customGroup = new THREE.Group();
    customGroup.visible = false;
    scene.add(customGroup);
    customGroupRef.current = customGroup;

    let frameId = 0;
    let timeoutId = 0;
    let disposed = false;
    let renderBusy = false;
    let renderDirty = false;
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

    const requestRender = () => {
      if (disposed) return;
      if (renderBusy) {
        renderDirty = true;
        return;
      }
      renderBusy = true;
      frameId = requestAnimationFrame(() => {
        renderDirty = false;
        const now = performance.now();
        const dt = Math.min(0.05, (now - lastTime) / 1000);
        lastTime = now;

        let animating = false;
        if (focusGoalRef.current) {
          const alpha = 1 - Math.exp(-6.0 * dt);
          camera.position.lerp(focusGoalRef.current.pos, alpha);
          controls.target.lerp(focusGoalRef.current.target, alpha);
          if (camera.position.distanceTo(focusGoalRef.current.pos) < 0.015) {
            focusGoalRef.current = null;
          } else {
            animating = true;
          }
        }

        controls.update();
        renderer.render(scene, camera);
        const done = () => {
          renderBusy = false;
          if (renderDirty || animating) requestRender();
        };
        if (isSoftwareGl) afterDraw(done);
        else done();
      });
    };
    requestRenderRef.current = requestRender;

    controls.addEventListener('change', requestRender);
    requestRender();

    const raycaster = new THREE.Raycaster();
    const pointer = new THREE.Vector2();
    let downPt = {x: 0, y: 0};

    const onPointerDown = (e: PointerEvent) => {
      downPt = {x: e.clientX, y: e.clientY};
    };
    const onPointerUp = (e: PointerEvent) => {
      if (Math.hypot(e.clientX - downPt.x, e.clientY - downPt.y) > 6) return;
      if (customGroup.visible) return;
      const rect = renderer.domElement.getBoundingClientRect();
      pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(pointer, camera);
      const hits = raycaster.intersectObjects(rig.interactiveMeshes, false);
      const valid = hits.find((h) => {
        let cur: THREE.Object3D | null = h.object;
        while (cur) {
          if (!cur.visible) return false;
          cur = cur.parent;
        }
        return Boolean(h.object.userData.organId);
      });
      if (valid) {
        const organId = valid.object.userData.organId as string;
        const found = ORGANS.find((o) => o.id === organId);
        if (found) onSelectRef.current(found);
      }
    };
    renderer.domElement.addEventListener('pointerdown', onPointerDown);
    renderer.domElement.addEventListener('pointerup', onPointerUp);

    const onResize = () => {
      const w = mount.clientWidth || 480;
      const h = mount.clientHeight || 540;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
      requestRender();
    };
    window.addEventListener('resize', onResize);

    return () => {
      disposed = true;
      cancelAnimationFrame(frameId);
      clearTimeout(timeoutId);
      window.removeEventListener('resize', onResize);
      controls.removeEventListener('start', cancelTween);
      renderer.domElement.removeEventListener('pointerdown', onPointerDown);
      renderer.domElement.removeEventListener('pointerup', onPointerUp);
      renderer.domElement.removeEventListener('webglcontextlost', handleLost);
      controls.dispose();
      envRT.dispose();
      rig.dispose();
      rigRef.current = null;
      customGroup.traverse((obj) => {
        const m = obj as THREE.Mesh;
        if (m.geometry) m.geometry.dispose();
        if (Array.isArray(m.material)) m.material.forEach((mm) => mm.dispose());
        else if (m.material) m.material.dispose();
      });
      pedestal.geometry.dispose();
      (pedestal.material as THREE.Material).dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === mount) mount.removeChild(renderer.domElement);
    };
  }, [graphics.antialias, graphics.pixelRatioCap, graphics.shadows, isSoftwareGl]);

  // Apply layer toggles & skin opacity
  useEffect(() => {
    if (!rigRef.current) return;
    rigRef.current.setLayerVisibility(layerVis);
    rigRef.current.setSkinOpacity(layerVis.skin ? skinOpacity : 0);
    requestRenderRef.current?.();
  }, [layerVis, skinOpacity]);

  // Focus selected organ when requested
  useEffect(() => {
    if (focusRequestToken === 0) return;
    const [ox, oy, oz] = selectedOrgan.pos3d;
    focusGoalRef.current = {
      target: new THREE.Vector3(ox, oy * 0.92, oz),
      pos: new THREE.Vector3(ox + 0.35, oy * 0.92 + 0.15, oz + 2.05),
    };
    requestRenderRef.current?.();
  }, [focusRequestToken, selectedOrgan]);

  // Reset camera when requested
  useEffect(() => {
    if (resetRequestToken === 0) return;
    focusGoalRef.current = {
      target: new THREE.Vector3(0, 0.35, 0),
      pos: new THREE.Vector3(0, 0.55, 4.9),
    };
    requestRenderRef.current?.();
  }, [resetRequestToken]);

  // Optional local GLB / GLTF model loader
  useEffect(() => {
    const customGroup = customGroupRef.current;
    const rig = rigRef.current;
    if (!customGroup || !rig) return;

    const clearCustom = () => {
      while (customGroup.children.length > 0) {
        const child = customGroup.children.pop()!;
        child.traverse((obj) => {
          const m = obj as THREE.Mesh;
          if (m.geometry) m.geometry.dispose();
          if (Array.isArray(m.material)) m.material.forEach((mm) => mm.dispose());
          else if (m.material) m.material.dispose();
        });
      }
    };

    if (!customModelUrl) {
      clearCustom();
      customGroup.visible = false;
      rig.root.visible = true;
      requestRenderRef.current?.();
      return;
    }

    const loader = new GLTFLoader();
    let cancelled = false;
    loader.load(
      customModelUrl,
      (gltf) => {
        if (cancelled) return;
        clearCustom();
        const model = gltf.scene;
        const box = new THREE.Box3().setFromObject(model);
        const size = box.getSize(new THREE.Vector3());
        const center = box.getCenter(new THREE.Vector3());
        const maxDim = Math.max(size.x, size.y, size.z, 0.001);
        const scale = 2.8 / maxDim;
        model.scale.setScalar(scale);
        model.position.sub(center.multiplyScalar(scale));
        model.position.y += 0.25;
        customGroup.add(model);
        customGroup.visible = true;
        rig.root.visible = false;
        onLoadedRef.current();
        requestRenderRef.current?.();
      },
      undefined,
      () => {
        if (cancelled) return;
        customGroup.visible = false;
        rig.root.visible = true;
        onErrRef.current('Could not load that .glb/.gltf file. Verify it is a valid glTF binary or embedded scene.');
      },
    );

    return () => {
      cancelled = true;
    };
  }, [customModelUrl]);

  return <div ref={mountRef} className="w-full h-full" />;
};

type ViewTab = 'body3d' | 'heart3d' | 'diagram2d';

export const HumanBodyView: React.FC = () => {
  const {settings, resolvedMode, capabilities, markOrganExplored, showToast} = useApp();
  const [activeTab, setActiveTab] = useState<ViewTab>(
    capabilities.hasWebGL && resolvedMode !== 'eco' ? 'body3d' : 'diagram2d',
  );
  const [activeSystem, setActiveSystem] = useState<string>('all');
  const [search, setSearch] = useState('');
  const [selected, setSelected] = useState<OrganInfo>(ORGANS[2]); // Heart
  const [layerVis, setLayerVis] = useState<Record<AnatomyLayerId, boolean>>(DEFAULT_LAYERS);
  const [skinOpacity, setSkinOpacity] = useState(0.24);
  const [focusToken, setFocusToken] = useState(0);
  const [resetToken, setResetToken] = useState(0);
  const [customModelUrl, setCustomModelUrl] = useState<string | null>(null);
  const [customModelName, setCustomModelName] = useState<string | null>(null);
  const [isFullscreen, setIsFullscreen] = useState(false);

  const stageRef = useRef<HTMLDivElement | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const graphics = useMemo(
    () =>
      getEffectiveGraphics(
        settings.performanceMode,
        resolvedMode,
        settings.customGraphics,
        capabilities.isSoftwareGl,
      ),
    [settings.performanceMode, resolvedMode, settings.customGraphics, capabilities.isSoftwareGl],
  );

  // Clean up object URL on unmount or replacement
  useEffect(() => {
    return () => {
      if (customModelUrl) URL.revokeObjectURL(customModelUrl);
    };
  }, [customModelUrl]);

  useEffect(() => {
    const onFs = () => setIsFullscreen(Boolean(document.fullscreenElement));
    document.addEventListener('fullscreenchange', onFs);
    return () => document.removeEventListener('fullscreenchange', onFs);
  }, []);

  const filteredOrgans = useMemo(() => {
    const q = search.trim().toLowerCase();
    return ORGANS.filter((o) => {
      if (activeSystem !== 'all' && o.systemId !== activeSystem) return false;
      if (q && !o.name.toLowerCase().includes(q) && !o.summary.toLowerCase().includes(q)) return false;
      return true;
    });
  }, [activeSystem, search]);

  const handleSelect = (organ: OrganInfo) => {
    setSelected(organ);
    markOrganExplored(organ.id, organ.name);
  };

  const toggleLayer = (id: AnatomyLayerId) => {
    setLayerVis((prev) => ({...prev, [id]: !prev[id]}));
  };

  const applyPreset = (preset: 'all' | 'organs' | 'neuro_skel' | 'cardio_resp') => {
    if (preset === 'all') {
      setLayerVis({
        skin: true,
        muscular: true,
        skeletal: true,
        nervous: true,
        circulatory: true,
        respiratory: true,
        digestive: true,
      });
    } else if (preset === 'organs') {
      setLayerVis({
        skin: true,
        muscular: false,
        skeletal: false,
        nervous: false,
        circulatory: true,
        respiratory: true,
        digestive: true,
      });
    } else if (preset === 'neuro_skel') {
      setLayerVis({
        skin: false,
        muscular: false,
        skeletal: true,
        nervous: true,
        circulatory: false,
        respiratory: false,
        digestive: false,
      });
    } else {
      setLayerVis({
        skin: true,
        muscular: false,
        skeletal: false,
        nervous: false,
        circulatory: true,
        respiratory: true,
        digestive: false,
      });
    }
  };

  const handleUploadLocalModel = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (customModelUrl) URL.revokeObjectURL(customModelUrl);
    const url = URL.createObjectURL(file);
    setCustomModelUrl(url);
    setCustomModelName(file.name);
    setActiveTab('body3d');
    e.target.value = '';
  };

  const clearCustomModel = () => {
    if (customModelUrl) URL.revokeObjectURL(customModelUrl);
    setCustomModelUrl(null);
    setCustomModelName(null);
  };

  const toggleFullscreen = async () => {
    if (!stageRef.current) return;
    if (!document.fullscreenElement) {
      await stageRef.current.requestFullscreen?.();
    } else {
      await document.exitFullscreen?.();
    }
  };

  const canUse3D = capabilities.hasWebGL;

  return (
    <div className="space-y-6 pb-10">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white">
            Human Body Explorer
          </h1>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
            Interactive 7-layer 3D anatomy & dedicated beating heart cutaway. Educational reference only.
          </p>
        </div>

        {/* Mode Switcher */}
        <div className="flex flex-wrap items-center gap-1 p-1 rounded-xl bg-slate-200/70 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 self-start">
          <button
            type="button"
            disabled={!canUse3D}
            onClick={() => setActiveTab('body3d')}
            className={`inline-flex items-center gap-1.5 min-h-[36px] px-3 rounded-lg text-xs font-medium ${
              !canUse3D
                ? 'opacity-40 cursor-not-allowed'
                : activeTab === 'body3d'
                  ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow-sm cursor-pointer'
                  : 'text-slate-600 dark:text-slate-400 cursor-pointer'
            }`}
          >
            <Layers className="w-3.5 h-3.5" /> 7-Layer Body
          </button>
          <button
            type="button"
            disabled={!canUse3D}
            onClick={() => setActiveTab('heart3d')}
            className={`inline-flex items-center gap-1.5 min-h-[36px] px-3 rounded-lg text-xs font-medium ${
              !canUse3D
                ? 'opacity-40 cursor-not-allowed'
                : activeTab === 'heart3d'
                  ? 'bg-rose-600 text-white shadow-sm cursor-pointer'
                  : 'text-slate-600 dark:text-slate-400 cursor-pointer'
            }`}
          >
            <Heart className="w-3.5 h-3.5" /> 3D Heart
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('diagram2d')}
            className={`min-h-[36px] px-3 rounded-lg text-xs font-medium cursor-pointer ${
              activeTab === 'diagram2d'
                ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow-sm'
                : 'text-slate-600 dark:text-slate-400'
            }`}
          >
            2D Diagram
          </button>
        </div>
      </div>

      {/* Dedicated 3D Heart Inspector */}
      {activeTab === 'heart3d' && canUse3D ? (
        <Heart3DViewer
          graphics={graphics}
          isSoftwareGl={capabilities.isSoftwareGl}
          onContextLost={() => setActiveTab('diagram2d')}
        />
      ) : (
        <>
          {/* System Filter Bar */}
          <div className="flex items-center gap-2 overflow-x-auto pb-1">
            <button
              type="button"
              onClick={() => setActiveSystem('all')}
              className={`min-h-[36px] px-3.5 rounded-lg border text-xs sm:text-sm font-medium whitespace-nowrap shrink-0 cursor-pointer ${
                activeSystem === 'all'
                  ? 'border-cyan-500 bg-cyan-500/10 text-cyan-700 dark:text-cyan-300'
                  : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0D1526] text-slate-700 dark:text-slate-300'
              }`}
            >
              All 9 Systems
            </button>
            {BODY_SYSTEMS.map((sys) => (
              <button
                key={sys.id}
                type="button"
                onClick={() => {
                  setActiveSystem(sys.id);
                  const first = ORGANS.find((o) => o.systemId === sys.id);
                  if (first) handleSelect(first);
                }}
                className={`min-h-[36px] px-3.5 rounded-lg border text-xs sm:text-sm font-medium whitespace-nowrap shrink-0 cursor-pointer ${
                  activeSystem === sys.id
                    ? 'border-cyan-500 bg-cyan-500/10 text-cyan-700 dark:text-cyan-300'
                    : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0D1526] text-slate-700 dark:text-slate-300'
                }`}
              >
                {sys.name}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
            {/* Interactive 3D / 2D Stage */}
            <div
              ref={stageRef}
              className="lg:col-span-6 rounded-2xl border border-slate-200 dark:border-slate-800 bg-[#070C18] overflow-hidden flex flex-col min-h-[520px] sm:min-h-[580px] relative"
            >
              <div className="flex-1 flex items-center justify-center relative min-h-[440px]">
                {activeTab === 'body3d' && canUse3D ? (
                  <Anatomy7LayerViewer
                    selectedOrgan={selected}
                    layerVis={layerVis}
                    skinOpacity={skinOpacity}
                    graphics={graphics}
                    isSoftwareGl={capabilities.isSoftwareGl}
                    customModelUrl={customModelUrl}
                    focusRequestToken={focusToken}
                    resetRequestToken={resetToken}
                    onSelect={handleSelect}
                    onCustomModelError={(msg) => showToast(msg)}
                    onCustomModelLoaded={() => showToast(`Loaded local model: ${customModelName}`)}
                    onContextLost={() => setActiveTab('diagram2d')}
                  />
                ) : (
                  <svg
                    viewBox="0 0 260 520"
                    className="h-full max-h-[480px] w-auto py-4 select-none"
                    role="img"
                    aria-label="Interactive 2D human anatomy diagram"
                  >
                    <g fill="#0F1C33" stroke="#334155" strokeWidth="2">
                      <circle cx="130" cy="48" r="28" />
                      <rect x="118" y="74" width="24" height="22" rx="6" />
                      <path d="M74 110 C74 96 186 96 186 110 L198 228 L178 232 L168 148 L168 292 L162 478 L138 478 L134 328 L126 328 L122 478 L98 478 L92 292 L92 148 L82 232 L62 228 Z" />
                    </g>
                    {ORGANS.map((organ) => {
                      const isSelected = organ.id === selected.id;
                      const inSystem = activeSystem === 'all' || organ.systemId === activeSystem;
                      return (
                        <g
                          key={organ.id}
                          onClick={() => handleSelect(organ)}
                          className="cursor-pointer"
                          opacity={isSelected ? 1 : inSystem ? 0.85 : 0.2}
                        >
                          <circle
                            cx={organ.cx}
                            cy={organ.cy}
                            r={isSelected ? (organ.r || 14) + 3 : organ.r || 14}
                            fill={organ.color}
                            fillOpacity={isSelected ? 0.45 : 0.25}
                            stroke={isSelected ? '#FFFFFF' : organ.color}
                            strokeWidth={isSelected ? 2.5 : 1.5}
                          />
                          {isSelected && (
                            <text
                              x={organ.cx}
                              y={organ.cy + 4}
                              textAnchor="middle"
                              fill="#FFFFFF"
                              fontSize="10"
                              fontWeight="600"
                            >
                              {organ.name.split(' ')[0]}
                            </text>
                          )}
                        </g>
                      );
                    })}
                  </svg>
                )}

                {customModelName && activeTab === 'body3d' && (
                  <div className="absolute top-3 left-3 flex items-center gap-2 px-2.5 py-1 rounded-lg bg-[#0A1020] border border-cyan-500/40 text-xs text-cyan-200">
                    <span className="truncate max-w-[160px]">{customModelName}</span>
                    <button
                      type="button"
                      onClick={clearCustomModel}
                      className="text-slate-300 hover:text-white cursor-pointer"
                      aria-label="Remove custom model"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </div>
                )}
              </div>

              {/* Bottom Camera & GLB Controls (solid opaque dock, no backdrop-blur over WebGL) */}
              {activeTab === 'body3d' && canUse3D && (
                <div className="flex flex-wrap items-center justify-between gap-2 px-3.5 py-2.5 bg-[#0A1020] border-t border-slate-800 text-xs">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => setFocusToken((n) => n + 1)}
                      className="inline-flex items-center gap-1.5 min-h-[32px] px-2.5 rounded-lg border border-slate-700 bg-slate-900 text-slate-200 hover:bg-slate-800 cursor-pointer"
                    >
                      <Crosshair className="w-3.5 h-3.5 text-cyan-400" /> Focus {selected.name.split(' ')[0]}
                    </button>
                    <button
                      type="button"
                      onClick={() => setResetToken((n) => n + 1)}
                      className="inline-flex items-center gap-1.5 min-h-[32px] px-2.5 rounded-lg border border-slate-700 bg-slate-900 text-slate-200 hover:bg-slate-800 cursor-pointer"
                    >
                      <RotateCcw className="w-3.5 h-3.5" /> Reset
                    </button>
                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      className="inline-flex items-center gap-1.5 min-h-[32px] px-2.5 rounded-lg border border-slate-700 bg-slate-900 text-slate-200 hover:bg-slate-800 cursor-pointer"
                      title="Load your own licensed .glb or .gltf anatomical model locally"
                    >
                      <Upload className="w-3.5 h-3.5 text-emerald-400" /> Load .GLB
                    </button>
                    <input
                      ref={fileInputRef}
                      type="file"
                      accept=".glb,.gltf"
                      className="hidden"
                      onChange={handleUploadLocalModel}
                    />
                  </div>
                  <button
                    type="button"
                    onClick={toggleFullscreen}
                    title={isFullscreen ? 'Exit fullscreen' : 'Fullscreen'}
                    className="inline-flex items-center justify-center w-8 h-8 rounded-lg border border-slate-700 bg-slate-900 text-slate-300 hover:bg-slate-800 cursor-pointer"
                  >
                    {isFullscreen ? <Minimize2 className="w-3.5 h-3.5" /> : <Maximize2 className="w-3.5 h-3.5" />}
                  </button>
                </div>
              )}
            </div>

            {/* Right Panel: 7-Layer Controls + Organ Detail Deck */}
            <div className="lg:col-span-6 flex flex-col gap-4">
              {activeTab === 'body3d' && canUse3D && (
                <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0D1526] p-4 space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h2 className="font-display text-sm font-semibold text-slate-900 dark:text-white flex items-center gap-2">
                      <Layers className="w-4 h-4 text-cyan-500" />
                      Anatomical Layers (7)
                    </h2>
                    <div className="flex flex-wrap gap-1">
                      <button
                        type="button"
                        onClick={() => applyPreset('all')}
                        className="px-2 py-1 rounded border border-slate-200 dark:border-slate-700 text-[11px] hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
                      >
                        All
                      </button>
                      <button
                        type="button"
                        onClick={() => applyPreset('organs')}
                        className="px-2 py-1 rounded border border-slate-200 dark:border-slate-700 text-[11px] hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
                      >
                        Organs
                      </button>
                      <button
                        type="button"
                        onClick={() => applyPreset('neuro_skel')}
                        className="px-2 py-1 rounded border border-slate-200 dark:border-slate-700 text-[11px] hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
                      >
                        Skeleton+Nerves
                      </button>
                      <button
                        type="button"
                        onClick={() => applyPreset('cardio_resp')}
                        className="px-2 py-1 rounded border border-slate-200 dark:border-slate-700 text-[11px] hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
                      >
                        Heart+Lungs
                      </button>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5">
                    {ANATOMY_LAYERS.map((l) => (
                      <button
                        key={l.id}
                        type="button"
                        onClick={() => toggleLayer(l.id)}
                        title={l.summary}
                        className={`flex items-center gap-2 px-2.5 py-2 rounded-lg border text-xs font-medium transition-colors cursor-pointer ${
                          layerVis[l.id]
                            ? 'border-cyan-500/70 bg-cyan-500/10 text-slate-900 dark:text-white'
                            : 'border-slate-200 dark:border-slate-800 text-slate-400 line-through'
                        }`}
                      >
                        <span
                          className="w-2.5 h-2.5 rounded-full shrink-0"
                          style={{backgroundColor: l.color, opacity: layerVis[l.id] ? 1 : 0.35}}
                        />
                        <span className="truncate">{l.label}</span>
                      </button>
                    ))}
                  </div>

                  {layerVis.skin && (
                    <label className="flex items-center justify-between gap-3 pt-1 text-xs text-slate-600 dark:text-slate-400">
                      <span>External skin opacity</span>
                      <input
                        type="range"
                        min={0.05}
                        max={0.85}
                        step={0.02}
                        value={skinOpacity}
                        onChange={(e) => setSkinOpacity(Number(e.target.value))}
                        className="flex-1 max-w-[180px] accent-cyan-500 cursor-pointer"
                      />
                      <span className="font-mono tabular-nums w-9 text-right">
                        {Math.round(skinOpacity * 100)}%
                      </span>
                    </label>
                  )}

                  <p className="text-[11px] text-slate-500 dark:text-slate-400">
                    Self-contained procedural 3D educational layers for offline use. Use{' '}
                    <strong>Load .GLB</strong> to inspect your own licensed anatomical scans locally.
                  </p>
                </div>
              )}

              {/* Selected Organ Details */}
              <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0D1526] p-5 space-y-3.5">
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      {BODY_SYSTEMS.find((s) => s.id === selected.systemId)?.name} System
                    </p>
                    <h2 className="mt-0.5 font-display text-2xl font-bold text-slate-900 dark:text-white">
                      {selected.name}
                    </h2>
                  </div>
                  <div className="flex items-center gap-2">
                    {selected.id === 'heart' && canUse3D && (
                      <button
                        type="button"
                        onClick={() => setActiveTab('heart3d')}
                        className="inline-flex items-center gap-1.5 min-h-[34px] px-3 rounded-lg bg-rose-600 text-white text-xs font-semibold hover:bg-rose-500 cursor-pointer"
                      >
                        <Heart className="w-3.5 h-3.5" /> Open Cutaway Heart
                      </button>
                    )}
                    <span
                      className="w-3.5 h-3.5 rounded-full shrink-0"
                      style={{backgroundColor: selected.color}}
                      aria-hidden="true"
                    />
                  </div>
                </div>

                <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
                  {selected.summary}
                </p>

                <div className="text-sm">
                  <p className="text-xs text-slate-500 dark:text-slate-400">Anatomical Location</p>
                  <p className="mt-0.5 text-slate-800 dark:text-slate-200">{selected.location}</p>
                </div>

                <div>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mb-1">Primary Functions</p>
                  <ul className="list-disc pl-5 space-y-1 text-sm text-slate-700 dark:text-slate-300">
                    {selected.functions.map((f) => (
                      <li key={f}>{f}</li>
                    ))}
                  </ul>
                </div>

                <div className="rounded-lg bg-slate-50 dark:bg-slate-900/70 border border-slate-200 dark:border-slate-800 p-3 text-sm">
                  <span className="font-semibold text-cyan-600 dark:text-cyan-400">Did you know? </span>
                  <span className="text-slate-700 dark:text-slate-300">{selected.fact}</span>
                </div>
              </div>

              {/* Searchable Organ List */}
              <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0D1526] p-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-3">
                  <h3 className="font-display text-sm font-semibold text-slate-900 dark:text-white">
                    Explore Organs
                  </h3>
                  <input
                    type="search"
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    placeholder="Filter organs..."
                    className="min-h-[36px] px-3 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-xs text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-cyan-500/40"
                  />
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-1.5">
                  {filteredOrgans.map((organ) => (
                    <button
                      key={organ.id}
                      type="button"
                      onClick={() => handleSelect(organ)}
                      className={`flex items-center gap-2 min-h-[38px] px-2.5 rounded-lg border text-left text-xs font-medium transition-colors cursor-pointer ${
                        selected.id === organ.id
                          ? 'border-cyan-500 bg-cyan-500/10 text-cyan-700 dark:text-cyan-300'
                          : 'border-slate-200 dark:border-slate-800 hover:border-slate-400 text-slate-700 dark:text-slate-300'
                      }`}
                    >
                      <span
                        className="w-2 h-2 rounded-full shrink-0"
                        style={{backgroundColor: organ.color}}
                        aria-hidden="true"
                      />
                      <span className="truncate">{organ.name}</span>
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
};
