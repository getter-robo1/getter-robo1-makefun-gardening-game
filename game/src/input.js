// input.js — mouse and keyboard play.
//
// Click a bed to use the tool in hand (plant with a seed, water with the
// can, harvest when ripe, clear wilted with the shovel). Arrow keys move a
// highlighted bed, Space or Enter uses the tool on it, 1-6 pick a seed,
// W/H/X switch tools, and Enter on its own (or the End Day button) ends the
// day. Every action reports back through `onAction` so the game can refresh.

import { bedAtPoint } from './render.js';
import { CROPS } from './crops.js';

/** Wire mouse + keyboard to the canvas and buttons. Returns a detach handle. */
export function bindInput(canvas, state, onAction) {
  const hover = { x: 0, y: 0, bed: -1, inside: false };

  function canvasPoint(event) {
    const rect = canvas.getBoundingClientRect();
    return {
      x: (event.clientX - rect.left) * (canvas.width / rect.width),
      y: (event.clientY - rect.top) * (canvas.height / rect.height),
    };
  }

  function onMouseMove(event) {
    const point = canvasPoint(event);
    hover.x = point.x;
    hover.y = point.y;
    hover.bed = bedAtPoint(point.x, point.y);
    hover.inside = true;
    onAction('hover');
  }

  function onMouseLeave() {
    hover.bed = -1;
    hover.inside = false;
    onAction('hover');
  }

  function onClick(event) {
    const point = canvasPoint(event);
    const bed = bedAtPoint(point.x, point.y);
    if (bed >= 0) onAction('use-bed', bed);
  }

  function onKeyDown(event) {
    const key = event.key.toLowerCase();
    if (key >= '1' && key <= '6') {
      const crop = CROPS[Number(key) - 1];
      if (crop) {
        state.selectedSeed = crop.id;
        state.tool = 'seed';
        state.message = `Benih ${crop.name} dipilih — ${crop.blurb}`;
        onAction('tool');
      }
      return;
    }
    if (key === 'w') {
      state.tool = 'can';
      state.message = 'Penyiram di tangan — klik bedengan untuk menyiram.';
      onAction('tool');
      return;
    }
    if (key === 'h') {
      state.tool = 'harvest';
      state.message = 'Alat panen di tangan — klik tanaman yang matang.';
      onAction('tool');
      return;
    }
    if (key === 'x') {
      state.tool = 'shovel';
      state.message = 'Sekop di tangan — klik tanaman layu untuk membersihkan.';
      onAction('tool');
      return;
    }
    if (key === 'tab') {
      event.preventDefault();
      const order = ['can', 'seed', 'harvest', 'shovel'];
      state.tool = order[(order.indexOf(state.tool) + 1) % order.length];
      onAction('tool');
      return;
    }
    if (key === 'arrowleft' || key === 'arrowright' || key === 'arrowup' || key === 'arrowdown') {
      event.preventDefault();
      moveHover(state, key, hover);
      onAction('hover');
      return;
    }
    if (key === ' ' || key === 'enter') {
      event.preventDefault();
      if (hover.bed >= 0) onAction('use-bed', hover.bed);
      else onAction('end-day');
    }
  }

  canvas.addEventListener('mousemove', onMouseMove);
  canvas.addEventListener('mouseleave', onMouseLeave);
  canvas.addEventListener('click', onClick);
  window.addEventListener('keydown', onKeyDown);

  return {
    hover,
    detach() {
      canvas.removeEventListener('mousemove', onMouseMove);
      canvas.removeEventListener('mouseleave', onMouseLeave);
      canvas.removeEventListener('click', onClick);
      window.removeEventListener('keydown', onKeyDown);
    },
  };
}

/** Move the keyboard cursor one bed in an arrow direction (wraps around). */
function moveHover(state, key, hover) {
  const cols = 4;
  let bed = hover.bed < 0 ? 0 : hover.bed;
  if (key === 'arrowleft') bed = (bed + 11) % 12;
  if (key === 'arrowright') bed = (bed + 1) % 12;
  if (key === 'arrowup') bed = (bed + 8) % 12;
  if (key === 'arrowdown') bed = (bed + 4) % 12;
  hover.bed = bed;
  void cols;
  void state;
}
