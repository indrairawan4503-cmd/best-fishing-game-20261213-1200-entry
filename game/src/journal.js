// journal.js — one job: the catch journal and the day's ledger. Every catch
// is written down with its species, weight and worth, and the day ends with
// a ledger that says what the day was worth.

import { QUEST_BONUS } from './config.js';

/** A fresh journal for the whole week. */
export function newJournal() {
  return {
    catches: [], // { day, spot, speciesId, name, weightKg, value, quest }
    coins: 0,
    questDone: {}, // day -> true
    bestBySpecies: {}, // speciesId -> heaviest weightKg
  };
}

/** Write a catch into the journal; returns the coins it earned. */
export function logCatch(journal, fish, day, spotName, questDone) {
  const entry = {
    day,
    spot: spotName,
    speciesId: fish.speciesId,
    name: fish.name,
    weightKg: fish.weightKg,
    value: fish.value,
    quest: questDone,
  };
  journal.catches.push(entry);
  journal.coins += fish.value;
  if (questDone) {
    journal.coins += QUEST_BONUS;
    journal.questDone[day] = true;
  }
  const best = journal.bestBySpecies[fish.speciesId] || 0;
  if (fish.weightKg > best) journal.bestBySpecies[fish.speciesId] = fish.weightKg;
  return entry;
}

/** All catches from one day, in the order they were caught. */
export function dayCatches(journal, day) {
  return journal.catches.filter((c) => c.day === day);
}

/** What one day was worth: fish coins, quest bonus, and the total. */
export function dayLedger(journal, day) {
  const list = dayCatches(journal, day);
  const fishCoins = list.reduce((n, c) => n + c.value, 0);
  const questCoins = list.some((c) => c.quest) ? QUEST_BONUS : 0;
  return {
    count: list.length,
    fishCoins,
    questCoins,
    total: fishCoins + questCoins,
    biggest: list.reduce((b, c) => (c.weightKg > (b?.weightKg || 0) ? c : b), null),
  };
}

/** The week's running totals for the HUD and the final tally. */
export function weekTotals(journal) {
  return {
    catches: journal.catches.length,
    coins: journal.coins,
    species: Object.keys(journal.bestBySpecies).length,
    quests: Object.keys(journal.questDone).length,
  };
}
