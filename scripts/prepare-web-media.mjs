import { mkdirSync, statSync, writeFileSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { join } from 'node:path';

const encoder = process.argv[2];
if (!encoder) throw new Error('Pass the path to a trusted FFmpeg executable.');
const root = fileURLToPath(new URL('../', import.meta.url));
const jobs = [
  ['idk.mp4', 'idk.mp4', 1280, 23],
  ['360.mp4', 'world.mp4'],
  ['LIEM - MCK.mp4', 'liem.mp4'],
  ['Một Cái Ôm - MCK.mp4', 'mot-cai-om.mp4'],
  ['Nếu Như Ta Chẳng Còn - MCK (ft. A$AP Ướt Mi).mp4', 'neu-nhu-ta-chang-con.mp4'],
  ['NGUYỄN VĂN MƯỜI - MCK (OFFICIAL MUSIC VIDEO).mp4', 'nguyen-van-muoi.mp4', 960, 24],
  ["Wtf Bby I'm Lit - MCK.mp4", 'wtf-bby.mp4'],
  ['XA XÔI - MCK ft. OBITO (OFFICIAL MUSIC VIDEO).mp4', 'xa-xoi.mp4', 640, 28],
  ['NHÌN KẺ THÙ CỦA TAO - MCK (OFFICIAL MUSIC VIDEO).mp4', 'nhin-ke-thu.mp4', 640, 28],
  ['OANH M = THUOC - MCK (OFFICIAL MUSIC VIDEO).mp4', 'oanh-m-thuoc.mp4', 640, 28],
];
const map = {};
const report = [];
mkdirSync(join(root, 'videos/web'), { recursive: true });
for (const [source, destination, width, quality] of jobs) {
  const input = join(root, 'videos', source);
  const output = join(root, 'videos/web', destination);
  console.log(`Preparing ${destination}…`);
  const options = width ? ['-vf', `scale=${width}:-2${width === 640 ? ',boxblur=2:1' : ''}`, '-c:v', 'libx264', '-preset', 'fast', '-crf', String(quality), '-threads', '4', '-pix_fmt', 'yuv420p', '-c:a', 'copy'] : ['-c', 'copy'];
  const result = spawnSync(encoder, ['-hide_banner', '-loglevel', 'error', '-y', '-i', input, ...options, '-movflags', '+faststart', output], { encoding: 'utf8', maxBuffer: 16 * 1024 * 1024 });
  if (result.error || result.status !== 0) throw new Error(result.error?.message || result.stderr);
  map[`videos/${source}`] = `videos/web/${destination}`;
  report.push({ source, destination, originalBytes: statSync(input).size, webBytes: statSync(output).size });
  console.log(`${destination}: ${(statSync(output).size / 1e6).toFixed(1)} MB`);
}
writeFileSync(join(root, 'src/web-media.json'), JSON.stringify(map, null, 2) + '\n');
writeFileSync(join(root, 'docs/web-media-report.json'), JSON.stringify(report, null, 2) + '\n');
console.log('Original files preserved; all web copies have fast-start MP4 headers.');
