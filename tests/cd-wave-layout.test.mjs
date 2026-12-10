import assert from 'node:assert/strict';
import { detailDistance, galleryDistance } from '../src/cd-wave-layout.js';

const halfFovTan = Math.tan((17 * Math.PI) / 180);

for (const [w, h] of [[330, 520], [1233, 778], [1440, 760]]) {
  for (const open of [false, true]) {
    const visibleWidth = 2 * detailDistance(w, h, open) * halfFovTan * w / h;
    assert.ok(visibleWidth > (open ? 5.6 : 3.1), 'The complete case must fit inside the canvas');
  }
  assert.ok(detailDistance(w, h, true) > detailDistance(w, h, false));

  const gDist = galleryDistance(w, h);
  const gVisibleHeight = 2 * (gDist - 1.45) * halfFovTan;
  const gVisibleWidth = 2 * (gDist - 1.2) * halfFovTan * (w / h);
  assert.ok(gVisibleHeight >= 4.89, 'Wave-Arc hero CDs must fit comfortably vertically');
  assert.ok(gVisibleWidth >= 8.39, 'Wave-Arc hero CDs must span cleanly horizontally');
}

console.log('CD camera fitting: desktop and portrait (detail + gallery) passed');
