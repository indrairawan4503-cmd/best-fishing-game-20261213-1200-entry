// casting.js — one job: the cast. Aim with the mouse, hold to charge the
// power meter, release to send the bobber arcing into the creek.

import { ANGLER_X, ANGLER_Y, WATER_TOP } from './config.js';

/** A fresh cast state. */
export function newCast() {
  return {
    phase: 'aim', // aim | charging | flying | landed
    aimX: 640,
    aimY: 420,
    power: 0,
    charging: false,
    // The bobber's flight, once released.
    flight: null, // { x0, y0, x1, y1, t, dur }
    bobberX: 0,
    bobberY: 0,
    // Ripples left behind where the bobber landed.
    ripples: [],
  };
}

/** Point the cast at the mouse. */
export function aimAt(cast, x, y) {
  cast.aimX = Math.max(ANGLER_X + 60, Math.min(1220, x));
  cast.aimY = Math.max(WATER_TOP + 30, Math.min(740, y));
}

/** Hold to charge: power rises and falls like a breathing rod. */
export function chargeStep(cast, dt) {
  if (!cast.charging) return;
  cast.power += dt * 1.6;
  if (cast.power > 1) cast.power = 1;
}

/** Release the cast: the bobber flies in an arc toward the aim point. */
export function releaseCast(cast, tackle) {
  const rodBonus = tackle.rods === 'bamboo' ? 25 : tackle.rods === 'angler' ? 55 : 0;
  // Power stretches the cast; the rod adds flat distance.
  const reach = 0.55 + cast.power * 0.45;
  const targetX = ANGLER_X + (cast.aimX - ANGLER_X) * reach + rodBonus;
  const targetY = cast.aimY;
  cast.flight = {
    x0: ANGLER_X + 30, y0: ANGLER_Y - 40,
    x1: Math.min(1220, targetX), y1: targetY,
    t: 0, dur: 0.55 + cast.power * 0.35,
  };
  cast.phase = 'flying';
  cast.charging = false;
  cast.power = 0;
}

/** Advance the bobber's flight; returns true the frame it lands. */
export function flightStep(cast, dt) {
  if (cast.phase !== 'flying' || !cast.flight) return false;
  const f = cast.flight;
  f.t += dt / f.dur;
  if (f.t >= 1) {
    f.t = 1;
    cast.bobberX = f.x1;
    cast.bobberY = f.y1;
    cast.phase = 'landed';
    cast.ripples.push({ x: f.x1, y: f.y1, r: 6, alpha: 0.8 });
    return true;
  }
  // A simple arc: lerp across, peak in the middle.
  const t = f.t;
  cast.bobberX = f.x0 + (f.x1 - f.x0) * t;
  const arc = Math.sin(t * Math.PI) * 130;
  cast.bobberY = f.y0 + (f.y1 - f.y0) * t - arc;
  return false;
}

/** Grow and fade the landing ripples. */
export function rippleStep(cast, dt) {
  for (const r of cast.ripples) {
    r.r += dt * 42;
    r.alpha -= dt * 0.9;
  }
  cast.ripples = cast.ripples.filter((r) => r.alpha > 0);
}

/** The line's sag: a curve from the rod tip to the bobber. */
export function linePoints(cast) {
  const tipX = ANGLER_X + 34;
  const tipY = ANGLER_Y - 46;
  const bx = cast.bobberX;
  const by = cast.bobberY;
  const midX = (tipX + bx) / 2;
  const midY = Math.max(tipY, (tipY + by) / 2) + 26;
  return { tipX, tipY, midX, midY, bx, by };
}
