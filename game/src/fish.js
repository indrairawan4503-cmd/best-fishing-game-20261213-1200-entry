// fish.js — one job: what a fish is and how it behaves under the water.
// Species come from config.js; this file rolls a fish, swims it, and lets
// it nibble, bite and fight.

import { SPECIES } from './config.js';
import { pick, range } from './random.js';

/**
 * Roll a fish for a spot: mostly the spot's own pool, sometimes the quest
 * species slips in. Returns { speciesId, weightKg, value, stamina, ... }.
 */
export function rollFish(rng, spot, tackle) {
  let pool = [...spot.fish];
  // A better bait tempts bigger water: a small chance of a rare visitor.
  if (tackle.baits === 'minnow' && rng() < 0.18) pool.push('koi');
  if (tackle.baits === 'cricket' && rng() < 0.1) pool.push('trout');
  const speciesId = pick(rng, pool);
  const s = SPECIES[speciesId];
  const weightKg = range(rng, s.minW, s.maxW);
  const value = Math.max(1, Math.round(weightKg * s.valuePerKg));
  return {
    speciesId,
    name: s.name,
    weightKg,
    value,
    // Bigger fish fight longer: stamina scales with weight.
    stamina: 40 + weightKg * 55,
    maxStamina: 40 + weightKg * 55,
    // How hard the fish pulls: heavier fish pull harder.
    pull: 0.6 + weightKg * 0.35,
    // Depth it swims at, in canvas pixels below the waterline.
    depth: range(rng, 30, 130),
    // Where it is, horizontally, when the fight starts.
    x: 0,
    y: 0,
    // Nibble count before the real bite: patient fish nibble more.
    nibbles: 1 + Math.floor(rng() * 3),
  };
}

/** The fish's swim offset at time `t` (seconds), for the idle water view. */
export function swimOffset(fish, t, seed) {
  const wobble = Math.sin(t * 1.4 + seed * 2.1) * 14;
  const bob = Math.sin(t * 2.3 + seed * 4.7) * 4;
  return { x: wobble, y: bob };
}

/**
 * How long until the first nibble, in seconds. Better bait shortens it;
 * deeper spots take a touch longer.
 */
export function biteDelaySeconds(rng, spot, tackle) {
  const base = spot.depth === 'deep' ? 2.6 : 1.8;
  const baitBonus = tackle.baits === 'cricket' ? 0.35 : tackle.baits === 'minnow' ? 0.7 : 0;
  const delay = base * (1 - baitBonus * 0.5) + rng() * 2.2;
  return Math.max(0.9, delay);
}

/** Does this catch complete the day's quest? */
export function completesQuest(fish, spot) {
  if (!spot || !spot.quest) return false;
  if (fish.speciesId !== spot.quest.species) return false;
  if (fish.speciesId === 'koi' || fish.speciesId === 'mossback') return true;
  const minW = { bluegill: 0.3, perch: 0.45, pumpkinseed: 0.25, bass: 1.2, trout: 1.5 }[fish.speciesId] || 0;
  return fish.weightKg >= minW;
}
