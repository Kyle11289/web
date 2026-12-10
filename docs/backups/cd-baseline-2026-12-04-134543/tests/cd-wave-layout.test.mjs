import assert from 'node:assert/strict';
import { detailDistance } from '../src/cd-wave-layout.js';
for(const [w,h] of [[330,520],[1233,778]]) {
  for(const open of [false,true]) {
    const visibleWidth=2*detailDistance(w,h,open)*Math.tan(17*Math.PI/180)*w/h;
    assert.ok(visibleWidth>(open?5.6:3.1),'The complete case must fit inside the canvas');
  }
  assert.ok(detailDistance(w,h,true)>detailDistance(w,h,false));
}
console.log('CD camera fitting: desktop and portrait passed');
