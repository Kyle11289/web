import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

for (const file of ['dist/index.html', 'dist/hvl.html']) {
  const html = readFileSync(new URL(`../${file}`, import.meta.url), 'utf8');
  assert.match(html, /id="root"/);
  assert.match(html, /type="module"[^>]*src="\.\/assets\//);
  assert.doesNotMatch(html, /\/src\/|type="module">/);
}
console.log('Both public URLs contain the same built React entry.');
