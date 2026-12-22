export interface ScienceLesson {
  id: string;
  categoryId: string;
  title: string;
  level: 'Beginner' | 'Intermediate' | 'Advanced';
  duration: string;
  summary: string;
  objectives: string[];
  explanation: string[];
  formula?: string;
  realWorldExample: string;
  relatedLabId?: string;
  quizQuestion: {
    question: string;
    options: string[];
    correctIndex: number;
    explanation: string;
  };
}

export interface ScienceCategory {
  id: string;
  name: string;
  shortDesc: string;
  accent: string;
}

export const SCIENCE_CATEGORIES: ScienceCategory[] = [
  {id: 'physics', name: 'Physics', shortDesc: 'Motion, energy, waves, light, and electromagnetism.', accent: '#06B6D4'},
  {id: 'chemistry', name: 'Chemistry', shortDesc: 'Atoms, bonding, periodic trends, acids, and reactions.', accent: '#6366F1'},
  {id: 'biology', name: 'Biology', shortDesc: 'Cells, genetics, ecosystems, and living systems.', accent: '#10B981'},
  {id: 'astronomy', name: 'Astronomy', shortDesc: 'Stars, orbits, galaxies, and planetary science.', accent: '#38BDF8'},
  {id: 'mathematics', name: 'Mathematics', shortDesc: 'Algebra, geometry, calculus intuition, and probability.', accent: '#F59E0B'},
  {id: 'environmental', name: 'Environmental Science', shortDesc: 'Climate cycles, biodiversity, and clean energy.', accent: '#22C55E'},
  {id: 'earth', name: 'Earth Science', shortDesc: 'Plate tectonics, rock cycle, atmosphere, and oceans.', accent: '#0EA5E9'},
  {id: 'technology', name: 'Technology', shortDesc: 'Computing logic, networks, sensors, and optics.', accent: '#818CF8'},
  {id: 'engineering', name: 'Engineering', shortDesc: 'Structures, control systems, materials, and design.', accent: '#F97316'},
];

export const SCIENCE_LESSONS: ScienceLesson[] = [
  // Physics
  {
    id: 'phy-newton-laws',
    categoryId: 'physics',
    title: "Newton's Laws of Motion",
    level: 'Beginner',
    duration: '6 min',
    summary: 'How inertia, force, mass, and action-reaction govern every moving object.',
    objectives: [
      'Explain inertia using everyday examples.',
      'Calculate force using F = m × a.',
      'Identify action-reaction pairs acting on different objects.',
    ],
    explanation: [
      'First Law (Inertia): An object stays at rest or moves at constant velocity unless a net external force acts on it.',
      'Second Law (Acceleration): Acceleration is directly proportional to net force and inversely proportional to mass: F = ma.',
      'Third Law (Interaction): Whenever object A pushes object B, object B pushes object A with equal magnitude in the opposite direction.',
    ],
    formula: 'F = m × a   (Newtons = kg × m/s²)',
    realWorldExample: 'When a spacecraft fires thrusters backward in vacuum, exhaust gases are pushed back and the spacecraft accelerates forward.',
    relatedLabId: 'gravity',
    quizQuestion: {
      question: 'What net force accelerates a 4 kg object at 3 m/s²?',
      options: ['7 N', '12 N', '1.33 N', '24 N'],
      correctIndex: 1,
      explanation: 'Using F = m × a: 4 kg × 3 m/s² = 12 N.',
    },
  },
  {
    id: 'phy-waves-sound',
    categoryId: 'physics',
    title: 'Mechanical Waves & Sound',
    level: 'Intermediate',
    duration: '7 min',
    summary: 'Frequency, wavelength, amplitude, and how vibrations travel through matter.',
    objectives: [
      'Distinguish frequency (pitch) from amplitude (loudness).',
      'Apply the wave equation v = f × λ.',
      'Explain why sound cannot travel in a vacuum.',
    ],
    explanation: [
      'Sound travels as longitudinal pressure waves consisting of compressions and rarefactions inside gases, liquids, or solids.',
      'Higher frequency produces a higher pitch measured in Hertz (Hz); larger amplitude carries more energy and sounds louder.',
      'In dry air at 20 °C, sound travels at roughly 343 m/s, much faster in water (~1,480 m/s) and steel (~5,960 m/s).',
    ],
    formula: 'v = f × λ',
    realWorldExample: 'Ultrasound imaging uses high-frequency sound waves above 20 kHz to map soft tissues safely.',
    relatedLabId: 'sound',
    quizQuestion: {
      question: 'Which property of a sound wave mainly determines its pitch?',
      options: ['Amplitude', 'Frequency', 'Phase', 'Density'],
      correctIndex: 1,
      explanation: 'Pitch corresponds to the frequency of vibration measured in Hertz (Hz).',
    },
  },
  {
    id: 'phy-optics-snell',
    categoryId: 'physics',
    title: 'Refraction & Snell’s Law',
    level: 'Advanced',
    duration: '8 min',
    summary: 'Why light bends when crossing boundaries between transparent media.',
    objectives: [
      'Relate refractive index to the speed of light in a medium.',
      'Predict bending direction using n₁ sin(θ₁) = n₂ sin(θ₂).',
      'Describe total internal reflection.',
    ],
    explanation: [
      'Light slows down inside denser optical media like glass or water. The refractive index n = c / v quantifies this slowing.',
      'When entering a higher-index medium at an angle, light bends toward the normal line; exiting into air, it bends away.',
      'Above the critical angle inside a high-index material, light reflects completely — the principle behind fiber optics.',
    ],
    formula: 'n₁ sin(θ₁) = n₂ sin(θ₂)',
    realWorldExample: 'High-speed internet travels across oceans through hair-thin glass fibers relying on total internal reflection.',
    relatedLabId: 'optics',
    quizQuestion: {
      question: 'Light moves from air (n ≈ 1.0) into glass (n ≈ 1.5) at an angle. Which way does it bend?',
      options: ['Toward the normal', 'Away from the normal', 'Straight without bending', 'Back into air'],
      correctIndex: 0,
      explanation: 'Entering a higher refractive index medium causes light to slow down and bend toward the normal.',
    },
  },
  // Chemistry
  {
    id: 'chem-atomic-structure',
    categoryId: 'chemistry',
    title: 'Atomic Structure & Shells',
    level: 'Beginner',
    duration: '6 min',
    summary: 'Protons, neutrons, electrons, and how electron shells determine chemistry.',
    objectives: [
      'Locate protons, neutrons, and electrons inside an atom.',
      'Use atomic number to identify an element.',
      'Explain why valence electrons drive chemical behavior.',
    ],
    explanation: [
      'Every atom consists of a dense central nucleus containing positively charged protons and neutral neutrons, surrounded by negatively charged electrons.',
      'The atomic number (Z) equals the number of protons and uniquely identifies the element.',
      'Outermost (valence) electrons participate in bonding; atoms generally become more stable with a full valence shell.',
    ],
    formula: 'Mass Number A = Z (protons) + N (neutrons)',
    realWorldExample: 'Sodium (1 valence electron) and chlorine (7 valence electrons) readily form stable table salt (NaCl).',
    relatedLabId: 'atom',
    quizQuestion: {
      question: 'What determines the identity of a chemical element?',
      options: ['Number of neutrons', 'Number of protons', 'Atomic mass', 'Number of shells'],
      correctIndex: 1,
      explanation: 'The atomic number — the count of protons in the nucleus — uniquely defines every element.',
    },
  },
  {
    id: 'chem-acids-bases',
    categoryId: 'chemistry',
    title: 'Acids, Bases & the pH Scale',
    level: 'Intermediate',
    duration: '6 min',
    summary: 'Logarithmic hydrogen-ion concentration and safe household examples.',
    objectives: [
      'Interpret pH values from 0 (strongly acidic) to 14 (strongly basic).',
      'Explain why each pH unit represents a 10× change in acidity.',
      'Describe neutralization between an acid and a base.',
    ],
    explanation: [
      'Pure water at 25 °C has a neutral pH of 7.0. Solutions releasing excess H⁺ ions have pH below 7 (acids); solutions producing OH⁻ or accepting H⁺ have pH above 7 (bases).',
      'Because the pH scale is logarithmic, lemon juice (pH 2) is 1,000 times more acidic than coffee (pH 5).',
      'Neutralization combines an acid and a base to produce water and a salt.',
    ],
    formula: 'pH = -log₁₀[H⁺]',
    realWorldExample: 'Ocean ecosystems and human blood tightly buffer pH to keep enzymes functioning properly.',
    relatedLabId: 'ph',
    quizQuestion: {
      question: 'How much more acidic is a solution with pH 3 compared to pH 5?',
      options: ['2× more acidic', '10× more acidic', '20× more acidic', '100× more acidic'],
      correctIndex: 3,
      explanation: 'Each whole pH step is a factor of 10, so 2 steps equal 10² = 100×.',
    },
  },
  {
    id: 'chem-bonding',
    categoryId: 'chemistry',
    title: 'Ionic vs. Covalent Bonding',
    level: 'Advanced',
    duration: '8 min',
    summary: 'Electronegativity differences and how molecular geometry emerges.',
    objectives: [
      'Compare electron transfer (ionic) and electron sharing (covalent).',
      'Explain polar covalent bonds and dipoles.',
      'Connect molecular shape to physical properties.',
    ],
    explanation: [
      'Ionic bonds form when atoms with very different electronegativities transfer electrons, producing oppositely charged ions held by electrostatic attraction.',
      'Covalent bonds share electron pairs between nonmetals. Unequal sharing creates polar molecules like water (H₂O), whose bent 104.5° geometry enables hydrogen bonding.',
      'Hydrogen bonds give water its unusually high boiling point and allow ice to float.',
    ],
    realWorldExample: 'Water’s polarity makes it a superb solvent for nutrients inside living cells.',
    relatedLabId: 'molecule',
    quizQuestion: {
      question: 'Which bond type involves sharing electron pairs between nonmetal atoms?',
      options: ['Ionic bond', 'Covalent bond', 'Metallic bond', 'Nuclear force'],
      correctIndex: 1,
      explanation: 'Covalent bonding shares electron pairs between atoms to achieve stable outer shells.',
    },
  },
  // Biology
  {
    id: 'bio-cells',
    categoryId: 'biology',
    title: 'Inside the Living Cell',
    level: 'Beginner',
    duration: '6 min',
    summary: 'Comparing animal and plant cell organelles and their specialized jobs.',
    objectives: [
      'Identify the nucleus, mitochondria, membrane, and ribosomes.',
      'Distinguish plant-specific structures (cell wall, chloroplast, large vacuole).',
      'Summarize how organelles collaborate.',
    ],
    explanation: [
      'Cells are the fundamental structural and functional units of life. Eukaryotic cells enclose organelles inside specialized membranes.',
      'The nucleus stores DNA blueprints; ribosomes synthesize proteins; mitochondria generate usable ATP energy through cellular respiration.',
      'Plant cells add rigid cellulose cell walls for structural support and chloroplasts to capture sunlight.',
    ],
    realWorldExample: 'Muscle cells contain thousands of mitochondria to sustain rapid contractions.',
    relatedLabId: 'cell',
    quizQuestion: {
      question: 'Which organelle is responsible for photosynthesis in plant cells?',
      options: ['Mitochondrion', 'Golgi apparatus', 'Chloroplast', 'Lysosome'],
      correctIndex: 2,
      explanation: 'Chloroplasts contain chlorophyll and convert sunlight, water, and CO₂ into glucose.',
    },
  },
  {
    id: 'bio-photosynthesis',
    categoryId: 'biology',
    title: 'Photosynthesis & Energy Flow',
    level: 'Intermediate',
    duration: '7 min',
    summary: 'How light energy drives carbon fixation and feeds ecosystems.',
    objectives: [
      'Write the balanced chemical equation for photosynthesis.',
      'Explain limiting factors: light intensity, CO₂, and temperature.',
      'Connect chloroplasts to food webs.',
    ],
    explanation: [
      'Photosynthesis converts solar energy into chemical energy stored in glucose while releasing oxygen as a byproduct.',
      'Light-dependent reactions capture photons inside thylakoid membranes to generate ATP and NADPH; the Calvin cycle uses them to fix carbon dioxide into sugars.',
      'Increasing light or CO₂ accelerates photosynthesis only until another factor becomes limiting.',
    ],
    formula: '6CO₂ + 6H₂O + light → C₆H₁₂O₆ + 6O₂',
    realWorldExample: 'Marine phytoplankton and terrestrial forests together produce the oxygen we breathe.',
    relatedLabId: 'photosynthesis',
    quizQuestion: {
      question: 'Which gas is released as a byproduct during oxygenic photosynthesis?',
      options: ['Carbon dioxide', 'Nitrogen', 'Oxygen', 'Methane'],
      correctIndex: 2,
      explanation: 'Splitting water molecules during the light-dependent reactions releases O₂ gas.',
    },
  },
  {
    id: 'bio-genetics',
    categoryId: 'biology',
    title: 'Mendelian Genetics & Alleles',
    level: 'Advanced',
    duration: '8 min',
    summary: 'Predicting inherited traits using genotypes, dominance, and Punnett squares.',
    objectives: [
      'Differentiate genotype from phenotype.',
      'Build a monohybrid Punnett square.',
      'Calculate probability ratios for offspring.',
    ],
    explanation: [
      'Diploid organisms inherit two alleles for each gene—one from each parent. Dominant alleles mask recessive alleles in heterozygous pairs (Aa).',
      'Crossing two heterozygotes (Aa × Aa) produces a classic 1 AA : 2 Aa : 1 aa genotype ratio and a 3:1 dominant-to-recessive phenotype ratio.',
    ],
    realWorldExample: 'Understanding allele inheritance underpins modern agricultural breeding and genetic counseling.',
    relatedLabId: 'genetics',
    quizQuestion: {
      question: 'In a cross between two heterozygous parents (Aa × Aa), what fraction of offspring are expected to be homozygous recessive (aa)?',
      options: ['0%', '25%', '50%', '75%'],
      correctIndex: 1,
      explanation: 'The four equally likely combinations are AA, Aa, aA, and aa—so 1 out of 4 (25%) is aa.',
    },
  },
  // Astronomy
  {
    id: 'ast-orbits',
    categoryId: 'astronomy',
    title: 'Gravity & Planetary Orbits',
    level: 'Beginner',
    duration: '6 min',
    summary: 'Why planets follow curved paths around the Sun without crashing into it.',
    objectives: [
      'Explain how forward velocity and gravity balance in orbit.',
      'Define an Astronomical Unit (AU).',
      'Compare inner rocky planets and outer gas/ice giants.',
    ],
    explanation: [
      'An orbit is continuous free fall around a massive body. Planets move sideways fast enough that as gravity pulls them inward, the curved surface or orbital center keeps receding.',
      'One Astronomical Unit (1 AU ≈ 149.6 million km) is the average Earth–Sun distance.',
      'Planets closer to the Sun experience stronger gravity and complete their years much faster.',
    ],
    formula: 'F = G × (m₁ m₂) / r²',
    realWorldExample: 'GPS satellites orbit Earth at ~20,200 km altitude, carefully timed for global navigation.',
    quizQuestion: {
      question: 'Approximately what does 1 Astronomical Unit (AU) represent?',
      options: ['Earth-Moon distance', 'Average Earth-Sun distance', 'Diameter of the Sun', 'Distance to Alpha Centauri'],
      correctIndex: 1,
      explanation: '1 AU equals roughly 149.6 million kilometers, the average distance between Earth and the Sun.',
    },
  },
  {
    id: 'ast-stars',
    categoryId: 'astronomy',
    title: 'Stellar Lifecycle & Fusion',
    level: 'Intermediate',
    duration: '7 min',
    summary: 'From hydrogen nebulae to main sequence stars, red giants, and supernovae.',
    objectives: [
      'Describe nuclear fusion inside a star’s core.',
      'Compare the fate of Sun-like stars vs. massive stars.',
    ],
    explanation: [
      'Stars shine by fusing hydrogen nuclei into helium under extreme core temperature and pressure, converting a tiny fraction of mass into energy via E = mc².',
      'Low- and medium-mass stars like the Sun expand into red giants and shed outer layers to leave white dwarfs; massive stars end in core-collapse supernovae that forge heavy elements.',
    ],
    formula: 'E = mc²',
    realWorldExample: 'Carbon, oxygen, and iron in our bodies were synthesized inside ancient stars and spread by supernovae.',
    quizQuestion: {
      question: 'What primary process powers main-sequence stars like our Sun?',
      options: ['Chemical combustion', 'Nuclear fission of uranium', 'Hydrogen-to-helium nuclear fusion', 'Gravitational friction'],
      correctIndex: 2,
      explanation: 'Extreme core pressure fuses hydrogen protons into helium, releasing enormous energy.',
    },
  },
  // Mathematics
  {
    id: 'math-functions',
    categoryId: 'mathematics',
    title: 'Linear & Quadratic Functions',
    level: 'Beginner',
    duration: '6 min',
    summary: 'Understanding slope, intercepts, and parabolic trajectories visually.',
    objectives: [
      'Read slope and y-intercept from y = mx + b.',
      'Recognize parabolic curves produced by x² terms.',
    ],
    explanation: [
      'Linear equations describe constant rates of change with straight-line graphs. The slope m measures rise over run.',
      'Quadratic functions y = ax² + bx + c curve symmetrically around a vertex and naturally describe projectile motion under constant gravity.',
    ],
    formula: 'x = (-b ± √(b² - 4ac)) / (2a)',
    realWorldExample: 'Predicting the peak height and landing range of a thrown ball uses quadratic equations.',
    relatedLabId: 'projectile',
    quizQuestion: {
      question: 'In y = 3x − 5, what is the slope of the line?',
      options: ['−5', '3', '−3', '5'],
      correctIndex: 1,
      explanation: 'In slope-intercept form y = mx + b, m is the slope, which equals 3.',
    },
  },
  {
    id: 'math-probability',
    categoryId: 'mathematics',
    title: 'Probability & Distributions',
    level: 'Intermediate',
    duration: '6 min',
    summary: 'Quantifying uncertainty, independent events, and expected value.',
    objectives: [
      'Compute compound probabilities for independent events.',
      'Distinguish theoretical from experimental probability.',
    ],
    explanation: [
      'Probability ranges from 0 (impossible) to 1 (certain). For independent events A and B, P(A and B) = P(A) × P(B).',
      'As the number of trials grows, observed frequencies converge toward theoretical probabilities (Law of Large Numbers).',
    ],
    formula: 'P(A) = favorable outcomes / total equally likely outcomes',
    realWorldExample: 'Weather forecasts, medical testing, and genetic counseling rely on probability.',
    quizQuestion: {
      question: 'What is the probability of flipping two heads in a row with a fair coin?',
      options: ['1/2', '1/3', '1/4', '1/8'],
      correctIndex: 2,
      explanation: 'Each flip is independent: 1/2 × 1/2 = 1/4 (25%).',
    },
  },
  // Environmental Science
  {
    id: 'env-carbon-cycle',
    categoryId: 'environmental',
    title: 'The Carbon Cycle & Climate',
    level: 'Beginner',
    duration: '6 min',
    summary: 'How carbon moves between atmosphere, oceans, rocks, and living things.',
    objectives: [
      'Identify natural carbon sinks and sources.',
      'Explain the greenhouse effect mechanism.',
    ],
    explanation: [
      'Carbon continuously cycles through photosynthesis, respiration, ocean absorption, and rock weathering.',
      'Greenhouse gases like CO₂ and methane trap outgoing infrared radiation, warming the planet’s surface. Rapid fossil-fuel emissions increase atmospheric CO₂ faster than natural sinks can absorb it.',
    ],
    realWorldExample: 'Solar and wind power replace combustion electricity generation, lowering lifecycle carbon intensity.',
    quizQuestion: {
      question: 'Which process removes CO₂ directly from the atmosphere into living plant biomass?',
      options: ['Respiration', 'Combustion', 'Photosynthesis', 'Evaporation'],
      correctIndex: 2,
      explanation: 'Photosynthesis converts atmospheric CO₂ into organic carbon compounds inside plants and algae.',
    },
  },
  // Earth Science
  {
    id: 'earth-tectonics',
    categoryId: 'earth',
    title: 'Plate Tectonics & Earthquakes',
    level: 'Intermediate',
    duration: '6 min',
    summary: 'Moving lithospheric plates, mountain building, and seismic waves.',
    objectives: [
      'Distinguish divergent, convergent, and transform boundaries.',
      'Explain why earthquakes cluster along plate margins.',
    ],
    explanation: [
      'Earth’s outer shell (lithosphere) is broken into rigid tectonic plates floating atop the slowly convecting mantle.',
      'Divergent boundaries pull apart creating new ocean crust; convergent boundaries build mountains and subduction zones; transform faults slide laterally producing sudden seismic energy release.',
    ],
    realWorldExample: 'The Himalayas continue rising several millimeters per year from the collision of the Indian and Eurasian plates.',
    quizQuestion: {
      question: 'What boundary type forms when two tectonic plates slide horizontally past one another?',
      options: ['Divergent', 'Convergent', 'Transform', 'Subduction'],
      correctIndex: 2,
      explanation: 'Transform boundaries involve lateral sliding motion, often generating major earthquakes.',
    },
  },
  // Technology
  {
    id: 'tech-binary-logic',
    categoryId: 'technology',
    title: 'Binary Numbers & Logic Gates',
    level: 'Beginner',
    duration: '6 min',
    summary: 'How voltage highs and lows become text, images, and computation.',
    objectives: [
      'Convert small binary numbers to decimal.',
      'Trace truth tables for AND, OR, and NOT gates.',
    ],
    explanation: [
      'Digital processors store information as bits (0 or 1), implemented reliably with transistors acting as tiny electronic switches.',
      'Combining simple Boolean gates (AND, OR, NOT, NAND) enables arithmetic, memory registers, and full computer architectures.',
    ],
    formula: '1011₂ = 1×8 + 0×4 + 1×2 + 1×1 = 11₁₀',
    realWorldExample: 'Every smartphone photo is stored as millions of binary-encoded red, green, and blue pixel values.',
    relatedLabId: 'circuit',
    quizQuestion: {
      question: 'What is the decimal value of binary 1010?',
      options: ['8', '10', '12', '14'],
      correctIndex: 1,
      explanation: '1×8 + 0×4 + 1×2 + 0×1 = 10.',
    },
  },
  // Engineering
  {
    id: 'eng-circuits-ohm',
    categoryId: 'engineering',
    title: 'Ohm’s Law & Electrical Design',
    level: 'Intermediate',
    duration: '7 min',
    summary: 'Balancing voltage, current, and resistance in safe practical circuits.',
    objectives: [
      'Calculate current, voltage, or resistance with V = I × R.',
      'Estimate electrical power dissipation using P = V × I.',
    ],
    explanation: [
      'Voltage (V) acts like electrical pressure pushing charge; current (I, Amperes) measures flow rate; resistance (R, Ohms) opposes current flow.',
      'Engineers choose resistor values to protect LEDs and integrated circuits from excessive current and overheating.',
    ],
    formula: 'V = I × R   |   P = V × I',
    realWorldExample: 'A USB charger steps down mains voltage to safe low-voltage DC power for phone batteries.',
    relatedLabId: 'circuit',
    quizQuestion: {
      question: 'A 12 V battery connects across a 6 Ω resistor. What current flows?',
      options: ['0.5 A', '2 A', '6 A', '72 A'],
      correctIndex: 1,
      explanation: 'I = V / R = 12 V / 6 Ω = 2 A.',
    },
  },
];
