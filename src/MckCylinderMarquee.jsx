import { useEffect, useRef } from 'react';
import * as THREE from 'three';

const FONT_FAMILY = "'HVL Anton', Impact, 'Arial Narrow', sans-serif";

function drawFitText(ctx, text, x, y, w, h, { color = '#ffffff', bg = null, padX = 0, padY = 0 } = {}) {
  if (bg) {
    ctx.fillStyle = bg;
    ctx.fillRect(x, y, w, h);
  }
  const innerW = Math.max(4, w - padX * 2);
  const innerH = Math.max(4, h - padY * 2);

  ctx.save();
  ctx.font = `400 320px ${FONT_FAMILY}`;
  ctx.textBaseline = 'alphabetic';
  ctx.textAlign = 'left';

  const m = ctx.measureText(text);
  const ascent = m.actualBoundingBoxAscent || 244;
  const descent = m.actualBoundingBoxDescent || 6;
  const glyphW = Math.max(1, (m.actualBoundingBoxRight ?? m.width) + Math.max(0, m.actualBoundingBoxLeft ?? 0));
  const glyphH = Math.max(1, ascent + descent);

  const scaleX = innerW / glyphW;
  const scaleY = innerH / glyphH;

  ctx.translate(x + padX, y + padY);
  ctx.scale(scaleX, scaleY);
  ctx.fillStyle = color;
  ctx.fillText(text, m.actualBoundingBoxLeft ?? 0, ascent);
  ctx.restore();
}

function drawTypographyWall(canvas) {
  const W = canvas.width;
  const H = canvas.height;
  const ctx = canvas.getContext('2d');

  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';

  ctx.fillStyle = '#050505';
  ctx.fillRect(0, 0, W, H);

  // Draw in normalized 4096 x 1024 virtual coordinates scaled cleanly to actual HD canvas (up to 8192 x 2048)
  ctx.save();
  ctx.scale(W / 4096, H / 1024);

  // Seamless 2-half pure-typography wall (ZERO photos, ZERO fuzzy grain)
  for (let half = 0; half < 2; half++) {
    const ox = half * 2048;

    // ── BLOCK 1 (ox + 0 .. 520): Monumental "NO LABEL" + "MCK" ──
    drawFitText(ctx, 'NO', ox + 12, 16, 496, 184);
    drawFitText(ctx, 'LABEL', ox + 12, 212, 496, 266);
    drawFitText(ctx, 'HVL', ox + 12, 490, 178, 72, { bg: '#ffffff', color: '#050505', padX: 8, padY: 5 });
    drawFitText(ctx, 'MCK', ox + 202, 490, 306, 72);
    drawFitText(ctx, 'MCK', ox + 12, 574, 496, 434);

    // ── BLOCK 2 (ox + 528 .. 1188): Interlocking "NGHIEM VU HOANG LONG" + "HVL" + "MCK" ──
    drawFitText(ctx, 'NGHIEM', ox + 532, 16, 650, 292);
    drawFitText(ctx, 'VU', ox + 532, 320, 198, 170);
    drawFitText(ctx, 'HOANG', ox + 744, 320, 438, 102);
    drawFitText(ctx, 'NO LABEL · HVL', ox + 744, 432, 438, 58);
    drawFitText(ctx, 'LONG', ox + 532, 502, 650, 250);
    drawFitText(ctx, 'HVL', ox + 532, 764, 218, 244);
    drawFitText(ctx, 'NO LABEL', ox + 762, 764, 248, 114);
    drawFitText(ctx, 'MCK', ox + 762, 888, 248, 120);
    drawFitText(ctx, 'MCK', ox + 1022, 764, 160, 244);

    // ── BLOCK 3 (ox + 1200 .. 1660): Towering "HVL" + "MCK" + "NO LABEL" ──
    drawFitText(ctx, 'HVL', ox + 1204, 16, 452, 468);
    drawFitText(ctx, 'MCK', ox + 1204, 496, 172, 56, { bg: '#ffffff', color: '#050505', padX: 8, padY: 5 });
    drawFitText(ctx, 'NO LABEL', ox + 1388, 496, 268, 56);
    drawFitText(ctx, 'NO', ox + 1204, 564, 164, 176);
    drawFitText(ctx, 'HVL', ox + 1204, 752, 164, 256);
    drawFitText(ctx, 'LABEL', ox + 1380, 564, 276, 444);

    // ── BLOCK 4 (ox + 1672 .. 2036): Ultra-condensed "MCK" / "NGHIEM VU HOANG LONG" ──
    drawFitText(ctx, 'MCK', ox + 1676, 16, 356, 368);
    drawFitText(ctx, 'NGHIEM VU', ox + 1676, 396, 356, 128);
    drawFitText(ctx, 'HOANG', ox + 1676, 536, 356, 172);
    drawFitText(ctx, 'LONG', ox + 1676, 720, 356, 288);
  }

  ctx.restore();
}

const VERTEX_SHADER = /* glsl */ `
  varying vec2 vUv;
  varying float vScreenX;
  varying float vNormalZ;

  void main() {
    vUv = uv;
    vec3 viewNormal = normalize(normalMatrix * normal);
    vNormalZ = viewNormal.z;
    vec4 clipPos = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
    vScreenX = clipPos.x / max(clipPos.w, 0.0001);
    gl_Position = clipPos;
  }
`;

const FRAGMENT_SHADER = /* glsl */ `
  uniform sampler2D uMap;
  uniform float uTime;
  uniform float uReducedMotion;

  varying vec2 vUv;
  varying float vScreenX;
  varying float vNormalZ;

  float hash11(float p) {
    return fract(sin(p * 127.1) * 43758.5453123);
  }

  void main() {
    vec4 tex = texture2D(uMap, vUv);
    // Razor-sharp letter mask from crisp HD typography texture
    float ink = smoothstep(0.08, 0.72, tex.r);

    // Smooth zone in the middle of the curved screen (White -> Red LED -> White)
    float centerMask = smoothstep(0.44, 0.02, abs(vScreenX));
    float centerCore = smoothstep(0.24, 0.0, abs(vScreenX));

    // Energetic red LED flicker when letters pass through the center
    float pulseA = 0.5 + 0.5 * sin(uTime * 11.5);
    float pulseB = 0.5 + 0.5 * sin(uTime * 26.0 + vUv.y * 9.0);
    float tick = floor(uTime * 15.0);
    float spark = step(0.72, hash11(tick)) * 0.35 + step(0.88, hash11(tick + 19.3)) * 0.25;
    float ledFlicker = clamp(0.62 + 0.34 * pulseA + 0.16 * pulseB + spark, 0.54, 1.38);
    ledFlicker = mix(ledFlicker, 1.0, uReducedMotion);

    // Subtle micro-LED scanline lattice ONLY inside the red-lit center
    float ledScan = 0.90 + 0.10 * sin(vUv.y * 420.0);

    // White letters on curved flanks -> vivid glowing LED red at center -> back to white
    vec3 whiteInk = vec3(0.98, 0.975, 0.965);
    vec3 redLedBase = vec3(1.0, 0.06, 0.13) * ledFlicker * ledScan;
    vec3 redLedHot = vec3(1.0, 0.34, 0.38) * max(0.0, ledFlicker - 0.96) * centerCore;
    vec3 redLedInk = redLedBase + redLedHot;

    vec3 letterColor = mix(whiteInk, redLedInk, centerMask);

    // Subtle dark crimson LED ambient glow behind center letters
    vec3 bgColor = vec3(0.02, 0.02, 0.022) + vec3(0.09, 0.008, 0.014) * centerCore * ledFlicker;

    // 3D cylindrical depth falloff toward curved left/right flanks
    float sideShade = mix(0.32, 1.0, pow(clamp(vNormalZ, 0.0, 1.0), 0.68));
    vec3 finalColor = mix(bgColor, letterColor, ink) * sideShade;

    gl_FragColor = vec4(finalColor, 1.0);
  }
`;

export default function MckCylinderMarquee() {
  const hostRef = useRef(null);

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return undefined;

    let disposed = false;
    let rafId = 0;
    let isPaused = false;
    let isInView = true;

    const motion = window.matchMedia('(prefers-reduced-motion: reduce)');

    const renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: true,
      powerPreference: 'high-performance',
    });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setClearColor(0x000000, 0);
    renderer.domElement.className = 'mck-cylinder-canvas';
    host.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(44, 2, 0.1, 40);

    // Ultra-crisp HD texture (8192 x 2048 when GPU supports it, else 4096 x 1024)
    const maxTex = renderer.capabilities.maxTextureSize || 4096;
    const texW = maxTex >= 8192 ? 8192 : 4096;
    const texH = texW / 4;

    const texCanvas = document.createElement('canvas');
    texCanvas.width = texW;
    texCanvas.height = texH;

    const texture = new THREE.CanvasTexture(texCanvas);
    texture.wrapS = THREE.RepeatWrapping;
    texture.wrapT = THREE.ClampToEdgeWrapping;
    texture.minFilter = THREE.LinearMipmapLinearFilter;
    texture.magFilter = THREE.LinearFilter;
    texture.generateMipmaps = true;
    texture.anisotropy = renderer.capabilities.getMaxAnisotropy();

    const RADIUS = 3.6;
    const HEIGHT = 1.82;
    const geometry = new THREE.CylinderGeometry(RADIUS, RADIUS, HEIGHT, 160, 1, true);

    const uniforms = {
      uMap: { value: texture },
      uTime: { value: 0 },
      uReducedMotion: { value: motion.matches ? 1.0 : 0.0 },
    };

    const material = new THREE.ShaderMaterial({
      uniforms,
      vertexShader: VERTEX_SHADER,
      fragmentShader: FRAGMENT_SHADER,
      side: THREE.FrontSide,
    });

    const cylinder = new THREE.Mesh(geometry, material);
    scene.add(cylinder);

    function resize() {
      const rect = host.getBoundingClientRect();
      const w = Math.max(1, Math.round(rect.width));
      const h = Math.max(1, Math.round(rect.height));
      renderer.setSize(w, h, false);
      const aspect = w / h;
      camera.aspect = aspect;
      camera.updateProjectionMatrix();

      const halfVfovRad = THREE.MathUtils.degToRad(camera.fov * 0.5);
      const tanHalfV = Math.tan(halfVfovRad);
      // Fill ~94% of section height and ~98% of section width for monumental full-bleed impact
      const zForHeight = RADIUS + (HEIGHT * 0.5) / (tanHalfV * 0.94);
      const sinHalfH = Math.sin(Math.atan(tanHalfV * aspect));
      const zForWidth = RADIUS / (sinHalfH * 0.985);

      camera.position.set(0, 0, Math.max(zForHeight, zForWidth));
      camera.lookAt(0, 0, 0);
      renderer.render(scene, camera);
    }

    const resizeObserver = new ResizeObserver(resize);
    resizeObserver.observe(host);
    resize();

    Promise.all([
      document.fonts?.load?.(`400 200px ${FONT_FAMILY}`).catch(() => {}),
      document.fonts?.ready?.catch(() => {}),
    ]).then(() => {
      if (disposed) return;
      drawTypographyWall(texCanvas);
      texture.needsUpdate = true;
      renderer.render(scene, camera);
    });

    const io = new IntersectionObserver((entries) => {
      isInView = Boolean(entries[0]?.isIntersecting);
    }, { rootMargin: '140px 0px' });
    io.observe(host);

    const onEnter = () => { isPaused = true; };
    const onLeave = () => { isPaused = false; };
    const onMotionChange = () => {
      uniforms.uReducedMotion.value = motion.matches ? 1.0 : 0.0;
    };
    host.addEventListener('pointerenter', onEnter);
    host.addEventListener('pointerleave', onLeave);
    host.addEventListener('focusin', onEnter);
    host.addEventListener('focusout', onLeave);
    motion.addEventListener('change', onMotionChange);

    let lastTime = performance.now();
    const ROTATE_SPEED = 0.24;

    function tick(now) {
      if (disposed) return;
      rafId = requestAnimationFrame(tick);
      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;

      if (!isInView) return;
      uniforms.uTime.value += dt;
      if (!isPaused && !motion.matches) {
        cylinder.rotation.y -= ROTATE_SPEED * dt;
      }
      renderer.render(scene, camera);
    }

    rafId = requestAnimationFrame(tick);

    return () => {
      disposed = true;
      cancelAnimationFrame(rafId);
      io.disconnect();
      resizeObserver.disconnect();
      host.removeEventListener('pointerenter', onEnter);
      host.removeEventListener('pointerleave', onLeave);
      host.removeEventListener('focusin', onEnter);
      host.removeEventListener('focusout', onLeave);
      motion.removeEventListener('change', onMotionChange);
      geometry.dispose();
      material.dispose();
      texture.dispose();
      renderer.dispose();
      renderer.domElement.remove();
    };
  }, []);

  return (
    <div
      ref={hostRef}
      className="mck-marquee mck-cylinder-marquee"
      role="img"
      aria-label="MCK — HVL — NO LABEL — NGHIEM VU HOANG LONG"
      tabIndex={0}
      aria-description="Dải chữ 3D xoay vòng MCK, HVL, NO LABEL, NGHIEM VU HOANG LONG với hiệu ứng đèn LED đỏ ở trung tâm. Di chuột hoặc đặt tiêu điểm để tạm dừng."
    />
  );
}
