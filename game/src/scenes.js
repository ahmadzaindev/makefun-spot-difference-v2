// Procedural scenes for SPOT IT. Every picture is drawn with canvas shapes —
// no image files. Each level is painted twice: once as the ORIGINAL and once
// with its seven changes applied, so the two panels can never drift apart in
// any way except the intended differences listed in LEVELS.

export const PANEL_W = 604;
export const PANEL_H = 524;

// Small drawing helpers shared by the three scenes.
function rr(c, x, y, w, h, r) {
  c.beginPath();
  c.roundRect(x, y, w, h, r);
}
function circ(c, x, y, r, fill) {
  c.beginPath();
  c.arc(x, y, r, 0, Math.PI * 2);
  c.fillStyle = fill;
  c.fill();
}
function ell(c, x, y, rx, ry, fill) {
  c.beginPath();
  c.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  c.fillStyle = fill;
  c.fill();
}
function tri(c, x1, y1, x2, y2, x3, y3, fill) {
  c.beginPath();
  c.moveTo(x1, y1);
  c.lineTo(x2, y2);
  c.lineTo(x3, y3);
  c.closePath();
  c.fillStyle = fill;
  c.fill();
}
function box(c, x, y, w, h, fill) {
  c.fillStyle = fill;
  c.fillRect(x, y, w, h);
}
function line(c, x1, y1, x2, y2, stroke, width) {
  c.beginPath();
  c.moveTo(x1, y1);
  c.lineTo(x2, y2);
  c.strokeStyle = stroke;
  c.lineWidth = width;
  c.lineCap = 'round';
  c.stroke();
}
function text(c, str, x, y, size, fill, align = 'center', weight = 800) {
  c.fillStyle = fill;
  c.font = `${weight} ${size}px "Trebuchet MS", "Segoe UI", system-ui, sans-serif`;
  c.textAlign = align;
  c.textBaseline = 'middle';
  c.fillText(str, x, y);
}
function skyGradient(c, top, mid, bottom) {
  const g = c.createLinearGradient(0, 0, 0, PANEL_H);
  g.addColorStop(0, top);
  g.addColorStop(0.55, mid);
  g.addColorStop(1, bottom);
  c.fillStyle = g;
  c.fillRect(0, 0, PANEL_W, PANEL_H);
}
// Deterministic scatter (stars, fireflies, cobbles) — same in both panels.
function scatter(c, count, seed, yMax, r, fill) {
  let s = seed;
  const next = () => {
    s = (s * 1103515245 + 12345) % 2147483648;
    return s / 2147483648;
  };
  for (let i = 0; i < count; i++) {
    const x = 8 + next() * (PANEL_W - 16);
    const y = 8 + next() * yMax;
    circ(c, x, y, r * (0.6 + next() * 0.9), fill);
  }
}
function lantern(c, x, y, r, body, glow) {
  if (glow) {
    const g = c.createRadialGradient(x, y, 2, x, y, r * 2.6);
    g.addColorStop(0, 'rgba(255,214,120,0.55)');
    g.addColorStop(1, 'rgba(255,214,120,0)');
    c.fillStyle = g;
    c.beginPath();
    c.arc(x, y, r * 2.6, 0, Math.PI * 2);
    c.fill();
  }
  ell(c, x, y, r * 0.82, r, body);
  c.strokeStyle = 'rgba(0,0,0,0.28)';
  c.lineWidth = 2;
  for (const k of [-0.45, 0, 0.45]) {
    c.beginPath();
    c.ellipse(x, y, Math.max(2, r * 0.82 * Math.abs(k) + 2), r, 0, 0, Math.PI * 2);
    c.stroke();
  }
  box(c, x - r * 0.4, y - r - 5, r * 0.8, 6, '#8a5a2b');
  box(c, x - r * 0.4, y + r - 1, r * 0.8, 6, '#8a5a2b');
  line(c, x, y + r + 5, x, y + r + 18, '#e8b64c', 3);
  circ(c, x, y + r + 21, 3.5, '#e8b64c');
}
function person(c, x, y, shirt, skin, hat) {
  // Vendor/customer: head, shoulders, simple friendly face.
  rr(c, x - 26, y + 16, 52, 58, 16);
  c.fillStyle = shirt;
  c.fill();
  circ(c, x, y, 21, skin);
  c.beginPath();
  c.arc(x, y - 6, 21, Math.PI, Math.PI * 2);
  c.fillStyle = hat;
  c.fill();
  box(c, x - 26, y - 9, 52, 6, hat);
  circ(c, x - 7, y + 2, 2.6, '#2b2033');
  circ(c, x + 7, y + 2, 2.6, '#2b2033');
  c.beginPath();
  c.arc(x, y + 7, 7, 0.15 * Math.PI, 0.85 * Math.PI);
  c.strokeStyle = '#2b2033';
  c.lineWidth = 2.4;
  c.stroke();
  ell(c, x - 13, y + 8, 4.5, 3, 'rgba(244,130,130,0.7)');
  ell(c, x + 13, y + 8, 4.5, 3, 'rgba(244,130,130,0.7)');
}

// ---------------------------------------------------------------- Level 1
// Pasar Malam — an Indonesian night market under strings of lanterns.
function drawNightMarket(c, changed) {
  const ch = (id) => changed.has(id);
  skyGradient(c, '#171c3d', '#35265e', '#6b3560');
  scatter(c, 70, 1234567, 210, 1.8, 'rgba(255,244,214,0.85)');

  // Moon: crescent in the original, full with craters in the changed panel.
  circ(c, 522, 70, 36, '#ffe9a8');
  if (ch('moon')) {
    circ(c, 510, 58, 7, '#e8cf8a');
    circ(c, 534, 82, 9, '#e8cf8a');
    circ(c, 540, 52, 5, '#e8cf8a');
  } else {
    circ(c, 540, 56, 32, '#23204e');
  }
  // Rooftop silhouettes behind the stalls.
  c.fillStyle = '#241a45';
  c.beginPath();
  c.moveTo(0, 268);
  c.lineTo(70, 208); c.lineTo(150, 252); c.lineTo(238, 196);
  c.lineTo(330, 250); c.lineTo(420, 204); c.lineTo(505, 254);
  c.lineTo(604, 214); c.lineTo(604, 300); c.lineTo(0, 300);
  c.closePath();
  c.fill();

  // Two swags of lanterns. The middle lantern of the front swag changes colour.
  const palette = ['#e84a4a', '#f59a3c', '#f06ba8', '#3fb8af', '#e84a4a', '#f59a3c', '#f06ba8'];
  for (const [rowY, sag, r, off] of [[64, 34, 15, 38], [118, 42, 21, 0]]) {
    c.beginPath();
    c.moveTo(-10, rowY);
    c.quadraticCurveTo(PANEL_W / 2, rowY + sag * 2, PANEL_W + 10, rowY);
    c.strokeStyle = 'rgba(20,14,40,0.8)';
    c.lineWidth = 3;
    c.stroke();
    for (let i = 0; i < 7; i++) {
      const x = 62 + off + i * 80;
      if (x > PANEL_W - 20) continue;
      const t = x / PANEL_W;
      const y = rowY + sag * 2 * 2 * t * (1 - t) + r + 8;
      let body = palette[(i + (off ? 2 : 0)) % palette.length];
      if (!off && i === 3) body = ch('lantern') ? '#22c3d6' : '#e84a4a';
      line(c, x, y - r - 12, x, y - r - 4, '#14102b', 3);
      lantern(c, x, y, r, body, true);
    }
  }

  // Three food stalls.
  const stalls = [
    { cx: 108, awning: '#2e9e7b', shirt: '#f2b134', hat: '#7a4a21', vendorDx: 56 },
    { cx: 302, awning: ch('awning') ? '#8b4fd8' : '#d8404f', shirt: '#3f7fbf', hat: '#d8404f', vendorDx: -58 },
    { cx: 496, awning: '#e07b2a', shirt: '#c94f7c', hat: '#2e6e5e', vendorDx: -58 },
  ];
  for (const s of stalls) {
    // Posts and counter.
    box(c, s.cx - 82, 292, 10, 196, '#5d3d22');
    box(c, s.cx + 72, 292, 10, 196, '#5d3d22');
    // Vendor peeks beside the goods, never hidden behind sign or grill.
    person(c, s.cx + s.vendorDx, 338, s.shirt, '#f2c094', s.hat);
    rr(c, s.cx - 88, 392, 176, 96, 8);
    c.fillStyle = '#7a4f2a';
    c.fill();
    box(c, s.cx - 88, 392, 176, 14, '#96683a');
    for (let i = 0; i < 4; i++) box(c, s.cx - 88, 416 + i * 20, 176, 3, 'rgba(0,0,0,0.22)');
    // Striped awning with a scalloped edge.
    c.beginPath();
    c.moveTo(s.cx - 98, 300);
    c.lineTo(s.cx - 74, 244);
    c.lineTo(s.cx + 74, 244);
    c.lineTo(s.cx + 98, 300);
    c.closePath();
    c.fillStyle = '#fdf3e0';
    c.fill();
    c.save();
    c.clip();
    for (let i = 0; i < 8; i += 2) box(c, s.cx - 98 + i * 25, 238, 25, 70, s.awning);
    c.restore();
    for (let i = 0; i < 8; i++) circ(c, s.cx - 86 + i * 25, 302, 12.5, i % 2 ? '#fdf3e0' : s.awning);
    line(c, s.cx - 74, 244, s.cx + 74, 244, 'rgba(0,0,0,0.25)', 4);
  }

  // Left stall: hanging sign — the word itself is a difference.
  rr(c, 108 - 56, 318, 112, 46, 9);
  c.fillStyle = '#fdf3e0';
  c.fill();
  c.strokeStyle = '#b03a48';
  c.lineWidth = 4;
  c.stroke();
  text(c, ch('sign') ? 'SOTO' : 'SATE', 108, 342, 30, '#b03a48');
  // Jars of sambal on the left counter.
  for (let i = 0; i < 4; i++) {
    const x = 52 + i * 34;
    rr(c, x - 11, 362, 22, 30, 5);
    c.fillStyle = ['#d8404f', '#f59a3c', '#7fb069', '#d8404f'][i];
    c.fill();
    box(c, x - 11, 356, 22, 8, '#5d3d22');
  }
  // Middle stall: skewers on a grill with curling smoke.
  rr(c, 302 - 62, 366, 124, 26, 6);
  c.fillStyle = '#3a3f4a';
  c.fill();
  for (let i = 0; i < 6; i++) {
    const x = 258 + i * 18;
    line(c, x, 392, x + 8, 338, '#c9a06a', 3);
    for (let j = 0; j < 3; j++) circ(c, x + 4 + j * 2, 352 + j * 11, 6, j % 2 ? '#a85b2a' : '#c97b3f');
  }
  c.strokeStyle = 'rgba(240,240,255,0.55)';
  c.lineWidth = 4;
  for (const dx of [-34, 0, 34]) {
    c.beginPath();
    c.moveTo(302 + dx, 336);
    c.bezierCurveTo(302 + dx - 12, 318, 302 + dx + 12, 306, 302 + dx, 288);
    c.stroke();
  }
  // Right stall: a pyramid of fruit — oranges become green apples.
  const fruit = ch('fruit') ? '#8fd14f' : '#f59a3c';
  const rows = [5, 4, 3];
  rows.forEach((n, row) => {
    for (let i = 0; i < n; i++) {
      const x = 496 + (i - (n - 1) / 2) * 27;
      const y = 378 - row * 22;
      circ(c, x, y, 14, fruit);
      ell(c, x + 5, y - 13, 6, 3.4, '#3e8e4f');
    }
  });
  // Hanging bulb over each counter.
  for (const s of stalls) {
    line(c, s.cx, 302, s.cx, 322, '#14102b', 3);
    circ(c, s.cx, 330, 8, '#ffe9a8');
  }

  // Ground: warm cobbles.
  box(c, 0, 488, PANEL_W, PANEL_H - 488, '#3d2b4f');
  scatter(c, 26, 987654, 26, 5, 'rgba(255,214,150,0.16)');
  c.save();
  c.translate(0, 490);
  scatter(c, 30, 555111, 28, 6, 'rgba(255,214,150,0.14)');
  c.restore();

  // The market cat on its mat — gone in the changed panel.
  ell(c, 74, 502, 46, 10, '#8b4f6e');
  if (!ch('cat')) {
    ell(c, 74, 482, 30, 17, '#f2f2f2');
    circ(c, 102, 468, 15, '#f2f2f2');
    tri(c, 92, 458, 96, 442, 104, 456, '#f2f2f2');
    tri(c, 104, 456, 112, 442, 116, 458, '#f2f2f2');
    tri(c, 95, 455, 97, 447, 101, 454, '#f4a7b9');
    tri(c, 107, 454, 111, 447, 113, 455, '#f4a7b9');
    circ(c, 98, 468, 2.4, '#2b2033');
    circ(c, 109, 468, 2.4, '#2b2033');
    ell(c, 104, 474, 3.4, 2.4, '#f4a7b9');
    c.beginPath();
    c.moveTo(46, 488);
    c.quadraticCurveTo(22, 486, 26, 462);
    c.strokeStyle = '#f2f2f2';
    c.lineWidth = 8;
    c.stroke();
    ell(c, 66, 478, 9, 6, '#e8a04c');
  }
  // Crates bottom-right: a third crate appears in the changed panel.
  const crate = (x, y) => {
    rr(c, x - 26, y - 22, 52, 44, 4);
    c.fillStyle = '#96683a';
    c.fill();
    c.strokeStyle = '#5d3d22';
    c.lineWidth = 3;
    c.stroke();
    line(c, x - 26, y - 22, x + 26, y + 22, '#5d3d22', 3);
    line(c, x + 26, y - 22, x - 26, y + 22, '#5d3d22', 3);
  };
  crate(528, 492);
  crate(578, 492);
  if (ch('crates')) crate(553, 448);
  // A kid with a balloon, centre foreground, same in both.
  person(c, 302, 452, '#3fb8af', '#c98a5e', '#f2b134');
  line(c, 330, 470, 356, 408, 'rgba(255,255,255,0.8)', 2);
  ell(c, 360, 382, 20, 25, '#f06ba8');
  tri(c, 355, 406, 365, 406, 360, 414, '#f06ba8');
  ell(c, 352, 372, 6, 10, 'rgba(255,255,255,0.55)');
}

// ---------------------------------------------------------------- Level 2
// Pelabuhan Pagi — a harbour at dawn with boats and a lighthouse.
function gull(c, x, y, s) {
  c.beginPath();
  c.moveTo(x - 18 * s, y);
  c.quadraticCurveTo(x - 6 * s, y - 11 * s, x, y);
  c.quadraticCurveTo(x + 6 * s, y - 11 * s, x + 18 * s, y);
  c.strokeStyle = '#26324e';
  c.lineWidth = 4.2 * s;
  c.stroke();
}
function boat(c, x, y, hull, sail, name) {
  // Hull, mast, sail, wake.
  c.beginPath();
  c.moveTo(x - 72, y);
  c.lineTo(x + 72, y);
  c.lineTo(x + 50, y + 34);
  c.lineTo(x - 50, y + 34);
  c.closePath();
  c.fillStyle = hull;
  c.fill();
  box(c, x - 72, y - 8, 144, 10, '#5d3d22');
  if (name) text(c, name, x, y + 17, 17, '#fdf3e0');
  line(c, x, y - 6, x, y - 118, '#5d3d22', 6);
  tri(c, x + 6, y - 114, x + 6, y - 16, x + 62, y - 16, sail);
  tri(c, x - 6, y - 104, x - 6, y - 16, x - 48, y - 16, '#fdf3e0');
  c.strokeStyle = 'rgba(255,255,255,0.65)';
  c.lineWidth = 3;
  for (const dy of [44, 56]) {
    c.beginPath();
    c.moveTo(x - 66, y + dy);
    c.quadraticCurveTo(x, y + dy + 8, x + 66, y + dy);
    c.stroke();
  }
}
function drawHarbour(c, changed) {
  const ch = (id) => changed.has(id);
  skyGradient(c, '#7ec8e3', '#f7c98b', '#f9e3b8');
  // Sun: clear in the original, hidden behind a cloud in the changed panel.
  circ(c, 96, 86, 40, '#ffd93c');
  circ(c, 96, 86, 52, 'rgba(255,217,60,0.25)');
  if (ch('suncloud')) {
    ell(c, 96, 92, 58, 26, '#ffffff');
    ell(c, 66, 78, 36, 22, '#ffffff');
    ell(c, 128, 80, 38, 23, '#ffffff');
  }
  ell(c, 300, 66, 52, 18, 'rgba(255,255,255,0.9)');
  ell(c, 338, 56, 34, 16, 'rgba(255,255,255,0.9)');
  ell(c, 470, 110, 44, 15, 'rgba(255,255,255,0.85)');
  // Gulls — one is missing in the changed panel.
  gull(c, 210, 110, 1);
  if (!ch('gull')) gull(c, 262, 142, 1.7);
  gull(c, 392, 92, 0.9);
  gull(c, 448, 150, 1.1);

  // Lighthouse on its rock: red stripes become teal.
  ell(c, 532, 352, 74, 26, '#6b7280');
  ell(c, 532, 340, 52, 20, '#8a93a3');
  const stripe = ch('lighthouse') ? '#1597a5' : '#d8404f';
  c.beginPath();
  c.moveTo(506, 340);
  c.lineTo(514, 176);
  c.lineTo(550, 176);
  c.lineTo(558, 340);
  c.closePath();
  c.fillStyle = '#fdf6ec';
  c.fill();
  c.save();
  c.clip();
  for (const y of [196, 240, 284]) box(c, 500, y, 64, 24, stripe);
  c.restore();
  rr(c, 524, 300, 17, 40, 7);
  c.fillStyle = '#33415e';
  c.fill();
  circ(c, 532, 252, 8, '#ffd93c');
  box(c, 504, 162, 56, 14, '#33415e');
  rr(c, 516, 128, 32, 36, 4);
  c.fillStyle = '#ffe9a8';
  c.fill();
  c.strokeStyle = '#33415e';
  c.lineWidth = 4;
  c.stroke();
  tri(c, 508, 130, 556, 130, 532, 102, '#d8404f');
  circ(c, 532, 100, 6, '#33415e');

  // Sea.
  const sea = c.createLinearGradient(0, 330, 0, PANEL_H);
  sea.addColorStop(0, '#2a9db8');
  sea.addColorStop(1, '#16697e');
  c.fillStyle = sea;
  c.fillRect(0, 330, PANEL_W, PANEL_H - 330);
  c.strokeStyle = 'rgba(255,255,255,0.5)';
  c.lineWidth = 3;
  let s = 24680;
  const next = () => { s = (s * 1103515245 + 12345) % 2147483648; return s / 2147483648; };
  for (let i = 0; i < 34; i++) {
    const x = 14 + next() * (PANEL_W - 60);
    const y = 346 + next() * 150;
    c.beginPath();
    c.moveTo(x, y);
    c.quadraticCurveTo(x + 14, y - 6, x + 28, y);
    c.stroke();
  }
  // Sun glitter path.
  for (let i = 0; i < 9; i++) ell(c, 96 + (next() - 0.5) * 40, 352 + i * 18, 16 - i, 3.4, 'rgba(255,217,60,0.55)');

  // Boats. Left sail changes colour; middle flag changes shape and colour;
  // right boat's painted name changes.
  boat(c, 148, 408, '#b03a48', ch('sail') ? '#f07b2a' : '#fdf6ec', null);
  person(c, 118, 372, '#2e9e7b', '#f2c094', '#f2b134');
  boat(c, 330, 452, '#2e6e8e', '#fdf6ec', null);
  if (ch('flag')) {
    box(c, 330, 318, 34, 22, '#3f7fbf');
  } else {
    tri(c, 330, 318, 330, 342, 366, 330, '#d8404f');
  }
  boat(c, 452, 420, '#7a4f2a', '#f7c98b', ch('boatname') ? 'OMBAK' : 'LAUT');

  // Dock along the bottom with barrels — one barrel vanishes.
  box(c, 0, 492, PANEL_W, 32, '#7a4f2a');
  for (let x = 0; x < PANEL_W; x += 54) box(c, x, 492, 4, 32, 'rgba(0,0,0,0.28)');
  box(c, 0, 492, PANEL_W, 6, '#96683a');
  const barrel = (x) => {
    rr(c, x - 19, 446, 38, 48, 10);
    c.fillStyle = '#a86a35';
    c.fill();
    box(c, x - 19, 456, 38, 6, '#5d3d22');
    box(c, x - 19, 478, 38, 6, '#5d3d22');
    ell(c, x, 447, 19, 6, '#c98a4e');
  };
  barrel(44);
  barrel(92);
  if (!ch('barrels')) barrel(140);
  // Coiled rope and a bucket on the dock.
  c.strokeStyle = '#d9b878';
  c.lineWidth = 6;
  for (const r of [20, 13, 6]) {
    c.beginPath();
    c.arc(540, 482, r, 0, Math.PI * 2);
    c.stroke();
  }
  tri(c, 196, 462, 226, 462, 220, 494, '#d8404f');
  box(c, 194, 456, 34, 8, '#8a93a3');
}

// ---------------------------------------------------------------- Level 3
// Taman Lampion — a lantern garden with a pond, bridge and blossom tree.
function stoneLantern(c, x, y, lit) {
  box(c, x - 7, y - 46, 14, 46, '#8a93a3');
  rr(c, x - 24, y - 4, 48, 10, 3);
  c.fillStyle = '#6b7280';
  c.fill();
  rr(c, x - 19, y - 78, 38, 34, 4);
  c.fillStyle = lit ? '#ffe9a8' : '#4a5568';
  c.fill();
  c.strokeStyle = '#5b6472';
  c.lineWidth = 4;
  c.stroke();
  line(c, x, y - 78, x, y - 44, '#5b6472', 3);
  tri(c, x - 30, y - 78, x + 30, y - 78, x, y - 104, '#5b6472');
  circ(c, x, y - 108, 6, '#5b6472');
  if (lit) {
    const g = c.createRadialGradient(x, y - 61, 4, x, y - 61, 66);
    g.addColorStop(0, 'rgba(255,220,130,0.6)');
    g.addColorStop(1, 'rgba(255,220,130,0)');
    c.fillStyle = g;
    c.beginPath();
    c.arc(x, y - 61, 66, 0, Math.PI * 2);
    c.fill();
  }
}
function drawGarden(c, changed) {
  const ch = (id) => changed.has(id);
  skyGradient(c, '#123a4a', '#1d5c63', '#2e7d6b');
  scatter(c, 44, 13579, 300, 2.2, 'rgba(255,240,170,0.75)');
  circ(c, 64, 58, 24, '#f4f1de');
  circ(c, 76, 50, 20, '#17404f');

  // Bunting across the top — one pennant is missing in the changed panel.
  c.beginPath();
  c.moveTo(-6, 44);
  c.quadraticCurveTo(PANEL_W / 2, 128, PANEL_W + 6, 44);
  c.strokeStyle = 'rgba(10,30,36,0.85)';
  c.lineWidth = 3;
  c.stroke();
  const flagCols = ['#e84a4a', '#f2b134', '#3fb8af', '#f06ba8', '#8fd14f', '#f59a3c', '#8b4fd8', '#e84a4a', '#3fb8af'];
  for (let i = 0; i < 9; i++) {
    const t = (i + 0.5) / 9;
    const x = t * PANEL_W;
    const y = 44 + 84 * 2 * t * (1 - t) * 1.0 + 6;
    if (i === 6 && ch('flag')) continue;
    tri(c, x - 17, y, x + 17, y, x, y + 34, flagCols[i]);
  }

  // Blossom tree, left: pink canopy becomes green.
  c.beginPath();
  c.moveTo(96, 400);
  c.quadraticCurveTo(104, 300, 88, 216);
  c.lineTo(116, 216);
  c.quadraticCurveTo(122, 306, 130, 400);
  c.closePath();
  c.fillStyle = '#4a3220';
  c.fill();
  line(c, 104, 252, 52, 196, '#4a3220', 13);
  line(c, 108, 240, 168, 188, '#4a3220', 12);
  const canopy = ch('tree') ? '#3e9e5f' : '#f4a7c3';
  const canopyDark = ch('tree') ? '#2e7d4a' : '#e87fa8';
  for (const [x, y, r] of [[62, 168, 52], [128, 138, 62], [188, 176, 48], [104, 196, 54], [160, 214, 38]]) {
    circ(c, x, y, r, canopy);
  }
  for (const [x, y, r] of [[86, 150, 30], [150, 168, 34], [118, 116, 28]]) circ(c, x, y, r, canopyDark);
  scatter(c, 22, 86420, 120, 3, ch('tree') ? 'rgba(180,255,190,0.8)' : 'rgba(255,220,235,0.9)');

  // Garden gate with a hanging sign in the centre background.
  box(c, 248, 220, 16, 170, '#8a3b3b');
  box(c, 340, 220, 16, 170, '#8a3b3b');
  c.beginPath();
  c.moveTo(222, 222);
  c.quadraticCurveTo(302, 178, 382, 222);
  c.lineTo(382, 240);
  c.quadraticCurveTo(302, 200, 222, 240);
  c.closePath();
  c.fillStyle = '#33415e';
  c.fill();
  box(c, 238, 246, 128, 14, '#8a3b3b');
  rr(c, 302 - 58, 266, 116, 42, 8);
  c.fillStyle = '#fdf3e0';
  c.fill();
  c.strokeStyle = '#8a3b3b';
  c.lineWidth = 4;
  c.stroke();
  text(c, ch('sign') ? 'MALAM' : 'TAMAN', 302, 288, 27, '#8a3b3b');
  // Bamboo grove, right.
  for (let i = 0; i < 6; i++) {
    const x = 486 + i * 20;
    box(c, x, 150 + (i % 3) * 22, 11, 260, i % 2 ? '#3e9e5f' : '#57b877');
    for (let y = 190 + (i % 3) * 22; y < 400; y += 52) box(c, x, y, 11, 5, '#2e7d4a');
    ell(c, x + 14, 162 + (i % 3) * 22, 17, 6, '#57b877');
    ell(c, x - 8, 186 + (i % 3) * 22, 15, 5.5, '#3e9e5f');
  }
  // Bushes and grass.
  box(c, 0, 392, PANEL_W, PANEL_H - 392, '#256b4e');
  for (const [x, r] of [[40, 40], [180, 34], [430, 38], [572, 42]]) {
    circ(c, x, 402, r, '#2e7d5b');
    circ(c, x + 24, 412, r * 0.7, '#359168');
  }

  // Pond with koi, a duck and lily pads.
  ell(c, 302, 468, 216, 50, '#1d7a8c');
  ell(c, 302, 462, 200, 42, '#27a0b5');
  c.strokeStyle = 'rgba(255,255,255,0.55)';
  c.lineWidth = 3;
  for (const [x, y, w] of [[180, 452, 44], [330, 486, 56], [440, 456, 38]]) {
    c.beginPath();
    c.moveTo(x, y);
    c.quadraticCurveTo(x + w / 2, y - 7, x + w, y);
    c.stroke();
  }
  const koi = (x, y, body, flip) => {
    c.save();
    c.translate(x, y);
    c.scale(flip, 1);
    ell(c, 0, 0, 27, 11, body);
    tri(c, -24, 0, -42, -12, -42, 12, body);
    circ(c, 16, -3, 3, '#17323e');
    ell(c, 4, 2, 9, 5, 'rgba(255,255,255,0.75)');
    c.restore();
  };
  koi(238, 470, ch('koi') ? '#f4f1de' : '#f07b2a', 1);
  koi(372, 492, '#e84a4a', -1);
  for (const [x, y] of [[150, 486], [468, 486], [420, 446]]) {
    ell(c, x, y, 20, 8, '#3e9e5f');
    circ(c, x + 6, y - 6, 6, '#f4a7c3');
  }
  // The duck — gone in the changed panel.
  if (!ch('duck')) {
    ell(c, 404, 460, 24, 14, '#fdf6ec');
    circ(c, 424, 446, 11, '#fdf6ec');
    tri(c, 433, 446, 448, 450, 433, 454, '#f59a3c');
    circ(c, 427, 444, 2.4, '#17323e');
    ell(c, 398, 458, 13, 7, '#e8dfc8');
  }
  // Little arched bridge over the pond's right end.
  c.beginPath();
  c.arc(500, 492, 62, Math.PI, Math.PI * 2);
  c.strokeStyle = '#a84a3b';
  c.lineWidth = 15;
  c.stroke();
  c.beginPath();
  c.arc(500, 492, 78, Math.PI * 1.08, Math.PI * 1.92);
  c.strokeStyle = '#c95f4a';
  c.lineWidth = 6;
  c.stroke();
  for (let i = 0; i < 5; i++) {
    const a = Math.PI + (i / 4) * Math.PI;
    line(c, 500 + Math.cos(a) * 62, 492 + Math.sin(a) * 62, 500 + Math.cos(a) * 78, 492 + Math.sin(a) * 78, '#8a3b3b', 5);
  }

  // Stone lanterns: the right one goes dark in the changed panel.
  stoneLantern(c, 66, 448, true);
  stoneLantern(c, 540, 448, !ch('lantern'));

  // Flower patch bottom-left: red tulips become purple.
  const tulip = ch('flowers') ? '#a06bd8' : '#e84a4a';
  for (let i = 0; i < 7; i++) {
    const x = 34 + i * 19;
    const y = 492 + (i % 2) * 12;
    line(c, x, y + 22, x, y, '#2e7d4a', 4);
    ell(c, x - 6, y + 14, 8, 3.6, '#3e9e5f');
    c.beginPath();
    c.moveTo(x - 8, y - 14);
    c.lineTo(x - 8, y + 2);
    c.quadraticCurveTo(x, y + 9, x + 8, y + 2);
    c.lineTo(x + 8, y - 14);
    c.lineTo(x + 3, y - 7);
    c.lineTo(x, y - 15);
    c.lineTo(x - 3, y - 7);
    c.closePath();
    c.fillStyle = tulip;
    c.fill();
  }
  // Stepping stones to the gate.
  for (const [x, y, r] of [[302, 424, 30], [288, 448, 24], [316, 470, 27]]) ell(c, x, y, r, r * 0.36, '#9aa5b1');
}

// Level table: name, time limit, painter, and the seven differences with
// click centres/radii in panel coordinates.
export const LEVELS = [
  {
    name: 'PASAR MALAM · NIGHT MARKET',
    seconds: 90,
    draw: drawNightMarket,
    diffs: [
      { id: 'moon', x: 522, y: 70, r: 44, label: 'the moon turned full' },
      { id: 'lantern', x: 302, y: 176, r: 36, label: 'a lantern changed colour' },
      { id: 'awning', x: 302, y: 272, r: 54, label: 'the middle awning turned purple' },
      { id: 'sign', x: 108, y: 341, r: 48, label: 'SATE became SOTO' },
      { id: 'fruit', x: 496, y: 360, r: 48, label: 'oranges became green apples' },
      { id: 'cat', x: 80, y: 470, r: 42, label: 'the market cat vanished' },
      { id: 'crates', x: 553, y: 448, r: 42, label: 'a third crate appeared' },
    ],
  },
  {
    name: 'PELABUHAN PAGI · HARBOUR DAWN',
    seconds: 80,
    draw: drawHarbour,
    diffs: [
      { id: 'suncloud', x: 96, y: 88, r: 50, label: 'a cloud hid the sun' },
      { id: 'gull', x: 262, y: 142, r: 38, label: 'a seagull flew away' },
      { id: 'lighthouse', x: 532, y: 240, r: 54, label: 'the lighthouse turned teal' },
      { id: 'sail', x: 168, y: 340, r: 54, label: 'the sail turned orange' },
      { id: 'flag', x: 347, y: 330, r: 36, label: 'the flag changed shape' },
      { id: 'boatname', x: 452, y: 437, r: 44, label: 'LAUT became OMBAK' },
      { id: 'barrels', x: 140, y: 470, r: 42, label: 'a barrel vanished' },
    ],
  },
  {
    name: 'TAMAN LAMPION · LANTERN GARDEN',
    seconds: 75,
    draw: drawGarden,
    diffs: [
      { id: 'flag', x: 437, y: 104, r: 38, label: 'a pennant is missing' },
      { id: 'tree', x: 124, y: 168, r: 66, label: 'the blossom tree turned green' },
      { id: 'sign', x: 302, y: 287, r: 48, label: 'TAMAN became MALAM' },
      { id: 'lantern', x: 540, y: 392, r: 46, label: 'a stone lantern went dark' },
      { id: 'koi', x: 238, y: 470, r: 44, label: 'the koi turned white' },
      { id: 'duck', x: 410, y: 456, r: 40, label: 'the duck swam away' },
      { id: 'flowers', x: 90, y: 494, r: 46, label: 'the tulips turned purple' },
    ],
  },
];
