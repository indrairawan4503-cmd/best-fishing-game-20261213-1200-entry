// render.js — one job: everything the eye sees. Hand-drawn canvas art:
// sketchy double-stroked lines, warm paper colours, wobbly water, fish
// drawn to look like their species. No images, no fonts from the network.

import { CANVAS_W, CANVAS_H, WATER_TOP, BANK_TOP, ANGLER_X, ANGLER_Y, SPECIES, FIGHT } from './config.js';
import { jitterFor } from './random.js';
import { currentSpot, timeLabel, castsLeft } from './world.js';
import { dayLedger, weekTotals, dayCatches } from './journal.js';
import { shopRows, gearSummary } from './shop.js';
import { linePoints } from './casting.js';

// ---------------------------------------------------------------- sketchy strokes

/** One sketchy line: the stroke plus a faint offset twin, like a pencil. */
export function sketchLine(ctx, x1, y1, x2, y2, color, width = 2) {
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(x2, y2);
  ctx.stroke();
  ctx.globalAlpha = 0.35;
  ctx.beginPath();
  ctx.moveTo(x1 + jitterFor(`sl${x1}${y1}`, 1.5), y1 + jitterFor(`sl${x1}${y2}`, 1.5));
  ctx.lineTo(x2 + jitterFor(`sl${x2}${y1}`, 1.5), y2 + jitterFor(`sl${x2}${y2}`, 1.5));
  ctx.stroke();
  ctx.globalAlpha = 1;
}

/** A wobbly closed shape, drawn as a jittered polygon. */
function wobblyShape(ctx, cx, cy, rx, ry, color, fill, seedName, points = 14) {
  ctx.beginPath();
  for (let i = 0; i <= points; i++) {
    const a = (i / points) * Math.PI * 2;
    const j = 1 + jitterFor(`${seedName}${i}`, 0.08);
    const x = cx + Math.cos(a) * rx * j;
    const y = cy + Math.sin(a) * ry * j;
    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.closePath();
  if (fill) {
    ctx.fillStyle = color;
    ctx.fill();
  } else {
    ctx.strokeStyle = color;
    ctx.lineWidth = 2;
    ctx.stroke();
  }
}

/** Round-rect helper (canvas roundRect is not in every headless build). */
function rrect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

/** Paper-coloured panel with a hand-drawn border. */
function panel(ctx, x, y, w, h, title) {
  ctx.fillStyle = 'rgba(250, 243, 224, 0.97)';
  rrect(ctx, x, y, w, h, 14);
  ctx.fill();
  ctx.strokeStyle = '#5a4632';
  ctx.lineWidth = 2.5;
  ctx.stroke();
  ctx.strokeStyle = 'rgba(90, 70, 50, 0.4)';
  ctx.lineWidth = 1;
  rrect(ctx, x + 5, y + 5, w - 10, h - 10, 10);
  ctx.stroke();
  if (title) {
    ctx.fillStyle = '#4a3626';
    ctx.font = 'bold 26px Georgia, serif';
    ctx.textAlign = 'left';
    ctx.fillText(title, x + 24, y + 40);
    sketchLine(ctx, x + 24, y + 52, x + w - 24, y + 52, '#8a6a44', 1.5);
  }
}

function text(ctx, s, x, y, font, color, align = 'left') {
  ctx.fillStyle = color;
  ctx.font = font;
  ctx.textAlign = align;
  ctx.fillText(s, x, y);
}

// ---------------------------------------------------------------- the creek

/** Sky, sun, clouds, far bank, near bank and water. */
export function drawBackground(ctx, spot, sun, t) {
  // Paper sky, warming as the sun climbs.
  const sky = ctx.createLinearGradient(0, 0, 0, BANK_TOP);
  sky.addColorStop(0, spot.sky[0]);
  sky.addColorStop(1, spot.sky[1]);
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, CANVAS_W, BANK_TOP);

  // The sun, low at dawn and dusk.
  const sunX = 980 + sun * 120;
  const sunY = 96 - sun * 46 + Math.sin(sun * Math.PI) * 18;
  ctx.fillStyle = 'rgba(240, 190, 90, 0.9)';
  wobblyShape(ctx, sunX, sunY, 42, 42, '#f0be5a', true, 'sun', 18);
  ctx.fillStyle = 'rgba(250, 220, 140, 0.55)';
  wobblyShape(ctx, sunX, sunY, 58, 58, '#fadc8c', true, 'sunhalo', 18);

  // Drifting clouds, sketchy puffs.
  for (let i = 0; i < 4; i++) {
    const cx = ((i * 340 + t * (6 + i * 2)) % 1400) - 60;
    const cy = 56 + i * 26;
    ctx.fillStyle = 'rgba(255, 252, 240, 0.85)';
    wobblyShape(ctx, cx, cy, 52, 15, '#fffcf0', true, `cloud${i}a`, 12);
    wobblyShape(ctx, cx + 34, cy + 4, 38, 12, '#fffcf0', true, `cloud${i}b`, 12);
  }

  // Far bank: a wobbly treeline.
  ctx.fillStyle = '#6a7a4a';
  ctx.beginPath();
  ctx.moveTo(0, BANK_TOP);
  for (let x = 0; x <= CANVAS_W; x += 40) {
    const h = 34 + jitterFor(`tree${x}`, 14);
    ctx.lineTo(x, BANK_TOP - h);
    ctx.lineTo(x + 20, BANK_TOP - h * 0.5);
  }
  ctx.lineTo(CANVAS_W, BANK_TOP);
  ctx.closePath();
  ctx.fill();
  // A few sketchy trees on the far bank.
  for (let i = 0; i < 9; i++) {
    const tx = 60 + i * 138 + jitterFor(`ftree${i}`, 20);
    const th = 46 + jitterFor(`ftreeh${i}`, 16);
    sketchLine(ctx, tx, BANK_TOP - 8, tx, BANK_TOP - th, '#4a3a26', 3);
    ctx.fillStyle = i % 2 ? '#5a7a3a' : '#7a8a4a';
    wobblyShape(ctx, tx, BANK_TOP - th - 12, 26, 20, i % 2 ? '#5a7a3a' : '#7a8a4a', true, `ft${i}`, 10);
  }

  // Near bank: warm earth the angler stands on.
  ctx.fillStyle = '#c9a86a';
  ctx.beginPath();
  ctx.moveTo(0, BANK_TOP + 6);
  for (let x = 0; x <= CANVAS_W; x += 64) {
    ctx.lineTo(x, BANK_TOP + 6 + jitterFor(`bank${x}`, 5));
  }
  ctx.lineTo(CANVAS_W, WATER_TOP + 26);
  ctx.lineTo(0, WATER_TOP + 26);
  ctx.closePath();
  ctx.fill();
  sketchLine(ctx, 0, WATER_TOP + 24, CANVAS_W, WATER_TOP + 24, '#8a6a3a', 2);

  // Water: layered bands that breathe with the time.
  const water = ctx.createLinearGradient(0, WATER_TOP, 0, CANVAS_H);
  water.addColorStop(0, spot.water[0]);
  water.addColorStop(1, spot.water[1]);
  ctx.fillStyle = water;
  ctx.fillRect(0, WATER_TOP, CANVAS_W, CANVAS_H - WATER_TOP);
  // Sketchy wave lines, drifting with time.
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.35)';
  ctx.lineWidth = 2;
  for (let row = 0; row < 7; row++) {
    const wy = WATER_TOP + 34 + row * 66;
    ctx.beginPath();
    for (let x = 0; x <= CANVAS_W; x += 24) {
      const wave = Math.sin(x * 0.02 + t * 1.1 + row * 1.7) * 5;
      if (x === 0) ctx.moveTo(x, wy + wave);
      else ctx.lineTo(x, wy + wave);
    }
    ctx.stroke();
  }
  // Sunlight glitter on the water.
  ctx.fillStyle = 'rgba(255, 230, 150, 0.5)';
  for (let i = 0; i < 12; i++) {
    const gx = 700 + jitterFor(`glit${i}`, 260) + Math.sin(t * 0.7 + i) * 18;
    const gy = WATER_TOP + 40 + i * 38;
    ctx.fillRect(gx, gy, 26 + jitterFor(`glitw${i}`, 8), 3);
  }
}

/** The old angler himself: hat, beard, rod, and a patient stance. */
export function drawAngler(ctx, x, y, rodAngle, t) {
  const bob = Math.sin(t * 1.2) * 1.5;
  // Legs and boots.
  sketchLine(ctx, x - 8, y + 34 + bob, x - 12, y + 78, '#4a3a26', 5);
  sketchLine(ctx, x + 10, y + 34 + bob, x + 14, y + 78, '#4a3a26', 5);
  // Coat.
  ctx.fillStyle = '#7a5a3a';
  ctx.beginPath();
  ctx.moveTo(x - 18, y + 36 + bob);
  ctx.lineTo(x + 20, y + 36 + bob);
  ctx.lineTo(x + 14, y - 6 + bob);
  ctx.lineTo(x - 12, y - 6 + bob);
  ctx.closePath();
  ctx.fill();
  // Head, beard and wide-brimmed hat.
  ctx.fillStyle = '#e8c9a0';
  wobblyShape(ctx, x + 2, y - 20 + bob, 13, 14, '#e8c9a0', true, 'head', 12);
  ctx.fillStyle = '#e8e8e8';
  wobblyShape(ctx, x + 4, y - 8 + bob, 10, 8, '#e8e8e8', true, 'beard', 10);
  ctx.fillStyle = '#5a4632';
  wobblyShape(ctx, x + 2, y - 30 + bob, 16, 6, '#5a4632', true, 'hatbrim', 12);
  ctx.fillStyle = '#6a5138';
  wobblyShape(ctx, x + 2, y - 38 + bob, 10, 9, '#6a5138', true, 'hattop', 10);
  // The rod: from the hands out over the water.
  const tipX = x + 34;
  const tipY = y - 46 + bob + rodAngle * 10;
  sketchLine(ctx, x + 8, y - 2 + bob, tipX, tipY, '#8a6a44', 3);
  sketchLine(ctx, x + 8, y - 2 + bob, tipX, tipY, '#a8845c', 1);
  return { tipX, tipY };
}

/** The bobber, bobbing on the water — dipping hard when a fish bites. */
export function drawBobber(ctx, x, y, dipping, t) {
  const bob = dipping ? 6 : Math.sin(t * 2.2) * 2;
  const by = y + bob + (dipping ? 5 : 0);
  // Ripples around it.
  ctx.strokeStyle = 'rgba(255,255,255,0.6)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.ellipse(x, y + 4, 16 + Math.sin(t * 2) * 2, 5, 0, 0, Math.PI * 2);
  ctx.stroke();
  // The bobber itself: red top, white belly.
  ctx.fillStyle = '#c94a3a';
  wobblyShape(ctx, x, by - 8, 8, 8, '#c94a3a', true, 'bobtop', 10);
  ctx.fillStyle = '#f7f2e2';
  wobblyShape(ctx, x, by + 2, 8, 6, '#f7f2e2', true, 'bobbot', 10);
  sketchLine(ctx, x, by - 16, x, by - 26, '#3a2a1a', 1.5);
  if (dipping) {
    // The bite reads in the frame: a big hand-drawn exclamation.
    text(ctx, '!', x + 16, by - 34, 'bold 44px Georgia, serif', '#c94a3a', 'center');
  }
}

/** The fishing line: rod tip to bobber, or rod tip to the fighting fish. */
export function drawLine(ctx, tipX, tipY, endX, endY, taut) {
  const midX = (tipX + endX) / 2;
  const midY = (tipY + endY) / 2 + (taut ? 4 : 30);
  ctx.strokeStyle = taut ? 'rgba(40, 30, 20, 0.95)' : 'rgba(40, 30, 20, 0.55)';
  ctx.lineWidth = taut ? 2.5 : 1.5;
  ctx.beginPath();
  ctx.moveTo(tipX, tipY);
  ctx.quadraticCurveTo(midX, midY, endX, endY);
  ctx.stroke();
}

// ---------------------------------------------------------------- the fish

/** Draw one fish, shaped and coloured like its species. `len` is pixels. */
export function drawFish(ctx, speciesId, x, y, len, flip, t, seedName = 'fish') {
  const s = SPECIES[speciesId];
  if (!s) return;
  ctx.save();
  ctx.translate(x, y);
  if (flip) ctx.scale(-1, 1);
  const wiggle = Math.sin(t * 6 + jitterFor(seedName, 3)) * 0.12;
  ctx.rotate(wiggle);
  const h = len * 0.3;
  // Tail.
  ctx.fillStyle = s.fin;
  ctx.beginPath();
  ctx.moveTo(-len * 0.42, 0);
  ctx.lineTo(-len * 0.66, -h * 0.85);
  ctx.lineTo(-len * 0.66, h * 0.85);
  ctx.closePath();
  ctx.fill();
  // Body.
  ctx.fillStyle = s.body;
  ctx.beginPath();
  ctx.ellipse(0, 0, len * 0.46, h, 0, 0, Math.PI * 2);
  ctx.fill();
  // Belly.
  ctx.fillStyle = s.belly;
  ctx.beginPath();
  ctx.ellipse(len * 0.04, h * 0.42, len * 0.36, h * 0.5, 0, 0, Math.PI);
  ctx.fill();
  // Species pattern.
  ctx.fillStyle = 'rgba(40, 30, 20, 0.5)';
  if (s.pattern === 'bars') {
    for (let i = 0; i < 4; i++) {
      const bx = -len * 0.28 + i * len * 0.16;
      ctx.fillRect(bx, -h * 0.8, len * 0.05, h * 1.5);
    }
  } else if (s.pattern === 'spots') {
    for (let i = 0; i < 9; i++) {
      const sx = -len * 0.3 + jitterFor(`${seedName}sp${i}`, len * 0.3);
      const sy = jitterFor(`${seedName}sy${i}`, h * 0.5);
      ctx.beginPath();
      ctx.arc(sx, sy, 2.5 + jitterFor(`${seedName}sr${i}`, 1.5), 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (s.pattern === 'stripe') {
    ctx.fillRect(-len * 0.4, -h * 0.1, len * 0.8, h * 0.22);
  } else if (s.pattern === 'patches') {
    ctx.fillStyle = '#fff2c9';
    for (let i = 0; i < 4; i++) {
      const px = -len * 0.3 + i * len * 0.2;
      ctx.beginPath();
      ctx.ellipse(px, -h * 0.2, len * 0.09, h * 0.4, 0.4, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (s.pattern === 'moss') {
    ctx.fillStyle = '#6a8a4a';
    for (let i = 0; i < 7; i++) {
      const mx = -len * 0.35 + i * len * 0.11;
      ctx.beginPath();
      ctx.arc(mx, -h * 0.55, 5 + jitterFor(`${seedName}m${i}`, 2), 0, Math.PI * 2);
      ctx.fill();
    }
  }
  // Dorsal fin.
  ctx.fillStyle = s.fin;
  ctx.beginPath();
  ctx.moveTo(-len * 0.1, -h * 0.85);
  ctx.lineTo(len * 0.12, -h * 0.85);
  ctx.lineTo(len * 0.02, -h * 1.25);
  ctx.closePath();
  ctx.fill();
  // Eye.
  ctx.fillStyle = '#fff';
  ctx.beginPath();
  ctx.arc(len * 0.3, -h * 0.18, 4.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#1a1a1a';
  ctx.beginPath();
  ctx.arc(len * 0.31, -h * 0.18, 2.2, 0, Math.PI * 2);
  ctx.fill();
  // Sketchy outline, so it reads as hand-drawn.
  ctx.strokeStyle = 'rgba(40, 30, 20, 0.6)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.ellipse(0, 0, len * 0.46, h, 0, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();
}

// ---------------------------------------------------------------- HUD and meters

/** The top bar: day, spot, coins, catches, quest, gear. */
export function drawHUD(ctx, state) {
  const spot = currentSpot(state.world);
  const totals = weekTotals(state.journal);
  ctx.fillStyle = 'rgba(250, 243, 224, 0.92)';
  rrect(ctx, 12, 10, CANVAS_W - 24, 54, 12);
  ctx.fill();
  ctx.strokeStyle = '#5a4632';
  ctx.lineWidth = 2;
  ctx.stroke();
  text(ctx, `Day ${state.world.day} of 7 — ${spot.name}`, 28, 34, 'bold 22px Georgia, serif', '#4a3626');
  text(ctx, timeLabel(state.world), 28, 54, '15px Georgia, serif', '#7a6248');
  text(ctx, `Casts left: ${castsLeft(state.world)}`, 430, 40, '18px Georgia, serif', '#4a3626');
  text(ctx, `Caught: ${totals.catches}`, 590, 40, '18px Georgia, serif', '#4a3626');
  text(ctx, `Coins: ${totals.coins}`, 760, 40, 'bold 18px Georgia, serif', '#8a6a1a');
  text(ctx, `Quest: ${spot.quest.text}`, 900, 34, '15px Georgia, serif', '#5a4632');
  // Quest tick when done.
  if (state.journal.questDone[state.world.day]) {
    text(ctx, '✓ Quest complete!', 900, 54, 'bold 15px Georgia, serif', '#3a7a3a');
  }
  // Bottom hint bar.
  ctx.fillStyle = 'rgba(40, 30, 20, 0.55)';
  rrect(ctx, 12, CANVAS_H - 40, CANVAS_W - 24, 28, 10);
  ctx.fill();
  text(ctx, state.hint, 28, CANVAS_H - 21, '15px Georgia, serif', '#f7f2e2');
  text(ctx, '[J] Journal   [S] Shop   [M] Sound', CANVAS_W - 28, CANVAS_H - 21, '15px Georgia, serif', '#f7f2e2', 'right');
}

/** The cast power meter, shown while charging. */
export function drawPowerMeter(ctx, power) {
  const x = 480, y = 700, w = 320, h = 22;
  ctx.fillStyle = 'rgba(250, 243, 224, 0.95)';
  rrect(ctx, x - 10, y - 30, w + 20, 64, 10);
  ctx.fill();
  text(ctx, 'CAST POWER — release to cast', x + w / 2, y - 8, 'bold 14px Georgia, serif', '#4a3626', 'center');
  ctx.fillStyle = '#e8dcc0';
  rrect(ctx, x, y, w, h, 8);
  ctx.fill();
  const grad = ctx.createLinearGradient(x, 0, x + w, 0);
  grad.addColorStop(0, '#7fb069');
  grad.addColorStop(0.7, '#e8b45a');
  grad.addColorStop(1, '#c94a3a');
  ctx.fillStyle = grad;
  if (power > 0.01) {
    rrect(ctx, x, y, w * power, h, 8);
    ctx.fill();
  }
  ctx.strokeStyle = '#5a4632';
  ctx.lineWidth = 2;
  rrect(ctx, x, y, w, h, 8);
  ctx.stroke();
}

/** The tension meter: keep the needle in the green. */
export function drawTensionMeter(ctx, fight, fish) {
  const x = 380, y = 668, w = 520, h = 26;
  ctx.fillStyle = 'rgba(250, 243, 224, 0.95)';
  rrect(ctx, x - 10, y - 34, w + 20, 108, 10);
  ctx.fill();
  ctx.strokeStyle = '#5a4632';
  ctx.lineWidth = 2;
  ctx.stroke();
  text(ctx, `HOLD to reel — keep tension in the green!  ${fish.name} is fighting`, x + w / 2, y - 12, 'bold 14px Georgia, serif', '#4a3626', 'center');
  // Red / green / red zones.
  ctx.fillStyle = '#c96a5a';
  rrect(ctx, x, y, w * (FIGHT.greenLow / 100), h, 8);
  ctx.fill();
  ctx.fillStyle = '#7fb069';
  ctx.fillRect(x + w * (FIGHT.greenLow / 100), y, w * ((FIGHT.greenHigh - FIGHT.greenLow) / 100), h);
  ctx.fillStyle = '#c96a5a';
  rrect(ctx, x + w * (FIGHT.greenHigh / 100), y, w * (1 - FIGHT.greenHigh / 100), h, 8);
  ctx.fill();
  ctx.strokeStyle = '#5a4632';
  ctx.lineWidth = 2;
  rrect(ctx, x, y, w, h, 8);
  ctx.stroke();
  // The needle, hanging below the meter so it never covers the title.
  const nx = x + (fight.tension / 100) * w;
  ctx.fillStyle = '#2a2018';
  ctx.beginPath();
  ctx.moveTo(nx, y + h + 2);
  ctx.lineTo(nx - 7, y + h + 14);
  ctx.lineTo(nx + 7, y + h + 14);
  ctx.closePath();
  ctx.fill();
  // Stamina bar under the needle.
  const sw = w * (fight.stamina / fight.maxStamina);
  ctx.fillStyle = '#e8dcc0';
  rrect(ctx, x, y + h + 20, w, 10, 5);
  ctx.fill();
  ctx.fillStyle = '#5a8ab0';
  if (sw > 2) {
    rrect(ctx, x, y + h + 20, sw, 10, 5);
    ctx.fill();
  }
  text(ctx, 'Fish stamina', x, y + h + 46, '13px Georgia, serif', '#4a3626');
}

// ---------------------------------------------------------------- catch reveal

/** The weigh-in: the fish on a hanging scale, weight counting up. */
export function drawReveal(ctx, state, t) {
  const r = state.reveal;
  ctx.fillStyle = 'rgba(40, 30, 20, 0.45)';
  ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);
  panel(ctx, 340, 110, 600, 560, 'A fine catch!');
  const fish = r.fish;
  const s = SPECIES[fish.speciesId];
  // The scale: a hanging brass pan on a spring, swaying as it settles.
  const settle = Math.min(1, r.progress * 1.4);
  const sway = Math.sin(t * 2.4) * (1 - settle) * 14;
  const panX = 640, panY = 330;
  sketchLine(ctx, panX, 190, panX, 240, '#8a6a44', 3);
  ctx.fillStyle = '#c9a83a';
  ctx.beginPath();
  ctx.arc(panX, 210, 12, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#8a6a44';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(panX - 70, panY - 10 + sway * 0.3);
  ctx.lineTo(panX, 236);
  ctx.lineTo(panX + 70, panY - 10 + sway * 0.3);
  ctx.stroke();
  ctx.fillStyle = '#d9b45a';
  ctx.beginPath();
  ctx.ellipse(panX, panY + sway * 0.3, 84, 16, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#8a6a44';
  ctx.stroke();
  // The fish, laid across the pan — high enough that the brass shows.
  drawFish(ctx, fish.speciesId, panX, panY - 42 + sway * 0.3, 200, false, t, `reveal${fish.speciesId}`);
  // The weight, counting up to the true weight as the scale settles.
  const shown = fish.weightKg * settle;
  text(ctx, `${shown.toFixed(2)} kg`, 640, 430, 'bold 52px Georgia, serif', '#4a3626', 'center');
  text(ctx, s.name, 640, 478, 'bold 30px Georgia, serif', '#5a4632', 'center');
  text(ctx, s.blurb, 640, 508, 'italic 16px Georgia, serif', '#7a6248', 'center');
  const rarityColor = s.rarity === 'legendary' ? '#8a5a1a' : s.rarity === 'rare' ? '#a87a1a' : '#4a3626';
  text(ctx, s.rarity.toUpperCase(), 640, 536, 'bold 15px Georgia, serif', rarityColor, 'center');
  text(ctx, `Worth ${fish.value} coins`, 640, 566, 'bold 20px Georgia, serif', '#8a6a1a', 'center');
  if (r.questDone) {
    text(ctx, `★ Quest complete! +${15} coins ★`, 640, 596, 'bold 18px Georgia, serif', '#3a7a3a', 'center');
  }
  text(ctx, `Catch #${weekTotals(state.journal).catches + 1} — click anywhere to keep fishing`, 640, 640, '16px Georgia, serif', '#5a4632', 'center');
}

// ---------------------------------------------------------------- journal, shop, ledger

/** The catch journal: every catch, with the day's total at the bottom. */
export function drawJournal(ctx, state) {
  ctx.fillStyle = 'rgba(40, 30, 20, 0.45)';
  ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);
  panel(ctx, 240, 80, 800, 620, "The Old Angler's Catch Journal");
  const list = state.journal.catches;
  if (list.length === 0) {
    text(ctx, 'No catches yet. The creek is waiting, and so is the journal.', 640, 300, 'italic 20px Georgia, serif', '#7a6248', 'center');
  } else {
    text(ctx, 'Day   Fish                              Weight      Worth', 280, 140, 'bold 16px Georgia, serif', '#5a4632');
    let y = 172;
    const shown = list.slice(-12);
    for (const c of shown) {
      const q = c.quest ? ' ★' : '';
      text(ctx, `Day ${c.day}`, 280, y, '16px Georgia, serif', '#4a3626');
      text(ctx, `${c.name}${q}`, 360, y, '16px Georgia, serif', '#4a3626');
      text(ctx, `${c.weightKg.toFixed(2)} kg`, 700, y, '16px Georgia, serif', '#4a3626');
      text(ctx, `${c.value} coins`, 830, y, '16px Georgia, serif', '#8a6a1a');
      y += 30;
    }
    if (list.length > 12) text(ctx, `…and ${list.length - 12} more below the fold`, 280, y + 6, 'italic 15px Georgia, serif', '#7a6248');
  }
  const totals = weekTotals(state.journal);
  sketchLine(ctx, 280, 600, 1000, 600, '#8a6a44', 1.5);
  text(ctx, `Week so far: ${totals.catches} fish · ${totals.species} species · ${totals.quests} quests · ${totals.coins} coins`, 640, 636, 'bold 18px Georgia, serif', '#4a3626', 'center');
  text(ctx, 'Click anywhere (or press J) to close the journal', 640, 668, '15px Georgia, serif', '#7a6248', 'center');
}

/** The tackle shop: gear rows with prices, coins on hand. */
export function drawShop(ctx, state) {
  ctx.fillStyle = 'rgba(40, 30, 20, 0.45)';
  ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);
  panel(ctx, 200, 70, 880, 650, 'Tackle Shop — Old Marla\'s Counter');
  text(ctx, `Your coins: ${state.journal.coins}`, 900, 116, 'bold 20px Georgia, serif', '#8a6a1a', 'right');
  const today = dayLedger(state.journal, state.world.day);
  text(ctx, `Day ${state.world.day} so far: ${today.count} fish · ${today.total} coins in the purse`, 240, 140, 'italic 16px Georgia, serif', '#7a6248');
  const rows = shopRows(state.tackle);
  let y = 170;
  let lastCat = '';
  for (let i = 0; i < rows.length; i++) {
    const row = rows[i];
    if (row.category !== lastCat) {
      text(ctx, row.category.toUpperCase(), 240, y, 'bold 15px Georgia, serif', '#7a6248');
      y += 26;
      lastCat = row.category;
    }
    const selected = state.shopSelected === i;
    if (selected) {
      ctx.fillStyle = 'rgba(200, 170, 90, 0.25)';
      rrect(ctx, 228, y - 20, 824, 40, 8);
      ctx.fill();
    }
    const tag = row.equipped ? '[EQUIPPED]' : row.owned ? '[OWNED — click to equip]' : `[${row.price} coins]`;
    text(ctx, row.name, 240, y, selected ? 'bold 18px Georgia, serif' : '18px Georgia, serif', '#4a3626');
    text(ctx, tag, 1020, y, '16px Georgia, serif', row.equipped ? '#3a7a3a' : '#8a6a1a', 'right');
    text(ctx, row.desc, 240, y + 18, 'italic 14px Georgia, serif', '#7a6248');
    y += 48;
  }
  if (state.shopMsg) text(ctx, state.shopMsg, 640, 690, 'bold 16px Georgia, serif', '#3a5a3a', 'center');
  text(ctx, 'Click a row to buy or equip · press S to close', 640, 712 - 8, '15px Georgia, serif', '#7a6248', 'center');
}

/** The day-end ledger: what the day was worth, line by line. */
export function drawLedger(ctx, state) {
  ctx.fillStyle = 'rgba(40, 30, 20, 0.45)';
  ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);
  const spot = currentSpot(state.world);
  const ledger = dayLedger(state.journal, state.world.day);
  panel(ctx, 340, 130, 600, 500, `Day ${state.world.day} — ${spot.name}`);
  text(ctx, 'The day\'s ledger', 640, 210, 'italic 18px Georgia, serif', '#7a6248', 'center');
  let y = 270;
  text(ctx, `Fish caught`, 400, y, '18px Georgia, serif', '#4a3626');
  text(ctx, `${ledger.count}`, 880, y, 'bold 18px Georgia, serif', '#4a3626', 'right');
  y += 40;
  text(ctx, `Biggest catch`, 400, y, '18px Georgia, serif', '#4a3626');
  text(ctx, ledger.biggest ? `${ledger.biggest.name} — ${ledger.biggest.weightKg.toFixed(2)} kg` : '—', 880, y, '18px Georgia, serif', '#4a3626', 'right');
  y += 40;
  text(ctx, `Fish sold`, 400, y, '18px Georgia, serif', '#4a3626');
  text(ctx, `${ledger.fishCoins} coins`, 880, y, '18px Georgia, serif', '#8a6a1a', 'right');
  y += 40;
  text(ctx, `Quest bonus`, 400, y, '18px Georgia, serif', '#4a3626');
  text(ctx, ledger.questCoins ? `${ledger.questCoins} coins` : '—', 880, y, '18px Georgia, serif', '#8a6a1a', 'right');
  y += 44;
  sketchLine(ctx, 400, y - 14, 880, y - 14, '#8a6a44', 2);
  text(ctx, `The day was worth`, 400, y + 16, 'bold 20px Georgia, serif', '#4a3626');
  text(ctx, `${ledger.total} coins`, 880, y + 16, 'bold 24px Georgia, serif', '#8a6a1a', 'right');
  text(ctx, `Purse now: ${state.journal.coins} coins`, 640, y + 64, '16px Georgia, serif', '#5a4632', 'center');
  const next = state.world.day < 7 ? `Tomorrow: ${SPOT_NAMES[state.world.day]}` : 'The week is done — thank you for fishing.';
  text(ctx, next, 640, 580, 'italic 16px Georgia, serif', '#7a6248', 'center');
  text(ctx, 'Click anywhere to continue', 640, 610, '16px Georgia, serif', '#5a4632', 'center');
}

const SPOT_NAMES = ['', 'Mossy Bend', 'Willow Pool', 'Old Mill Race', "Heron's Shallows", 'Cedar Falls', 'Foggy Backwater', 'The Grand Pool'];

/** The title screen: the creek, the old angler, and the week's promise. */
export function drawTitle(ctx, state, t) {
  const spot = currentSpot(state.world);
  drawBackground(ctx, spot, 0.05, t);
  drawAngler(ctx, ANGLER_X, ANGLER_Y, 0, t);
  ctx.fillStyle = 'rgba(250, 243, 224, 0.94)';
  rrect(ctx, 300, 120, 680, 240, 16);
  ctx.fill();
  ctx.strokeStyle = '#5a4632';
  ctx.lineWidth = 2.5;
  ctx.stroke();
  text(ctx, "The Old Angler's Creek", 640, 190, 'bold 46px Georgia, serif', '#4a3626', 'center');
  text(ctx, 'A week-long fishing trip · seven spots · one legend', 640, 232, 'italic 20px Georgia, serif', '#7a6248', 'center');
  text(ctx, 'Cast with the mouse · hold to charge · click the bite', 640, 272, '18px Georgia, serif', '#4a3626', 'center');
  text(ctx, 'Hold to reel — keep the tension in the green', 640, 300, '18px Georgia, serif', '#4a3626', 'center');
  text(ctx, 'Click anywhere to begin Day 1 — Mossy Bend', 640, 336, 'bold 18px Georgia, serif', '#3a7a3a', 'center');
}

/** The week's end: the final tally. */
export function drawWeekEnd(ctx, state) {
  const totals = weekTotals(state.journal);
  ctx.fillStyle = 'rgba(40, 30, 20, 0.5)';
  ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);
  panel(ctx, 340, 140, 600, 480, 'The Week Is Done');
  text(ctx, 'Seven days on the creek, and the journal is full.', 640, 240, 'italic 18px Georgia, serif', '#7a6248', 'center');
  let y = 300;
  for (const [label, value] of [
    ['Fish caught', `${totals.catches}`],
    ['Species in the journal', `${totals.species} of 9`],
    ['Quests completed', `${totals.quests} of 7`],
    ['Coins earned', `${totals.coins}`],
  ]) {
    text(ctx, label, 400, y, '18px Georgia, serif', '#4a3626');
    text(ctx, value, 880, y, 'bold 18px Georgia, serif', '#8a6a1a', 'right');
    y += 42;
  }
  text(ctx, totals.quests === 7 ? 'A perfect week. Grandad would be proud.' : 'The creek will still be here next week.', 640, 540, 'italic 18px Georgia, serif', '#7a6248', 'center');
  text(ctx, 'Press R to fish the week again', 640, 580, '16px Georgia, serif', '#5a4632', 'center');
}
