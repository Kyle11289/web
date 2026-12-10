// Fit the whole jewel case, including the opened lid, inside a portrait canvas.
export function detailDistance(width, height, open = false) {
  const aspect = Math.max(width / Math.max(height, 1), 0.1);
  return Math.max(open ? 6.2 : 5.1, (open ? 5.6 : 3.1) * 1.12 / (2 * Math.tan(17 * Math.PI / 180) * aspect));
}
