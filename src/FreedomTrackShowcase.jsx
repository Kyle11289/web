import { useEffect, useRef, useState } from 'react';
import { asset } from './assets.js';

const FREEDOM_TRACKS = [
  {
    id: 'thit-lon',
    title: 'Thịt Lợn',
    cover: 'images/thịt lợn.jfif',
    media: 'videos/Thịt Lợn - MCK(2K_HD).webm',
    fallbackDuration: 214,
    seed: 17,
  },
  {
    id: 'cam-on',
    title: 'Cảm Ơn',
    cover: 'images/cảm ơn.jfif',
    media: 'videos/Cảm Ơn - MCK(2K_HD).webm',
    fallbackDuration: 196,
    seed: 31,
  },
  {
    id: 'mot-cai-om',
    title: 'Một Cái Ôm',
    cover: 'images/một cái ôm.jfif',
    media: 'videos/web/mot-cai-om.mp4',
    fallbackDuration: 228,
    seed: 53,
  },
];

function buildWaveform(seed, count = 44) {
  const bars = [];
  for (let i = 0; i < count; i++) {
    const wave =
      Math.abs(Math.sin((i + seed) * 0.52) * Math.cos((i * 0.27) + seed * 0.13)) * 0.72 +
      Math.abs(Math.sin((i * 1.13) + seed * 0.41)) * 0.28;
    const envelope = 0.28 + 0.72 * Math.sin(((i + 1) / (count + 1)) * Math.PI);
    const pct = Math.max(12, Math.min(100, Math.round(wave * envelope * 100)));
    bars.push(pct);
  }
  return bars;
}

const WAVEFORMS = FREEDOM_TRACKS.map((t) => buildWaveform(t.seed));

function formatClock(seconds) {
  if (!Number.isFinite(seconds) || seconds < 0) return '00:00';
  const m = Math.floor(seconds / 60);
  const s = Math.floor(seconds % 60);
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

export default function FreedomTrackShowcase() {
  const [activeIdx, setActiveIdx] = useState(1);
  const [playingIdx, setPlayingIdx] = useState(-1);
  const [times, setTimes] = useState(() => FREEDOM_TRACKS.map(() => 0));
  const [durations, setDurations] = useState(() => FREEDOM_TRACKS.map((t) => t.fallbackDuration));
  const playerRef = useRef(null);
  const loadedIdxRef = useRef(-1);

  useEffect(() => {
    const media = playerRef.current;
    if (!media) return;

    const onTimeUpdate = () => {
      const idx = loadedIdxRef.current;
      if (idx < 0) return;
      setTimes((prev) => {
        if (Math.abs(prev[idx] - media.currentTime) < 0.2) return prev;
        const next = [...prev];
        next[idx] = media.currentTime;
        return next;
      });
    };

    const onMetadata = () => {
      const idx = loadedIdxRef.current;
      if (idx < 0 || !Number.isFinite(media.duration) || media.duration <= 0) return;
      setDurations((prev) => {
        const next = [...prev];
        next[idx] = media.duration;
        return next;
      });
    };

    const onEnded = () => {
      setPlayingIdx(-1);
    };

    media.addEventListener('timeupdate', onTimeUpdate);
    media.addEventListener('loadedmetadata', onMetadata);
    media.addEventListener('ended', onEnded);
    return () => {
      media.removeEventListener('timeupdate', onTimeUpdate);
      media.removeEventListener('loadedmetadata', onMetadata);
      media.removeEventListener('ended', onEnded);
      media.pause();
    };
  }, []);

  function toggleTrack(idx, seekRatio = null) {
    const media = playerRef.current;
    if (!media) return;
    setActiveIdx(idx);

    const isSame = loadedIdxRef.current === idx;
    if (isSame && seekRatio === null) {
      if (playingIdx === idx) {
        media.pause();
        setPlayingIdx(-1);
      } else {
        media.muted = false;
        media.volume = 1;
        media.play().then(() => setPlayingIdx(idx)).catch(() => {});
      }
      return;
    }

    const src = asset(FREEDOM_TRACKS[idx].media);
    if (!src) return;

    if (!isSame) {
      loadedIdxRef.current = idx;
      media.src = src;
      media.load();
    }

    const applySeekAndPlay = () => {
      const targetDuration = Number.isFinite(media.duration) && media.duration > 0
        ? media.duration
        : durations[idx];
      if (seekRatio !== null && targetDuration > 0) {
        media.currentTime = Math.max(0, Math.min(targetDuration, targetDuration * seekRatio));
        setTimes((prev) => {
          const next = [...prev];
          next[idx] = media.currentTime;
          return next;
        });
      }
      media.muted = false;
      media.volume = 1;
      media.play().then(() => setPlayingIdx(idx)).catch(() => {});
    };

    if (media.readyState >= 1) {
      applySeekAndPlay();
    } else {
      media.addEventListener('loadedmetadata', applySeekAndPlay, { once: true });
      media.muted = false;
      media.volume = 1;
      media.play().then(() => setPlayingIdx(idx)).catch(() => {});
    }
  }

  return (
    <div className="freedom-stem-stage">
      {/* Hidden 1x1 media element (never `hidden` attribute) for reliable audio playback */}
      <video
        ref={playerRef}
        playsInline
        preload="metadata"
        style={{ position: 'fixed', width: 1, height: 1, opacity: 0, pointerEvents: 'none' }}
        aria-hidden="true"
      />

      <div className="freedom-stem-grid">
        {FREEDOM_TRACKS.map((track, idx) => {
          const isActive = activeIdx === idx;
          const isPlaying = playingIdx === idx;
          const dur = durations[idx] || track.fallbackDuration;
          const cur = times[idx] || 0;
          const progress = dur > 0 ? Math.min(1, cur / dur) : 0;
          const bars = WAVEFORMS[idx];
          const litBars = isPlaying || cur > 0 ? Math.max(1, Math.round(progress * bars.length)) : Math.round(bars.length * 0.28);

          return (
            <article
              key={track.id}
              className={`freedom-stem-card${isActive ? ' is-active' : ''}${isPlaying ? ' is-playing' : ''}`}
              onClick={() => setActiveIdx(idx)}
            >
              <h4 className="freedom-stem-title">{track.title}</h4>

              <div className="freedom-stem-disc-wrap">
                <div className="freedom-stem-disc">
                  <img src={asset(track.cover)} alt={`Bìa đĩa ${track.title}`} loading="lazy" />
                </div>
                <button
                  type="button"
                  className="freedom-stem-play"
                  onClick={(e) => {
                    e.stopPropagation();
                    toggleTrack(idx);
                  }}
                  aria-label={isPlaying ? `Tạm dừng ${track.title}` : `Phát ${track.title}`}
                  aria-pressed={isPlaying}
                >
                  {isPlaying ? (
                    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                      <rect x="7" y="5.5" width="3.5" height="13" rx="1" />
                      <rect x="13.5" y="5.5" width="3.5" height="13" rx="1" />
                    </svg>
                  ) : (
                    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                      <path d="M8.5 5.6 18.6 12 8.5 18.4V5.6Z" />
                    </svg>
                  )}
                </button>
              </div>

              <div
                className="freedom-stem-wave"
                role="slider"
                tabIndex={0}
                aria-label={`Tua nhanh ${track.title}`}
                aria-valuemin={0}
                aria-valuemax={Math.round(dur)}
                aria-valuenow={Math.round(cur)}
                onClick={(e) => {
                  e.stopPropagation();
                  const rect = e.currentTarget.getBoundingClientRect();
                  const ratio = (e.clientX - rect.left) / rect.width;
                  toggleTrack(idx, Math.max(0, Math.min(1, ratio)));
                }}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    toggleTrack(idx);
                  }
                }}
              >
                {bars.map((heightPct, barIdx) => (
                  <span
                    key={barIdx}
                    className={`freedom-stem-bar${barIdx < litBars ? ' is-lit' : ''}`}
                    style={{ height: `${heightPct}%` }}
                  />
                ))}
              </div>

              <div className="freedom-stem-times">
                <span>{formatClock(cur)}</span>
                <span>{formatClock(dur)}</span>
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
}
