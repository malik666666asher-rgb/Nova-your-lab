export interface QuizQuestion {
  id: string;
  category: string;
  difficulty: 'easy' | 'medium' | 'hard';
  question: string;
  options: [string, string, string, string];
  correctIndex: number;
  explanation: string;
}

export const QUIZ_CATEGORIES = [
  'All',
  'Physics',
  'Chemistry',
  'Biology',
  'Mathematics',
  'Astronomy',
  'General Science',
  'Computer Science',
];

export const QUIZ_BANK: QuizQuestion[] = [
  // Physics
  {
    id: 'q-phy-1', category: 'Physics', difficulty: 'easy',
    question: 'What is the SI unit of electrical resistance?',
    options: ['Volt', 'Ampere', 'Ohm', 'Watt'], correctIndex: 2,
    explanation: 'Electrical resistance is measured in Ohms (Ω), defined as volts divided by amperes.',
  },
  {
    id: 'q-phy-2', category: 'Physics', difficulty: 'easy',
    question: 'On Earth, what is the approximate acceleration due to gravity?',
    options: ['1.6 m/s²', '9.8 m/s²', '14.2 m/s²', '24.8 m/s²'], correctIndex: 1,
    explanation: 'Near Earth’s surface, objects fall freely with acceleration g ≈ 9.81 m/s².',
  },
  {
    id: 'q-phy-3', category: 'Physics', difficulty: 'medium',
    question: 'If a car doubles its speed, how does its kinetic energy change?',
    options: ['Stays the same', 'Doubles (2×)', 'Quadruples (4×)', 'Increases 8×'], correctIndex: 2,
    explanation: 'Kinetic energy is KE = ½mv². Squaring velocity multiplies energy by 2² = 4.',
  },
  {
    id: 'q-phy-4', category: 'Physics', difficulty: 'medium',
    question: 'Which electromagnetic wave has the highest frequency?',
    options: ['Radio waves', 'Infrared', 'Ultraviolet', 'Gamma rays'], correctIndex: 3,
    explanation: 'Gamma rays carry the shortest wavelengths and highest frequencies/photon energies.',
  },
  {
    id: 'q-phy-5', category: 'Physics', difficulty: 'hard',
    question: 'A simple pendulum on Earth has period T. What happens to T if its length is quadrupled?',
    options: ['Halves', 'Stays the same', 'Doubles', 'Quadruples'], correctIndex: 2,
    explanation: 'T = 2π√(L/g). Multiplying L by 4 multiplies √L by 2, so the period doubles.',
  },
  // Chemistry
  {
    id: 'q-chem-1', category: 'Chemistry', difficulty: 'easy',
    question: 'What is the chemical symbol for Gold?',
    options: ['Ag', 'Gd', 'Au', 'Go'], correctIndex: 2,
    explanation: 'Au comes from the Latin word for gold, aurum.',
  },
  {
    id: 'q-chem-2', category: 'Chemistry', difficulty: 'easy',
    question: 'What pH value represents pure neutral water at 25 °C?',
    options: ['0', '5', '7', '14'], correctIndex: 2,
    explanation: 'Pure water has equal H⁺ and OH⁻ concentrations, giving pH = 7.0.',
  },
  {
    id: 'q-chem-3', category: 'Chemistry', difficulty: 'medium',
    question: 'Which gas makes up roughly 78% of Earth’s dry atmosphere?',
    options: ['Oxygen', 'Nitrogen', 'Argon', 'Carbon dioxide'], correctIndex: 1,
    explanation: 'Atmospheric air is approximately 78% N₂, 21% O₂, and ~1% argon and trace gases.',
  },
  {
    id: 'q-chem-4', category: 'Chemistry', difficulty: 'medium',
    question: 'Isotopes of the same element always share the same number of:',
    options: ['Neutrons', 'Protons', 'Mass units', 'Nucleons'], correctIndex: 1,
    explanation: 'Isotopes have identical proton counts (same element) but different neutron counts.',
  },
  {
    id: 'q-chem-5', category: 'Chemistry', difficulty: 'hard',
    question: 'What is the approximate bond angle in a water (H₂O) molecule?',
    options: ['90°', '104.5°', '120°', '180°'], correctIndex: 1,
    explanation: 'Two lone pairs on oxygen repel the bonding pairs, bending H₂O from 109.5° down to ~104.5°.',
  },
  // Biology
  {
    id: 'q-bio-1', category: 'Biology', difficulty: 'easy',
    question: 'Which blood cells transport oxygen throughout the human body?',
    options: ['White blood cells', 'Red blood cells', 'Platelets', 'Neurons'], correctIndex: 1,
    explanation: 'Red blood cells contain hemoglobin, which binds and carries oxygen.',
  },
  {
    id: 'q-bio-2', category: 'Biology', difficulty: 'easy',
    question: 'Which molecule carries genetic instructions inside most living organisms?',
    options: ['ATP', 'DNA', 'Starch', 'Cholesterol'], correctIndex: 1,
    explanation: 'Deoxyribonucleic acid (DNA) stores hereditary instructions in nucleotide sequences.',
  },
  {
    id: 'q-bio-3', category: 'Biology', difficulty: 'medium',
    question: 'How many chambers does a healthy human heart contain?',
    options: ['Two', 'Three', 'Four', 'Five'], correctIndex: 2,
    explanation: 'Two upper atria and two lower ventricles separate pulmonary and systemic circulation.',
  },
  {
    id: 'q-bio-4', category: 'Biology', difficulty: 'medium',
    question: 'In a typical food chain, about what percentage of energy transfers to the next trophic level?',
    options: ['1%', '10%', '50%', '90%'], correctIndex: 1,
    explanation: 'The 10% rule estimates that roughly 90% of energy is lost as heat and metabolism at each step.',
  },
  {
    id: 'q-bio-5', category: 'Biology', difficulty: 'hard',
    question: 'During which cellular process are haploid gametes (23 chromosomes) produced?',
    options: ['Mitosis', 'Meiosis', 'Osmosis', 'Glycolysis'], correctIndex: 1,
    explanation: 'Meiosis halves chromosome count across two divisions to create genetically diverse gametes.',
  },
  // Mathematics
  {
    id: 'q-math-1', category: 'Mathematics', difficulty: 'easy',
    question: 'What is the sum of interior angles inside any Euclidean triangle?',
    options: ['90°', '180°', '270°', '360°'], correctIndex: 1,
    explanation: 'The three interior angles of any flat triangle always add up to 180°.',
  },
  {
    id: 'q-math-2', category: 'Mathematics', difficulty: 'easy',
    question: 'Solve for x: 2x + 6 = 18.',
    options: ['4', '6', '8', '12'], correctIndex: 1,
    explanation: 'Subtract 6 to get 2x = 12, then divide by 2 to get x = 6.',
  },
  {
    id: 'q-math-3', category: 'Mathematics', difficulty: 'medium',
    question: 'What is the derivative of f(x) = x³ with respect to x?',
    options: ['x²', '2x²', '3x²', '3x³'], correctIndex: 2,
    explanation: 'By the power rule, d/dx(xⁿ) = n·xⁿ⁻¹, so d/dx(x³) = 3x².',
  },
  {
    id: 'q-math-4', category: 'Mathematics', difficulty: 'hard',
    question: 'What is log₂(64)?',
    options: ['5', '6', '7', '8'], correctIndex: 1,
    explanation: 'Because 2⁶ = 64, the base-2 logarithm of 64 is 6.',
  },
  // Astronomy
  {
    id: 'q-ast-1', category: 'Astronomy', difficulty: 'easy',
    question: 'Which planet in our Solar System is known for its prominent icy ring system?',
    options: ['Mars', 'Jupiter', 'Saturn', 'Mercury'], correctIndex: 2,
    explanation: 'Saturn possesses the most extensive and reflective ring system of any planet.',
  },
  {
    id: 'q-ast-2', category: 'Astronomy', difficulty: 'medium',
    question: 'Approximately how long does sunlight take to reach Earth?',
    options: ['8 seconds', '8 minutes 20 seconds', '24 minutes', '4.2 hours'], correctIndex: 1,
    explanation: 'At 299,792 km/s, light covers 149.6 million km in roughly 499 seconds (~8m 20s).',
  },
  {
    id: 'q-ast-3', category: 'Astronomy', difficulty: 'medium',
    question: 'Which planet rotates nearly sideways with an axial tilt around 98°?',
    options: ['Venus', 'Saturn', 'Uranus', 'Neptune'], correctIndex: 2,
    explanation: 'Uranus has an extreme 98° tilt, giving it 42-year seasons of sunlight and darkness.',
  },
  {
    id: 'q-ast-4', category: 'Astronomy', difficulty: 'hard',
    question: 'What is the closest known star system to our Sun?',
    options: ['Sirius', 'Alpha Centauri', 'Betelgeuse', 'Vega'], correctIndex: 1,
    explanation: 'The Alpha Centauri triple system (including Proxima Centauri) lies ~4.24–4.37 light-years away.',
  },
  // General Science
  {
    id: 'q-gen-1', category: 'General Science', difficulty: 'easy',
    question: 'At what temperature are Celsius and Fahrenheit exactly equal?',
    options: ['0°', '-20°', '-40°', '32°'], correctIndex: 2,
    explanation: 'Solving C = (5/9)(C − 32) yields −40°C = −40°F.',
  },
  {
    id: 'q-gen-2', category: 'General Science', difficulty: 'medium',
    question: 'Why does ice float on liquid water?',
    options: ['Ice absorbs air bubbles only', 'Hydrogen bonds form a less dense lattice', 'Ice has higher pressure', 'Gravity pulls liquids faster'], correctIndex: 1,
    explanation: 'When water freezes, hydrogen bonds space molecules further apart, reducing density below liquid water.',
  },
  // Computer Science
  {
    id: 'q-cs-1', category: 'Computer Science', difficulty: 'easy',
    question: 'How many bits make up one standard byte?',
    options: ['4', '8', '16', '32'], correctIndex: 1,
    explanation: 'A byte consists of 8 binary bits, representing 256 possible values (0–255).',
  },
  {
    id: 'q-cs-2', category: 'Computer Science', difficulty: 'medium',
    question: 'What is the average time complexity of binary search on a sorted array of n items?',
    options: ['O(1)', 'O(log n)', 'O(n)', 'O(n²)'], correctIndex: 1,
    explanation: 'Each comparison halves the remaining search interval, requiring at most ⌈log₂ n⌉ steps.',
  },
  {
    id: 'q-cs-3', category: 'Computer Science', difficulty: 'hard',
    question: 'Which logic gate outputs 1 only when BOTH of its inputs are 1?',
    options: ['OR', 'XOR', 'AND', 'NOR'], correctIndex: 2,
    explanation: 'An AND gate performs logical conjunction, returning true solely when all inputs are true.',
  },
];
