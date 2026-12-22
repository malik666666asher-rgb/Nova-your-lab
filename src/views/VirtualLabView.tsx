import React, {useEffect, useState} from 'react';
import {CheckCircle2, RotateCcw} from 'lucide-react';
import {useApp} from '../context/AppContext';
import {
  CircuitLab,
  EnergyLab,
  GravityLab,
  MagnetismLab,
  OpticsLab,
  PendulumLab,
  ProjectileLab,
  SoundLab,
} from './labs/PhysicsLabs';
import {
  AtomExplorerLab,
  CellLab,
  DensityLab,
  FoodChainLab,
  GeneticsLab,
  MoleculeLab,
  PeriodicTableLab,
  PhLab,
  PhotosynthesisLab,
  StatesLab,
} from './labs/ChemBioLabs';

interface LabMeta {
  id: string;
  title: string;
  discipline: 'Physics' | 'Chemistry' | 'Biology';
  objective: string;
  instructions: string;
  explanation: string;
  question: string;
  options: string[];
  correctIndex: number;
}

const LAB_CATALOG: LabMeta[] = [
  {id: 'gravity', title: 'Gravity & Free Fall', discipline: 'Physics', objective: 'Compare gravitational acceleration across planetary environments.', instructions: 'Select a planet, set drop height, and click Drop Object to measure time and speed.', explanation: 'Without air drag, every mass falls at the same acceleration g, with velocity v = g·t and distance d = ½gt².', question: 'Where will an object take longest to fall 40 meters?', options: ['Earth', 'Moon', 'Mars', 'Jupiter'], correctIndex: 1},
  {id: 'projectile', title: 'Projectile Motion', discipline: 'Physics', objective: 'Chart parabolic flight paths and maximize horizontal range.', instructions: 'Adjust launch speed, angle, and gravity to observe peak height and landing range.', explanation: 'In vacuum, 45° maximizes horizontal range on flat ground because horizontal and vertical velocity components balance.', question: 'Which launch angle maximizes range on level ground (no drag)?', options: ['15°', '30°', '45°', '75°'], correctIndex: 2},
  {id: 'pendulum', title: 'Simple Pendulum', discipline: 'Physics', objective: 'Test how length and gravity affect oscillation period.', instructions: 'Move the length and gravity sliders to compare period T = 2π√(L/g).', explanation: 'For small swings, a pendulum’s period depends on length and gravity — not the bob’s mass.', question: 'What increases the swing period of a pendulum?', options: ['Shorter string', 'Longer string', 'Stronger gravity', 'Changing color'], correctIndex: 1},
  {id: 'magnetism', title: 'Magnetism Field Lines', discipline: 'Physics', objective: 'Explore dipole magnetic field geometry and polarity.', instructions: 'Adjust relative field strength and flip North/South poles.', explanation: 'Magnetic field lines form closed loops exiting the North pole and entering the South pole outside the magnet.', question: 'Outside a bar magnet, field lines point from:', options: ['South to North', 'North to South', 'Center outward', 'Top to bottom'], correctIndex: 1},
  {id: 'optics', title: 'Light Reflection & Refraction', discipline: 'Physics', objective: 'Verify Snell’s Law across air, water, glass, and diamond.', instructions: 'Adjust incidence angle θ₁ and choose an optical medium.', explanation: 'Refractive index n measures how much slower light travels in a material compared to vacuum.', question: 'In which material does light bend MOST toward the normal?', options: ['Air (1.00)', 'Water (1.33)', 'Glass (1.50)', 'Diamond (2.42)'], correctIndex: 3},
  {id: 'sound', title: 'Sound Waves', discipline: 'Physics', objective: 'Link frequency to pitch and wavelength inside air.', instructions: 'Adjust frequency and amplitude, then optionally click Play Tone.', explanation: 'Because wave speed in air is roughly fixed (~343 m/s), raising frequency shortens wavelength.', question: 'Doubling sound frequency causes its wavelength in air to:', options: ['Double', 'Stay equal', 'Cut in half', 'Quadruple'], correctIndex: 2},
  {id: 'circuit', title: 'Electrical Circuit (Ohm’s Law)', discipline: 'Physics', objective: 'Measure current and power across a resistor and lamp.', instructions: 'Change voltage, resistance, and toggle the switch open or closed.', explanation: 'Current equals voltage divided by resistance (I = V/R); electrical power equals P = V·I.', question: 'If resistance doubles while voltage stays fixed, current:', options: ['Doubles', 'Halves', 'Triples', 'Becomes zero'], correctIndex: 1},
  {id: 'energy', title: 'Energy Transformation', discipline: 'Physics', objective: 'Observe conversion between potential and kinetic energy.', instructions: 'Slide the cart along the hill and watch the PE/KE bars sum to 100 J.', explanation: 'Without friction, mechanical energy stays conserved: height drops convert directly into speed.', question: 'Where on the track is kinetic energy highest?', options: ['Highest peak', 'Lowest valley', 'Exact start', 'Mid-slope'], correctIndex: 1},
  {id: 'periodic', title: 'Interactive Periodic Table', discipline: 'Chemistry', objective: 'Explore atomic numbers, categories, and electron shells.', instructions: 'Tap any element tile to inspect its atomic summary and shell counts.', explanation: 'Elements in the same vertical group share valence electron counts and similar chemical reactivity.', question: 'Which group contains inert noble gases?', options: ['Group 1', 'Group 2', 'Group 17', 'Group 18'], correctIndex: 3},
  {id: 'atom', title: 'Bohr Atom Explorer', discipline: 'Chemistry', objective: 'Build neutral atoms, isotopes, and ions safely.', instructions: 'Adjust protons, neutrons, and electrons to observe net charge and shells.', explanation: 'Protons define the element; neutrons change mass (isotopes); electrons determine net electrical charge.', question: 'An atom with 6 protons and 7 electrons has charge:', options: ['+1', '0', '−1', '+13'], correctIndex: 2},
  {id: 'molecule', title: 'Molecule Builder', discipline: 'Chemistry', objective: 'Compare linear, bent, pyramidal, and ionic structures.', instructions: 'Select presets to inspect bond order, bond angle, and polarity.', explanation: 'Lone pairs on central atoms push bonding pairs closer together, creating bent or pyramidal shapes.', question: 'Which molecule has a symmetrical linear 180° geometry?', options: ['H₂O', 'NH₃', 'CO₂', 'CH₄'], correctIndex: 2},
  {id: 'ph', title: 'Acids & Bases pH Scale', discipline: 'Chemistry', objective: 'Classify everyday safe solutions along the pH 0–14 scale.', instructions: 'Move the slider or click presets such as lemon juice and baking soda.', explanation: 'The pH scale is logarithmic: values below 7 are acidic, 7 is neutral, and above 7 are basic.', question: 'Pure water at 25 °C has a pH of:', options: ['2', '5', '7', '11'], correctIndex: 2},
  {id: 'states', title: 'States of Matter', discipline: 'Chemistry', objective: 'Connect thermal energy to particle spacing and phase.', instructions: 'Heat or cool water between −30 °C and 140 °C.', explanation: 'Adding heat speeds up molecular motion, overcoming rigid lattice bonds (melting) and liquid attraction (boiling).', question: 'At standard pressure, water boils at approximately:', options: ['0 °C', '50 °C', '100 °C', '212 °C'], correctIndex: 2},
  {id: 'density', title: 'Density & Buoyancy Tank', discipline: 'Chemistry', objective: 'Predict floating vs sinking using relative density.', instructions: 'Compare object density against oil, water, or honey.', explanation: 'Objects less dense than the surrounding fluid float, displacing fluid equal to their own weight.', question: 'When does a solid block sink in water (1.00 g/cm³)?', options: ['At 0.50 g/cm³', 'At 0.85 g/cm³', 'At 1.25 g/cm³', 'Never'], correctIndex: 2},
  {id: 'cell', title: 'Cell Explorer', discipline: 'Biology', objective: 'Distinguish plant and animal eukaryotic organelles.', instructions: 'Switch between cell types and tap any organelle to inspect it.', explanation: 'Plant cells add a rigid cell wall, large central vacuole, and chloroplasts for photosynthesis.', question: 'Which structure is found in plant cells but NOT animal cells?', options: ['Nucleus', 'Mitochondria', 'Chloroplast', 'Cell membrane'], correctIndex: 2},
  {id: 'photosynthesis', title: 'Photosynthesis Rate', discipline: 'Biology', objective: 'Identify limiting factors affecting oxygen output.', instructions: 'Vary light intensity, CO₂, and temperature to find optimal yield.', explanation: 'Even with strong sunlight, low CO₂ or extreme temperature caps the overall enzymatic rate.', question: 'Near which temperature does this model peak?', options: ['0 °C', '26 °C', '48 °C', '60 °C'], correctIndex: 1},
  {id: 'foodchain', title: 'Food Chain & Pyramid', discipline: 'Biology', objective: 'Quantify trophic energy loss using the 10% rule.', instructions: 'Adjust captured solar energy and compare each trophic band.', explanation: 'Roughly 90% of energy dissipates as heat and metabolism at each feeding transfer.', question: 'If producers hold 10,000 kcal, herbivores typically receive:', options: ['9,000 kcal', '5,000 kcal', '1,000 kcal', '100 kcal'], correctIndex: 2},
  {id: 'genetics', title: 'Punnett Square Genetics', discipline: 'Biology', objective: 'Compute genotype and phenotype probabilities.', instructions: 'Select parent genotypes and inspect the 2×2 offspring grid.', explanation: 'Each parent randomly contributes one allele per gamete, yielding predictable Mendelian ratios.', question: 'Crossing AA × aa produces what percentage of Aa offspring?', options: ['25%', '50%', '75%', '100%'], correctIndex: 3},
];

export const VirtualLabView: React.FC = () => {
  const {settings, profile, markSimulationLogged, pendingLabId, clearPendingLab} = useApp();
  const [discipline, setDiscipline] = useState<'All' | 'Physics' | 'Chemistry' | 'Biology'>('All');
  const [activeId, setActiveId] = useState<string>('gravity');
  const [resetKey, setResetKey] = useState(0);
  const [quizChoice, setQuizChoice] = useState<number | null>(null);

  useEffect(() => {
    if (pendingLabId && LAB_CATALOG.some((l) => l.id === pendingLabId)) {
      setActiveId(pendingLabId);
      setQuizChoice(null);
      clearPendingLab();
    }
  }, [pendingLabId, clearPendingLab]);

  const activeLab = LAB_CATALOG.find((l) => l.id === activeId) || LAB_CATALOG[0];
  const filteredLabs = LAB_CATALOG.filter((l) => discipline === 'All' || l.discipline === discipline);
  const logged = profile.completedSimulations.includes(activeLab.id);

  const renderSim = () => {
    switch (activeLab.id) {
      case 'gravity': return <GravityLab resetKey={resetKey} />;
      case 'projectile': return <ProjectileLab resetKey={resetKey} />;
      case 'pendulum': return <PendulumLab resetKey={resetKey} />;
      case 'magnetism': return <MagnetismLab resetKey={resetKey} />;
      case 'optics': return <OpticsLab resetKey={resetKey} />;
      case 'sound': return <SoundLab resetKey={resetKey} soundEnabled={settings.soundEnabled} />;
      case 'circuit': return <CircuitLab resetKey={resetKey} />;
      case 'energy': return <EnergyLab resetKey={resetKey} />;
      case 'periodic': return <PeriodicTableLab resetKey={resetKey} />;
      case 'atom': return <AtomExplorerLab resetKey={resetKey} />;
      case 'molecule': return <MoleculeLab resetKey={resetKey} />;
      case 'ph': return <PhLab resetKey={resetKey} />;
      case 'states': return <StatesLab resetKey={resetKey} />;
      case 'density': return <DensityLab resetKey={resetKey} />;
      case 'cell': return <CellLab resetKey={resetKey} />;
      case 'photosynthesis': return <PhotosynthesisLab resetKey={resetKey} />;
      case 'foodchain': return <FoodChainLab resetKey={resetKey} />;
      case 'genetics': return <GeneticsLab resetKey={resetKey} />;
      default: return <GravityLab resetKey={resetKey} />;
    }
  };

  return (
    <div className="space-y-6 pb-10">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white">
            Virtual Laboratory
          </h1>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
            18 safe, live interactive simulations running directly in your browser — works offline too.
          </p>
        </div>
        <div className="flex items-center gap-1 p-1 rounded-lg bg-slate-200/70 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 self-start">
          {(['All', 'Physics', 'Chemistry', 'Biology'] as const).map((d) => (
            <button
              key={d}
              type="button"
              onClick={() => setDiscipline(d)}
              className={`min-h-[36px] px-3 rounded-md text-xs font-medium cursor-pointer whitespace-nowrap ${
                discipline === d
                  ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow-sm'
                  : 'text-slate-600 dark:text-slate-400'
              }`}
            >
              {d}
            </button>
          ))}
        </div>
      </div>

      {/* Simulation Selector Strip */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1">
        {filteredLabs.map((lab) => {
          const isActive = lab.id === activeLab.id;
          const isDone = profile.completedSimulations.includes(lab.id);
          return (
            <button
              key={lab.id}
              type="button"
              onClick={() => {
                setActiveId(lab.id);
                setQuizChoice(null);
              }}
              className={`inline-flex items-center gap-1.5 min-h-[40px] px-3.5 rounded-lg border text-xs sm:text-sm font-medium whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
                isActive
                  ? 'border-cyan-500 bg-cyan-500/10 text-cyan-700 dark:text-cyan-300'
                  : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0D1526] text-slate-700 dark:text-slate-300 hover:border-slate-400'
              }`}
            >
              <span>{lab.title}</span>
              {isDone && <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" />}
            </button>
          );
        })}
      </div>

      {/* Active Simulation Stage */}
      <section className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0D1526] p-5 sm:p-6 space-y-5">
        <div className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-200 dark:border-slate-800 pb-4">
          <div>
            <p className="text-xs text-slate-500 dark:text-slate-400">{activeLab.discipline} Simulation</p>
            <h2 className="mt-0.5 font-display text-xl sm:text-2xl font-bold text-slate-900 dark:text-white">
              {activeLab.title}
            </h2>
            <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
              <strong>Objective:</strong> {activeLab.objective}
            </p>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setResetKey((k) => k + 1)}
              className="inline-flex items-center gap-1.5 min-h-[38px] px-3 rounded-lg border border-slate-300 dark:border-slate-700 text-xs font-medium hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" /> Reset Lab
            </button>
            <button
              type="button"
              onClick={() => markSimulationLogged(activeLab.id, activeLab.title)}
              className="inline-flex items-center gap-1.5 min-h-[38px] px-3.5 rounded-lg bg-cyan-600 hover:bg-cyan-500 text-white text-xs font-semibold cursor-pointer"
            >
              <CheckCircle2 className="w-3.5 h-3.5" />
              {logged ? 'Logged' : 'Log Observation (+40 XP)'}
            </button>
          </div>
        </div>

        <p className="text-xs text-slate-500 dark:text-slate-400">
          <strong>Instructions:</strong> {activeLab.instructions}
        </p>

        <div className="py-1">{renderSim()}</div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 pt-4 border-t border-slate-200 dark:border-slate-800">
          <div className="rounded-xl bg-slate-50 dark:bg-slate-900/60 p-4 text-sm">
            <h3 className="font-semibold text-slate-900 dark:text-white">Scientific Explanation & Observation</h3>
            <p className="mt-1.5 text-slate-600 dark:text-slate-300 leading-relaxed">
              {activeLab.explanation}
            </p>
          </div>
          <div className="rounded-xl bg-slate-50 dark:bg-slate-900/60 p-4 text-sm">
            <h3 className="font-semibold text-slate-900 dark:text-white">Lab Check Question</h3>
            <p className="mt-1 text-slate-700 dark:text-slate-300">{activeLab.question}</p>
            <div className="mt-2.5 grid grid-cols-2 gap-2">
              {activeLab.options.map((opt, idx) => {
                let cls = 'border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-200';
                if (quizChoice !== null) {
                  if (idx === activeLab.correctIndex) cls = 'border-emerald-500 bg-emerald-500/15 text-emerald-700 dark:text-emerald-300';
                  else if (idx === quizChoice) cls = 'border-rose-500 bg-rose-500/15 text-rose-700 dark:text-rose-300';
                }
                return (
                  <button
                    key={opt}
                    type="button"
                    onClick={() => setQuizChoice(idx)}
                    className={`min-h-[38px] px-3 py-1.5 rounded-lg border text-xs font-medium cursor-pointer ${cls}`}
                  >
                    {opt}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};
