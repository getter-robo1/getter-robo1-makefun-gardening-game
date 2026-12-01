// shots.js — fixed demo states for the screenshots.
//
// ?shot=cover (and the other names below) starts the game from a preset
// instead of a fresh garden, so every screenshot shows the complete game at
// a glance: beds with crops at several stages of growth, the watering can in
// hand, the seed and harvest inventory, and the season calendar on screen.
// The presets are deterministic — no randomness — so a screenshot can be
// retaken exactly. Playing normally never touches these presets.

import { CROPS } from './crops.js';
import { emptyBed } from './state.js';

/**
 * Build one bed for a preset: crop id, watered days (sets its stage),
 * moisture and whether it is wilted.
 */
function presetBed(cropId, wateredDays, moisture, wilted = false) {
  const bed = emptyBed();
  bed.cropId = cropId;
  bed.wateredDays = wateredDays;
  bed.moisture = moisture;
  bed.wilted = wilted;
  return bed;
}

export const SHOT_PRESETS = {
  // Cover: Spring day 5, every stage visible, several ripe crops, can in hand.
  cover: {
    day: 5,
    coins: 86,
    earnedToday: 22,
    seeds: { kilat: 4, tomat: 3, cabai: 2, wortel: 3, labu: 1, kubis: 2 },
    basket: { kilat: 3, tomat: 2, cabai: 0, wortel: 1, labu: 0, kubis: 0 },
    harvests: 6,
    stars: 1,
    message: 'Musim Semi, hari ke-5 — bedengan penuh di semua tahap tumbuh!',
    beds: [
      presetBed('kilat', 2, 82), presetBed('tomat', 2, 64), presetBed('wortel', 3, 71), presetBed('labu', 4, 58),
      presetBed('kilat', 1, 90), presetBed('cabai', 3, 66), presetBed('tomat', 3, 78), presetBed('wortel', 1, 44),
      presetBed('kubis', 2, 60), presetBed('labu', 1, 85), presetBed('cabai', 4, 70), presetBed('kilat', 0, 52),
    ],
  },
  // Summer growth: young and mature plants, some beds thirsty.
  growth: {
    day: 11,
    coins: 64,
    earnedToday: 14,
    seeds: { kilat: 2, tomat: 5, cabai: 4, wortel: 1, labu: 2, kubis: 0 },
    basket: { kilat: 5, tomat: 1, cabai: 1, wortel: 2, labu: 0, kubis: 0 },
    harvests: 9,
    stars: 2,
    message: 'Musim Panas terik — tanah cepat kering, siram lebih sering!',
    beds: [
      presetBed('tomat', 1, 38), presetBed('cabai', 2, 30), presetBed('tomat', 3, 72), presetBed('kilat', 2, 80),
      presetBed('cabai', 1, 24), presetBed('labu', 2, 55), presetBed('tomat', 2, 62), presetBed('wortel', 2, 41),
      presetBed('kilat', 1, 88), presetBed('cabai', 3, 68), presetBed('labu', 3, 50), presetBed('tomat', 0, 76),
    ],
  },
  // Autumn harvest: ripe pumpkins and carrots, a full basket.
  harvest: {
    day: 19,
    coins: 142,
    earnedToday: 48,
    seeds: { kilat: 1, tomat: 0, cabai: 1, wortel: 4, labu: 3, kubis: 1 },
    basket: { kilat: 6, tomat: 4, cabai: 2, wortel: 5, labu: 2, kubis: 0 },
    harvests: 19,
    stars: 4,
    message: 'Musim Gugur — Labu Bulan matang, harga musim ganda!',
    beds: [
      presetBed('labu', 5, 66), presetBed('wortel', 3, 74), presetBed('labu', 4, 60), presetBed('wortel', 3, 58),
      presetBed('kubis', 2, 52), presetBed('labu', 5, 70), presetBed('wortel', 2, 46), presetBed('kilat', 2, 80),
      presetBed('labu', 3, 62), presetBed('wortel', 3, 68), presetBed('cabai', 2, 40, true), presetBed('wortel', 1, 84),
    ],
  },
  // Winter: snow cabbage thriving while other beds rest under snow.
  winter: {
    day: 24,
    coins: 118,
    earnedToday: 20,
    seeds: { kilat: 0, tomat: 0, cabai: 0, wortel: 2, labu: 0, kubis: 5 },
    basket: { kilat: 8, tomat: 6, cabai: 3, wortel: 7, labu: 3, kubis: 2 },
    harvests: 29,
    stars: 5,
    message: 'Musim Dingin — hanya Kubis Salju yang betah di salju.',
    beds: [
      presetBed('kubis', 4, 70), presetBed('kubis', 2, 58), presetBed('kubis', 3, 64), presetBed('wortel', 1, 42),
      presetBed('kubis', 1, 76), presetBed('kubis', 4, 68), presetBed('kubis', 2, 60), presetBed('kubis', 3, 72),
      presetBed('kubis', 0, 80), presetBed('wortel', 2, 50), presetBed('kubis', 4, 66), presetBed('kubis', 1, 74),
    ],
  },
};

/** Apply a named preset to a fresh state; returns false for an unknown name. */
export function applyShotPreset(state, name) {
  const preset = SHOT_PRESETS[name];
  if (!preset) return false;
  state.day = preset.day;
  state.coins = preset.coins;
  state.earnedToday = preset.earnedToday;
  state.harvests = preset.harvests;
  state.stars = preset.stars;
  state.message = preset.message;
  state.goalMetToday = preset.earnedToday >= 30;
  for (const crop of CROPS) {
    state.seeds[crop.id] = preset.seeds[crop.id] ?? 0;
    state.basket[crop.id] = preset.basket[crop.id] ?? 0;
  }
  state.beds = preset.beds.map((bed) => ({ ...bed }));
  state.tool = 'can';
  state.selectedSeed = 'tomat';
  return true;
}
