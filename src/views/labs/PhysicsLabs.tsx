import React, {useEffect, useMemo, useRef, useState} from 'react';
import {Play, Pause, RotateCcw, Volume2} from 'lucide-react';
import {playTone} from '../../utils/sound';

// 1. Gravity & Free Fall Lab
export const GravityLab: React.FC<{resetKey: number}> = ({resetKey}) => {
  const [gravity, setGravity] = useState(9.81);
  const [heightM, setHeightM] = useState(40);
  const [running, setRunning] = useState(false);
  const [elapsed, setElapsed] = useState(0);

  useEffect(() => {
    setRunning(false);
    setElapsed(0);
  }, [resetKey, heightM, gravity]);

  useEffect(() => {
    if (!running) return;
    const tTotal = Math.sqrt((2 * heightM) / gravity);
    let raf = 0;
    const start = performance.now() - elapsed * 1000;
    const tick = (now: number) => {
      if (document.hidden) {
        raf = requestAnimationFrame(tick);
        return;
      }
      const t = (now - start) / 1000;
      if (t >= tTotal) {
        setElapsed(tTotal);
        setRunning(false);
        return;
      }
      setElapsed(t);
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [running, heightM, gravity]);

  const fallen = Math.min(heightM, 0.5 * gravity * elapsed * elapsed);
  const currentY = Math.max(0, heightM - fallen);
  const velocity = gravity * elapsed;
  const totalTime = Math.sqrt((2 * heightM) / gravity);
  const pct = (fallen / heightM) * 100;

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-center">
      <div className="relative h-64 rounded-xl bg-slate-950 border border-slate-800 overflow-hidden flex justify-center">
        <div className="absolute left-3 top-2 bottom-4 flex flex-col justify-between text-[11px] font-mono text-slate-500">
          <span>{heightM} m</span>
          <span>{(heightM / 2).toFixed(0)} m</span>
          <span>0 m</span>
        </div>
        <div className="absolute left-14 right-6 bottom-4 h-1 bg-slate-700" />
        <div
          className="absolute w-7 h-7 rounded-full bg-cyan-400 border-2 border-white shadow-lg"
          style={{top: `calc(16px + ${pct * 0.72}%)`}}
        />
      </div>
      <div className="space-y-4">
        <div className="flex flex-wrap gap-2">
          {[
            {name: 'Moon', g: 1.62},
            {name: 'Mars', g: 3.72},
            {name: 'Earth', g: 9.81},
            {name: 'Jupiter', g: 24.79},
          ].map((env) => (
            <button
              key={env.name}
              type="button"
              onClick={() => setGravity(env.g)}
              className={`min-h-[36px] px-3 rounded-lg text-xs font-medium border cursor-pointer ${
                gravity === env.g
                  ? 'border-cyan-500 bg-cyan-500/15 text-cyan-600 dark:text-cyan-300'
                  : 'border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-300'
              }`}
            >
              {env.name} ({env.g} m/s²)
            </button>
          ))}
        </div>
        <label className="block text-sm">
          <div className="flex justify-between mb-1">
            <span>Drop Height</span>
            <span className="font-mono tabular-nums">{heightM} m</span>
          </div>
          <input type="range" min={10} max={100} value={heightM} onChange={(e) => setHeightM(Number(e.target.value))} className="nova-slider w-full" />
        </label>
        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => {
              if (elapsed >= totalTime) setElapsed(0);
              setRunning((r) => !r);
            }}
            className="inline-flex items-center gap-1.5 min-h-[40px] px-4 rounded-lg bg-cyan-600 hover:bg-cyan-500 text-white text-sm font-medium cursor-pointer"
          >
            {running ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
            {running ? 'Pause' : 'Drop Object'}
          </button>
          <button
            type="button"
            onClick={() => {setRunning(false); setElapsed(0);}}
            className="inline-flex items-center gap-1.5 min-h-[40px] px-3 rounded-lg border border-slate-300 dark:border-slate-700 text-sm cursor-pointer"
          >
            <RotateCcw className="w-4 h-4" /> Reset
          </button>
        </div>
        <div className="grid grid-cols-3 gap-2 pt-2 text-center font-mono text-xs tabular-nums">
          <div className="p-2 rounded-lg bg-slate-100 dark:bg-slate-900">
            <p className="text-slate-500">Time</p>
            <p className="text-sm font-semibold text-slate-900 dark:text-white">{elapsed.toFixed(2)} s</p>
          </div>
          <div className="p-2 rounded-lg bg-slate-100 dark:bg-slate-900">
            <p className="text-slate-500">Height</p>
            <p className="text-sm font-semibold text-slate-900 dark:text-white">{currentY.toFixed(1)} m</p>
          </div>
          <div className="p-2 rounded-lg bg-slate-100 dark:bg-slate-900">
            <p className="text-slate-500">Speed</p>
            <p className="text-sm font-semibold text-cyan-600 dark:text-cyan-400">{velocity.toFixed(1)} m/s</p>
          </div>
        </div>
      </div>
    </div>
  );
};

// 2. Projectile Motion Lab
export const ProjectileLab: React.FC<{resetKey: number}> = ({resetKey}) => {
  const [speed, setSpeed] = useState(28);
  const [angle, setAngle] = useState(45);
  const [gravity, setGravity] = useState(9.81);

  useEffect(() => {
    setSpeed(28);
    setAngle(45);
    setGravity(9.81);
  }, [resetKey]);

  const rad = (angle * Math.PI) / 180;
  const vx = speed * Math.cos(rad);
  const vy = speed * Math.sin(rad);
  const flightTime = (2 * vy) / gravity;
  const maxHeight = (vy * vy) / (2 * gravity);
  const range = vx * flightTime;

  const points = useMemo(() => {
    const arr: string[] = [];
    const maxW = 140;
    const maxH = 80;
    for (let i = 0; i <= 40; i++) {
      const t = (flightTime * i) / 40;
      const x = vx * t;
      const y = vy * t - 0.5 * gravity * t * t;
      const sx = 24 + (x / maxW) * 352;
      const sy = 190 - (Math.max(0, y) / maxH) * 165;
      arr.push(`${sx.toFixed(1)},${sy.toFixed(1)}`);
    }
    return arr.join(' ');
  }, [vx, vy, gravity, flightTime]);

  return (
    <div className="space-y-4">
      <svg viewBox="0 0 400 215" className="w-full h-56 rounded-xl bg-slate-950 border border-slate-800">
        <line x1="24" y1="190" x2="380" y2="190" stroke="#334155" strokeWidth="2" />
        <line x1="24" y1="20" x2="24" y2="190" stroke="#334155" strokeWidth="2" />
        <polyline fill="none" stroke="#06B6D4" strokeWidth="3" points={points} />
        <circle cx="24" cy="190" r="5" fill="#F59E0B" />
        <text x="32" y="206" fill="#94A3B8" fontSize="10">0 m</text>
        <text x="350" y="206" fill="#94A3B8" fontSize="10">140 m</text>
      </svg>
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <label className="text-xs">
          <div className="flex justify-between mb-1"><span>Launch Speed</span><span className="font-mono">{speed} m/s</span></div>
          <input type="range" min={10} max={36} value={speed} onChange={(e) => setSpeed(Number(e.target.value))} className="nova-slider w-full" />
        </label>
        <label className="text-xs">
          <div className="flex justify-between mb-1"><span>Angle</span><span className="font-mono">{angle}°</span></div>
          <input type="range" min={10} max={85} value={angle} onChange={(e) => setAngle(Number(e.target.value))} className="nova-slider w-full" />
        </label>
        <label className="text-xs">
          <div className="flex justify-between mb-1"><span>Gravity</span><span className="font-mono">{gravity.toFixed(1)} m/s²</span></div>
          <input type="range" min={2} max={20} step={0.5} value={gravity} onChange={(e) => setGravity(Number(e.target.value))} className="nova-slider w-full" />
        </label>
      </div>
      <div className="grid grid-cols-3 gap-3 text-center font-mono text-xs tabular-nums">
        <div className="p-2.5 rounded-lg bg-slate-100 dark:bg-slate-900"><span className="text-slate-500 block">Range</span><strong>{range.toFixed(1)} m</strong></div>
        <div className="p-2.5 rounded-lg bg-slate-100 dark:bg-slate-900"><span className="text-slate-500 block">Peak Height</span><strong>{maxHeight.toFixed(1)} m</strong></div>
        <div className="p-2.5 rounded-lg bg-slate-100 dark:bg-slate-900"><span className="text-slate-500 block">Flight Time</span><strong>{flightTime.toFixed(2)} s</strong></div>
      </div>
    </div>
  );
};

// 3. Simple Pendulum Lab
export const PendulumLab: React.FC<{resetKey: number}> = ({resetKey}) => {
  const [lengthM, setLengthM] = useState(1.2);
  const [gravity, setGravity] = useState(9.81);
  const [theta, setTheta] = useState(0.5);
  const [running, setRunning] = useState(true);
  const tRef = useRef(0);

  useEffect(() => {
    tRef.current = 0;
    setLengthM(1.2);
    setGravity(9.81);
    setRunning(true);
  }, [resetKey]);

  useEffect(() => {
    if (!running) return;
    let raf = 0;
    let last = performance.now();
    const omega = Math.sqrt(gravity / lengthM);
    const tick = (now: number) => {
      const dt = Math.min(0.04, (now - last) / 1000);
      last = now;
      if (!document.hidden) {
        tRef.current += dt;
        setTheta(0.55 * Math.cos(omega * tRef.current));
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [running, lengthM, gravity]);

  const period = 2 * Math.PI * Math.sqrt(lengthM / gravity);
  const pxLen = 70 + lengthM * 55;
  const bx = 200 + Math.sin(theta) * pxLen;
  const by = 24 + Math.cos(theta) * pxLen;

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-center">
      <svg viewBox="0 0 400 220" className="w-full h-56 rounded-xl bg-slate-950 border border-slate-800">
        <line x1="120" y1="24" x2="280" y2="24" stroke="#475569" strokeWidth="4" />
        <line x1="200" y1="24" x2={bx} y2={by} stroke="#94A3B8" strokeWidth="2.5" />
        <circle cx={bx} cy={by} r="14" fill="#06B6D4" stroke="#E0F2FE" strokeWidth="2" />
      </svg>
      <div className="space-y-4">
        <label className="block text-xs">
          <div className="flex justify-between mb-1"><span>String Length (L)</span><span className="font-mono">{lengthM.toFixed(2)} m</span></div>
          <input type="range" min={0.4} max={2.2} step={0.1} value={lengthM} onChange={(e) => setLengthM(Number(e.target.value))} className="nova-slider w-full" />
        </label>
        <label className="block text-xs">
          <div className="flex justify-between mb-1"><span>Gravity (g)</span><span className="font-mono">{gravity.toFixed(2)} m/s²</span></div>
          <input type="range" min={1.6} max={25} step={0.2} value={gravity} onChange={(e) => setGravity(Number(e.target.value))} className="nova-slider w-full" />
        </label>
        <div className="flex items-center justify-between p-3 rounded-lg bg-slate-100 dark:bg-slate-900 text-sm">
          <span>Period T = 2π√(L/g)</span>
          <strong className="font-mono text-cyan-600 dark:text-cyan-400 tabular-nums">{period.toFixed(2)} s</strong>
        </div>
        <button
          type="button"
          onClick={() => setRunning((r) => !r)}
          className="inline-flex items-center gap-1.5 min-h-[40px] px-4 rounded-lg bg-cyan-600 hover:bg-cyan-500 text-white text-sm font-medium cursor-pointer"
        >
          {running ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
          {running ? 'Pause Swing' : 'Resume Swing'}
        </button>
      </div>
    </div>
  );
};

// 4. Magnetism Field Lines Lab
export const MagnetismLab: React.FC<{resetKey: number}> = ({resetKey}) => {
  const [strength, setStrength] = useState(1.2);
  const [flipped, setFlipped] = useState(false);

  useEffect(() => {
    setStrength(1.2);
    setFlipped(false);
  }, [resetKey]);

  const arcs = [0.6, 1.0, 1.45, 1.95];

  return (
    <div className="space-y-4">
      <svg viewBox="0 0 400 220" className="w-full h-56 rounded-xl bg-slate-950 border border-slate-800">
        {arcs.map((a, i) => {
          const rx = 50 + a * 68 * Math.min(1.4, strength);
          const ry = 22 + a * 42 * Math.min(1.4, strength);
          return (
            <g key={i} fill="none" stroke="#38BDF8" strokeOpacity={0.35 + i * 0.12} strokeWidth="1.8">
              <ellipse cx="200" cy="110" rx={rx} ry={ry} />
            </g>
          );
        })}
        <rect x="130" y="90" width="70" height="40" rx="6" fill={flipped ? '#2563EB' : '#EF4444'} />
        <rect x="200" y="90" width="70" height="40" rx="6" fill={flipped ? '#EF4444' : '#2563EB'} />
        <text x="165" y="116" textAnchor="middle" fill="#FFFFFF" fontWeight="700" fontSize="16">{flipped ? 'S' : 'N'}</text>
        <text x="235" y="116" textAnchor="middle" fill="#FFFFFF" fontWeight="700" fontSize="16">{flipped ? 'N' : 'S'}</text>
        <text x="200" y="205" textAnchor="middle" fill="#94A3B8" fontSize="11">
          External field lines flow from North (N) pole to South (S) pole
        </text>
      </svg>
      <div className="flex flex-wrap items-center gap-4">
        <label className="flex-1 min-w-[200px] text-xs">
          <div className="flex justify-between mb-1"><span>Magnet Strength</span><span className="font-mono">{strength.toFixed(1)} T (rel.)</span></div>
          <input type="range" min={0.6} max={1.8} step={0.1} value={strength} onChange={(e) => setStrength(Number(e.target.value))} className="nova-slider w-full" />
        </label>
        <button
          type="button"
          onClick={() => setFlipped((f) => !f)}
          className="min-h-[40px] px-4 rounded-lg border border-slate-300 dark:border-slate-700 text-sm font-medium hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
        >
          Flip Polarity
        </button>
      </div>
    </div>
  );
};

// 5. Light Reflection & Refraction Lab
export const OpticsLab: React.FC<{resetKey: number}> = ({resetKey}) => {
  const [angleDeg, setAngleDeg] = useState(40);
  const [n2, setN2] = useState(1.5);

  useEffect(() => {
    setAngleDeg(40);
    setN2(1.5);
  }, [resetKey]);

  const rad1 = (angleDeg * Math.PI) / 180;
  const sin2 = Math.min(1, (1.0 * Math.sin(rad1)) / n2);
  const rad2 = Math.asin(sin2);
  const deg2 = (rad2 * 180) / Math.PI;

  const cx = 200;
  const cy = 110;
  const len = 100;
  const inX = cx - Math.sin(rad1) * len;
  const inY = cy - Math.cos(rad1) * len;
  const refX = cx + Math.sin(rad1) * len;
  const refY = cy - Math.cos(rad1) * len;
  const trX = cx + Math.sin(rad2) * len;
  const trY = cy + Math.cos(rad2) * len;

  return (
    <div className="space-y-4">
      <svg viewBox="0 0 400 220" className="w-full h-56 rounded-xl bg-slate-950 border border-slate-800">
        <rect x="0" y="110" width="400" height="110" fill="#0EA5E9" fillOpacity={0.14 + (n2 - 1) * 0.14} />
        <line x1="0" y1="110" x2="400" y2="110" stroke="#38BDF8" strokeWidth="1.5" />
        <line x1="200" y1="10" x2="200" y2="210" stroke="#475569" strokeDasharray="4 4" />
        <line x1={inX} y1={inY} x2={cx} y2={cy} stroke="#FDE047" strokeWidth="3" />
        <line x1={cx} y1={cy} x2={refX} y2={refY} stroke="#FDE047" strokeOpacity="0.45" strokeWidth="2" />
        <line x1={cx} y1={cy} x2={trX} y2={trY} stroke="#22D3EE" strokeWidth="3" />
        <text x="12" y="24" fill="#94A3B8" fontSize="11">Air (n₁ = 1.00)</text>
        <text x="12" y="132" fill="#7DD3FC" fontSize="11">Medium (n₂ = {n2.toFixed(2)})</text>
      </svg>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <label className="text-xs">
          <div className="flex justify-between mb-1"><span>Incidence Angle θ₁</span><span className="font-mono">{angleDeg}°</span></div>
          <input type="range" min={5} max={80} value={angleDeg} onChange={(e) => setAngleDeg(Number(e.target.value))} className="nova-slider w-full" />
        </label>
        <label className="text-xs">
          <div className="flex justify-between mb-1"><span>Medium Index (n₂)</span><span className="font-mono">{n2.toFixed(2)}</span></div>
          <input type="range" min={1.0} max={2.42} step={0.05} value={n2} onChange={(e) => setN2(Number(e.target.value))} className="nova-slider w-full" />
        </label>
      </div>
      <div className="flex flex-wrap gap-2 text-xs">
        {[{label: 'Air (1.00)', val: 1.0}, {label: 'Water (1.33)', val: 1.33}, {label: 'Glass (1.50)', val: 1.5}, {label: 'Diamond (2.42)', val: 2.42}].map((m) => (
          <button key={m.label} type="button" onClick={() => setN2(m.val)} className="px-2.5 py-1.5 rounded-md border border-slate-300 dark:border-slate-700 hover:border-cyan-500 cursor-pointer">{m.label}</button>
        ))}
      </div>
      <p className="text-sm font-mono text-slate-700 dark:text-slate-300 tabular-nums">
        Reflected θ = <strong>{angleDeg}°</strong> · Refracted θ₂ = <strong className="text-cyan-600 dark:text-cyan-400">{deg2.toFixed(1)}°</strong>
      </p>
    </div>
  );
};

// 6. Sound Waves Lab
export const SoundLab: React.FC<{resetKey: number; soundEnabled: boolean}> = ({resetKey, soundEnabled}) => {
  const [freq, setFreq] = useState(440);
  const [amp, setAmp] = useState(0.6);

  useEffect(() => {
    setFreq(440);
    setAmp(0.6);
  }, [resetKey]);

  const path = useMemo(() => {
    const cycles = (freq / 440) * 4;
    const pts: string[] = [];
    for (let x = 0; x <= 380; x += 4) {
      const y = 90 + Math.sin((x / 380) * cycles * Math.PI * 2) * (amp * 65);
      pts.push(`${x === 0 ? 'M' : 'L'}${x + 10},${y.toFixed(1)}`);
    }
    return pts.join(' ');
  }, [freq, amp]);

  const wavelengthM = 343 / freq;

  return (
    <div className="space-y-4">
      <svg viewBox="0 0 400 180" className="w-full h-48 rounded-xl bg-slate-950 border border-slate-800">
        <line x1="10" y1="90" x2="390" y2="90" stroke="#334155" strokeDasharray="4 4" />
        <path d={path} fill="none" stroke="#06B6D4" strokeWidth="2.8" />
      </svg>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <label className="text-xs">
          <div className="flex justify-between mb-1"><span>Frequency (Pitch)</span><span className="font-mono">{freq} Hz</span></div>
          <input type="range" min={160} max={1000} step={10} value={freq} onChange={(e) => setFreq(Number(e.target.value))} className="nova-slider w-full" />
        </label>
        <label className="text-xs">
          <div className="flex justify-between mb-1"><span>Amplitude (Volume)</span><span className="font-mono">{Math.round(amp * 100)}%</span></div>
          <input type="range" min={0.15} max={1} step={0.05} value={amp} onChange={(e) => setAmp(Number(e.target.value))} className="nova-slider w-full" />
        </label>
      </div>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm font-mono tabular-nums text-slate-700 dark:text-slate-300">
          Wavelength in air (v = 343 m/s): <strong className="text-cyan-600 dark:text-cyan-400">{wavelengthM.toFixed(2)} m</strong>
        </p>
        <button
          type="button"
          onClick={() => playTone(freq, 420, amp * 0.08, soundEnabled, 'sine')}
          className="inline-flex items-center gap-1.5 min-h-[38px] px-3.5 rounded-lg bg-cyan-600 hover:bg-cyan-500 text-white text-xs font-semibold cursor-pointer"
        >
          <Volume2 className="w-4 h-4" /> Play Tone
        </button>
      </div>
    </div>
  );
};

// 7. Simple Electrical Circuit (Ohm's Law)
export const CircuitLab: React.FC<{resetKey: number}> = ({resetKey}) => {
  const [voltage, setVoltage] = useState(9);
  const [resistance, setResistance] = useState(18);
  const [closed, setClosed] = useState(true);

  useEffect(() => {
    setVoltage(9);
    setResistance(18);
    setClosed(true);
  }, [resetKey]);

  const current = closed ? voltage / resistance : 0;
  const power = voltage * current;
  const glow = Math.min(1, power / 12);

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-center">
      <svg viewBox="0 0 360 220" className="w-full h-56 rounded-xl bg-slate-950 border border-slate-800">
        <rect x="55" y="45" width="250" height="130" rx="14" fill="none" stroke={closed ? '#22D3EE' : '#475569'} strokeWidth="4" />
        {/* Battery */}
        <rect x="38" y="88" width="34" height="44" rx="4" fill="#1E293B" stroke="#94A3B8" />
        <text x="55" y="114" textAnchor="middle" fill="#FDE047" fontSize="11" fontWeight="700">{voltage}V</text>
        {/* Bulb */}
        <circle cx="180" cy="45" r={18 + glow * 10} fill="#FDE047" fillOpacity={closed ? glow * 0.45 : 0} />
        <circle cx="180" cy="45" r="14" fill={closed ? '#FEF08A' : '#334155'} stroke="#E2E8F0" strokeWidth="2" />
        {/* Resistor */}
        <rect x="285" y="88" width="38" height="44" rx="4" fill="#1E293B" stroke="#818CF8" />
        <text x="304" y="114" textAnchor="middle" fill="#C7D2FE" fontSize="11" fontWeight="700">{resistance}Ω</text>
        {/* Switch */}
        <text x="180" y="196" textAnchor="middle" fill={closed ? '#34D399' : '#F87171'} fontSize="12" fontWeight="600">
          {closed ? 'Switch CLOSED · Current flowing' : 'Switch OPEN · No current'}
        </text>
      </svg>
      <div className="space-y-4">
        <label className="block text-xs">
          <div className="flex justify-between mb-1"><span>Voltage (V)</span><span className="font-mono">{voltage} V</span></div>
          <input type="range" min={1} max={24} value={voltage} onChange={(e) => setVoltage(Number(e.target.value))} className="nova-slider w-full" />
        </label>
        <label className="block text-xs">
          <div className="flex justify-between mb-1"><span>Resistance (R)</span><span className="font-mono">{resistance} Ω</span></div>
          <input type="range" min={3} max={100} value={resistance} onChange={(e) => setResistance(Number(e.target.value))} className="nova-slider w-full" />
        </label>
        <button
          type="button"
          onClick={() => setClosed((c) => !c)}
          className={`min-h-[40px] px-4 rounded-lg text-sm font-semibold cursor-pointer ${closed ? 'bg-emerald-600 text-white' : 'bg-slate-700 text-slate-200'}`}
        >
          {closed ? 'Open Switch' : 'Close Switch'}
        </button>
        <div className="grid grid-cols-2 gap-3 font-mono text-xs tabular-nums">
          <div className="p-3 rounded-lg bg-slate-100 dark:bg-slate-900">
            <span className="text-slate-500 block">Current (I = V/R)</span>
            <strong className="text-base text-cyan-600 dark:text-cyan-400">{current.toFixed(2)} A</strong>
          </div>
          <div className="p-3 rounded-lg bg-slate-100 dark:bg-slate-900">
            <span className="text-slate-500 block">Power (P = V·I)</span>
            <strong className="text-base text-amber-600 dark:text-amber-400">{power.toFixed(2)} W</strong>
          </div>
        </div>
      </div>
    </div>
  );
};

// 8. Energy Transformation Track
export const EnergyLab: React.FC<{resetKey: number}> = ({resetKey}) => {
  const [pos, setPos] = useState(10);
  useEffect(() => { setPos(10); }, [resetKey]);

  // Smooth hill profile: height normalized 0..1
  const heightAt = (x: number) => {
    const t = x / 100;
    return 0.5 + 0.42 * Math.cos(t * Math.PI * 2) * (1 - t * 0.25);
  };
  const h = heightAt(pos);
  const totalE = 100; // Joules normalized
  const pe = Math.round(h * totalE);
  const ke = Math.max(0, totalE - pe);
  const speed = Math.sqrt((2 * ke) / 1);

  const trackPoints = useMemo(() => {
    const pts: string[] = [];
    for (let x = 0; x <= 100; x += 2) {
      const sx = 20 + x * 3.6;
      const sy = 175 - heightAt(x) * 135;
      pts.push(`${sx.toFixed(1)},${sy.toFixed(1)}`);
    }
    return pts.join(' ');
  }, []);

  const cx = 20 + pos * 3.6;
  const cy = 175 - h * 135;

  return (
    <div className="space-y-4">
      <svg viewBox="0 0 400 195" className="w-full h-48 rounded-xl bg-slate-950 border border-slate-800">
        <polyline fill="none" stroke="#38BDF8" strokeWidth="3.5" points={trackPoints} />
        <circle cx={cx} cy={cy - 8} r="10" fill="#F59E0B" stroke="#FFFFFF" strokeWidth="2" />
      </svg>
      <label className="block text-xs">
        <div className="flex justify-between mb-1"><span>Track Position</span><span className="font-mono">{pos}%</span></div>
        <input type="range" min={0} max={100} value={pos} onChange={(e) => setPos(Number(e.target.value))} className="nova-slider w-full" />
      </label>
      <div className="space-y-2 text-xs font-mono tabular-nums">
        <div className="flex justify-between"><span>Potential Energy (PE)</span><span>{pe} J</span></div>
        <div className="h-3 rounded bg-slate-200 dark:bg-slate-800 overflow-hidden"><div className="h-full bg-indigo-500" style={{width: `${pe}%`}} /></div>
        <div className="flex justify-between"><span>Kinetic Energy (KE)</span><span>{ke} J · v ≈ {speed.toFixed(1)} m/s</span></div>
        <div className="h-3 rounded bg-slate-200 dark:bg-slate-800 overflow-hidden"><div className="h-full bg-cyan-500" style={{width: `${ke}%`}} /></div>
      </div>
    </div>
  );
};
