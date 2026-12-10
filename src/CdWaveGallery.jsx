import { useEffect, useRef, useState } from 'react';
import { asset } from './assets.js';
import { archiveTracks } from './chapter-data.js';
import { cdMedia, galleryDarkness } from './cd-wave-media.js';
import './cd-wave-gallery.css';

const covers = {
  1: 'elegie.jfif',
  2: 'idk.jfif',
  3: 'wtf-bby-cover.jpg',
  4: 'anh khong muon no de dang.jfif',
  5: 'baby.jfif',
  6: 'YAGA.jfif',
  7: 'mắt tay môi chân.jfif',
  8: 'dao cua anh vua.jfif',
  9: 'la gi cua nhau.jfif',
  10: 'night in prague.jfif',
  11: 'một cái ôm.jfif',
  12: 'liệm.jfif',
  13: 'nếu như ta chẳng còn.jfif',
  14: 'ai mới là kẻ xấu xa.jfif',
  15: 'slippery.jfif',
  16: 'intenpol.jfif',
  17: 'tây thi.jfif',
  18: 'hút và hút.jfif',
  19: 'dưa chua.jfif',
  20: 'XA XÔI.jfif',
  21: 'che phủ.jfif',
  22: 'OANH M = Thuoc.jfif',
  23: 'ghet xong lai thik.jfif',
  24: 'NHÌN KẺ THÙ CỦA TAO.jfif',
  25: 'envy.jfif',
  26: 'cảm ơn.jfif',
  27: 'không cần lo cho tao.jfif',
  28: 'HUH.jfif',
  29: 'nguyễn văn mười.jfif',
  30: 'thịt lợn.jfif',
};
const discs = archiveTracks.map(track => ({...track, image:asset(`images/${covers[track.number] || 'album cover.png'}`)}));

export default function CdWaveGallery() {
  const host = useRef(null), scene = useRef(null), gallery=useRef(null), player=useRef(null), tooltip=useRef(null);
  const [status,setStatus] = useState('loading');
  const [selection,setSelection] = useState({track:discs[0],detail:false});
  const [hovered,setHovered] = useState(null);
  useEffect(()=>{
    let frame=0;
    const update=()=>{
      frame=0;
      const rect=gallery.current.getBoundingClientRect();
      gallery.current.style.setProperty('--cd-dark',galleryDarkness(rect.top,rect.bottom,innerHeight));
    };
    const schedule=()=>{if(!frame) frame=requestAnimationFrame(update);};
    window.addEventListener('scroll',schedule,{passive:true});
    window.addEventListener('resize',schedule);
    const resize=new ResizeObserver(schedule); resize.observe(gallery.current);
    update();
    return ()=>{cancelAnimationFrame(frame);resize.disconnect();window.removeEventListener('scroll',schedule);window.removeEventListener('resize',schedule);};
  },[]);
  useEffect(() => {
    let cancelled=false, started=false;
    const observer=new IntersectionObserver(async ([entry]) => {
      if(!entry.isIntersecting || started) return;
      started=true;
      try {
        const {mountCdWave}=await import('./cd-wave-scene.js');
        if(cancelled) return;
        scene.current=mountCdWave(host.current,discs,(track,detail)=>{
          setSelection({track,detail});
          if(detail) setHovered(null);
          const media=player.current;
          media.pause();
          const src=cdMedia[track.number];
          if(detail && src) {
            const url=asset(src);
            if(url) {
              media.muted=false;
              media.volume=1;
              if(media.getAttribute('src')!==url) {media.src=url;media.load();}
              media.play().catch(()=>{});
            }
          } else { media.removeAttribute('src'); media.load(); }
        },playing=>{
          if(playing && player.current.getAttribute('src')) player.current.play().catch(()=>{});
          else player.current.pause();
        },(hoverTrack,pos)=>{
          setHovered(prev => (prev?.number === hoverTrack?.number ? prev : hoverTrack));
          const el=tooltip.current;
          if(!el) return;
          if(hoverTrack && pos && host.current) {
            const pad=16;
            const maxX=Math.max(pad, host.current.clientWidth - el.offsetWidth - pad);
            const x=Math.min(maxX, Math.max(pad, pos.x + 18));
            const y=Math.max(pad, pos.y - 44);
            el.style.transform=`translate3d(${Math.round(x)}px,${Math.round(y)}px,0)`;
          }
        });
        setStatus('ready');
      } catch(error) { console.error('CD gallery:',error); if(!cancelled) setStatus('error'); }
    },{rootMargin:'400px'});
    observer.observe(host.current);
    return () => {cancelled=true;observer.disconnect();scene.current?.dispose();scene.current=null;player.current?.pause();};
  },[]);
  const displayTrack = (!selection.detail && hovered) ? hovered : selection.track;
  return <div ref={gallery} className="cd-wave-gallery">
    <video ref={player} playsInline preload="none" loop aria-hidden="true" style={{position:'fixed',width:1,height:1,opacity:0,pointerEvents:'none'}} />
    <div ref={host} className={`cd-wave-canvas${selection.detail ? ' is-detail' : ''}`} tabIndex={0} role="group" aria-label="Bộ sưu tập CD HVL 3D. Cuộn hoặc kéo để duyệt. Bấm đĩa hoặc Enter để mở nắp và nghe; bấm khoảng trống hoặc Escape để quay lại. Phím cách tạm dừng hoặc phát tiếp.">
      <div ref={tooltip} className={`cd-wave-hover-label${!selection.detail && hovered ? ' is-visible' : ''}`} aria-hidden="true">
        {hovered && <>
          <span className="cd-wave-hover-num">{String(hovered.number).padStart(2,'0')}</span>
          <span className="cd-wave-hover-title">{hovered.title}</span>
        </>}
      </div>
      {status!=='ready' && <div className="cd-wave-fallback"><img src={asset('images/album cover.png')} alt="Bìa album HVL"/><span role="status">{status==='loading'?'Đang mở bộ sưu tập…':'Trình duyệt chưa hỗ trợ hiển thị 3D. Bạn vẫn có thể chọn nghe trong danh mục bên dưới.'}</span></div>}
    </div>
    <div className="cd-wave-caption">
      <h3 aria-live="polite">{displayTrack.title}</h3>
    </div>
  </div>;
}
