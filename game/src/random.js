// random.js — one job: a small seeded random number generator so a staged
// screenshot (and a replayed day) always plays out the same way.

/** mulberry32: a tiny deterministic PRNG. `seed` is any integer. */
export function mulberry32(seed) {
  let a = seed >>> 0;
  return function next() {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** A stable hash of a string, for per-element jitter that never flickers. */
export function hashString(s) {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

/** Deterministic jitter in [-amount, +amount] for one named element. */
export function jitterFor(name, amount) {
  const r = mulberry32(hashString(name));
  return (r() * 2 - 1) * amount;
}

/** Pick one entry of `list` with the given rng. */
export function pick(rng, list) {
  return list[Math.floor(rng() * list.length)];
}

/** A number in [min, max) from the given rng. */
export function range(rng, min, max) {
  return min + rng() * (max - min);
}
