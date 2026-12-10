import { useEffect, useRef } from 'react';
import { asset } from './assets.js';

/**
 * Scroll-scrubbed VP9+alpha stomp scene (`dam-chan.webm`) decoded into an
 * in-memory canvas frame buffer when the section nears the viewport:
 * - Scrolling DOWN smoothly lowers MCK's boot frame-by-frame.
 * - Reaching the bottom holds the exact flat-on-ground impact frame while
 *   erupting the chroma-keyed crack (`wall-crack-green.mp4`) right under the sole.
 * - Scrolling UP clears the crack and smoothly lifts the boot back up.
 */
export default function MakingStompScene() {
  const stageRef = useRef(null);
  const stompCanvasRef = useRef(null);
  const stompVideoRef = useRef(null);
  const crackCanvasRef = useRef(null);
  const crackVideoRef = useRef(null);

  useEffect(() => {
    const stage = stageRef.current;
    const stompCanvas = stompCanvasRef.current;
    const stompVideo = stompVideoRef.current;
    const crackCanvas = crackCanvasRef.current;
    const crackVideo = crackVideoRef.current;
    if (!stage || !stompCanvas || !stompVideo || !crackCanvas || !crackVideo) return;

    const stompCtx = stompCanvas.getContext('2d');
    const crackCtx = crackCanvas.getContext('2d', { willReadFrequently: true });
    const reducedMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

    let disposed = false;
    let rafId = 0;
    let crackRaf = 0;
    let captureRaf = 0;
    let captureSafetyTimer = 0;
    let captureState = 'idle'; // 'idle' | 'capturing' | 'done'
    let lastDrawnIdx = -1;

    // Decoded stomp-down frames: [0] = boot raised highest, [last] = boot flat on ground
    let stompFrames = [];

    let crackActive = false;
    let crackPlaying = false;
    let crackFinished = false;

    function measureBootSole(canvas) {
      const w = canvas.width;
      const h = canvas.height;
      const ctx = canvas.getContext('2d', { willReadFrequently: true });
      const data = ctx.getImageData(0, 0, w, h).data;
      const xStart = Math.floor(w * 0.44);
      const xEnd = Math.floor(w * 0.92);
      const yStart = Math.floor(h * 0.35);
      let maxY = 0;
      const step = 3;

      for (let y = h - 1; y >= yStart; y -= step) {
        let foundInRow = false;
        const rowOffset = y * w * 4;
        for (let x = xStart; x < xEnd; x += step) {
          if (data[rowOffset + x * 4 + 3] > 90) {
            maxY = y;
            foundInRow = true;
            break;
          }
        }
        if (foundInRow) break;
      }

      if (!maxY) return { maxY: h * 0.72, soleX: w * 0.62 };

      let sumX = 0;
      let count = 0;
      const bandTop = Math.max(yStart, maxY - 14);
      for (let y = bandTop; y <= maxY; y += 2) {
        const rowOffset = y * w * 4;
        for (let x = xStart; x < xEnd; x += 2) {
          if (data[rowOffset + x * 4 + 3] > 90) {
            sumX += x;
            count += 1;
          }
        }
      }
      return {
        maxY,
        soleX: count > 0 ? sumX / count : w * 0.62,
      };
    }

    function drawStompFrame(idx) {
      if (!stompFrames.length) return;
      const clamped = Math.max(0, Math.min(stompFrames.length - 1, idx));
      if (clamped === lastDrawnIdx) return;
      lastDrawnIdx = clamped;
      const frameCanvas = stompFrames[clamped];
      if (stompCanvas.width !== frameCanvas.width || stompCanvas.height !== frameCanvas.height) {
        stompCanvas.width = frameCanvas.width;
        stompCanvas.height = frameCanvas.height;
      }
      stompCtx.clearRect(0, 0, stompCanvas.width, stompCanvas.height);
      stompCtx.drawImage(frameCanvas, 0, 0);
      stage.dataset.stompFrame = `${clamped}/${stompFrames.length - 1}`;
    }

    function drawCrackFrame() {
      if (crackVideo.readyState < 2 || !crackVideo.videoWidth) return;
      const vw = crackVideo.videoWidth;
      const vh = crackVideo.videoHeight;
      if (crackCanvas.width !== vw || crackCanvas.height !== vh) {
        crackCanvas.width = vw;
        crackCanvas.height = vh;
      }
      crackCtx.clearRect(0, 0, vw, vh);
      crackCtx.drawImage(crackVideo, 0, 0, vw, vh);

      const frame = crackCtx.getImageData(0, 0, vw, vh);
      const d = frame.data;
      for (let i = 0; i < d.length; i += 4) {
        const r = d[i];
        const g = d[i + 1];
        const b = d[i + 2];
        const rbMax = r > b ? r : b;
        const greenDominance = g - rbMax;

        if (g > 65 && greenDominance > 26) {
          d[i + 3] = 0;
        } else if (g > 45 && greenDominance > 6) {
          const alpha = Math.max(0, Math.min(255, Math.round((1 - (greenDominance - 6) / 20) * 255)));
          d[i + 3] = alpha;
          d[i + 1] = rbMax;
        } else if (g > rbMax) {
          d[i + 1] = rbMax;
        }
      }
      crackCtx.putImageData(frame, 0, 0);
    }

    function clearCrack() {
      if (crackCanvas.width && crackCanvas.height) {
        crackCtx.clearRect(0, 0, crackCanvas.width, crackCanvas.height);
      }
    }

    function tickCrack() {
      crackRaf = 0;
      if (!crackActive || disposed) return;
      drawCrackFrame();
      const holdTime = Math.min(4.6, (crackVideo.duration || 5) - 0.1);
      if (crackVideo.currentTime >= holdTime) {
        crackVideo.pause();
        crackPlaying = false;
        crackFinished = true;
        return;
      }
      if (!crackVideo.paused && !crackVideo.ended) {
        crackRaf = requestAnimationFrame(tickCrack);
      }
    }

    function triggerCrack() {
      if (crackActive) return;
      crackActive = true;
      stage.classList.add('is-cracked');
      const holdTime = Math.min(4.6, (crackVideo.duration || 5) - 0.1);
      if (reducedMotion) {
        crackVideo.currentTime = holdTime;
        return;
      }
      if (!crackPlaying && !crackFinished) {
        crackPlaying = true;
        crackVideo.currentTime = 0.05;
        crackVideo.play().then(() => {
          if (!crackRaf && !disposed) crackRaf = requestAnimationFrame(tickCrack);
        }).catch(() => {
          crackVideo.currentTime = holdTime;
        });
      }
    }

    function resetCrack() {
      if (!crackActive) return;
      crackActive = false;
      crackPlaying = false;
      crackFinished = false;
      if (crackRaf) {
        cancelAnimationFrame(crackRaf);
        crackRaf = 0;
      }
      crackVideo.pause();
      clearCrack();
      stage.classList.remove('is-cracked');
    }

    function computeScrollProgress() {
      const section = stage.closest('#making-hvl') || stage;
      const rect = section.getBoundingClientRect();
      const vh = window.innerHeight || 900;
      // p = 0 when section top sits near upper-middle viewport; p = 1 near bottom of section
      const startY = vh * 0.42;
      const endY = vh * 0.96 - rect.height;
      const span = startY - endY;
      if (span <= 0) return 1;
      return Math.max(0, Math.min(1, (startY - rect.top) / span));
    }

    function applyProgress(p) {
      // Foot descends smoothly from p=0 -> p=0.84, then holds flat on ground from p=0.84 -> 1.0
      const stompPhase = Math.max(0, Math.min(1, p / 0.84));
      stage.dataset.stompPhase = stompPhase.toFixed(2);
      stage.dataset.scrollProgress = p.toFixed(2);

      if (stompFrames.length > 0) {
        const idx = Math.round(stompPhase * (stompFrames.length - 1));
        drawStompFrame(idx);
      }

      if (p >= 0.82) {
        triggerCrack();
      } else if (p < 0.74) {
        resetCrack();
      }
    }

    function commitCapturedFrames(rawFrames) {
      if (disposed || !rawFrames.length) return;
      captureState = 'done';
      if (captureRaf) {
        cancelAnimationFrame(captureRaf);
        captureRaf = 0;
      }
      if (captureSafetyTimer) {
        clearTimeout(captureSafetyTimer);
        captureSafetyTimer = 0;
      }
      stompVideo.pause();
      stompVideo.style.visibility = 'hidden';

      // Detect exact highest-raised boot frame and lowest-flat-on-ground boot frame
      let raisedIdx = 0;
      let flatIdx = rawFrames.length - 1;
      let minBootY = Infinity;
      let maxBootY = -1;

      rawFrames.forEach((item, idx) => {
        if (item.boot.maxY < minBootY) {
          minBootY = item.boot.maxY;
          raisedIdx = idx;
        }
        if (item.boot.maxY > maxBootY) {
          maxBootY = item.boot.maxY;
          flatIdx = idx;
        }
      });

      let ordered;
      if (raisedIdx < flatIdx) {
        ordered = rawFrames.slice(raisedIdx, flatIdx + 1);
      } else if (raisedIdx > flatIdx) {
        ordered = [...rawFrames.slice(raisedIdx), ...rawFrames.slice(0, flatIdx + 1)];
      } else {
        ordered = rawFrames;
      }

      stompFrames = ordered.map((item) => item.canvas);

      const impact = ordered[ordered.length - 1];
      const soleXPct = Math.max(30, Math.min(82, (impact.boot.soleX / impact.canvas.width) * 100));
      const soleYPct = Math.max(54, Math.min(92, (impact.boot.maxY / impact.canvas.height) * 100));
      stage.style.setProperty('--boot-sole-x', `${soleXPct.toFixed(1)}%`);
      stage.style.setProperty('--boot-sole-y', `${soleYPct.toFixed(1)}%`);
      stage.dataset.stompCaptured = String(stompFrames.length);

      lastDrawnIdx = -1;
      applyProgress(reducedMotion ? 1 : computeScrollProgress());
    }

    // Deterministic fallback: step `currentTime` sequentially on `seeked` if play() stalls or is blocked
    function runSeekStepCapture() {
      if (disposed || captureState === 'done' || !stompVideo.videoWidth) return;
      const dur = Number.isFinite(stompVideo.duration) && stompVideo.duration > 0 ? stompVideo.duration : 2.0;
      const steps = 28;
      const rawFrames = [];
      let stepIdx = 0;

      function grabStep() {
        if (disposed || captureState === 'done') return;
        const c = document.createElement('canvas');
        c.width = stompVideo.videoWidth;
        c.height = stompVideo.videoHeight;
        c.getContext('2d').drawImage(stompVideo, 0, 0, c.width, c.height);
        rawFrames.push({ canvas: c, time: stompVideo.currentTime, boot: measureBootSole(c) });

        stepIdx += 1;
        if (stepIdx >= steps) {
          stompVideo.removeEventListener('seeked', grabStep);
          commitCapturedFrames(rawFrames);
          return;
        }
        stompVideo.currentTime = Math.min(dur - 0.01, (stepIdx / (steps - 1)) * (dur - 0.02));
      }

      stompVideo.pause();
      stompVideo.addEventListener('seeked', grabStep);
      stompVideo.currentTime = 0.001;
    }

    function startFrameCapture() {
      if (captureState !== 'idle' || disposed || stompVideo.readyState < 2 || !stompVideo.videoWidth) return;
      captureState = 'capturing';
      stompVideo.style.visibility = 'visible';

      const rawFrames = [];
      let lastCapturedTime = -1;
      let finalized = false;

      function snapFrame() {
        if (stompVideo.readyState < 2 || !stompVideo.videoWidth) return;
        const t = stompVideo.currentTime;
        if (Math.abs(t - lastCapturedTime) < 0.014) return;
        lastCapturedTime = t;
        const c = document.createElement('canvas');
        c.width = stompVideo.videoWidth;
        c.height = stompVideo.videoHeight;
        c.getContext('2d').drawImage(stompVideo, 0, 0, c.width, c.height);
        const boot = measureBootSole(c);
        rawFrames.push({ canvas: c, time: t, boot });

        if (rawFrames.length === 1) {
          stompCanvas.width = c.width;
          stompCanvas.height = c.height;
          stompCtx.clearRect(0, 0, c.width, c.height);
          stompCtx.drawImage(c, 0, 0);
        }
      }

      function finishPlayPass() {
        if (finalized || disposed || captureState === 'done') return;
        finalized = true;
        stompVideo.removeEventListener('ended', finishPlayPass);
        if (captureRaf) {
          cancelAnimationFrame(captureRaf);
          captureRaf = 0;
        }
        if (captureSafetyTimer) {
          clearTimeout(captureSafetyTimer);
          captureSafetyTimer = 0;
        }
        snapFrame();
        // If playback capture got enough smooth frames, commit; otherwise run deterministic seek-step fallback
        if (rawFrames.length >= 10) {
          commitCapturedFrames(rawFrames);
        } else {
          runSeekStepCapture();
        }
      }

      function pollFrame() {
        captureRaf = 0;
        if (finalized || disposed || captureState === 'done') return;
        snapFrame();
        const dur = Number.isFinite(stompVideo.duration) && stompVideo.duration > 0 ? stompVideo.duration : 2.0;
        if (stompVideo.ended || stompVideo.currentTime >= dur - 0.025 || rawFrames.length >= 90) {
          finishPlayPass();
          return;
        }
        captureRaf = requestAnimationFrame(pollFrame);
      }

      stompVideo.addEventListener('ended', finishPlayPass);
      captureSafetyTimer = setTimeout(finishPlayPass, 2600);

      stompVideo.currentTime = 0;
      stompVideo.playbackRate = 1.5;
      stompVideo.play().then(() => {
        if (disposed || finalized) return;
        captureRaf = requestAnimationFrame(pollFrame);
      }).catch(() => {
        if (disposed || finalized) return;
        finalized = true;
        stompVideo.removeEventListener('ended', finishPlayPass);
        if (captureSafetyTimer) {
          clearTimeout(captureSafetyTimer);
          captureSafetyTimer = 0;
        }
        runSeekStepCapture();
      });
    }

    function maybeStartCapture() {
      if (captureState !== 'idle' || disposed) return;
      const section = stage.closest('#making-hvl') || stage;
      const rect = section.getBoundingClientRect();
      const vh = window.innerHeight || 900;
      // Only start capturing when #making-hvl is within ~1.4 viewports so Chrome never throttles offscreen decode
      if (rect.top < vh * 2.4 && rect.bottom > -vh * 1.4) {
        startFrameCapture();
      }
    }

    function updateOnScroll() {
      rafId = 0;
      if (disposed) return;
      maybeStartCapture();
      const p = reducedMotion ? 1 : computeScrollProgress();
      applyProgress(p);
    }

    function queueScroll() {
      if (!rafId) rafId = requestAnimationFrame(updateOnScroll);
    }

    const onStompLoaded = () => {
      // Draw initial frame immediately so stage is never blank even before scrolling near
      if (stompVideo.videoWidth && !stompCanvas.width) {
        stompCanvas.width = stompVideo.videoWidth;
        stompCanvas.height = stompVideo.videoHeight;
        stompCtx.clearRect(0, 0, stompCanvas.width, stompCanvas.height);
        stompCtx.drawImage(stompVideo, 0, 0, stompCanvas.width, stompCanvas.height);
      }
      maybeStartCapture();
    };
    const onCrackSeeked = () => {
      if (crackActive) drawCrackFrame();
    };
    const onCrackLoaded = () => {
      if (crackActive) {
        const holdTime = Math.min(4.6, (crackVideo.duration || 5) - 0.1);
        if (reducedMotion || crackFinished) crackVideo.currentTime = holdTime;
      }
    };

    const observer = typeof IntersectionObserver !== 'undefined'
      ? new IntersectionObserver((entries) => {
          if (entries.some((e) => e.isIntersecting)) maybeStartCapture();
        }, { rootMargin: '1200px 0px' })
      : null;

    const sectionEl = stage.closest('#making-hvl') || stage;
    if (observer) observer.observe(sectionEl);

    stompVideo.addEventListener('loadeddata', onStompLoaded);
    crackVideo.addEventListener('loadeddata', onCrackLoaded);
    crackVideo.addEventListener('seeked', onCrackSeeked);

    window.addEventListener('scroll', queueScroll, { passive: true });
    window.addEventListener('resize', queueScroll);

    stompVideo.load();
    crackVideo.load();
    if (stompVideo.readyState >= 2) onStompLoaded();
    queueScroll();

    return () => {
      disposed = true;
      if (observer) observer.disconnect();
      if (rafId) cancelAnimationFrame(rafId);
      if (crackRaf) cancelAnimationFrame(crackRaf);
      if (captureRaf) cancelAnimationFrame(captureRaf);
      if (captureSafetyTimer) clearTimeout(captureSafetyTimer);
      window.removeEventListener('scroll', queueScroll);
      window.removeEventListener('resize', queueScroll);
      stompVideo.removeEventListener('loadeddata', onStompLoaded);
      crackVideo.removeEventListener('loadeddata', onCrackLoaded);
      crackVideo.removeEventListener('seeked', onCrackSeeked);
      stompVideo.pause();
      crackVideo.pause();
    };
  }, []);

  return (
    <div className="making-stomp-scene" ref={stageRef} aria-hidden="true">
      {/* Decorative grunge stars from project assets tinted crimson & ink-black */}
      <img className="making-star is-star-1 is-crimson" src={asset('images/sao-1-white.png')} alt="" decoding="async" />
      <img className="making-star is-star-2 is-ink" src={asset('images/sao-2-white.png')} alt="" decoding="async" />
      <img className="making-star is-star-3 is-crimson" src={asset('images/sao-3-white.png')} alt="" decoding="async" />
      <img className="making-star is-star-4 is-crimson" src={asset('images/sao-4-white.png')} alt="" decoding="async" />
      <img className="making-star is-star-5 is-ink" src={asset('images/sao-2-white.png')} alt="" decoding="async" />

      <video
        ref={crackVideoRef}
        src={asset('videos/web/wall-crack-green.mp4')}
        muted
        playsInline
        preload="auto"
        style={{ position: 'fixed', width: 2, height: 2, opacity: 0.01, pointerEvents: 'none', bottom: 0, right: 0 }}
      />
      <video
        ref={stompVideoRef}
        className="making-stomp-source"
        src={asset('videos/dam-chan.webm')}
        muted
        playsInline
        preload="auto"
      />
      <canvas className="making-crack-canvas" ref={crackCanvasRef} />
      <canvas className="making-stomp-canvas" ref={stompCanvasRef} />
    </div>
  );
}
