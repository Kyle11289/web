import { useEffect, useRef, useState } from 'react';

const chapters = [
  ['intro', 'Hành trình của MCK'],
  ['chapter-01', 'Chương 1 · Nỗi đau'],
  ['chaos360', 'Chương 2 · Hỗn loạn'],
  ['chapter-03', 'Chương 3 · Tự do'],
  ['making-hvl', 'Phía sau HVL'],
  ['track-archive', '30 ca khúc'],
];

export default function ChapterMenu() {
  const menu = useRef(null);
  const [active, setActive] = useState('intro');

  useEffect(() => {
    if (!location.hash) return;
    const initialHash = location.hash;
    let cancelled = false;
    let frame = 0;
    const goToFragment = () => {
      frame = 0;
      if (cancelled || location.hash !== initialHash) return;
      let id;
      try { id = decodeURIComponent(location.hash.slice(1)); } catch { return; }
      document.getElementById(id)?.scrollIntoView({ block: 'start', behavior: 'instant' });
    };
    const queue = () => { if (!frame && !cancelled) frame = requestAnimationFrame(goToFragment); };
    const resize = new ResizeObserver(queue);
    const cancel = () => { cancelled = true; resize.disconnect(); cancelAnimationFrame(frame); };
    // Fonts and the responsive gallery can change the height above a deep link.
    // Keep that initial destination aligned until the reader takes control.
    resize.observe(document.querySelector('main'));
    queue();
    document.fonts.ready.then(queue);
    window.addEventListener('load', queue);
    window.addEventListener('hashchange', cancel, { once: true });
    window.addEventListener('wheel', cancel, { passive: true });
    window.addEventListener('touchstart', cancel, { passive: true });
    window.addEventListener('pointerdown', cancel, { passive: true });
    window.addEventListener('keydown', cancel);
    return () => {
      cancel();
      window.removeEventListener('load', queue);
      window.removeEventListener('hashchange', cancel);
      window.removeEventListener('wheel', cancel);
      window.removeEventListener('touchstart', cancel);
      window.removeEventListener('pointerdown', cancel);
      window.removeEventListener('keydown', cancel);
    };
  }, []);

  useEffect(() => {
    let frame = 0;
    const update = () => {
      frame = 0;
      let current = chapters[0][0];
      for (const [id] of chapters) {
        if (document.getElementById(id).getBoundingClientRect().top <= innerHeight * .35) current = id;
      }
      setActive(current);
    };
    const queue = () => { if (!frame) frame = requestAnimationFrame(update); };
    const closeOutside = event => { if (!menu.current.contains(event.target)) menu.current.open = false; };
    update();
    window.addEventListener('scroll', queue, { passive: true });
    window.addEventListener('resize', queue);
    document.addEventListener('pointerdown', closeOutside);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('scroll', queue);
      window.removeEventListener('resize', queue);
      document.removeEventListener('pointerdown', closeOutside);
    };
  }, []);

  return <details className="chapter-menu" ref={menu} onKeyDown={event => {
    if (event.key === 'Escape') { menu.current.open = false; menu.current.querySelector('summary').focus(); }
  }}>
    <summary>MỤC LỤC <svg viewBox="0 0 20 20" aria-hidden="true"><path d="m4 7 6 6 6-6" fill="none" stroke="currentColor" strokeWidth="1.5" /></svg></summary>
    <div className="chapter-menu-links">{chapters.map(([id, title]) => <a key={id} href={`#${id}`}
      aria-current={active === id ? 'location' : undefined} onClick={() => { menu.current.open = false; }}>{title}</a>)}</div>
  </details>;
}
