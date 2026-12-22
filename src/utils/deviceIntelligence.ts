import type {DeviceCapabilities, PerformanceMode, ResolvedPerformanceMode} from '../types';

let cachedCapabilities: DeviceCapabilities | null = null;

function probeWebGL(): {
  hasWebGL: boolean;
  hasWebGL2: boolean;
  isSoftwareGl: boolean;
  gpuName: string;
} {
  if (typeof document === 'undefined') {
    return {hasWebGL: false, hasWebGL2: false, isSoftwareGl: true, gpuName: 'Unavailable'};
  }
  try {
    const canvas = document.createElement('canvas');
    let gl: WebGLRenderingContext | WebGL2RenderingContext | null = null;
    let hasWebGL2 = false;
    try {
      gl = canvas.getContext('webgl2', {failIfMajorPerformanceCaveat: false});
      if (gl) hasWebGL2 = true;
    } catch {
      gl = null;
    }
    if (!gl) {
      gl =
        (canvas.getContext('webgl') as WebGLRenderingContext | null) ||
        (canvas.getContext('experimental-webgl') as WebGLRenderingContext | null);
    }
    if (!gl) {
      return {hasWebGL: false, hasWebGL2: false, isSoftwareGl: true, gpuName: 'No WebGL'};
    }
    let gpuName = 'Hardware GPU';
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    if (ext) {
      gpuName = String(gl.getParameter(ext.UNMASKED_RENDERER_WEBGL) || 'WebGL GPU');
    } else {
      gpuName = String(gl.getParameter(gl.RENDERER) || 'WebGL GPU');
    }
    const isSoftwareGl = /SwiftShader|llvmpipe|softpipe|Software|Basic Render|ANGLE.*SwiftShader/i.test(
      gpuName,
    );
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return {hasWebGL: true, hasWebGL2, isSoftwareGl, gpuName};
  } catch {
    return {hasWebGL: false, hasWebGL2: false, isSoftwareGl: true, gpuName: 'WebGL blocked'};
  }
}

export function detectDeviceCapabilities(forceRefresh = false): DeviceCapabilities {
  if (cachedCapabilities && !forceRefresh) {
    return cachedCapabilities;
  }

  const nav = typeof navigator !== 'undefined' ? navigator : null;
  const win = typeof window !== 'undefined' ? window : null;

  const cpuCores = nav?.hardwareConcurrency || 4;
  const deviceMemoryGB =
    nav && 'deviceMemory' in nav && typeof (nav as {deviceMemory?: number}).deviceMemory === 'number'
      ? (nav as {deviceMemory: number}).deviceMemory
      : null;

  const conn =
    nav && 'connection' in nav
      ? (nav as {connection?: {effectiveType?: string; saveData?: boolean}}).connection
      : undefined;
  const connectionType = conn?.effectiveType || 'unknown';
  const saveData = Boolean(conn?.saveData);

  const prefersReducedMotion = Boolean(
    win?.matchMedia && win.matchMedia('(prefers-reduced-motion: reduce)').matches,
  );

  const webgl = probeWebGL();
  const screenWidth = win?.screen?.width || 1280;
  const screenHeight = win?.screen?.height || 720;
  const pixelRatio = win?.devicePixelRatio || 1;

  let recommendedMode: ResolvedPerformanceMode = 'balanced';
  let reason = 'Balanced 3D rendering selected for mid-range hardware.';

  if (
    !webgl.hasWebGL ||
    webgl.isSoftwareGl ||
    saveData ||
    prefersReducedMotion ||
    (deviceMemoryGB !== null && deviceMemoryGB <= 3) ||
    cpuCores <= 2 ||
    connectionType === 'slow-2g' ||
    connectionType === '2g'
  ) {
    recommendedMode = 'eco';
    if (!webgl.hasWebGL) {
      reason = 'Eco Mode selected because WebGL is unavailable; lightweight 2D fallbacks are active.';
    } else if (deviceMemoryGB !== null && deviceMemoryGB <= 3) {
      reason = `Eco Mode selected for ${deviceMemoryGB} GB RAM profile to preserve stability and battery.`;
    } else if (cpuCores <= 2) {
      reason = `Eco Mode selected for ${cpuCores}-core processor.`;
    } else if (saveData || connectionType === 'slow-2g' || connectionType === '2g') {
      reason = 'Eco Mode selected for data-saver or slow network connection.';
    } else if (prefersReducedMotion) {
      reason = 'Eco Mode selected to honor your reduced-motion preference.';
    } else {
      reason = 'Eco Mode selected because software graphics rendering was detected.';
    }
  } else if (
    webgl.hasWebGL2 &&
    !webgl.isSoftwareGl &&
    cpuCores >= 6 &&
    (deviceMemoryGB === null || deviceMemoryGB >= 6)
  ) {
    recommendedMode = 'ultra';
    reason = 'Ultra Mode enabled for capable multi-core hardware with WebGL 2 support.';
  }

  cachedCapabilities = {
    cpuCores,
    deviceMemoryGB,
    hasWebGL: webgl.hasWebGL,
    hasWebGL2: webgl.hasWebGL2,
    isSoftwareGl: webgl.isSoftwareGl,
    gpuName: webgl.gpuName,
    screenWidth,
    screenHeight,
    pixelRatio,
    connectionType,
    saveData,
    prefersReducedMotion,
    recommendedMode,
    reason,
  };

  return cachedCapabilities;
}

export function resolvePerformanceMode(
  preference: PerformanceMode,
  caps: DeviceCapabilities,
): ResolvedPerformanceMode {
  if (preference === 'auto') return caps.recommendedMode;
  if (!caps.hasWebGL && preference !== 'eco') return 'eco';
  if (preference === 'custom') return caps.hasWebGL ? 'ultra' : 'eco';
  return preference;
}

export interface EffectiveGraphics {
  textureWidth: number;
  sphereSegments: number;
  shadows: boolean;
  atmosphereEffects: boolean;
  antialias: boolean;
  particleDensity: number;
  pixelRatioCap: number;
}

export function getEffectiveGraphics(
  preference: PerformanceMode,
  resolved: ResolvedPerformanceMode,
  custom: Partial<{
    textureQuality: 'low' | 'medium' | 'high';
    shadows: boolean;
    atmosphereEffects: boolean;
    antialias: boolean;
    particleDensity: number;
    pixelRatioCap: number;
  }> | undefined,
  isSoftwareGl: boolean,
): EffectiveGraphics {
  const safeCustom = {
    textureQuality: (custom?.textureQuality === 'low' || custom?.textureQuality === 'medium' || custom?.textureQuality === 'high'
      ? custom.textureQuality
      : 'high') as 'low' | 'medium' | 'high',
    shadows: typeof custom?.shadows === 'boolean' ? custom.shadows : true,
    atmosphereEffects: typeof custom?.atmosphereEffects === 'boolean' ? custom.atmosphereEffects : true,
    antialias: typeof custom?.antialias === 'boolean' ? custom.antialias : true,
    particleDensity:
      typeof custom?.particleDensity === 'number' && Number.isFinite(custom.particleDensity)
        ? Math.max(0.25, Math.min(1.0, custom.particleDensity))
        : 1.0,
    pixelRatioCap:
      typeof custom?.pixelRatioCap === 'number' && Number.isFinite(custom.pixelRatioCap)
        ? Math.max(1.0, Math.min(2.0, custom.pixelRatioCap))
        : 2.0,
  };

  if (preference === 'custom') {
    const texMap = {low: 256, medium: 512, high: 512};
    return {
      textureWidth: texMap[safeCustom.textureQuality],
      sphereSegments: safeCustom.textureQuality === 'high' ? 64 : safeCustom.textureQuality === 'medium' ? 40 : 24,
      shadows: safeCustom.shadows && !isSoftwareGl,
      atmosphereEffects: safeCustom.atmosphereEffects,
      antialias: safeCustom.antialias && !isSoftwareGl,
      particleDensity: safeCustom.particleDensity,
      pixelRatioCap: isSoftwareGl ? 1 : safeCustom.pixelRatioCap,
    };
  }
  if (resolved === 'ultra') {
    return {
      textureWidth: 512,
      sphereSegments: 64,
      shadows: !isSoftwareGl,
      atmosphereEffects: true,
      antialias: !isSoftwareGl,
      particleDensity: 1.0,
      pixelRatioCap: isSoftwareGl ? 1 : 2.0,
    };
  }
  if (resolved === 'balanced') {
    return {
      textureWidth: 384,
      sphereSegments: 40,
      shadows: false,
      atmosphereEffects: true,
      antialias: !isSoftwareGl,
      particleDensity: 0.6,
      pixelRatioCap: isSoftwareGl ? 1 : 1.5,
    };
  }
  return {
    textureWidth: 256,
    sphereSegments: 24,
    shadows: false,
    atmosphereEffects: false,
    antialias: false,
    particleDensity: 0.25,
    pixelRatioCap: 1.0,
  };
}
