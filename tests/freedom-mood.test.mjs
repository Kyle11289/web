import assert from 'node:assert/strict';
import { freedomLight } from '../src/chapter-scroll.js';

assert.equal(freedomLight(0), 0);
assert.equal(freedomLight(.65), 1);
assert.equal(freedomLight(1), 1);
assert.equal(freedomLight(-1), 0);
assert.ok(Math.abs(freedomLight(.325) - .5) < .00001);
assert.ok(freedomLight(.2) < freedomLight(.4), 'Light grows with scroll and reverses on the same path');
console.log('Freedom mood boundaries and fade passed');
