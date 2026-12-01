// render.js — draws the whole garden on one canvas.
//
// The beds are the hero: twelve soil plots in a fenced yard, each plant
// drawn for its stage so the crop is recognisable at a glance (seed dots,
// two-leaf sprout, leafy young plant, budding mature plant, fruiting ripe
// plant). Soil colour shows moisture — pale when dry, dark when wet — and a
// watering can follows the mouse whenever the can is the tool in hand.

import { cropById } from './crops.js';
import { bedStage } from './soil.js';
import { BED_COLUMNS, BED_COUNT } from './state.js';
import { seasonForDay } from './seasons.js';

export const CANVAS_WIDTH = 760;
export const CANVAS_HEIGHT = 560;
const BED_W = 168;
const BED_H = 124;
const GAP_X = 16;
const GAP_Y = 18;
const ORIGIN_X = 22;
const ORIGIN_Y = 84;

/** Pixel rectangle of bed `index` on the canvas. */
export function bedRect(index) {
  const col = index % BED_COLUMNS;
  const row = Math.floor(index / BED_COLUMNS);
  return {
    x: ORIGIN_X + col * (BED_W + GAP_X),
    y: ORIGIN_Y + row * (BED_H + GAP_Y),
    w: BED_W,
    h: BED_H,
  };
}

/** Bed index under canvas point (x, y), or -1 when the point is on no bed. */
export function bedAtPoint(x, y) {
  for (let i = 0; i < BED_COUNT; i += 1) {
    const r = bedRect(i);
    if (x >= r.x && x < r.x + r.w && y >= r.y && y < r.y + r.h) return i;
  }
  return -1;
}

/** Soil colour for a moisture level: pale dry brown to dark wet brown. */
export function soilColour(moisture) {
  const t = moisture / 100;
  const r = Math.round(198 - 88 * t);
  const g = Math.round(164 - 72 * t);
  const b = Math.round(120 - 46 * t);
  return `rgb(${r},${g},${b})`;
}

/** Draw the whole garden: sky, fence, beds, plants, can cursor, labels. */
export function drawGarden(canvas, state, hover) {
  const ctx = canvas.getContext('2d');
  const season = seasonForDay(state.day);
  ctx.clearRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
  drawSky(ctx, season);
  drawFence(ctx);
  drawTitle(ctx, season, state);
  for (let i = 0; i < BED_COUNT; i += 1) {
    drawBed(ctx, state.beds[i], bedRect(i), i, hover.bed === i, hover.x, hover.y);
  }
  if (state.tool === 'can' && hover.inside) drawWateringCan(ctx, hover.x, hover.y);
  drawLegend(ctx);
}

function drawSky(ctx, season) {
  ctx.fillStyle = season.sky;
  ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
  // Sun with a smile, top right.
  ctx.fillStyle = '#ffd94d';
  ctx.beginPath();
  ctx.arc(700, 44, 26, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#e8a91c';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(700, 44, 26, 0, Math.PI * 2);
  ctx.stroke();
  ctx.fillStyle = '#8a5a00';
  ctx.beginPath();
  ctx.arc(692, 40, 3, 0, Math.PI * 2);
  ctx.arc(708, 40, 3, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(700, 48, 8, 0.15 * Math.PI, 0.85 * Math.PI);
  ctx.stroke();
  // Soft clouds, kept high so they never cover the subtitle line.
  ctx.fillStyle = 'rgba(255,255,255,0.85)';
  for (const [cx, cy] of [[120, 18], [300, 14], [480, 20]]) {
    ctx.beginPath();
    ctx.arc(cx, cy, 14, 0, Math.PI * 2);
    ctx.arc(cx + 18, cy + 3, 11, 0, Math.PI * 2);
    ctx.arc(cx - 18, cy + 4, 10, 0, Math.PI * 2);
    ctx.fill();
  }
  if (season.id === 'winter') drawSnowflakes(ctx);
}

function drawSnowflakes(ctx) {
  ctx.fillStyle = 'rgba(255,255,255,0.95)';
  for (const [x, y, r] of [[60, 70, 3], [180, 84, 2], [340, 66, 3], [520, 80, 2], [660, 88, 3], [420, 40, 2]]) {
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawFence(ctx) {
  ctx.fillStyle = '#a9805a';
  ctx.fillRect(0, CANVAS_HEIGHT - 22, CANVAS_WIDTH, 22);
  ctx.fillStyle = '#8a6a44';
  for (let x = 8; x < CANVAS_WIDTH; x += 46) {
    ctx.fillRect(x, CANVAS_HEIGHT - 38, 10, 38);
    ctx.beginPath();
    ctx.moveTo(x, CANVAS_HEIGHT - 38);
    ctx.lineTo(x + 5, CANVAS_HEIGHT - 45);
    ctx.lineTo(x + 10, CANVAS_HEIGHT - 38);
    ctx.fill();
  }
}

function drawTitle(ctx, season, state) {
  ctx.fillStyle = '#2e4a22';
  ctx.font = 'bold 21px sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText(`Kebun Empat Musim  ·  ${season.icon} ${season.name}`, 22, 30);
  ctx.font = '13px sans-serif';
  ctx.fillStyle = '#4a6b3a';
  ctx.fillText('Klik bedengan: tanam · siram · panen — setiap tanaman punya waktunya sendiri', 22, 52);
  void state;
}

function drawBed(ctx, bed, rect, index, hovered, mouseX, mouseY) {
  // Soil slab with a rim; colour shows moisture.
  ctx.fillStyle = hovered ? '#7a5a38' : '#6b4e2e';
  roundRect(ctx, rect.x - 3, rect.y - 3, rect.w + 6, rect.h + 6, 12);
  ctx.fill();
  ctx.fillStyle = soilColour(bed.moisture);
  roundRect(ctx, rect.x, rect.y, rect.w, rect.h, 10);
  ctx.fill();
  // Furrows.
  ctx.strokeStyle = 'rgba(0,0,0,0.12)';
  ctx.lineWidth = 3;
  for (let i = 1; i < 3; i += 1) {
    ctx.beginPath();
    ctx.moveTo(rect.x + 8, rect.y + (rect.h / 3) * i);
    ctx.lineTo(rect.x + rect.w - 8, rect.y + (rect.h / 3) * i);
    ctx.stroke();
  }
  drawMoistureBar(ctx, bed, rect);
  // Moisture percentage, top right, clear of the stage label below.
  ctx.fillStyle = 'rgba(255,255,255,0.9)';
  ctx.font = 'bold 11px sans-serif';
  ctx.textAlign = 'right';
  ctx.fillText(`air ${Math.round(bed.moisture)}%`, rect.x + rect.w - 8, rect.y + 16);
  if (bed.wilted) {
    drawWiltedPlant(ctx, rect);
  } else if (bed.cropId) {
    drawPlant(ctx, cropById(bed.cropId), bedStage(bed), rect);
  } else {
    drawEmptyBedHint(ctx, rect);
  }
  // Bed number and hover ring.
  ctx.fillStyle = 'rgba(255,255,255,0.85)';
  ctx.font = 'bold 11px sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText(`Bedeng ${index + 1}`, rect.x + 8, rect.y + 16);
  if (hovered) {
    ctx.strokeStyle = '#ffd94d';
    ctx.lineWidth = 3;
    roundRect(ctx, rect.x - 3, rect.y - 3, rect.w + 6, rect.h + 6, 12);
    ctx.stroke();
  }
  void mouseX;
  void mouseY;
}

function drawMoistureBar(ctx, bed, rect) {
  const barW = rect.w - 16;
  const barX = rect.x + 8;
  const barY = rect.y + rect.h - 12;
  ctx.fillStyle = 'rgba(0,0,0,0.25)';
  roundRect(ctx, barX, barY, barW, 6, 3);
  ctx.fill();
  ctx.fillStyle = bed.moisture < 25 ? '#ff7a59' : '#4da6ff';
  roundRect(ctx, barX, barY, Math.max(6, barW * (bed.moisture / 100)), 6, 3);
  ctx.fill();
}

function drawEmptyBedHint(ctx, rect) {
  ctx.fillStyle = 'rgba(255,255,255,0.55)';
  ctx.font = '12px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('kosong — klik untuk menanam', rect.x + rect.w / 2, rect.y + rect.h / 2 + 4);
}

function drawWiltedPlant(ctx, rect) {
  const cx = rect.x + rect.w / 2;
  const cy = rect.y + rect.h / 2 + 6;
  ctx.strokeStyle = '#8a6d3b';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(cx, cy + 18);
  ctx.lineTo(cx - 6, cy - 8);
  ctx.moveTo(cx, cy + 18);
  ctx.lineTo(cx + 7, cy - 4);
  ctx.stroke();
  ctx.fillStyle = '#6b5a2e';
  ctx.font = 'bold 11px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('LAYU — pakai sekop', cx, rect.y + rect.h - 20);
}

function drawPlant(ctx, crop, stage, rect) {
  const cx = rect.x + rect.w / 2;
  const baseY = rect.y + rect.h - 22;
  if (stage === 0) {
    // Seeds: three little dots in a row, above the stage label.
    ctx.fillStyle = crop.fruit;
    for (const dx of [-24, 0, 24]) {
      ctx.beginPath();
      ctx.arc(cx + dx, baseY - 16, 5, 0, Math.PI * 2);
      ctx.fill();
    }
    drawStageLabel(ctx, crop, stage, rect);
    return;
  }
  // Stem.
  const height = [0, 26, 42, 56, 60][stage];
  ctx.strokeStyle = '#2f7d3a';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(cx, baseY);
  ctx.lineTo(cx, baseY - height);
  ctx.stroke();
  if (stage === 1) {
    // Two-leaf sprout.
    drawLeaf(ctx, cx - 10, baseY - height, -0.7, crop.leaf);
    drawLeaf(ctx, cx + 10, baseY - height, 0.7, crop.leaf);
  } else if (stage === 2) {
    // Leafy young plant.
    drawLeaf(ctx, cx - 16, baseY - height + 8, -0.9, crop.leaf);
    drawLeaf(ctx, cx + 16, baseY - height + 8, 0.9, crop.leaf);
    drawLeaf(ctx, cx, baseY - height - 2, 0, crop.leaf);
  } else if (stage === 3) {
    // Mature plant with buds.
    drawLeaf(ctx, cx - 20, baseY - height + 14, -1.0, crop.leaf);
    drawLeaf(ctx, cx + 20, baseY - height + 14, 1.0, crop.leaf);
    drawLeaf(ctx, cx - 12, baseY - height - 2, -0.5, crop.leaf);
    drawLeaf(ctx, cx + 12, baseY - height - 2, 0.5, crop.leaf);
    ctx.fillStyle = '#fff3c4';
    for (const [dx, dy] of [[-8, -height - 6], [8, -height - 2], [0, -height - 10]]) {
      ctx.beginPath();
      ctx.arc(cx + dx, baseY + dy, 4, 0, Math.PI * 2);
      ctx.fill();
    }
  } else {
    // Ripe: full leaves plus the crop's fruit, and a glow.
    ctx.fillStyle = 'rgba(255,217,77,0.35)';
    ctx.beginPath();
    ctx.arc(cx, baseY - height / 2, 46, 0, Math.PI * 2);
    ctx.fill();
    drawLeaf(ctx, cx - 22, baseY - height + 16, -1.0, crop.leaf);
    drawLeaf(ctx, cx + 22, baseY - height + 16, 1.0, crop.leaf);
    drawLeaf(ctx, cx, baseY - height, 0, crop.leaf);
    drawFruit(ctx, crop, cx, baseY - height);
  }
  drawStageLabel(ctx, crop, stage, rect);
}

function drawLeaf(ctx, x, y, tilt, colour) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(tilt);
  ctx.fillStyle = colour;
  ctx.beginPath();
  ctx.ellipse(0, 0, 12, 6, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawFruit(ctx, crop, cx, topY) {
  ctx.fillStyle = crop.fruit;
  ctx.strokeStyle = 'rgba(0,0,0,0.25)';
  ctx.lineWidth = 1;
  if (crop.id === 'labu') {
    ctx.beginPath();
    ctx.ellipse(cx, topY + 6, 26, 20, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.ellipse(cx - 9, topY + 6, 9, 20, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.ellipse(cx + 9, topY + 6, 9, 20, 0, 0, Math.PI * 2);
    ctx.stroke();
  } else if (crop.id === 'kubis') {
    ctx.beginPath();
    ctx.arc(cx, topY + 4, 20, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.strokeStyle = '#9db89d';
    ctx.beginPath();
    ctx.arc(cx, topY + 4, 12, 0, Math.PI * 2);
    ctx.stroke();
  } else if (crop.id === 'wortel') {
    for (const dx of [-14, 0, 14]) {
      ctx.beginPath();
      ctx.moveTo(cx + dx, topY + 2);
      ctx.lineTo(cx + dx - 5, topY + 16);
      ctx.lineTo(cx + dx + 5, topY + 16);
      ctx.closePath();
      ctx.fill();
    }
  } else {
    for (const [dx, dy] of [[-14, 2], [12, -2], [0, 10]]) {
      ctx.beginPath();
      ctx.arc(cx + dx, topY + dy, 8, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }
  }
}

function drawStageLabel(ctx, crop, stage, rect) {
  const names = ['Benih', 'Kecambah', 'Muda', 'Dewasa', 'MATANG'];
  ctx.fillStyle = 'rgba(255,255,255,0.9)';
  ctx.font = '11px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(`${crop.short} · ${names[stage]}`, rect.x + rect.w / 2, rect.y + rect.h - 20);
}

/** The watering can that follows the mouse while the can is in hand. */
function drawWateringCan(ctx, x, y) {
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = '#3f8fdb';
  ctx.strokeStyle = '#2b6cb0';
  ctx.lineWidth = 2;
  // Body.
  ctx.beginPath();
  ctx.ellipse(0, 0, 20, 14, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  // Spout.
  ctx.beginPath();
  ctx.moveTo(16, -4);
  ctx.lineTo(34, -16);
  ctx.lineTo(38, -10);
  ctx.lineTo(20, 4);
  ctx.closePath();
  ctx.fill();
  // Handle.
  ctx.beginPath();
  ctx.arc(-14, -2, 10, Math.PI * 0.5, Math.PI * 1.5);
  ctx.stroke();
  // Water drops falling from the spout.
  ctx.fillStyle = '#7ec8ff';
  for (const [dx, dy, r] of [[38, -4, 3], [42, 4, 2.5], [36, 12, 2]]) {
    ctx.beginPath();
    ctx.arc(dx, dy, r, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

function drawLegend(ctx) {
  ctx.fillStyle = 'rgba(46,74,34,0.9)';
  ctx.font = '12px sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText('■ Tanah gelap = basah   ■ Tanah pucat = kering, siram lagi   ★ = siap panen', 22, CANVAS_HEIGHT - 46);
}

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}
