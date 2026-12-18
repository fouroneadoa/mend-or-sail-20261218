// MEND OR SAIL data: every counted system is built here and counted by tools/audit.mjs.
// 432 cards = 48 named kinds x 9 weathers; 36 gusts; 18 harbors; 24 tools.

export const SUITS = [
  { id: 'canvas', name: 'Canvas', color: '#6f9b4a', dark: '#42652a', icon: 'square', beats: 'tar' },
  { id: 'tar', name: 'Tar', color: '#7a4a63', dark: '#4c2b3e', icon: 'drop', beats: 'rope' },
  { id: 'rope', name: 'Rope', color: '#d96f32', dark: '#94431a', icon: 'knot', beats: 'brass' },
  { id: 'brass', name: 'Brass', color: '#c79a12', dark: '#7d6107', icon: 'ring', beats: 'canvas' },
];
export const suitById = (id) => SUITS.find((s) => s.id === id);
export const counters = (suitId, galeSuitId) => suitById(suitId)?.beats === galeSuitId;

// 12 archetypes; each suit names its own version, so 4 x 12 = 48 named kinds.
const ARCHETYPES = [
  { key: 'patch', type: 'patch', base: 13, cost: 2, rule: 'Patch the tear; spare becomes Integrity.' },
  { key: 'needle', type: 'patch', base: 10, cost: 1, rule: 'Patch the tear; draw 1 if it holds.' },
  { key: 'blanket', type: 'patch', base: 17, cost: 3, rule: 'Huge patch; spare becomes Integrity.' },
  { key: 'stitch', type: 'patch', base: 8, cost: 1, rule: 'Small patch; gain 1 Thread.' },
  { key: 'gustsail', type: 'sail', base: 9, cost: 1, rule: 'Sail on: +Knots, the tear still grows.' },
  { key: 'runhome', type: 'sail', base: 12, cost: 2, rule: 'Sail hard: +Knots, tear grows +2 extra.' },
  { key: 'drift', type: 'sail', base: 6, cost: 1, rule: 'Drift: +Knots and draw 1.' },
  { key: 'tail', type: 'sail', base: 8, cost: 1, rule: 'Tailwind: +Knots, +2 more on MAIN seam.' },
  { key: 'splice', type: 'mend', base: 8, cost: 1, rule: 'Shrink the tear by this much.' },
  { key: 'song', type: 'song', base: 2, cost: 1, rule: 'Harbor Song: draw this many cards.' },
  { key: 'wax', type: 'mend', base: 5, cost: 1, rule: 'Wax the seam: shrink tear, heal 2.' },
  { key: 'anchor', type: 'song', base: 3, cost: 2, rule: 'Steady her: heal 3, gain 1 Thread.' },
];
const SUIT_NAMES = {
  canvas: ['Canvas Patch', 'Bone Needle', 'Sail Blanket', 'Quick Stitch', 'Canvas Gust', 'Home Canvas', 'Soft Drift', 'Canvas Tail', 'Canvas Splice', 'Harbor Song', 'Beeswax Rub', 'Canvas Anchor'],
  tar: ['Tarred Patch', 'Tar Needle', 'Tar Blanket', 'Tar Stitch', 'Tar Gust Sail', 'Tar Run Home', 'Tar Drift', 'Tar Tailwind', 'Tar Splice', 'Gull Song', 'Pitch Wax', 'Tar Anchor'],
  rope: ['Rope Patch', 'Rope Needle', 'Rope Blanket', 'Rope Stitch', 'Rope Gust', 'Rope Run', 'Rope Drift', 'Rope Tailwind', 'Rope Splice', 'Dock Song', 'Rope Wax', 'Rope Anchor'],
  brass: ['Brass Patch', 'Brass Needle', 'Brass Blanket', 'Brass Stitch', 'Brass Gust', 'Brass Run', 'Brass Drift', 'Brass Tailwind', 'Brass Splice', 'Bell Song', 'Brass Wax', 'Brass Anchor'],
};
const SUIT_VALUE_SHIFT = { canvas: 0, tar: 3, rope: -2, brass: 1 };

export const CARD_KINDS = SUITS.flatMap((suit) =>
  ARCHETYPES.map((a, i) => ({
    id: `${suit.id}-${a.key}`,
    name: SUIT_NAMES[suit.id][i],
    suit: suit.id,
    type: a.type,
    value: a.base + SUIT_VALUE_SHIFT[suit.id],
    cost: a.cost,
    rule: a.rule,
  })),
);

export const WEATHERS = [
  { name: 'Dawn Calm', patch: 0, sail: 0, note: 'no change' },
  { name: 'Salt Spray', patch: 1, sail: 0, note: '+1 Patch' },
  { name: 'First Light', patch: 0, sail: 1, note: '+1 Knots' },
  { name: 'Warm Current', patch: 0, sail: 2, note: '+2 Knots' },
  { name: 'Dry Canvas', patch: 2, sail: 0, note: '+2 Patch' },
  { name: 'Gull Wind', patch: 1, sail: 1, note: '+1 Patch, +1 Knots' },
  { name: 'Low Sun', patch: 0, sail: 0, note: 'draw 1 when played' },
  { name: 'Harbor Mist', patch: 3, sail: -1, note: '+3 Patch, -1 Knots' },
  { name: 'Golden Hour', patch: 2, sail: 2, note: '+2 Patch, +2 Knots' },
];

// The full printed card pool: every kind in every weather.
export const ALL_CARDS = CARD_KINDS.flatMap((kind) =>
  WEATHERS.map((w) => ({
    kindId: kind.id, name: kind.name, suit: kind.suit, type: kind.type,
    cost: kind.cost, rule: kind.rule, weather: w.name,
    value: kind.value + (kind.type === 'patch' || kind.type === 'mend' ? w.patch : w.sail),
  })),
);

const GUST_PATTERNS = [
  ['Main Seam Ripper', 'main', 4], ['Fore Seam Snatch', 'fore', 4], ['Mizzen Whistle', 'mizzen', 3],
  ['Crosswind Hook', 'main', 5], ['Harbor Mouth Gust', 'fore', 5], ['Salt Sting', 'mizzen', 4],
  ['Old Gale Laughs', 'main', 4], ['Rope Burner', 'fore', 3], ['Canvas Snapper', 'main', 6],
  ['Gull-Scream Gale', 'mizzen', 5], ['Mother Gale Breath', 'main', 6], ['Last Light Tear', 'fore', 4],
];
const TEMPERS = [
  { name: 'Grumpy', extra: 0, line: 'He grumbles and pulls the seam he named.' },
  { name: 'Jealous', extra: 1, line: 'He is jealous of your neat stitches.' },
  { name: 'Motherly', extra: 2, line: 'Mother Gale wants the sail home in ribbons.' },
];
export const GUSTS = GUST_PATTERNS.flatMap(([name, seam, growth]) =>
  TEMPERS.map((t) => ({
    name: `${name} (${t.name})`, seam, growth: growth + t.extra, temper: t.name, line: t.line,
  })),
);

export const HARBORS = [
  ['First Light Pier', 'FORE patch +2 spare'], ['Gull Market', 'MAIN sail +3 Knots'],
  ['Tar Yard', 'MIZZEN reef draws +1'], ['Net Menders Row', 'FORE patch +2 spare'],
  ['Bell Tower Dock', 'MAIN sail +3 Knots'], ['Quiet Cove', 'MIZZEN reef draws +1'],
  ['Storm Harbor', 'gusts grow +1 here'], ['Lantern Row', 'FORE patch +2 spare'],
  ['Coral Steps', 'MAIN sail +3 Knots'], ['Salt Pan Port', 'MIZZEN reef draws +1'],
  ['Ropewalk', 'FORE patch +2 spare'], ['Brass Foundry', 'counter bonus +5 here'],
  ['Mist Gate', 'MAIN sail +3 Knots'], ['Whalebone Wharf', 'MIZZEN reef draws +1'],
  ['Golden Stairs', 'FORE patch +2 spare'], ['Last Market', 'MAIN sail +3 Knots'],
  ['Mother Gale Steps', 'gusts grow +1 here'], ['Home Harbor', 'patch spare heals double'],
].map(([name, rule], i) => ({ n: i + 1, name, rule, leg: Math.floor(i / 6) + 1 }));

export const TOOLS = [
  ['Wooden Needle', '+1 Patch'], ['Copper Thimble', '+1 Patch'], ['Waxed Thread', 'Thread +1 each turn'],
  ['Sailor Palm', '+2 Patch on FORE'], ['Tar Pot', 'Tar cards +2'], ['Brass Awl', 'Brass cards +2'],
  ['Rope Fid', 'Rope cards +2'], ['Canvas Shears', 'Canvas cards +2'], ['Gull Feather', 'draw +1 on reef'],
  ['Harbor Bell', '+2 Knots on sail'], ['Sun Compass', '+1 Knots on sail'], ['Knot Board', 'reef costs 2 fewer Knots'],
  ['Patch Basket', 'start each harbor draw 1'], ['Tomas Rope', 'tear grows 1 slower'], ['Nia Apron', 'spare heals +1'],
  ['Storm Lantern', 'see next gust'], ['Salt Charm', 'first rip -5'], ['Coral Button', '+3 Integrity at harbor'],
  ['Golden Spool', 'Patch -1 once a turn'], ['Mother Pearl', '+4 Integrity now'],
  ['Wind Ribbon', 'MAIN sail +2 more'], ['Anchor Token', 'reef also heals 2'], ['Song Sheet', 'Song draws +1'],
  ['Home Key', 'win at 96 Knots'],
].map(([name, rule]) => ({ name, rule }));

export const SEAMS = [
  { id: 'fore', name: 'FORE', rule: 'patch +2 spare' },
  { id: 'main', name: 'MAIN', rule: 'sail +3 Knots' },
  { id: 'mizzen', name: 'MIZZEN', rule: 'reef draws +1' },
];

export const COUNTS = {
  cards: ALL_CARDS.length, kinds: CARD_KINDS.length, weathers: WEATHERS.length,
  gusts: GUSTS.length, harbors: HARBORS.length, tools: TOOLS.length,
};
