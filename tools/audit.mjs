// Audit: counts, one-run scene numbers, ledger, bot win + reckless loss.
// Run: node tools/audit.mjs   (exit 1 on any mismatch)
import { COUNTS } from '../game/data.js';
import { botRun, decisionPanel, endTurn, newRun, playCard, scoreLedger } from '../game/engine.js';
import { sceneBoss, sceneCover, sceneTitle, sceneWin } from '../game/scenes.js';

let fails = 0;
const check = (name, got, want) => {
  const ok = JSON.stringify(got) === JSON.stringify(want);
  console.log(`${ok ? 'PASS' : 'FAIL'} ${name}: ${JSON.stringify(got)}${ok ? '' : ' want ' + JSON.stringify(want)}`);
  if (!ok) fails++;
};

check('counts 432/48/9/36/18/24',
  [COUNTS.cards, COUNTS.kinds, COUNTS.weathers, COUNTS.gusts, COUNTS.harbors, COUNTS.tools],
  [432, 48, 9, 36, 18, 24]);

const f0 = sceneCover();
check('frame0 harbor/turn/integrity/knots/thread', [f0.harbor, f0.turn, f0.integrity, f0.knots, f0.thread], [9, 6, 34, 78, 2]);
check('frame0 deck sum 13+5+8', [f0.deck.length, f0.hand.length, f0.discard.length], [13, 5, 8]);
check('frame0 seams you-gale', [f0.seams.fore, f0.seams.main, f0.seams.mizzen].map((s) => [s.you, s.gale]), [[12, 4], [9, 14], [11, 6]]);
const p0 = decisionPanel(f0);
console.log('frame0 panel:', p0.map((p) => `${p.title}: ${p.line} | ${p.detail}`).join(' ;; '));
check('frame0 patch line', p0[0].line.includes('16 - tear 14 = +2'), true);
check('frame0 patch detail', p0[0].detail, 'Integrity 34 -> 36, Thread 2 -> 0');
check('frame0 sail line', p0[1].line.includes('+9 Knots 78 -> 87/100'), true);
check('frame0 sail detail', p0[1].detail, 'tear 14 -> 18, rips at 20');
check('frame0 reef line', p0[2].line, 'tear holds 14, Knots 78 -> 72');

const f1 = sceneTitle();
check('frame1 title choices', f1.draft.length, 3);

const f2 = sceneBoss();
check('frame2 harbor/integrity/knots/thread', [f2.harbor, f2.integrity, f2.knots, f2.thread], [18, 11, 91, 1]);
check('frame2 deck sum 6+4+16', [f2.deck.length, f2.hand.length, f2.discard.length], [6, 4, 16]);
const p2 = decisionPanel(f2);
console.log('frame2 panel:', p2.map((p) => `${p.title}: ${p.line} | ${p.detail}`).join(' ;; '));
check('frame2 patch 23-18=+5', p2[0].line.includes('23 - tear 18 = +5'), true);
check('frame2 patch detail', p2[0].detail, 'Integrity 11 -> 16, Thread 1 -> 0');
check('frame2 sail home but rips', [p2[1].line.includes('91 -> 100/100'), p2[1].detail.includes('RIPS for -18')], [true, true]);
check('frame2 reef', p2[2].line, 'tear holds 18, Knots 91 -> 85');

const f3 = sceneWin();
const ledger = scoreLedger(f3);
console.log('frame3 ledger:', ledger.rows.map((r) => `${r[0]} ${r[1]} = ${r[2]}`).join(' ;; '), 'total', ledger.total);
check('frame3 ledger 180+100+64+69+75', ledger.rows.map((r) => r[2]), [180, 100, 64, 69, 75]);
check('frame3 total 488', ledger.total, 488);
check('frame3 stats', [f3.stats.turns, f3.stats.cardsPlayed, f3.stats.biggestPatch, f3.stats.closestTear], [64, 71, 23, 18]);
check('one-run monotonic knots', [f0.knots < f2.knots, f2.knots < f3.knots], [true, true]);

for (const seed of [1, 7, 42, 20261218]) {
  const r = botRun(seed);
  console.log(`bot seed ${seed}:`, JSON.stringify(r));
  check(`bot seed ${seed} wins`, r.screen, 'win');
}
// reckless sailor: never patches, must be able to lose
const s = newRun(3); s.screen = 'play';
let guard = 0;
while (s.screen === 'play' && guard++ < 200) {
  const sail = s.hand.find((c) => c.type === 'sail' && c.cost <= s.thread);
  if (sail) playCard(s, sail);
  if (s.screen === 'play') endTurn(s);
  if (s.screen === 'draft') s.screen = 'play';
}
console.log('reckless:', s.screen, 'integrity', s.integrity, 'knots', s.knots, 'rips', s.stats.rips);
check('reckless can lose or rip', s.screen === 'loss' || s.stats.rips > 0, true);

console.log(fails ? `AUDIT FAIL x${fails}` : 'AUDIT ALL PASS');
process.exit(fails ? 1 : 0);
