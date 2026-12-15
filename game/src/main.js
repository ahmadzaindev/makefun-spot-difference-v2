// SPOT IT — find 7 differences in the night market before the lanterns dim.
// Two near-identical pictures side by side; click a difference in EITHER
// panel to ring it on both. Wrong clicks burn 5 seconds, hints are limited,
// and each of the three scenes must be cleared before its lanterns dim.
import { LEVELS, PANEL_W, PANEL_H } from './scenes.js';

const W = 1280;
const H = 720;
const LEFT = { x: 24, y: 118 };
const RIGHT = { x: 652, y: 118 };
const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const statusEl = document.getElementById('status');

const params = new URLSearchParams(location.search);
const shot = params.get('shot'); // start | play | end — deterministic screenshots

const game = {
  mode: 'title', // title | play | clear | timeout | win
  level: 0,
  found: new Set(),
  score: 0,
  combo: 0,
  bestCombo: 0,
  hints: 3,
  hintId: null,
  hintUntil: 0,
  timeLeft: LEVELS[0].seconds,
  totalTime: 0,
  mistakes: 0,
  finds: 0,
  flash: null, // {x, y, panel, ok, until}
  particles: [],
  shakeUntil: 0,
  message: '',
  messageUntil: 0,
  hover: null,
  now: 0,
};

function level() { return LEVELS[game.level]; }
function remaining() { return level().diffs.length - game.found.size; }

function startLevel(index, keepScore) {
  game.level = index;
  game.found = new Set();
  game.hints = 3;
  game.hintId = null;
  game.combo = 0;
  game.timeLeft = LEVELS[index].seconds;
  game.flash = null;
  game.particles = [];
  if (!keepScore) {
    game.score = 0;
    game.mistakes = 0;
    game.finds = 0;
    game.totalTime = 0;
    game.bestCombo = 0;
  }
  game.mode = 'play';
  say(`Level ${index + 1}: ${LEVELS[index].name}. Find ${LEVELS[index].diffs.length} differences.`);
}
function say(text) { statusEl.textContent = text; }
function toast(text, seconds = 1.6) {
  game.message = text;
  game.messageUntil = game.now + seconds;
}

// --------------------------------------------------------------- sound
let audio = null;
function beep(freq, dur, type = 'sine', gain = 0.16, when = 0) {
  try {
    audio = audio || new (window.AudioContext || window.webkitAudioContext)();
    const t = audio.currentTime + when;
    const osc = audio.createOscillator();
    const amp = audio.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t);
    amp.gain.setValueAtTime(gain, t);
    amp.gain.exponentialRampToValueAtTime(0.001, t + dur);
    osc.connect(amp).connect(audio.destination);
    osc.start(t);
    osc.stop(t + dur + 0.02);
  } catch { /* sound is a garnish, never a gate */ }
}
const sfx = {
  find(combo) { beep(660 + combo * 60, 0.16); beep(990 + combo * 60, 0.22, 'sine', 0.14, 0.07); },
  wrong() { beep(150, 0.24, 'sawtooth', 0.1); },
  hint() { beep(1180, 0.14, 'triangle', 0.12); beep(1560, 0.18, 'triangle', 0.1, 0.09); },
  clear() { [523, 659, 784, 1046].forEach((f, i) => beep(f, 0.3, 'triangle', 0.15, i * 0.11)); },
  lose() { [392, 330, 262].forEach((f, i) => beep(f, 0.34, 'triangle', 0.14, i * 0.16)); },
};

// --------------------------------------------------------------- input
function toGame(event) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: (event.clientX - rect.left) * (W / rect.width),
    y: (event.clientY - rect.top) * (H / rect.height),
  };
}
const HINT_BTN = { x: 1036, y: 18, w: 220, h: 52 };
const BIG_BTN = { x: 440, y: 512, w: 400, h: 72 };
function inside(p, r) { return p.x >= r.x && p.x <= r.x + r.w && p.y >= r.y && p.y <= r.y + r.h; }

function panelAt(p) {
  for (const [name, origin] of [['left', LEFT], ['right', RIGHT]]) {
    const x = p.x - origin.x;
    const y = p.y - origin.y;
    if (x >= 0 && x <= PANEL_W && y >= 0 && y <= PANEL_H) return { name, x, y };
  }
  return null;
}

function useHint() {
  if (game.mode !== 'play') return;
  if (game.hints <= 0) { toast('No hints left — trust your eyes!'); return; }
  const open = level().diffs.filter((d) => !game.found.has(d.id));
  if (!open.length) return;
  const pick = open[Math.floor(Math.random() * open.length)];
  game.hints -= 1;
  game.score = Math.max(0, game.score - 50);
  game.hintId = pick.id;
  game.hintUntil = game.now + 1.6;
  sfx.hint();
  toast('Hint: watch the pulsing ring…  (−50)');
  say(`Hint used. ${game.hints} hints left.`);
}

function burst(panelX, panelY) {
  for (const origin of [LEFT, RIGHT]) {
    for (let i = 0; i < 16; i++) {
      const a = (i / 16) * Math.PI * 2;
      game.particles.push({
        x: origin.x + panelX, y: origin.y + panelY,
        vx: Math.cos(a) * (60 + Math.random() * 90),
        vy: Math.sin(a) * (60 + Math.random() * 90) - 40,
        born: game.now, life: 0.7,
        color: ['#ffd93c', '#3fb8af', '#f06ba8', '#ffffff'][i % 4],
      });
    }
  }
}

function clickPanel(hit) {
  const diff = level().diffs.find(
    (d) => !game.found.has(d.id) && Math.hypot(d.x - hit.x, d.y - hit.y) <= d.r + 12,
  );
  if (diff) {
    game.found.add(diff.id);
    game.finds += 1;
    game.combo += 1;
    game.bestCombo = Math.max(game.bestCombo, game.combo);
    const gained = 100 + (game.combo - 1) * 25;
    game.score += gained;
    if (game.hintId === diff.id) game.hintId = null;
    game.flash = { x: diff.x, y: diff.y, ok: true, until: game.now + 0.5 };
    burst(diff.x, diff.y);
    sfx.find(game.combo);
    toast(`Found it — ${diff.label}!  +${gained}`);
    say(`Found: ${diff.label}. ${remaining()} left.`);
    if (remaining() === 0) {
      const bonus = Math.ceil(game.timeLeft) * 10;
      game.score += bonus;
      game.mode = game.level === LEVELS.length - 1 ? 'win' : 'clear';
      sfx.clear();
      say(game.mode === 'win' ? `You win! Final score ${game.score}.` : `Level clear! Time bonus ${bonus}.`);
    }
  } else {
    game.mistakes += 1;
    game.combo = 0;
    game.timeLeft = Math.max(0, game.timeLeft - 5);
    game.score = Math.max(0, game.score - 25);
    game.flash = { x: hit.x, y: hit.y, panel: hit.name, ok: false, until: game.now + 0.55 };
    game.shakeUntil = game.now + 0.3;
    sfx.wrong();
    toast('Not a difference — 5 seconds dim!  (−25)');
    say(`Wrong click. ${Math.ceil(game.timeLeft)} seconds left.`);
  }
}

canvas.addEventListener('pointermove', (event) => { game.hover = toGame(event); });
canvas.addEventListener('pointerdown', (event) => {
  const p = toGame(event);
  if (game.mode === 'title') { startLevel(0, false); return; }
  if (game.mode === 'clear') { startLevel(game.level + 1, true); return; }
  if (game.mode === 'timeout') { startLevel(game.level, true); return; }
  if (game.mode === 'win') { startLevel(0, false); return; }
  if (inside(p, HINT_BTN)) { useHint(); return; }
  const hit = panelAt(p);
  if (hit) clickPanel(hit);
});
window.addEventListener('keydown', (event) => {
  const key = event.key.toLowerCase();
  if (key === 'h') useHint();
  else if (key === 'r' && game.mode === 'play') startLevel(game.level, true);
  else if (key === 'enter' || key === ' ') {
    if (game.mode === 'title' || game.mode === 'win') startLevel(0, false);
    else if (game.mode === 'clear') startLevel(game.level + 1, true);
    else if (game.mode === 'timeout') startLevel(game.level, true);
  }
});

// --------------------------------------------------------------- drawing
function rr(x, y, w, h, r) { ctx.beginPath(); ctx.roundRect(x, y, w, h, r); }
function text(str, x, y, size, fill, align = 'center', weight = 800) {
  ctx.fillStyle = fill;
  ctx.font = `${weight} ${size}px "Trebuchet MS", "Segoe UI", system-ui, sans-serif`;
  ctx.textAlign = align;
  ctx.textBaseline = 'middle';
  ctx.fillText(str, x, y);
}
function ring(x, y, r, color, width, dash) {
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  ctx.setLineDash(dash || []);
  ctx.stroke();
  ctx.setLineDash([]);
}

function drawPanel(origin, label, changedIds, accent) {
  // Frame + label tab.
  rr(origin.x - 6, origin.y - 6, PANEL_W + 12, PANEL_H + 12, 18);
  ctx.fillStyle = '#241b4a';
  ctx.fill();
  ctx.strokeStyle = accent;
  ctx.lineWidth = 4;
  ctx.stroke();
  ctx.save();
  rr(origin.x, origin.y, PANEL_W, PANEL_H, 12);
  ctx.clip();
  ctx.translate(origin.x, origin.y);
  level().draw(ctx, changedIds);
  ctx.restore();
  // Label tab over the top edge.
  const labelW = label.length * 13 + 36;
  rr(origin.x + PANEL_W / 2 - labelW / 2, origin.y - 21, labelW, 38, 19);
  ctx.fillStyle = accent;
  ctx.fill();
  text(label, origin.x + PANEL_W / 2, origin.y - 1, 21, '#1c1440');
  // Rings on every found difference, on BOTH panels.
  for (const d of level().diffs) {
    if (!game.found.has(d.id)) continue;
    const x = origin.x + d.x;
    const y = origin.y + d.y;
    ring(x, y, d.r, 'rgba(20,16,43,0.85)', 11);
    ring(x, y, d.r, '#2ee66b', 6);
    // Check badge at the ring's shoulder.
    ctx.beginPath();
    ctx.arc(x + d.r * 0.72, y - d.r * 0.72, 14, 0, Math.PI * 2);
    ctx.fillStyle = '#2ee66b';
    ctx.fill();
    ctx.strokeStyle = '#14532d';
    ctx.lineWidth = 3;
    ctx.stroke();
    text('✓', x + d.r * 0.72, y - d.r * 0.72 + 1, 19, '#0b2e1a');
  }
  // Pulsing hint ring.
  if (game.hintId && game.now < game.hintUntil) {
    const d = level().diffs.find((v) => v.id === game.hintId);
    if (d) {
      const pulse = d.r + 10 + Math.sin(game.now * 10) * 7;
      ring(origin.x + d.x, origin.y + d.y, pulse, '#ffd93c', 6, [14, 10]);
    }
  }
  // Wrong-click X (only on the panel that was clicked).
  const f = game.flash;
  if (f && !f.ok && game.now < f.until && ((f.panel === 'left') === (origin === LEFT))) {
    const x = origin.x + f.x;
    const y = origin.y + f.y;
    ctx.strokeStyle = '#ff4757';
    ctx.lineWidth = 9;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(x - 20, y - 20); ctx.lineTo(x + 20, y + 20);
    ctx.moveTo(x + 20, y - 20); ctx.lineTo(x - 20, y + 20);
    ctx.stroke();
  }
  // Hover magnifier ring.
  if (game.mode === 'play' && game.hover) {
    const hit = panelAt(game.hover);
    if (hit && ((hit.name === 'left') === (origin === LEFT))) {
      ring(origin.x + hit.x, origin.y + hit.y, 26, 'rgba(255,255,255,0.9)', 3, [6, 6]);
    }
  }
}

function drawHud() {
  // Title + level name, left.
  text('SPOT IT!', 28, 34, 40, '#ffd93c', 'left', 900);
  text(`LEVEL ${game.level + 1}/3 · ${level().name.split('·')[0].trim()}`, 30, 76, 20, '#cfc6ff', 'left');
  // The counter the whole game is about: found, and how many remain.
  rr(404, 14, 472, 76, 20);
  ctx.fillStyle = '#241b4a';
  ctx.fill();
  ctx.strokeStyle = '#ffd93c';
  ctx.lineWidth = 3;
  ctx.stroke();
  text(`${game.found.size} / ${level().diffs.length} FOUND`, 640, 38, 34, '#ffffff', 'center', 900);
  text(remaining() === 0 ? 'ALL FOUND!' : `${remaining()} MORE TO FIND`, 640, 72, 20, '#2ee66b');
  // Score sits under the hint button, clear of the timer bar and label tabs.
  text(`SCORE ${game.score}`, 1256, 86, 21, '#ffffff', 'right', 900);
  // Hint button.
  rr(HINT_BTN.x, HINT_BTN.y, HINT_BTN.w, HINT_BTN.h, 16);
  ctx.fillStyle = game.hints > 0 ? '#f2b134' : '#5b5470';
  ctx.fill();
  text(`💡 HINT × ${game.hints}`, HINT_BTN.x + HINT_BTN.w / 2, HINT_BTN.y + HINT_BTN.h / 2 + 1, 25, '#2b1c05', 'center', 900);
  // Timer bar with lantern urgency: green → amber → red, pulsing when low.
  const frac = Math.max(0, game.timeLeft / level().seconds);
  rr(28, 96, W - 56, 12, 6);
  ctx.fillStyle = 'rgba(255,255,255,0.16)';
  ctx.fill();
  const urgent = game.timeLeft <= 15 && game.mode === 'play';
  const barColor = frac > 0.45 ? '#2ee66b' : frac > 0.2 ? '#f2b134' : '#ff4757';
  rr(28, 96, (W - 56) * frac, 12, 6);
  ctx.fillStyle = urgent && Math.sin(game.now * 9) > 0 ? '#ff8b96' : barColor;
  ctx.fill();
  text(`⏱ ${Math.ceil(game.timeLeft)}s`, 892, 52, 30, urgent ? '#ff8b96' : '#ffffff', 'left', 900);
  // Footer help line.
  text('Click a difference in EITHER picture · wrong click −5s · H = hint · R = restart level',
    W / 2, 686, 20, '#a99fe0');
  // Level pips.
  for (let i = 0; i < LEVELS.length; i++) {
    ctx.beginPath();
    ctx.arc(596 + i * 44, 658, 11, 0, Math.PI * 2);
    ctx.fillStyle = i < game.level || game.mode === 'win' ? '#2ee66b' : i === game.level ? '#ffd93c' : '#4a4270';
    ctx.fill();
    text(String(i + 1), 596 + i * 44, 659, 15, '#1c1440');
  }
  // Toast message over the panels' seam.
  if (game.message && game.now < game.messageUntil) {
    const w = Math.min(880, game.message.length * 13.5 + 56);
    rr(W / 2 - w / 2, 596, w, 48, 24);
    ctx.fillStyle = 'rgba(20,16,43,0.92)';
    ctx.fill();
    ctx.strokeStyle = '#ffd93c';
    ctx.lineWidth = 2.5;
    ctx.stroke();
    text(game.message, W / 2, 621, 23, '#ffffff');
  }
}

function overlay(title, lines, button, accent = '#ffd93c') {
  ctx.fillStyle = 'rgba(14,10,34,0.72)';
  ctx.fillRect(0, 0, W, H);
  rr(290, 168, 700, 428, 30);
  ctx.fillStyle = '#241b4a';
  ctx.fill();
  ctx.strokeStyle = accent;
  ctx.lineWidth = 5;
  ctx.stroke();
  text(title, W / 2, 248, 58, accent, 'center', 900);
  lines.forEach((lineText, i) => text(lineText, W / 2, 322 + i * 42, 26, '#efeaff'));
  rr(BIG_BTN.x, BIG_BTN.y, BIG_BTN.w, BIG_BTN.h, 20);
  ctx.fillStyle = accent;
  ctx.fill();
  text(button, W / 2, BIG_BTN.y + BIG_BTN.h / 2 + 2, 30, '#1c1440', 'center', 900);
}

function draw() {
  const bg = ctx.createLinearGradient(0, 0, 0, H);
  bg.addColorStop(0, '#1c1440');
  bg.addColorStop(1, '#2b1c5e');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, W, H);
  ctx.save();
  if (game.now < game.shakeUntil) {
    const k = (game.shakeUntil - game.now) * 26;
    ctx.translate(Math.sin(game.now * 90) * k, Math.cos(game.now * 80) * k * 0.6);
  }
  const allIds = new Set(level().diffs.map((d) => d.id));
  drawPanel(LEFT, '★ ORIGINAL', new Set(), '#3fb8af');
  drawPanel(RIGHT, 'SPOT THE CHANGES →', allIds, '#f2b134');
  ctx.restore();
  // Particles above everything.
  for (const p of game.particles) {
    const age = game.now - p.born;
    if (age > p.life) continue;
    ctx.globalAlpha = 1 - age / p.life;
    ctx.beginPath();
    ctx.arc(p.x + p.vx * age, p.y + p.vy * age + 160 * age * age, 5, 0, Math.PI * 2);
    ctx.fillStyle = p.color;
    ctx.fill();
  }
  ctx.globalAlpha = 1;
  drawHud();
  if (game.mode === 'title') {
    overlay('SPOT IT!', [
      'Two pictures. Seven sneaky changes.',
      'Find them all before the lanterns dim!',
      '3 scenes · wrong click −5s · 3 hints each',
    ], '▶  START THE HUNT');
  } else if (game.mode === 'clear') {
    overlay('LEVEL CLEAR! 🎉', [
      `All 7 differences found in ${level().name.split('·')[0].trim()}.`,
      `Score so far: ${game.score}`,
      `Next: ${LEVELS[game.level + 1].name}`,
    ], 'NEXT LEVEL →', '#2ee66b');
  } else if (game.mode === 'timeout') {
    overlay('THE LANTERNS DIMMED…', [
      `${remaining()} difference${remaining() === 1 ? '' : 's'} stayed hidden.`,
      `Score kept: ${game.score}`,
      'Same scene, fresh lanterns — go again!',
    ], '↻  TRY AGAIN', '#ff8b96');
  } else if (game.mode === 'win') {
    overlay('🏆 YOU SPOTTED THEM ALL!', [
      `Final score: ${game.score} · best combo ×${game.bestCombo}`,
      `${game.finds} differences found · ${game.mistakes} wrong clicks`,
      'Night market, harbour and garden — cleared!',
    ], '▶  PLAY AGAIN', '#2ee66b');
  }
}

// --------------------------------------------------------------- loop
let last = performance.now();
function frame(stamp) {
  const dt = Math.min(0.05, (stamp - last) / 1000);
  last = stamp;
  if (!shot) {
    game.now += dt;
    if (game.mode === 'play') {
      game.timeLeft -= dt;
      game.totalTime += dt;
      if (game.timeLeft <= 0) {
        game.timeLeft = 0;
        game.mode = 'timeout';
        sfx.lose();
        say('Time up. The lanterns dimmed.');
      }
    }
    game.particles = game.particles.filter((p) => game.now - p.born < p.life);
  }
  draw();
  requestAnimationFrame(frame);
}

// ------------------------------------------------- screenshot staging
// ?shot=start|play|end&seed=1 renders a frozen, honest mid-game state for
// the entry screenshots: rings on found differences, several still hidden,
// and the remaining counter on show.
function stageShot() {
  game.now = 12;
  if (shot === 'start') {
    startLevel(0, false);
    game.found = new Set(['moon', 'sign', 'cat']);
    game.score = 375;
    game.combo = 3;
    game.timeLeft = 63;
    game.message = 'Found it — the market cat vanished!  +150';
    game.messageUntil = 99;
  } else if (shot === 'play') {
    startLevel(1, false);
    game.found = new Set(['lighthouse', 'sail']);
    game.score = 610;
    game.hints = 2;
    game.hintId = 'gull';
    game.hintUntil = 99;
    game.timeLeft = 47;
    game.message = 'Hint: watch the pulsing ring…  (−50)';
    game.messageUntil = 99;
  } else if (shot === 'end') {
    startLevel(2, false);
    game.found = new Set(level().diffs.map((d) => d.id));
    game.score = 2480;
    game.finds = 21;
    game.mistakes = 2;
    game.bestCombo = 7;
    game.timeLeft = 31;
    game.mode = 'win';
  }
  game.hover = null;
}
if (shot) stageShot();
requestAnimationFrame(frame);

// Test/debug handle: lets headless checks read state and aim real clicks.
window.__spotIt = {
  game,
  diffs: () => level().diffs.map((d) => ({ ...d, found: game.found.has(d.id) })),
  panels: { left: LEFT, right: RIGHT },
  start: (i) => startLevel(i, false),
  hint: useHint,
};
