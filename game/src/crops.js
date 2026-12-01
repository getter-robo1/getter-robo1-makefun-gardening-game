// crops.js — the six crops of Kebun Empat Musim.
//
// Every crop is an original name with its own schedule: how many watered days
// it needs to ripen, what its seeds cost, what its harvest sells for, and
// which season rewards it (double sell price in its favourite season, slow
// growth outside it). Fast crops pay little but often; slow crops pay a lot
// but tie a bed up for most of a season — the choice between them is the game.

export const GROWTH_STAGES = ['seed', 'sprout', 'young', 'mature', 'ripe'];

/** Days of watered growth a crop needs to reach each stage (index = stage). */
export const STAGE_DAYS = [0, 1, 2, 3, 5];

export const CROPS = [
  {
    id: 'kilat',
    name: 'Kecambah Kilat',
    short: 'Kilat',
    daysToRipe: 2,
    seedCost: 3,
    sellPrice: 8,
    favouriteSeason: 'spring',
    leaf: '#7ec850',
    fruit: '#ffd94d',
    blurb: 'Panen kilat: murah, cepat, untung kecil.',
  },
  {
    id: 'tomat',
    name: 'Tomat Senja',
    short: 'Tomat',
    daysToRipe: 3,
    seedCost: 5,
    sellPrice: 14,
    favouriteSeason: 'summer',
    leaf: '#3f9e4d',
    fruit: '#e5484d',
    blurb: 'Buah merah bulat; suka panas terik.',
  },
  {
    id: 'cabai',
    name: 'Cabai Api',
    short: 'Cabai',
    daysToRipe: 4,
    seedCost: 6,
    sellPrice: 18,
    favouriteSeason: 'summer',
    leaf: '#2f7d3a',
    fruit: '#ff5a1f',
    blurb: 'Pedas dan mahal; butuh siram rajin.',
  },
  {
    id: 'wortel',
    name: 'Wortel Jingga',
    short: 'Wortel',
    daysToRipe: 3,
    seedCost: 4,
    sellPrice: 12,
    favouriteSeason: 'autumn',
    leaf: '#4da34d',
    fruit: '#ff8c2e',
    blurb: 'Akar manis; tumbuh tenang di musim gugur.',
  },
  {
    id: 'labu',
    name: 'Labu Bulan',
    short: 'Labu',
    daysToRipe: 5,
    seedCost: 8,
    sellPrice: 26,
    favouriteSeason: 'autumn',
    leaf: '#2e7d32',
    fruit: '#ff9f1c',
    blurb: 'Paling lama, paling mahal; raja musim gugur.',
  },
  {
    id: 'kubis',
    name: 'Kubis Salju',
    short: 'Kubis',
    daysToRipe: 4,
    seedCost: 7,
    sellPrice: 20,
    favouriteSeason: 'winter',
    leaf: '#7fb069',
    fruit: '#eef7ee',
    blurb: 'Satu-satunya yang betah di salju.',
  },
];

/** Look a crop up by id; returns undefined for an unknown id. */
export function cropById(id) {
  return CROPS.find((crop) => crop.id === id);
}

/** Growth stage (0-4) of a crop that has had `wateredDays` watered days. */
export function stageFor(crop, wateredDays) {
  let stage = 0;
  for (let s = 1; s < GROWTH_STAGES.length; s += 1) {
    const need = Math.ceil((STAGE_DAYS[s] / STAGE_DAYS[4]) * crop.daysToRipe);
    if (wateredDays >= need) stage = s;
  }
  return stage;
}

/** Coins a harvest of this crop pays in the given season. */
export function sellPriceFor(crop, seasonId) {
  return seasonId === crop.favouriteSeason ? crop.sellPrice * 2 : crop.sellPrice;
}
