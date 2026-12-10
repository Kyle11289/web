import { useEffect, useId, useRef, useState } from 'react';
import { asset } from './assets.js';
import { eacUv } from './eac.js';

const motionQuery = '(prefers-reduced-motion: reduce)';

function useVideo(containerRef) {
  const videoRef = useRef(null);
  const [visible, setVisible] = useState(false);
  const [reduced, setReduced] = useState(() => matchMedia(motionQuery).matches);
  const [wantsPlayback, setWantsPlayback] = useState(null);
  const [playing, setPlaying] = useState(false);
  const [muted, setMuted] = useState(true);
  const [failed, setFailed] = useState(false);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const motion = matchMedia(motionQuery);
    const container = containerRef.current;
    let inView = false;
    const updateVisibility = () => {
      const active = inView && !document.hidden;
      if (!active) videoRef.current.pause();
      setVisible(active);
    };
    const updateMotion = () => setReduced(motion.matches);
    const observer = new IntersectionObserver(([entry]) => {
      inView = entry.isIntersecting && entry.intersectionRatio >= 0.15;
      updateVisibility();
    }, { threshold: 0.15 });

    observer.observe(container);
    motion.addEventListener('change', updateMotion);
    document.addEventListener('visibilitychange', updateVisibility);
    return () => {
      observer.disconnect();
      motion.removeEventListener('change', updateMotion);
      document.removeEventListener('visibilitychange', updateVisibility);
    };
  }, [containerRef]);

  useEffect(() => {
    const video = videoRef.current;
    if (visible && (wantsPlayback ?? !reduced) && !failed) {
      video.play().catch(() => {});
    } else {
      video.pause();
    }
  }, [visible, wantsPlayback, reduced, failed]);

  useEffect(() => {
    const video = videoRef.current;
    return () => video.pause();
  }, []);

  useEffect(() => {
    if (muted || !visible) return;
    const video = videoRef.current;
    function fadeVolume() {
      const { top, bottom, height } = containerRef.current.getBoundingClientRect();
      const overlap = Math.max(0, Math.min(window.innerHeight, bottom) - Math.max(0, top));
      video.volume = height ? Math.min(1, overlap / Math.min(height, window.innerHeight)) : 0;
    }
    fadeVolume();
    window.addEventListener('scroll', fadeVolume, { passive: true });
    window.addEventListener('resize', fadeVolume);
    return () => {
      window.removeEventListener('scroll', fadeVolume);
      window.removeEventListener('resize', fadeVolume);
    };
  }, [containerRef, muted, visible]);

  function togglePlayback() {
    const video = videoRef.current;
    setWantsPlayback(video.paused);
    if (video.paused) video.play().catch(() => {});
    else video.pause();
  }

  function toggleSound() {
    const video = videoRef.current;
    video.muted = !video.muted;
    setMuted(video.muted);
  }

  return {
    visible, reduced, playing, muted, failed, ready, togglePlayback, toggleSound,
    videoProps: {
      ref: videoRef,
      muted,
      loop: true,
      playsInline: true,
      preload: 'none',
      onPlay: () => setPlaying(true),
      onPause: () => setPlaying(false),
      onCanPlay: () => setReady(true),
      onError: () => { setFailed(true); setPlaying(false); },
    },
  };
}

function VideoControls({ video, className, label, controls }) {
  const playbackLabel = video.playing ? 'Tạm dừng' : 'Phát tiếp';
  const soundLabel = video.muted ? 'Bật tiếng' : 'Tắt tiếng';
  if (video.failed) return <span className={`${className} media-play`} role="status">Không phát được video</span>;
  return (
    <>
      <button type="button" className={`${className} media-play`} onClick={video.togglePlayback}
        aria-controls={controls} aria-label={`${playbackLabel}: ${label}`}>
        {playbackLabel}
      </button>
      <button type="button" className={`${className}${video.muted ? '' : ' sound-active'}`}
        onClick={video.toggleSound} aria-controls={controls} aria-pressed={!video.muted} aria-label={`${soundLabel}: ${label}`}>
        {soundLabel}
      </button>
    </>
  );
}

export function PainCover() {
  const coverRef = useRef(null);
  const video = useVideo(coverRef);

  return (
    <div className="pain-project-hero video-visible" id="painHero" ref={coverRef}>
      <h2 className="visually-hidden">Nỗi đau</h2>
      <video {...video.videoProps} className="pain-cover-video" id="painVideo"
        src={asset('videos/idk.mp4')} poster={asset('images/5.jpg')} data-parallax="0.08" aria-label="Nỗi đau" />
      <div className="pain-cover-overlay" />
      <VideoControls video={video} className="chaos-sound pain-cover-sound" label="Nỗi đau" controls="painVideo" />
    </div>
  );
}

export function TrackVideo({ src, poster, label }) {
  const mediaRef = useRef(null);
  const video = useVideo(mediaRef);
  const id = useId();
  return (
    <div className="pain-track-media" ref={mediaRef}>
      <video {...video.videoProps} id={id} src={src} poster={poster} aria-label={label} />
      <VideoControls video={video} className="pain-track-sound" label={label} controls={id} />
    </div>
  );
}

export function ChaosCover() {
  const coverRef = useRef(null);
  const canvasRef = useRef(null);
  const video = useVideo(coverRef);
  const { ref: videoRef } = video.videoProps;
  const [started, setStarted] = useState(false);
  const [panoramaReady, setPanoramaReady] = useState(false);
  const panoramaRef = useRef(null);

  useEffect(() => {
    if (video.visible && video.playing && video.ready) setStarted(true);
  }, [video.visible, video.playing, video.ready]);

  useEffect(() => {
    if (!started) return;
    let disposed = false;
    let cleanup;
    import('three').then((three) => {
      if (disposed) return;
      const panorama = createPanorama(three, canvasRef.current, videoRef.current, setPanoramaReady);
      panoramaRef.current = panorama;
      panorama.active = !document.hidden && !videoRef.current.paused;
      panorama.draw();
      cleanup = panorama.dispose;
    }).catch(() => {
      if (!disposed) setPanoramaReady(false);
    });
    return () => {
      disposed = true;
      cleanup?.();
      panoramaRef.current = null;
    };
  }, [started, videoRef]);

  useEffect(() => {
    const panorama = panoramaRef.current;
    if (!panorama) return;
    panorama.active = video.visible && video.playing;
    if (panorama.active) panorama.draw();
  }, [video.visible, video.playing]);

  const interactive = panoramaReady && !video.failed;
  return (
    <section className="chaos-360 is-video-visible" ref={coverRef}>
      <h2 className="visually-hidden">Hỗn loạn</h2>
      <div className="chaos-hero">
        <video {...video.videoProps} className={interactive ? '' : 'chaos-video-flat'} id="chaosVideo"
          src={asset('videos/360.mp4')} poster={asset('images/6.jpg')} aria-label="Hỗn loạn" />
        <div id="chaos360Canvas" ref={canvasRef} tabIndex={interactive ? 0 : -1}
          role={interactive ? 'group' : undefined} aria-hidden={!interactive}
          aria-label={interactive ? 'Toàn cảnh Hỗn loạn. Kéo hoặc dùng các phím mũi tên để xoay góc nhìn.' : undefined} />
        <div className="chaos-overlay" />
        {interactive && <p className="panorama-hint">Kéo hoặc dùng phím mũi tên để nhìn quanh</p>}
        <VideoControls video={video} className="chaos-sound" label="Hỗn loạn" controls="chaosVideo" />
      </div>
    </section>
  );
}

function createPanorama(three, container, video, onReady) {
  const renderer = new three.WebGLRenderer({ antialias: true });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  const scene = new three.Scene();
  const camera = new three.PerspectiveCamera(75, 1, 0.1, 1100);
  const subdivisions = 32;
  const geometry = new three.BoxGeometry(1000, 1000, 1000, subdivisions, subdivisions, subdivisions);
  const faces = ['right', 'left', 'up', 'down', 'front', 'back'];
  const positions = geometry.attributes.position;
  const coords = geometry.attributes.uv;
  for (let index = 0; index < positions.count; index++) {
    const face = faces[Math.floor(index / ((subdivisions + 1) ** 2))];
    const uv = eacUv([positions.getX(index), positions.getY(index), positions.getZ(index)], video.videoWidth, video.videoHeight, face);
    coords.setXY(index, ...uv);
  }
  coords.needsUpdate = true;
  const texture = new three.VideoTexture(video);
  texture.colorSpace = three.SRGBColorSpace;
  const material = new three.MeshBasicMaterial({ map: texture, side: three.BackSide });
  const room = new three.Mesh(geometry, material);
  // Looking toward +Z from inside the atlas reverses screen-right; reflect X
  // so lettering and the room retain the source video's handedness.
  room.scale.x = -1;
  scene.add(room);
  container.append(renderer.domElement);

  const controller = new AbortController();
  const options = { signal: controller.signal };
  const motion = matchMedia(motionQuery);
  let frame;
  let ready = false;
  let contextLost = false;
  let longitude = 90;
  let latitude = 0;
  let targetLongitude = 90;
  let targetLatitude = 0;
  let drag;

  const panorama = { active: false, draw, dispose };

  function draw() {
    if (frame === undefined && !contextLost) frame = requestAnimationFrame(render);
  }

  function render() {
    frame = undefined;
    if (video.readyState < video.HAVE_CURRENT_DATA) return;
    const easing = motion.matches ? 1 : 0.15;
    longitude += (targetLongitude - longitude) * easing;
    latitude += (targetLatitude - latitude) * easing;
    const phi = three.MathUtils.degToRad(90 - latitude);
    const theta = three.MathUtils.degToRad(longitude);
    camera.lookAt(Math.sin(phi) * Math.cos(theta), Math.cos(phi), Math.sin(phi) * Math.sin(theta));
    renderer.render(scene, camera);
    if (!ready) {
      ready = true;
      onReady(true);
    }
    if (panorama.active || Math.abs(targetLongitude - longitude) + Math.abs(targetLatitude - latitude) > 0.05) draw();
  }

  function lookAround(nextLongitude, nextLatitude) {
    targetLongitude = nextLongitude;
    targetLatitude = three.MathUtils.clamp(nextLatitude, -85, 85);
    draw();
  }

  container.addEventListener('pointerdown', (event) => {
    if (!ready || event.button !== 0) return;
    drag = { id: event.pointerId, x: event.clientX, y: event.clientY, longitude: targetLongitude, latitude: targetLatitude };
    container.setPointerCapture(event.pointerId);
  }, options);
  container.addEventListener('pointermove', (event) => {
    if (drag?.id !== event.pointerId) return;
    lookAround(drag.longitude - (event.clientX - drag.x) * 0.15, drag.latitude + (event.clientY - drag.y) * 0.15);
  }, options);
  container.addEventListener('lostpointercapture', () => { drag = null; }, options);
  container.addEventListener('keydown', (event) => {
    const offset = { ArrowLeft: [8, 0], ArrowRight: [-8, 0], ArrowUp: [0, 8], ArrowDown: [0, -8] }[event.key];
    if (!offset) return;
    event.preventDefault();
    lookAround(targetLongitude + offset[0], targetLatitude + offset[1]);
  }, options);
  video.addEventListener('loadeddata', draw, options);
  video.addEventListener('playing', draw, options);
  renderer.domElement.addEventListener('webglcontextlost', (event) => {
    event.preventDefault();
    cancelAnimationFrame(frame);
    frame = undefined;
    contextLost = true;
    ready = false;
    renderer.domElement.style.visibility = 'hidden';
    onReady(false);
  }, options);
  renderer.domElement.addEventListener('webglcontextrestored', () => {
    contextLost = false;
    renderer.domElement.style.visibility = '';
    draw();
  }, options);

  const resize = new ResizeObserver(([{ contentRect: { width, height } }]) => {
    if (!width || !height) return;
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
    renderer.setSize(width, height, false);
    draw();
  });
  resize.observe(container);

  function dispose() {
    controller.abort();
    resize.disconnect();
    cancelAnimationFrame(frame);
    geometry.dispose();
    texture.dispose();
    material.dispose();
    renderer.dispose();
    renderer.domElement.remove();
  }

  return panorama;
}
