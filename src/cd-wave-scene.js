import * as THREE from 'three';
import { detailDistance, galleryDistance } from './cd-wave-layout.js';
// Adapted from the standalone CD wave gallery supplied by the site owner.
export function mountCdWave(container, ALBUMS, onSelection, onPlayback = () => {}, onHover = () => {}) {
const controller = new AbortController();
let disposed = false, frame = 0, visible = true;
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
const listen = (target, event, fn, options = {}) => target.addEventListener(event, fn, {...options, signal: controller.signal});
function mulberry32(seed) {
  let a=seed>>>0;
  return () => { a=(a+0x6d2b79f5)|0; let t=Math.imul(a^(a>>>15),1|a); t=(t+Math.imul(t^(t>>>7),61|t))^t; return ((t^(t>>>14))>>>0)/4294967296; };
}
    function applyCdHubOverlay(ctx, size) {
      const c = size * 0.5;
      const rOuter = size * 0.5;
      const rBarcodeOut = rOuter * 0.368;
      const rBarcodeIn = rOuter * 0.312;
      const rMirrorIn = rOuter * 0.258;
      const rClearIn = rOuter * 0.145;

      // Subtle glossy outer chamfer bevel
      const outerGrad = ctx.createRadialGradient(c, c, rOuter * 0.945, c, c, rOuter);
      outerGrad.addColorStop(0, 'rgba(0,0,0,0)');
      outerGrad.addColorStop(0.92, 'rgba(255,255,255,0.18)');
      outerGrad.addColorStop(1, 'rgba(0,0,0,0.55)');
      ctx.fillStyle = outerGrad;
      ctx.beginPath();
      ctx.arc(c, c, rOuter, 0, Math.PI * 2);
      ctx.fill();

      ctx.save();

      // Deep glossy black optical clamping ring
      const clampBg = ctx.createRadialGradient(c, c, rClearIn, c, c, rBarcodeOut);
      clampBg.addColorStop(0, '#040406');
      clampBg.addColorStop(0.55, '#0a0b0e');
      clampBg.addColorStop(0.75, '#1a1c22');
      clampBg.addColorStop(0.84, '#08090b');
      clampBg.addColorStop(1, '#101216');
      ctx.beginPath();
      ctx.arc(c, c, rBarcodeOut, 0, Math.PI * 2);
      ctx.fillStyle = clampBg;
      ctx.fill();

      // Radial optical matrix barcode ticks around clamping ring
      const rng = mulberry32(90210);
      ctx.save();
      ctx.translate(c, c);
      const tickCount = 156;
      for (let i = 0; i < tickCount; i++) {
        const ang = (i / tickCount) * Math.PI * 2;
        const lightBias =
          Math.max(0, Math.cos(ang + 2.15)) * 0.9 +
          Math.max(0, Math.cos(ang - 0.95)) * 0.38;
        if (rng() > 0.30 && lightBias > 0.08) {
          ctx.save();
          ctx.rotate(ang);
          const alpha = Math.min(0.92, lightBias * (0.45 + rng() * 0.72));
          ctx.fillStyle = `rgba(235, 240, 248, ${alpha.toFixed(2)})`;
          const w = 1.6 + rng() * 2.8;
          ctx.fillRect(-w * 0.5, -rBarcodeOut + 4, w, (rBarcodeOut - rBarcodeIn) - 6);
          ctx.restore();
        }
      }
      ctx.restore();

      // Crisp specular metallic reflection crescents
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.80)';
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.arc(c, c, (rBarcodeIn + rMirrorIn) * 0.5, -Math.PI * 0.88, -Math.PI * 0.52);
      ctx.stroke();

      ctx.strokeStyle = 'rgba(220, 232, 248, 0.55)';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.arc(c, c, (rBarcodeIn + rMirrorIn) * 0.5, Math.PI * 0.08, Math.PI * 0.42);
      ctx.stroke();

      // Fine silver concentric groove rings
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.28)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(c, c, rBarcodeOut, 0, Math.PI * 2);
      ctx.stroke();

      ctx.strokeStyle = 'rgba(255, 255, 255, 0.34)';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.arc(c, c, rBarcodeIn, 0, Math.PI * 2);
      ctx.stroke();

      ctx.strokeStyle = 'rgba(255, 255, 255, 0.22)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(c, c, rMirrorIn, 0, Math.PI * 2);
      ctx.stroke();

      // Center dark spindle opening
      ctx.beginPath();
      ctx.arc(c, c, rClearIn, 0, Math.PI * 2);
      ctx.fillStyle = '#030304';
      ctx.fill();

      ctx.restore();
    }

    const textures = new Map();
    function createDiscTexture(album) {
      if (textures.has(album.image)) return textures.get(album.image);
      const canvas = document.createElement('canvas');
      canvas.width = canvas.height = 1024;
      const ctx = canvas.getContext('2d');
      ctx.fillStyle = '#151719'; ctx.fillRect(0,0,1024,1024);
      applyCdHubOverlay(ctx,1024);
      const texture = new THREE.CanvasTexture(canvas);
      texture.colorSpace = THREE.SRGBColorSpace;
      texture.anisotropy = 4;
      textures.set(album.image, texture);
      const image = new Image();
      image.onload = () => {
        if(disposed) return;
        const side=Math.min(image.naturalWidth,image.naturalHeight);
        ctx.drawImage(image,(image.naturalWidth-side)/2,(image.naturalHeight-side)/2,side,side,0,0,1024,1024);
        applyCdHubOverlay(ctx,1024); texture.needsUpdate=true;
      };
      image.src=album.image;
      return texture;
    }

    // =========================================================================
    // 3. CUSTOM IRIDESCENT CD DATA-SIDE SHADER (Smooth Silk Rainbow Diffraction)
    // =========================================================================
    function createCdBackMaterial() {
      return new THREE.ShaderMaterial({
        uniforms: {
          uLightDir1: { value: new THREE.Vector3(0.55, 0.72, 0.85).normalize() },
          uLightDir2: { value: new THREE.Vector3(-0.68, -0.42, 0.75).normalize() },
        },
        vertexShader: /* glsl */ `
          varying vec2 vUv;
          varying vec3 vWorldPos;
          varying vec3 vWorldNormal;

          void main() {
            vUv = uv;
            vec4 worldPos = modelMatrix * vec4(position, 1.0);
            vWorldPos = worldPos.xyz;
            vWorldNormal = normalize(mat3(modelMatrix) * normal);
            gl_Position = projectionMatrix * viewMatrix * worldPos;
          }
        `,
        fragmentShader: /* glsl */ `
          uniform vec3 uLightDir1;
          uniform vec3 uLightDir2;

          varying vec2 vUv;
          varying vec3 vWorldPos;
          varying vec3 vWorldNormal;

          vec3 spectral(float t) {
            return 0.5 + 0.5 * cos(6.2831853 * (t + vec3(0.00, 0.33, 0.67)));
          }

          void main() {
            vec2 p = (vUv - 0.5) * 2.0;
            float r = length(p);
            if (r > 1.0 || r < 0.145) discard;

            vec3 N = normalize(vWorldNormal);
            vec3 V = normalize(cameraPosition - vWorldPos);
            if (!gl_FrontFacing) N = -N;

            vec2 radial2D = normalize(p + vec2(1e-5));
            vec3 dPdx = dFdx(vWorldPos);
            vec3 dPdy = dFdy(vWorldPos);
            vec2 dUdx = dFdx(vUv);
            vec2 dUdy = dFdy(vUv);

            vec3 T_u = normalize(dPdx * dUdy.y - dPdy * dUdx.y + vec3(1e-5));
            vec3 T_v = normalize(cross(N, T_u));
            vec3 radialW = normalize(T_u * radial2D.x + T_v * radial2D.y);
            vec3 tangentW = normalize(cross(N, radialW));

            vec3 H1 = normalize(V + uLightDir1);
            vec3 H2 = normalize(V + uLightDir2);

            float ndv = clamp(dot(N, V), 0.0, 1.0);
            float fresnel = pow(1.0 - ndv, 3.0);

            float aniso1 = pow(max(0.0, 1.0 - abs(dot(tangentW, H1))), 7.0);
            float aniso2 = pow(max(0.0, 1.0 - abs(dot(tangentW, H2))), 6.0);

            float diff1 = dot(radialW, H1);
            float diff2 = dot(radialW, H2);

            vec3 rainbow1 = spectral(diff1 * 2.3 + r * 0.42 + 0.14);
            vec3 rainbow2 = spectral(diff2 * 2.0 - r * 0.32 + 0.56);

            vec3 silverBase = mix(vec3(0.40, 0.42, 0.46), vec3(0.74, 0.76, 0.80), 0.35 + 0.65 * pow(ndv, 0.7));

            vec3 dataColor = silverBase * (0.64 + 0.28 * aniso1 + 0.20 * aniso2);
            dataColor += rainbow1 * (0.22 + 0.42 * aniso1) * smoothstep(0.32, 0.40, r);
            dataColor += rainbow2 * (0.14 + 0.30 * aniso2) * smoothstep(0.32, 0.40, r);
            dataColor += sin(r * 280.0) * 0.015;

            float isMirrorRing = smoothstep(0.26, 0.28, r) * (1.0 - smoothstep(0.35, 0.365, r));
            float isClearHub = 1.0 - smoothstep(0.255, 0.275, r);

            vec3 mirrorCol = vec3(0.68, 0.70, 0.74) * (0.72 + 0.35 * aniso1);
            vec3 hubCol = vec3(0.10, 0.11, 0.13) + vec3(0.22) * fresnel;
            float ridge = exp(-pow((r - 0.215) / 0.012, 2.0));
            hubCol += vec3(0.26) * ridge;

            vec3 finalColor = mix(dataColor, mirrorCol, isMirrorRing * 0.85);
            finalColor = mix(finalColor, hubCol, isClearHub);
            finalColor += vec3(0.24) * smoothstep(0.965, 1.0, r);
            finalColor += vec3(0.14, 0.16, 0.20) * fresnel;

            // Gentle soft shoulder prevents clipping to flat white
            finalColor = finalColor / (1.0 + finalColor * 0.22);

            gl_FragColor = vec4(finalColor, 1.0);
          }
        `,
        side: THREE.FrontSide,
      });
    }

    // =========================================================================
    // 4. PHOTOREALISTIC CRYSTAL POLYCARBONATE SHADER (Matching Reference Photo)
    // =========================================================================
    function createCrystalPlasticMaterial({
      baseOpacity = 0.10,
      fresnelOpacity = 0.90,
      fresnelPower = 2.2,
      specBoost = 1.45,
      maxAlpha = 0.96,
      tint = 0xeff4ff,
      depthWrite = false,
      side = THREE.FrontSide,
    } = {}) {
      return new THREE.ShaderMaterial({
        uniforms: {
          uTint: { value: new THREE.Color(tint) },
          uBaseOpacity: { value: baseOpacity },
          uFresnelOpacity: { value: fresnelOpacity },
          uFresnelPower: { value: fresnelPower },
          uSpecBoost: { value: specBoost },
          uMaxAlpha: { value: maxAlpha },
          uLight1: { value: new THREE.Vector3(-0.55, 0.72, 0.65).normalize() },
          uLight2: { value: new THREE.Vector3(0.68, -0.45, 0.72).normalize() },
          uLight3: { value: new THREE.Vector3(0.15, 0.92, -0.45).normalize() },
          uLight4: { value: new THREE.Vector3(-0.75, -0.58, -0.35).normalize() },
        },
        vertexShader: /* glsl */ `
          varying vec3 vWorldPos;
          varying vec3 vWorldNormal;

          void main() {
            vec4 wp = modelMatrix * vec4(position, 1.0);
            vWorldPos = wp.xyz;
            vWorldNormal = normalize(mat3(modelMatrix) * normal);
            gl_Position = projectionMatrix * viewMatrix * wp;
          }
        `,
        fragmentShader: /* glsl */ `
          uniform vec3 uTint;
          uniform float uBaseOpacity;
          uniform float uFresnelOpacity;
          uniform float uFresnelPower;
          uniform float uSpecBoost;
          uniform float uMaxAlpha;
          uniform vec3 uLight1;
          uniform vec3 uLight2;
          uniform vec3 uLight3;
          uniform vec3 uLight4;

          varying vec3 vWorldPos;
          varying vec3 vWorldNormal;

          float studioStripSpec(vec3 N, vec3 V, vec3 L, float shininess) {
            vec3 H = normalize(V + L);
            return pow(max(0.0, dot(N, H)), shininess);
          }

          void main() {
            vec3 N = normalize(vWorldNormal);
            vec3 V = normalize(cameraPosition - vWorldPos);
            if (!gl_FrontFacing) N = -N;

            float ndv = clamp(dot(N, V), 0.0, 1.0);
            float fresnel = pow(1.0 - ndv, uFresnelPower);
            float sharpEdge = pow(1.0 - ndv, 4.5);

            vec3 R = reflect(-V, N);
            float envStripY = smoothstep(0.66, 0.97, abs(R.y));
            float envStripX = smoothstep(0.72, 0.98, abs(R.x));
            float envDiag = smoothstep(0.80, 0.99, abs(dot(R, normalize(vec3(0.6, 0.75, 0.25)))));
            float envRefl = clamp(envStripY * 0.65 + envStripX * 0.55 + envDiag * 0.72, 0.0, 1.25);

            float s1 = studioStripSpec(N, V, uLight1, 95.0) * 1.25 + studioStripSpec(N, V, uLight1, 22.0) * 0.26;
            float s2 = studioStripSpec(N, V, uLight2, 80.0) * 0.95 + studioStripSpec(N, V, uLight2, 20.0) * 0.20;
            float s3 = studioStripSpec(N, V, uLight3, 68.0) * 0.80;
            float s4 = studioStripSpec(N, V, uLight4, 56.0) * 0.55;
            float spec = (s1 + s2 + s3 + s4) * uSpecBoost;

            vec3 edgeCol = mix(uTint, vec3(0.92, 0.96, 1.0), 0.5) * (0.28 + 0.85 * fresnel + 0.65 * sharpEdge);
            vec3 color = edgeCol + vec3(1.0) * (spec + envRefl * (0.18 + 0.58 * fresnel) * min(1.0, uSpecBoost));

            float alpha = clamp(
              uBaseOpacity + fresnel * uFresnelOpacity + spec * 0.42 + envRefl * fresnel * 0.28 * min(1.0, uSpecBoost),
              0.0,
              uMaxAlpha
            );

            gl_FragColor = vec4(color, alpha);
          }
        `,
        transparent: true,
        depthWrite,
        side,
      });
    }

    // =========================================================================
    // 5. SCENE, CAMERA, RENDERER & STUDIO SOFTBOX ENVIRONMENT
    // =========================================================================


    const scene = new THREE.Scene();
    scene.background = null;

    const camera = new THREE.PerspectiveCamera(
      34,
      container.clientWidth / container.clientHeight,
      0.05,
      100
    );
    camera.position.set(0, 0, 10.6);

    const renderer = new THREE.WebGLRenderer({
      antialias: true,
      powerPreference: 'high-performance',
      alpha: true,
    });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5));
    renderer.setSize(container.clientWidth, container.clientHeight);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.15;
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    container.appendChild(renderer.domElement);

    let environmentTarget;
    function buildStudioEnvironment() {
      const envScene = new THREE.Scene();
      envScene.background = new THREE.Color(0x020203);

      const addSoftbox = (w, h, pos, lookAt, color, intensity) => {
        const mat = new THREE.MeshBasicMaterial({
          color: new THREE.Color(color).multiplyScalar(intensity),
          side: THREE.DoubleSide,
        });
        const mesh = new THREE.Mesh(new THREE.PlaneGeometry(w, h), mat);
        mesh.position.set(...pos);
        mesh.lookAt(...lookAt);
        envScene.add(mesh);
      };

      addSoftbox(14, 3.2, [0, 9, 4.5], [0, 0, 0], 0xffffff, 3.4);
      addSoftbox(2.8, 14, [-9, 3, 6.5], [0, 0, 0], 0xf5f8ff, 3.6);
      addSoftbox(2.8, 14, [9.5, -1, 5.5], [0, 0, 0], 0xffffff, 3.0);
      addSoftbox(12, 2.5, [0, -8.5, 5.5], [0, 0, 0], 0xe4ecff, 2.2);
      addSoftbox(10, 3.5, [-5, 5, -9], [0, 0, 0], 0xeaf1ff, 2.6);
      addSoftbox(5, 10, [8, -2, -8], [0, 0, 0], 0xffffff, 2.4);

      const pmrem = new THREE.PMREMGenerator(renderer);
      pmrem.compileEquirectangularShader();
      const rt = pmrem.fromScene(envScene, 0.025);
      pmrem.dispose();
      environmentTarget = rt;
      envScene.traverse(object => { object.geometry?.dispose(); object.material?.dispose(); });
      return rt.texture;
    }

    scene.environment = buildStudioEnvironment();

    const ambientLight = new THREE.AmbientLight(0xffffff, 0.46);
    scene.add(ambientLight);

    const keyLight = new THREE.DirectionalLight(0xffffff, 1.65);
    keyLight.position.set(-5.0, 6.5, 8.0);
    scene.add(keyLight);

    const fillLight = new THREE.DirectionalLight(0xe4eeff, 0.9);
    fillLight.position.set(6.5, -3.5, 6.0);
    scene.add(fillLight);

    const rimLight = new THREE.DirectionalLight(0xffffff, 1.35);
    rimLight.position.set(2.0, 6.0, -7.5);
    scene.add(rimLight);

    // =========================================================================
    // 6. PHOTOREALISTIC CRYSTAL JEWEL CASE GEOMETRY BUILDERS (Matches Photo!)
    // =========================================================================
    const CASE_H = 2.50;
    const SPINE_W = 0.36;
    const TRAY_W = 2.50;
    const CASE_W = SPINE_W + TRAY_W; // 2.86
    const CASE_D = 0.22;
    const BACK_D = 0.13;
    const LID_D = 0.09;
    const CORNER_R = 0.095;
    const CD_R = 1.155;

    const crystalFrameMat = createCrystalPlasticMaterial({
      baseOpacity: 0.10,
      fresnelOpacity: 0.92,
      fresnelPower: 2.1,
      specBoost: 1.5,
      depthWrite: false,
    });

    const crystalClipMat = createCrystalPlasticMaterial({
      baseOpacity: 0.16,
      fresnelOpacity: 0.95,
      fresnelPower: 1.85,
      specBoost: 1.65,
      depthWrite: false,
    });

    const crystalPaneMat = createCrystalPlasticMaterial({
      baseOpacity: 0.004,
      fresnelOpacity: 0.08,
      fresnelPower: 4.0,
      specBoost: 0.035,
      maxAlpha: 0.055,
      depthWrite: false,
      side: THREE.DoubleSide,
    });

    const trayGlossBlackMat = new THREE.MeshPhysicalMaterial({
      color: 0x0c0d10,
      metalness: 0.16,
      roughness: 0.16,
      clearcoat: 1.0,
      clearcoatRoughness: 0.07,
      envMapIntensity: 2.2,
      reflectivity: 1.0,
    });

    const hubCrystalDarkMat = new THREE.MeshPhysicalMaterial({
      color: 0x0a0b0d,
      metalness: 0.26,
      roughness: 0.11,
      clearcoat: 1.0,
      clearcoatRoughness: 0.035,
      envMapIntensity: 3.2,
      reflectivity: 1.0,
    });

    const cdBackShaderMat = createCdBackMaterial();

    function makeRoundedRectShape(x0, y0, w, h, r, isPath = false) {
      const s = isPath ? new THREE.Path() : new THREE.Shape();
      const rr = Math.min(r, w * 0.5, h * 0.5);
      s.moveTo(x0 + rr, y0);
      s.lineTo(x0 + w - rr, y0);
      s.quadraticCurveTo(x0 + w, y0, x0 + w, y0 + rr);
      s.lineTo(x0 + w, y0 + h - rr);
      s.quadraticCurveTo(x0 + w, y0 + h, x0 + w - rr, y0 + h);
      s.lineTo(x0 + rr, y0 + h);
      s.quadraticCurveTo(x0, y0 + h, x0, y0 + h - rr);
      s.lineTo(x0, y0 + rr);
      s.quadraticCurveTo(x0, y0, x0 + rr, y0);
      return s;
    }

    function createRoundedFrameGeo(w, h, wall, depth, outerR) {
      const shape = makeRoundedRectShape(-w * 0.5, -h * 0.5, w, h, outerR, false);
      const hole = makeRoundedRectShape(
        -w * 0.5 + wall,
        -h * 0.5 + wall,
        w - wall * 2,
        h - wall * 2,
        Math.max(0.02, outerR - wall * 0.8),
        true
      );
      shape.holes.push(hole);
      const geo = new THREE.ExtrudeGeometry(shape, {
        depth,
        bevelEnabled: true,
        bevelThickness: 0.014,
        bevelSize: 0.012,
        bevelSegments: 4,
        curveSegments: 24,
      });
      geo.translate(0, 0, -depth * 0.5);
      return geo;
    }

    function createMoldedTrayGeo() {
      const tw = TRAY_W - 0.13;
      const th = CASE_H - 0.13;
      const shape = makeRoundedRectShape(-tw * 0.5, -th * 0.5, tw, th, 0.045, false);

      const hole = new THREE.Path();
      hole.absarc(0, 0, CD_R + 0.024, 0, Math.PI * 2, true);
      shape.holes.push(hole);

      const geo = new THREE.ExtrudeGeometry(shape, {
        depth: BACK_D * 0.55,
        bevelEnabled: true,
        bevelThickness: 0.012,
        bevelSize: 0.012,
        bevelSegments: 3,
        curveSegments: 64,
      });
      geo.center();
      return geo;
    }

    function createCornerWellRingGeo(radius, tube, arc) {
      const geo = new THREE.TorusGeometry(radius, tube, 16, 36, arc);
      // Center the crescent arc symmetrically around angle 0 (+X outward corner axis)
      geo.rotateZ(-arc * 0.5);
      return geo;
    }

    function createHubPetalGeo() {
      const shape = new THREE.Shape();
      shape.moveTo(-0.022, 0.055);
      shape.lineTo(0.022, 0.055);
      shape.lineTo(0.032, 0.135);
      shape.quadraticCurveTo(0, 0.155, -0.032, 0.135);
      shape.closePath();

      return new THREE.ExtrudeGeometry(shape, {
        depth: 0.036,
        bevelEnabled: true,
        bevelThickness: 0.008,
        bevelSize: 0.006,
        bevelSegments: 3,
      });
    }

    function createRoundedPaneGeo(w, h, r) {
      const shape = makeRoundedRectShape(-w * 0.5, -h * 0.5, w, h, r, false);
      return new THREE.ShapeGeometry(shape, 20);
    }

    function createClipLugGeo(w, h, d) {
      const shape = makeRoundedRectShape(-w * 0.5, -h * 0.5, w, h, 0.022, false);
      const geo = new THREE.ExtrudeGeometry(shape, {
        depth: d,
        bevelEnabled: true,
        bevelThickness: 0.009,
        bevelSize: 0.008,
        bevelSegments: 3,
        curveSegments: 12,
      });
      geo.center();
      return geo;
    }

    // Shared geometries
    const baseOuterFrameGeo = createRoundedFrameGeo(CASE_W, CASE_H, 0.055, BACK_D * 0.86, CORNER_R);
    const baseInnerStepGeo = createRoundedFrameGeo(CASE_W - 0.11, CASE_H - 0.11, 0.034, BACK_D * 0.52, CORNER_R * 0.6);
    const lidOuterFrameGeo = createRoundedFrameGeo(TRAY_W + 0.02, CASE_H, 0.054, LID_D * 0.85, CORNER_R);
    const lidInnerRailGeo = createRoundedFrameGeo(TRAY_W - 0.09, CASE_H - 0.11, 0.028, LID_D * 0.48, CORNER_R * 0.55);

    const backClearPaneGeo = createRoundedPaneGeo(CASE_W - 0.08, CASE_H - 0.08, CORNER_R * 0.75);
    const lidClearPaneGeo = createRoundedPaneGeo(TRAY_W - 0.04, CASE_H - 0.06, CORNER_R * 0.75);
    const spineClearPaneGeo = createRoundedPaneGeo(SPINE_W - 0.04, CASE_H - 0.06, 0.06);

    const moldedTrayGeo = createMoldedTrayGeo();
    // Exact arc angles clipped strictly OUTSIDE the CD disc perimeter (zero disc overlap!)
    const wellOuterTorusGeo = createCornerWellRingGeo(0.285, 0.020, 3.08);
    const wellInnerTorusGeo = createCornerWellRingGeo(0.205, 0.014, 2.94);
    const wellRimTorusGeo = new THREE.TorusGeometry(CD_R + 0.026, 0.018, 16, 96);

    const spineRailGeo = createClipLugGeo(0.036, CASE_H - 0.12, CASE_D * 0.78);
    const spineInnerWallGeo = createClipLugGeo(0.024, CASE_H - 0.56, CASE_D * 0.58);
    const spineBulkheadGeo = createClipLugGeo(SPINE_W - 0.08, 0.045, CASE_D * 0.82);
    const hingePinGeo = new THREE.CylinderGeometry(0.036, 0.036, 0.09, 18);

    const retainerClipGeo = createClipLugGeo(0.28, 0.068, 0.045);
    const rightSnapClipGeo = createClipLugGeo(0.048, 0.18, 0.042);

    const hubOuterRimGeo = new THREE.TorusGeometry(0.215, 0.018, 16, 48);
    const hubMidRimGeo = new THREE.TorusGeometry(0.162, 0.013, 14, 42);
    const hubInnerCupGeo = new THREE.CylinderGeometry(0.215, 0.228, 0.058, 42);
    const hubPetalGeo = createHubPetalGeo();
    const hubCrossBarGeo = createClipLugGeo(0.115, 0.028, 0.034);

    const cdFrontGeo = new THREE.CircleGeometry(CD_R, 72);
    const cdBackGeo = new THREE.CircleGeometry(CD_R, 72);
    const cdEdgeGeo = new THREE.CylinderGeometry(CD_R, CD_R, 0.018, 72, 1, true);
    cdEdgeGeo.rotateX(Math.PI / 2);

    // =========================================================================
    // 7. BUILD PHOTOREALISTIC CRYSTAL JEWEL CASE (Matching Uploaded Photo!)
    // =========================================================================
    function createJewelCase(album, index) {
      const root = new THREE.Group();
      root.userData = { index, album };

      const bodyPivot = new THREE.Group();
      root.add(bodyPivot);

      const discTex = createDiscTexture(album);

      const leftX = -CASE_W * 0.5;
      const hingeX = leftX + SPINE_W;
      const trayCenterX = SPINE_W * 0.5;
      const backZ = -CASE_D * 0.5;
      const midZ = backZ + BACK_D;

      // --- A. BASE CRYSTAL SHELL ---
      const baseGroup = new THREE.Group();
      bodyPivot.add(baseGroup);

      const baseOuterFrame = new THREE.Mesh(baseOuterFrameGeo, crystalFrameMat);
      baseOuterFrame.position.set(0, 0, backZ + BACK_D * 0.5);
      baseOuterFrame.renderOrder = 3;
      baseGroup.add(baseOuterFrame);

      const baseInnerStep = new THREE.Mesh(baseInnerStepGeo, crystalClipMat);
      baseInnerStep.position.set(0, 0, backZ + BACK_D * 0.62);
      baseInnerStep.renderOrder = 3;
      baseGroup.add(baseInnerStep);

      const backPane = new THREE.Mesh(backClearPaneGeo, crystalPaneMat);
      backPane.position.set(0, 0, backZ + 0.008);
      backPane.renderOrder = 2;
      baseGroup.add(backPane);

      // --- B. HOLLOW CRYSTAL LEFT SPINE CHANNEL ---
      const spineGroup = new THREE.Group();
      baseGroup.add(spineGroup);

      const spineCenterX = leftX + SPINE_W * 0.5;

      const hingeWall = new THREE.Mesh(spineRailGeo, crystalFrameMat);
      hingeWall.position.set(hingeX - 0.015, 0, 0);
      hingeWall.renderOrder = 4;
      spineGroup.add(hingeWall);

      const leftInnerRail = new THREE.Mesh(spineInnerWallGeo, crystalClipMat);
      leftInnerRail.position.set(leftX + 0.09, 0, 0.005);
      leftInnerRail.renderOrder = 4;
      spineGroup.add(leftInnerRail);

      const rightInnerRail = new THREE.Mesh(spineInnerWallGeo, crystalClipMat);
      rightInnerRail.position.set(hingeX - 0.085, 0, 0.005);
      rightInnerRail.renderOrder = 4;
      spineGroup.add(rightInnerRail);

      const bulkheadY = CASE_H * 0.5 - 0.27;
      [-bulkheadY, bulkheadY].forEach((by) => {
        const bulkhead = new THREE.Mesh(spineBulkheadGeo, crystalClipMat);
        bulkhead.position.set(spineCenterX, by, 0);
        bulkhead.renderOrder = 4;
        spineGroup.add(bulkhead);

        const capBulkhead = new THREE.Mesh(spineBulkheadGeo, crystalFrameMat);
        capBulkhead.position.set(spineCenterX, by > 0 ? by + 0.14 : by - 0.14, 0.01);
        capBulkhead.scale.set(0.92, 0.65, 0.85);
        capBulkhead.renderOrder = 4;
        spineGroup.add(capBulkhead);

        const pin = new THREE.Mesh(hingePinGeo, crystalClipMat);
        pin.position.set(hingeX - 0.06, by > 0 ? by + 0.075 : by - 0.075, midZ * 0.5);
        pin.renderOrder = 5;
        spineGroup.add(pin);
      });

      const spineFrontPane = new THREE.Mesh(spineClearPaneGeo, crystalPaneMat);
      spineFrontPane.position.set(spineCenterX, 0, CASE_D * 0.5);
      spineFrontPane.renderOrder = 5;
      spineGroup.add(spineFrontPane);

      // --- C. GLOSSY BLACK MOLDED TRAY + 4 DOUBLE-RIMMED CORNER FINGER WELLS ---
      const trayGroup = new THREE.Group();
      trayGroup.position.set(trayCenterX, 0, backZ + BACK_D * 0.55);
      baseGroup.add(trayGroup);

      const trayMesh = new THREE.Mesh(moldedTrayGeo, trayGlossBlackMat);
      trayGroup.add(trayMesh);

      const cdWellRim = new THREE.Mesh(wellRimTorusGeo, crystalClipMat);
      cdWellRim.position.z = 0.036;
      cdWellRim.renderOrder = 3;
      trayGroup.add(cdWellRim);

      const cornerSpecs = [
        { x: -0.86, y: 0.86, rotZ: Math.PI * 0.75 },   // Top-Left (facing outward 135°)
        { x: 0.86, y: 0.86, rotZ: Math.PI * 0.25 },    // Top-Right (facing outward 45°)
        { x: -0.86, y: -0.86, rotZ: -Math.PI * 0.75 }, // Bottom-Left (facing outward -135°)
        { x: 0.86, y: -0.86, rotZ: -Math.PI * 0.25 },  // Bottom-Right (facing outward -45°)
      ];

      cornerSpecs.forEach(({ x, y, rotZ }) => {
        const wellSub = new THREE.Group();
        wellSub.position.set(x, y, 0.046);
        wellSub.rotation.z = rotZ;

        const outerRing = new THREE.Mesh(wellOuterTorusGeo, crystalClipMat);
        outerRing.renderOrder = 4;
        wellSub.add(outerRing);

        const innerRing = new THREE.Mesh(wellInnerTorusGeo, crystalFrameMat);
        innerRing.position.z = -0.006;
        innerRing.renderOrder = 4;
        wellSub.add(innerRing);

        const darkRim = new THREE.Mesh(wellOuterTorusGeo, trayGlossBlackMat);
        darkRim.position.z = -0.014;
        darkRim.scale.setScalar(1.03);
        wellSub.add(darkRim);

        trayGroup.add(wellSub);
      });

      // --- D. ULTRA-DETAILED SCULPTED ROSETTE CENTER SPINDLE HUB ---
      const hubGroup = new THREE.Group();
      hubGroup.position.set(trayCenterX, 0, backZ + BACK_D * 0.62);
      baseGroup.add(hubGroup);

      const hubCup = new THREE.Mesh(hubInnerCupGeo, hubCrystalDarkMat);
      hubCup.rotation.x = Math.PI / 2;
      hubCup.position.z = 0.018;
      hubGroup.add(hubCup);

      const hubOuterRim = new THREE.Mesh(hubOuterRimGeo, crystalClipMat);
      hubOuterRim.position.z = 0.045;
      hubOuterRim.renderOrder = 4;
      hubGroup.add(hubOuterRim);

      const hubMidRim = new THREE.Mesh(hubMidRimGeo, crystalClipMat);
      hubMidRim.position.z = 0.052;
      hubMidRim.renderOrder = 4;
      hubGroup.add(hubMidRim);

      const petalCount = 8;
      for (let i = 0; i < petalCount; i++) {
        const ang = (i / petalCount) * Math.PI * 2;
        const petal = new THREE.Mesh(hubPetalGeo, hubCrystalDarkMat);
        petal.position.z = 0.028;
        petal.rotation.z = ang;
        hubGroup.add(petal);

        const petalHighlight = new THREE.Mesh(hubPetalGeo, crystalFrameMat);
        petalHighlight.position.z = 0.032;
        petalHighlight.rotation.z = ang;
        petalHighlight.scale.set(0.88, 0.92, 0.55);
        petalHighlight.renderOrder = 5;
        hubGroup.add(petalHighlight);
      }

      const crossH = new THREE.Mesh(hubCrossBarGeo, hubCrystalDarkMat);
      crossH.position.z = 0.056;
      hubGroup.add(crossH);

      const crossV = new THREE.Mesh(hubCrossBarGeo, hubCrystalDarkMat);
      crossV.position.z = 0.056;
      crossV.rotation.z = Math.PI * 0.5;
      hubGroup.add(crossV);

      const crossShineH = new THREE.Mesh(hubCrossBarGeo, crystalClipMat);
      crossShineH.position.z = 0.062;
      crossShineH.scale.set(0.92, 0.72, 0.45);
      crossShineH.renderOrder = 5;
      hubGroup.add(crossShineH);

      const crossShineV = new THREE.Mesh(hubCrossBarGeo, crystalClipMat);
      crossShineV.position.z = 0.062;
      crossShineV.rotation.z = Math.PI * 0.5;
      crossShineV.scale.set(0.92, 0.72, 0.45);
      crossShineV.renderOrder = 5;
      hubGroup.add(crossShineV);

      // --- E. THE COMPACT DISC ---
      const cdGroup = new THREE.Group();
      cdGroup.position.set(trayCenterX, 0, backZ + BACK_D * 0.72);
      baseGroup.add(cdGroup);

      const cdFrontMat = new THREE.MeshPhysicalMaterial({
        map: discTex,
        roughness: 0.42,
        metalness: 0.08,
        clearcoat: 0.25,
        clearcoatRoughness: 0.28,
        envMapIntensity: 0.55,
      });

      const cdFront = new THREE.Mesh(cdFrontGeo, cdFrontMat);
      cdFront.position.z = 0.009;
      cdGroup.add(cdFront);

      const cdBack = new THREE.Mesh(cdBackGeo, cdBackShaderMat);
      cdBack.position.z = -0.009;
      cdBack.rotation.y = Math.PI;
      cdGroup.add(cdBack);

      const cdEdge = new THREE.Mesh(
        cdEdgeGeo,
        new THREE.MeshPhysicalMaterial({
          color: 0xe4ecf6,
          metalness: 0.45,
          roughness: 0.10,
          transparent: true,
          opacity: 0.78,
        })
      );
      cdGroup.add(cdEdge);

      // --- F. HINGED CRYSTAL-CLEAR POLYCARBONATE FRONT LID ---
      const lidPivot = new THREE.Group();
      lidPivot.position.set(hingeX, 0, midZ);
      bodyPivot.add(lidPivot);

      const lidFrame = new THREE.Mesh(lidOuterFrameGeo, crystalFrameMat);
      lidFrame.position.set(TRAY_W * 0.5, 0, LID_D * 0.5);
      lidFrame.renderOrder = 6;
      lidPivot.add(lidFrame);

      const lidInnerRim = new THREE.Mesh(lidInnerRailGeo, crystalClipMat);
      lidInnerRim.position.set(TRAY_W * 0.5, 0, LID_D * 0.68);
      lidInnerRim.renderOrder = 6;
      lidPivot.add(lidInnerRim);

      const lidPane = new THREE.Mesh(lidClearPaneGeo, crystalPaneMat);
      lidPane.position.set(TRAY_W * 0.5, 0, LID_D - 0.005);
      lidPane.renderOrder = 7;
      lidPivot.add(lidPane);

      const clipXOffsets = [0.34, TRAY_W - 0.54];
      const clipY = CASE_H * 0.5 - 0.088;
      clipXOffsets.forEach((cx) => {
        [-clipY, clipY].forEach((cy) => {
          const clip = new THREE.Mesh(retainerClipGeo, crystalClipMat);
          clip.position.set(cx, cy, LID_D * 0.48);
          clip.renderOrder = 6;
          lidPivot.add(clip);
        });
      });

      [-0.68, 0.68].forEach((sy) => {
        const snap = new THREE.Mesh(rightSnapClipGeo, crystalClipMat);
        snap.position.set(TRAY_W - 0.068, sy, LID_D * 0.45);
        snap.renderOrder = 6;
        lidPivot.add(snap);
      });

      const hitMesh = new THREE.Mesh(
        new THREE.BoxGeometry(CASE_W, CASE_H, CASE_D + 0.08),
        new THREE.MeshBasicMaterial({ visible: false })
      );
      hitMesh.userData.caseIndex = index;
      bodyPivot.add(hitMesh);

      return {
        index,
        album,
        root,
        bodyPivot,
        lidPivot,
        cdGroup,
        hitMesh,
        pos: new THREE.Vector3(),
        rot: new THREE.Euler(),
        scale: 1,
        hoverAmt: 0,
        lidAngle: 0,
        openShiftX: 0,
      };
    }

    const galleryGroup = new THREE.Group();
    scene.add(galleryGroup);

    const cases = ALBUMS.map((album, i) => {
      const c = createJewelCase(album, i);
      galleryGroup.add(c.root);
      return c;
    });

    const hitMeshes = cases.map((c) => c.hitMesh);

    // =========================================================================
    // 8. CURVED 3D WAVE-ARC LAYOUT (Guaranteed Zero CD-to-CD Interpenetration!)
    // =========================================================================
    const N = cases.length;

    function wrapDelta(i, scroll) {
      let d = (i - scroll) % N;
      if (d < -N * 0.5) d += N;
      if (d >= N * 0.5) d -= N;
      return d;
    }

    // Pre-allocated vectors for hover in-plane slide
    const _localX = new THREE.Vector3();
    const _localY = new THREE.Vector3();
    const _hoverQuat = new THREE.Quaternion();

    function computeWaveArcTransform(t, hoverAmt, motionSway = 0) {
      const pos = new THREE.Vector3();
      const rot = new THREE.Euler();

      // Sweeping 3D curved arc-wave parameter:
      // Flows from top-left (closer to camera) to bottom-right (deeper along curved arc).
      // Constructive normal alignment ensures normal separation >= 1.10 units everywhere
      // so adjacent CDs NEVER clip or intersect while scrolling or hovering!
      // True symmetric upward-arching 3D rainbow/bridge curve ("arc cong lên"):
      // Rises from lower-left up to a clear center crest, then curves gracefully down
      // all the way past the right edge of 1920px+ screens, with gentle motion sway & zero clipping!
      const u = THREE.MathUtils.clamp((t - 0.45) * 0.27, -1.50, 1.50);
      const arch = Math.cos(u); // 1.0 at the center upward crest, curving down on both left & right!
      const archSlope = -Math.sin(u) * 0.27;

      pos.x = t * 1.44 + 0.35;
      pos.y = arch * 2.15 - 1.62;
      pos.z = -t * 0.56 + (arch - 1.0) * 0.95;

      // Orientation fans radially along the upward arch + gentle velocity-driven 3D sway
      const localWaveWhip = Math.cos(t * 0.55) * 0.025;
      rot.x = -0.18 + archSlope * 0.55 + motionSway * (0.08 + localWaveWhip);
      rot.y = -0.32 - Math.sin(u) * 0.14 - motionSway * (0.12 + localWaveWhip);
      rot.z = 0.06 + archSlope * 1.18 + motionSway * 0.06;

      // Hover slides the CD cleanly OUT along its OWN local plane (+X/+Y),
      // never pushing into its front/back neighbors!
      if (hoverAmt > 0.0001) {
        _hoverQuat.setFromEuler(rot);
        _localX.set(1, 0, 0).applyQuaternion(_hoverQuat);
        _localY.set(0, 1, 0).applyQuaternion(_hoverQuat);
        pos.addScaledVector(_localX, hoverAmt * 0.34);
        pos.addScaledVector(_localY, hoverAmt * 0.24);
      }

      // Extend tail far past the right & left edges (up to |t| = 8.5) so wide monitors are 100% filled
      const edgeFade = 1.0 - THREE.MathUtils.smoothstep(Math.abs(t), 8.0, 9.2);
      const scale = (1.06 + hoverAmt * 0.05) * Math.max(0.001, edgeFade);

      return { pos, rot, scale };
    }

    // =========================================================================
    // 9. INTERACTIVE STATE & CONTROLS
    // =========================================================================
    const state = {
      mode: 'gallery',
      scrollTarget: 0,
      scrollCurrent: 0,
      scrollVelocity: 0,
      hoveredIndex: -1,

      selectedIndex: -1,
      isOpen: false,
      orbitYaw: 0,
      orbitPitch: 0,
      orbitYawTarget: 0,
      orbitPitchTarget: 0,
      detailZoom: 5.1,
      detailZoomTarget: 5.1,
      galleryCamZ: 10.6,
    };

    cases.forEach((c) => {
      const t = wrapDelta(c.index, state.scrollCurrent);
      const tf = computeWaveArcTransform(t, 0);
      c.pos.copy(tf.pos);
      c.rot.copy(tf.rot);
      c.scale = tf.scale;
      c.root.position.copy(c.pos);
      c.root.rotation.copy(c.rot);
      c.root.scale.setScalar(c.scale);
    });

    function openDetail(index) {
      state.mode = 'detail';
      state.selectedIndex = index;
      state.isOpen = true;
      state.playing = true;
      state.orbitYaw = 0;
      state.orbitPitch = 0;
      state.orbitYawTarget = 0;
      state.orbitPitchTarget = 0;
      state.detailZoomTarget = detailDistance(container.clientWidth, container.clientHeight, true);
      state.hoveredIndex = -1;
      onHover(null, null);

      onSelection(ALBUMS[index], true);
      updateCursor();
    }

    function closeDetail() {
      if (state.mode !== 'detail') return;
      state.mode = 'gallery';
      state.isOpen = false;
      state.playing = false;
      state.orbitYawTarget = 0;
      state.orbitPitchTarget = 0;
      if (state.selectedIndex >= 0) {
        const d = wrapDelta(state.selectedIndex, state.scrollTarget);
        state.scrollTarget += d;
      }
      state.selectedIndex = -1;

      onSelection(ALBUMS[Math.round(state.scrollCurrent + N * 1000) % N], false);
      updateCursor();
    }

    const raycaster = new THREE.Raycaster();
    const pointerNDC = new THREE.Vector2(-99, -99);

    let isPointerDown = false;
    let lastPointerPos = { x: 0, y: 0 };
    let totalDragDist = 0;

    const pointerLocal = { x: 0, y: 0 };

    function updatePointerNDC(clientX, clientY) {
      const rect = container.getBoundingClientRect();
      pointerLocal.x = clientX - rect.left;
      pointerLocal.y = clientY - rect.top;
      pointerNDC.x = (pointerLocal.x / rect.width) * 2 - 1;
      pointerNDC.y = -(pointerLocal.y / rect.height) * 2 + 1;
    }

    function emitHover() {
      if (state.mode === 'gallery' && state.hoveredIndex >= 0 && cases[state.hoveredIndex]?.root.visible) {
        onHover(ALBUMS[state.hoveredIndex], { x: pointerLocal.x, y: pointerLocal.y });
      } else {
        onHover(null, null);
      }
    }

    function pickCaseIndex() {
      raycaster.setFromCamera(pointerNDC, camera);
      const targetMeshes =
        state.mode === 'detail' && state.selectedIndex >= 0
          ? [cases[state.selectedIndex].hitMesh]
          : hitMeshes;
      const hits = raycaster.intersectObjects(targetMeshes, false);
      if (hits.length > 0) {
        return hits[0].object.userData.caseIndex;
      }
      return -1;
    }

    function updateCursor() {
      container.classList.remove('is-pointer', 'is-grab', 'is-grabbing');
      if (state.mode === 'detail') {
        container.classList.add(isPointerDown ? 'is-grabbing' : 'is-grab');
      } else {
        if (isPointerDown) {
          container.classList.add('is-grabbing');
        } else if (state.hoveredIndex >= 0) {
          container.classList.add('is-pointer');
        }
      }
    }

    listen(renderer.domElement, 'pointerdown', (e) => {
      if (e.button !== 0) return;
      isPointerDown = true;
      lastPointerPos = { x: e.clientX, y: e.clientY };
      totalDragDist = 0;
      updatePointerNDC(e.clientX, e.clientY);
      renderer.domElement.setPointerCapture(e.pointerId);
      updateCursor();
    });

    listen(renderer.domElement, 'pointermove', (e) => {
      updatePointerNDC(e.clientX, e.clientY);

      if (isPointerDown) {
        const dx = e.clientX - lastPointerPos.x;
        const dy = e.clientY - lastPointerPos.y;
        totalDragDist += Math.hypot(dx, dy);
        lastPointerPos = { x: e.clientX, y: e.clientY };

        if (state.mode === 'gallery') {
          const delta = (-dx * 0.72 + dy * 0.72) * 0.0046;
          state.scrollTarget += delta;
          state.scrollVelocity = delta * 0.45;
        } else if (state.mode === 'detail') {
          state.orbitYawTarget += dx * 0.0085;
          state.orbitPitchTarget += dy * 0.0085;
          state.orbitPitchTarget = Math.max(
            -Math.PI * 0.46,
            Math.min(Math.PI * 0.46, state.orbitPitchTarget)
          );
        }
      } else if (state.mode === 'gallery') {
        state.hoveredIndex = pickCaseIndex();
        emitHover();
        updateCursor();
      }
    });

    listen(renderer.domElement, 'pointerup', (e) => {
      if (!isPointerDown) return;
      isPointerDown = false;
      try {
        renderer.domElement.releasePointerCapture(e.pointerId);
      } catch (_) {}

      updatePointerNDC(e.clientX, e.clientY);

      if (totalDragDist < 7) {
        const hitIdx = pickCaseIndex();
        if (state.mode === 'gallery') {
          if (hitIdx >= 0) {
            openDetail(hitIdx);
          }
        } else if (state.mode === 'detail') {
          if (hitIdx < 0) closeDetail();
          else { state.playing=!state.playing; onPlayback(state.playing); }
        }
      }

      if (state.mode === 'gallery') {
        state.hoveredIndex = pickCaseIndex();
        emitHover();
      }
      updateCursor();
    });

    listen(renderer.domElement, 'pointerleave', () => {
      if (!isPointerDown) {
        state.hoveredIndex = -1;
        state.scrollVelocity = 0;
        onHover(null, null);
        updateCursor();
      }
    });
    listen(renderer.domElement, 'pointercancel', () => {
      isPointerDown=false;
      state.hoveredIndex=-1;
      state.scrollVelocity=0;
      onHover(null, null);
      updateCursor();
    });

    listen(renderer.domElement,
      'wheel',
      (e) => {
        if (e.ctrlKey) return;
        if (state.mode !== 'gallery') return;
        // Only surf/scroll the CDs when the cursor is actually over a CD case;
        // moving the cursor off the CDs releases wheel scrolling back to the page.
        updatePointerNDC(e.clientX, e.clientY);
        const overCd = pickCaseIndex() >= 0;
        if (!overCd) {
          state.scrollVelocity = 0;
          return;
        }
        const raw = Math.abs(e.deltaY) >= Math.abs(e.deltaX) ? e.deltaY : e.deltaX;
        const delta = raw * (e.deltaMode === 1 ? 16 : e.deltaMode === 2 ? container.clientHeight : 1);
        e.preventDefault();
        state.scrollVelocity = 0;
        state.scrollTarget += delta * 0.005;
      },
      { passive: false }
    );

    listen(container, 'keydown', (e) => {
      if (state.mode === 'detail') {
        if (e.key === 'Escape') {
          closeDetail();
        } else if (e.key === ' ' || e.key === 'Enter') {
          e.preventDefault();
          state.playing=!state.playing;
          onPlayback(state.playing);
        }
      } else {
        if (e.key === 'ArrowRight') {
          e.preventDefault();
          state.scrollTarget += 1;
        } else if (e.key === 'ArrowLeft') {
          e.preventDefault();
          state.scrollTarget -= 1;
        } else if (e.key === 'Enter') {
          e.preventDefault();
          openDetail(Math.round(state.scrollCurrent + N * 1000) % N);
        }
      }
    });

    function onResize() {
      const w = container.clientWidth;
      const h = container.clientHeight;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
      state.galleryCamZ = galleryDistance(w, h);
      if(state.mode === 'detail') state.detailZoomTarget=detailDistance(w,h,state.isOpen);
    }
    const resizeObserver = new ResizeObserver(onResize);
    resizeObserver.observe(container);
    onResize();

    // =========================================================================
    // 10. ANIMATION LOOP (Exact Parametric Wave-Arc Motion, Zero Clipping!)
    // =========================================================================
    const clock = new THREE.Clock();
    const tmpQuatTarget = new THREE.Quaternion();
    const tmpEuler = new THREE.Euler();

    function damp(current, target, lambda, dt) {
      return reduced ? target : THREE.MathUtils.lerp(current, target, 1 - Math.exp(-lambda * dt));
    }

    // Track smooth mode transition blend (0 = gallery, 1 = detail) & motion sway
    let detailBlend = 0;
    let smoothedMotionSway = 0;

    let lastFocus = -1;
    function animate() {
      if (disposed || !visible) return;
      frame = requestAnimationFrame(animate);
      const dt = Math.min(clock.getDelta(), 0.05);
      const focusIndex = Math.round(state.scrollCurrent + N*1000) % N;
      if (state.mode === 'gallery' && focusIndex !== lastFocus) { lastFocus = focusIndex; onSelection(ALBUMS[focusIndex], false); }

      if (state.mode === 'gallery') {
        if (!isPointerDown && Math.abs(state.scrollVelocity) > 0.0001) {
          state.scrollTarget += state.scrollVelocity;
          state.scrollVelocity *= Math.exp(-6.5 * dt);
        }
        const prevScroll = state.scrollCurrent;
        state.scrollCurrent = damp(state.scrollCurrent, state.scrollTarget, 9.0, dt);

        // Gentle, silky velocity-driven rotation sway while scrolling or dragging
        const instantSpeed = dt > 0.0001 ? (state.scrollCurrent - prevScroll) / dt : 0;
        const targetSway = Math.tanh(instantSpeed * 0.20);
        smoothedMotionSway = damp(smoothedMotionSway, targetSway, 8.5, dt);
      } else {
        smoothedMotionSway = damp(smoothedMotionSway, 0, 10.0, dt);
      }

      detailBlend = damp(detailBlend, state.mode === 'detail' ? 1 : 0, 8.5, dt);

      state.orbitYaw = damp(state.orbitYaw, state.orbitYawTarget, 9.5, dt);
      state.orbitPitch = damp(state.orbitPitch, state.orbitPitchTarget, 9.5, dt);

      const targetCamZ = state.mode === 'detail' ? state.detailZoomTarget : state.galleryCamZ;
      camera.position.z = damp(camera.position.z, targetCamZ, 7.5, dt);
      camera.position.x = damp(camera.position.x, 0, 7.5, dt);
      camera.position.y = damp(camera.position.y, 0, 7.5, dt);

      for (let i = 0; i < N; i++) {
        const c = cases[i];
        const isSelected = state.mode === 'detail' && i === state.selectedIndex;
        if(isSelected && state.isOpen && state.playing && !reduced) c.cdGroup.rotation.z -= dt * .7;
        else if(!isSelected) c.cdGroup.rotation.z = damp(c.cdGroup.rotation.z,0,6,dt);
        const isHovered = state.mode === 'gallery' && i === state.hoveredIndex;

        c.hoverAmt = damp(c.hoverAmt, isHovered ? 1 : 0, 10, dt);

        if (state.mode === 'gallery' && detailBlend < 0.015) {
          // Follow the exact smooth parametric Wave-Arc directly from damped scrollCurrent
          // so all cases move in lockstep along the curve with ZERO lag-induced overlap!
          const t = wrapDelta(i, state.scrollCurrent);
          const tf = computeWaveArcTransform(t, c.hoverAmt, smoothedMotionSway);

          c.root.position.copy(tf.pos);
          tmpEuler.copy(tf.rot);
          c.root.quaternion.setFromEuler(tmpEuler);
          c.scale = tf.scale;
          c.root.scale.setScalar(Math.max(0.0001, c.scale));
          c.root.visible = c.scale > 0.015;

          c.lidAngle = damp(c.lidAngle, 0, 10, dt);
          c.lidPivot.rotation.y = c.lidAngle;
          c.openShiftX = damp(c.openShiftX, 0, 10, dt);
          c.bodyPivot.position.x = c.openShiftX;
        } else {
          let targetPos;
          let targetRot;
          let targetScale;
          let targetLidAngle = 0;
          let targetOpenShiftX = 0;

          if (state.mode === 'gallery') {
            // Returning from Detail Mode -> smooth glide back onto exact Wave-Arc slot
            const t = wrapDelta(i, state.scrollCurrent);
            const tf = computeWaveArcTransform(t, c.hoverAmt);
            targetPos = tf.pos;
            targetRot = tf.rot;
            targetScale = tf.scale;
          } else if (isSelected) {
            targetPos = new THREE.Vector3(0, 0, 0);
            targetRot = new THREE.Euler(state.orbitPitch, state.orbitYaw, 0, 'YXZ');
            targetScale = 1.0;

            targetLidAngle = state.isOpen ? -Math.PI * 0.96 : 0;
            targetOpenShiftX = state.isOpen ? (CASE_W * 0.5 - SPINE_W) : 0;
          } else {
            const t = wrapDelta(i, state.scrollCurrent);
            const tf = computeWaveArcTransform(t, 0);
            const dir = tf.pos.lengthSq() > 0.01
              ? tf.pos.clone().normalize()
              : new THREE.Vector3(1, -1, 0).normalize();
            targetPos = tf.pos.clone().addScaledVector(dir, 10.5).add(new THREE.Vector3(0, 0, -6.0));
            targetRot = tf.rot;
            targetScale = 0.001;
          }

          const moveSpeed = isSelected ? 9.5 : 8.5;
          c.root.position.x = damp(c.root.position.x, targetPos.x, moveSpeed, dt);
          c.root.position.y = damp(c.root.position.y, targetPos.y, moveSpeed, dt);
          c.root.position.z = damp(c.root.position.z, targetPos.z, moveSpeed, dt);

          tmpEuler.copy(targetRot);
          tmpQuatTarget.setFromEuler(tmpEuler);
          c.root.quaternion.slerp(tmpQuatTarget, 1 - Math.exp(-moveSpeed * dt));

          c.scale = damp(c.scale, targetScale, 8.5, dt);
          c.root.scale.setScalar(Math.max(0.0001, c.scale));
          c.root.visible = c.scale > 0.015;

          c.lidAngle = damp(c.lidAngle, targetLidAngle, 8.5, dt);
          c.lidPivot.rotation.y = c.lidAngle;

          c.openShiftX = damp(c.openShiftX, targetOpenShiftX, 8.5, dt);
          c.bodyPivot.position.x = c.openShiftX;
        }
      }

      renderer.render(scene, camera);
    }

    const observer = new IntersectionObserver(([entry]) => {
      const wasVisible=visible; visible=entry.isIntersecting;
      if(!visible) closeDetail();
      if(visible && !wasVisible) { clock.getDelta(); animate(); }
    });
    observer.observe(container);
    animate();
    return {
      dispose() {
        disposed=true; cancelAnimationFrame(frame); controller.abort();
        observer.disconnect(); resizeObserver.disconnect();
        const geometries=new Set(), materials=new Set();
        scene.traverse(object=>{if(object.geometry) geometries.add(object.geometry); if(object.material) (Array.isArray(object.material)?object.material:[object.material]).forEach(m=>materials.add(m));});
        geometries.forEach(g=>g.dispose()); materials.forEach(m=>m.dispose());
        textures.forEach(t=>t.dispose()); environmentTarget?.dispose(); renderer.dispose();
        renderer.domElement.remove();
      }
    };
}
  
