// MEND OR SAIL render: four screens, one visual world. Cover frame first:
// headline equation, priced 1/2/3 panel, seam lanes, intent, hand, footer rule.
import { PAL, grain, hatch, paintBoat, paintForeground, paintGale, paintHarbor, paintNia, paintTomas, rr, text, wrap } from './art.js';
import { CARD_KINDS, HARBORS, SEAMS, SUITS, TOOLS, counters, suitById } from './data.js';
import { decisionPanel, effectivePatch, effectiveSail, galeIntent, scoreLedger } from './engine.js';

export const W = 1280, H = 800;
export const hits = [];
const FOOTER = '432 CARDS | 36 GUSTS | 18 HARBORS | 24 TOOLS — THE RULE: the gale tears your sail +4 a turn; patch the tear or sail on and let it rip.';

function paper(ctx, x, y, w, h, fill = 'rgba(255,248,231,0.96)') {
  ctx.save();
  ctx.shadowColor = 'rgba(60,35,10,0.35)'; ctx.shadowBlur = 10; ctx.shadowOffsetY = 4;
  rr(ctx, x, y, w, h, 14); ctx.fillStyle = fill; ctx.fill();
  ctx.restore();
  rr(ctx, x, y, w, h, 14); ctx.strokeStyle = 'rgba(95,60,32,0.65)'; ctx.lineWidth = 2.4; ctx.stroke();
}
function fitText(ctx, str, x, y, maxW, size, color, align = 'center', weight = 900) {
  let s = size;
  ctx.font = `${weight} ${s}px "Trebuchet MS", Verdana, sans-serif`;
  while (ctx.measureText(str).width > maxW && s > 12) {
    s -= 1; ctx.font = `${weight} ${s}px "Trebuchet MS", Verdana, sans-serif`;
  }
  text(ctx, str, x, y, s, color, align, weight);
  return s;
}
function footer(ctx) {
  ctx.fillStyle = PAL.indigo; ctx.fillRect(0, H - 44, W, 44);
  fitText(ctx, FOOTER, W / 2, H - 22, W - 36, 17, '#fff3d6', 'center', 800);
}
function suitIcon(ctx, suit, x, y, r, color = '#fff8e7') {
  ctx.save(); ctx.translate(x, y); ctx.fillStyle = color; ctx.strokeStyle = color;
  if (suit.icon === 'square') { rr(ctx, -r, -r, r * 2, r * 2, 3); ctx.fill(); }
  else if (suit.icon === 'drop') {
    ctx.beginPath(); ctx.moveTo(0, -r * 1.25);
    ctx.quadraticCurveTo(r * 1.1, r * 0.3, 0, r); ctx.quadraticCurveTo(-r * 1.1, r * 0.3, 0, -r * 1.25); ctx.fill();
  } else if (suit.icon === 'knot') {
    ctx.lineWidth = r * 0.55;
    ctx.beginPath(); ctx.arc(-r * 0.45, 0, r * 0.62, 0, 7); ctx.stroke();
    ctx.beginPath(); ctx.arc(r * 0.45, 0, r * 0.62, 0, 7); ctx.stroke();
  } else {
    ctx.lineWidth = r * 0.6; ctx.beginPath(); ctx.arc(0, 0, r * 0.8, 0, 7); ctx.stroke();
  }
  ctx.restore();
}

export function drawCard(ctx, s, card, x, y, w, h, selected = false) {
  const suit = suitById(card.suit);
  const lift = selected ? -12 : 0;
  y += lift;
  ctx.save();
  ctx.shadowColor = 'rgba(40,25,5,0.45)'; ctx.shadowBlur = 12; ctx.shadowOffsetY = 6;
  rr(ctx, x, y, w, h, 14); ctx.fillStyle = PAL.paper; ctx.fill();
  ctx.restore();
  // hand-drawn uneven border: two slightly offset strokes
  rr(ctx, x, y, w, h, 14); ctx.strokeStyle = suit.dark; ctx.lineWidth = selected ? 5 : 3; ctx.stroke();
  rr(ctx, x + 3, y + 3, w - 6, h - 6, 11); ctx.strokeStyle = 'rgba(95,60,32,0.35)'; ctx.lineWidth = 1.4; ctx.stroke();
  // suit band + icon + cost pips
  ctx.save(); rr(ctx, x, y, w, h, 14); ctx.clip();
  ctx.fillStyle = suit.color; ctx.fillRect(x, y, w, 40);
  hatch(ctx, x + w * 0.55, y, w * 0.45, 40, 'rgba(0,0,0,0.16)');
  ctx.restore();
  suitIcon(ctx, suit, x + 24, y + 20, 11);
  text(ctx, suit.name.toUpperCase(), x + 44, y + 20, 16, '#fff8e7', 'left', 900);
  text(ctx, card.weather, x + 44 + suit.name.length * 11 + 8, y + 20, 12, 'rgba(255,248,231,0.85)', 'left', 700);
  for (let i = 0; i < card.cost; i++) {
    ctx.fillStyle = PAL.sun; ctx.beginPath();
    ctx.arc(x + w - 20 - i * 24, y + 20, 9, 0, 7); ctx.fill();
    ctx.strokeStyle = '#7d6107'; ctx.lineWidth = 2; ctx.stroke();
  }
  text(ctx, String(card.cost), x + w - 20, y + 20, 13, '#5f3c20', 'center', 900);
  fitText(ctx, card.name, x + w / 2, y + 56, w - 18, 21, PAL.ink, 'center', 900);
  // big effective value: what the card does right now, on this seam, vs this Gale
  let big = card.value, small = card.type.toUpperCase();
  if (card.type === 'patch') {
    big = effectivePatch(s, card);
    small = counters(card.suit, s.galeSuit) ? `PATCH ${card.value}+4` : 'PATCH';
  } else if (card.type === 'sail') {
    big = effectiveSail(s, card);
    small = s.tear.seam === 'main' ? `SAIL ${card.value} +3 MAIN` : 'SAIL';
  } else if (card.type === 'mend') small = 'SHRINK TEAR';
  else small = 'DRAW / STEADY';
  const sign = card.type === 'sail' ? '+' : '';
  text(ctx, sign + big, x + w / 2, y + 88, 48, suit.dark, 'center', 900);
  text(ctx, small, x + 14, y + 114, 14.5, PAL.indigo, 'left', 900);
  if (counters(card.suit, s.galeSuit) && card.type === 'patch') {
    rr(ctx, x + w - 92, y + 102, 82, 24, 8); ctx.fillStyle = PAL.tearRed; ctx.fill();
    text(ctx, 'COUNTER', x + w - 51, y + 114, 14, '#fff8e7', 'center', 900);
  }
  wrap(ctx, card.rule, x + 14, y + h - 24, w - 28, 13, '#5a4a33', 14, 'left', 600);
  if (s.thread < card.cost) { rr(ctx, x, y, w, h, 14); ctx.fillStyle = 'rgba(90,80,70,0.35)'; ctx.fill(); }
}

function hud(ctx, s) {
  ctx.fillStyle = PAL.indigo; ctx.fillRect(0, 0, W, 58);
  text(ctx, 'MEND OR SAIL', 22, 29, 25, '#fff3d6', 'left', 900);
  const harbor = HARBORS[s.harbor - 1];
  text(ctx, `HARBOR ${s.harbor}/18 ${harbor.name} · TURN ${s.turn}`, 252, 29, 17, '#ffe9b8', 'left', 800);
  const bar = (x, label, val, max, color) => {
    text(ctx, label, x, 18, 13, '#bcd3f2', 'left', 800);
    rr(ctx, x, 30, 150, 15, 7); ctx.fillStyle = 'rgba(255,255,255,0.22)'; ctx.fill();
    rr(ctx, x, 30, 150 * Math.max(0, Math.min(1, val / max)), 15, 7); ctx.fillStyle = color; ctx.fill();
    text(ctx, `${val}/${max}`, x + 158, 29, 18, '#fff8e7', 'left', 900);
  };
  bar(640, 'INTEGRITY', s.integrity, s.maxIntegrity, s.integrity <= 15 ? PAL.tearRed : '#7fc8bc');
  bar(905, 'KNOTS HOME', s.knots, 100, PAL.sun);
  text(ctx, `THREAD ${s.thread}/${s.maxThread}`, 1148, 18, 13, '#bcd3f2', 'left', 800);
  for (let i = 0; i < s.maxThread; i++) {
    ctx.fillStyle = i < s.thread ? PAL.sun : 'rgba(255,255,255,0.25)';
    ctx.beginPath(); ctx.arc(1158 + i * 26, 40, 9, 0, 7); ctx.fill();
  }
}

function headline(ctx, s) {
  const panel = decisionPanel(s);
  const patch = panel[0], growth = s.gust.growth;
  let line, color = PAL.indigo;
  if (s.tear.size + growth >= 20) {
    line = `TEAR ${s.tear.size} + ${growth} = ${s.tear.size + growth} >= 20 — SAIL RIPS FOR -${s.tear.size}`;
    color = PAL.tearRed;
  } else if (patch.card) {
    const eff = effectivePatch(s, patch.card);
    line = `PATCH ${eff} - TEAR ${s.tear.size} = +${eff - s.tear.size} SPARE · SAIL HOLDS`;
  } else line = `TEAR ${s.tear.size} GROWS +${growth} A TURN — PATCH OR SAIL ON`;
  ctx.fillStyle = 'rgba(255,248,231,0.94)'; ctx.fillRect(0, 58, W, 52);
  ctx.fillStyle = color; ctx.fillRect(0, 108, W, 4);
  fitText(ctx, line, W / 2, 84, W - 60, 41, color, 'center', 900);
  return panel;
}

function seamLanes(ctx, s, x, y, w) {
  paper(ctx, x, y, w, 224);
  text(ctx, 'THREE SEAMS — YOU vs GALE', x + 18, y + 24, 18, PAL.indigo, 'left', 900);
  SEAMS.forEach((seam, i) => {
    const yy = y + 42 + i * 50;
    const sc = s.seams[seam.id];
    const targeted = s.tear.seam === seam.id && s.tear.size > 0;
    if (targeted) { rr(ctx, x + 10, yy, w - 20, 46, 10); ctx.fillStyle = 'rgba(217,43,43,0.12)'; ctx.fill(); }
    text(ctx, seam.name, x + 20, yy + 16, 20, targeted ? PAL.tearRed : PAL.ink, 'left', 900);
    text(ctx, seam.rule, x + 20, yy + 36, 13, '#7a6a4c', 'left', 700);
    text(ctx, `YOU ${sc.you}`, x + w - 196, yy + 23, 23, '#2e7d4f', 'center', 900);
    text(ctx, '—', x + w - 132, yy + 23, 22, '#8a7a5c', 'center', 900);
    text(ctx, `GALE ${sc.gale}`, x + w - 64, yy + 23, 23, PAL.tearRed, 'center', 900);
    if (targeted) text(ctx, `TEAR ${s.tear.size}`, x + 150, yy + 23, 17, PAL.tearRed, 'left', 900);
  });
  // counter wheel
  const wy = y + 200;
  text(ctx, 'COUNTER+4', x + 18, wy, 13.5, PAL.indigo, 'left', 900);
  SUITS.forEach((suit, i) => {
    const cx = x + 138 + i * 74;
    rr(ctx, cx - 32, wy - 14, 64, 28, 9); ctx.fillStyle = suit.color; ctx.fill();
    text(ctx, suit.name, cx, wy, 14, '#fff8e7', 'center', 900);
    if (i < 3) text(ctx, '>', cx + 37, wy, 15, PAL.ink, 'center', 900);
  });
  text(ctx, '>Canvas', x + w - 14, wy, 13.5, PAL.ink, 'right', 900);
}

function intentBox(ctx, s, x, y, w) {
  paper(ctx, x, y, w, 148);
  paintGale(ctx, x + 66, y + 62, 46, !!s.boss);
  const intent = galeIntent(s);
  wrap(ctx, intent.headline, x + 132, y + 30, w - 150, 18, PAL.tearRed, 22, 'left', 900);
  wrap(ctx, intent.reads, x + 132, y + 82, w - 150, 15.5, PAL.indigo, 19, 'left', 700);
  wrap(ctx, intent.gust, x + 132, y + 116, w - 150, 13.5, '#7a6a4c', 16, 'left', 600);
}

function decisionPanelDraw(ctx, s, panel, y) {
  const colors = ['#2e7d4f', '#b97a10', PAL.indigo];
  panel.forEach((p, i) => {
    const x = 24 + i * 415, w = 402;
    paper(ctx, x, y, w, 86);
    ctx.fillStyle = colors[i]; rr(ctx, x, y, 54, 86, 14); ctx.fill(); ctx.fillRect(x + 40, y, 14, 86);
    text(ctx, String(i + 1), x + 27, y + 34, 34, '#fff8e7', 'center', 900);
    text(ctx, p.key, x + 27, y + 66, 15, '#ffe9b8', 'center', 900);
    text(ctx, p.title, x + 68, y + 22, 21, colors[i], 'left', 900);
    fitText(ctx, p.line, x + 68, y + 48, w - 82, 17, PAL.ink, 'left', 800);
    fitText(ctx, p.detail, x + 68, y + 70, w - 82, 15, '#6a5a3c', 'left', 700);
    hits.push({ x, y, w, h: 86, action: p.action, index: i });
  });
}

export function renderPlay(ctx, s, t = 0) {
  hits.length = 0;
  paintHarbor(ctx, W, H, 392);
  paintBoat(ctx, 312, 492, 1.32, s.tear, t, false); // hull name hidden: decision panel covers it
  paintForeground(ctx, W, H);
  hud(ctx, s);
  const panel = headline(ctx, s);
  intentBox(ctx, s, 782, 122, 474);
  seamLanes(ctx, s, 782, 276, 474);
  // Tomas speech bubble over the sea, bottom-left of the scene
  paper(ctx, 24, 420, 356, 62);
  wrap(ctx, `"${s.message}"`, 42, 442, 322, 17, PAL.ink, 21, 'left', 800);
  text(ctx, `— ${s.speaker || 'Tomas'}`, 362, 468, 14, PAL.indigo, 'right', 900);
  // deck counts, opponent hand backs above the seams panel edge
  const total = s.deck.length + s.hand.length + s.discard.length;
  paper(ctx, 24, 122, 300, 60);
  text(ctx, `DECK ${total}`, 42, 144, 22, PAL.indigo, 'left', 900);
  fitText(ctx, `draw ${s.deck.length} · hand ${s.hand.length} · discard ${s.discard.length}`, 42, 166, 156, 14, '#6a5a3c', 'left', 700);
  for (let i = 0; i < 4; i++) { // Gale's hand: face-down gust cards
    const x = 204 + i * 28;
    rr(ctx, x, 130, 24, 44, 5); ctx.fillStyle = '#5a6d94'; ctx.fill();
    ctx.strokeStyle = '#fff3d6'; ctx.lineWidth = 2; ctx.stroke();
    suitIcon(ctx, SUITS[i], x + 12, 152, 6, '#ffe9b8');
  }
  if (s.showLossInset) lossInset(ctx, 592, 300);
  decisionPanelDraw(ctx, s, panel, 500);
  // hand
  const cw = 228, ch = 154, gap = 14;
  const totalW = s.hand.length * cw + (s.hand.length - 1) * gap;
  const x0 = (W - totalW) / 2;
  s.hand.forEach((card, i) => {
    const x = x0 + i * (cw + gap);
    drawCard(ctx, s, card, x, 594, cw, ch, s.selected === i);
    hits.push({ x, y: 594, w: cw, h: ch, action: 'card', index: i });
  });
  // dashed stitch arrow: best Patch card -> the tear on the sail
  const patchIdx = s.hand.findIndex((c) => c === panel[0].card);
  if (patchIdx >= 0 && s.tear.size > 0) {
    const cx0 = x0 + patchIdx * (cw + gap) + cw / 2;
    const tx = 312 + (s.tear.seam === 'fore' ? 16 : s.tear.seam === 'mizzen' ? 298 : 158) * 1.32;
    const ty = 492 - 176 * 1.32;
    ctx.save();
    ctx.strokeStyle = '#fff8e7'; ctx.lineWidth = 7; ctx.setLineDash([11, 8]); ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(cx0 - 62, 592);
    ctx.quadraticCurveTo(28, 438, tx - 40, ty + 26); ctx.stroke();
    ctx.strokeStyle = PAL.tearRed; ctx.lineWidth = 3.6;
    ctx.beginPath(); ctx.moveTo(cx0 - 62, 592);
    ctx.quadraticCurveTo(28, 438, tx - 40, ty + 26); ctx.stroke();
    ctx.setLineDash([]);
    ctx.fillStyle = PAL.tearRed;
    ctx.beginPath(); ctx.moveTo(tx - 34, ty + 30); ctx.lineTo(tx - 62, ty + 12); ctx.lineTo(tx - 58, ty + 44); ctx.closePath(); ctx.fill();
    const eff = effectivePatch(s, panel[0].card);
    rr(ctx, 118, 384, 168, 34, 10); ctx.fillStyle = PAL.tearRed; ctx.fill();
    text(ctx, `+${eff} COVERS ${s.tear.size}`, 202, 401, 18, '#fff8e7', 'center', 900);
    ctx.restore();
  }
  footer(ctx);
  grain(ctx, W, H, 650);
}

function lossInset(ctx, x, y) {
  paper(ctx, x, y, 184, 110, 'rgba(255,240,230,0.97)');
  ctx.strokeStyle = PAL.tearRed; ctx.lineWidth = 4;
  ctx.beginPath(); let px = x + 26, py = y + 30; ctx.moveTo(px, py);
  for (let i = 1; i <= 6; i++) { px = x + 26 + i * 20; py = y + 30 + i * 7 + (i % 2 ? 9 : -7); ctx.lineTo(px, py); }
  ctx.stroke();
  text(ctx, 'SAIL TORN', x + 92, y + 78, 24, PAL.tearRed, 'center', 900);
  text(ctx, 'Integrity 0 — loss screen', x + 92, y + 98, 13, PAL.ink, 'center', 700);
}

export function renderTitle(ctx, s, t = 0) {
  hits.length = 0;
  paintHarbor(ctx, W, H, 470);
  paintBoat(ctx, 238, 612, 0.78, { seam: 'main', size: 14 }, t);
  paintForeground(ctx, W, H);
  // harbor sign board
  ctx.save();
  ctx.shadowColor = 'rgba(60,35,10,0.4)'; ctx.shadowBlur = 12; ctx.shadowOffsetY = 5;
  rr(ctx, 30, 42, 440, 196, 16); ctx.fillStyle = '#7a4f2a'; ctx.fill();
  ctx.restore();
  rr(ctx, 42, 54, 416, 172, 12); ctx.strokeStyle = '#f2d492'; ctx.lineWidth = 3; ctx.setLineDash([9, 6]); ctx.stroke(); ctx.setLineDash([]);
  text(ctx, 'MEND', 250, 102, 62, '#fff3d6', 'center', 900);
  text(ctx, 'OR SAIL', 250, 160, 62, PAL.sun, 'center', 900);
  text(ctx, 'patch the tear, or sail on and let it rip', 250, 206, 17, '#ffe9b8', 'center', 800);
  paper(ctx, 30, 656, 440, 76);
  text(ctx, 'ENTER: SET SAIL', 250, 684, 26, PAL.indigo, 'center', 900);
  text(ctx, 'click cards · 1-5 select · Q patch W sail E reef · SPACE end turn', 250, 714, 13.5, '#6a5a3c', 'center', 700);
  // right: scope proof panel
  paper(ctx, 498, 30, 758, 702);
  text(ctx, 'THE VOYAGE: 18 HARBORS', 522, 60, 22, PAL.indigo, 'left', 900);
  text(ctx, '8 stamped — Coral Steps next', 1232, 60, 15, '#6a5a3c', 'right', 800);
  HARBORS.forEach((hbr, i) => {
    const row = Math.floor(i / 9), col = row ? 8 - (i % 9) : i % 9;
    const x = 556 + col * 82, y = 104 + row * 62;
    if (i > 0) {
      const pr = Math.floor((i - 1) / 9), pc = pr ? 8 - ((i - 1) % 9) : (i - 1) % 9;
      ctx.strokeStyle = 'rgba(242,183,5,0.85)'; ctx.lineWidth = 4; ctx.setLineDash([7, 5]);
      ctx.beginPath(); ctx.moveTo(556 + pc * 82, 104 + pr * 62); ctx.lineTo(x, y); ctx.stroke(); ctx.setLineDash([]);
    }
    ctx.fillStyle = i < 8 ? PAL.coral : i === 8 ? PAL.sun : '#d9c9a3';
    ctx.beginPath(); ctx.arc(x, y, 19, 0, 7); ctx.fill();
    ctx.strokeStyle = '#7a4f2a'; ctx.lineWidth = 2.4; ctx.stroke();
    text(ctx, i < 8 ? 'OK' : String(hbr.n), x, y, i < 8 ? 13 : 16, i < 8 ? '#fff8e7' : PAL.ink, 'center', 900);
    const label = hbr.name.length > 12 ? hbr.name.split(' ')[0] : hbr.name;
    // last column sits at the panel edge: nudge its label in and set it smaller
    if (col === 8 && row === 0) text(ctx, label, x - 10, y + 30, 11, '#5a4a33', 'center', 700);
    else fitText(ctx, label, x, y + 30, 80, 12, '#5a4a33', 'center', 700);
  });
  text(ctx, '432 CARDS = 48 KINDS x 9 WEATHERS', 522, 252, 22, PAL.indigo, 'left', 900);
  text(ctx, '36 gusts · 24 tools', 1232, 252, 15, '#6a5a3c', 'right', 800);
  CARD_KINDS.forEach((kind, i) => {
    const col = i % 8, row = Math.floor(i / 8);
    const x = 516 + col * 92, y = 272 + row * 56;
    const suit = suitById(kind.suit);
    rr(ctx, x, y, 86, 50, 7); ctx.fillStyle = '#fffdf4'; ctx.fill();
    ctx.strokeStyle = suit.dark; ctx.lineWidth = 1.8; ctx.stroke();
    ctx.fillStyle = suit.color; ctx.fillRect(x, y, 86, 13);
    suitIcon(ctx, suit, x + 11, y + 6.5, 5);
    text(ctx, String(kind.value), x + 74, y + 24, 17, suit.dark, 'center', 900);
    wrap(ctx, kind.name, x + 7, y + 22, 52, 12, PAL.ink, 13, 'left', 800);
  });
  text(ctx, 'CHOOSE THE NEXT HARBOR — EVERY ROUTE HAS A PRICE', 522, 624, 18, PAL.indigo, 'left', 900);
  (s.draft || []).forEach((c, i) => {
    const x = 516 + i * 246;
    rr(ctx, x, 642, 234, 76, 12);
    ctx.fillStyle = ['#fde8e0', '#e2f2ea', '#fdf3d0'][i]; ctx.fill();
    ctx.strokeStyle = ['#e85d3d', '#2e7d4f', '#b97a10'][i]; ctx.lineWidth = 2.6; ctx.stroke();
    text(ctx, `${i + 1} ${c.title}`, x + 14, 662, 17, PAL.ink, 'left', 900);
    wrap(ctx, `${c.line}; ${c.detail}`, x + 14, 686, 208, 13.5, '#5a4a33', 16, 'left', 700);
    hits.push({ x, y: 642, w: 234, h: 76, action: 'draft', index: i });
  });
  footer(ctx);
  grain(ctx, W, H, 650);
}

export function renderWin(ctx, s, t = 0) {
  hits.length = 0;
  paintHarbor(ctx, W, H, 500);
  paintBoat(ctx, 800, 724, 0.52, { seam: 'main', size: 0 }, t);
  // dock planks foreground
  ctx.fillStyle = '#8a5a33'; ctx.fillRect(0, 648, W, 108);
  ctx.strokeStyle = 'rgba(60,35,15,0.55)'; ctx.lineWidth = 3;
  for (let x = 0; x < W; x += 92) { ctx.beginPath(); ctx.moveTo(x, 648); ctx.lineTo(x - 26, 756); ctx.stroke(); }
  hatch(ctx, 0, 700, W, 56, 'rgba(40,20,5,0.18)');
  // crates, barrels, rope coil and bunting on the home dock
  for (const [x, y, w2, h2, c] of [[600, 686, 74, 62, '#a97c50'], [682, 702, 58, 46, '#8a5a33'], [612, 640, 52, 46, '#c79a5a']]) {
    ctx.fillStyle = c; ctx.fillRect(x, y, w2, h2);
    ctx.strokeStyle = 'rgba(60,35,15,0.7)'; ctx.lineWidth = 3; ctx.strokeRect(x, y, w2, h2);
    ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + w2, y + h2); ctx.moveTo(x + w2, y); ctx.lineTo(x, y + h2); ctx.stroke();
  }
  ctx.fillStyle = '#7a4a63'; ctx.beginPath(); ctx.ellipse(782, 712, 30, 38, 0, 0, 7); ctx.fill();
  ctx.strokeStyle = '#4c2b3e'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.ellipse(782, 712, 30, 12, 0, 0, 7); ctx.stroke();
  ctx.strokeStyle = '#d9a05a'; ctx.lineWidth = 5;
  for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.ellipse(872, 736 - i * 7, 34 - i * 6, 9, 0, 0, 7); ctx.stroke(); }
  ctx.strokeStyle = 'rgba(95,60,32,0.8)'; ctx.lineWidth = 2.6;
  ctx.beginPath(); ctx.moveTo(576, 600); ctx.quadraticCurveTo(820, 668, 1050, 596); ctx.stroke();
  const flagCols = ['#e85d3d', '#f2b705', '#1e7a7a', '#2e4a7a', '#7a4a63'];
  for (let i = 0; i < 11; i++) {
    const fx = 596 + i * 42, fy = 606 + Math.sin(i / 10 * Math.PI) * 30;
    ctx.fillStyle = flagCols[i % 5];
    ctx.beginPath(); ctx.moveTo(fx, fy); ctx.lineTo(fx + 30, fy + 3); ctx.lineTo(fx + 15, fy + 30); ctx.closePath(); ctx.fill();
  }
  // Nia hugs Tomas on the dock
  ctx.save(); ctx.translate(1102, 748); ctx.scale(0.98, 0.98);
  paintTomas(ctx, 30, 0); paintNia(ctx, -34, 0, null);
  ctx.restore();
  text(ctx, 'NIA + TOMAS, HOME', 1102, 748, 15, '#fff3d6', 'center', 900);
  // ledger
  paper(ctx, 32, 36, 540, 600);
  text(ctx, 'HOME BEFORE', 302, 84, 46, PAL.indigo, 'center', 900);
  text(ctx, 'THE GALE', 302, 130, 46, PAL.coral, 'center', 900);
  const ledger = scoreLedger(s);
  text(ctx, String(ledger.total), 302, 216, 116, PAL.sun, 'center', 900);
  text(ctx, 'POINTS — EVERY LINE ADDS UP', 302, 282, 15, '#6a5a3c', 'center', 900);
  ledger.rows.forEach((r, i) => {
    const y = 322 + i * 42;
    text(ctx, r[0], 64, y, 19, PAL.ink, 'left', 800);
    text(ctx, r[1], 372, y, 17, '#6a5a3c', 'right', 700);
    text(ctx, String(r[2]), 540, y, 24, PAL.indigo, 'right', 900);
    ctx.strokeStyle = 'rgba(122,79,42,0.3)'; ctx.setLineDash([5, 5]); ctx.lineWidth = 1.6;
    ctx.beginPath(); ctx.moveTo(64, y + 20); ctx.lineTo(540, y + 20); ctx.stroke(); ctx.setLineDash([]);
  });
  fitText(ctx, `TURNS ${s.stats.turns} · CARDS PLAYED ${s.stats.cardsPlayed} · BIGGEST PATCH ${s.stats.biggestPatch} · CLOSEST TEAR ${s.stats.closestTear}/20`,
    302, 552, 500, 16, PAL.ink, 'center', 800);
  rr(ctx, 122, 576, 360, 48, 12); ctx.fillStyle = PAL.indigo; ctx.fill();
  text(ctx, 'ENTER: NEXT VOYAGE', 302, 600, 22, '#fff3d6', 'center', 900);
  hits.push({ x: 122, y: 576, w: 360, h: 48, action: 'restart', index: 0 });
  // route stamps + tools grid right
  paper(ctx, 600, 36, 648, 168);
  text(ctx, 'ROUTE: 18 / 18 HARBORS STAMPED', 624, 64, 20, PAL.indigo, 'left', 900);
  HARBORS.forEach((hbr, i) => {
    const x = 640 + (i % 9) * 68, y = 108 + Math.floor(i / 9) * 58;
    ctx.fillStyle = PAL.coral; ctx.beginPath(); ctx.arc(x, y, 17, 0, 7); ctx.fill();
    text(ctx, 'OK', x, y, 12, '#fff8e7', 'center', 900);
    fitText(ctx, hbr.name.split(' ')[0], x, y + 27, 66, 12, '#5a4a33', 'center', 700);
  });
  paper(ctx, 600, 220, 648, 348);
  text(ctx, '24 TOOLS KEPT — ONE RULE EACH', 624, 248, 20, PAL.indigo, 'left', 900);
  TOOLS.forEach((tool, i) => {
    const col = i % 4, row = Math.floor(i / 4);
    const x = 616 + col * 160, y = 266 + row * 50;
    rr(ctx, x, y, 150, 44, 8); ctx.fillStyle = '#fdf3d0'; ctx.fill();
    ctx.strokeStyle = '#b97a10'; ctx.lineWidth = 1.8; ctx.stroke();
    fitText(ctx, tool.name, x + 75, y + 15, 142, 14.5, PAL.ink, 'center', 900);
    fitText(ctx, tool.rule, x + 75, y + 32, 142, 12, '#6a5a3c', 'center', 700);
  });
  footer(ctx);
  grain(ctx, W, H, 650);
}

export function renderLoss(ctx, s, t = 0) {
  hits.length = 0;
  paintHarbor(ctx, W, H, 460);
  paintBoat(ctx, 430, 560, 1.05, { seam: 'main', size: 20 }, t);
  paintGale(ctx, 1010, 210, 86, true);
  paper(ctx, 760, 340, 440, 300);
  text(ctx, 'SAIL TORN', 980, 404, 54, PAL.tearRed, 'center', 900);
  wrap(ctx, `Integrity 0 at Harbor ${s.harbor}/18. The tear reached 20 and the sail ripped for good.`,
    796, 452, 370, 18, PAL.ink, 24, 'left', 700);
  text(ctx, `KNOTS ${s.knots}/100 · PATCHES ${s.stats.patches} · TURNS ${s.stats.turns}`, 980, 540, 18, PAL.indigo, 'center', 900);
  rr(ctx, 830, 568, 300, 48, 12); ctx.fillStyle = PAL.indigo; ctx.fill();
  text(ctx, 'ENTER: MEND AGAIN', 980, 592, 21, '#fff3d6', 'center', 900);
  hits.push({ x: 830, y: 568, w: 300, h: 48, action: 'restart', index: 0 });
  footer(ctx);
  grain(ctx, W, H, 650);
}

export function renderDraft(ctx, s, t = 0) {
  renderPlay(ctx, s, t);
  ctx.fillStyle = 'rgba(46,74,122,0.45)'; ctx.fillRect(0, 0, W, H);
  paper(ctx, 190, 210, 900, 360);
  text(ctx, `HARBOR ${s.harbor}/18 — CHOOSE YOUR ROUTE`, 640, 262, 32, PAL.indigo, 'center', 900);
  text(ctx, 'every route has a price; the Gale is already re-aiming', 640, 300, 17, '#6a5a3c', 'center', 700);
  (s.draft || []).forEach((c, i) => {
    const x = 226 + i * 292;
    rr(ctx, x, 336, 272, 176, 14);
    ctx.fillStyle = ['#fde8e0', '#e2f2ea', '#fdf3d0'][i]; ctx.fill();
    ctx.strokeStyle = ['#e85d3d', '#2e7d4f', '#b97a10'][i]; ctx.lineWidth = 3; ctx.stroke();
    text(ctx, String(i + 1), x + 136, 376, 40, PAL.ink, 'center', 900);
    fitText(ctx, c.title, x + 136, 420, 252, 24, PAL.ink, 'center', 900);
    wrap(ctx, c.line, x + 136, 452, 240, 16, '#5a4a33', 20, 'center', 800);
    wrap(ctx, c.detail, x + 136, 486, 240, 15, PAL.indigo, 19, 'center', 700);
    hits.push({ x, y: 336, w: 272, h: 176, action: 'draft', index: i });
  });
}

export function render(ctx, s, t = 0) {
  if (s.screen === 'title') renderTitle(ctx, s, t);
  else if (s.screen === 'win') renderWin(ctx, s, t);
  else if (s.screen === 'loss') renderLoss(ctx, s, t);
  else if (s.screen === 'draft') renderDraft(ctx, s, t);
  else renderPlay(ctx, s, t);
}
