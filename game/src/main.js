// main.js — one job: the game loop and the state machine. It wires input to
// casting, waiting, biting, fighting, revealing, the journal, the shop and
// the day-end ledger, and draws every frame through render.js.

import { CANVAS_W, CANVAS_H, ANGLER_X, ANGLER_Y, WATER_TOP } from './config.js';
import { mulberry32 } from './random.js';
import { newWorld, currentSpot, castsLeft, spendCast, nextDay } from './world.js';
import { newJournal, logCatch } from './journal.js';
import { newTackle, buyOrEquip, shopRows } from './shop.js';
import { newCast, aimAt, chargeStep, releaseCast, flightStep, rippleStep } from './casting.js';
import { rollFish, biteDelaySeconds, completesQuest, swimOffset } from './fish.js';
import { newFight, fightStep, fightFishPos } from './fight.js';
import * as render from './render.js';
import { attachInput } from './input.js';
import { stageShot } from './shots.js';
import * as audio from './audio.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');

// Any uncaught error is written into the page, so a headless play-test can
// see it without a console.
window.addEventListener('error', (e) => {
  const el = document.getElementById('err');
  if (el) el.textContent = `ERROR: ${e.message}`;
  document.title = `ERROR: ${e.message}`;
});

// ---------------------------------------------------------------- the state

const state = {
  screen: 'title', // title | play | journal | shop | ledger | weekend
  phase: 'aim', // aim | wait | bite | fight | reveal | idle
  world: newWorld(),
  journal: newJournal(),
  tackle: newTackle(),
  cast: newCast(),
  fish: null,
  fight: null,
  bite: null,
  reveal: null,
  hint: 'Click anywhere to begin Day 1 — Mossy Bend',
  time: 0,
  frozen: false,
  shot: null,
  shopSelected: 0,
  shopMsg: '',
  dayEndPending: false,
  mouse: { x: 640, y: 420, down: false },
  reelHeld: false,
  rng: mulberry32((Date.now() % 2147483647) || 7),
};

const params = new URLSearchParams(window.location.search);
stageShot(state, params);

// ---------------------------------------------------------------- helpers

function spot() {
  return currentSpot(state.world);
}

function startDay() {
  state.screen = 'play';
  state.phase = 'aim';
  state.cast = newCast();
  state.fish = null;
  state.fight = null;
  state.bite = null;
  state.reveal = null;
  state.dayEndPending = false;
  state.hint = `Day ${state.world.day} — ${spot().name}. Move the mouse to aim, hold to charge, release to cast.`;
  audio.playDawn();
}

function startCast() {
  state.phase = 'aim';
  state.cast = newCast();
  state.cast.charging = false;
  state.fish = null;
  state.fight = null;
  state.bite = null;
  state.hint = 'Move the mouse to aim, hold to charge, release to cast.';
}

function endOfDayCheck() {
  if (state.dayEndPending && state.world.over) {
    state.screen = 'ledger';
    state.phase = 'idle';
    state.dayEndPending = false;
  }
}

function landBobber() {
  audio.playSplash();
  spendCast(state.world);
  if (state.world.over) state.dayEndPending = true;
  state.fish = rollFish(state.rng, spot(), state.tackle);
  state.bite = {
    timer: biteDelaySeconds(state.rng, spot(), state.tackle),
    nibblesLeft: state.fish.nibbles,
    isBite: false,
    window: 0.9,
  };
  state.phase = 'wait';
  state.hint = 'Watch the bobber… a nibble is coming.';
}

function hookFish() {
  state.fight = newFight(state.fish);
  state.fight.fishX = state.cast.bobberX;
  state.fight.fishY = state.cast.bobberY + 40;
  state.phase = 'fight';
  state.hint = 'Fish on! Hold to reel — keep the tension in the green!';
}

function resolveCatch() {
  const fish = state.fish;
  const questDone = completesQuest(fish, spot());
  logCatch(state.journal, fish, state.world.day, spot().name, questDone);
  audio.playCatch();
  audio.playCoins();
  state.reveal = { fish, progress: 0, questDone };
  state.phase = 'reveal';
  state.hint = 'A fine catch! Click anywhere to keep fishing.';
}

function loseFish(reason) {
  audio.playSnap();
  state.fish = null;
  state.fight = null;
  state.bite = null;
  state.hint = reason === 'snapped'
    ? 'The line snapped! Too much tension. Cast again.'
    : 'It got away… the creek keeps its secrets. Cast again.';
  if (state.world.over) {
    endOfDayCheck();
    if (state.screen === 'play') startCast();
  } else {
    startCast();
  }
}

// ---------------------------------------------------------------- input

attachInput(canvas, {
  move(x, y) {
    state.mouse.x = x;
    state.mouse.y = y;
    if (state.screen === 'play' && state.phase === 'aim') aimAt(state.cast, x, y);
  },
  down(x, y) {
    audio.ensureAudio();
    state.mouse.down = true;
    if (state.screen === 'title') {
      startDay();
      return;
    }
    if (state.screen === 'journal') {
      state.screen = 'play';
      return;
    }
    if (state.screen === 'ledger') {
      advanceFromLedger();
      return;
    }
    if (state.screen === 'weekend') return;
    if (state.screen === 'shop') {
      shopClick(x, y);
      return;
    }
    if (state.screen !== 'play') return;
    if (state.phase === 'aim') {
      state.cast.charging = true;
    } else if (state.phase === 'wait') {
      // Reeling in early: the fish was not biting yet.
      state.hint = 'Reeled in too soon — the fish never bit. Cast again.';
      startCast();
    } else if (state.phase === 'bite') {
      if (state.bite && state.bite.isBite) hookFish();
    } else if (state.phase === 'fight') {
      state.reelHeld = true;
    } else if (state.phase === 'reveal') {
      if (state.world.over) {
        state.screen = 'ledger';
        state.phase = 'idle';
      } else {
        startCast();
      }
    }
  },
  up() {
    state.mouse.down = false;
    state.reelHeld = false;
    if (state.screen === 'play' && state.phase === 'aim' && state.cast.charging) {
      releaseCast(state.cast, state.tackle);
      state.hint = 'The line is out… watch the bobber.';
    }
  },
  key(k) {
    if (k === 'm') {
      const muted = audio.toggleMute();
      state.hint = muted ? 'Sound off.' : 'Sound on.';
      return;
    }
    if (k === ' ') {
      state.reelHeld = true;
      return;
    }
    if (state.screen === 'weekend') {
      if (k === 'r') restartWeek();
      return;
    }
    if (state.screen === 'play') {
      if (k === 'j') {
        state.screen = 'journal';
        return;
      }
      if (k === 's' && state.phase === 'aim') {
        state.screen = 'shop';
        state.shopMsg = '';
        audio.playShopBell();
        return;
      }
    }
    if (state.screen === 'journal' && k === 'j') state.screen = 'play';
    if (state.screen === 'shop') {
      if (k === 's' || k === 'escape') closeShop();
      if (k === 'arrowdown') state.shopSelected = Math.min(shopRows(state.tackle).length - 1, state.shopSelected + 1);
      if (k === 'arrowup') state.shopSelected = Math.max(0, state.shopSelected - 1);
      if (k === 'enter') shopBuySelected();
    }
    if (state.screen === 'ledger' && (k === 'enter' || k === ' ')) advanceFromLedger();
  },
  keyUp(k) {
    if (k === ' ') state.reelHeld = false;
  },
});

function advanceFromLedger() {
  if (state.world.day >= 7) {
    state.screen = 'weekend';
    state.phase = 'idle';
    return;
  }
  state.screen = 'shop';
  state.shopMsg = 'Spend the day\'s coins — tomorrow brings a new spot.';
  state.shopSelected = 0;
  audio.playShopBell();
}

function closeShop() {
  // Leaving the shop starts the next day (or resumes the current one).
  if (state.world.over || state.screen === 'shop') {
    if (state.world.day >= 7 && state.world.over) {
      state.screen = 'weekend';
      state.phase = 'idle';
      return;
    }
    if (state.world.over) {
      nextDay(state.world);
      startDay();
    } else {
      state.screen = 'play';
    }
  }
}

function shopClick(x, y) {
  // Rows are laid out from y=170 in drawShop; the Done button sits below.
  if (y > 728 && y < 764 && x > 480 && x < 800) {
    closeShop();
    return;
  }
  const rows = shopRows(state.tackle);
  let rowY = 170;
  let lastCat = '';
  for (let i = 0; i < rows.length; i++) {
    if (rows[i].category !== lastCat) {
      rowY += 26;
      lastCat = rows[i].category;
    }
    if (y >= rowY - 20 && y < rowY + 20) {
      state.shopSelected = i;
      shopBuySelected();
      return;
    }
    rowY += 48;
  }
}

function shopBuySelected() {
  const rows = shopRows(state.tackle);
  const row = rows[state.shopSelected];
  if (!row) return;
  const res = buyOrEquip(state.tackle, state.journal.coins, row.category, row.id);
  if (res.spent) state.journal.coins -= res.spent;
  state.shopMsg = res.reason;
  if (res.ok) audio.playCoins();
}

function restartWeek() {
  state.world = newWorld();
  state.journal = newJournal();
  state.tackle = newTackle();
  state.screen = 'title';
  state.phase = 'aim';
  state.hint = 'Click anywhere to begin Day 1 — Mossy Bend';
}

// ---------------------------------------------------------------- the loop

let last = performance.now();

function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  if (!state.frozen) {
    state.time += dt;
    update(dt);
  }
  draw();
  requestAnimationFrame(frame);
}

function update(dt) {
  const s = state;
  if (s.screen !== 'play') return;

  if (s.phase === 'aim') {
    chargeStep(s.cast, dt);
  } else if (s.phase === 'wait' || s.phase === 'bite') {
    if (s.cast.phase === 'flying') {
      if (flightStep(s.cast, dt)) landBobber();
    }
    rippleStep(s.cast, dt);
    if (s.bite && s.cast.phase === 'landed') {
      s.bite.timer -= dt;
      if (s.bite.timer <= 0) {
        if (s.bite.isBite) {
          // The bite window closed: the fish stole the bait.
          s.hint = 'Too slow — it took the bait and swam off. Cast again.';
          audio.playNibble();
          startCast();
        } else if (s.bite.nibblesLeft > 0) {
          s.bite.nibblesLeft -= 1;
          audio.playNibble();
          s.bite.timer = 0.7 + s.rng() * 0.9;
          s.bite.dipping = true;
          setTimeout(() => { if (s.bite) s.bite.dipping = false; }, 450);
        } else {
          s.bite.isBite = true;
          s.bite.timer = s.bite.window;
          s.phase = 'bite';
          audio.playBite();
          s.hint = 'A bite! Click now to set the hook!';
        }
      }
    }
  } else if (s.phase === 'fight') {
    rippleStep(s.cast, dt);
    if (s.fight) {
      s.fight.reeling = s.reelHeld;
      const event = fightStep(s.fight, s.fish, dt, s.tackle);
      if (event === 'click') audio.playReelClick();
      if (event === 'caught') resolveCatch();
      else if (event === 'snapped') loseFish('snapped');
      else if (event === 'escaped') loseFish('escaped');
    }
  } else if (s.phase === 'reveal') {
    if (s.reveal) s.reveal.progress = Math.min(1, s.reveal.progress + dt * 0.9);
  }
}

// ---------------------------------------------------------------- drawing

function draw() {
  const s = state;
  const t = s.time;
  ctx.clearRect(0, 0, CANVAS_W, CANVAS_H);

  if (s.screen === 'title') {
    render.drawTitle(ctx, s, t);
    return;
  }

  // The creek is behind every screen.
  render.drawBackground(ctx, spot(), s.world.sun, t);
  const tip = render.drawAngler(ctx, ANGLER_X, ANGLER_Y, s.cast.charging ? s.cast.power * 0.5 : 0, t);

  if (s.screen === 'play') {
    drawPlayScene(tip, t);
    render.drawHUD(ctx, s);
    if (s.phase === 'aim' && s.cast.charging) render.drawPowerMeter(ctx, s.cast.power);
    if (s.phase === 'fight' && s.fight && s.fish) render.drawTensionMeter(ctx, s.fight, s.fish);
  }

  if (s.screen === 'journal') render.drawJournal(ctx, s);
  if (s.screen === 'shop') {
    render.drawShop(ctx, s);
    // The Done button, just below the shop panel.
    ctx.fillStyle = '#3a7a3a';
    ctx.beginPath();
    ctx.roundRect(480, 728, 320, 36, 10);
    ctx.fill();
    ctx.fillStyle = '#f7f2e2';
    ctx.font = 'bold 17px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText(s.world.over ? `Done — start Day ${Math.min(7, s.world.day + 1)}` : 'Done — back to the creek', 640, 752);
  }
  if (s.screen === 'ledger') render.drawLedger(ctx, s);
  if (s.screen === 'weekend') render.drawWeekEnd(ctx, s);
  if (s.phase === 'reveal' && s.reveal) render.drawReveal(ctx, s, t);
}

function drawPlayScene(tip, t) {
  const s = state;
  const c = s.cast;

  if (c.phase === 'flying' || c.phase === 'landed') {
    const lp = { tipX: tip.tipX, tipY: tip.tipY, bx: c.bobberX, by: c.bobberY };
    const taut = s.phase === 'fight' || s.phase === 'bite';
    // The line, from the rod tip to the bobber (or to the fish, mid-fight).
    let endX = c.bobberX;
    let endY = c.bobberY;
    if (s.phase === 'fight' && s.fight && s.fish) {
      const fp = fightFishPos(s.fight, c.bobberX, c.bobberY, t);
      endX = fp.x;
      endY = fp.y;
      render.drawFish(ctx, s.fish.speciesId, fp.x, fp.y, 90 + s.fish.weightKg * 22, true, t, `fight${s.fish.speciesId}`);
    }
    render.drawLine(ctx, lp.tipX, lp.tipY, endX, endY, taut);
    // Ripples where the bobber sits.
    for (const r of c.ripples) {
      ctx.strokeStyle = `rgba(255,255,255,${Math.max(0, r.alpha)})`;
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.ellipse(r.x, r.y + 4, r.r, r.r * 0.32, 0, 0, Math.PI * 2);
      ctx.stroke();
    }
    // The bobber itself.
    const dipping = (s.phase === 'bite') || (s.bite && s.bite.dipping);
    render.drawBobber(ctx, c.bobberX, c.bobberY, dipping, t);
    // A shadow of the fish under the water while waiting.
    if ((s.phase === 'wait' || s.phase === 'bite') && s.fish) {
      const off = swimOffset(s.fish, t, 3);
      ctx.globalAlpha = 0.8;
      render.drawFish(ctx, s.fish.speciesId, c.bobberX + 30 + off.x, c.bobberY + 48 + off.y, 84, true, t, `wait${s.fish.speciesId}`);
      ctx.globalAlpha = 1;
    }
  } else {
    // Aiming: show where the cast will land.
    ctx.strokeStyle = 'rgba(60, 40, 20, 0.6)';
    ctx.lineWidth = 1.5;
    ctx.setLineDash([5, 5]);
    ctx.beginPath();
    ctx.arc(c.aimX, c.aimY, 14, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.fillStyle = 'rgba(60, 40, 20, 0.6)';
    ctx.font = '13px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText('aim here', c.aimX, c.aimY - 20);
  }
}

requestAnimationFrame(frame);
