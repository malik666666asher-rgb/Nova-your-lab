import React, {useEffect, useMemo, useState} from 'react';
import {ELEMENT_CATEGORY_COLOR, ELEMENTS, MOLECULES} from '../../data/elementsData';

// 9. Interactive Periodic Table
export const PeriodicTableLab: React.FC<{resetKey: number}> = ({resetKey}) => {
  const [selected, setSelected] = useState(ELEMENTS[5]); // Carbon
  useEffect(() => { setSelected(ELEMENTS[5]); }, [resetKey]);

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-4 sm:grid-cols-7 lg:grid-cols-9 gap-2">
        {ELEMENTS.map((el) => {
          const color = ELEMENT_CATEGORY_COLOR[el.category];
          const active = el.number === selected.number;
          return (
            <button
              key={el.number}
              type="button"
              onClick={() => setSelected(el)}
              className={`flex flex-col items-center justify-center rounded-lg border p-2 text-center transition-colors cursor-pointer ${
                active
                  ? 'border-white bg-slate-800 text-white ring-2 ring-cyan-500'
                  : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 hover:border-cyan-500/60'
              }`}
            >
              <span className="text-[10px] font-mono text-slate-400">{el.number}</span>
              <span className="text-lg font-bold font-display leading-tight" style={{color}}>
                {el.symbol}
              </span>
              <span className="text-[10px] truncate w-full text-slate-500 dark:text-slate-400">
                {el.name}
              </span>
            </button>
          );
        })}
      </div>
      <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/70 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <p className="text-xs text-slate-500 capitalize">
            {selected.category} · Atomic #{selected.number} · Mass {selected.mass} u
          </p>
          <h4 className="font-display text-xl font-bold text-slate-900 dark:text-white">
            {selected.name} ({selected.symbol})
          </h4>
          <p className="text-sm text-slate-600 dark:text-slate-300 mt-1">{selected.summary}</p>
        </div>
        <div className="text-xs font-mono shrink-0">
          <span className="text-slate-500 block">Electron Shells</span>
          <strong className="text-cyan-600 dark:text-cyan-400 text-sm">
            {selected.shells.join(' · ')}
          </strong>
        </div>
      </div>
    </div>
  );
};

// 10. Bohr Atom Explorer
export const AtomExplorerLab: React.FC<{resetKey: number}> = ({resetKey}) => {
  const [protons, setProtons] = useState(6);
  const [neutrons, setNeutrons] = useState(6);
  const [electrons, setElectrons] = useState(6);

  useEffect(() => { setProtons(6); setNeutrons(6); setElectrons(6); }, [resetKey]);

  const element = ELEMENTS.find((e) => e.number === protons) || {
    symbol: `Z${protons}`,
    name: `Element ${protons}`,
  };
  const charge = protons - electrons;
  const shells: number[] = [];
  let rem = electrons;
  for (const cap of [2, 8, 8, 18]) {
    if (rem <= 0) break;
    const take = Math.min(cap, rem);
    shells.push(take);
    rem -= take;
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-center">
      <svg viewBox="0 0 260 260" className="w-full max-w-[280px] mx-auto h-64 rounded-xl bg-slate-950 border border-slate-800">
        {shells.map((count, sIdx) => {
          const r = 38 + sIdx * 26;
          return (
            <g key={sIdx}>
              <circle cx="130" cy="130" r={r} fill="none" stroke="#334155" strokeWidth="1.2" />
              {Array.from({length: count}).map((_, eIdx) => {
                const a = (eIdx / count) * Math.PI * 2 - Math.PI / 2;
                return (
                  <circle
                    key={eIdx}
                    cx={130 + Math.cos(a) * r}
                    cy={130 + Math.sin(a) * r}
                    r="5"
                    fill="#22D3EE"
                  />
                );
              })}
            </g>
          );
        })}
        <circle cx="130" cy="130" r="18" fill="#6366F1" fillOpacity="0.85" />
        <text x="130" y="135" textAnchor="middle" fill="#FFFFFF" fontSize="13" fontWeight="700">
          {element.symbol}
        </text>
      </svg>
      <div className="space-y-4">
        <div className="text-sm">
          <h4 className="font-display text-lg font-bold text-slate-900 dark:text-white">
            {element.name} · Mass {protons + neutrons}
          </h4>
          <p className="text-xs font-mono text-slate-500 mt-0.5">
            Net charge: {charge === 0 ? 'Neutral (0)' : charge > 0 ? `+${charge} (Cation)` : `${charge} (Anion)`}
          </p>
        </div>
        <label className="block text-xs">
          <div className="flex justify-between mb-1"><span>Protons (Z)</span><span className="font-mono">{protons}</span></div>
          <input type="range" min={1} max={18} value={protons} onChange={(e) => setProtons(Number(e.target.value))} className="nova-slider w-full" />
        </label>
        <label className="block text-xs">
          <div className="flex justify-between mb-1"><span>Neutrons (N)</span><span className="font-mono">{neutrons}</span></div>
          <input type="range" min={0} max={22} value={neutrons} onChange={(e) => setNeutrons(Number(e.target.value))} className="nova-slider w-full" />
        </label>
        <label className="block text-xs">
          <div className="flex justify-between mb-1"><span>Electrons (e⁻)</span><span className="font-mono">{electrons}</span></div>
          <input type="range" min={1} max={18} value={electrons} onChange={(e) => setElectrons(Number(e.target.value))} className="nova-slider w-full" />
        </label>
      </div>
    </div>
  );
};

// 11. Molecule Builder
export const MoleculeLab: React.FC<{resetKey: number}> = ({resetKey}) => {
  const [idx, setIdx] = useState(0);
  useEffect(() => { setIdx(0); }, [resetKey]);
  const mol = MOLECULES[idx];

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-2">
        {MOLECULES.map((m, i) => (
          <button
            key={m.id}
            type="button"
            onClick={() => setIdx(i)}
            className={`min-h-[38px] px-3.5 rounded-lg border text-sm font-medium cursor-pointer ${
              i === idx
                ? 'border-cyan-500 bg-cyan-500/15 text-cyan-600 dark:text-cyan-300'
                : 'border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-300'
            }`}
          >
            {m.formula} · {m.name}
          </button>
        ))}
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-center">
        <svg viewBox="0 0 300 220" className="w-full h-52 rounded-xl bg-slate-950 border border-slate-800">
          {mol.bonds.map((b, i) => {
            const a = mol.atoms[b.from];
            const c = mol.atoms[b.to];
            if (b.order === 2) {
              return (
                <g key={i} stroke="#94A3B8" strokeWidth="3">
                  <line x1={a.x} y1={a.y - 5} x2={c.x} y2={c.y - 5} />
                  <line x1={a.x} y1={a.y + 5} x2={c.x} y2={c.y + 5} />
                </g>
              );
            }
            return <line key={i} x1={a.x} y1={a.y} x2={c.x} y2={c.y} stroke="#94A3B8" strokeWidth="4" />;
          })}
          {mol.atoms.map((a, i) => (
            <g key={i}>
              <circle cx={a.x} cy={a.y} r={a.r} fill={a.color} stroke="#0F172A" strokeWidth="2" />
              <text x={a.x} y={a.y + 5} textAnchor="middle" fill={a.color === '#E2E8F0' || a.color === '#CBD5E1' ? '#0F172A' : '#FFFFFF'} fontSize="13" fontWeight="700">
                {a.symbol}
              </text>
            </g>
          ))}
        </svg>
        <div className="space-y-2.5 text-sm">
          <h4 className="font-display text-xl font-bold text-slate-900 dark:text-white">
            {mol.name} ({mol.formula})
          </h4>
          <p className="text-slate-600 dark:text-slate-300 leading-relaxed">{mol.description}</p>
          <p className="text-xs font-mono text-slate-500 pt-1">
            Bond: {mol.bondType} · Angle: {mol.angle} · Polarity: {mol.polarity}
          </p>
        </div>
      </div>
    </div>
  );
};

// 12. Acids & Bases pH Scale
export const PhLab: React.FC<{resetKey: number}> = ({resetKey}) => {
  const [ph, setPh] = useState(7.0);
  useEffect(() => { setPh(7.0); }, [resetKey]);

  const color =
    ph < 3 ? '#DC2626' : ph < 5.5 ? '#EA580C' : ph < 6.8 ? '#EAB308' : ph <= 7.2 ? '#10B981' : ph < 10 ? '#0EA5E9' : '#6366F1';
  const label = ph < 6.8 ? 'Acidic' : ph > 7.2 ? 'Basic (Alkaline)' : 'Neutral';

  const presets = [
    {name: 'Lemon Juice', ph: 2.2},
    {name: 'Coffee', ph: 5.0},
    {name: 'Pure Water', ph: 7.0},
    {name: 'Seawater', ph: 8.1},
    {name: 'Baking Soda', ph: 9.0},
    {name: 'Soap Solution', ph: 11.2},
  ];

  return (
    <div className="space-y-5">
      <div className="rounded-xl p-5 border border-slate-200 dark:border-slate-800 flex items-center justify-between" style={{backgroundColor: `${color}1A`}}>
        <div>
          <p className="text-xs text-slate-500 dark:text-slate-400">Solution Classification</p>
          <p className="font-display text-2xl font-bold" style={{color}}>{label}</p>
        </div>
        <div className="text-right font-mono tabular-nums">
          <p className="text-3xl font-bold text-slate-900 dark:text-white">pH {ph.toFixed(1)}</p>
          <p className="text-xs text-slate-500">[H⁺] ≈ 10⁻{ph.toFixed(1)} mol/L</p>
        </div>
      </div>
      <div>
        <div
          className="h-4 w-full rounded-full mb-2"
          style={{background: 'linear-gradient(90deg,#DC2626,#EA580C,#EAB308,#10B981,#0EA5E9,#6366F1)'}}
        />
        <input type="range" min={0} max={14} step={0.1} value={ph} onChange={(e) => setPh(Number(e.target.value))} className="nova-slider w-full" />
      </div>
      <div className="flex flex-wrap gap-2">
        {presets.map((p) => (
          <button
            key={p.name}
            type="button"
            onClick={() => setPh(p.ph)}
            className="min-h-[36px] px-3 rounded-lg border border-slate-300 dark:border-slate-700 text-xs font-medium hover:border-cyan-500 cursor-pointer"
          >
            {p.name} ({p.ph})
          </button>
        ))}
      </div>
    </div>
  );
};

// 13. States of Matter Kinetic Simulator
export const StatesLab: React.FC<{resetKey: number}> = ({resetKey}) => {
  const [tempC, setTempC] = useState(25);
  useEffect(() => { setTempC(25); }, [resetKey]);

  const phase = tempC <= 0 ? 'Solid (Ice Lattice)' : tempC < 100 ? 'Liquid (Water)' : 'Gas (Steam)';
  const particles = useMemo(
    () =>
      Array.from({length: 16}, (_, i) => {
        const col = i % 4;
        const row = Math.floor(i / 4);
        if (tempC <= 0) {
          return {x: 135 + col * 42, y: 120 + row * 22};
        }
        if (tempC < 100) {
          return {x: 90 + ((i * 53) % 220), y: 122 + ((i * 37) % 66)};
        }
        return {x: 40 + ((i * 71) % 320), y: 24 + ((i * 49) % 156)};
      }),
    [tempC],
  );

  return (
    <div className="space-y-4">
      <svg viewBox="0 0 400 200" className="w-full h-48 rounded-xl bg-slate-950 border border-slate-800">
        {tempC < 100 && <rect x="40" y="108" width="320" height="84" fill="#0EA5E9" fillOpacity={tempC <= 0 ? 0.14 : 0.25} />}
        {particles.map((p, i) => (
          <circle
            key={i}
            cx={p.x}
            cy={p.y}
            r="8"
            fill={tempC <= 0 ? '#7DD3FC' : tempC < 100 ? '#06B6D4' : '#F59E0B'}
          />
        ))}
        <text x="16" y="24" fill="#E2E8F0" fontSize="12" fontWeight="600">{phase}</text>
      </svg>
      <label className="block text-xs">
        <div className="flex justify-between mb-1"><span>Temperature (Water H₂O)</span><span className="font-mono">{tempC} °C</span></div>
        <input type="range" min={-30} max={140} value={tempC} onChange={(e) => setTempC(Number(e.target.value))} className="nova-slider w-full" />
      </label>
    </div>
  );
};

// 14. Density & Buoyancy Tank
export const DensityLab: React.FC<{resetKey: number}> = ({resetKey}) => {
  const [objDensity, setObjDensity] = useState(0.7);
  const [fluidDensity, setFluidDensity] = useState(1.0);
  useEffect(() => { setObjDensity(0.7); setFluidDensity(1.0); }, [resetKey]);

  const ratio = objDensity / fluidDensity;
  const sinks = objDensity > fluidDensity;
  const submergedPct = Math.min(100, Math.round(ratio * 100));
  const blockY = sinks ? 148 : 80 + Math.min(40, ratio * 38);

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-center">
      <svg viewBox="0 0 320 200" className="w-full h-52 rounded-xl bg-slate-950 border border-slate-800">
        <rect x="40" y="96" width="240" height="92" fill="#0EA5E9" fillOpacity="0.28" />
        <line x1="40" y1="96" x2="280" y2="96" stroke="#38BDF8" strokeWidth="2" />
        <rect x="130" y={blockY} width="60" height="38" rx="4" fill="#F59E0B" stroke="#FFFFFF" strokeWidth="1.5" />
        <text x="160" y="28" textAnchor="middle" fill={sinks ? '#FB7185' : '#34D399'} fontSize="13" fontWeight="600">
          {sinks ? 'SINKS (Object denser than fluid)' : `FLOATS (${submergedPct}% submerged)`}
        </text>
      </svg>
      <div className="space-y-4">
        <label className="block text-xs">
          <div className="flex justify-between mb-1"><span>Object Density</span><span className="font-mono">{objDensity.toFixed(2)} g/cm³</span></div>
          <input type="range" min={0.2} max={2.2} step={0.05} value={objDensity} onChange={(e) => setObjDensity(Number(e.target.value))} className="nova-slider w-full" />
        </label>
        <label className="block text-xs">
          <div className="flex justify-between mb-1"><span>Fluid Density</span><span className="font-mono">{fluidDensity.toFixed(2)} g/cm³</span></div>
          <input type="range" min={0.7} max={1.5} step={0.05} value={fluidDensity} onChange={(e) => setFluidDensity(Number(e.target.value))} className="nova-slider w-full" />
        </label>
        <div className="flex flex-wrap gap-2 text-xs">
          {[{label: 'Oil (0.80)', v: 0.8}, {label: 'Water (1.00)', v: 1.0}, {label: 'Honey (1.42)', v: 1.42}].map((f) => (
            <button key={f.label} type="button" onClick={() => setFluidDensity(f.v)} className="px-2.5 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 cursor-pointer">{f.label}</button>
          ))}
        </div>
      </div>
    </div>
  );
};

// 15. Cell Explorer
export const CellLab: React.FC<{resetKey: number}> = ({resetKey}) => {
  const [cellType, setCellType] = useState<'plant' | 'animal'>('plant');
  const [organelle, setOrganelle] = useState('Nucleus');
  useEffect(() => { setCellType('plant'); setOrganelle('Nucleus'); }, [resetKey]);

  const info: Record<string, string> = {
    Nucleus: 'Houses DNA instructions controlling cell growth, division, and protein synthesis.',
    Mitochondria: 'Powerhouse performing aerobic respiration to generate ATP energy.',
    Chloroplast: 'Plant-only organelle capturing sunlight to convert CO₂ and water into glucose.',
    Vacuole: 'Fluid-filled storage sac; large central vacuole maintains plant cell turgor pressure.',
    Membrane: 'Selectively permeable phospholipid bilayer regulating entry and exit of substances.',
  };

  return (
    <div className="space-y-4">
      <div className="flex gap-2">
        <button type="button" onClick={() => setCellType('plant')} className={`min-h-[36px] px-4 rounded-lg border text-xs font-medium cursor-pointer ${cellType === 'plant' ? 'border-emerald-500 bg-emerald-500/15 text-emerald-600 dark:text-emerald-300' : 'border-slate-300 dark:border-slate-700'}`}>Plant Cell</button>
        <button type="button" onClick={() => setCellType('animal')} className={`min-h-[36px] px-4 rounded-lg border text-xs font-medium cursor-pointer ${cellType === 'animal' ? 'border-cyan-500 bg-cyan-500/15 text-cyan-600 dark:text-cyan-300' : 'border-slate-300 dark:border-slate-700'}`}>Animal Cell</button>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-center">
        <svg viewBox="0 0 320 200" className="w-full h-52 rounded-xl bg-slate-950 border border-slate-800">
          {cellType === 'plant' ? (
            <rect x="30" y="20" width="260" height="160" rx="22" fill="#064E3B" fillOpacity="0.4" stroke="#10B981" strokeWidth="6" />
          ) : (
            <ellipse cx="160" cy="100" rx="125" ry="76" fill="#0C4A6E" fillOpacity="0.35" stroke="#38BDF8" strokeWidth="4" />
          )}
          <circle cx="115" cy="96" r="26" fill="#6366F1" stroke="#E0E7FF" className="cursor-pointer" onClick={() => setOrganelle('Nucleus')} />
          <ellipse cx="210" cy="136" rx="22" ry="11" fill="#F97316" className="cursor-pointer" onClick={() => setOrganelle('Mitochondria')} />
          {cellType === 'plant' && (
            <>
              <ellipse cx="220" cy="66" rx="24" ry="12" fill="#22C55E" className="cursor-pointer" onClick={() => setOrganelle('Chloroplast')} />
              <rect x="155" y="75" width="44" height="44" rx="10" fill="#0EA5E9" fillOpacity="0.65" className="cursor-pointer" onClick={() => setOrganelle('Vacuole')} />
            </>
          )}
          <text x="160" y="190" textAnchor="middle" fill="#94A3B8" fontSize="11">Click an organelle inside the cell or buttons below</text>
        </svg>
        <div className="space-y-3">
          <div className="flex flex-wrap gap-2">
            {Object.keys(info).filter((k) => cellType === 'plant' || k !== 'Chloroplast').map((k) => (
              <button key={k} type="button" onClick={() => setOrganelle(k)} className={`px-3 py-1.5 rounded-lg border text-xs font-medium cursor-pointer ${organelle === k ? 'border-cyan-500 bg-cyan-500/15 text-cyan-600 dark:text-cyan-300' : 'border-slate-300 dark:border-slate-700'}`}>{k}</button>
            ))}
          </div>
          <div className="p-4 rounded-xl bg-slate-100 dark:bg-slate-900">
            <h4 className="font-display font-semibold text-slate-900 dark:text-white">{organelle}</h4>
            <p className="text-sm text-slate-600 dark:text-slate-300 mt-1">{info[organelle]}</p>
          </div>
        </div>
      </div>
    </div>
  );
};

// 16. Photosynthesis Rate Simulator
export const PhotosynthesisLab: React.FC<{resetKey: number}> = ({resetKey}) => {
  const [light, setLight] = useState(70);
  const [co2, setCo2] = useState(60);
  const [temp, setTemp] = useState(25);
  useEffect(() => { setLight(70); setCo2(60); setTemp(25); }, [resetKey]);

  const tempFactor = Math.max(0, 1 - Math.abs(temp - 26) / 24);
  const rate = Math.round(Math.min(light, co2) * tempFactor);
  const limiting =
    tempFactor < 0.5 ? 'Temperature' : light <= co2 ? 'Light intensity' : 'CO₂ concentration';

  return (
    <div className="space-y-4">
      <div className="p-4 rounded-xl bg-slate-950 border border-slate-800 text-white flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <p className="text-xs text-slate-400">Oxygen Output Rate (Limiting Factor: {limiting})</p>
          <p className="font-mono text-3xl font-bold text-emerald-400 tabular-nums">{rate}%</p>
        </div>
        <div className="flex-1 max-w-xs h-4 rounded-full bg-slate-800 overflow-hidden">
          <div className="h-full bg-emerald-500 transition-all duration-200" style={{width: `${rate}%`}} />
        </div>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <label className="text-xs"><div className="flex justify-between mb-1"><span>Light Intensity</span><span className="font-mono">{light}%</span></div><input type="range" min={0} max={100} value={light} onChange={(e) => setLight(Number(e.target.value))} className="nova-slider w-full" /></label>
        <label className="text-xs"><div className="flex justify-between mb-1"><span>CO₂ Level</span><span className="font-mono">{co2}%</span></div><input type="range" min={0} max={100} value={co2} onChange={(e) => setCo2(Number(e.target.value))} className="nova-slider w-full" /></label>
        <label className="text-xs"><div className="flex justify-between mb-1"><span>Temperature</span><span className="font-mono">{temp} °C</span></div><input type="range" min={0} max={50} value={temp} onChange={(e) => setTemp(Number(e.target.value))} className="nova-slider w-full" /></label>
      </div>
    </div>
  );
};

// 17. Food Chain & Energy Pyramid
export const FoodChainLab: React.FC<{resetKey: number}> = ({resetKey}) => {
  const [baseEnergy, setBaseEnergy] = useState(10000);
  useEffect(() => { setBaseEnergy(10000); }, [resetKey]);

  const levels = [
    {name: 'Producers (Plants / Algae)', energy: baseEnergy, w: '100%', color: '#10B981'},
    {name: 'Primary Consumers (Herbivores)', energy: baseEnergy * 0.1, w: '72%', color: '#06B6D4'},
    {name: 'Secondary Consumers (Carnivores)', energy: baseEnergy * 0.01, w: '48%', color: '#6366F1'},
    {name: 'Apex Predators', energy: baseEnergy * 0.001, w: '28%', color: '#F59E0B'},
  ];

  return (
    <div className="space-y-4">
      <div className="space-y-2.5 flex flex-col items-center">
        {levels.map((l) => (
          <div
            key={l.name}
            className="rounded-lg px-4 py-3 text-white flex items-center justify-between gap-2 text-xs sm:text-sm font-medium min-w-[220px]"
            style={{width: l.w, backgroundColor: l.color}}
          >
            <span className="truncate">{l.name}</span>
            <span className="font-mono tabular-nums shrink-0">{l.energy.toLocaleString()} kcal</span>
          </div>
        ))}
      </div>
      <label className="block text-xs">
        <div className="flex justify-between mb-1"><span>Solar Energy Captured by Producers</span><span className="font-mono">{baseEnergy.toLocaleString()} kcal</span></div>
        <input type="range" min={1000} max={50000} step={1000} value={baseEnergy} onChange={(e) => setBaseEnergy(Number(e.target.value))} className="nova-slider w-full" />
      </label>
    </div>
  );
};

// 18. Punnett Square Genetics Simulator
export const GeneticsLab: React.FC<{resetKey: number}> = ({resetKey}) => {
  const [p1, setP1] = useState('Aa');
  const [p2, setP2] = useState('Aa');
  useEffect(() => { setP1('Aa'); setP2('Aa'); }, [resetKey]);

  const a1 = [p1[0], p1[1]];
  const a2 = [p2[0], p2[1]];
  const grid = a1.flatMap((x) => a2.map((y) => [x, y].sort().join('')));
  const domCount = grid.filter((g) => g.includes('A')).length;
  const recCount = 4 - domCount;

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-center">
      <div className="grid grid-cols-3 gap-2 text-center font-mono text-sm">
        <div />
        <div className="p-2 rounded bg-slate-200 dark:bg-slate-800 font-bold">{a2[0]}</div>
        <div className="p-2 rounded bg-slate-200 dark:bg-slate-800 font-bold">{a2[1]}</div>
        <div className="p-2 rounded bg-slate-200 dark:bg-slate-800 font-bold flex items-center justify-center">{a1[0]}</div>
        {grid.slice(0, 2).map((g, i) => (
          <div key={i} className={`p-4 rounded-lg border font-bold ${g.includes('A') ? 'border-cyan-500/50 bg-cyan-500/10 text-cyan-600 dark:text-cyan-300' : 'border-amber-500/50 bg-amber-500/10 text-amber-600 dark:text-amber-300'}`}>{g}</div>
        ))}
        <div className="p-2 rounded bg-slate-200 dark:bg-slate-800 font-bold flex items-center justify-center">{a1[1]}</div>
        {grid.slice(2, 4).map((g, i) => (
          <div key={i} className={`p-4 rounded-lg border font-bold ${g.includes('A') ? 'border-cyan-500/50 bg-cyan-500/10 text-cyan-600 dark:text-cyan-300' : 'border-amber-500/50 bg-amber-500/10 text-amber-600 dark:text-amber-300'}`}>{g}</div>
        ))}
      </div>
      <div className="space-y-4">
        <div className="grid grid-cols-2 gap-3 text-xs">
          <label>
            <span className="block mb-1 font-medium">Parent 1 Genotype</span>
            <select value={p1} onChange={(e) => setP1(e.target.value)} className="w-full min-h-[40px] rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 text-sm">
              <option value="AA">AA (Homozygous Dominant)</option>
              <option value="Aa">Aa (Heterozygous)</option>
              <option value="aa">aa (Homozygous Recessive)</option>
            </select>
          </label>
          <label>
            <span className="block mb-1 font-medium">Parent 2 Genotype</span>
            <select value={p2} onChange={(e) => setP2(e.target.value)} className="w-full min-h-[40px] rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 text-sm">
              <option value="AA">AA (Homozygous Dominant)</option>
              <option value="Aa">Aa (Heterozygous)</option>
              <option value="aa">aa (Homozygous Recessive)</option>
            </select>
          </label>
        </div>
        <div className="p-3.5 rounded-lg bg-slate-100 dark:bg-slate-900 text-sm font-mono tabular-nums space-y-1">
          <p>Dominant phenotype (A_): <strong className="text-cyan-600 dark:text-cyan-400">{domCount * 25}%</strong></p>
          <p>Recessive phenotype (aa): <strong className="text-amber-600 dark:text-amber-400">{recCount * 25}%</strong></p>
        </div>
      </div>
    </div>
  );
};
