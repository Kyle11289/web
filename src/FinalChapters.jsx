import { asset } from './assets.js';
import ChapterScroll from './ChapterScroll.jsx';
import CdWaveGallery from './CdWaveGallery.jsx';
import { sources, spotifySearch } from './chapter-data.js';
import QuoteThornFrame from './QuoteThornFrame.jsx';
import FreedomTrackShowcase from './FreedomTrackShowcase.jsx';
import MakingStompScene from './MakingStompScene.jsx';
import './final-chapters.css';

function Arrow({ diagonal = true }) {
  return <svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d={diagonal ? 'M5 19 19 5M5 5h14v14' : 'M4 12h15m-6-6 6 6-6 6'} stroke="currentColor" strokeWidth="1.5" /></svg>;
}

function ExternalLink({ href, children, className = '' }) {
  return <a className={`ending-link ${className}`} href={href} target="_blank" rel="noopener noreferrer">{children}<Arrow /></a>;
}

function FreedomChapter() {
  return (
    <section className="freedom-chapter" id="chapter-03" aria-labelledby="freedom-title">
      <ChapterScroll title="TỰ DO" chapter="Chương 3">
      <div className="freedom-cover freedom-dual-cover">
        <div className="freedom-nature-layer">
          <img src={asset('images/thien nhien.jpg')} alt="Khung cảnh núi đồi và thảo nguyên xanh trong thế giới Tự do" loading="eager" />
        </div>
        <div className="freedom-house-layer">
          <img src={asset('images/thit lon 1.png')} alt="Ngôi nhà trắng Thịt Lợn giữa thảo nguyên" loading="eager" />
        </div>
        <div className="freedom-cover-title">
          <h2 id="freedom-title">TỰ DO</h2>
        </div>
        <a className="freedom-cover-next" href="#freedom-essay">Đi tiếp <Arrow diagonal={false} /></a>
      </div>
      </ChapterScroll>
      <div className="ending-paper ending-section freedom-essay" id="freedom-essay">
        <h2 data-line-reveal>KHI TA ĐƯỢC SỐNG THẬT VỚI MÌNH</h2>
        <div className="ending-copy">
          <p>Sau những vết xước và va chạm, tự do không nhất thiết là thoát khỏi mọi ràng buộc. Đôi khi, đó là khả năng nhìn nhận điều đã xảy ra, chấp nhận trách nhiệm và lựa chọn cách mình sẽ bước tiếp.</p>
          <p>Trong bài phỏng vấn Kenh14, hành trình của Long được đặt trong câu hỏi về định mệnh và nội lực: ta không thể kiểm soát mọi biến số, nhưng vẫn có thể lựa chọn cách đi qua chúng. Ở một lát cắt khác, MCK kể về niềm vui khi đứng trên sân khấu và tận hưởng những ký ức mà hành trình làm HVL mang lại.</p>
          <p>Tự do khép lại ba chương bằng cảm giác tháo bỏ những xiềng xích cũ để tận hưởng vẻ đẹp của cuộc sống. Với cách đọc của E-magazine, đây là sự bình thản hơn khi đối diện với con người mình, ngay cả khi những câu hỏi vẫn còn ở đó.</p>
        </div>
        <figure className="freedom-pullquote">
          <QuoteThornFrame variant="light" />
          <blockquote data-line-reveal>Giữa những điều không thể lựa chọn, vẫn còn cách ta lựa chọn để bước tiếp.</blockquote>
        </figure>
        <div className="freedom-listening">
          <div className="ending-section-line"><h3>NGHE CÙNG CHƯƠNG</h3></div>
          <FreedomTrackShowcase />
        </div>
      </div>
    </section>
  );
}

function MakingChapter() {
  return (
    <section className="ending-section making-chapter" id="making-hvl" aria-labelledby="making-title">
      <h2 id="making-title" data-line-reveal>MỘT ALBUM ĐƯỢC XÂY LẠI</h2>
      <div className="making-layout">
        <div className="making-left-col">
          <MakingStompScene />
        </div>
        <div className="ending-copy">
          <p>HVL không đi đến hình hài cuối cùng chỉ bằng một đường thẳng. Trong cuộc phỏng vấn Kenh14, MCK kể rằng từng có một phiên bản 23 bài. Trong quá trình làm, nhóm tiếp tục trau dồi, thử nghiệm và có thêm ý tưởng, khiến số lượng bài vượt quá 30 trước khi được biên tập lại.</p>
          <p>MCK cho biết nhóm bắt đầu từ một khung dự án cũ, sau đó đập đi làm lại từ đầu từ tháng 6/2024. Maiki mô tả quá trình nghe lại demo, xác định điểm khởi đầu, đường phát triển và những chỗ mạch album bị “gãy”. Nhiều vòng chỉnh sửa được thực hiện để 30 ca khúc tạo thành một tổng thể có dòng chảy và cảm xúc.</p>
          <p>Ba năm làm album cũng là ba năm học cách làm việc cùng nhau: nghe một bản nhạc thêm lần nữa, giữ lại điều cần thiết và chấp nhận thay đổi những gì chưa đúng với thế giới đang xây dựng.</p>
          <aside className="making-afterword">
            <h3>Sau khi phát hành</h3>
            <p>Bài Kenh14 còn nhắc đến 19 ca khúc được gỡ xuống để chỉnh sửa. Chi tiết này thuộc giai đoạn hậu phát hành, tách biệt với việc chọn lọc danh sách 30 ca khúc trước khi album ra mắt.</p>
          </aside>
          <ExternalLink href={sources.interview}>Đọc cuộc trò chuyện với N0L4B3L</ExternalLink>
        </div>
      </div>
    </section>
  );
}

const collaborationStories = [
  ['Night In Prague', 'Piano / Trà Giang', 'Trà Giang kể rằng cô cần nghe và hiểu cách MCK xử lý những nhịp phức tạp trước khi có thể đánh theo. Phần piano bắt đầu từ việc lắng nghe, rồi mới tìm thấy vị trí của mình trong bản nhạc.'],
  ['Một Cái Ôm', 'Bản phối / maiki × Trà Giang', 'Maiki gửi phần intro để Trà Giang nối thêm. Từ một đoạn nhạc được trao đi, bản phối tiếp tục mở rộng bằng cách một cộng sự đáp lại ý tưởng của người trước.'],
  ['Nếu Như Ta Chẳng Còn', 'Dàn dây / Cam Philharmonic', 'Sau khi nhóm dựng câu cú, Trà Giang mời các nghệ sĩ trong Cam Philharmonic tham gia phần solo strings. Nhạc cụ sống góp thêm một giọng nói cho cuộc đối thoại giữa MCK và A$AP Ướt Mi.'],
  ['Slippery', 'Cuộc gặp / MCK × Tùng Dương', 'Theo Maiki, Tùng Dương bị thuyết phục bởi riff đầu tiên. MCK nghe lại album của Tùng Dương rồi quyết định viết theo cách của mình: một cuộc gặp giữa những cá tính âm nhạc khác nhau.'],
  ['Âm hưởng Việt Nam', 'Ký ức / fujibynight × Trà Giang', 'Trong những buổi làm việc, Fuji và Trà Giang mở nhạc mang hơi hướng Việt Nam. MCK nhắc đến Trên đỉnh Phù Vân của Phó Đức Phương như một ký ức từ nhỏ, một lớp ảnh hưởng trở lại trong quá trình sáng tạo.'],
];

function CollaborationsChapter() {
  return (
    <section className="ending-section ending-paper collaborations-chapter" id="collaborations" aria-labelledby="collaborations-title">
      <h2 id="collaborations-title" data-line-reveal>MỘT ALBUM, NHIỀU NGƯỜI CÙNG LÊN TIẾNG</h2>
      <div className="ending-copy">
        <p>Âm thanh của HVL được tạo nên từ những cuộc trao đổi giữa các cá tính khác nhau. Maiki và Fuji phát triển nền sản xuất; Trà Giang đưa piano, phần trình diễn và nhạc cụ sống vào một số ca khúc. Các khách mời như A$AP Ướt Mi, Tage, Obito, THANHDRAW, RPT Orijinn và Tùng Dương tiếp tục mở rộng màu sắc của album.</p>
        <p>Những cuộc gặp gỡ ấy tạo ra cách một đoạn nhạc được nối dài, một bản phối được thay đổi, hoặc một lựa chọn tưởng nhỏ trở thành điểm nhấn của cả ca khúc.</p>
      </div>
      <div className="collaboration-layout">
        <figure className="collaboration-photo"><img src={asset('images/hvl-collective.jpg')} width="1000" height="1000" alt="Ảnh tư liệu những gương mặt đồng hành với dự án HVL" loading="lazy" /></figure>
        <div className="collaboration-stories">
          {collaborationStories.map(([title, role, story], index) => (
            <details key={title} open={index === 0}>
              <summary><div><h3>{title}</h3><span>{role}</span></div><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14M12 5v14" fill="none" stroke="currentColor" strokeWidth="1.5" /></svg></summary>
              <p>{story}</p>
            </details>
          ))}
          <ExternalLink href={sources.interview}>Những câu chuyện từ cuộc phỏng vấn</ExternalLink>
        </div>
      </div>
    </section>
  );
}

function TrackArchive() {
  return (
    <section className="ending-section track-archive" id="track-archive" aria-labelledby="track-archive-title">
      <div className="archive-heading"><h2 id="track-archive-title" data-line-reveal>30 CA KHÚC <br />MỘT THẾ GIỚI</h2></div>
      <p className="ending-copy archive-intro">Từ <em>Elegie</em> đến <em>Thịt Lợn</em>, những mảnh ký ức được đặt cạnh nhau thành HVL. Tìm một bài quen, hoặc bắt đầu nghe từ một cái tên chưa biết.</p>
      <CdWaveGallery />
    </section>
  );
}

function ClosingChapter() {
  return (
    <section className="ending-section ending-paper closing-chapter" id="closing" aria-labelledby="closing-title">
      <div className="closing-wordmark-wrap" aria-hidden="true">
        <svg className="closing-wordmark-svg" viewBox="0 0 1120 520" preserveAspectRatio="xMidYMid meet" role="presentation">
          <defs>
            <clipPath id="closing-hvl-clip">
              <path d="M 0 0 H 134 V 210 H 218 V 0 H 352 V 520 H 218 V 306 H 134 V 520 H 0 Z" />
              <path d="M 384 0 H 526 L 560 356 L 594 0 H 736 L 644 520 H 476 Z" />
              <path d="M 768 0 H 908 V 408 H 1120 V 520 H 768 Z" />
            </clipPath>
          </defs>
          <g clipPath="url(#closing-hvl-clip)">
            <image
              className="closing-wordmark-art"
              href={asset('images/tây thi.jfif')}
              x="-140"
              y="-36"
              width="1400"
              height="933"
              preserveAspectRatio="xMidYMin slice"
            />
          </g>
        </svg>
      </div>
      <h2 id="closing-title" data-line-reveal>MỘT HÀNH TRÌNH KHÔNG <br />KẾT THÚC Ở 30 CA KHÚC</h2>
      <div className="ending-copy"><p>HVL khép lại như một cuộn băng ký ức, nhưng những câu chuyện bên trong không dừng ở thời điểm phát hành. Mỗi người nghe có thể tìm thấy một lát cắt khác nhau: một mối quan hệ đã qua, một bản ngã từng bị bỏ quên, một người bạn đã đồng hành hoặc một lựa chọn khiến mình trở thành con người hiện tại.</p></div>
      <div className="closing-actions"><ExternalLink href={sources.album}>Nghe trọn album</ExternalLink><a className="ending-link" href="#top">Đọc lại từ đầu <Arrow /></a></div>
    </section>
  );
}

export default function FinalChapters() {
  const railStyle = { '--nolabel-rail-img': `url("${asset('images/nolabel-vertical.png')}")` };
  return (
    <div className="final-chapters hvl-panel">
      <div className="nolabel-rail-zone">
        <div className="nolabel-rail is-left" style={railStyle} aria-hidden="true" />
        <div className="nolabel-rail is-right" style={railStyle} aria-hidden="true" />
        <FreedomChapter />
        <MakingChapter />
        <CollaborationsChapter />
      </div>
      <TrackArchive />
      <ClosingChapter />
    </div>
  );
}
