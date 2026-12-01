// actions.js — what the player does: plant, water, harvest, clear, end day.
//
// Every action answers at once: planting, watering and harvesting change the
// bed immediately and pay out immediately, and ending the day applies one
// clean overnight step (dry, grow, wilt) and opens the next morning with a
// fresh goal. Actions return true when they did something, false with a
// message when they could not.

import { cropById, sellPriceFor } from './crops.js';
import { advanceGarden, bedIsRipe, bedStage, waterBed } from './soil.js';
import { seasonForDay } from './seasons.js';
import { DAILY_GOAL_COINS, GOAL_BONUS_COINS } from './state.js';

/** Plant the selected seed in an empty bed. Spends one seed and its cost. */
export function plantSeed(state, bedIndex, cropId) {
  const bed = state.beds[bedIndex];
  const crop = cropById(cropId);
  if (!bed || !crop) return fail(state, 'Tidak ada bedengan itu.');
  if (bed.cropId) return fail(state, 'Bedengan sudah ditanami.');
  if (bed.wilted) return fail(state, 'Bersihkan dulu tanaman layu itu (klik dengan sekop).');
  if (state.seeds[cropId] <= 0) return fail(state, `Benih ${crop.name} habis — beli lagi di toko benih.`);
  if (state.coins < crop.seedCost) return fail(state, `Koin kurang: benih ${crop.name} seharga ${crop.seedCost} koin.`);
  state.seeds[cropId] -= 1;
  state.coins -= crop.seedCost;
  bed.cropId = cropId;
  bed.wateredDays = 0;
  bed.dryDays = 0;
  bed.wilted = false;
  state.message = `${crop.name} ditanam! Siram supaya tumbuh.`;
  return true;
}

/** Water one bed with the watering can. */
export function waterPlot(state, bedIndex) {
  const bed = state.beds[bedIndex];
  if (!bed) return fail(state, 'Tidak ada bedengan itu.');
  if (!bed.cropId) return fail(state, 'Tidak ada tanaman di sini — tanam dulu.');
  if (bed.wilted) return fail(state, 'Tanaman sudah layu; bersihkan dengan sekop.');
  const level = waterBed(bed);
  const crop = cropById(bed.cropId);
  state.message = `${crop.name} disiram — kelembapan tanah ${level}%.`;
  return true;
}

/** Harvest a ripe crop: it goes to the basket and pays coins at once. */
export function harvestPlot(state, bedIndex) {
  const bed = state.beds[bedIndex];
  if (!bed) return fail(state, 'Tidak ada bedengan itu.');
  if (!bed.cropId) return fail(state, 'Tidak ada yang bisa dipanen di sini.');
  if (bed.wilted) return fail(state, 'Tanaman layu tidak bisa dipanen; bersihkan dengan sekop.');
  if (!bedIsRipe(bed)) {
    const stage = bedStage(bed);
    return fail(state, `Belum matang — masih tahap ${stage} dari 4. Siram dan tunggu.`);
  }
  const crop = cropById(bed.cropId);
  const season = seasonForDay(state.day);
  const price = sellPriceFor(crop, season.id);
  state.coins += price;
  state.earnedToday += price;
  state.basket[crop.id] += 1;
  state.harvests += 1;
  bed.cropId = null;
  bed.wateredDays = 0;
  bed.dryDays = 0;
  bed.moisture = 55;
  const bonus = season.id === crop.favouriteSeason ? ' (harga musim ganda!)' : '';
  state.message = `${crop.name} dipanen! +${price} koin${bonus}`;
  checkDailyGoal(state);
  return true;
}

/** Clear a wilted crop with the shovel, freeing the bed. */
export function clearPlot(state, bedIndex) {
  const bed = state.beds[bedIndex];
  if (!bed) return fail(state, 'Tidak ada bedengan itu.');
  if (!bed.wilted) return fail(state, 'Tidak ada yang perlu dibersihkan di sini.');
  bed.cropId = null;
  bed.wateredDays = 0;
  bed.dryDays = 0;
  bed.wilted = false;
  bed.moisture = 55;
  state.message = 'Bedengan dibersihkan — siap ditanami lagi.';
  return true;
}

/** Buy one seed of a crop from the seed shop (costs coins). */
export function buySeed(state, cropId) {
  const crop = cropById(cropId);
  if (!crop) return fail(state, 'Tidak ada benih itu.');
  if (state.coins < crop.seedCost) return fail(state, `Koin kurang: benih ${crop.name} seharga ${crop.seedCost} koin.`);
  state.coins -= crop.seedCost;
  state.seeds[cropId] += 1;
  state.message = `Beli 1 benih ${crop.name} (${crop.seedCost} koin).`;
  return true;
}

/**
 * End the day: the garden dries and grows overnight, the day counter moves,
 * and a fresh daily goal begins. Meeting the goal pays a bonus at once.
 */
export function endDay(state) {
  const notes = advanceGarden(state);
  state.day += 1;
  const met = state.earnedToday >= DAILY_GOAL_COINS;
  if (met && !state.goalMetToday) {
    state.coins += GOAL_BONUS_COINS;
    state.stars += 1;
  }
  const parts = [`Hari ${state.day} dimulai.`];
  if (notes.grew > 0) parts.push(`${notes.grew} tanaman tumbuh.`);
  if (notes.wilted > 0) parts.push(`${notes.wilted} tanaman layu karena kering!`);
  if (met) parts.push(`Target harian tercapai! Bonus +${GOAL_BONUS_COINS} koin.`);
  state.earnedToday = 0;
  state.goalMetToday = false;
  state.message = parts.join(' ');
  return notes;
}

/** Set the daily-goal flag when the day's earnings reach the target. */
export function checkDailyGoal(state) {
  if (state.earnedToday >= DAILY_GOAL_COINS && !state.goalMetToday) {
    state.goalMetToday = true;
    state.message += ` Target harian ${DAILY_GOAL_COINS} koin tercapai!`;
  }
}

function fail(state, message) {
  state.message = message;
  return false;
}
