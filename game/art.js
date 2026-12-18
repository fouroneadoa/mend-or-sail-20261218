// MEND OR SAIL art: a dawn fishing harbor painted in Canvas 2D.
// One light (low sun, top-left), long shadows to lower-right, three depth layers,
// hand-drawn hatch on shadow sides and paper grain over everything.
export const PAL = {
  cream: '#FFF3D6', sea: '#1E7A7A', seaLight: '#7FC8BC', coral: '#E85D3D',
  indigo: '#2E4A7A', tearRed: '#D92B2B', sun: '#F2B705', ink: '#26324a',
  wood: '#8a5a33', woodDark: '#5f3c20', paper: '#fff8e7',
};

export function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}
export function text(ctx, str, x, y, size, color = PAL.ink, align = 'left', weight = 700) {
  ctx.fillStyle = color;
  ctx.font = `${weight} ${size}px "Trebuchet MS", Verdana, sans-serif`;
  ctx.textAlign = align;
  ctx.textBaseline = 'middle';
  ctx.fillText(str, x, y);
}
export function wrap(ctx, str, x, y, maxW, size, color, lh = size * 1.25, align = 'left', weight = 600) {
  ctx.font = `${weight} ${size}px "Trebuchet MS", Verdana, sans-serif`;
  const words = str.split(' ');
  let line = ''; let yy = y;
  for (const w of words) {
    if (ctx.measureText(line + ' ' + w).width > maxW && line) {
      text(ctx, line, x, yy, size, color, align, weight); yy += lh; line = w;
    } else line = line ? line + ' ' + w : w;
  }
  if (line) text(ctx, line, x, yy, size, color, align, weight);
  return yy;
}
// deterministic grain: same speckle every frame, no Math.random in render
function seeded(i) { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); }
export function grain(ctx, w, h, n = 900) {
  ctx.save();
  for (let i = 0; i < n; i++) {
    ctx.fillStyle = i % 2 ? 'rgba(90,60,20,0.05)' : 'rgba(255,255,255,0.06)';
    ctx.fillRect(seeded(i) * w, seeded(i + 5000) * h, 2, 2);
  }
  ctx.restore();
}
export function hatch(ctx, x, y, w, h, color = 'rgba(46,74,122,0.18)') {
  ctx.save();
  ctx.beginPath(); ctx.rect(x, y, w, h); ctx.clip();
  ctx.strokeStyle = color; ctx.lineWidth = 1.4;
  for (let i = -h; i < w; i += 7) {
    ctx.beginPath(); ctx.moveTo(x + i, y + h); ctx.lineTo(x + i + h * 0.5, y); ctx.stroke();
  }
  ctx.restore();
}

export function paintHarbor(ctx, w, h, horizon = 330) {
  const sky = ctx.createLinearGradient(0, 0, 0, horizon);
  sky.addColorStop(0, '#ffe9b8'); sky.addColorStop(0.55, '#ffd9a0'); sky.addColorStop(1, '#ffb98a');
  ctx.fillStyle = sky; ctx.fillRect(0, 0, w, horizon);
  // low sun top-left with rays: the one light source
  ctx.save();
  ctx.translate(120, 92);
  ctx.fillStyle = 'rgba(242,183,5,0.20)';
  for (let i = 0; i < 12; i++) {
    ctx.rotate(Math.PI / 6);
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(340, -16); ctx.lineTo(340, 16); ctx.closePath(); ctx.fill();
  }
  ctx.fillStyle = PAL.sun; ctx.beginPath(); ctx.arc(0, 0, 44, 0, 7); ctx.fill();
  ctx.fillStyle = '#ffe27a'; ctx.beginPath(); ctx.arc(-8, -8, 34, 0, 7); ctx.fill();
  ctx.restore();
  // far hills + lighthouse + coral roofs (atmospheric perspective: pale)
  ctx.fillStyle = '#a8c8b8';
  ctx.beginPath(); ctx.moveTo(0, horizon);
  ctx.quadraticCurveTo(260, horizon - 130, 560, horizon - 40);
  ctx.quadraticCurveTo(900, horizon - 150, w, horizon - 60);
  ctx.lineTo(w, horizon); ctx.closePath(); ctx.fill();
  paintLighthouse(ctx, 1085, horizon - 8);
  for (let i = 0; i < 9; i++) {
    const x = 40 + i * 138 + (i % 3) * 18, bh = 44 + (i % 4) * 14;
    ctx.fillStyle = i % 2 ? '#f6e3c2' : '#f9ecd4';
    ctx.fillRect(x, horizon - bh, 86, bh);
    ctx.fillStyle = 'rgba(232,93,61,0.75)';
    ctx.beginPath(); ctx.moveTo(x - 8, horizon - bh); ctx.lineTo(x + 43, horizon - bh - 30);
    ctx.lineTo(x + 94, horizon - bh); ctx.closePath(); ctx.fill();
    ctx.fillStyle = 'rgba(46,74,122,0.55)';
    ctx.fillRect(x + 14, horizon - bh + 16, 14, 18); ctx.fillRect(x + 52, horizon - bh + 16, 14, 18);
  }
  // sea
  const sea = ctx.createLinearGradient(0, horizon, 0, h);
  sea.addColorStop(0, PAL.seaLight); sea.addColorStop(0.4, PAL.sea); sea.addColorStop(1, '#14565e');
  ctx.fillStyle = sea; ctx.fillRect(0, horizon, w, h - horizon);
  ctx.strokeStyle = 'rgba(255,243,214,0.5)'; ctx.lineWidth = 2.4;
  for (let r = 0; r < 7; r++) {
    for (let i = 0; i < 12; i++) {
      const x = seeded(r * 40 + i) * w, y = horizon + 22 + r * 34;
      ctx.beginPath(); ctx.arc(x, y, 16 + seeded(i + r) * 14, Math.PI * 1.08, Math.PI * 1.72); ctx.stroke();
    }
  }
  // sun glitter path
  ctx.fillStyle = 'rgba(242,183,5,0.35)';
  for (let i = 0; i < 26; i++) ctx.fillRect(60 + seeded(i + 900) * 220, horizon + 14 + i * 11, 34, 3);
  // birds
  ctx.strokeStyle = 'rgba(38,50,74,0.7)'; ctx.lineWidth = 2.2;
  for (const [x, y, s] of [[420, 90, 13], [480, 66, 10], [900, 70, 12], [960, 104, 9]]) {
    ctx.beginPath(); ctx.arc(x - s, y, s, Math.PI * 1.15, Math.PI * 1.85);
    ctx.arc(x + s, y, s, Math.PI * 1.15, Math.PI * 1.85); ctx.stroke();
  }
}
function paintLighthouse(ctx, x, baseY) {
  ctx.fillStyle = '#f9ecd4';
  ctx.beginPath(); ctx.moveTo(x - 20, baseY); ctx.lineTo(x - 12, baseY - 150);
  ctx.lineTo(x + 12, baseY - 150); ctx.lineTo(x + 20, baseY); ctx.closePath(); ctx.fill();
  ctx.fillStyle = PAL.coral;
  ctx.fillRect(x - 16, baseY - 118, 32, 22); ctx.fillRect(x - 18, baseY - 66, 36, 22);
  ctx.fillStyle = PAL.indigo; ctx.fillRect(x - 14, baseY - 172, 28, 24);
  ctx.fillStyle = PAL.sun; ctx.beginPath(); ctx.arc(x, baseY - 160, 8, 0, 7); ctx.fill();
  ctx.beginPath(); ctx.moveTo(x - 18, baseY - 172); ctx.lineTo(x, baseY - 196);
  ctx.lineTo(x + 18, baseY - 172); ctx.closePath(); ctx.fillStyle = PAL.coral; ctx.fill();
}

// The hero: a huge cream sail with three stitched seams and the red tear on it.
export function paintBoat(ctx, cx, deckY, scale, tear, t = 0, showName = true) {
  const bob = Math.sin(t / 900) * 3;
  ctx.save(); ctx.translate(cx, deckY + bob); ctx.scale(scale, scale);
  // long shadow to lower-right (one light)
  ctx.fillStyle = 'rgba(20,60,70,0.35)';
  ctx.beginPath(); ctx.ellipse(60, 66, 300, 26, 0.06, 0, 7); ctx.fill();
  // mast + boom
  ctx.strokeStyle = PAL.woodDark; ctx.lineWidth = 9; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(-60, 30); ctx.lineTo(-60, -292); ctx.stroke();
  ctx.lineWidth = 6;
  ctx.beginPath(); ctx.moveTo(-60, -282); ctx.lineTo(376, -232); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(-60, -18); ctx.lineTo(368, -18); ctx.stroke();
  // sail body: billowing cream cloth, hatch shadow on the right (away from sun)
  const sailPath = () => {
    ctx.beginPath();
    ctx.moveTo(-54, -286);
    ctx.quadraticCurveTo(220, -268, 372, -228);
    ctx.quadraticCurveTo(318, -120, 364, -24);
    ctx.lineTo(-54, -24);
    ctx.quadraticCurveTo(-6, -160, -54, -286);
    ctx.closePath();
  };
  sailPath();
  const cloth = ctx.createLinearGradient(-60, -286, 380, -20);
  cloth.addColorStop(0, '#fffaf0'); cloth.addColorStop(0.55, PAL.cream); cloth.addColorStop(1, '#f3d9a4');
  ctx.fillStyle = cloth; ctx.fill();
  ctx.save(); sailPath(); ctx.clip();
  hatch(ctx, 230, -292, 160, 280, 'rgba(160,110,40,0.16)');
  // seam stitch lines divide FORE / MAIN / MIZZEN
  ctx.strokeStyle = 'rgba(46,74,122,0.65)'; ctx.lineWidth = 2.4; ctx.setLineDash([8, 6]);
  for (const x of [86, 226]) {
    ctx.beginPath(); ctx.moveTo(x, -280); ctx.quadraticCurveTo(x + 30, -155, x + 10, -26); ctx.stroke();
  }
  ctx.setLineDash([]);
  // old patches, named by their stitch colour
  for (const [x, y, c] of [[-24, -238, '#7a4a63'], [268, -104, '#6f9b4a'], [120, -80, '#c79a12']]) {
    ctx.fillStyle = c; rr(ctx, x, y, 52, 42, 6); ctx.fill();
    ctx.strokeStyle = 'rgba(255,248,231,0.9)'; ctx.lineWidth = 2; ctx.setLineDash([5, 4]);
    rr(ctx, x + 5, y + 5, 42, 32, 4); ctx.stroke(); ctx.setLineDash([]);
  }
  ctx.restore();
  sailPath(); ctx.strokeStyle = 'rgba(95,60,32,0.55)'; ctx.lineWidth = 3; ctx.stroke();
  // seam labels on the cloth
  text(ctx, 'FORE', 42, -262, 17, 'rgba(46,74,122,0.8)', 'center', 800);
  text(ctx, 'MAIN', 104, -262, 17, 'rgba(46,74,122,0.8)', 'center', 800);
  text(ctx, 'MIZZEN', 300, -252, 17, 'rgba(46,74,122,0.8)', 'center', 800);
  // THE TEAR: jagged red rip with its number badge, on the targeted seam
  if (tear && tear.size > 0) {
    const tx = tear.seam === 'fore' ? 16 : tear.seam === 'mizzen' ? 298 : 158;
    const ty = -176;
    ctx.strokeStyle = PAL.tearRed; ctx.lineWidth = 7; ctx.lineCap = 'round';
    ctx.beginPath();
    let px = tx - 52, py = ty - 34;
    ctx.moveTo(px, py);
    for (let i = 1; i <= 7; i++) {
      px = tx - 52 + i * 15; py = ty - 34 + i * 10 + (i % 2 ? 13 : -9);
      ctx.lineTo(px, py);
    }
    ctx.stroke();
    ctx.strokeStyle = 'rgba(217,43,43,0.45)'; ctx.lineWidth = 2.4;
    for (let i = 0; i < 6; i++) {
      ctx.beginPath();
      ctx.moveTo(tx - 44 + i * 16, ty - 22 + i * 9);
      ctx.lineTo(tx - 34 + i * 16, ty - 40 + i * 9); ctx.stroke();
    }
    // number badge pinned on the tear
    ctx.fillStyle = PAL.tearRed;
    ctx.beginPath(); ctx.arc(tx + 58, ty - 52, 27, 0, 7); ctx.fill();
    ctx.strokeStyle = '#fff8e7'; ctx.lineWidth = 3.4; ctx.stroke();
    text(ctx, String(tear.size), tx + 58, ty - 51, 30, '#fff8e7', 'center', 900);
    text(ctx, 'TEAR', tx + 58, ty - 86, 15, PAL.tearRed, 'center', 900);
  }
  // hull with planks
  ctx.beginPath();
  ctx.moveTo(-252, 6); ctx.lineTo(388, 6); ctx.quadraticCurveTo(340, 58, 220, 66);
  ctx.lineTo(-170, 66); ctx.quadraticCurveTo(-238, 52, -252, 6); ctx.closePath();
  ctx.fillStyle = PAL.wood; ctx.fill();
  ctx.save(); ctx.clip();
  ctx.strokeStyle = 'rgba(60,35,15,0.5)'; ctx.lineWidth = 2.4;
  for (let y = 20; y < 68; y += 13) { ctx.beginPath(); ctx.moveTo(-262, y); ctx.lineTo(398, y); ctx.stroke(); }
  hatch(ctx, 170, 0, 230, 70, 'rgba(40,20,5,0.20)');
  ctx.restore();
  ctx.fillStyle = PAL.coral; ctx.fillRect(-252, -2, 640, 10);
  if (showName) text(ctx, 'SS PATCHWORK', 30, 38, 19, '#fff3d6', 'center', 900);
  // rigging ropes
  ctx.strokeStyle = 'rgba(95,60,32,0.8)'; ctx.lineWidth = 2.6;
  ctx.beginPath(); ctx.moveTo(-60, -292); ctx.lineTo(-246, 2); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(-60, -292); ctx.lineTo(368, -18); ctx.stroke();
  paintNia(ctx, 128, 2, tear);
  paintTomas(ctx, -168, 2);
  ctx.restore();
}

// Nia, 12, indigo apron, sewing the sail with a big wooden needle.
export function paintNia(ctx, x, deckY, tear) {
  ctx.save(); ctx.translate(x, deckY);
  ctx.fillStyle = 'rgba(20,40,60,0.30)';
  ctx.beginPath(); ctx.ellipse(16, 4, 34, 7, 0.2, 0, 7); ctx.fill();
  // legs + shoes
  ctx.strokeStyle = '#7a4a2b'; ctx.lineWidth = 9; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(-4, -34); ctx.lineTo(-8, -2); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(10, -34); ctx.lineTo(16, -2); ctx.stroke();
  // dress + indigo apron
  ctx.fillStyle = '#e8875a';
  ctx.beginPath(); ctx.moveTo(-16, -92); ctx.lineTo(18, -92); ctx.lineTo(24, -30); ctx.lineTo(-22, -30); ctx.closePath(); ctx.fill();
  ctx.fillStyle = PAL.indigo;
  ctx.beginPath(); ctx.moveTo(-13, -88); ctx.lineTo(15, -88); ctx.lineTo(19, -34); ctx.lineTo(-17, -34); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = 'rgba(255,243,214,0.85)'; ctx.lineWidth = 2; ctx.setLineDash([5, 4]);
  ctx.strokeRect(-10, -62, 24, 20); ctx.setLineDash([]);
  // arm raised to the tear, big wooden needle + red thread
  ctx.strokeStyle = '#a96a42'; ctx.lineWidth = 9;
  ctx.beginPath(); ctx.moveTo(12, -84); ctx.quadraticCurveTo(38, -104, 52, -128); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(-12, -84); ctx.quadraticCurveTo(-30, -66, -26, -48); ctx.stroke();
  ctx.strokeStyle = '#d9a05a'; ctx.lineWidth = 6;
  ctx.beginPath(); ctx.moveTo(44, -142); ctx.lineTo(74, -112); ctx.stroke();
  ctx.strokeStyle = PAL.tearRed; ctx.lineWidth = 2.6; ctx.setLineDash([6, 4]);
  ctx.beginPath(); ctx.moveTo(58, -126); ctx.quadraticCurveTo(20, -96, -8, -108); ctx.stroke();
  ctx.setLineDash([]);
  // head, hair bun, determined face looking up at the tear
  ctx.fillStyle = '#b97a4e'; ctx.beginPath(); ctx.arc(2, -108, 17, 0, 7); ctx.fill();
  ctx.fillStyle = '#33241a';
  ctx.beginPath(); ctx.arc(-2, -118, 16, Math.PI * 0.9, Math.PI * 2.05); ctx.fill();
  ctx.beginPath(); ctx.arc(-14, -124, 8, 0, 7); ctx.fill();
  ctx.fillStyle = PAL.sun; ctx.fillRect(-19, -130, 10, 5);
  ctx.fillStyle = '#26324a';
  ctx.beginPath(); ctx.arc(9, -110, 2.4, 0, 7); ctx.fill();
  ctx.strokeStyle = '#7a3b2b'; ctx.lineWidth = 2.2;
  ctx.beginPath(); ctx.arc(10, -100, 5, Math.PI * 0.15, Math.PI * 0.8); ctx.stroke();
  text(ctx, 'NIA', 2, -142, 14, PAL.indigo, 'center', 900);
  ctx.restore();
}

// Grandpa Tomas holding the rope at the bow.
export function paintTomas(ctx, x, deckY) {
  ctx.save(); ctx.translate(x, deckY);
  ctx.fillStyle = 'rgba(20,40,60,0.30)';
  ctx.beginPath(); ctx.ellipse(14, 4, 32, 7, 0.2, 0, 7); ctx.fill();
  ctx.strokeStyle = '#4a3b2b'; ctx.lineWidth = 10; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(-4, -36); ctx.lineTo(-8, -2); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(10, -36); ctx.lineTo(15, -2); ctx.stroke();
  ctx.fillStyle = '#3f6d6d';
  ctx.beginPath(); ctx.moveTo(-17, -96); ctx.lineTo(19, -96); ctx.lineTo(22, -32); ctx.lineTo(-20, -32); ctx.closePath(); ctx.fill();
  hatch(ctx, 4, -96, 18, 64, 'rgba(10,40,40,0.25)');
  // arms hauling the rope
  ctx.strokeStyle = '#c98d5f'; ctx.lineWidth = 9;
  ctx.beginPath(); ctx.moveTo(14, -88); ctx.quadraticCurveTo(40, -84, 56, -70); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(-14, -88); ctx.quadraticCurveTo(-34, -74, -40, -56); ctx.stroke();
  ctx.strokeStyle = '#a97c50'; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(56, -70); ctx.quadraticCurveTo(90, -120, 118, -210); ctx.stroke();
  // head, grey beard, straw hat
  ctx.fillStyle = '#c98d5f'; ctx.beginPath(); ctx.arc(2, -112, 16, 0, 7); ctx.fill();
  ctx.fillStyle = '#e8e2d4';
  ctx.beginPath(); ctx.arc(4, -102, 13, Math.PI * 0.05, Math.PI * 0.95); ctx.fill();
  ctx.fillStyle = '#e3b959';
  ctx.beginPath(); ctx.ellipse(2, -124, 26, 7, -0.08, 0, 7); ctx.fill();
  ctx.fillRect(-13, -140, 30, 17);
  ctx.fillStyle = PAL.coral; ctx.fillRect(-13, -128, 30, 6);
  ctx.fillStyle = '#26324a'; ctx.beginPath(); ctx.arc(10, -114, 2.4, 0, 7); ctx.fill();
  text(ctx, 'TOMAS', 2, -154, 14, PAL.indigo, 'center', 900);
  ctx.restore();
}

// Old Gale: a hand-drawn wind face in a cloud swirl, blowing at the sail.
export function paintGale(ctx, x, y, r, boss = false) {
  ctx.save(); ctx.translate(x, y);
  ctx.fillStyle = boss ? 'rgba(90,90,130,0.92)' : 'rgba(150,175,200,0.92)';
  for (const [dx, dy, rad] of [[0, 0, r], [-r * 0.75, r * 0.25, r * 0.62], [r * 0.75, r * 0.2, r * 0.66], [-r * 0.3, -r * 0.55, r * 0.6], [r * 0.4, -r * 0.5, r * 0.58]]) {
    ctx.beginPath(); ctx.arc(dx, dy, rad, 0, 7); ctx.fill();
  }
  hatch(ctx, -r, r * 0.25, r * 2, r * 0.8, 'rgba(40,60,100,0.20)');
  // swirl curls
  ctx.strokeStyle = 'rgba(255,248,231,0.8)'; ctx.lineWidth = 3;
  for (const [dx, dy, rad] of [[-r * 0.55, -r * 0.45, r * 0.3], [r * 0.62, -r * 0.35, r * 0.24]]) {
    ctx.beginPath(); ctx.arc(dx, dy, rad, Math.PI * 0.2, Math.PI * 1.7); ctx.stroke();
  }
  // angry brows, eyes, blowing cheeks + mouth
  ctx.strokeStyle = '#26324a'; ctx.lineWidth = 5; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(-r * 0.52, -r * 0.34); ctx.lineTo(-r * 0.14, -r * 0.18); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(r * 0.52, -r * 0.34); ctx.lineTo(r * 0.14, -r * 0.18); ctx.stroke();
  ctx.fillStyle = '#26324a';
  ctx.beginPath(); ctx.arc(-r * 0.3, -r * 0.02, r * 0.085, 0, 7); ctx.fill();
  ctx.beginPath(); ctx.arc(r * 0.3, -r * 0.02, r * 0.085, 0, 7); ctx.fill();
  ctx.fillStyle = 'rgba(232,93,61,0.55)';
  ctx.beginPath(); ctx.arc(-r * 0.58, r * 0.3, r * 0.2, 0, 7); ctx.fill();
  ctx.beginPath(); ctx.arc(r * 0.58, r * 0.3, r * 0.2, 0, 7); ctx.fill();
  ctx.fillStyle = '#26324a';
  ctx.beginPath(); ctx.ellipse(0, r * 0.38, r * 0.16, r * 0.22, 0, 0, 7); ctx.fill();
  // wind streaks blowing left toward the sail
  ctx.strokeStyle = 'rgba(255,248,231,0.85)'; ctx.lineWidth = 4;
  for (let i = 0; i < 3; i++) {
    const yy = -r * 0.3 + i * r * 0.42;
    ctx.beginPath(); ctx.moveTo(-r * 1.15, yy);
    ctx.quadraticCurveTo(-r * 1.8, yy - 12, -r * 2.35, yy + 4); ctx.stroke();
  }
  text(ctx, boss ? 'MOTHER GALE' : 'OLD GALE', 0, r * 1.02, Math.max(15, r * 0.34), '#26324a', 'center', 900);
  ctx.restore();
}

// Foreground: rope + pulley silhouettes in two corners (warm brown, never black voids).
export function paintForeground(ctx, w, h) {
  ctx.save();
  ctx.strokeStyle = 'rgba(95,60,32,0.85)'; ctx.lineWidth = 7; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(-10, -10); ctx.quadraticCurveTo(70, 160, 36, 384); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(w + 10, -10); ctx.quadraticCurveTo(w - 80, 140, w - 46, 320); ctx.stroke();
  for (const [x, y] of [[34, 392], [w - 48, 328]]) {
    ctx.fillStyle = '#7a4f2a'; ctx.beginPath(); ctx.arc(x, y, 24, 0, 7); ctx.fill();
    ctx.fillStyle = '#a97c50'; ctx.beginPath(); ctx.arc(x, y, 15, 0, 7); ctx.fill();
    ctx.fillStyle = '#5f3c20'; ctx.beginPath(); ctx.arc(x, y, 6, 0, 7); ctx.fill();
  }
  ctx.restore();
}
