import assert from 'node:assert/strict';
import fs from 'node:fs';
import {cdMedia,galleryDarkness} from '../src/cd-wave-media.js';
for(const [number,file] of Object.entries(cdMedia)) {
  assert.ok(+number>=1 && +number<=30);
  assert.ok(fs.existsSync(file),`Missing media for track ${number}`);
}
assert.equal(galleryDarkness(1000,1800,1000),0);
assert.equal(galleryDarkness(0,900,1000),1);
assert.equal(galleryDarkness(-900,0,1000),0);
assert.ok(galleryDarkness(700,1500,1000)>0 && galleryDarkness(700,1500,1000)<1);
assert.equal(cdMedia[4],undefined,'Missing songs must never use another song’s audio');
assert.equal(cdMedia[28],undefined,'Missing songs must never use another song’s audio');
console.log('CD media assets and scroll fade passed');
