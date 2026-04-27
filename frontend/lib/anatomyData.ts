// Copyright © 2026 Synapse Solutions. All Rights Reserved.

export interface AnatomyPart {
  id:          string
  name:        string
  description: string
  system:      string
  color:       string
  position:    [number, number, number]
  scale:       [number, number, number]
  shape:       'sphere' | 'capsule' | 'box' | 'torus'
}

export const ANATOMY_PARTS: AnatomyPart[] = [
  {
    id:          'brain',
    name:        'Brain',
    description: 'Central organ of the nervous system. Controls voluntary and involuntary functions.',
    system:      'Nervous',
    color:       '#FF9999',
    position:    [0, 1.65, 0.1],
    scale:       [0.22, 0.20, 0.22],
    shape:       'sphere',
  },
  {
    id:          'heart',
    name:        'Heart',
    description: 'Muscular pump that circulates blood through the circulatory system at ~70 bpm.',
    system:      'Cardiovascular',
    color:       '#FF3D71',
    position:    [-0.12, 0.8, 0.18],
    scale:       [0.14, 0.16, 0.14],
    shape:       'sphere',
  },
  {
    id:          'left-lung',
    name:        'Left Lung',
    description: 'Slightly smaller than the right lung — leaves room for the heart.',
    system:      'Respiratory',
    color:       '#FFB8B8',
    position:    [-0.24, 0.82, 0.05],
    scale:       [0.12, 0.22, 0.10],
    shape:       'capsule',
  },
  {
    id:          'right-lung',
    name:        'Right Lung',
    description: 'Largest of the two lungs with three lobes. Primary site of gas exchange.',
    system:      'Respiratory',
    color:       '#FFB8B8',
    position:    [0.24, 0.82, 0.05],
    scale:       [0.12, 0.22, 0.10],
    shape:       'capsule',
  },
  {
    id:          'liver',
    name:        'Liver',
    description: 'Largest internal organ. Performs 500+ functions including detoxification and bile production.',
    system:      'Digestive',
    color:       '#AA4400',
    position:    [0.2, 0.48, 0.08],
    scale:       [0.22, 0.14, 0.14],
    shape:       'sphere',
  },
  {
    id:          'stomach',
    name:        'Stomach',
    description: 'Muscular organ that churns food and begins chemical digestion with HCl.',
    system:      'Digestive',
    color:       '#EE8855',
    position:    [-0.1, 0.45, 0.12],
    scale:       [0.14, 0.12, 0.10],
    shape:       'sphere',
  },
  {
    id:          'spleen',
    name:        'Spleen',
    description: 'Filters blood and supports immune function. Located in the upper-left abdomen.',
    system:      'Lymphatic',
    color:       '#8855AA',
    position:    [-0.26, 0.50, 0.04],
    scale:       [0.09, 0.12, 0.08],
    shape:       'sphere',
  },
  {
    id:          'left-kidney',
    name:        'Left Kidney',
    description: 'Bean-shaped organ that filters ~200L of blood per day and produces urine.',
    system:      'Urinary',
    color:       '#DD6644',
    position:    [-0.22, 0.28, -0.06],
    scale:       [0.09, 0.13, 0.08],
    shape:       'capsule',
  },
  {
    id:          'right-kidney',
    name:        'Right Kidney',
    description: 'Slightly lower than the left kidney due to liver displacement.',
    system:      'Urinary',
    color:       '#DD6644',
    position:    [0.22, 0.3, -0.06],
    scale:       [0.09, 0.13, 0.08],
    shape:       'capsule',
  },
  {
    id:          'small-intestine',
    name:        'Small Intestine',
    description: '~6m long tube where most nutrient absorption occurs.',
    system:      'Digestive',
    color:       '#FFCC88',
    position:    [0, 0.1, 0.08],
    scale:       [0.22, 0.18, 0.14],
    shape:       'torus',
  },
  {
    id:          'large-intestine',
    name:        'Large Intestine',
    description: 'Absorbs water from indigestible food and passes waste to the rectum.',
    system:      'Digestive',
    color:       '#CC9966',
    position:    [0, 0.0, 0.05],
    scale:       [0.28, 0.22, 0.14],
    shape:       'torus',
  },
  {
    id:          'spine',
    name:        'Spinal Column',
    description: '33 vertebrae protecting the spinal cord. The central highway of the nervous system.',
    system:      'Skeletal',
    color:       '#EEEEDD',
    position:    [0, 0.6, -0.16],
    scale:       [0.05, 0.80, 0.05],
    shape:       'capsule',
  },
]

export const QUIZ_CHALLENGES = [
  { target: 'heart',           hint: 'Find the Heart!',             difficulty: 'easy',   timeMs: 12000, showPulse: true },
  { target: 'liver',           hint: 'Point to the Liver!',         difficulty: 'easy',   timeMs: 12000, showPulse: true },
  { target: 'brain',           hint: 'Touch the Brain!',            difficulty: 'easy',   timeMs: 10000, showPulse: true },
  { target: 'left-lung',       hint: 'Find the Left Lung!',         difficulty: 'medium', timeMs: 8000,  showPulse: false },
  { target: 'stomach',         hint: 'Locate the Stomach!',         difficulty: 'medium', timeMs: 8000,  showPulse: false },
  { target: 'spleen',          hint: 'Find the Spleen!',            difficulty: 'medium', timeMs: 8000,  showPulse: false },
  { target: 'left-kidney',     hint: 'Point to the Left Kidney!',   difficulty: 'hard',   timeMs: 5000,  showPulse: false },
  { target: 'small-intestine', hint: 'Find the Small Intestine!',   difficulty: 'hard',   timeMs: 5000,  showPulse: false },
  { target: 'spine',           hint: 'Touch the Spinal Column!',    difficulty: 'hard',   timeMs: 5000,  showPulse: false },
]

export const TOOLS = [
  { id: 'scalpel',   name: 'Scalpel',   position: [-1.2, 0.6, 0] as [number,number,number] },
  { id: 'scissors',  name: 'Scissors',  position: [ 1.2, 0.6, 0] as [number,number,number] },
  { id: 'forceps',   name: 'Forceps',   position: [-1.2, 0.2, 0] as [number,number,number] },
  { id: 'retractor', name: 'Retractor', position: [ 1.2, 0.2, 0] as [number,number,number] },
]

export const SDG_STATS = [
  { value: '4.7B', label: 'people lack access to essential health services' },
  { value: '300M', label: 'medical students worldwide with inadequate lab access' },
  { value: '0$',   label: 'cost to use Synapse — open to all, everywhere' },
]
