export const sources = {
  interview: 'https://kenh14.vn/mck-va-n0-l4b3l-cac-anh-carti-kanye-va-kendrick-rat-khung-nhung-bon-em-se-co-gang-de-an-duoc-cac-anh-215261009014741846.chn',
  album: 'https://open.spotify.com/album/36e3pjcLAYabHjXlaSmWOe',
  visual: 'https://preview.antiantiart.com/project/hvl-360-album-trailer',
  trailer: 'https://www.youtube.com/watch?v=-cu27141I6I',
  credits: 'https://www.youtube.com/watch?v=3IVmlhOHKCQ',
  review: 'https://marieclaire.vn/hvl-cua-mck-cuon-bang-tua-lai-nhung-vet-xuoc-cuoc-tinh-va-hanh-trinh-di-tim-nghiem-vu-hoang-long',
};

export const archiveTracks = [
  'Elegie', 'IDK', 'Wtf Bby I’m Lit', 'Anh Không Muốn Nó Dễ Dàng',
  'Baby (feat. marzuz)', 'YAGA', 'Mắt Môi Tay Chân (feat. Tage)',
  'Đao Của Anh Vừa', 'Là Gì Của Nhau', 'Night In Prague', 'Một Cái Ôm',
  'LIEM', 'Nếu Như Ta Chẳng Còn (feat. A$AP Ướt Mi)', 'Ai Mới Là Kẻ Xấu Xa',
  'Slippery (feat. Tùng Dương)', 'Intenpol', 'Tây Thi', 'H & H', 'Dưa Chua',
  'Xa Xôi (feat. Obito)', 'Che Phủ', 'Oanh M = Thuoc', 'Ghet Xog Lai Thik',
  'Nhìn Kẻ Thù Của Tao', 'Envy (feat. THANHDRAW)', 'Cảm Ơn',
  'Không Cần Lo Cho Tao', 'Huh (feat. RPT Orijinn & THANHDRAW)',
  'Nguyễn Văn Mười', 'Thịt Lợn',
].map((title, index) => ({ title, number: index + 1 }));

export const spotifySearch = title => `https://open.spotify.com/search/${encodeURIComponent(`RPT MCK ${title}`)}`;

const normalize = text => text.trim().toLocaleLowerCase('vi').normalize('NFD')
  .replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd');

export function findArchiveTracks(query) {
  const search = normalize(query);
  return archiveTracks.filter(track => normalize(track.title).includes(search));
}
