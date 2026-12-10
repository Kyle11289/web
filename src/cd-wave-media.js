export const cdMedia = {
  1: 'videos/Elegie(2K_HD).webm',
  2: 'videos/web/idk.mp4',
  3: 'videos/web/wtf-bby.mp4',
  5: 'videos/Baby - MCK (ft. marzuz)(2K_HD).webm',
  6: 'videos/yaga.webm',
  7: 'videos/Mắt Môi Tay Chân - MCK (ft. Tage)(2K_HD).webm',
  8: 'videos/Đao Của Anh Vừa - MCK(2K_HD).webm',
  9: 'videos/Là Gì Của Nhau - MCK(2K_HD).webm',
  10: 'videos/Night In Prague - MCK(2K_HD).webm',
  11: 'videos/web/mot-cai-om.mp4',
  12: 'videos/web/liem.mp4',
  13: 'videos/web/neu-nhu-ta-chang-con.mp4',
  14: 'videos/Ai Mới Là Kẻ Xấu Xa - MCK(2K_HD).webm',
  15: 'videos/Slippery - MCK (ft. TÙNG DƯƠNG)(2K_HD).webm',
  16: 'videos/Intenpol(2K_HD).webm',
  17: 'videos/Tây Thi - MCK(2K_HD).webm',
  18: 'videos/Hút và Hút - MCK(2K_HD).webm',
  19: 'videos/Dưa Chua - MCK(2K_HD).webm',
  20: 'videos/web/xa-xoi.mp4',
  21: 'videos/Che Phủ - MCK(2K_HD).webm',
  22: 'videos/web/oanh-m-thuoc.mp4',
  23: 'videos/Ghet Xog Lai Thik - MCK(2K_HD).webm',
  24: 'videos/web/nhin-ke-thu.mp4',
  25: 'videos/Envy - MCK (ft. THANHDRAW)(2K_HD).webm',
  26: 'videos/Cảm Ơn - MCK(2K_HD).webm',
  27: 'videos/Không Cần Lo Cho Tao - MCK(2K_HD).webm',
  29: 'videos/web/nguyen-van-muoi.mp4',
  30: 'videos/Thịt Lợn - MCK(2K_HD).webm',
};

export function galleryDarkness(top, bottom, viewportHeight) {
  const distance=Math.max(1,viewportHeight*.65);
  const amount=Math.max(0,Math.min(1,(viewportHeight-top)/distance,bottom/distance));
  return amount*amount*(3-2*amount);
}
