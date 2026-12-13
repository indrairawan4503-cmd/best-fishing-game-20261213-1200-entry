// config.js — every tunable number, species, spot, quest and piece of tackle
// for The Old Angler's Creek. One job: hold the game's data, no logic.

export const CANVAS_W = 1280;
export const CANVAS_H = 800;

// The waterline and the banks, in canvas pixels. The angler stands on the
// near bank at the left; the creek fills the rest of the frame.
export const WATER_TOP = 300;
export const BANK_TOP = 250;
export const ANGLER_X = 150;
export const ANGLER_Y = 292;

// A week of fishing: one new spot and one rare-fish quest per day.
export const SPOTS = [
  {
    day: 1, name: 'Mossy Bend', sky: ['#f7e8c8', '#e8c98f'], water: ['#7fb069', '#4e7a45'],
    depth: 'shallow', fish: ['chub', 'bluegill', 'perch'],
    quest: { species: 'bluegill', text: 'Catch a Bluegill over 0.30 kg' },
  },
  {
    day: 2, name: 'Willow Pool', sky: ['#f6dfae', '#dfb47e'], water: ['#6fa287', '#3f6b52'],
    depth: 'pool', fish: ['bluegill', 'perch', 'pumpkinseed'],
    quest: { species: 'perch', text: 'Catch a Yellow Perch over 0.45 kg' },
  },
  {
    day: 3, name: 'Old Mill Race', sky: ['#f2d49a', '#d9a86c'], water: ['#5f9a8a', '#35604f'],
    depth: 'current', fish: ['perch', 'pumpkinseed', 'bass'],
    quest: { species: 'pumpkinseed', text: 'Catch a Pumpkinseed over 0.25 kg' },
  },
  {
    day: 4, name: "Heron's Shallows", sky: ['#f8e3b0', '#e3b878'], water: ['#6ba58c', '#3d6e57'],
    depth: 'shallow', fish: ['bass', 'perch', 'trout'],
    quest: { species: 'bass', text: 'Catch a Largemouth Bass over 1.20 kg' },
  },
  {
    day: 5, name: 'Cedar Falls', sky: ['#eed391', '#d3a05f'], water: ['#5b8f9e', '#2f5a68'],
    depth: 'deep', fish: ['trout', 'bass', 'catfish'],
    quest: { species: 'trout', text: 'Catch a Rainbow Trout over 1.50 kg' },
  },
  {
    day: 6, name: 'Foggy Backwater', sky: ['#e9d6a8', '#c9a06b'], water: ['#577f7a', '#2e4f4a'],
    depth: 'deep', fish: ['catfish', 'trout', 'koi'],
    quest: { species: 'koi', text: 'Catch the Golden Koi of the backwater' },
  },
  {
    day: 7, name: 'The Grand Pool', sky: ['#f9e9c2', '#e5bd7d'], water: ['#4f8a7d', '#2a5247'],
    depth: 'deep', fish: ['catfish', 'koi', 'mossback'],
    quest: { species: 'mossback', text: 'Land the Old Mossback — the creek legend' },
  },
];

// Every fish the creek holds. Weight is in kilograms; value is coins per kilo.
export const SPECIES = {
  chub: {
    name: 'Creek Chub', body: '#8a7d5a', belly: '#d9cba0', fin: '#6b5f42', pattern: 'spots',
    minW: 0.08, maxW: 0.35, valuePerKg: 6, rarity: 'common',
    blurb: 'The creek\'s everyday minnow, grown bold.',
  },
  bluegill: {
    name: 'Bluegill', body: '#5a7fa8', belly: '#e8b45a', fin: '#3f5f7d', pattern: 'bars',
    minW: 0.1, maxW: 0.45, valuePerKg: 9, rarity: 'common',
    blurb: 'A sunfish with a copper belly and a brave heart.',
  },
  perch: {
    name: 'Yellow Perch', body: '#c9b458', belly: '#f2e3a0', fin: '#8a7a30', pattern: 'bars',
    minW: 0.15, maxW: 0.6, valuePerKg: 11, rarity: 'common',
    blurb: 'Striped gold, best where the current slows.',
  },
  pumpkinseed: {
    name: 'Pumpkinseed', body: '#c96a3a', belly: '#e8a54a', fin: '#8a4a26', pattern: 'spots',
    minW: 0.08, maxW: 0.35, valuePerKg: 10, rarity: 'common',
    blurb: 'A jewel of a sunfish, orange as autumn.',
  },
  bass: {
    name: 'Largemouth Bass', body: '#5a7a4a', belly: '#d9e0b8', fin: '#3f5a34', pattern: 'stripe',
    minW: 0.5, maxW: 2.4, valuePerKg: 14, rarity: 'uncommon',
    blurb: 'The creek\'s bruiser. Fights like it means it.',
  },
  trout: {
    name: 'Rainbow Trout', body: '#7a8a9a', belly: '#e8d0c0', fin: '#e86a6a', pattern: 'spots',
    minW: 0.4, maxW: 2.2, valuePerKg: 18, rarity: 'uncommon',
    blurb: 'A pink-sided jumper from the cold falls.',
  },
  catfish: {
    name: 'Channel Catfish', body: '#5a5a6a', belly: '#c9c9d9', fin: '#3a3a4a', pattern: 'plain',
    minW: 0.8, maxW: 4.5, valuePerKg: 12, rarity: 'uncommon',
    blurb: 'A whiskered bottom-dweller with a long memory.',
  },
  koi: {
    name: 'Golden Koi', body: '#e8a83a', belly: '#f7dc9a', fin: '#c98a2a', pattern: 'patches',
    minW: 0.6, maxW: 1.8, valuePerKg: 40, rarity: 'rare',
    blurb: 'A living coin, glimpsed once a season.',
  },
  mossback: {
    name: 'The Old Mossback', body: '#3a5a3a', belly: '#8aa87a', fin: '#243d24', pattern: 'moss',
    minW: 3.2, maxW: 5.8, valuePerKg: 30, rarity: 'legendary',
    blurb: 'Older than the mill. Moss on its back, stories in its eyes.',
  },
};

// Tackle for sale in the shop. Each item changes how the cast, the bite or
// the fight behaves. Prices in coins.
export const TACKLE = {
  rods: [
    { id: 'willow', name: 'Willow Twig Rod', price: 0, castBonus: 0, desc: 'Grandad\'s first rod. It has caught a thousand chub.' },
    { id: 'bamboo', name: 'Bamboo Rod', price: 25, castBonus: 25, desc: '+25 cast distance. A proper rod, at last.' },
    { id: 'angler', name: "The Old Angler's Rod", price: 70, castBonus: 55, desc: '+55 cast distance. The rod from the stories.' },
  ],
  reels: [
    { id: 'hand', name: 'Hand Line', price: 0, tensionEase: 0, desc: 'Just a line and your hands.' },
    { id: 'brass', name: 'Brass Reel', price: 30, tensionEase: 0.25, desc: 'Tension rises 25% slower. Smooth as butter.' },
    { id: 'silver', name: 'Silver Drag Reel', price: 80, tensionEase: 0.5, desc: 'Tension rises 50% slower. The fish tires first.' },
  ],
  baits: [
    { id: 'worm', name: 'Garden Worm', price: 0, biteBonus: 0, desc: 'Free, honest, and always in the tin.' },
    { id: 'cricket', name: 'Cricket', price: 8, biteBonus: 0.35, desc: 'Bites come 35% faster. The bluegill cannot resist.' },
    { id: 'minnow', name: 'Silver Minnow', price: 20, biteBonus: 0.7, desc: 'Bites come 70% faster. Big fish notice.' },
  ],
};

// Fight tuning: tension is 0..100, the green zone is where reeling is safe.
export const FIGHT = {
  greenLow: 30,
  greenHigh: 70,
  snapAt: 100,
  escapeDistance: 420,
  reelSpeed: 150,
  fishPull: 60,
};

// A day lasts this many casts before the sun sets and the ledger opens.
export const CASTS_PER_DAY = 6;

// Coins the day's ledger pays for a completed quest.
export const QUEST_BONUS = 15;
