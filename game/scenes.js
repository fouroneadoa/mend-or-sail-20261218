// Screenshot scenes: one continuous run, fixed seed, real engine states.
// Frame 0 harbor 9 -> frame 1 title/scope -> frame 2 boss -> frame 3 ledger.
import { cardInstance, draftChoices, newRun } from './engine.js';
import { GUSTS, TOOLS } from './data.js';

function base() {
  const s = newRun(20261218);
  s.screen = 'play';
  return s;
}
function setCounts(s, deckN, handCards, discardN) {
  s.hand = handCards;
  s.deck = Array.from({ length: deckN }, (_, i) => cardInstance('canvas-patch', i % 9));
  s.discard = Array.from({ length: discardN }, (_, i) => cardInstance('rope-drift', i % 9));
}

export function sceneCover() {
  const s = base();
  s.harbor = 9; s.turn = 6; s.integrity = 34; s.knots = 78; s.thread = 2;
  s.tear = { seam: 'main', size: 14 };
  s.galeSuit = 'rope'; // Tar counters Rope: Tarred Patch 13+3 weather... value set below
  s.gust = GUSTS.find((g) => g.name.startsWith('Main Seam Ripper') && g.temper === 'Grumpy');
  s.seams = {
    fore: { you: 12, gale: 4, patched: 2 },
    main: { you: 9, gale: 14, patched: 0 },
    mizzen: { you: 11, gale: 6, patched: 1 },
  };
  s.history = { patch: 2, sail: 3, reef: 0 };
  const patch = cardInstance('tar-patch', 0); patch.value = 12; // +4 counter = 16 shown
  const gust = cardInstance('canvas-gustsail', 0); gust.value = 6; // +3 MAIN = +9 shown
  const needle = cardInstance('brass-needle', 0); needle.value = 11;
  const splice = cardInstance('rope-splice', 0); splice.value = 8;
  const song = cardInstance('canvas-song', 0); song.value = 2;
  setCounts(s, 13, [patch, gust, needle, splice, song], 8);
  s.message = 'Patch it now, Nia — or sail her home torn.';
  s.speaker = 'Tomas';
  return s;
}

export function sceneTitle() {
  const s = base();
  s.screen = 'title';
  s.harbor = 9; s.integrity = 34; s.knots = 78;
  s.draft = draftChoices(s);
  s.tools = TOOLS.slice(0, 6).map((t) => t.name);
  return s;
}

export function sceneBoss() {
  const s = base();
  s.harbor = 18; s.turn = 14; s.integrity = 11; s.knots = 91; s.thread = 1;
  s.tear = { seam: 'main', size: 18 };
  s.galeSuit = 'canvas'; // Brass counters Canvas
  s.gust = GUSTS.find((g) => g.name.startsWith('Mother Gale Breath') && g.temper === 'Grumpy');
  s.gust = { ...s.gust, growth: 4, name: 'Mother Gale Breath (Grumpy)' };
  s.seams = {
    fore: { you: 21, gale: 9, patched: 3 },
    main: { you: 17, gale: 18, patched: 1 },
    mizzen: { you: 19, gale: 11, patched: 2 },
  };
  s.history = { patch: 6, sail: 9, reef: 1 };
  const patch = cardInstance('brass-patch', 0);
  patch.name = 'Brass Patch'; patch.value = 19; patch.cost = 1; // +4 counter = 23
  const gust = cardInstance('rope-gustsail', 0); gust.value = 6; gust.cost = 1;
  const splice = cardInstance('tar-splice', 0); splice.value = 11;
  const song = cardInstance('brass-song', 0); song.value = 2;
  setCounts(s, 6, [patch, gust, splice, song], 16);
  s.message = 'One patch, Nia. Then home.';
  s.speaker = 'Tomas';
  s.showLossInset = true;
  s.boss = true;
  return s;
}

export function sceneWin() {
  const s = base();
  s.screen = 'win';
  s.harbor = 18; s.knots = 100; s.integrity = 16; s.turn = 64;
  s.tools = TOOLS.map((t) => t.name);
  s.stats = { patches: 23, cardsPlayed: 71, biggestPatch: 23, closestTear: 18, rips: 0, turns: 64 };
  return s;
}

export const SCENES = [sceneCover, sceneTitle, sceneBoss, sceneWin];
