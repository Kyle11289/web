import { useEffect, useRef } from 'react';
import { PainCover, TrackVideo, ChaosCover } from './Media.jsx';
import { useEditorialMotion } from './Motion.jsx';
import { asset } from './assets.js';
import { mountIdentityGallery, mountIdentityTracks } from './identity-widgets.js';
import { mountTimelineModel } from './timeline-model.js';
import FinalChapters from './FinalChapters.jsx';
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
      <div className="hero conflict-hero" data-water-highlight="0.068">
        <div className="hero-image" data-hero-zoom data-parallax="0.10">
          <img src={asset('images/camkiem.jpg')} alt="Nhân vật cầm thanh kiếm trong bóng tối" loading="lazy" />
        </div>
      </div>
      <div className="chaos-editorial conflict-copy">
        <div className="chaos-editorial-inner">
          <div className="chaos-editorial-heading">
            <h2 className="chaos-editorial-lead" id="conflict-title" data-line-reveal>Sự xung đột.</h2>
          </div>
          <div className="chaos-editorial-content">
            <div className="chaos-editorial-copy">
              <p>Hành trình tạo nên HVL không phải lúc nào cũng suôn sẻ. Trong cuộc phỏng vấn với Kenh14, MCK kể về một phiên bản 23 bài. Đội ngũ tiếp tục phát triển ý tưởng, có lúc vượt quá 30 bài, rồi biên tập lại để chọn ra 30 ca khúc cho bản phát hành.</p>
              <p>Phải bắt đầu lại từ đầu, MCK cùng N0L4B3L dành gần ba năm để xây dựng một thế giới âm nhạc mới. Đằng sau 30 ca khúc là những áp lực sáng tạo, những lần chỉnh sửa liên tục và cả khoảng thời gian nam rapper mất phương hướng, không còn xác định được mục đích mình đang theo đuổi.</p>
              <p>Như MCK chia sẻ, điều khó khăn nhất không nằm ở việc hoàn thành âm nhạc, mà là tìm lại lý do để tiếp tục. Sau cùng, anh nhận ra mình cần làm album này trước hết cho chính bản thân mình.</p>
            </div>
          </div>
          <div className="pain-quote chaos-editorial-quote conflict-quote">
            <div className="pain-quote-mark" aria-hidden="true">“</div>
            <blockquote data-line-reveal>Khó nhất là đi tìm mục đích khi làm tất cả những việc này</blockquote>
            <div className="pain-quote-author"><span>MCK</span></div>
          </div>
        </div>
      </div>
    </section>
  );
}

const tracks = [
  ['videos/LIEM - MCK.mp4', 'VẾT THƯƠNG', 'images/5.jpg'],
  ['videos/Một Cái Ôm - MCK.mp4', 'KÝ ỨC', 'images/2.jpg'],
  ['videos/Nếu Như Ta Chẳng Còn - MCK (ft. A$AP Ướt Mi).mp4', 'MẤT MÁT', 'images/3.jpg'],
  ['videos/NGUYỄN VĂN MƯỜI - MCK (OFFICIAL MUSIC VIDEO).mp4', 'DƯ ÂM', 'images/4.jpg'],
];

function TimelineModel() {
  const model = useRef(null);
  useEffect(() => mountTimelineModel(model.current), []);

  return (
    <div className="sword-model">
      <img className="timeline-model-fallback" src={asset('images/hvl-black-sword-poster.png')} alt="Kiếm kim loại đen theo ảnh tham chiếu" loading="lazy" />
      <model-viewer ref={model} src={asset('models/hvl-black-sword.glb')} alt="Kiếm kim loại đen 3D. Giữ và kéo để xoay quanh, dùng phím mũi tên để đổi góc nhìn."
        camera-controls="" disable-pan="" disable-zoom="" touch-action="pan-y"
        camera-orbit="0deg 82deg 105%" min-camera-orbit="auto 15deg auto" max-camera-orbit="auto 165deg auto"
        rotation-per-second="6deg" auto-rotate-delay="2500" interaction-prompt="none"
        shadow-intensity="0" exposure="2.1" environment-image={asset('images/hvl-sword-studio.hdr')} />
    </div>
  );
}

function MckMarquee() {
  return (
    <div className="mck-marquee" role="img" aria-label="MCK" tabIndex={0}
      aria-description="Di chuột hoặc đặt tiêu điểm ở đây để tạm dừng chuyển động.">
      {[0, 1, 2].map(row => (
        <div className="mck-marquee-row" key={row} aria-hidden="true">
          <div className="mck-marquee-enter"><div className="mck-marquee-track">
            <span>MCK MCK MCK MCK MCK</span><span>MCK MCK MCK MCK MCK</span>
          </div></div>
        </div>
      ))}
    </div>
  );
}

export default function App() {
  const page = useRef(null);
  useEditorialMotion(page);

  return (
    <div ref={page}>
      <div className="reading-progress" aria-hidden="true" />
      <nav className="d-flex justify-content-between align-items-center" aria-label="Điều hướng chính">
          <a className="logo" href="#top">HVL.</a>
          <a href="#intro">KHÁM PHÁ ALBUM ↘</a>
      </nav>
      <main>
        <div className="hvl-panel" id="bia">
          <section className="hero" id="top" aria-labelledby="hero-title">

            <div className="hero-image" data-parallax="0.10" aria-hidden="true">
              <img src={asset('images/hero.jpg')} alt="" fetchPriority="high" />
            </div>

            <div className="hero-content">
              <div className="hero-small">MCK — NHỮNG BẢN NGÃ</div>
              <h1 id="hero-title">HVL</h1>
              <div className="hero-sub">KÝ ỨC · BẢN SẮC · CẢM XÚC</div>
            </div>

            <a className="scroll" href="#intro">CUỘN ĐỂ KHÁM PHÁ ↓</a>

          </section>
        </div>

        <div className="hvl-panel" id="hanh-trinh">
          <section className="intro intro-manifesto" id="intro" aria-label="Lời dẫn">

            <div className="intro-text">
              <p data-line-reveal>
                HVL không chỉ là một album. Đó là nơi ký ức, bản sắc và cảm xúc giao nhau, hé lộ những khía cạnh khác nhau của người nghệ sĩ sau cái tên MCK.
              </p>

              <p data-line-reveal>
                Một hành trình âm nhạc nơi những cảm xúc,
                ký ức và bản sắc cá nhân được thể hiện qua
                nhiều lớp âm thanh và hình ảnh.
              </p>
            </div>

          </section>

          <MckMarquee />

          <section className="evolution-section" id="evolution" aria-labelledby="evolution-title">

            <div className="evolution-heading">
              <span>NGƯỜI NGHỆ SĨ / HÀNH TRÌNH</span>
              <h2 id="evolution-title">HÀNH TRÌNH<br />CỦA MCK</h2>
              <p>Bốn chặng đường, một bản sắc không ngừng đổi thay.</p>
            </div>

            <div className="timeline d-flex flex-column">

              <TimelineModel />

              <div className="timeline-item">
                <div className="timeline-card left">
                  <span className="stage-number">KHỞI ĐẦU</span>
                  <h3 data-line-reveal>NHỮNG NĂM ĐẦU</h3>
                  <p>
                    Những bước đi đầu tiên trong thế giới Rap.
                    MCK bắt đầu định hình cá tính âm nhạc
                    qua những thử nghiệm và màu sắc của giới rap độc lập.
                  </p>
                  <span className="stage-tag">NỀN TẢNG</span>
                </div>
              </div>

              <div className="timeline-item">
                <div className="timeline-card right">
                  <span className="stage-number">BƯỚC ĐỘT PHÁ</span>
                  <h3 data-line-reveal>99%</h3>
                  <p>
                    Một dấu mốc quan trọng trong hành trình
                    âm nhạc. MCK thể hiện rõ hơn cá tính,
                    phong cách rap và thế giới âm thanh riêng.
                  </p>
                  <span className="stage-tag">BẢN SẮC</span>
                </div>
              </div>

              <div className="timeline-item">
                <div className="timeline-card left">
                  <span className="stage-number">TÁI ĐỊNH HÌNH</span>
                  <h3 data-line-reveal>CHUYỂN GIAO</h3>
                  <p>
                    Giai đoạn chuyển mình trong tư duy sáng tạo.
                    Âm nhạc không còn chỉ là kỹ thuật,
                    mà trở thành nơi thể hiện cảm xúc và bản ngã.
                  </p>
                  <span className="stage-tag">CHUYỂN MÌNH</span>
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
                  <span className="stage-tag">BẢN NGÃ MỚI</span>
                </div>
              </div>

            </div>

          </section>
        </div>

        <div className="hvl-panel" id="noi-dau">
          <section className="pain-project" id="chapter-01">

            <PainCover />

            <section className="pain-editorial">

              <div className="pain-editorial-title">
                  <h2 data-line-reveal>NHỮNG VẾT XƯỚC CỦA TÌNH YÊU</h2>
              </div>

              <div className="pain-editorial-body">

                <div className="pain-editorial-text">

                  <p>
                    Với MCK, tình yêu không chỉ là những khoảnh khắc
                    đẹp đẽ mà còn là những trải nghiệm của mất mát,
                    tiếc nuối và tổn thương. Trong cuộc trò chuyện với
                    Vietcetera về album 99%, anh từng chia sẻ mong muốn
                    âm nhạc có thể truyền tải trọn vẹn cảm giác đau đớn
                    khi yêu.
                  </p>

                  <p>
                    Đến HVL, những cảm xúc ấy được nhìn lại qua một góc
                    nhìn trưởng thành hơn. Những mối quan hệ dang dở,
                    những điều chưa kịp nói và cả những sai lầm trong
                    quá khứ trở thành chất liệu cho âm nhạc.
                  </p>

                  <p>
                    PAIN không đơn thuần kể về một cuộc tình tan vỡ,
                    mà còn là hành trình đối diện với những vết xước
                    bên trong mỗi người — nơi yêu thương, mất mát và
                    ký ức cùng tồn tại.
                  </p>

                </div>

              </div>

              <div className="pain-quote">

                <span className="pain-quote-label">LỜI TỰ SỰ / MCK</span>

                <div className="pain-quote-mark" aria-hidden="true">“</div>

                <blockquote data-line-reveal>
                  Em không che giấu gì cả, cảm xúc của em
                  như thế nào thì em sẽ viết ra như thế.
                </blockquote>

                <div className="pain-quote-author">
                  <span>MCK</span>
                  <span>PHỎNG VẤN VIETCETERA</span>
                </div>

              </div>

              <div className="pain-track-section">

                <div className="pain-track-heading">
                  <div>
                    <span>NỖI ĐAU / TƯ LIỆU ÂM NHẠC</span>
                    <h3>CA KHÚC LIÊN QUAN</h3>
                  </div>
                  <span className="pain-track-hint">CHỌN BÀI ĐỂ NGHE ↗</span>
                </div>

                <div className="pain-track-grid row row-cols-1 row-cols-sm-2 g-0">
                  {tracks.map(([file, caption, poster], index) => (
                    <div className="col" key={file}>
                      <div className="pain-track-card">
                        <TrackVideo src={asset(file)} poster={asset(poster)} label={caption} />
                        <div className="pain-track-info">
                          <span>BÀI 0{index + 1}</span>
                          <span>{caption}</span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>

              </div>

            </section>

            <div className="pain-project-footer">
              <span>HVL — MCK</span>
              <span>CHƯƠNG 01 / NỖI ĐAU</span>
              <span>HẾT CHƯƠNG 01</span>
            </div>

          </section>
        </div>

        <div className="hvl-panel" id="hon-loan">
          <ChaosCover />

          <section className="chaos-editorial" id="chaosEditorial" aria-labelledby="chaos-editorial-title">

            <div className="chaos-editorial-inner">

              <div className="chaos-editorial-heading">

                <h2 className="chaos-editorial-lead" id="chaos-editorial-title" data-line-reveal>
                  Khi những bản ngã va chạm.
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
                    Trong HVL, CHAOS mở ra một thế giới nơi những bản ngã ấy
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

                <span className="pain-quote-label">TRÍCH DẪN / 02</span>

                <div className="pain-quote-mark" aria-hidden="true">“</div>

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
                MỘT CON NGƯỜI, NHIỀU BẢN NGÃ.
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
                  <div className="pain-quote-mark" aria-hidden="true">“</div>
                  <blockquote data-line-reveal>Âm nhạc của MCK vốn có rất nhiều trạng thái cảm xúc – vui, buồn, hỗn loạn.</blockquote>
                </div>
              </div>
            </div>
            <section className="identity-tracks" aria-labelledby="identity-tracks-title">
              <h2 className="identity-player-label" id="identity-tracks-title">TUYỂN TẬP CA KHÚC</h2>
              <IdentityWidgets mount={mountIdentityTracks} className="identity-track-player" label="Bốn bài nhạc của chương CHAOS" />
            </section>
          </section>

          <ConflictChapter />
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
