import assert from 'node:assert/strict';
import { chapterProgress } from '../src/chapter-scroll.js';

assert.equal(chapterProgress(400, 1600, 800), 0, 'Chapter below the viewport stays at its opening');
assert.equal(chapterProgress(0, 1600, 800), 0);
assert.equal(chapterProgress(-400, 1600, 800), .5);
assert.equal(chapterProgress(-800, 1600, 800), 1, 'Cover fills the viewport before unpinning');
assert.equal(chapterProgress(-1200, 1600, 800), 1);
assert.equal(chapterProgress(-200, 1600, 800), .25, 'Scrolling back reverses the same path');
assert.equal(chapterProgress(0, 800, 800), 1, 'Static layout has no travel');
console.log('Chapter scroll boundaries and reversal passed');
