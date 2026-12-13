// fight.js — one job: the fish fight. Reeling is reading, not mashing:
// hold to wind the line in, let go to slacken it, and keep the tension
// inside the green zone while the fish tires.

import { FIGHT } from './config.js';

/** A fresh fight for one hooked fish. */
export function newFight(fish) {
  return {
    tension: 45,
    distance: 130, // how far the fish is from the angler, in pixels
    stamina: fish.stamina,
    maxStamina: fish.maxStamina,
    fishX: fish.x,
    fishY: fish.y,
    reeling: false,
    // The fish's mood: 1 = running away, -1 = coming toward you.
    run: 1,
    runTimer: 0,
    outcome: null, // 'caught' | 'snapped' | 'escaped' | null
    reelClickTimer: 0,
  };
}

/**
 * Advance one frame of the fight. `dt` is seconds. Returns an event name
 * ('caught' | 'snapped' | 'escaped' | 'click' | null) for sound and state.
 */
export function fightStep(fight, fish, dt, tackle) {
  if (fight.outcome) return fight.outcome;
  const ease = tackle.reels === 'brass' ? 0.25 : tackle.reels === 'silver' ? 0.5 : 0;

  // The fish changes its mind every second or two.
  fight.runTimer -= dt;
  if (fight.runTimer <= 0) {
    fight.run = Math.random() < 0.55 ? 1 : -1;
    fight.runTimer = 0.8 + Math.random() * 1.4;
  }

  // Tension: reeling winds it up, the fish's pull winds it up too, and
  // slack lets it fall. A good reel slows the rise.
  if (fight.reeling) {
    fight.tension += dt * 34 * (1 - ease);
    fight.stamina -= dt * 26;
    fight.distance -= dt * FIGHT.reelSpeed * 0.6;
    fight.reelClickTimer -= dt;
    if (fight.reelClickTimer <= 0) {
      fight.reelClickTimer = 0.09;
      if (fight.tension < FIGHT.snapAt) return 'click';
    }
  } else {
    fight.tension -= dt * 30;
  }
  if (fight.run === 1) {
    fight.tension += dt * FIGHT.fishPull * fish.pull * 0.35;
    fight.distance += dt * 46 * fish.pull;
  } else {
    fight.distance -= dt * 22;
  }
  fight.tension = Math.max(0, Math.min(115, fight.tension));
  fight.distance = Math.max(30, fight.distance);

  // The fish tires a little whenever the tension sits in the green zone:
  // reading the meter beats mashing the button.
  if (fight.tension >= FIGHT.greenLow && fight.tension <= FIGHT.greenHigh) {
    fight.stamina -= dt * 14;
  }

  if (fight.tension >= FIGHT.snapAt) {
    fight.outcome = 'snapped';
    return 'snapped';
  }
  if (fight.distance >= FIGHT.escapeDistance) {
    fight.outcome = 'escaped';
    return 'escaped';
  }
  if (fight.stamina <= 0) {
    fight.outcome = 'caught';
    return 'caught';
  }
  return null;
}

/** Where the fish is drawn during the fight: it lunges and dives. */
export function fightFishPos(fight, bobberX, bobberY, t) {
  const surge = Math.sin(t * 5.2) * 9 * (fight.run === 1 ? 1 : -1);
  const dive = Math.sin(t * 3.1 + 1.2) * 12;
  return {
    x: bobberX + surge + (fight.distance - 130) * 0.35,
    y: Math.min(730, bobberY + 34 + dive),
  };
}
