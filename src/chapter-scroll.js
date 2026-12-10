export function chapterProgress(top, height, viewport) {
  const travel = height - viewport;
  return travel > 0 ? Math.max(0, Math.min(1, -top / travel)) : 1;
}

export function freedomLight(progress) {
  const amount = Math.max(0, Math.min(1, progress / .65));
  return amount * amount * (3 - 2 * amount);
}
