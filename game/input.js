// MEND OR SAIL input: mouse clicks on cards/panel/routes, keys 1-5, Q/W/E, SPACE, ENTER, M.
import { chooseDraft, decisionPanel, endTurn, newRun, playCard, reef } from './engine.js';
import { hits } from './render.js';

export function applyAction(s, action, index = 0) {
  if (action === 'card') {
    if (s.selected === index) { // second click plays the selected card
      const ok = playCard(s, s.hand[index]);
      s.selected = Math.min(s.selected, Math.max(0, s.hand.length - 1));
      return ok ? 'play' : 'deny';
    }
    s.selected = index;
    return 'select';
  }
  if (action === 'patch' || action === 'sail') {
    const p = decisionPanel(s).find((x) => x.action === action);
    return p?.card && playCard(s, p.card) ? 'play' : 'deny';
  }
  if (action === 'reef') return reef(s) ? 'reef' : 'deny';
  if (action === 'draft') {
    if (s.screen === 'title') { s.screen = 'play'; return 'start'; }
    return chooseDraft(s, index) ? 'draft' : 'deny';
  }
  if (action === 'restart') { Object.assign(s, newRun(s.seed + 1)); s.screen = 'play'; return 'start'; }
  if (action === 'end') { endTurn(s); return 'end'; }
  return 'deny';
}

export function handleKey(s, key) {
  const k = key.toLowerCase();
  if (k === 'm') return 'mute';
  if (s.screen === 'title' && (k === 'enter' || k === ' ')) { s.screen = 'play'; return 'start'; }
  if ((s.screen === 'win' || s.screen === 'loss') && k === 'enter') return applyAction(s, 'restart');
  if (s.screen === 'draft' && ['1', '2', '3'].includes(k)) return applyAction(s, 'draft', Number(k) - 1);
  if (s.screen !== 'play') return 'deny';
  if (['1', '2', '3', '4', '5'].includes(k)) {
    const i = Number(k) - 1;
    return i < s.hand.length ? applyAction(s, 'card', i) : 'deny';
  }
  if (k === 'q') return applyAction(s, 'patch');
  if (k === 'w') return applyAction(s, 'sail');
  if (k === 'e') return applyAction(s, 'reef');
  if (k === ' ' || k === 'enter') return applyAction(s, 'end');
  return 'deny';
}

export function handleClick(s, x, y) {
  for (let i = hits.length - 1; i >= 0; i--) {
    const h = hits[i];
    if (x >= h.x && x <= h.x + h.w && y >= h.y && y <= h.y + h.h) {
      return applyAction(s, h.action, h.index);
    }
  }
  if (s.screen === 'title') { s.screen = 'play'; return 'start'; }
  return 'deny';
}
