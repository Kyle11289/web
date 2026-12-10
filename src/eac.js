// YouTube EAC atlas: left/front/right above down/back/up, with rotated lower faces.
// Layout reference: https://ffmpeg.org/ffmpeg-filters.html#v360
export function eacUv([x, y, z], width, height, face) {
  const ax = Math.abs(x), ay = Math.abs(y), az = Math.abs(z);
  face ??= ax >= ay && ax >= az ? (x > 0 ? 'right' : 'left') :
    ay >= az ? (y > 0 ? 'up' : 'down') : (z > 0 ? 'front' : 'back');
  let u, v, column, row = 0;
  switch (face) {
    case 'right': u = -z / ax; v = -y / ax; column = 2; break;
    case 'left': u = z / ax; v = -y / ax; column = 0; break;
    case 'front': u = x / az; v = -y / az; column = 1; break;
    case 'back': u = -x / az; v = -y / az; [u, v] = [-v, u]; column = 1; row = 1; break;
    case 'up': u = x / ay; v = z / ay; [u, v] = [v, -u]; column = 2; row = 1; break;
    case 'down': u = x / ay; v = -z / ay; [u, v] = [v, -u]; column = 0; row = 1; break;
    default: throw new Error(`Unknown EAC face: ${face}`);
  }
  const horizontal = Math.atan(u) * 2 / Math.PI + .5;
  const vertical = Math.atan(v) * 2 / Math.PI + .5;
  const px = 2 / width, py = 2 / height;
  return [(column + horizontal) / 3 * (1 - 2 * px) + px,
    1 - (row / 2 + py + vertical * (.5 - 2 * py))];
}
