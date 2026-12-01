// seasons.js — the four-season calendar.
//
// A year is 28 days: 7 days of Spring, then Summer, Autumn and Winter. The
// season is shown on screen as a calendar strip, and it matters: a crop
// sells double in its favourite season and grows at half speed in the season
// it dislikes most, so the player must choose between planting now and
// waiting for the season that rewards the crop.

export const DAYS_PER_SEASON = 7;

export const SEASONS = [
  { id: 'spring', name: 'Semi', icon: '🌱', sky: '#bfe8c9', ground: '#8fce6e', dry: 28 },
  { id: 'summer', name: 'Panas', icon: '☀️', sky: '#ffe9a8', ground: '#a8d94e', dry: 40 },
  { id: 'autumn', name: 'Gugur', icon: '🍂', sky: '#ffd9a0', ground: '#c9a86a', dry: 30 },
  { id: 'winter', name: 'Dingin', icon: '❄️', sky: '#dfeef7', ground: '#b9c4a8', dry: 15 },
];

/** Season object for an absolute day number (day 1 is the first of Spring). */
export function seasonForDay(day) {
  const index = Math.floor((day - 1) / DAYS_PER_SEASON) % SEASONS.length;
  return SEASONS[index];
}

/** Day of the season (1-7) for an absolute day number. */
export function dayOfSeason(day) {
  return ((day - 1) % DAYS_PER_SEASON) + 1;
}

/** Year number (1-based) for an absolute day number. */
export function yearForDay(day) {
  return Math.floor((day - 1) / (DAYS_PER_SEASON * SEASONS.length)) + 1;
}

/** Season object looked up by id; returns Spring for an unknown id. */
export function seasonById(id) {
  return SEASONS.find((season) => season.id === id) ?? SEASONS[0];
}
