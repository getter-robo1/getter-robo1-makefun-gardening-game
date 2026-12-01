// main.js — bootstrap: build the state, wire input to actions, run the loop.
//
// The loop is a plain requestAnimationFrame redraw: the garden is small, so
// every frame redraws the canvas and the HUD refreshes after each action.
// `?shot=<name>` starts from a fixed demo state for screenshots; `?seed=`
// is accepted and ignored (kept for the shot list's shape). The game also
// exposes a tiny test hook, window.__garden, so a headless playtest can
// drive it: state, useBed, endDay and a snapshot of the beds.

import { buySeed, clearPlot, endDay, harvestPlot, plantSeed, waterPlot } from './actions.js';
import { updateHud } from './hud.js';
import { bindInput } from './input.js';
import { CANVAS_HEIGHT, CANVAS_WIDTH, drawGarden } from './render.js';
import { applyShotPreset } from './shots.js';
import { playBlip, toggleMute, unlockSound } from './sound.js';
import { newGameState } from './state.js';
import { bedIsRipe } from './soil.js';

const canvas = document.getElementById('garden');
canvas.width = CANVAS_WIDTH;
canvas.height = CANVAS_HEIGHT;

const state = newGameState();
const params = new URLSearchParams(window.location.search);
const shotName = params.get('shot');
if (shotName) applyShotPreset(state, shotName);

/** Use the tool in hand on one bed; returns true when something happened. */
export function useBed(bedIndex) {
  const bed = state.beds[bedIndex];
  if (!bed) return false;
  if (bed.wilted) {
    const done = clearPlot(state, bedIndex);
    if (done) playBlip('plant');
    else playBlip('error');
    return done;
  }
  if (state.tool === 'seed') {
    const done = plantSeed(state, bedIndex, state.selectedSeed);
    if (done) playBlip('plant');
    else playBlip('error');
    return done;
  }
  if (state.tool === 'can') {
    const done = waterPlot(state, bedIndex);
    if (done) playBlip('water');
    else playBlip('error');
    return done;
  }
  if (state.tool === 'harvest') {
    const done = harvestPlot(state, bedIndex);
    if (done) playBlip('coin');
    else playBlip('error');
    return done;
  }
  if (state.tool === 'shovel') {
    const done = clearPlot(state, bedIndex);
    if (done) playBlip('plant');
    else playBlip('error');
    return done;
  }
  return false;
}

/** Smart click: ripe crops harvest first, whatever the tool in hand. */
function smartUseBed(bedIndex) {
  const bed = state.beds[bedIndex];
  if (bed && bedIsRipe(bed) && state.tool !== 'shovel') {
    const done = harvestPlot(state, bedIndex);
    if (done) playBlip('coin');
    else playBlip('error');
    refresh();
    return;
  }
  useBed(bedIndex);
  refresh();
}

const input = bindInput(canvas, state, (kind, bedIndex) => {
  if (kind === 'use-bed') smartUseBed(bedIndex);
  else if (kind === 'end-day') doEndDay();
  else refresh();
});

document.getElementById('endDayBtn').addEventListener('click', doEndDay);
document.getElementById('muteBtn').addEventListener('click', (event) => {
  const muted = toggleMute();
  event.currentTarget.textContent = muted ? '🔇 Suara: mati' : '🔊 Suara: hidup';
});
document.getElementById('restartBtn').addEventListener('click', () => {
  const fresh = newGameState();
  Object.assign(state, fresh);
  state.tool = 'can';
  state.selectedSeed = 'kilat';
  state.message = 'Kebun baru dimulai — pilih benih, klik bedengan untuk menanam.';
  refresh();
});
window.addEventListener('garden:buy-seed', (event) => {
  if (buySeed(state, event.detail)) playBlip('coin');
  else playBlip('error');
  refresh();
});
window.addEventListener('garden:tool-changed', refresh);
window.addEventListener('pointerdown', unlockSound, { once: true });
window.addEventListener('keydown', unlockSound, { once: true });

function doEndDay() {
  endDay(state);
  playBlip('day');
  refresh();
}

function refresh() {
  updateHud(state);
  drawGarden(canvas, state, input.hover);
}

// Test hook for headless playtests (not part of the visible game).
window.__garden = {
  state,
  useBed: (bedIndex) => { smartUseBed(bedIndex); return true; },
  endDay: () => doEndDay(),
  bedCount: () => state.beds.length,
};

refresh();
requestAnimationFrame(function loop() {
  drawGarden(canvas, state, input.hover);
  requestAnimationFrame(loop);
});
