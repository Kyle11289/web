import assert from 'node:assert/strict';
import { coverCrop } from '../src/image-cover.js';

const close = (actual, expected) => assert.ok(Math.abs(actual - expected) < 1e-9, `${actual} != ${expected}`);
const desktop = coverCrop(1440, 765, 1476, 980, '50% 62%');
close(desktop.scale[0], 1);
close(desktop.offset[1], (1 - desktop.scale[1]) * .38);
const mobile = coverCrop(390, 675, 1476, 980, '40% 50%');
close(mobile.offset[0], (1 - mobile.scale[0]) * .4);
close(mobile.offset[1], 0);
const centered = coverCrop(1440, 900, 1600, 900, '50% 50%');
close(centered.offset[0], (1 - centered.scale[0]) / 2);
assert.deepEqual(coverCrop(100, 100, 100, 100, '50% 50%'), { scale: [1, 1], offset: [0, 0] });
console.log('Water texture matches desktop/mobile CSS object-position.');
