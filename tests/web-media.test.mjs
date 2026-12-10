import assert from 'node:assert/strict';
import { readFileSync, statSync, openSync, readSync, closeSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
const map = JSON.parse(readFileSync(new URL('../src/web-media.json', import.meta.url), 'utf8'));
assert.equal(Object.keys(map).length, 10);
let bytes = 0;
let originals = 0;
for (const [source, target] of Object.entries(map)) {
  assert.ok(source.startsWith('videos/') && target.startsWith('videos/web/'));
  const url = new URL('../' + target, import.meta.url);
  const fd = openSync(url, 'r');
  const header = Buffer.alloc(8);
  readSync(fd, header, 0, 8, 0);
  assert.equal(header.toString('ascii', 4, 8), 'ftyp');
  let position = header.readUInt32BE(0);
  while (true) {
    readSync(fd, header, 0, 8, position);
    const box = header.toString('ascii', 4, 8);
    assert.notEqual(box, 'mdat', `Metadata must load before media for ${target}`);
    if (box === 'moov') break;
    assert.ok(header.readUInt32BE(0) >= 8);
    position += header.readUInt32BE(0);
  }
  closeSync(fd);
  bytes += statSync(url).size;
  originals += statSync(new URL('../' + source, import.meta.url)).size;
  if (process.argv[2]) {
    const duration = file => {
      const { stderr } = spawnSync(process.argv[2], ['-hide_banner', '-i', file], { encoding: 'utf8' });
      const parts = stderr.match(/Duration: (\d+):(\d+):([\d.]+)/);
      assert.ok(parts, `Missing duration: ${file}`);
      return Number(parts[1]) * 3600 + Number(parts[2]) * 60 + Number(parts[3]);
    };
    assert.ok(Math.abs(duration(fileURLToPath(new URL('../' + source, import.meta.url))) - duration(fileURLToPath(url))) < .2, `Song truncated: ${source}`);
  }
}
assert.ok(bytes < originals * .5, `Web copies must halve the video payload while preserving every song: ${bytes}`);
console.log(`Ten valid web MP4s: ${(bytes / 1e6).toFixed(1)} MB total.`);
