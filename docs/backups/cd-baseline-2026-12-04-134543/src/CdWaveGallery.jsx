import { useEffect, useRef, useState } from 'react';
import { asset } from './assets.js';
import { archiveTracks } from './chapter-data.js';
import { cdMedia, galleryDarkness } from './cd-wave-media.js';
import './cd-wave-gallery.css';

const covers = {3:'wtf-bby-cover.jpg',20:'XA XÔI.jfif',22:'OANH M = Thuoc.jfif',24:'NHÌN KẺ THÙ CỦA TAO.jfif'};
const discs = archiveTracks.map(track => ({...track, image:asset(`images/${covers[track.number] || 'album cover.png'}`)}));

export default function CdWaveGallery() {
  const host = useRef(null), scene = useRef(null), gallery=useRef(null), player=useRef(null);
  const [status,setStatus] = useState('loading');
  const [selection,setSelection] = useState({track:discs[0],detail:false});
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
          const media=player.current;
          media.pause();
          const src=cdMedia[track.number];
          if(detail && src) {
            const url=asset(src);
            if(media.getAttribute('src')!==url) {media.src=url;media.load();}
            media.play().catch(()=>{});
          } else { media.removeAttribute('src'); media.load(); }
        },playing=>{
          if(playing && player.current.getAttribute('src')) player.current.play().catch(()=>{});
          else player.current.pause();
        });
        setStatus('ready');
      } catch(error) { console.error('CD gallery:',error); if(!cancelled) setStatus('error'); }
    },{rootMargin:'400px'});
    observer.observe(host.current);
    return () => {cancelled=true;observer.disconnect();scene.current?.dispose();scene.current=null;player.current?.pause();};
  },[]);
  const track=selection.track;
  return <div ref={gallery} className="cd-wave-gallery">
    <video ref={player} hidden playsInline preload="none" loop aria-hidden="true" />
    <div ref={host} className="cd-wave-canvas" tabIndex={0} role="group" aria-label="Bộ sưu tập CD HVL 3D. Cuộn hoặc kéo để duyệt. Bấm đĩa hoặc Enter để mở nắp và nghe; bấm khoảng trống hoặc Escape để quay lại. Phím cách tạm dừng hoặc phát tiếp.">
      {status!=='ready' && <div className="cd-wave-fallback"><img src={asset('images/album cover.png')} alt="Bìa album HVL"/><span role="status">{status==='loading'?'Đang mở bộ sưu tập…':'Trình duyệt chưa hỗ trợ hiển thị 3D. Bạn vẫn có thể chọn nghe trong danh mục bên dưới.'}</span></div>}
    </div>
    <div className="cd-wave-caption">
      <h3 aria-live="polite">{track.title}</h3>
    </div>
  </div>;
}
