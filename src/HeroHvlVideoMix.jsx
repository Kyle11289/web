import { useEffect, useRef, useState } from 'react';
import { rawAsset } from './assets.js';

/**
 * Complete full-resolution 2K / 1080p HD MV lineup from HVL (all 28 MVs),
 * each skipping the first 13-15s intro for a fast, razor-sharp montage inside `H V L`.
 */
const HERO_MV_CLIPS = [
  { file: 'videos/NHÌN KẺ THÙ CỦA TAO - MCK (OFFICIAL MUSIC VIDEO).mp4', start: 15, duration: 3.8 },
  { file: 'videos/Liệm - MCK(2K_HD).webm', start: 14, duration: 3.8 },
  { file: 'videos/Oanh M _ Thuoc - MCK (Official Music Video) (reup)(1080P_HD).mp4', start: 14, duration: 3.8 },
  { file: 'videos/Wtf Bby I_m Lit - MCK(2K_HD).webm', start: 13, duration: 3.8 },
  { file: 'videos/Xa Xôi - MCK (ft. Obito)(2K_HD).webm', start: 15, duration: 3.8 },
  { file: 'videos/Một Cái Ôm - MCK(2K_HD).webm', start: 15, duration: 3.8 },
  { file: 'videos/Nếu Như Ta Chẳng Còn - MCK (ft. A_AP Ướt Mi)(2K_HD).webm', start: 14, duration: 3.8 },
  { file: 'videos/Nguyễn Văn Mười - MCK(2K_HD).webm', start: 15, duration: 3.8 },
  { file: 'videos/web/idk.mp4', start: 15, duration: 3.8 },
  { file: 'videos/Envy - MCK (ft. THANHDRAW)(2K_HD).webm', start: 14, duration: 3.8 },
  { file: 'videos/Thịt Lợn - MCK(2K_HD).webm', start: 15, duration: 3.8 },
  { file: 'videos/Cảm Ơn - MCK(2K_HD).webm', start: 14, duration: 3.8 },
  { file: 'videos/Night In Prague - MCK(2K_HD).webm', start: 15, duration: 3.8 },
  { file: 'videos/Slippery - MCK (ft. TÙNG DƯƠNG)(2K_HD).webm', start: 14, duration: 3.8 },
  { file: 'videos/Mắt Môi Tay Chân - MCK (ft. Tage)(2K_HD).webm', start: 15, duration: 3.8 },
  { file: 'videos/Baby - MCK (ft. marzuz)(2K_HD).webm', start: 14, duration: 3.8 },
  { file: 'videos/Là Gì Của Nhau - MCK(2K_HD).webm', start: 15, duration: 3.8 },
  { file: 'videos/Đao Của Anh Vừa - MCK(2K_HD).webm', start: 14, duration: 3.8 },
  { file: 'videos/Hút và Hút - MCK(2K_HD).webm', start: 13, duration: 3.8 },
  { file: 'videos/Ai Mới Là Kẻ Xấu Xa - MCK(2K_HD).webm', start: 15, duration: 3.8 },
  { file: 'videos/Dưa Chua - MCK(2K_HD).webm', start: 14, duration: 3.8 },
  { file: 'videos/Không Cần Lo Cho Tao - MCK(2K_HD).webm', start: 15, duration: 3.8 },
  { file: 'videos/Tây Thi - MCK(2K_HD).webm', start: 14, duration: 3.8 },
  { file: 'videos/Ghet Xog Lai Thik - MCK(2K_HD).webm', start: 13, duration: 3.8 },
  { file: 'videos/Che Phủ - MCK(2K_HD).webm', start: 14, duration: 3.8 },
  { file: 'videos/Elegie(2K_HD).webm', start: 15, duration: 3.8 },
  { file: 'videos/Intenpol(2K_HD).webm', start: 14, duration: 3.8 },
  { file: 'videos/yaga.webm', start: 14, duration: 3.8 },
];

export default function HeroHvlVideoMix() {
  const wrapRef = useRef(null);
  const deckARef = useRef(null);
  const deckBRef = useRef(null);
  const [activeDeck, setActiveDeck] = useState(0); // 0 = A, 1 = B

  useEffect(() => {
    const wrap = wrapRef.current;
    const decks = [deckARef.current, deckBRef.current];
    if (!wrap || !decks[0] || !decks[1]) return;

    const reducedMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    let disposed = false;
    let isVisible = true;
    let currentDeck = 0;
    let clipIndex = 0;
    let preloadTimer = 0;
    let swapTimer = 0;

    function getSafeStart(video, targetStart) {
      const dur = Number.isFinite(video.duration) && video.duration > 0 ? video.duration : 0;
      if (!dur) return targetStart;
      // Keep at least 6s of runway before video end
      return Math.min(targetStart, Math.max(0, dur - 6));
    }

    function loadClipIntoDeck(video, clip, shouldPlay, onReady) {
      if (disposed || !video) return;
      const srcUrl = rawAsset(clip.file);
      let readyFired = false;

      function seekAndStart() {
        if (disposed || readyFired) return;
        const target = getSafeStart(video, clip.start);
        const finishReady = () => {
          if (disposed || readyFired) return;
          readyFired = true;
          video.removeEventListener('seeked', finishReady);
          if (shouldPlay && isVisible && !reducedMotion && !document.hidden) {
            video.play().catch(() => {});
          }
          onReady?.();
        };

        video.addEventListener('seeked', finishReady);
        try {
          video.currentTime = target;
        } catch {
          finishReady();
        }
        // Safety fallback in case browser doesn't emit `seeked` (e.g. already at target)
        setTimeout(finishReady, 450);
      }

      if (video.dataset.clipFile === clip.file && video.readyState >= 1) {
        seekAndStart();
        return;
      }

      video.dataset.clipFile = clip.file;
      video.src = srcUrl;
      const onMeta = () => {
        video.removeEventListener('loadedmetadata', onMeta);
        seekAndStart();
      };
      video.addEventListener('loadedmetadata', onMeta);
      video.load();
    }

    function scheduleNextTransition() {
      if (disposed || reducedMotion) return;
      clearTimeout(preloadTimer);
      clearTimeout(swapTimer);

      const currentClip = HERO_MV_CLIPS[clipIndex];
      const nextIndex = (clipIndex + 1) % HERO_MV_CLIPS.length;
      const nextDeck = 1 - currentDeck;
      const clipMs = (currentClip.duration || 4.4) * 1000;

      // Preload next MV into the standby deck 1.4s before crossfading
      preloadTimer = setTimeout(() => {
        if (disposed || !isVisible) return;
        loadClipIntoDeck(decks[nextDeck], HERO_MV_CLIPS[nextIndex], false);
      }, Math.max(800, clipMs - 1400));

      // Crossfade seamlessly to the standby deck
      swapTimer = setTimeout(() => {
        if (disposed) return;
        if (!isVisible || document.hidden) {
          scheduleNextTransition();
          return;
        }
        const incoming = decks[nextDeck];
        const outgoing = decks[currentDeck];

        const doSwap = () => {
          if (disposed) return;
          incoming.play().catch(() => {});
          currentDeck = nextDeck;
          clipIndex = nextIndex;
          setActiveDeck(currentDeck);
          wrap.dataset.heroClip = HERO_MV_CLIPS[clipIndex].file;
          wrap.dataset.heroClipStart = String(HERO_MV_CLIPS[clipIndex].start);

          // Pause outgoing deck after the 650ms CSS opacity fade completes
          setTimeout(() => {
            if (!disposed && currentDeck !== (1 - nextDeck)) {
              outgoing.pause();
            }
          }, 720);

          scheduleNextTransition();
        };

        if (incoming.readyState >= 2) {
          doSwap();
        } else {
          loadClipIntoDeck(incoming, HERO_MV_CLIPS[nextIndex], true, doSwap);
        }
      }, clipMs);
    }

    // Boot Deck A immediately with clip 0 skipped past its 14s intro
    wrap.dataset.heroClip = HERO_MV_CLIPS[0].file;
    wrap.dataset.heroClipStart = String(HERO_MV_CLIPS[0].start);
    loadClipIntoDeck(decks[0], HERO_MV_CLIPS[0], true, () => {
      if (!disposed) scheduleNextTransition();
    });

    const observer = typeof IntersectionObserver !== 'undefined'
      ? new IntersectionObserver((entries) => {
          isVisible = entries.some((e) => e.isIntersecting);
          const activeVideo = decks[currentDeck];
          if (isVisible && !reducedMotion && !document.hidden) {
            activeVideo.play().catch(() => {});
          } else {
            decks[0].pause();
            decks[1].pause();
          }
        }, { threshold: 0.02 })
      : null;
    if (observer) observer.observe(wrap);

    const onVisibility = () => {
      if (document.hidden) {
        decks[0].pause();
        decks[1].pause();
      } else if (isVisible && !reducedMotion) {
        decks[currentDeck].play().catch(() => {});
      }
    };
    document.addEventListener('visibilitychange', onVisibility);

    return () => {
      disposed = true;
      clearTimeout(preloadTimer);
      clearTimeout(swapTimer);
      if (observer) observer.disconnect();
      document.removeEventListener('visibilitychange', onVisibility);
      decks[0].pause();
      decks[1].pause();
    };
  }, []);

  return (
    <div className="hero-poster-stage" aria-hidden="true">
      {/* Zero-size SVG defining the normalized objectBoundingBox clip-path for H V L */}
      <svg className="hero-hvl-clip-defs" width="0" height="0" aria-hidden="true">
        <defs>
          <clipPath id="hvl-monolith-clip-norm" clipPathUnits="objectBoundingBox">
            {/* H */}
            <path d="M 0 0 H 0.11964 V 0.40385 H 0.19464 V 0 H 0.31429 V 1 H 0.19464 V 0.58846 H 0.11964 V 1 H 0 Z" />
            {/* V */}
            <path d="M 0.34286 0 H 0.46964 L 0.5 0.68462 L 0.53036 0 H 0.65714 L 0.575 1 H 0.425 Z" />
            {/* L */}
            <path d="M 0.68571 0 H 0.81071 V 0.78462 H 1 V 1 H 0.68571 Z" />
          </clipPath>
        </defs>
      </svg>

      <div className="hero-hvl-video-box" ref={wrapRef}>
        <video
          ref={deckARef}
          className={`hero-hvl-video${activeDeck === 0 ? ' is-active' : ''}`}
          muted
          playsInline
          preload="auto"
        />
        <video
          ref={deckBRef}
          className={`hero-hvl-video${activeDeck === 1 ? ' is-active' : ''}`}
          muted
          playsInline
          preload="metadata"
        />
      </div>
    </div>
  );
}
