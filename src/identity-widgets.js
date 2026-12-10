// 15 real MCK/HVL archival photos in DRAMATICALLY varied sizes (9% tiny -> 20% giant):
// 5 main star-vertex photos (0..4), central MCK (5), plus 9 varied supporting prints (6..14).
const boardNodes = [
  { id: 'v0', file: '3.jpg', alt: 'Chân dung nhân vật đội mũ trùm', x: 43, y: 18, rot: -5.2, w: 13.8, wm: 21, ar: '4 / 3.5', pinX: 48, pinPos: 'top', pinColor: 'black', isStar: true },
  { id: 'v1', file: '735241418_18142860325483443_2988462328069455045_n.jpg', alt: 'MCK trong khung cảnh tối', x: 80, y: 27, rot: 4.5, w: 20.2, wm: 28, ar: '16 / 10.5', pinX: 84, pinPos: 'top', pinColor: 'white', isStar: true },
  { id: 'v2', file: '1.jpg', alt: 'Nhân vật bên cạnh ngựa trắng', x: 76, y: 78, rot: -5.8, w: 17.6, wm: 25, ar: '4 / 3.2', pinX: 76, pinPos: 'bottom', pinColor: 'black', isStar: true },
  { id: 'v3', file: '4.jpg', alt: 'Nhân vật giữa đàn cừu', x: 24, y: 77, rot: 6.4, w: 13.2, wm: 22, ar: '1 / 1', pinX: 22, pinPos: 'bottom', pinColor: 'white', isStar: true },
  { id: 'v4', file: '5.jpg', alt: 'Nhân vật lộn ngược trên nền tối', x: 11.5, y: 42, rot: -8.6, w: 10.4, wm: 18, ar: '2.7 / 4', pinX: 20, pinPos: 'top', pinColor: 'white', isStar: true },
  { id: 'center', file: 'hero.jpg', alt: 'MCK dưới ánh sáng đỏ', x: 49.5, y: 52.5, rot: -2.0, w: 18.6, wm: 28, ar: '4 / 4.8', pinX: 50, pinPos: 'top', pinColor: 'white', isCenter: true },
  // Varied-size supporting prints scattered across the corkboard (9%..19%)
  { id: 's0', file: 'camkiem.jpg', alt: 'Nhân vật cầm thanh kiếm trong bóng tối', x: 11, y: 17, rot: -16.5, w: 18.8, wm: 24, ar: '3.5 / 4', pinX: 46, pinPos: 'top', pinColor: 'white', isSupport: true, isPolaroid: true },
  { id: 's1', file: '2.jpg', alt: 'Nhân vật giữa khoảng sáng', x: 65, y: 14, rot: 7.8, w: 10.2, wm: 17, ar: '3 / 3.7', pinX: 55, pinPos: 'top', pinColor: 'black', isSupport: true },
  { id: 's2', file: '6.jpg', alt: 'Khung hình tư liệu HVL', x: 46, y: 86, rot: 2.6, w: 14.5, wm: 22, ar: '16 / 10', pinX: 50, pinPos: 'bottom', pinColor: 'black', isSupport: true },
  { id: 's3', file: 'hvl-trailer-world.jpg', alt: 'Bối cảnh thế giới HVL', x: 86, y: 54, rot: -6.2, w: 11.2, wm: 18, ar: '4 / 3', pinX: 74, pinPos: 'top', pinColor: 'black', isSupport: true },
  // 5 additional compact archival prints filling negative spaces like the dense reference board
  { id: 's4', file: 'wtf-bby-cover.jpg', alt: 'Bìa đĩa Wtf Bby I’m Lit', x: 22.5, y: 55.5, rot: -11.2, w: 9.2, wm: 16, ar: '1 / 1', pinX: 44, pinPos: 'top', pinColor: 'black', isSupport: true },
  { id: 's5', file: 'XA XÔI.jfif', alt: 'Bìa đĩa Xa Xôi', x: 26.5, y: 24, rot: 5.8, w: 9.6, wm: 16, ar: '4 / 4.2', pinX: 50, pinPos: 'top', pinColor: 'white', isSupport: true },
  { id: 's6', file: 'NHÌN KẺ THÙ CỦA TAO.jfif', alt: 'Bìa đĩa Nhìn Kẻ Thù Của Tao', x: 92, y: 87, rot: 11.5, w: 13.4, wm: 20, ar: '4 / 3', pinX: 30, pinPos: 'top', pinColor: 'white', isSupport: true },
  { id: 's7', file: 'OANH M = Thuoc.jfif', alt: 'Bìa đĩa Oanh M = Thuoc', x: 71.5, y: 52.5, rot: -7.6, w: 10.2, wm: 17, ar: '4 / 3.1', pinX: 56, pinPos: 'top', pinColor: 'black', isSupport: true },
  { id: 's8', file: 'hvl-collective.jpg', alt: 'Ảnh tập thể HVL', x: 63.5, y: 69, rot: 8.4, w: 9.4, wm: 16, ar: '1 / 1', pinX: 48, pinPos: 'top', pinColor: 'white', isSupport: true },
];

// Wide stylized asymmetric 5-point thick crimson wool yarn star (no lines into center MCK)
const starEdges = [
  [0, 2, 12],
  [2, 4, 16],
  [4, 1, 10],
  [1, 3, 14],
  [3, 0, 9],
];

// 2 subtle outer perimeter cross-strands adding extra detective-board density (still keeping MCK center clear)
const extraEdges = [
  [6, 3, 10],
  [7, 9, 12],
];

const tracks = [
  ["WTF BBY I'M LIT", 'RPT MCK', "Wtf Bby I'm Lit - MCK.mp4", 'wtf-bby-cover.jpg'],
  ['XA XÔI', 'RPT MCK ft. Obito', 'XA XÔI - MCK ft. OBITO (OFFICIAL MUSIC VIDEO).mp4', "XA XÔI.jfif"],
  ['NHÌN KẺ THÙ CỦA TAO', 'RPT MCK', 'NHÌN KẺ THÙ CỦA TAO - MCK (OFFICIAL MUSIC VIDEO).mp4', "NHÌN KẺ THÙ CỦA TAO.jfif"],
  ['Oanh M = Thuoc', 'RPT MCK', 'OANH M = THUOC - MCK (OFFICIAL MUSIC VIDEO).mp4', "OANH M = Thuoc.jfif"],
];

export function mountIdentityGallery(root, asset) {
  const pin1Url = asset('images/pin-1-cutout.png');
  const pin2Url = asset('images/pin-2-cutout.png');
  const propPinImg = (type) => type === 'needle'
    ? `<img class="prop-pin-img is-needle" src="${pin2Url}" alt="" aria-hidden="true" decoding="async" />`
    : `<img class="prop-pin-img is-tack" src="${pin1Url}" alt="" aria-hidden="true" decoding="async" />`;

  root.innerHTML = `
    <div class="identity-board-frame">
      <div class="identity-board-canvas">
        <svg class="identity-board-cork-svg" aria-hidden="true">
          <defs>
            <filter id="hvl-cork-grain" x="0%" y="0%" width="100%" height="100%">
              <feTurbulence type="fractalNoise" baseFrequency="0.78" numOctaves="4" seed="11" result="noise" />
              <feColorMatrix type="matrix" values="
                0.24 0    0    0 0.08
                0    0.19 0    0 0.06
                0    0    0.16 0 0.05
                0    0    0    0.52 0" />
            </filter>
          </defs>
          <rect width="100%" height="100%" filter="url(#hvl-cork-grain)" />
        </svg>
        <div class="identity-board-surface" aria-hidden="true"></div>

        <!-- Physical Detective Paper Props: Newspaper, Case Flyer, Notebook, Taped Notes, Passes & Sticky Notes -->
        <div class="identity-board-props" aria-hidden="true">
          <!-- Top-right Newspaper Clipping -->
          <article class="board-prop prop-newspaper">
            <span class="prop-pin">${propPinImg('tack')}</span>
            <div class="news-head">MCK &amp; HVL: 30 CA KHÚC, MỘT BẢN NGÃ VỠ ĐÔI</div>
            <div class="news-body">
              <p>HÀ NỘI — Sau ba năm đập đi xây lại, cuốn băng ký ức HVL mở ra nhiều gương mặt đối lập của Nghiêm Vũ Hoàng Long.</p>
              <img src="${asset('images/hvl-collective.jpg')}" alt="" loading="lazy" />
            </div>
          </article>

          <!-- Top-mid-left Torn Magazine Review Clipping -->
          <article class="board-prop prop-clipping">
            <span class="prop-pin">${propPinImg('needle')}</span>
            <div class="clip-kicker">MARIE CLAIRE VN</div>
            <p>“Cuộn băng tua lại những vết xước và hành trình đi tìm Nghiêm Vũ Hoàng Long.”</p>
          </article>

          <!-- Mid-right Red-Framed Case File Flyer -->
          <article class="board-prop prop-flyer">
            <span class="prop-pin">${propPinImg('tack')}</span>
            <div class="flyer-box">
              <div class="flyer-stamp">HVL CASE FILE</div>
              <div class="flyer-sub">HỒ SƠ #02 · N0L4B3L</div>
              <p class="flyer-line">MỤC TIÊU: GIẢI MÃ CÁC BẢN NGÃ</p>
              <p class="flyer-small">30 CA KHÚC · HÀ NỘI · 2024–2026<br/>TRẠNG THÁI: ĐANG MỞ</p>
            </div>
          </article>

          <!-- Bottom-left Lined Spiral Interview Notebook -->
          <article class="board-prop prop-notebook">
            <span class="prop-pin">${propPinImg('tack')}</span>
            <div class="notebook-holes"><i></i><i></i><i></i><i></i><i></i></div>
            <div class="notebook-title">GHI CHÉP PHÒNG THU // HVL</div>
            <p>– Không có một phiên bản duy nhất của MCK.</p>
            <p>– Vết xước, hỗn loạn, rồi quay về Hoàng Long.</p>
            <p>– Kiểm tra lại mạch 30 bản thu từ Elegie…</p>
            <div class="notebook-foot">TIẾP TỤC ĐIỀU TRA →</div>
          </article>

          <!-- Torn Taped Lined Memo Note (mid-left, amber masking tape on top) -->
          <article class="board-prop prop-taped-note">
            <span class="amber-tape"></span>
            <div class="taped-head">MẢNH KÝ ỨC #04</div>
            <p>23 → 30 bản thu</p>
            <p>Đập đi làm lại 06/2024</p>
          </article>

          <!-- Cassette Side-A Tracklist Strip (mid-right-inner) -->
          <div class="board-prop prop-tape-list">
            <span class="prop-pin">${propPinImg('needle')}</span>
            <div class="tape-head">SIDE A // CUỘN BĂNG</div>
            <ul>
              <li>01. ELEGIE</li>
              <li>02. IDK</li>
              <li>11. MỘT CÁI ÔM</li>
              <li>12. LIEM</li>
            </ul>
          </div>

          <!-- Studio Log Receipt / Evidence Ticket (lower-center-left) -->
          <div class="board-prop prop-receipt">
            <span class="prop-pin">${propPinImg('needle')}</span>
            <strong>STUDIO LOG · HN</strong>
            <span>REBUILD: 06/2024</span>
            <span>TRACKS: 30 / 30</span>
          </div>

          <!-- Backstage Red-Stamped Pass (lower-right-mid) -->
          <div class="board-prop prop-pass">
            <span class="prop-pin">${propPinImg('tack')}</span>
            <div class="pass-badge">ALL ACCESS</div>
            <strong>N0L4B3L</strong>
            <span>HVL · LIVE</span>
          </div>

          <!-- Studio Evidence Card (top center-left) -->
          <div class="board-prop prop-card card-studio">
            <span class="prop-pin">${propPinImg('needle')}</span>
            <strong>N0L4B3L</strong>
            <span>ARCHIVE PASS · 30 TRACKS</span>
          </div>

          <!-- Archival Label Card (lower-mid-left) -->
          <div class="board-prop prop-card card-tag">
            <span class="prop-pin">${propPinImg('needle')}</span>
            <strong>HÀ NỘI // HVL</strong>
            <span>CUỘN BĂNG KÝ ỨC</span>
          </div>

          <!-- Red Confidential Stamp Slip (upper-mid-left) -->
          <div class="board-prop prop-stamp-slip">
            <span>99% → HVL</span>
          </div>

          <!-- Muted Vintage Sticky Notes -->
          <div class="board-prop prop-sticky sticky-x"><span>×</span></div>
          <div class="board-prop prop-sticky sticky-2"><span>2</span></div>
          <div class="board-prop prop-sticky sticky-3"><span>3</span></div>
          <div class="board-prop prop-sticky sticky-4"><span>4</span></div>
          <div class="board-prop prop-sticky sticky-suspects"><span>Bản ngã?</span></div>
          <div class="board-prop prop-sticky sticky-top-r"><span>N0L4B3L</span></div>
          <div class="board-prop prop-kraft kraft-help">
            <span class="prop-pin">${propPinImg('tack')}</span>
            <span>AI LÀ<br/>HOÀNG LONG?</span>
          </div>
        </div>

        <div class="identity-board-nodes"></div>
        <svg class="identity-board-yarn" aria-hidden="true"></svg>
      </div>
      <div class="identity-board-lightbox" hidden role="dialog" aria-modal="true" aria-label="Xem ảnh bản ngã">
        <button type="button" class="identity-board-close" aria-label="Đóng ảnh">×</button>
        <button type="button" class="identity-board-nav is-prev" aria-label="Ảnh trước">‹</button>
        <figure class="identity-board-modal-figure">
          <img alt="" />
        </figure>
        <button type="button" class="identity-board-nav is-next" aria-label="Ảnh tiếp theo">›</button>
      </div>
    </div>`;

  const board = root.querySelector('.identity-board-canvas');
  const svg = root.querySelector('.identity-board-yarn');
  const nodesHost = root.querySelector('.identity-board-nodes');
  const lightbox = root.querySelector('.identity-board-lightbox');
  const modalImg = lightbox.querySelector('img');
  const closeBtn = lightbox.querySelector('.identity-board-close');
  const prevBtn = lightbox.querySelector('.identity-board-nav.is-prev');
  const nextBtn = lightbox.querySelector('.identity-board-nav.is-next');
  const events = new AbortController();
  const { signal } = events;

  let activeIdx = -1;
  let modalIdx = -1;

  const items = boardNodes.map((node, index) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = [
      'identity-pin-card',
      node.isCenter ? 'is-center' : '',
      node.isSupport ? 'is-support' : '',
      node.isPolaroid ? 'is-polaroid' : '',
      node.pinPos === 'bottom' ? 'has-bottom-pin' : '',
    ].filter(Boolean).join(' ');
    btn.dataset.node = node.id;
    btn.style.setProperty('--nx', `${node.x}%`);
    btn.style.setProperty('--ny', `${node.y}%`);
    btn.style.setProperty('--nrot', `${node.rot}deg`);
    btn.style.setProperty('--nw', `${node.w}%`);
    btn.style.setProperty('--nw-m', `${node.wm}%`);
    btn.style.setProperty('--ar', node.ar);
    btn.style.setProperty('--pin-x', `${node.pinX}%`);
    btn.setAttribute('aria-label', node.alt);

    const useNeedle = node.isSupport && index % 2 === 0;
    btn.innerHTML = `
      <span class="identity-photo-frame">
        <img src="${asset(`images/${node.file}`)}" alt="${node.alt}" loading="${index < 7 ? 'eager' : 'lazy'}" decoding="async" />
      </span>
      <span class="identity-pushpin ${useNeedle ? 'is-needle' : 'is-tack'}" aria-hidden="true">
        <img src="${useNeedle ? pin2Url : pin1Url}" alt="" decoding="async" />
      </span>
    `;

    btn.addEventListener('pointerenter', () => highlightNode(index), { signal });
    btn.addEventListener('pointerleave', () => highlightNode(-1), { signal });
    btn.addEventListener('focus', () => highlightNode(index), { signal });
    btn.addEventListener('blur', () => highlightNode(-1), { signal });
    btn.addEventListener('click', () => openModal(index), { signal });

    nodesHost.append(btn);
    return { btn, pin: btn.querySelector('.identity-pushpin'), node };
  });

  function buildSagPath(x1, y1, x2, y2, sag) {
    const mx = (x1 + x2) * 0.5;
    const my = (y1 + y2) * 0.5 + sag;
    return `M ${x1.toFixed(1)} ${y1.toFixed(1)} Q ${mx.toFixed(1)} ${my.toFixed(1)} ${x2.toFixed(1)} ${y2.toFixed(1)}`;
  }

  let pathRecords = [];

  function updateYarn() {
    const rect = board.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    svg.setAttribute('viewBox', `0 0 ${rect.width} ${rect.height}`);

    const coords = items.map(({ pin }) => {
      const p = pin.getBoundingClientRect();
      return {
        x: p.left + p.width * 0.5 - rect.left,
        y: p.top + p.height * 0.5 - rect.top,
      };
    });

    const ns = 'http://www.w3.org/2000/svg';
    svg.replaceChildren();
    pathRecords = [];

    const defs = document.createElementNS(ns, 'defs');
    defs.innerHTML = `
      <filter id="hvl-yarn-blur" x="-15%" y="-15%" width="130%" height="130%">
        <feGaussianBlur stdDeviation="1.6" />
      </filter>
    `;
    svg.append(defs);

    const scale = Math.max(0.65, Math.min(1.15, rect.width / 1100));

    const allEdges = [
      ...extraEdges.map(([a, b, sag]) => [a, b, sag, true]),
      ...starEdges.map(([a, b, sag]) => [a, b, sag, false]),
    ];

    // Fine taut crimson detective red thread ("sợi chỉ đỏ") with realistic cast shadow & silky fiber highlight
    for (const [a, b, sag, isExtra] of allEdges) {
      const p1 = coords[a];
      const p2 = coords[b];
      const s = sag * 0.52 * scale;
      const d = buildSagPath(p1.x, p1.y, p2.x, p2.y, s);
      const dSheen = buildSagPath(p1.x, p1.y - 0.55 * scale, p2.x, p2.y - 0.55 * scale, s);
      const dShadow = buildSagPath(p1.x + 2.2 * scale, p1.y + 5.2 * scale, p2.x + 2.2 * scale, p2.y + 5.2 * scale, s + 2 * scale);
      const thickness = isExtra ? 0.72 : 1.0;

      const shadow = document.createElementNS(ns, 'path');
      shadow.setAttribute('d', dShadow);
      shadow.setAttribute('class', 'yarn-shadow');
      shadow.setAttribute('stroke-width', (2.9 * scale * thickness).toFixed(2));
      shadow.setAttribute('filter', 'url(#hvl-yarn-blur)');

      const core = document.createElementNS(ns, 'path');
      core.setAttribute('d', d);
      core.setAttribute('class', `yarn-thread${isExtra ? ' is-extra' : ''}`);
      core.setAttribute('stroke-width', (2.2 * scale * thickness).toFixed(2));

      const fiberLight = document.createElementNS(ns, 'path');
      fiberLight.setAttribute('d', dSheen);
      fiberLight.setAttribute('class', 'yarn-fiber-light');
      fiberLight.setAttribute('stroke-width', (0.75 * scale * thickness).toFixed(2));

      svg.append(shadow, core, fiberLight);
      pathRecords.push({ a, b, core, fiberLight });
    }

    // Tight red thread loop wraps + delicate loose thread tails around the 5 star pins
    const tailAngles = [-2.2, -0.5, 0.9, 2.3, -2.7];
    for (let idx = 0; idx < 5; idx++) {
      const pt = coords[idx];
      const ang = tailAngles[idx];
      const len = 13 * scale;
      const tx = pt.x + Math.cos(ang) * len;
      const ty = pt.y + Math.sin(ang) * len;
      const mx = (pt.x + tx) * 0.5 + 2.5 * scale;
      const my = (pt.y + ty) * 0.5 + 3.2 * scale;

      const tail = document.createElementNS(ns, 'path');
      tail.setAttribute('d', `M ${pt.x.toFixed(1)} ${pt.y.toFixed(1)} Q ${mx.toFixed(1)} ${my.toFixed(1)} ${tx.toFixed(1)} ${ty.toFixed(1)}`);
      tail.setAttribute('class', 'yarn-tail');
      tail.setAttribute('stroke-width', (1.5 * scale).toFixed(2));

      const knot = document.createElementNS(ns, 'circle');
      knot.setAttribute('cx', pt.x.toFixed(1));
      knot.setAttribute('cy', pt.y.toFixed(1));
      knot.setAttribute('r', (4.4 * scale).toFixed(1));
      knot.setAttribute('class', 'yarn-knot');

      svg.append(tail, knot);
    }

    highlightNode(activeIdx);
  }

  function highlightNode(idx) {
    activeIdx = idx;
    pathRecords.forEach(({ a, b, core, fiberLight }) => {
      const active = idx >= 0 && (idx === 5 || a === idx || b === idx);
      core.classList.toggle('is-lit', active);
      fiberLight.classList.toggle('is-lit', active);
    });
  }

  function showModalIndex(index) {
    modalIdx = (index + boardNodes.length) % boardNodes.length;
    const node = boardNodes[modalIdx];
    modalImg.src = asset(`images/${node.file}`);
    modalImg.alt = node.alt;
  }

  function openModal(index) {
    showModalIndex(index);
    lightbox.hidden = false;
    closeBtn.focus();
  }

  function closeModal() {
    if (lightbox.hidden) return;
    lightbox.hidden = true;
    modalImg.removeAttribute('src');
    if (modalIdx >= 0) items[modalIdx]?.btn.focus();
  }

  closeBtn.addEventListener('click', closeModal, { signal });
  prevBtn.addEventListener('click', () => showModalIndex(modalIdx - 1), { signal });
  nextBtn.addEventListener('click', () => showModalIndex(modalIdx + 1), { signal });
  lightbox.addEventListener('click', (e) => {
    if (e.target === lightbox) closeModal();
  }, { signal });
  window.addEventListener('keydown', (e) => {
    if (lightbox.hidden) return;
    if (e.key === 'Escape') closeModal();
    else if (e.key === 'ArrowLeft') showModalIndex(modalIdx - 1);
    else if (e.key === 'ArrowRight') showModalIndex(modalIdx + 1);
  }, { signal });

  const resize = new ResizeObserver(() => requestAnimationFrame(updateYarn));
  resize.observe(board);
  requestAnimationFrame(updateYarn);

  return () => {
    events.abort();
    resize.disconnect();
    root.replaceChildren();
  };
}

export function mountIdentityTracks(root, asset) {
  const pin1Url = asset('images/pin-1-cutout.png');
  const pin2Url = asset('images/pin-2-cutout.png');
  const propPinImg = (type) => type === 'needle'
    ? `<img class="prop-pin-img is-needle" src="${pin2Url}" alt="" aria-hidden="true" decoding="async" />`
    : `<img class="prop-pin-img is-tack" src="${pin1Url}" alt="" aria-hidden="true" decoding="async" />`;

  root.innerHTML = `
    <div class="identity-track-backdrop" aria-hidden="true">
      <video id="identity-video" playsinline preload="none" tabindex="-1"></video>
    </div>
    <div class="identity-cd-carousel" role="group" aria-label="Album CD, kéo ngang để chọn bài" tabindex="0">
      <ol class="identity-cd-list"></ol>
    </div>
    <div class="identity-cd-progress" aria-hidden="true"><span></span></div>
    <div class="identity-cd-controls">
      <button type="button" class="identity-video-play">Phát nhạc</button>
      <button type="button" class="identity-video-sound" aria-pressed="false">Tắt tiếng</button>
    </div>
    <p class="identity-now-playing" aria-live="polite"></p>
    <p class="identity-track-error" role="status" hidden>Không phát được bài này. Chọn lại bài hoặc thử bài khác.</p>`;
  const rail = root.querySelector('.identity-cd-carousel');
  const list = root.querySelector('ol');
  const player = root.querySelector('video');
  const play = root.querySelector('.identity-video-play');
  const sound = root.querySelector('.identity-video-sound');
  const progress = root.querySelector('.identity-cd-progress span');
  const status = root.querySelector('.identity-track-error');
  const announcement = root.querySelector('.identity-now-playing');
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const events = new AbortController();
  const { signal } = events;
  let current = 0;
  let scrollTimer;
  let drag;
  let suppressClick = false;

  const buttons = tracks.map(([name, performer, , artwork], index) => {
    const item = document.createElement('li');
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'identity-cd-select';
    button.setAttribute('aria-label', 'Chọn và phát ' + name);
    button.innerHTML = `
      <span class="identity-cd-case" aria-hidden="true">
        <img class="identity-cd-shell" alt="" loading="lazy">
        <span class="identity-cd-disc"><img alt="" loading="lazy"></span>
      </span>
      <span class="identity-cd-name"></span>
      <span class="identity-cd-artist"></span>`;
    button.querySelector('.identity-cd-shell').src = asset('images/cd-case-reference.png');
    button.querySelector('.identity-cd-disc img').src = asset('images/' + artwork);
    button.querySelector('.identity-cd-name').textContent = name;
    button.querySelector('.identity-cd-artist').textContent = performer;
    button.addEventListener('click', () => selectTrack(index, true), { signal });
    item.append(button);
    list.append(item);
    return button;
  });

  function centerTrack(index, behavior = motion.matches ? 'instant' : 'smooth') {
    const item = buttons[index].parentElement.getBoundingClientRect();
    const bounds = rail.getBoundingClientRect();
    rail.scrollTo({ left: rail.scrollLeft + item.left + item.width / 2 - bounds.left - bounds.width / 2, behavior });
  }

  function selectTrack(index, shouldPlay = false, align = true) {
    const changed = current !== index || !player.getAttribute('src');
    current = index;
    const [name, performer, file, artwork] = tracks[index];
    if (changed) {
      const poster = asset('images/' + artwork);
      status.hidden = true;
      buttons.forEach((button, i) => button.setAttribute('aria-pressed', String(i === index)));
      announcement.textContent = name + ' — ' + performer;
      player.poster = poster;
      player.src = asset('videos/' + file);
    }
    if (align) centerTrack(index);
    if (shouldPlay) player.play().catch(error => {
      if (current === index && error.name !== 'AbortError') status.hidden = false;
    });
  }

  function updatePlayback() {
    const playing = !player.paused && !player.ended;
    root.classList.toggle('is-playing', playing);
    play.textContent = playing ? 'Tạm dừng' : 'Phát nhạc';
    play.setAttribute('aria-label', (playing ? 'Tạm dừng ' : 'Phát ') + tracks[current][0]);
  }

  function updateProgress() {
    const distance = rail.scrollWidth - rail.clientWidth;
    const fraction = distance > 0 ? Math.max(0, Math.min(1, rail.scrollLeft / distance)) : 0;
    progress.style.transform = `scaleX(${(1 + fraction * (tracks.length - 1)) / tracks.length})`;
  }

  rail.addEventListener('scroll', () => {
    updateProgress();
    clearTimeout(scrollTimer);
    scrollTimer = setTimeout(() => {
      const center = rail.getBoundingClientRect().left + rail.clientWidth / 2;
      let closest = 0;
      let distance = Infinity;
      buttons.forEach((button, index) => {
        const bounds = button.parentElement.getBoundingClientRect();
        const difference = Math.abs(bounds.left + bounds.width / 2 - center);
        if (difference < distance) { closest = index; distance = difference; }
      });
      selectTrack(closest, !player.paused, false);
    }, 140);
  }, { signal, passive: true });

  rail.addEventListener('pointerdown', event => {
    if (event.pointerType === 'mouse' && event.button === 0) {
      suppressClick = false;
      drag = { x: event.clientX, left: rail.scrollLeft, pointer: event.pointerId, moved: false };
    }
  }, { signal });
  rail.addEventListener('pointermove', event => {
    if (!drag) return;
    const offset = event.clientX - drag.x;
    if (!drag.moved && Math.abs(offset) > 6) {
      drag.moved = true;
      rail.setPointerCapture(drag.pointer);
      rail.classList.add('is-dragging');
    }
    if (drag.moved) {
      event.preventDefault();
      rail.scrollLeft = drag.left - offset;
    }
  }, { signal });
  function finishDrag() {
    if (drag) {
      suppressClick = drag.moved;
      if (rail.hasPointerCapture(drag.pointer)) rail.releasePointerCapture(drag.pointer);
    }
    drag = undefined;
    rail.classList.remove('is-dragging');
  }
  rail.addEventListener('pointerup', finishDrag, { signal });
  rail.addEventListener('pointercancel', finishDrag, { signal });
  rail.addEventListener('click', event => {
    if (!suppressClick) return;
    event.preventDefault();
    event.stopPropagation();
    suppressClick = false;
  }, { signal, capture: true });
  rail.addEventListener('dragstart', event => event.preventDefault(), { signal });
  rail.addEventListener('keydown', event => {
    if (!['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(event.key)) return;
    event.preventDefault();
    const index = event.key === 'Home' ? 0 : event.key === 'End' ? tracks.length - 1 :
      Math.max(0, Math.min(tracks.length - 1, current + (event.key === 'ArrowRight' ? 1 : -1)));
    selectTrack(index, !player.paused);
  }, { signal });

  play.addEventListener('click', () => {
    if (player.paused) selectTrack(current, true, false);
    else player.pause();
  }, { signal });
  sound.addEventListener('click', () => { player.muted = !player.muted; }, { signal });
  player.addEventListener('volumechange', () => {
    sound.setAttribute('aria-pressed', String(player.muted));
    sound.textContent = player.muted ? 'Bật tiếng' : 'Tắt tiếng';
  }, { signal });
  for (const event of ['play', 'pause', 'ended', 'emptied']) player.addEventListener(event, updatePlayback, { signal });
  player.addEventListener('ended', () => selectTrack((current + 1) % tracks.length, true), { signal });
  player.addEventListener('error', () => { status.hidden = false; }, { signal });
  document.addEventListener('visibilitychange', () => { if (document.hidden) player.pause(); }, { signal });
  const visibility = new IntersectionObserver(([entry]) => {
    if (!entry.isIntersecting || entry.intersectionRatio < .15) player.pause();
  }, { threshold: .15 });
  visibility.observe(root);
  motion.addEventListener('change', () => centerTrack(current, 'instant'), { signal });
  const resize = new ResizeObserver(() => {
    if (!drag) centerTrack(current, 'instant');
    updateProgress();
  });
  resize.observe(rail);
  selectTrack(0, false, false);
  updatePlayback();
  return () => {
    events.abort();
    visibility.disconnect();
    resize.disconnect();
    clearTimeout(scrollTimer);
    player.pause();
    player.removeAttribute('src');
    player.load();
    root.classList.remove('is-playing');
    root.replaceChildren();
  };
}
