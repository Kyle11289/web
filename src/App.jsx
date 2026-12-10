import { useEffect, useRef } from 'react';
import { PainCover, TrackVideo, ChaosCover } from './Media.jsx';
import { useEditorialMotion } from './Motion.jsx';
import { asset } from './assets.js';
import { mountIdentityGallery, mountIdentityTracks } from './identity-widgets.js';
import { mountTimelineModel } from './timeline-model.js';
import FinalChapters from './FinalChapters.jsx';
import ChapterScroll from './ChapterScroll.jsx';
import MckCylinderMarquee from './MckCylinderMarquee.jsx';
import QuoteThornFrame from './QuoteThornFrame.jsx';
import HeroRedFlow from './HeroRedFlow.jsx';
import './identity.css';
import './sections.css';

function IdentityWidgets({ mount, className, label }) {
  const root = useRef(null);
  useEffect(() => mount(root.current, asset), [mount]);
  return <div className={className} ref={root} role="group" aria-label={label} />;
}

function ConflictChapter() {
  return (
    <section id="conflict" aria-labelledby="conflict-title">
      <div className="conflict-arrow-prelude" aria-hidden="true">
        <img
          className="conflict-hero-arrow"
          src={asset('images/mck-mui-ten-cutout.png')}
          alt=""
          decoding="async"
        />
      </div>

      <div className="hero conflict-hero" data-water-highlight="0.068">
        <div className="hero-image" data-hero-zoom data-parallax="0.10">
          <img src={asset('images/camkiem.jpg')} alt="Nhân vật cầm thanh kiếm trong bóng tối" loading="lazy" />
        </div>

        <div className="conflict-hero-box">
          <div className="conflict-box-paper">
            <p>Hành trình tạo nên HVL không phải lúc nào cũng suôn sẻ. Trong cuộc phỏng vấn với Kenh14, MCK kể về những lần phải nhìn lại dự án, bỏ đi điều chưa phù hợp và tìm một hướng đi khác.</p>
            <hr className="conflict-box-rule" aria-hidden="true" />
            <p>Phải bắt đầu lại từ đầu, MCK cùng N0L4B3L dành gần ba năm để xây dựng một thế giới âm nhạc mới. Đằng sau 30 ca khúc là những áp lực sáng tạo, những lần chỉnh sửa liên tục và cả khoảng thời gian nam rapper mất phương hướng, không còn xác định được mục đích mình đang theo đuổi.</p>
            <hr className="conflict-box-rule" aria-hidden="true" />
            <p>Như MCK chia sẻ, điều khó khăn nhất không nằm ở việc hoàn thành âm nhạc, mà là tìm lại lý do để tiếp tục. Sau cùng, anh nhận ra mình cần làm album này trước hết cho chính bản thân mình.</p>
          </div>
          <div className="conflict-box-banner">
            <h2 className="conflict-box-title" id="conflict-title" data-line-reveal>SỰ XUNG ĐỘT</h2>
          </div>
        </div>
      </div>

      <div className="chaos-editorial conflict-copy">
        <div className="chaos-editorial-inner">
          <div className="pain-quote chaos-editorial-quote conflict-quote">
            <QuoteThornFrame variant="dark" />
            <blockquote data-line-reveal>Khó nhất là đi tìm mục đích khi làm tất cả những việc này</blockquote>
            <div className="pain-quote-author"><span>MCK</span></div>
          </div>
        </div>
      </div>

      <section className="identity-tracks" aria-labelledby="identity-tracks-title">
        <h2 className="identity-player-label" id="identity-tracks-title">TUYỂN TẬP CA KHÚC</h2>
        <IdentityWidgets mount={mountIdentityTracks} className="identity-track-player" label="Bốn bài nhạc của chương Hỗn loạn" />
      </section>
    </section>
  );
}

const tracks = [
  ['videos/LIEM - MCK.mp4', 'LIEM', 'Vết thương', 'images/5.jpg'],
  ['videos/Một Cái Ôm - MCK.mp4', 'Một Cái Ôm', 'Ký ức', 'images/2.jpg'],
  ['videos/Nếu Như Ta Chẳng Còn - MCK (ft. A$AP Ướt Mi).mp4', 'Nếu Như Ta Chẳng Còn', 'Mất mát', 'images/3.jpg'],
  ['videos/NGUYỄN VĂN MƯỜI - MCK (OFFICIAL MUSIC VIDEO).mp4', 'Nguyễn Văn Mười', 'Dư âm', 'images/4.jpg'],
];

function TimelineModel() {
  const model = useRef(null);
  useEffect(() => mountTimelineModel(model.current), []);

  return (
    <div className="sword-model" id="mck-sword">
      <div className="sword-stage">
      <img className="timeline-model-fallback" src={asset('images/k1-sword-poster.png')} alt="Cây kiếm vàng từ model gốc" loading="lazy" />
      <model-viewer ref={model} src={asset('models/k1.glb')} alt="Kiếm vàng 3D. Giữ và kéo để xoay quanh, dùng phím mũi tên để đổi góc nhìn."
        camera-controls="" disable-pan="" disable-zoom="" touch-action="pan-y"
        camera-orbit="0deg 82deg 105%" min-camera-orbit="auto 15deg 0.08m" max-camera-orbit="auto 165deg auto"
        rotation-per-second="6deg" auto-rotate-delay="2500" interaction-prompt="none"
        shadow-intensity="0" exposure="1.3" environment-image="neutral" />
      </div>
      <p className="sword-instruction">Kéo để xoay · Dùng phím mũi tên</p>
      <div className="sword-controls" role="group" aria-label="Điều khiển kiếm 3D">
        <button type="button" data-sword-action="left" aria-label="Xoay kiếm sang trái"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="m14 6-6 6 6 6" /></svg></button>
        <button type="button" data-sword-action="motion" aria-label="Dừng chuyển động kiếm" aria-pressed="false"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 6v12M15 6v12" /></svg></button>
        <button type="button" data-sword-action="detail" aria-label="Xem chi tiết chuôi kiếm" aria-pressed="false"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="10" cy="10" r="6" /><path d="m15 15 5 5M7 10h6M10 7v6" /></svg></button>
        <button type="button" data-sword-action="reset" aria-label="Đưa kiếm về góc nhìn ban đầu"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 10a8 8 0 1 1 1 7M4 4v6h6" /></svg></button>
        <button type="button" data-sword-action="right" aria-label="Xoay kiếm sang phải"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="m10 6 6 6-6 6" /></svg></button>
      </div>
    </div>
  );
}

function MckMarquee() {
  return <MckCylinderMarquee />;
}

export default function App() {
  const page = useRef(null);
  useEditorialMotion(page);
  const railStyle = { '--nolabel-rail-img': `url("${asset('images/nolabel-vertical.png')}")` };

  return (
    <div ref={page}>
      <div className="reading-progress" aria-hidden="true" />
      <main>
        <div className="nolabel-rail-zone is-dark-rails">
          <div className="nolabel-rail is-left" style={railStyle} aria-hidden="true" />
          <div className="nolabel-rail is-right" style={railStyle} aria-hidden="true" />
        <div className="hvl-panel" id="bia">
          <section className="hero hero-poster" id="top" aria-labelledby="hero-title">
            <HeroRedFlow />
            <h1 id="hero-title" className="visually-hidden">HVL — MCK Những Bản Ngã</h1>

            <div className="hero-poster-frame">
              <div className="hero-poster-stage" aria-hidden="true">
                <svg
                  className="hero-poster-svg"
                  viewBox="0 0 1120 520"
                  preserveAspectRatio="xMidYMid meet"
                  role="presentation"
                >
                  <defs>
                    <clipPath id="hvl-monolith-clip">
                      {/* H */}
                      <path d="M 0 0 H 134 V 210 H 218 V 0 H 352 V 520 H 218 V 306 H 134 V 520 H 0 Z" />
                      {/* V */}
                      <path d="M 384 0 H 526 L 560 356 L 594 0 H 736 L 644 520 H 476 Z" />
                      {/* L */}
                      <path d="M 768 0 H 908 V 408 H 1120 V 520 H 768 Z" />
                    </clipPath>
                    <filter id="hvl-crisp-sharpen" colorInterpolationFilters="sRGB">
                      <feConvolveMatrix
                        order="3"
                        preserveAlpha="true"
                        kernelMatrix="0 -0.45 0 -0.45 2.8 -0.45 0 -0.45 0"
                      />
                    </filter>
                  </defs>

                  <g clipPath="url(#hvl-monolith-clip)">
                    <image
                      className="hero-poster-art"
                      href={asset('images/cảm ơn.jfif')}
                      x="0"
                      y="0"
                      width="1120"
                      height="520"
                      preserveAspectRatio="xMidYMid slice"
                      filter="url(#hvl-crisp-sharpen)"
                    />
                  </g>
                </svg>
              </div>

              <div className="hero-poster-footer">
                <div className="hero-poster-meta">
                  <div className="hero-poster-headline">
                    <span className="is-white">MCK — NHỮNG BẢN NGÃ</span>
                  </div>
                </div>

                <a className="hero-poster-stamp" href="#intro" aria-label="Cuộn để khám phá">
                  <svg viewBox="0 0 120 120" aria-hidden="true">
                    <defs>
                      <path id="hero-stamp-circle" d="M 60,60 m -42,0 a 42,42 0 1,1 84,0 a 42,42 0 1,1 -84,0" />
                    </defs>
                    <text className="hero-stamp-ring" fill="#f0f1f3">
                      <textPath href="#hero-stamp-circle" startOffset="0%">
                        HVL · E-MAGAZINE · MCK · N0L4B3L ·
                      </textPath>
                    </text>
                    <circle cx="60" cy="60" r="24" fill="#120b0c" stroke="rgba(240, 241, 243, 0.35)" strokeWidth="1.2" />
                    <path d="M 60 49 V 70 M 52 63 L 60 71 L 68 63" fill="none" stroke="#e6e8ec" strokeWidth="3.2" strokeLinecap="square" />
                  </svg>
                </a>
              </div>
            </div>

          </section>
        </div>

        <div className="hvl-panel" id="hanh-trinh">
          <section className="intro intro-manifesto" id="intro" aria-label="Lời dẫn">

            <div className="intro-text">
              <p data-line-reveal>
                <span className="intro-accent">HVL</span> không chỉ là một album. Từng lớp ký ức, bản ngã và cảm xúc dần hé mở những góc khác nhau của người nghệ sĩ mang tên <span className="intro-accent">MCK</span>
              </p>
            </div>

          </section>

          <MckMarquee />

          <section className="evolution-section" id="evolution" aria-labelledby="evolution-title">

            <div className="evolution-heading">
              <h2 id="evolution-title">HÀNH TRÌNH<br />CỦA MCK</h2>
              <p>Bốn chặng đường, một bản ngã luôn chuyển mình.</p>
            </div>

            <div className="timeline">

              <TimelineModel />

              <div className="timeline-item">
                <div className="timeline-card left">
                  <span className="stage-number">KHỞI ĐẦU</span>
                  <h3 data-line-reveal>NHỮNG NĂM ĐẦU</h3>
                  <p>
                    Những bước đi đầu tiên trong thế giới Rap.
                    MCK bắt đầu định hình cá tính âm nhạc
                    qua những thử nghiệm và màu sắc underground.
                  </p>
                  <span className="stage-tag">ĐẶT NỀN MÓNG</span>
                </div>
              </div>

              <div className="timeline-item">
                <div className="timeline-card right">
                  <span className="stage-number">BỨT PHÁ</span>
                  <h3 data-line-reveal>99%</h3>
                  <p>
                    Một dấu mốc quan trọng trong hành trình
                    âm nhạc. MCK thể hiện rõ hơn cá tính,
                    phong cách rap và thế giới âm thanh riêng.
                  </p>
                  <span className="stage-tag">ĐỊNH HÌNH BẢN SẮC</span>
                </div>
              </div>

              <div className="timeline-item">
                <div className="timeline-card left">
                  <span className="stage-number">TÁI ĐỊNH HÌNH</span>
                  <h3 data-line-reveal>BƯỚC CHUYỂN MÌNH</h3>
                  <p>
                    Giai đoạn chuyển mình trong tư duy sáng tạo.
                    Âm nhạc không còn chỉ là kỹ thuật,
                    mà trở thành nơi thể hiện cảm xúc và bản ngã.
                  </p>
                  <span className="stage-tag">THAY ĐỔI TỪ BÊN TRONG</span>
                </div>
              </div>

              <div className="timeline-item">
                <div className="timeline-card right">
                  <span className="stage-number">CHƯƠNG MỚI</span>
                  <h3 data-line-reveal>HVL</h3>
                  <p>
                    Một chương mới trong hành trình nghệ thuật.
                    HVL mở ra nhiều khía cạnh về ký ức,
                    bản sắc và cảm xúc phía sau cái tên MCK.
                  </p>
                  <span className="stage-tag">MỘT BẢN NGÃ MỚI</span>
                </div>
              </div>

            </div>

          </section>
        </div>

        <div className="hvl-panel" id="noi-dau">
          <section className="pain-project" id="chapter-01">

            <ChapterScroll title="NỖI ĐAU" chapter="Chương 1"><PainCover /></ChapterScroll>

            <section className="pain-editorial">

              <div className="pain-mosaic-spread">
                <div className="pain-mosaic-inner">
                  {/* 7 custom grunge white star cutouts (`sao 1..4`) scattered organically */}
                  <img className="pain-mosaic-star is-title-accent" src={asset('images/sao-1-white.png')} alt="" aria-hidden="true" decoding="async" />
                  <img className="pain-mosaic-star is-top-mid" src={asset('images/sao-4-white.png')} alt="" aria-hidden="true" decoding="async" />
                  <img className="pain-mosaic-star is-top-right" src={asset('images/sao-3-white.png')} alt="" aria-hidden="true" decoding="async" />
                  <img className="pain-mosaic-star is-mid-left" src={asset('images/sao-2-white.png')} alt="" aria-hidden="true" decoding="async" />
                  <img className="pain-mosaic-star is-mid-right" src={asset('images/sao-1-white.png')} alt="" aria-hidden="true" decoding="async" />
                  <img className="pain-mosaic-star is-bot-left" src={asset('images/sao-2-white.png')} alt="" aria-hidden="true" decoding="async" />
                  <img className="pain-mosaic-star is-bot-center" src={asset('images/sao-3-white.png')} alt="" aria-hidden="true" decoding="async" />

                  <div className="pain-mosaic-grid">
                    {/* Row 1, Col 1-2: Monumental Off-White Display Title */}
                    <div className="pain-mosaic-tile is-title">
                      <h2 data-line-reveal>NHỮNG VẾT XƯỚC <br />CỦA TÌNH YÊU</h2>
                    </div>

                    {/* Row 1, Col 3: MCK Portrait 1 (`om dau.jpg`) */}
                    <div className="pain-mosaic-tile is-photo is-slice-1">
                      <img src={asset('images/om dau.jpg')} alt="MCK ôm đầu trong ánh sáng trầm" loading="lazy" />
                    </div>

                    {/* Row 2, Col 1: MCK Portrait 2 (`3.jpg`) */}
                    <div className="pain-mosaic-tile is-photo is-slice-2">
                      <img src={asset('images/3.jpg')} alt="Chân dung MCK đội mũ trùm trong bóng tối" loading="lazy" />
                    </div>

                    {/* Row 2, Col 2: Editorial Text 01 (frameless) */}
                    <article className="pain-mosaic-tile is-copy is-copy-1">
                      <p>
                        Với MCK, tình yêu không chỉ là những khoảnh khắc
                        đẹp đẽ mà còn là những trải nghiệm của mất mát,
                        tiếc nuối và tổn thương. Trong cuộc trò chuyện với
                        Vietcetera về album 99%, anh từng chia sẻ mong muốn
                        âm nhạc có thể truyền tải trọn vẹn cảm giác đau đớn
                        khi yêu.
                      </p>
                    </article>

                    {/* Row 2, Col 3: MCK Portrait 3 (`hero.jpg`) */}
                    <div className="pain-mosaic-tile is-photo is-slice-3">
                      <img src={asset('images/hero.jpg')} alt="MCK che mắt dưới ánh sáng đỏ" loading="lazy" />
                    </div>

                    {/* Row 3, Col 1: Editorial Text 02 (frameless) */}
                    <article className="pain-mosaic-tile is-copy is-copy-2">
                      <p>
                        Đến HVL, những cảm xúc ấy được nhìn lại qua một góc
                        nhìn trưởng thành hơn. Những mối quan hệ dang dở,
                        những điều chưa kịp nói và cả những sai lầm trong
                        quá khứ trở thành chất liệu cho âm nhạc.
                      </p>
                    </article>

                    {/* Row 3, Col 2: MCK Portrait 4 (`6.jpg`) */}
                    <div className="pain-mosaic-tile is-photo is-slice-4">
                      <img src={asset('images/6.jpg')} alt="Chân dung MCK quay lưng trong bóng tối" loading="lazy" />
                    </div>

                    {/* Row 3, Col 3: Editorial Text 03 (frameless) */}
                    <article className="pain-mosaic-tile is-copy is-copy-3">
                      <p>
                        Nỗi đau không đơn thuần kể về một cuộc tình tan vỡ,
                        mà còn là hành trình đối diện với những vết xước
                        bên trong mỗi người — nơi yêu thương, mất mát và
                        ký ức cùng tồn tại.
                      </p>
                    </article>
                  </div>
                </div>
              </div>

              <div className="pain-quote is-wire-quote">
                <img
                  className="wire-quote-frame is-left"
                  src={asset('images/khung-kem-cutout.png')}
                  alt=""
                  aria-hidden="true"
                  decoding="async"
                />
                <img
                  className="wire-quote-frame is-right"
                  src={asset('images/khung-kem-cutout.png')}
                  alt=""
                  aria-hidden="true"
                  decoding="async"
                />

                <blockquote data-line-reveal>
                  Em không che giấu gì cả, cảm xúc của em
                  như thế nào thì em sẽ viết ra như thế.
                </blockquote>

                <div className="pain-quote-author">
                  <span>MCK</span>
                </div>

              </div>

              <div className="pain-track-section">

                <div className="pain-track-heading">
                  <div>
                    <h3>CA KHÚC LIÊN QUAN</h3>
                  </div>
                </div>

                <div className="pain-track-grid row row-cols-1 row-cols-sm-2 g-0">
                  {tracks.map(([file, title, caption, poster], index) => (
                    <div className="col" key={file}>
                      <div className="pain-track-card">
                        <TrackVideo src={asset(file)} poster={asset(poster)} label={title} />
                        <div className="pain-track-info">
                          <span><strong>{title}</strong><small>{caption}</small></span>
                          <span>0{index + 1}</span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>

              </div>

            </section>

          </section>
        </div>

        <div className="hvl-panel" id="hon-loan">
          <ChapterScroll title="HỖN LOẠN" chapter="Chương 2" id="chaos360"><ChaosCover /></ChapterScroll>

          <section className="chaos-editorial" id="chaosEditorial" aria-labelledby="chaos-editorial-title">

            <div className="chaos-editorial-inner">

              <div className="chaos-editorial-heading">

                <h2 className="chaos-editorial-lead" id="chaos-editorial-title" data-line-reveal>
                  Khi những bản ngã va chạm
                </h2>
              </div>

              <div className="chaos-editorial-content">

                <div className="chaos-editorial-copy">

                  <p>
                    Bên trong mỗi con người luôn tồn tại nhiều phiên bản khác nhau.
                    Có lúc nổi loạn, bất cần; có lúc dịu dàng, yếu đuối.
                    Chúng không ngừng va chạm, tạo nên những mâu thuẫn khó gọi tên.
                  </p>

                  <p>
                    Trong HVL, Hỗn loạn mở ra một thế giới nơi những bản ngã ấy
                    cùng tồn tại. Thông qua âm nhạc và hình ảnh siêu thực,
                    MCK thể hiện những trạng thái đối lập của chính mình,
                    phá vỡ hình ảnh quen thuộc để bước vào một quá trình biến đổi.
                  </p>

                  <p>
                    Hỗn loạn không đơn thuần là mất kiểm soát.
                    Đôi khi, đó là điều cần thiết để phá bỏ những khuôn mẫu cũ
                    và tìm thấy một phiên bản khác của bản thân.
                  </p>
                </div>

              </div>

              <div className="pain-quote chaos-editorial-quote">
                <QuoteThornFrame variant="dark" />

                <blockquote data-line-reveal>
                  Giết chết những nhân cách cũ để biến thành một nhân cách mới.
                </blockquote>

                <div className="pain-quote-author">
                  <span>PHƯƠNG VŨ</span>
                </div>

              </div>

            </div>

          </section>

          <section className="identity-section" aria-labelledby="identity-title">
            <div className="chaos-editorial-heading identity-gallery-heading">
              <h2 className="chaos-editorial-lead" id="identity-title" data-line-reveal>
                MỘT CON NGƯỜI, NHIỀU BẢN NGÃ
              </h2>
            </div>
            <IdentityWidgets mount={mountIdentityGallery} className="identity-gallery" label="Các bản ngã của MCK" />

            <div className="chaos-editorial identity-editorial">
              <div className="chaos-editorial-inner">
                <div className="chaos-editorial-content">
                  <div className="chaos-editorial-copy">
                    <p>Không có một phiên bản duy nhất đại diện cho MCK. Phía sau hình ảnh nghệ sĩ là những trạng thái đối lập: vui vẻ, dịu dàng, nổi loạn và hỗn loạn.</p>
                    <p>Thông qua những nhân vật lặp lại và hình tượng MCK xuất hiện trong nhiều diện mạo khác nhau, thế giới HVL đặt ra câu hỏi về bản sắc và những phiên bản cùng tồn tại bên trong một con người.</p>
                  </div>
                </div>
                <div className="pain-quote chaos-editorial-quote identity-quote">
                  <QuoteThornFrame variant="dark" />
                  <blockquote data-line-reveal>Âm nhạc của MCK vốn có rất nhiều trạng thái cảm xúc – vui, buồn, hỗn loạn.</blockquote>
                </div>
              </div>
            </div>
          </section>

          <ConflictChapter />
        </div>
        </div>
        <FinalChapters />
      </main>
      <footer className="magazine-footer">
        <span>HVL. / MCK</span>
        <a href="#top">Về đầu trang ↑</a>
      </footer>
    </div>
  );
}
