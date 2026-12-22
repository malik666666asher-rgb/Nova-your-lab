export interface ElementItem {
  number: number;
  symbol: string;
  name: string;
  mass: string;
  category: 'nonmetal' | 'noble' | 'alkali' | 'alkaline' | 'metalloid' | 'halogen' | 'metal' | 'transition';
  group: number;
  period: number;
  shells: number[];
  summary: string;
}

export const ELEMENTS: ElementItem[] = [
  {number: 1, symbol: 'H', name: 'Hydrogen', mass: '1.008', category: 'nonmetal', group: 1, period: 1, shells: [1], summary: 'Lightest and most abundant element in the universe; fuels stars.'},
  {number: 2, symbol: 'He', name: 'Helium', mass: '4.003', category: 'noble', group: 18, period: 1, shells: [2], summary: 'Inert noble gas used in cryogenics, MRI magnets, and balloons.'},
  {number: 3, symbol: 'Li', name: 'Lithium', mass: '6.94', category: 'alkali', group: 1, period: 2, shells: [2, 1], summary: 'Soft reactive metal essential for rechargeable lithium-ion batteries.'},
  {number: 4, symbol: 'Be', name: 'Beryllium', mass: '9.012', category: 'alkaline', group: 2, period: 2, shells: [2, 2], summary: 'Lightweight rigid metal used in spacecraft mirrors like JWST.'},
  {number: 5, symbol: 'B', name: 'Boron', mass: '10.81', category: 'metalloid', group: 13, period: 2, shells: [2, 3], summary: 'Used in heat-resistant borosilicate lab glass and semiconductors.'},
  {number: 6, symbol: 'C', name: 'Carbon', mass: '12.01', category: 'nonmetal', group: 14, period: 2, shells: [2, 4], summary: 'Forms four covalent bonds — backbone of organic chemistry and life.'},
  {number: 7, symbol: 'N', name: 'Nitrogen', mass: '14.01', category: 'nonmetal', group: 15, period: 2, shells: [2, 5], summary: '78% of Earth’s air; core building block of amino acids and DNA.'},
  {number: 8, symbol: 'O', name: 'Oxygen', mass: '16.00', category: 'nonmetal', group: 16, period: 2, shells: [2, 6], summary: 'Essential for aerobic respiration, water (H₂O), and Earth’s crust.'},
  {number: 9, symbol: 'F', name: 'Fluorine', mass: '19.00', category: 'halogen', group: 17, period: 2, shells: [2, 7], summary: 'Most electronegative element on the periodic table.'},
  {number: 10, symbol: 'Ne', name: 'Neon', mass: '20.18', category: 'noble', group: 18, period: 2, shells: [2, 8], summary: 'Unreactive gas glowing bright reddish-orange under electrical discharge.'},
  {number: 11, symbol: 'Na', name: 'Sodium', mass: '22.99', category: 'alkali', group: 1, period: 3, shells: [2, 8, 1], summary: 'Reactive metal whose ions (Na⁺) help nerve impulses and table salt.'},
  {number: 12, symbol: 'Mg', name: 'Magnesium', mass: '24.31', category: 'alkaline', group: 2, period: 3, shells: [2, 8, 2], summary: 'Central atom inside plant chlorophyll molecules.'},
  {number: 13, symbol: 'Al', name: 'Aluminum', mass: '26.98', category: 'metal', group: 13, period: 3, shells: [2, 8, 3], summary: 'Lightweight corrosion-resistant metal common in aerospace and foil.'},
  {number: 14, symbol: 'Si', name: 'Silicon', mass: '28.09', category: 'metalloid', group: 14, period: 3, shells: [2, 8, 4], summary: 'Foundational semiconductor for microchips and solar panels.'},
  {number: 15, symbol: 'P', name: 'Phosphorus', mass: '30.97', category: 'nonmetal', group: 15, period: 3, shells: [2, 8, 5], summary: 'Forms the sugar-phosphate backbone of DNA and energy-carrying ATP.'},
  {number: 16, symbol: 'S', name: 'Sulfur', mass: '32.06', category: 'nonmetal', group: 16, period: 3, shells: [2, 8, 6], summary: 'Yellow nonmetal found in proteins and volcanic minerals.'},
  {number: 17, symbol: 'Cl', name: 'Chlorine', mass: '35.45', category: 'halogen', group: 17, period: 3, shells: [2, 8, 7], summary: 'Reactive halogen used in water sanitation and sodium chloride.'},
  {number: 18, symbol: 'Ar', name: 'Argon', mass: '39.95', category: 'noble', group: 18, period: 3, shells: [2, 8, 8], summary: 'Third most abundant gas in Earth’s atmosphere (~0.93%).'},
  {number: 19, symbol: 'K', name: 'Potassium', mass: '39.10', category: 'alkali', group: 1, period: 4, shells: [2, 8, 8, 1], summary: 'Essential electrolyte regulating heart rhythm and plant growth.'},
  {number: 20, symbol: 'Ca', name: 'Calcium', mass: '40.08', category: 'alkaline', group: 2, period: 4, shells: [2, 8, 8, 2], summary: 'Strengthens bones and teeth; vital for muscle contraction.'},
  {number: 22, symbol: 'Ti', name: 'Titanium', mass: '47.87', category: 'transition', group: 4, period: 4, shells: [2, 8, 10, 2], summary: 'Strong, lightweight, biocompatible metal used in medical implants.'},
  {number: 26, symbol: 'Fe', name: 'Iron', mass: '55.85', category: 'transition', group: 8, period: 4, shells: [2, 8, 14, 2], summary: 'Forms Earth’s inner core, steel alloys, and hemoglobin’s oxygen site.'},
  {number: 29, symbol: 'Cu', name: 'Copper', mass: '63.55', category: 'transition', group: 11, period: 4, shells: [2, 8, 18, 1], summary: 'High-conductivity metal ideal for electrical wiring and motors.'},
  {number: 30, symbol: 'Zn', name: 'Zinc', mass: '65.38', category: 'transition', group: 12, period: 4, shells: [2, 8, 18, 2], summary: 'Protects steel from rust and supports human immune enzymes.'},
  {number: 47, symbol: 'Ag', name: 'Silver', mass: '107.87', category: 'transition', group: 11, period: 5, shells: [2, 8, 18, 18, 1], summary: 'Highest electrical conductivity of any pure element.'},
  {number: 53, symbol: 'I', name: 'Iodine', mass: '126.90', category: 'halogen', group: 17, period: 5, shells: [2, 8, 18, 18, 7], summary: 'Required trace element supporting human thyroid hormones.'},
  {number: 79, symbol: 'Au', name: 'Gold', mass: '196.97', category: 'transition', group: 11, period: 6, shells: [2, 8, 18, 32, 18, 1], summary: 'Highly unreactive precious metal used in precision electronics and optics.'},
  {number: 80, symbol: 'Hg', name: 'Mercury', mass: '200.59', category: 'transition', group: 12, period: 6, shells: [2, 8, 18, 32, 18, 2], summary: 'Only metallic element liquid at standard room temperature.'},
];

export const ELEMENT_CATEGORY_COLOR: Record<ElementItem['category'], string> = {
  nonmetal: '#0EA5E9',
  noble: '#A78BFA',
  alkali: '#F43F5E',
  alkaline: '#F59E0B',
  metalloid: '#2DD4BF',
  halogen: '#22C55E',
  metal: '#64748B',
  transition: '#6366F1',
};

export interface MoleculePreset {
  id: string;
  formula: string;
  name: string;
  bondType: string;
  angle: string;
  polarity: string;
  description: string;
  atoms: {symbol: string; x: number; y: number; r: number; color: string}[];
  bonds: {from: number; to: number; order: 1 | 2 | 3}[];
}

export const MOLECULES: MoleculePreset[] = [
  {
    id: 'h2o', formula: 'H₂O', name: 'Water', bondType: 'Polar Covalent', angle: '104.5°', polarity: 'Polar',
    description: 'Bent geometry creates partial negative oxygen and positive hydrogen poles, enabling hydrogen bonds.',
    atoms: [
      {symbol: 'O', x: 150, y: 100, r: 28, color: '#EF4444'},
      {symbol: 'H', x: 96, y: 146, r: 18, color: '#E2E8F0'},
      {symbol: 'H', x: 204, y: 146, r: 18, color: '#E2E8F0'},
    ],
    bonds: [{from: 0, to: 1, order: 1}, {from: 0, to: 2, order: 1}],
  },
  {
    id: 'co2', formula: 'CO₂', name: 'Carbon Dioxide', bondType: 'Double Covalent', angle: '180°', polarity: 'Nonpolar',
    description: 'Symmetrical linear molecule where opposing polar C=O bonds cancel out overall polarity.',
    atoms: [
      {symbol: 'C', x: 150, y: 120, r: 24, color: '#64748B'},
      {symbol: 'O', x: 74, y: 120, r: 26, color: '#EF4444'},
      {symbol: 'O', x: 226, y: 120, r: 26, color: '#EF4444'},
    ],
    bonds: [{from: 0, to: 1, order: 2}, {from: 0, to: 2, order: 2}],
  },
  {
    id: 'ch4', formula: 'CH₄', name: 'Methane', bondType: 'Single Covalent', angle: '109.5°', polarity: 'Nonpolar',
    description: 'Tetrahedral 3D symmetry (projected in 2D) makes methane a stable nonpolar greenhouse gas.',
    atoms: [
      {symbol: 'C', x: 150, y: 120, r: 24, color: '#64748B'},
      {symbol: 'H', x: 150, y: 50, r: 16, color: '#E2E8F0'},
      {symbol: 'H', x: 88, y: 158, r: 16, color: '#E2E8F0'},
      {symbol: 'H', x: 212, y: 158, r: 16, color: '#E2E8F0'},
      {symbol: 'H', x: 150, y: 192, r: 16, color: '#CBD5E1'},
    ],
    bonds: [{from: 0, to: 1, order: 1}, {from: 0, to: 2, order: 1}, {from: 0, to: 3, order: 1}, {from: 0, to: 4, order: 1}],
  },
  {
    id: 'nh3', formula: 'NH₃', name: 'Ammonia', bondType: 'Polar Covalent', angle: '107°', polarity: 'Polar',
    description: 'Trigonal pyramidal geometry driven by one unshared lone pair on nitrogen.',
    atoms: [
      {symbol: 'N', x: 150, y: 92, r: 26, color: '#3B82F6'},
      {symbol: 'H', x: 90, y: 152, r: 17, color: '#E2E8F0'},
      {symbol: 'H', x: 150, y: 166, r: 17, color: '#E2E8F0'},
      {symbol: 'H', x: 210, y: 152, r: 17, color: '#E2E8F0'},
    ],
    bonds: [{from: 0, to: 1, order: 1}, {from: 0, to: 2, order: 1}, {from: 0, to: 3, order: 1}],
  },
  {
    id: 'o2', formula: 'O₂', name: 'Dioxygen', bondType: 'Double Covalent', angle: 'Linear', polarity: 'Nonpolar',
    description: 'Two oxygen atoms share two electron pairs, sustaining aerobic life on Earth.',
    atoms: [
      {symbol: 'O', x: 105, y: 120, r: 26, color: '#EF4444'},
      {symbol: 'O', x: 195, y: 120, r: 26, color: '#EF4444'},
    ],
    bonds: [{from: 0, to: 1, order: 2}],
  },
  {
    id: 'nacl', formula: 'NaCl', name: 'Sodium Chloride', bondType: 'Ionic Bond', angle: 'Lattice', polarity: 'Ionic',
    description: 'Sodium transfers its outer electron to chlorine, forming attracted Na⁺ and Cl⁻ ions.',
    atoms: [
      {symbol: 'Na⁺', x: 104, y: 120, r: 24, color: '#818CF8'},
      {symbol: 'Cl⁻', x: 198, y: 120, r: 30, color: '#22C55E'},
    ],
    bonds: [{from: 0, to: 1, order: 1}],
  },
];
