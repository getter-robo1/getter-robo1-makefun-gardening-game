// soil.js — water, soil moisture and growth between days.
//
// Moisture is the memory of the garden: watering a bed raises it, every day
// dries it by the season's amount, and a crop only grows on a day its bed
// was damp enough. A bed left bone dry two days running wilts its crop, so
// the player must keep watering even the beds they planted days ago.

import { cropById, stageFor } from './crops.js';
import { seasonForDay } from './seasons.js';

export const WATER_AMOUNT = 45;
export const GROWTH_MOISTURE = 25;
export const LUSH_MOISTURE = 70;
export const WILT_DRY_DAYS = 2;

/** Water one bed: moisture rises, never above 100. Returns the new level. */
export function waterBed(bed) {
  bed.moisture = Math.min(100, bed.moisture + WATER_AMOUNT);
  return bed.moisture;
}

/** How much one watered day grows a crop: 2 when lush and in season, else 1. */
export function growthToday(bed, season) {
  if (!bed.cropId || bed.moisture < GROWTH_MOISTURE) return 0;
  const crop = cropById(bed.cropId);
  if (bed.moisture >= LUSH_MOISTURE && season.id === crop.favouriteSeason) return 2;
  return 1;
}

/**
 * End one day for a single bed: dry the soil, grow the crop if it was damp
 * enough, and wilt it after too many dry days in a row. Returns a short
 * note of what happened ('grew', 'wilted', 'dry' or '').
 */
export function advanceBed(bed, season) {
  if (!bed.cropId) {
    bed.moisture = Math.max(0, bed.moisture - season.dry);
    bed.dryDays = 0;
    return '';
  }
  const grew = growthToday(bed, season);
  bed.wateredDays += grew;
  if (bed.moisture < GROWTH_MOISTURE) {
    bed.dryDays += 1;
  } else {
    bed.dryDays = 0;
  }
  bed.moisture = Math.max(0, bed.moisture - season.dry);
  if (bed.dryDays >= WILT_DRY_DAYS && !bed.wilted) {
    bed.wilted = true;
    return 'wilted';
  }
  return grew > 0 ? 'grew' : 'dry';
}

/** Growth stage (0-4) of the crop in a bed, or -1 when the bed is empty. */
export function bedStage(bed) {
  if (!bed.cropId) return -1;
  return stageFor(cropById(bed.cropId), bed.wateredDays);
}

/** True when the crop in a bed is ripe and ready to harvest. */
export function bedIsRipe(bed) {
  return bed.cropId !== null && !bed.wilted && bedStage(bed) >= 4;
}

/** Advance the whole garden one day; returns the notes for the day summary. */
export function advanceGarden(state) {
  const season = seasonForDay(state.day);
  const notes = { grew: 0, wilted: 0, dry: 0 };
  for (const bed of state.beds) {
    const note = advanceBed(bed, season);
    if (note === 'grew') notes.grew += 1;
    else if (note === 'wilted') notes.wilted += 1;
    else if (note === 'dry') notes.dry += 1;
  }
  return notes;
}
