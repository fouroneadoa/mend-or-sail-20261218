// MEND OR SAIL boot: canvas, animation loop, WebAudio stitch/gust sounds, shot mode.
// ?shot=0..3 renders one deterministic screenshot scene (fixed seed, fixed time).
import { newRun } from './engine.js';
import { handleClick, handleKey } from './input.js';
import { H, W, render } from './render.js';
import { SCENES } from './scenes.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
canvas.width = W; canvas.height = H;

const params = new URLSearchParams(location.search);
const shot = params.get('shot');
let state = shot !== null && SCENES[Number(shot)] ? SCENES[Number(shot)]() : newRun(20261218);
let muted = false;
let audio = null;

function beep(freq, dur = 0.12, type = 'sine', gain = 0.05) {
  if (muted) return;
  try {
    audio = audio || new (window.AudioContext || window.webkitAudioContext)();
    const o = audio.createOscillator(), g = audio.createGain();
    o.type = type; o.frequency.value = freq;
    g.gain.setValueAtTime(gain, audio.currentTime);
    g.gain.exponentialRampToValueAtTime(0.0001, audio.currentTime + dur);
    o.connect(g).connect(audio.destination);
    o.start(); o.stop(audio.currentTime + dur);
  } catch { /* sound is optional */ }
}
const SOUNDS = {
  play: () => { beep(660, 0.1, 'triangle'); beep(880, 0.14, 'triangle'); },
  reef: () => beep(330, 0.2, 'sine'),
  end: () => beep(440, 0.16, 'sawtooth', 0.025),
  draft: () => { beep(523, 0.1); beep(784, 0.16); },
  start: () => { beep(523, 0.1); beep(659, 0.1); beep(784, 0.2); },
  deny: () => beep(180, 0.12, 'square', 0.03),
  select: () => beep(740, 0.06, 'triangle', 0.03),
};
function react(result) {
  if (result === 'mute') { muted = !muted; return; }
  SOUNDS[result]?.();
  document.getElementById('status').textContent =
    `${state.screen} harbor ${state.harbor}/18 integrity ${state.integrity} knots ${state.knots} tear ${state.tear.size}`;
}

function toGameCoords(ev) {
  const r = canvas.getBoundingClientRect();
  return [(ev.clientX - r.left) * (W / r.width), (ev.clientY - r.top) * (H / r.height)];
}
canvas.addEventListener('pointerdown', (ev) => {
  const [x, y] = toGameCoords(ev);
  react(handleClick(state, x, y));
});
window.addEventListener('keydown', (ev) => {
  if (ev.key === ' ') ev.preventDefault();
  react(handleKey(state, ev.key));
});

if (shot !== null) {
  render(ctx, state, 0); // one still frame: screenshots are byte-stable renders
} else {
  const loop = (t) => { render(ctx, state, t); requestAnimationFrame(loop); };
  requestAnimationFrame(loop);
}
