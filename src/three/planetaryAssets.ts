import * as THREE from 'three';

function hash3(x: number, y: number, z: number, seed: number): number {
  let n = Math.imul(x, 374761393) + Math.imul(y, 668265263) + Math.imul(z, 2147483647) + Math.imul(seed, 1442695041);
  n = (n ^ (n >>> 13)) >>> 0;
  n = Math.imul(n, 1274126177) >>> 0;
  return ((n ^ (n >>> 16)) >>> 0) / 4294967295;
}

function fade(t: number): number {
  return t * t * (3 - 2 * t);
}

function noise3(x: number, y: number, z: number, seed: number): number {
  const xi = Math.floor(x);
  const yi = Math.floor(y);
  const zi = Math.floor(z);
  const xf = fade(x - xi);
  const yf = fade(y - yi);
  const zf = fade(z - zi);

  const n000 = hash3(xi, yi, zi, seed);
  const n100 = hash3(xi + 1, yi, zi, seed);
  const n010 = hash3(xi, yi + 1, zi, seed);
  const n110 = hash3(xi + 1, yi + 1, zi, seed);
  const n001 = hash3(xi, yi, zi + 1, seed);
  const n101 = hash3(xi + 1, yi, zi + 1, seed);
  const n011 = hash3(xi, yi + 1, zi + 1, seed);
  const n111 = hash3(xi + 1, yi + 1, zi + 1, seed);

  const x00 = n000 + (n100 - n000) * xf;
  const x10 = n010 + (n110 - n010) * xf;
  const x01 = n001 + (n101 - n001) * xf;
  const x11 = n011 + (n111 - n011) * xf;

  const y0 = x00 + (x10 - x00) * yf;
  const y1 = x01 + (x11 - x01) * yf;
  return y0 + (y1 - y0) * zf;
}

function fbm3(x: number, y: number, z: number, seed: number, octaves = 4): number {
  let value = 0;
  let amp = 0.5;
  let freq = 1;
  let norm = 0;
  for (let i = 0; i < octaves; i++) {
    value += noise3(x * freq, y * freq, z * freq, seed + i * 17) * amp;
    norm += amp;
    amp *= 0.5;
    freq *= 2.05;
  }
  return value / norm;
}

function clampByte(v: number): number {
  return Math.max(0, Math.min(255, Math.round(v)));
}

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

export interface PlanetTextureSet {
  map: THREE.CanvasTexture;
  bumpMap: THREE.CanvasTexture;
  roughnessMap?: THREE.CanvasTexture;
  nightMap?: THREE.CanvasTexture;
  cloudMap?: THREE.CanvasTexture;
}

export function buildPlanetTextures(
  id: string,
  width: number,
  maxAnisotropy: number,
): PlanetTextureSet {
  const w = Math.max(256, Math.min(1024, width));
  const h = Math.round(w / 2);

  const albedoCanvas = document.createElement('canvas');
  albedoCanvas.width = w;
  albedoCanvas.height = h;
  const aCtx = albedoCanvas.getContext('2d')!;
  const aImg = aCtx.createImageData(w, h);
  const aData = aImg.data;

  const bumpCanvas = document.createElement('canvas');
  bumpCanvas.width = w;
  bumpCanvas.height = h;
  const bCtx = bumpCanvas.getContext('2d')!;
  const bImg = bCtx.createImageData(w, h);
  const bData = bImg.data;

  let roughCanvas: HTMLCanvasElement | undefined;
  let rCtx: CanvasRenderingContext2D | undefined;
  let rImg: ImageData | undefined;
  let rData: Uint8ClampedArray | undefined;

  let nightCanvas: HTMLCanvasElement | undefined;
  let nCtx: CanvasRenderingContext2D | undefined;
  let nImg: ImageData | undefined;
  let nData: Uint8ClampedArray | undefined;

  let cloudCanvas: HTMLCanvasElement | undefined;
  let cCtx: CanvasRenderingContext2D | undefined;
  let cImg: ImageData | undefined;
  let cData: Uint8ClampedArray | undefined;

  if (id === 'earth') {
    roughCanvas = document.createElement('canvas');
    roughCanvas.width = w;
    roughCanvas.height = h;
    rCtx = roughCanvas.getContext('2d')!;
    rImg = rCtx.createImageData(w, h);
    rData = rImg.data;

    nightCanvas = document.createElement('canvas');
    nightCanvas.width = w;
    nightCanvas.height = h;
    nCtx = nightCanvas.getContext('2d')!;
    nImg = nCtx.createImageData(w, h);
    nData = nImg.data;

    cloudCanvas = document.createElement('canvas');
    cloudCanvas.width = w;
    cloudCanvas.height = h;
    cCtx = cloudCanvas.getContext('2d')!;
    cImg = cCtx.createImageData(w, h);
    cData = cImg.data;
  }

  // Crater centers for rocky bodies
  const craters: {x: number; y: number; z: number; r: number}[] = [];
  if (id === 'mercury' || id === 'moon' || id === 'mars') {
    const count = id === 'mars' ? 24 : 42;
    for (let i = 0; i < count; i++) {
      const u = hash3(i, 1, 2, 91) * Math.PI * 2;
      const v = Math.acos(2 * hash3(i, 3, 4, 97) - 1);
      craters.push({
        x: Math.sin(v) * Math.cos(u),
        y: Math.cos(v),
        z: Math.sin(v) * Math.sin(u),
        r: id === 'mars' ? 0.08 + hash3(i, 5, 6, 101) * 0.16 : 0.06 + hash3(i, 5, 6, 101) * 0.22,
      });
    }
  }

  for (let y = 0; y < h; y++) {
    const v = (y + 0.5) / h;
    const phi = v * Math.PI;
    const sinPhi = Math.sin(phi);
    const ny = Math.cos(phi);
    const absLat = Math.abs(ny);

    for (let x = 0; x < w; x++) {
      const u = (x + 0.5) / w;
      const theta = u * Math.PI * 2;
      const nx = sinPhi * Math.cos(theta);
      const nz = sinPhi * Math.sin(theta);
      const idx = (y * w + x) * 4;

      let r = 128;
      let g = 128;
      let b = 128;
      let bump = 128;

      if (id === 'earth') {
        const cont = fbm3(nx * 1.9, ny * 1.9, nz * 1.9, 11, 5);
        const detail = fbm3(nx * 6.5, ny * 6.5, nz * 6.5, 29, 3);
        const moist = fbm3(nx * 2.8 + 4, ny * 2.8, nz * 2.8, 43, 3);
        const elev = cont + (detail - 0.5) * 0.22;
        const ice = absLat + (detail - 0.5) * 0.18 > 0.86;

        if (ice) {
          r = 228 + detail * 24;
          g = 236 + detail * 18;
          b = 246 + detail * 9;
          bump = 165;
          if (rData) { rData[idx] = rData[idx + 1] = rData[idx + 2] = 175; rData[idx + 3] = 255; }
        } else if (elev < 0.51) {
          const depth = Math.max(0, Math.min(1, elev / 0.51));
          r = lerp(6, 22, depth * depth);
          g = lerp(24, 92, depth);
          b = lerp(68, 165, depth);
          bump = 96;
          if (rData) { rData[idx] = rData[idx + 1] = rData[idx + 2] = 52; rData[idx + 3] = 255; }
        } else {
          const landH = Math.min(1, (elev - 0.51) / 0.34);
          if (landH > 0.68) {
            // Alpine rock & snow ridges
            const snow = Math.min(1, (landH - 0.68) / 0.25);
            r = lerp(110, 235, snow);
            g = lerp(104, 238, snow);
            b = lerp(96, 245, snow);
          } else if (moist < 0.46 && absLat < 0.58) {
            // Arid desert belts
            r = lerp(176, 146, landH);
            g = lerp(142, 118, landH);
            b = lerp(98, 80, landH);
          } else {
            // Forests & grasslands
            r = lerp(32, 86, moist * 0.5 + landH * 0.5);
            g = lerp(88, 128, moist * 0.7 + landH * 0.2);
            b = lerp(42, 54, landH);
          }
          bump = 128 + landH * 120;
          if (rData) { rData[idx] = rData[idx + 1] = rData[idx + 2] = 212; rData[idx + 3] = 255; }

          // City lights near coastal plains
          if (nData && landH < 0.32 && absLat < 0.72) {
            const urban = fbm3(nx * 14, ny * 14, nz * 14, 71, 2);
            const coastBonus = landH < 0.09 ? 0.14 : 0;
            const spark = Math.max(0, urban + coastBonus - 0.73) * 3.8;
            if (spark > 0.05) {
              const s = Math.min(1, spark);
              nData[idx] = clampByte(s * 255);
              nData[idx + 1] = clampByte(s * 204);
              nData[idx + 2] = clampByte(s * 112);
              nData[idx + 3] = 255;
            } else {
              nData[idx + 3] = 255;
            }
          }
        }
        if (nData && nData[idx + 3] === 0) nData[idx + 3] = 255;

        if (cData) {
          const swirl = fbm3(nx * 3.1 + Math.sin(ny * 4) * 0.45, ny * 4.5, nz * 3.1, 83, 4);
          const clouds = Math.max(0, (swirl - 0.49) * 2.7);
          const ca = Math.min(1, clouds);
          cData[idx] = 248;
          cData[idx + 1] = 251;
          cData[idx + 2] = 255;
          cData[idx + 3] = clampByte(ca * 235);
        }
      } else if (id === 'mars') {
        const terrain = fbm3(nx * 2.8, ny * 2.8, nz * 2.8, 31, 5);
        const ridge = fbm3(nx * 7.2, ny * 7.2, nz * 7.2, 47, 3);
        let cDepth = 0;
        for (let i = 0; i < craters.length; i++) {
          const c = craters[i];
          const d = Math.hypot(nx - c.x, ny - c.y, nz - c.z);
          if (d < c.r) cDepth += Math.cos((d / c.r) * Math.PI * 0.5) * 0.45;
        }
        const polar = absLat + (ridge - 0.5) * 0.12 > 0.91;
        if (polar) {
          r = 232; g = 224; b = 218;
          bump = 175;
        } else {
          // Valles Marineris inspired equatorial canyon band
          const canyon = Math.exp(-Math.pow((ny + 0.08) * 14, 2)) * Math.exp(-Math.pow((nx - 0.5) * 3.5, 2));
          const t = Math.max(0, Math.min(1, terrain + (ridge - 0.5) * 0.25 - cDepth - canyon * 0.4));
          r = lerp(98, 214, t);
          g = lerp(42, 114, t);
          b = lerp(26, 66, t);
          bump = t * 255;
        }
      } else if (id === 'jupiter') {
        const turb = fbm3(nx * 4.5, ny * 10.0, nz * 4.5, 53, 4);
        const band = Math.sin(ny * 26 + (turb - 0.5) * 2.8) * 0.5 + 0.5;
        const fine = Math.sin(ny * 64 + turb * 5.0) * 0.5 + 0.5;
        const mix = band * 0.7 + fine * 0.3;
        r = lerp(136, 224, mix);
        g = lerp(96, 198, mix);
        b = lerp(68, 162, mix);
        // Subtle Great Red Spot
        const dSpot = Math.hypot((u - 0.62) * 3.4, (v - 0.63) * 8.5);
        if (dSpot < 0.34) {
          const s = 1 - dSpot / 0.34;
          r = lerp(r, 194, s * 0.85);
          g = lerp(g, 82, s * 0.85);
          b = lerp(b, 52, s * 0.85);
        }
        bump = 110 + mix * 45;
      } else if (id === 'saturn') {
        const turb = fbm3(nx * 3.2, ny * 12, nz * 3.2, 61, 3);
        const band = Math.sin(ny * 30 + (turb - 0.5) * 1.4) * 0.5 + 0.5;
        r = lerp(186, 232, band);
        g = lerp(164, 212, band);
        b = lerp(120, 164, band);
        if (absLat > 0.78) {
          const p = (absLat - 0.78) / 0.22;
          r = lerp(r, 134, p * 0.45);
          g = lerp(g, 148, p * 0.45);
          b = lerp(b, 138, p * 0.35);
        }
        bump = 120 + band * 25;
      } else if (id === 'venus') {
        const swirl = fbm3(nx * 3.0 + Math.sin(ny * 5) * 0.8, ny * 6.0, nz * 3.0, 23, 5);
        r = lerp(186, 238, swirl);
        g = lerp(142, 206, swirl);
        b = lerp(74, 138, swirl);
        bump = 115 + swirl * 40;
      } else if (id === 'mercury' || id === 'moon') {
        const base = fbm3(nx * 3.5, ny * 3.5, nz * 3.5, id === 'moon' ? 7 : 19, 4);
        let cDepth = 0;
        let rim = 0;
        for (let i = 0; i < craters.length; i++) {
          const c = craters[i];
          const d = Math.hypot(nx - c.x, ny - c.y, nz - c.z);
          if (d < c.r) {
            cDepth += Math.cos((d / c.r) * Math.PI * 0.5) * 0.38;
          } else if (d < c.r * 1.18) {
            rim += (1 - (d - c.r) / (c.r * 0.18)) * 0.18;
          }
        }
        const maria = id === 'moon' && base < 0.44 ? -0.2 : 0;
        const val = Math.max(0, Math.min(1, base + maria - cDepth + rim));
        const tint = id === 'mercury' ? [12, 6, -4] : [0, 0, 6];
        r = lerp(62, 198, val) + tint[0];
        g = lerp(60, 194, val) + tint[1];
        b = lerp(58, 192, val) + tint[2];
        bump = val * 255;
      } else if (id === 'uranus') {
        const band = fbm3(nx * 2, ny * 8, nz * 2, 13, 3) * 0.3 + (Math.sin(ny * 10) * 0.5 + 0.5) * 0.7;
        r = lerp(128, 186, band);
        g = lerp(212, 238, band);
        b = lerp(224, 242, band);
        bump = 126 + band * 12;
      } else if (id === 'neptune') {
        const turb = fbm3(nx * 3.5, ny * 9, nz * 3.5, 41, 4);
        const band = Math.sin(ny * 20 + turb * 2.2) * 0.5 + 0.5;
        r = lerp(28, 66, band);
        g = lerp(64, 128, band);
        b = lerp(164, 242, band);
        const streak = fbm3(nx * 9, ny * 18, nz * 9, 59, 2);
        if (streak > 0.76) {
          r = lerp(r, 190, 0.5);
          g = lerp(g, 224, 0.5);
          b = lerp(b, 255, 0.5);
        }
        bump = 122 + band * 22;
      }

      aData[idx] = clampByte(r);
      aData[idx + 1] = clampByte(g);
      aData[idx + 2] = clampByte(b);
      aData[idx + 3] = 255;

      const bv = clampByte(bump);
      bData[idx] = bData[idx + 1] = bData[idx + 2] = bv;
      bData[idx + 3] = 255;
    }
  }

  aCtx.putImageData(aImg, 0, 0);
  bCtx.putImageData(bImg, 0, 0);

  const map = new THREE.CanvasTexture(albedoCanvas);
  map.colorSpace = THREE.SRGBColorSpace;
  map.anisotropy = maxAnisotropy;

  const bumpMap = new THREE.CanvasTexture(bumpCanvas);
  bumpMap.anisotropy = maxAnisotropy;

  const out: PlanetTextureSet = {map, bumpMap};

  if (roughCanvas && rCtx && rImg) {
    rCtx.putImageData(rImg, 0, 0);
    const rt = new THREE.CanvasTexture(roughCanvas);
    rt.anisotropy = maxAnisotropy;
    out.roughnessMap = rt;
  }
  if (nightCanvas && nCtx && nImg) {
    nCtx.putImageData(nImg, 0, 0);
    const nt = new THREE.CanvasTexture(nightCanvas);
    nt.colorSpace = THREE.SRGBColorSpace;
    nt.anisotropy = maxAnisotropy;
    out.nightMap = nt;
  }
  if (cloudCanvas && cCtx && cImg) {
    cCtx.putImageData(cImg, 0, 0);
    const ct = new THREE.CanvasTexture(cloudCanvas);
    ct.colorSpace = THREE.SRGBColorSpace;
    ct.anisotropy = maxAnisotropy;
    out.cloudMap = ct;
  }

  return out;
}

export function buildSaturnRingTexture(isUranus = false): THREE.CanvasTexture {
  const w = 512;
  const h = 32;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;
  const img = ctx.createImageData(w, h);
  const d = img.data;

  for (let x = 0; x < w; x++) {
    const t = x / (w - 1); // 0 = inner edge, 1 = outer edge
    let r = 218;
    let g = 200;
    let b = 166;
    let alpha = 0;

    if (isUranus) {
      const band = Math.sin(t * 70) * 0.5 + 0.5;
      r = 168; g = 224; b = 236;
      alpha = t > 0.08 && t < 0.94 ? (0.14 + band * 0.22) * Math.sin(t * Math.PI) : 0;
    } else {
      const fine = Math.sin(t * 190) * 0.5 + 0.5;
      const med = Math.sin(t * 58) * 0.5 + 0.5;
      const density = 0.45 + med * 0.35 + fine * 0.2;

      if (t < 0.06 || t > 0.98) {
        alpha = 0;
      } else if (t > 0.59 && t < 0.65) {
        // Cassini Division
        alpha = 0.05;
      } else if (t > 0.87 && t < 0.89) {
        // Encke Gap
        alpha = 0.1;
      } else if (t < 0.24) {
        // C Ring (dusky inner ring)
        r = 148; g = 136; b = 118;
        alpha = density * 0.38;
      } else if (t < 0.59) {
        // B Ring (bright dense icy bands)
        r = lerp(196, 240, fine);
        g = lerp(180, 224, fine);
        b = lerp(146, 188, fine);
        alpha = Math.min(0.95, density * 0.92);
      } else {
        // A Ring
        r = lerp(176, 218, med);
        g = lerp(164, 206, med);
        b = lerp(144, 182, med);
        alpha = density * 0.68;
      }
    }

    for (let y = 0; y < h; y++) {
      const idx = (y * w + x) * 4;
      d[idx] = clampByte(r);
      d[idx + 1] = clampByte(g);
      d[idx + 2] = clampByte(b);
      d[idx + 3] = clampByte(alpha * 255);
    }
  }
  ctx.putImageData(img, 0, 0);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function buildDeepSpaceTexture(width = 1024): THREE.CanvasTexture {
  const w = Math.max(512, Math.min(1024, width));
  const h = Math.round(w / 2);
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;
  const img = ctx.createImageData(w, h);
  const d = img.data;

  for (let y = 0; y < h; y++) {
    const phi = ((y + 0.5) / h) * Math.PI;
    const sinPhi = Math.sin(phi);
    const ny = Math.cos(phi);
    for (let x = 0; x < w; x++) {
      const theta = ((x + 0.5) / w) * Math.PI * 2;
      const nx = sinPhi * Math.cos(theta);
      const nz = sinPhi * Math.sin(theta);

      // Tilted Milky Way band
      const bandCoord = ny * 0.86 + nx * 0.5;
      const galaxy = Math.exp(-Math.pow(bandCoord * 3.4, 2));
      const dust = fbm3(nx * 3.8, ny * 3.8, nz * 3.8, 127, 4);
      const neb = fbm3(nx * 2.2 + 5, ny * 2.2, nz * 2.2, 139, 3);

      const glow = galaxy * dust;
      const r = 3 + glow * 26 + Math.max(0, neb - 0.55) * galaxy * 34;
      const g = 6 + glow * 32 + Math.max(0, neb - 0.5) * galaxy * 24;
      const b = 12 + glow * 58 + Math.max(0, dust - 0.45) * 18;

      const idx = (y * w + x) * 4;
      d[idx] = clampByte(r);
      d[idx + 1] = clampByte(g);
      d[idx + 2] = clampByte(b);
      d[idx + 3] = 255;
    }
  }
  ctx.putImageData(img, 0, 0);

  // Subtle colored foreground stars on sky texture
  for (let i = 0; i < 650; i++) {
    const sx = hash3(i, 1, 9, 201) * w;
    const sy = hash3(i, 2, 7, 211) * h;
    const size = hash3(i, 3, 5, 223) > 0.94 ? 1.8 : 0.9;
    const temp = hash3(i, 4, 8, 229);
    ctx.fillStyle =
      temp < 0.2 ? 'rgba(186,230,253,0.9)' : temp > 0.82 ? 'rgba(254,240,138,0.88)' : 'rgba(241,245,249,0.85)';
    ctx.beginPath();
    ctx.arc(sx, sy, size, 0, Math.PI * 2);
    ctx.fill();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createAtmosphereMaterial(colorHex: string, intensity = 0.72, power = 3.2): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    uniforms: {
      glowColor: {value: new THREE.Color(colorHex)},
      intensity: {value: intensity},
      power: {value: power},
    },
    vertexShader: `
      varying vec3 vNormal;
      varying vec3 vViewPos;
      void main() {
        vNormal = normalize(normalMatrix * normal);
        vec4 mv = modelViewMatrix * vec4(position, 1.0);
        vViewPos = -mv.xyz;
        gl_Position = projectionMatrix * mv;
      }
    `,
    fragmentShader: `
      uniform vec3 glowColor;
      uniform float intensity;
      uniform float power;
      varying vec3 vNormal;
      varying vec3 vViewPos;
      void main() {
        vec3 viewDir = normalize(vViewPos);
        float rim = pow(clamp(1.0 - max(0.0, dot(viewDir, vNormal)), 0.0, 1.0), power);
        gl_FragColor = vec4(glowColor, rim * intensity);
      }
    `,
    blending: THREE.AdditiveBlending,
    side: THREE.FrontSide,
    transparent: true,
    depthWrite: false,
  });
}

export function createSunMaterial(): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    uniforms: {
      time: {value: 0},
    },
    vertexShader: `
      varying vec3 vPos;
      varying vec3 vNormal;
      varying vec3 vViewPos;
      void main() {
        vPos = position;
        vNormal = normalize(normalMatrix * normal);
        vec4 mv = modelViewMatrix * vec4(position, 1.0);
        vViewPos = -mv.xyz;
        gl_Position = projectionMatrix * mv;
      }
    `,
    fragmentShader: `
      uniform float time;
      varying vec3 vPos;
      varying vec3 vNormal;
      varying vec3 vViewPos;

      float hash(vec3 p) {
        p = fract(p * 0.3183099 + 0.1);
        p *= 17.0;
        return fract(p.x * p.y * p.z * (p.x + p.y + p.z));
      }

      float noise(vec3 x) {
        vec3 i = floor(x);
        vec3 f = fract(x);
        f = f * f * (3.0 - 2.0 * f);
        return mix(
          mix(mix(hash(i + vec3(0,0,0)), hash(i + vec3(1,0,0)), f.x),
              mix(hash(i + vec3(0,1,0)), hash(i + vec3(1,1,0)), f.x), f.y),
          mix(mix(hash(i + vec3(0,0,1)), hash(i + vec3(1,0,1)), f.x),
              mix(hash(i + vec3(0,1,1)), hash(i + vec3(1,1,1)), f.x), f.y),
          f.z
        );
      }

      void main() {
        vec3 p = normalize(vPos) * 5.0 + vec3(time * 0.12, -time * 0.08, time * 0.05);
        float gran = noise(p) * 0.55 + noise(p * 2.4 - time * 0.15) * 0.3 + noise(p * 5.0) * 0.15;
        vec3 dark = vec3(0.85, 0.24, 0.02);
        vec3 mid = vec3(1.0, 0.62, 0.08);
        vec3 bright = vec3(1.0, 0.96, 0.72);
        vec3 col = mix(dark, mid, smoothstep(0.25, 0.62, gran));
        col = mix(col, bright, smoothstep(0.62, 0.92, gran));
        float rim = 1.0 - max(0.0, dot(normalize(vViewPos), vNormal));
        col += vec3(1.0, 0.55, 0.15) * pow(rim, 2.2) * 0.7;
        gl_FragColor = vec4(col, 1.0);
      }
    `,
  });
}

export function createEarthShaderMaterial(
  dayMap: THREE.Texture,
  nightMap: THREE.Texture,
  cloudMap: THREE.Texture,
): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    uniforms: {
      dayMap: {value: dayMap},
      nightMap: {value: nightMap},
      cloudMap: {value: cloudMap},
      sunPos: {value: new THREE.Vector3(0, 0, 0)},
      cloudOffset: {value: 0},
    },
    vertexShader: `
      varying vec2 vUv;
      varying vec3 vWorldPos;
      varying vec3 vWorldNormal;
      void main() {
        vUv = uv;
        vec4 wp = modelMatrix * vec4(position, 1.0);
        vWorldPos = wp.xyz;
        vWorldNormal = normalize(mat3(modelMatrix) * normal);
        gl_Position = projectionMatrix * viewMatrix * wp;
      }
    `,
    fragmentShader: `
      uniform sampler2D dayMap;
      uniform sampler2D nightMap;
      uniform sampler2D cloudMap;
      uniform vec3 sunPos;
      uniform float cloudOffset;
      varying vec2 vUv;
      varying vec3 vWorldPos;
      varying vec3 vWorldNormal;

      void main() {
        vec3 N = normalize(vWorldNormal);
        vec3 L = normalize(sunPos - vWorldPos);
        vec3 V = normalize(cameraPosition - vWorldPos);
        float ndl = dot(N, L);
        float dayFactor = smoothstep(-0.18, 0.25, ndl);

        vec3 dayCol = texture2D(dayMap, vUv).rgb;
        vec3 nightLights = texture2D(nightMap, vUv).rgb;
        vec2 cUv = vec2(fract(vUv.x + cloudOffset), vUv.y);
        float clouds = texture2D(cloudMap, cUv).a;

        // Ocean specular glint
        float oceanMask = step(dayCol.r + dayCol.g * 0.4, dayCol.b * 1.15);
        vec3 H = normalize(L + V);
        float spec = pow(max(dot(N, H), 0.0), 42.0) * oceanMask * dayFactor * 0.55;

        vec3 litDay = dayCol * (0.06 + max(ndl, 0.0) * 1.18) + vec3(0.85, 0.94, 1.0) * spec;
        vec3 cloudLit = vec3(0.95, 0.97, 1.0) * (0.05 + max(ndl, 0.0) * 1.05);
        litDay = mix(litDay, cloudLit, clouds * 0.72);

        vec3 darkSide = dayCol * 0.04 + nightLights * (1.0 - clouds * 0.5) * 1.45;
        vec3 color = mix(darkSide, litDay, dayFactor);

        // Subtle atmospheric Rayleigh rim
        float rim = pow(clamp(1.0 - max(dot(N, V), 0.0), 0.0, 1.0), 3.2);
        color += vec3(0.24, 0.62, 1.0) * rim * (0.28 + 0.58 * dayFactor);

        gl_FragColor = vec4(color, 1.0);
      }
    `,
  });
}
