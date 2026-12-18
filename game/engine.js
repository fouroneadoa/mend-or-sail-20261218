// MEND OR SAIL engine: pure state and rules. No DOM, no clock, seeded RNG only,
// so Node tests and the browser run the exact same game.
import { ALL_CARDS, CARD_KINDS, GUSTS, HARBORS, SEAMS, TOOLS, counters } from './data.js';

export const TEAR_RIP_AT = 20;
export const KNOTS_HOME = 100;

export function makeRng(seed) {
  let a = seed >>> 0 || 1;
  return () => {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const starterKinds = [
  'tar-patch', 'canvas-gustsail', 'brass-needle', 'rope-splice', 'canvas-song', 'canvas-patch',
  'rope-gustsail', 'tar-stitch', 'brass-tail', 'canvas-drift', 'rope-needle', 'tar-wax',
];

export function newRun(seed = 20261218) {
  const rng = makeRng(seed);
  const deck = starterKinds.map((id, i) => cardInstance(id, i % 3));
  shuffle(deck, rng);
  const s = {
    screen: 'title', seed, rngState: seed, turn: 1, harbor: 1,
    integrity: 60, maxIntegrity: 60, knots: 0, thread: 3, maxThread: 3,
    deck, hand: [], discard: [], tools: [], log: [],
    seams: Object.fromEntries(SEAMS.map((x) => [x.id, { you: 0, gale: 0, patched: 0 }])),
    tear: { seam: 'main', size: 10 }, galeSuit: 'canvas', gust: GUSTS[0],
    history: { patch: 0, sail: 0, reef: 0 }, reefed: false, sailedThisTurn: false, selected: 0,
    stats: { patches: 0, cardsPlayed: 0, biggestPatch: 0, closestTear: 0, rips: 0, turns: 0 },
    draft: null, message: 'Patch it now, Nia — or sail her home torn.',
  };
  draw(s, 5);
  return s;
}

export function cardInstance(kindId, weatherIdx = 0) {
  const kind = CARD_KINDS.find((k) => k.id === kindId);
  const card = ALL_CARDS.find((c) => c.kindId === kindId && c.weather === weatherName(weatherIdx));
  return { ...card, name: kind.name };
}
function weatherName(i) {
  return ['Dawn Calm', 'Salt Spray', 'First Light', 'Warm Current', 'Dry Canvas',
    'Gull Wind', 'Low Sun', 'Harbor Mist', 'Golden Hour'][i % 9];
}
function shuffle(a, rng) {
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}
function rngOf(s) { // advance the stored seed so state stays serialisable
  s.rngState = (Math.imul(s.rngState ^ (s.rngState >>> 15), 2246822519) >>> 0) || 7;
  return (s.rngState % 100000) / 100000;
}

export function draw(s, n) {
  for (let i = 0; i < n; i++) {
    if (!s.deck.length) {
      if (!s.discard.length) return;
      s.deck = shuffle(s.discard.splice(0), () => rngOf(s));
    }
    s.hand.push(s.deck.pop());
  }
}

export function effectivePatch(s, card) {
  let v = card.value;
  if (counters(card.suit, s.galeSuit)) v += s.harbor === 12 ? 5 : 4;
  if (s.tear.seam === 'fore') v += 2;
  if (s.tools.includes('Wooden Needle')) v += 1;
  return v;
}
export function effectiveSail(s, card) {
  let v = card.value;
  if (s.tear.seam === 'main') v += 3;
  if (s.tools.includes('Harbor Bell')) v += 2;
  return v;
}

// The priced decision, computed from real state: this panel IS the game.
export function decisionPanel(s) {
  const patch = s.hand.filter((c) => c.type === 'patch')
    .sort((a, b) => effectivePatch(s, b) - effectivePatch(s, a))[0];
  const sail = s.hand.filter((c) => c.type === 'sail')
    .sort((a, b) => effectiveSail(s, b) - effectiveSail(s, a))[0];
  const growth = s.gust.growth;
  const out = [];
  if (patch) {
    const eff = effectivePatch(s, patch);
    const spare = eff - s.tear.size;
    out.push({
      key: 'Q', action: 'patch', title: 'PATCH THE TEAR',
      line: `${patch.name} ${eff} - tear ${s.tear.size} = ${spare >= 0 ? '+' : ''}${spare} spare`,
      detail: spare >= 0
        ? `Integrity ${s.integrity} -> ${Math.min(s.maxIntegrity, s.integrity + spare)}, Thread ${s.thread} -> ${s.thread - patch.cost}`
        : `not enough: tear shrinks to ${s.tear.size - eff}`,
      card: patch,
    });
  } else out.push({ key: 'Q', action: 'patch', title: 'PATCH THE TEAR', line: 'no Patch card in hand', detail: 'reef or sail and draw', card: null });
  if (sail) {
    const gain = effectiveSail(s, sail);
    const next = s.tear.size + growth;
    out.push({
      key: 'W', action: 'sail', title: 'SAIL ON',
      line: `${sail.name} +${gain} Knots ${s.knots} -> ${s.knots + gain}/${KNOTS_HOME}`,
      detail: next >= TEAR_RIP_AT
        ? `tear ${s.tear.size} -> ${next}: RIPS for -${s.tear.size} Integrity`
        : `tear ${s.tear.size} -> ${next}, rips at ${TEAR_RIP_AT}`,
      card: sail,
    });
  } else out.push({ key: 'W', action: 'sail', title: 'SAIL ON', line: 'no Sail card in hand', detail: 'patch or reef and draw', card: null });
  const reefDraw = s.tear.seam === 'mizzen' ? 3 : 2;
  out.push({
    key: 'E', action: 'reef', title: 'REEF',
    line: `tear holds ${s.tear.size}, Knots ${s.knots} -> ${Math.max(0, s.knots - 6)}`,
    detail: `draw ${reefDraw}, Gale re-aims at another seam`, card: null,
  });
  return out;
}

export function galeIntent(s) {
  const seam = SEAMS.find((x) => x.id === s.tear.seam).name;
  const next = s.tear.size + s.gust.growth;
  const reads = s.history.patch >= 2
    ? `READS YOU: you patched ${s.history.patch === 2 ? 'twice' : s.history.patch + ' times'}, so he aims at the seam you left.`
    : s.history.sail >= 2
      ? 'READS YOU: you keep sailing, so he pulls harder.'
      : s.history.reef >= 1
        ? 'READS YOU: you reefed once, so he changes seam.'
        : 'READS YOU: he is learning how you mend.';
  return {
    headline: `OLD GALE TEARS THE ${seam} SEAM: ${s.tear.size} -> ${next} if unpatched.`,
    reads, gust: `${s.gust.name} · ${s.gust.line}`,
  };
}

function spendCard(s, card) {
  const i = s.hand.indexOf(card);
  if (i < 0 || s.thread < card.cost) return false;
  s.hand.splice(i, 1);
  s.discard.push(card);
  s.thread -= card.cost;
  s.stats.cardsPlayed++;
  return true;
}

export function playCard(s, card) {
  if (s.screen !== 'play') return false;
  if (card.type === 'sail' && s.sailedThisTurn) { s.message = 'One gust catches the sail each turn.'; return false; }
  if (!spendCard(s, card)) return false;
  if (card.type === 'sail') s.sailedThisTurn = true;
  if (card.type === 'patch') {
    const eff = effectivePatch(s, card);
    const spare = eff - s.tear.size;
    s.history.patch++; s.stats.patches++;
    s.stats.biggestPatch = Math.max(s.stats.biggestPatch, eff);
    s.seams[s.tear.seam].you += eff; s.seams[s.tear.seam].patched++;
    if (spare >= 0) {
      s.integrity = Math.min(s.maxIntegrity, s.integrity + Math.min(spare, 3));
      s.message = `Patch holds: ${eff} - ${s.tear.size} = +${spare} spare.`;
      s.tear = { seam: s.tear.seam, size: 0 };
    } else {
      s.tear.size -= eff;
      s.message = `Patch too small: tear shrinks to ${s.tear.size}.`;
    }
    if (card.kindId.endsWith('needle') && spare >= 0) draw(s, 1);
    if (card.kindId.endsWith('stitch')) s.thread = Math.min(s.maxThread, s.thread + 1);
  } else if (card.type === 'sail') {
    const gain = effectiveSail(s, card);
    s.knots += gain; s.history.sail++;
    s.seams[s.tear.seam].you += gain;
    s.message = `Sail on: +${gain} Knots. The tear still grows.`;
    if (card.kindId.endsWith('runhome')) s.tear.size += 2;
    if (card.kindId.endsWith('drift')) draw(s, 1);
  } else if (card.type === 'mend') {
    s.tear.size = Math.max(0, s.tear.size - card.value);
    if (card.kindId.endsWith('wax')) s.integrity = Math.min(s.maxIntegrity, s.integrity + 2);
    s.message = `${card.name}: tear shrinks to ${s.tear.size}.`;
  } else {
    draw(s, card.value);
    if (card.kindId.endsWith('anchor')) {
      s.integrity = Math.min(s.maxIntegrity, s.integrity + 3);
      s.thread = Math.min(s.maxThread, s.thread + 1);
    }
    s.message = `${card.name}: the crew breathes again.`;
  }
  if (s.knots >= KNOTS_HOME) { s.knots = KNOTS_HOME; s.harbor = 18; s.screen = 'win'; }
  return true;
}

export function reef(s) {
  if (s.screen !== 'play') return false;
  s.knots = Math.max(0, s.knots - 6);
  s.history.reef++; s.reefed = true;
  draw(s, s.tear.seam === 'mizzen' ? 3 : 2);
  s.message = 'Reefed: tear holds, Gale must choose a new seam.';
  return true;
}

export function endTurn(s) {
  if (s.screen !== 'play') return s;
  s.stats.turns++; s.turn++;
  if (!s.reefed && s.tear.size > 0) {
    s.tear.size += s.gust.growth;
    s.seams[s.tear.seam].gale += s.gust.growth;
    s.stats.closestTear = Math.max(s.stats.closestTear, Math.min(s.tear.size, TEAR_RIP_AT));
    if (s.tear.size >= TEAR_RIP_AT) {
      const loss = s.tear.size - s.gust.growth; // the tear you refused to patch
      s.integrity -= loss; s.stats.rips++;
      s.message = `SAIL RIPS for -${loss} Integrity!`;
      s.tear.size = 0;
    }
  }
  s.reefed = false; s.sailedThisTurn = false;
  if (s.integrity <= 0) { s.integrity = 0; s.screen = 'loss'; return s; }
  aimGale(s);
  s.thread = s.maxThread;
  draw(s, Math.max(0, 5 - s.hand.length));
  checkHarbor(s);
  return s;
}

// Gale AI: aims at the seam you patched least; temper rises near home.
export function aimGale(s) {
  const seams = [...SEAMS].sort((a, b) =>
    (s.seams[a.id].patched - s.seams[b.id].patched) || (rngOf(s) - 0.5));
  const seam = s.reefed || s.tear.size === 0 ? seams[0].id : s.tear.seam;
  const temperIdx = s.harbor >= 15 ? 2 : s.harbor >= 8 ? 1 : 0;
  const pool = GUSTS.filter((g) => g.seam === seam && g.temper === ['Grumpy','Jealous','Motherly'][temperIdx]);
  s.gust = pool[Math.floor(rngOf(s) * pool.length)] || GUSTS[0];
  if (s.tear.size === 0) s.tear = { seam, size: 8 + Math.floor(s.harbor / 3) };
  else s.tear.seam = seam;
  s.galeSuit = ['canvas', 'tar', 'rope', 'brass'][Math.floor(rngOf(s) * 4)];
  return s.gust;
}

function checkHarbor(s) {
  if (s.screen !== 'play') return;
  if (s.knots >= KNOTS_HOME) { s.knots = KNOTS_HOME; s.harbor = 18; s.screen = 'win'; return; }
  const reached = Math.min(17, Math.floor((s.knots / KNOTS_HOME) * 18) + 1);
  if (reached > s.harbor) {
    s.harbor = reached;
    s.screen = 'draft';
    s.draft = draftChoices(s);
  }
}

export function draftChoices(s) {
  const tool = TOOLS[s.tools.length % TOOLS.length];
  return [
    { id: 'storm', title: 'Storm Harbor', line: 'gust 18, reward a tool', detail: `+6 Knots, gain ${tool.name}`, knots: 6, tool: tool.name },
    { id: 'quiet', title: 'Quiet Cove', line: 'heal Integrity +8', detail: 'Knots -4, mend in calm water', knots: -4, heal: 8 },
    { id: 'shortcut', title: 'Shortcut', line: 'skip 2 harbors', detail: 'tear +6, +5 Knots', knots: 5, tear: 6, skip: 2 },
  ];
}

export function chooseDraft(s, i) {
  const c = s.draft?.[i];
  if (!c) return false;
  s.knots = Math.max(0, Math.min(KNOTS_HOME, s.knots + c.knots));
  if (c.heal) s.integrity = Math.min(s.maxIntegrity, s.integrity + c.heal);
  if (c.tear) s.tear.size += c.tear;
  if (c.skip) s.harbor = Math.min(18, s.harbor + c.skip);
  if (c.tool && !s.tools.includes(c.tool)) s.tools.push(c.tool);
  // draft a fresh card into the deck: the deck grows as harbors pass
  const kind = CARD_KINDS[Math.floor(rngOf(s) * CARD_KINDS.length)];
  s.deck.push(cardInstance(kind.id, Math.floor(rngOf(s) * 9)));
  s.draft = null;
  s.harbor = Math.max(s.harbor, Math.min(17, Math.floor((s.knots / KNOTS_HOME) * 18) + 1));
  s.screen = s.knots >= KNOTS_HOME ? 'win' : 'play';
  if (s.screen === 'win') s.harbor = 18;
  return true;
}

export function scoreLedger(s) {
  const rows = [
    ['Harbors reached', `${s.harbor} x 10`, s.harbor * 10],
    ['Knots home', `${s.knots}`, s.knots],
    ['Integrity left', `${s.integrity} x 4`, s.integrity * 4],
    ['Patches landed', `${s.stats.patches} x 3`, s.stats.patches * 3],
    ['No-rip bonus', s.stats.rips === 0 ? 'never torn' : `${s.stats.rips} rips`, s.stats.rips === 0 ? 75 : 0],
  ];
  return { rows, total: rows.reduce((a, r) => a + r[2], 0) };
}

// Greedy bot: patch when the tear threatens, sail when safe, reef when stuck.
export function botRun(seed = 7, maxTurns = 300) {
  const s = newRun(seed);
  s.screen = 'play';
  let guard = 0;
  while ((s.screen === 'play' || s.screen === 'draft') && guard++ < maxTurns * 4) {
    if (s.screen === 'draft') { chooseDraft(s, s.integrity < 25 ? 1 : 0); continue; }
    const panel = decisionPanel(s);
    const threat = s.tear.size + s.gust.growth >= TEAR_RIP_AT || s.tear.size >= 13;
    let acted = true;
    while (acted && s.screen === 'play') {
      acted = false;
      const patch = s.hand.filter((c) => c.type === 'patch' && c.cost <= s.thread)
        .sort((a, b) => effectivePatch(s, b) - effectivePatch(s, a))[0];
      const sail = s.hand.filter((c) => c.type === 'sail' && c.cost <= s.thread)
        .sort((a, b) => effectiveSail(s, b) - effectiveSail(s, a))[0];
      if (threat && patch && effectivePatch(s, patch) >= s.tear.size) acted = playCard(s, patch);
      else if (sail && s.tear.size < 13) acted = playCard(s, sail);
      else if (patch && s.tear.size >= 9) acted = playCard(s, patch);
      else {
        const util = s.hand.find((c) => (c.type === 'song' || c.type === 'mend') && c.cost <= s.thread);
        if (util) acted = playCard(s, util);
      }
      if (s.screen === 'draft') break;
    }
    if (s.screen === 'play') {
      if (s.tear.size + s.gust.growth >= TEAR_RIP_AT && !panel[0].card) reef(s);
      endTurn(s);
    }
  }
  return {
    screen: s.screen, harbor: s.harbor, knots: s.knots, integrity: s.integrity,
    turns: s.stats.turns, patches: s.stats.patches, rips: s.stats.rips,
    score: scoreLedger(s).total,
  };
}

export { HARBORS };
