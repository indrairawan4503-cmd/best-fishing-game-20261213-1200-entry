// shop.js — one job: the tackle shop. What is for sale, what the angler
// already owns, and what a purchase costs.

import { TACKLE } from './config.js';

/** A fresh tackle box: the free starter gear. */
export function newTackle() {
  return { rods: 'willow', reels: 'hand', baits: 'worm', owned: ['willow', 'hand', 'worm'] };
}

/** Every shop row: category, item, price, owned?, equipped? */
export function shopRows(tackle) {
  const rows = [];
  for (const [category, items] of Object.entries(TACKLE)) {
    for (const item of items) {
      rows.push({
        category,
        ...item,
        owned: tackle.owned.includes(item.id),
        equipped: tackle[category] === item.id,
      });
    }
  }
  return rows;
}

/**
 * Buy (or equip) an item. Returns { ok, reason } — a purchase spends coins,
 * an owned item just equips. Never spends what the angler does not have.
 */
export function buyOrEquip(tackle, coins, category, id) {
  const item = TACKLE[category].find((i) => i.id === id);
  if (!item) return { ok: false, reason: 'No such tackle.' };
  if (tackle.owned.includes(id)) {
    tackle[category] = id;
    return { ok: true, reason: `${item.name} equipped.` };
  }
  if (coins < item.price) return { ok: false, reason: 'Not enough coins for that one.' };
  tackle.owned.push(id);
  tackle[category] = id;
  return { ok: true, reason: `${item.name} bought and equipped.`, spent: item.price };
}

/** A one-line summary of the current gear, for the HUD. */
export function gearSummary(tackle) {
  const rod = TACKLE.rods.find((r) => r.id === tackle.rods).name;
  const reel = TACKLE.reels.find((r) => r.id === tackle.reels).name;
  const bait = TACKLE.baits.find((b) => b.id === tackle.baits).name;
  return `${rod} · ${reel} · ${bait}`;
}
