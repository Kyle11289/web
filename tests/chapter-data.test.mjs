import assert from 'node:assert/strict';
import { archiveTracks, findArchiveTracks, spotifySearch } from '../src/chapter-data.js';

assert.equal(archiveTracks.length, 30);
assert.equal(new Set(archiveTracks.map(track => track.number)).size, 30);
assert.equal(archiveTracks.at(-1).title, 'Thịt Lợn');
assert.deepEqual(findArchiveTracks('  CAM ON  ').map(track => track.title), ['Cảm Ơn']);
assert.deepEqual(findArchiveTracks('dao cua anh').map(track => track.number), [8]);
assert.deepEqual(findArchiveTracks('ướt mi').map(track => track.number), [13]);
assert.equal(findArchiveTracks('   ').length, 30);
assert.equal(findArchiveTracks('bài không có trong album').length, 0);
assert.equal(new URL(spotifySearch('H & H')).pathname, '/search/RPT%20MCK%20H%20%26%20H');
console.log('30-track archive, Vietnamese search, empty results and Spotify escaping passed.');
