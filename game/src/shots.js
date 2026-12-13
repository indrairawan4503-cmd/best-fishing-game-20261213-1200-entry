// shots.js — one job: stage deterministic scenes for screenshots.
// `?shot=cover|fight|catch|shop&seed=N` freezes the game in one readable
// frame: the same seed always stages the same scene.

import { SPECIES, SPOTS } from './config.js';
import { newWorld, currentSpot } from './world.js';
import { newJournal, logCatch } from './journal.js';
import { newTackle } from './shop.js';
import { newCast } from './casting.js';
import { newFight } from './fight.js';
import { mulberry32, range } from './random.js';

/**
 * Stage one of the four screenshot scenes into `state`. Returns the shot
 * name, or null when `params` names no shot. The game is frozen afterwards:
 * the frame renders from this fixed state, so every capture matches.
 */
export function stageShot(state, params) {
  const shot = params.get('shot');
  if (!shot) return null;
  const seed = parseInt(params.get('seed') || '7', 10) || 7;
  const rng = mulberry32(seed);
  state.frozen = true;
  state.shot = shot;

  if (shot === 'cover') {
    // The cast is in, the line is in the water, and a fish is biting.
    state.screen = 'play';
    state.world = newWorld();
    state.journal = newJournal();
    state.tackle = newTackle();
    // A morning already fished: three catches and some coins on the HUD.
    seedJournal(state, rng, 3);
    state.cast = newCast();
    state.cast.phase = 'landed';
    state.cast.bobberX = 760;
    state.cast.bobberY = 430;
    // The fish on the end of the line: a bluegill, the day's quest fish.
    state.fish = {
      speciesId: 'bluegill', name: 'Bluegill',
      weightKg: 0.34, value: 3, stamina: 59, maxStamina: 59, pull: 0.72,
      depth: 60, x: 790, y: 478, nibbles: 1,
    };
    state.phase = 'bite';
    state.bite = { timer: 0.55, nibblesLeft: 0, isBite: true, window: 0.9 };
    state.hint = 'A bite! Click now to set the hook!';
    state.time = 12.4;
    return 'cover';
  }

  if (shot === 'fight') {
    // Mid-fight: the line is taut, the tension needle sits in the green,
    // and the bass is visible on the end of the line.
    state.screen = 'play';
    state.world = newWorld();
    state.world.day = 4;
    state.world.castsUsed = 2;
    state.world.sun = 0.33;
    state.journal = newJournal();
    state.tackle = newTackle();
    seedJournal(state, rng, 2);
    state.cast = newCast();
    state.cast.phase = 'landed';
    state.cast.bobberX = 820;
    state.cast.bobberY = 470;
    const fish = {
      speciesId: 'bass', name: 'Largemouth Bass',
      weightKg: 1.85, value: 26, stamina: 142, maxStamina: 142, pull: 1.25,
      depth: 60, x: 820, y: 500, nibbles: 2,
    };
    state.fish = fish;
    state.fight = newFight(fish);
    state.fight.tension = 58;
    state.fight.distance = 150;
    state.fight.stamina = 86;
    state.fight.reeling = true;
    state.phase = 'fight';
    state.hint = 'Hold to reel — keep the tension in the green!';
    state.time = 23.7;
    return 'fight';
  }

  if (shot === 'catch') {
    // The weigh-in: a rainbow trout on the scale, weight counted up,
    // species and value shown, catch counter incremented.
    state.screen = 'play';
    state.world = newWorld();
    state.world.day = 5;
    state.world.castsUsed = 3;
    state.world.sun = 0.5;
    state.journal = newJournal();
    state.tackle = newTackle();
    seedJournal(state, rng, 4);
    const fish = {
      speciesId: 'trout', name: 'Rainbow Trout',
      weightKg: 1.62, value: 29, stamina: 129, maxStamina: 129, pull: 1.17,
      depth: 80, x: 0, y: 0, nibbles: 2,
    };
    state.fish = fish;
    state.phase = 'reveal';
    state.reveal = { fish, progress: 1, questDone: true };
    state.hint = 'A fine catch! Click anywhere to keep fishing.';
    state.time = 31.2;
    return 'catch';
  }

  if (shot === 'shop') {
    // The tackle shop over the journal: the day's catches and what the
    // day was worth, with the shop open beside them.
    state.screen = 'shop';
    state.world = newWorld();
    state.world.day = 3;
    state.world.castsUsed = 6;
    state.world.sun = 1;
    state.journal = newJournal();
    state.tackle = newTackle();
    seedJournal(state, rng, 5);
    state.shopSelected = 4; // the Brass Reel row
    state.shopMsg = 'Brass Reel — tension rises 25% slower. A fine upgrade.';
    state.phase = 'idle';
    state.hint = 'Spend the day\'s coins before tomorrow\'s spot.';
    state.time = 48.9;
    return 'shop';
  }

  return null;
}

/** Fill the journal with `n` deterministic catches from earlier days. */
function seedJournal(state, rng, n) {
  const days = [1, 1, 2, 2, 3, 3];
  const pool = ['chub', 'bluegill', 'perch', 'pumpkinseed', 'bass'];
  for (let i = 0; i < n; i++) {
    const id = pool[Math.floor(rng() * pool.length)];
    const s = SPECIES[id];
    const fish = {
      speciesId: id, name: s.name,
      weightKg: range(rng, s.minW, s.maxW), value: 0,
      stamina: 60, maxStamina: 60, pull: 1, depth: 60, x: 0, y: 0, nibbles: 1,
    };
    fish.value = Math.max(1, Math.round(fish.weightKg * s.valuePerKg));
    const day = days[i] || 1;
    const spot = SPOTS[day - 1];
    logCatch(state.journal, fish, day, spot.name, false);
  }
}
