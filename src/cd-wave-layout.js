// Fit the whole jewel case (detail) and hero-scale curved Wave-Arc ribbon (gallery) to fill the canvas.
const HALF_FOV_TAN = Math.tan((17 * Math.PI) / 180);

export function detailDistance(width, height, open = false) {
  const aspect = Math.max(width / Math.max(height, 1), 0.1);
  return Math.max(
    open ? 6.2 : 5.1,
    ((open ? 5.6 : 3.1) * 1.12) / (2 * HALF_FOV_TAN * aspect)
  );
}

export function galleryDistance(width, height) {
  const aspect = Math.max(width / Math.max(height, 1), 0.35);
  // Keep CDs bold and hero-sized, filling the stage horizontally and vertically without feeling small
  const distForHeight = 4.9 / (2 * HALF_FOV_TAN) + 1.45;
  const distForWidth = 8.4 / (2 * HALF_FOV_TAN * aspect) + 1.2;
  return Math.max(9.2, distForHeight, distForWidth);
}
