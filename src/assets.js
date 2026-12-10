import webMedia from './web-media.json';

const assets = import.meta.glob([
  '../images/*', "!../images/WTF BBY I'M LIT.jpg",
  '!../images/hvl-turnaround-sword-poster.png', '!../images/hvl-turnaround-studio.hdr',
  '!../images/hvl-black-sword-poster.png', '!../images/hvl-sword-studio.hdr',
  '../models/k1.glb', '../videos/web/*.mp4', '../videos/*.webm',
  '!../videos/IDK - MCK (0FFICIAL MUSIK VIDEO)(2K_HD).webm',
  '!../videos/MẮT MÔI TAY CHÂN - MCK ft. TAGE (OFFICIAL MUSIC VIDEO)(2K_HD).webm',
  '!../videos/Liệm - MCK(2K_HD).webm',
  '!../videos/Một Cái Ôm - MCK(2K_HD).webm',
  '!../videos/Nguyễn Văn Mười - MCK(2K_HD).webm',
  '!../videos/Nếu Như Ta Chẳng Còn - MCK (ft. A_AP Ướt Mi)(2K_HD).webm',
  '!../videos/Wtf Bby I_m Lit - MCK(2K_HD).webm',
  '!../videos/Xa Xôi - MCK (ft. Obito)(2K_HD).webm',
], {
  eager: true,
  import: 'default',
  query: '?url',
});

export function asset(path) {
  return assets[`../${webMedia[path] ?? path}`];
}

export function rawAsset(path) {
  return assets[`../${path}`] ?? asset(path);
}
