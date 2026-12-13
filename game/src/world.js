// world.js — one job: the week itself. Which day it is, which spot that
// means, how far the sun has travelled, and when the day is over.

import { SPOTS, CASTS_PER_DAY } from './config.js';

/** A fresh week: day 1, morning light, no casts yet. */
export function newWorld() {
  return {
    day: 1,
    castsUsed: 0,
    sun: 0, // 0 = dawn, 1 = dusk; creeps forward with every cast
    over: false,
  };
}

/** The spot for the current day. */
export function currentSpot(world) {
  return SPOTS[world.day - 1];
}

/** How many casts are left today. */
export function castsLeft(world) {
  return CASTS_PER_DAY - world.castsUsed;
}

/** Spend one cast; the sun moves a sixth of the way toward dusk. */
export function spendCast(world) {
  world.castsUsed += 1;
  world.sun = Math.min(1, world.castsUsed / CASTS_PER_DAY);
  if (world.castsUsed >= CASTS_PER_DAY) world.over = true;
}

/** Move to the next day, or finish the week. Returns false on day 7's end. */
export function nextDay(world) {
  if (world.day >= 7) {
    world.over = true;
    return false;
  }
  world.day += 1;
  world.castsUsed = 0;
  world.sun = 0;
  world.over = false;
  return true;
}

/** The time-of-day label the sky wears: dawn, morning, afternoon, dusk. */
export function timeLabel(world) {
  if (world.sun < 0.25) return 'Dawn';
  if (world.sun < 0.55) return 'Morning';
  if (world.sun < 0.85) return 'Afternoon';
  return 'Dusk';
}
