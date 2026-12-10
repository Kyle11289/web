import { useEffect, useRef } from 'react';

const VERT_SRC = `
attribute vec2 a_pos;
varying vec2 v_uv;
void main() {
  v_uv = a_pos * 0.5 + 0.5;
  gl_Position = vec4(a_pos, 0.0, 1.0);
}
`;

// Domain-warped dark-red silk/ribbon abstract gradient loop (smooth 60fps, zero banding)
const FRAG_SRC = `
precision highp float;
varying vec2 v_uv;
uniform float u_time;
uniform vec2 u_res;

float hash(vec2 p) {
  return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
}

float noise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(
    mix(hash(i + vec2(0.0, 0.0)), hash(i + vec2(1.0, 0.0)), u.x),
    mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x),
    u.y
  );
}

float fbm(vec2 p) {
  float v = 0.0;
  float a = 0.5;
  mat2 rot = mat2(0.80, -0.60, 0.60, 0.80);
  for (int i = 0; i < 4; i++) {
    v += a * noise(p);
    p = rot * p * 2.02 + vec2(1.7, 9.2);
    a *= 0.5;
  }
  return v;
}

void main() {
  vec2 uv = v_uv;
  float aspect = u_res.x / max(u_res.y, 1.0);
  vec2 p = (uv - 0.5) * vec2(aspect, 1.0) * 1.45;

  float t = u_time * 0.16;

  // Dual-stage domain warping for flowing liquid dark-red silk ribbons
  vec2 q = vec2(
    fbm(p + vec2(t * 0.75, -t * 0.45)),
    fbm(p + vec2(-t * 0.55 + 5.2, t * 0.65 + 1.3))
  );

  vec2 r = vec2(
    fbm(p + 2.4 * q + vec2(1.7 - t * 0.35, 9.2 + t * 0.42)),
    fbm(p + 2.4 * q + vec2(8.3 + t * 0.38, 2.8 - t * 0.31))
  );

  float f = fbm(p + 2.1 * r);

  // Flowing diagonal silk wave ridge
  float wave = sin((p.x * 1.35 + p.y * 0.95) + f * 3.8 - t * 1.25) * 0.5 + 0.5;
  float blend = clamp(mix(f, wave, 0.44), 0.0, 1.0);

  // Rich dark-red abstract palette: obsidian burgundy -> deep blood red -> glowing crimson
  vec3 cObsidian = vec3(0.085, 0.006, 0.014);
  vec3 cDarkRed  = vec3(0.36, 0.018, 0.032);
  vec3 cCrimson  = vec3(0.74, 0.055, 0.085);
  vec3 cGlow     = vec3(0.93, 0.13, 0.165);

  vec3 col = mix(cObsidian, cDarkRed, smoothstep(0.08, 0.42, blend));
  col = mix(col, cCrimson, smoothstep(0.38, 0.72, blend));
  col = mix(col, cGlow, smoothstep(0.70, 0.98, blend) * (0.65 + 0.35 * q.x));

  // Soft cinematic edge vignette so the HVL monoliths pop at center
  float dist = length((uv - 0.5) * vec2(1.15, 1.0));
  col *= 1.0 - smoothstep(0.45, 1.08, dist) * 0.42;

  // Subtle anti-banding dither grain
  float grain = (hash(gl_FragCoord.xy + fract(u_time)) - 0.5) * 0.016;
  col = clamp(col + grain, 0.0, 1.0);

  gl_FragColor = vec4(col, 1.0);
}
`;

function compileShader(gl, type, source) {
  const shader = gl.createShader(type);
  if (!shader) return null;
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    gl.deleteShader(shader);
    return null;
  }
  return shader;
}

export default function HeroRedFlow() {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const gl = canvas.getContext('webgl', {
      alpha: false,
      antialias: false,
      depth: false,
      stencil: false,
      powerPreference: 'low-power',
    });
    if (!gl) return;

    const vert = compileShader(gl, gl.VERTEX_SHADER, VERT_SRC);
    const frag = compileShader(gl, gl.FRAGMENT_SHADER, FRAG_SRC);
    if (!vert || !frag) return;

    const program = gl.createProgram();
    gl.attachShader(program, vert);
    gl.attachShader(program, frag);
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
      gl.deleteProgram(program);
      return;
    }

    const posLoc = gl.getAttribLocation(program, 'a_pos');
    const timeLoc = gl.getUniformLocation(program, 'u_time');
    const resLoc = gl.getUniformLocation(program, 'u_res');

    const buffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.bufferData(
      gl.ARRAY_BUFFER,
      new Float32Array([-1, -1, 1, -1, -1, 1, -1, 1, 1, -1, 1, 1]),
      gl.STATIC_DRAW
    );

    const reducedMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    let disposed = false;
    let isVisible = true;
    let rafId = 0;
    const startTime = performance.now();

    function resize() {
      const rect = canvas.getBoundingClientRect();
      // Cap resolution scale for buttery 60fps even on 4K displays
      const dpr = Math.min(window.devicePixelRatio || 1, 1.25);
      const w = Math.max(2, Math.round(rect.width * dpr));
      const h = Math.max(2, Math.round(rect.height * dpr));
      if (canvas.width !== w || canvas.height !== h) {
        canvas.width = w;
        canvas.height = h;
      }
      gl.viewport(0, 0, w, h);
    }

    function drawFrame(now) {
      if (disposed) return;
      rafId = 0;
      const elapsed = (now - startTime) * 0.001 + 6.0;
      gl.useProgram(program);
      gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
      gl.enableVertexAttribArray(posLoc);
      gl.vertexAttribPointer(posLoc, 2, gl.FLOAT, false, 0, 0);
      gl.uniform1f(timeLoc, elapsed);
      gl.uniform2f(resLoc, canvas.width, canvas.height);
      gl.drawArrays(gl.TRIANGLES, 0, 6);

      if (!reducedMotion && isVisible && !document.hidden) {
        rafId = requestAnimationFrame(drawFrame);
      }
    }

    function start() {
      if (!rafId && !disposed) rafId = requestAnimationFrame(drawFrame);
    }

    const observer = typeof IntersectionObserver !== 'undefined'
      ? new IntersectionObserver((entries) => {
          isVisible = entries.some((e) => e.isIntersecting);
          if (isVisible && !reducedMotion) start();
        }, { threshold: 0.01 })
      : null;
    if (observer) observer.observe(canvas);

    const onVisibility = () => {
      if (!document.hidden && isVisible && !reducedMotion) start();
    };
    const onResize = () => {
      resize();
      if (reducedMotion) drawFrame(performance.now());
    };

    window.addEventListener('resize', onResize);
    document.addEventListener('visibilitychange', onVisibility);

    resize();
    start();

    return () => {
      disposed = true;
      if (rafId) cancelAnimationFrame(rafId);
      if (observer) observer.disconnect();
      window.removeEventListener('resize', onResize);
      document.removeEventListener('visibilitychange', onVisibility);
      gl.deleteBuffer(buffer);
      gl.deleteProgram(program);
      gl.deleteShader(vert);
      gl.deleteShader(frag);
    };
  }, []);

  return <canvas className="hero-red-flow" ref={canvasRef} aria-hidden="true" />;
}
