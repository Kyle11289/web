export const cdMedia = {
  2:'videos/web/idk.mp4',
  3:'videos/web/wtf-bby.mp4',
  11:'videos/web/mot-cai-om.mp4',
  12:'videos/web/liem.mp4',
  13:'videos/web/neu-nhu-ta-chang-con.mp4',
  20:'videos/web/xa-xoi.mp4',
  22:'videos/web/oanh-m-thuoc.mp4',
  24:'videos/web/nhin-ke-thu.mp4',
  29:'videos/web/nguyen-van-muoi.mp4',
};

export function galleryDarkness(top, bottom, viewportHeight) {
  const distance=Math.max(1,viewportHeight*.65);
  const amount=Math.max(0,Math.min(1,(viewportHeight-top)/distance,bottom/distance));
  return amount*amount*(3-2*amount);
}
