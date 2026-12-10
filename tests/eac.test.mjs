import assert from 'node:assert/strict';
import { eacUv } from '../src/eac.js';
const centerTiles = [
  [[-1, 0, 0], [0, 0]], [[0, 0, 1], [1, 0]], [[1, 0, 0], [2, 0]],
  [[0, -1, 0], [0, 1]], [[0, 0, -1], [1, 1]], [[0, 1, 0], [2, 1]],
];
for (const [direction, [column, row]] of centerTiles) {
  const [u, v] = eacUv(direction, 1920, 1080);
  assert.equal(Math.floor(u * 3), column);
  assert.equal(Math.floor((1 - v) * 2), row);
}
const front = eacUv([1, 0, 1], 1920, 1080, 'front');
const right = eacUv([1, 0, 1], 1920, 1080, 'right');
assert.ok(Math.abs(front[0] - right[0]) < 1e-10, 'Adjacent faces must meet without a split seam.');
assert.ok(Math.abs(front[1] - right[1]) < 1e-10);
console.log('Six EAC faces and the front/right seam map correctly.');
