// Builds a static top-down desert stage as an HTML canvas.
// Drawn once when the scene is created: full-screen sand ground,
// distant mesa hills, rolling sand dunes, a wooden fence,
// barrel cacti and rocks.
//
// This is a top-down view (like GTA 1 / GTA 2): the whole canvas is
// desert ground, so the player never ends up "above" the background.

export function createTopDownStage(width, height) {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');

  // --- Ground (sand gradient, full screen) ---
  const ground = ctx.createLinearGradient(0, 0, 0, height);
  ground.addColorStop(0, '#e9d2a0');
  ground.addColorStop(1, '#c49a5e');
  ctx.fillStyle = ground;
  ctx.fillRect(0, 0, width, height);

  // --- Distant mesa hills (flat-topped silhouettes) ---
  const hillColor = 'rgba(110, 84, 110, 0.55)';
  drawHill(ctx, 0.10 * width, 0.12 * height, 0.18 * width, 0.20 * height, hillColor);
  drawHill(ctx, 0.45 * width, 0.30 * height, 0.26 * width, 0.18 * height, hillColor);
  drawHill(ctx, 0.78 * width, 0.08 * height, 0.16 * width, 0.16 * height, hillColor);

  // --- Rolling dunes ---
  drawDune(ctx, width, height, 0.45 * height, 20, 150, '#dcb06c', 0);
  drawDune(ctx, width, height, 0.58 * height, 32, 200, '#cfa05f', 2.1);
  drawDune(ctx, width, height, 0.72 * height, 44, 250, '#bd9450', 4.4);

  // --- Wooden fence near the top ---
  drawFence(ctx, width, 0.06 * height, 110, '#8b5a2b');

  // --- Cacti ---
  drawBarrelCactus(ctx, 0.25 * width, 0.52 * height, 44, 1);
  drawBarrelCactus(ctx, 0.55 * width, 0.60 * height, 32, 0.8);
  drawSaguaro(ctx, 0.82 * width, 0.52 * height, 54, 1);

  // --- Rocks ---
  drawRock(ctx, 0.30 * width, 0.60 * height, 16, 0.8);
  drawRock(ctx, 0.68 * width, 0.70 * height, 24, 1.0);

  return canvas;
}

// A mesa silhouette seen from above: a flat-topped hill.
function drawHill(ctx, x, baseY, w, h, color) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(x, baseY);
  ctx.lineTo(x, baseY - h);
  ctx.lineTo(x + w, baseY - h);
  ctx.lineTo(x + w, baseY);
  ctx.closePath();
  ctx.fill();
}

// A rolling dune drawn as a sine wave filled down to the bottom of the canvas.
function drawDune(ctx, width, height, baseY, amp, wavelength, color, phase) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(0, baseY);
  for (let x = 0; x <= width; x += 12) {
    ctx.lineTo(x, baseY + amp * Math.sin(x / wavelength + phase));
  }
  ctx.lineTo(width, height);
  ctx.lineTo(0, height);
  ctx.closePath();
  ctx.fill();
}

// A simple wooden fence: posts plus two horizontal rails.
function drawFence(ctx, width, y, spacing, color) {
  ctx.fillStyle = color;
  for (let x = 0; x <= width; x += spacing) {
    ctx.fillRect(x + 1, y - 16, 3, 16);
  }
  ctx.fillRect(0, y - 8, width, 3);
  ctx.fillRect(0, y - 2, width, 3);
}

// A barrel cactus (three vertical columns).
function drawBarrelCactus(ctx, x, baseY, height, scale) {
  const cols = 3;
  const spacing = 14 * scale;
  for (let i = 0; i < cols; i++) {
    const cx = x + (i - 1) * spacing;
    ctx.fillStyle = '#3e7d3a';
    fillRoundedRect(ctx, cx - 6 * scale, baseY - height * scale, 12 * scale, height * scale, 6 * scale);
  }
}

// A saguaro: a central trunk with two side arms.
function drawSaguaro(ctx, x, baseY, height, scale) {
  const w = 10 * scale;
  const h = height * scale;
  ctx.fillStyle = '#3e7d3a';
  ctx.fillRect(x - w / 2, baseY - h, w, h);
  ctx.fillRect(x - w - 6 * scale, baseY - h * 0.6, 6 * scale, h * 0.4);
  ctx.fillRect(x + w, baseY - h * 0.6, 6 * scale, h * 0.4);
}

// A gray rock: a plain circle.
function drawRock(ctx, x, baseY, size, scale) {
  const s = size * scale;
  ctx.fillStyle = '#8d8d8d';
  ctx.beginPath();
  ctx.arc(x, baseY, s, 0, Math.PI * 2);
  ctx.fill();
}

// Fills a rounded rectangle, falling back to a plain rect if roundRect is unavailable.
function fillRoundedRect(ctx, x, y, w, h, r) {
  if (typeof ctx.roundRect === 'function') {
    ctx.beginPath();
    ctx.roundRect(x, y, w, h, r);
    ctx.fill();
  } else {
    ctx.fillRect(x, y, w, h);
  }
}
