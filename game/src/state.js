// state.js — the whole game state in one plain object.
//
// Twelve beds (4 columns x 3 rows). A bed holds either nothing or one crop
// plus its watered-days count, its moisture (0-100, carried between days)
// and how many dry days in a row it has suffered. The player also carries
// coins, seed counts, a harvest basket, the day, and the daily goal.

import { CROPS } from './crops.js';

export const BED_COUNT = 12;
export const BED_COLUMNS = 4;
export const STARTING_COINS = 40;
export const DAILY_GOAL_COINS = 30;
export const GOAL_BONUS_COINS = 10;

/** One empty bed: no crop, damp fresh soil, no dry streak. */
export function emptyBed() {
  return { cropId: null, wateredDays: 0, moisture: 55, dryDays: 0, wilted: false };
}

/** A fresh game: twelve empty beds, a starter purse, a few seeds of each. */
export function newGameState() {
  return {
    day: 1,
    coins: STARTING_COINS,
    seeds: Object.fromEntries(CROPS.map((crop) => [crop.id, 3])),
    basket: Object.fromEntries(CROPS.map((crop) => [crop.id, 0])),
    beds: Array.from({ length: BED_COUNT }, () => emptyBed()),
    earnedToday: 0,
    goalMetToday: false,
    stars: 0,
    harvests: 0,
    tool: 'can',
    selectedSeed: 'kilat',
    message: 'Selamat datang di Kebun Empat Musim! Pilih benih, klik bedengan untuk menanam.',
  };
}

/** Coins the player still needs to meet today's goal. */
export function goalRemaining(state) {
  return Math.max(0, DAILY_GOAL_COINS - state.earnedToday);
}

/** Total crops harvested so far, across all kinds. */
export function basketTotal(state) {
  return Object.values(state.basket).reduce((sum, count) => sum + count, 0);
}
