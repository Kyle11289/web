import { coverCrop } from './image-cover.js';

const dropCount = 16;
const lifetime = 2.8;

const vertexSource = `
  attribute vec2 position;
  varying vec2 uv;
  void main() {
    uv = position * .5 + .5;
    gl_Position = vec4(position, 0., 1.);
  }
`;

const fragmentSource = `
  precision highp float;
  uniform sampler2D photo;
  uniform vec2 size;
  uniform vec2 crop;
  uniform vec2 cropOffset;
  uniform float time;
  uniform float highlight;
  uniform vec4 drops[${dropCount}];
  varying vec2 uv;

  void main() {
    vec2 pixel = uv * size;
    vec2 offset = vec2(0.);
    float light = 0.;
    for (int i = 0; i < ${dropCount}; i++) {
      vec4 drop = drops[i];
      float age = time - drop.z;
      if (drop.w == 0. || age >= ${lifetime}) continue;
      vec2 delta = pixel - drop.xy * size;
      float distance = length(delta);
      float width = 32. + 37. * age;
      float front = (distance - age * 245.) / width;
      float strength = exp(-front * front - 1.35 * age) * drop.w;
      strength *= smoothstep(0., .12, age) * (1. - smoothstep(2.2, ${lifetime}, age));
      float phase = front * 4.6;
      offset += delta / max(distance, 1.) * cos(phase) * strength;
      light += sin(phase) * strength;
    }
    vec2 samplePoint = clamp(uv + offset * 12. / size, 0., 1.);
    vec3 color = texture2D(photo, samplePoint * crop + cropOffset).rgb;
    gl_FragColor = vec4(color + light * highlight, 1.);
  }
`;

function createWater(canvas, photo, highlight) {
  const gl = canvas.getContext('webgl', { alpha: false, antialias: false, powerPreference: 'low-power' });
  if (!gl) return null;

  const program = gl.createProgram();
  for (const [type, source] of [[gl.VERTEX_SHADER, vertexSource], [gl.FRAGMENT_SHADER, fragmentSource]]) {
    const shader = gl.createShader(type);
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    gl.attachShader(program, shader);
    gl.deleteShader(shader);
  }
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    gl.deleteProgram(program);
    return null;
  }
  gl.useProgram(program);
  gl.uniform1f(gl.getUniformLocation(program, 'highlight'), highlight);

  const buffer = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
  const position = gl.getAttribLocation(program, 'position');
  gl.enableVertexAttribArray(position);
  gl.vertexAttribPointer(position, 2, gl.FLOAT, false, 0, 0);

  const texture = gl.createTexture();
  gl.bindTexture(gl.TEXTURE_2D, texture);
  gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, photo);

  const uniforms = Object.fromEntries(['size', 'crop', 'cropOffset', 'time', 'drops[0]'].map((name) => [name, gl.getUniformLocation(program, name)]));
  let cropSize = '';
  return {
    draw(time, drops) {
      const width = canvas.clientWidth;
      const height = canvas.clientHeight;
      if (!width || !height) return;
      const density = Math.min(window.devicePixelRatio, 1.25, 1600 / width);
      const pixelsWide = Math.round(width * density);
      const pixelsHigh = Math.round(height * density);
      if (canvas.width !== pixelsWide) canvas.width = pixelsWide;
      if (canvas.height !== pixelsHigh) canvas.height = pixelsHigh;
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.uniform2f(uniforms.size, width, height);
      if (cropSize !== `${width}/${height}`) {
        const crop = coverCrop(width, height, photo.naturalWidth, photo.naturalHeight, getComputedStyle(photo).objectPosition);
        gl.uniform2f(uniforms.crop, ...crop.scale);
        gl.uniform2f(uniforms.cropOffset, ...crop.offset);
        cropSize = `${width}/${height}`;
      }
      gl.uniform1f(uniforms.time, time);
      gl.uniform4fv(uniforms['drops[0]'], drops);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      canvas.classList.add('is-active');
    },
    dispose() {
      gl.deleteTexture(texture);
      gl.deleteBuffer(buffer);
      gl.deleteProgram(program);
    },
  };
}

export function mountHeroWater(hero, motion) {
  const photo = hero.querySelector('.hero-image img');
  if (!photo) return () => {};
  const highlight = Number(hero.dataset.waterHighlight ?? .018);
  const canvas = document.createElement('canvas');
  canvas.className = 'hero-water';
  photo.after(canvas);
  const drops = new Float32Array(dropCount * 4);
  const started = performance.now();
  let water;
  let frame = 0;
  let nextDrop = 0;
  let lastDrop = -Infinity;

  function stop() {
    cancelAnimationFrame(frame);
    frame = 0;
    lastDrop = -Infinity;
    drops.fill(0);
    canvas.classList.remove('is-active');
  }

  function render(now) {
    const time = (now - started) / 1000;
    if (document.hidden || hero.getBoundingClientRect().bottom <= 0 || time - lastDrop >= lifetime) {
      stop();
      return;
    }
    water.draw(time, drops);
    frame = requestAnimationFrame(render);
  }

  function drop(event) {
    if (motion.matches || !photo.naturalWidth) return;
    const time = (performance.now() - started) / 1000;
    if (time - lastDrop < .14) return;
    if (water === undefined) {
      try { water = createWater(canvas, photo, highlight); }
      catch { water = null; }
    }
    if (!water) return;
    const bounds = canvas.getBoundingClientRect();
    drops.set([(event.clientX - bounds.left) / bounds.width, (bounds.bottom - event.clientY) / bounds.height, time, .9], nextDrop * 4);
    nextDrop = (nextDrop + 1) % dropCount;
    lastDrop = time;
    if (!frame) frame = requestAnimationFrame(render);
  }

  function loseContext() {
    stop();
    water = null;
  }

  const events = new AbortController();
  const options = { signal: events.signal, passive: true };
  hero.addEventListener('pointerdown', drop, options);
  hero.addEventListener('pointermove', drop, options);
  canvas.addEventListener('webglcontextlost', loseContext, options);
  motion.addEventListener('change', stop, options);
  document.addEventListener('visibilitychange', stop, options);
  return () => {
    events.abort();
    stop();
    water?.dispose();
    canvas.remove();
  };
}
