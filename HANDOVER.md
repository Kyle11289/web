# Bàn giao website HVL — 04/12/2026

## Đọc trước khi làm

- Đây là dự án E-magazine âm nhạc HVL / MCK đã có nội dung, asset và nhiều hiệu ứng được người dùng duyệt. Tiếp tục từ source hiện tại, không dựng lại từ đầu.
- Thư mục dự án: `F:\binhminh\hvl`.
- Trang xem qua server: `http://127.0.0.1:4195/hvl.html`.
- Mục CD vừa sửa: `http://127.0.0.1:4195/hvl.html#track-archive`.
- Ưu tiên trải nghiệm máy tính; vẫn giữ bố cục điện thoại dùng được.
- Yêu cầu gần nhất đã thực hiện. Chưa có nhiệm vụ thiết kế mới nào được giao sau đó. Nhận nhiệm vụ tiếp theo từ người dùng, không tự mở rộng phạm vi.

## Chạy và build

Stack: React 19, Vite 8, Bootstrap 5.3, Three.js 0.169, model-viewer 4.

Trong PowerShell:

```powershell
Set-Location -LiteralPath 'F:\binhminh\hvl'
npm run dev -- --host 127.0.0.1 --port 4195 --strictPort
```

Nếu server 4195 đang chạy thì dùng luôn, không mở thêm server hoặc dừng server của AI khác. Khi cần khởi chạy nền trên Windows, dùng tiến trình ẩn cửa sổ.

```powershell
npm run build
```

`hvl.html` và `index.html` chỉ là entry vào React qua `src/main.jsx`. Không sửa nội dung bài bằng cách chép HTML vào hai file entry. Mở trực tiếp bằng `file://` không phải cách chạy ứng dụng này; cần server. Bản build ở `dist` cũng cần được phục vụ qua HTTP, ví dụ `npm run preview -- --host 127.0.0.1`.

## Các yêu cầu phải giữ

- Website là một E-magazine cuộn liên tục, không phải màn hình menu chọn các ô nội dung.
- Không khôi phục kiểu menu ô ảnh / màn hình lồi, transition thu nhỏ trang hoặc giao diện chọn nội dung đã bị hủy.
- Giữ màu tối, u ám ở phần đầu; chuyển dần sang trắng ấm từ chương Tự do về sau.
- Đề mục lớn dùng Anton, viết hoa; văn bản dùng Cormorant Garamond. Chữ đầu các đoạn biên tập dùng Pinyon Script màu đỏ theo style hiện tại.
- Quote giữ thiết kế hiện tại; không tự đổi lại toàn bộ thành font hoặc màu theo các thử nghiệm cũ.
- Giữ model kiếm vàng gốc `models/k1.glb`. Người dùng đã hủy các lần dựng kiếm đen theo ảnh ref.
- Không phục hồi hiệu ứng kính vỡ: phần Xung đột hiện dùng ảnh và hiệu ứng nước theo hướng bìa.
- Không thêm đường ngăn xám, chú thích ảnh hoặc các hiệu ứng mới ngoài yêu cầu.
- Không khôi phục backup chỉ vì một bản cũ nhìn khác. Backup là tư liệu, source đang chạy mới là hiện trạng.

## Mạch nội dung hiện tại

1. Bìa HVL và hiệu ứng nước.
2. Lời dẫn, marquee MCK, hành trình nghệ sĩ với kiếm 3D vàng.
3. Chương 1 / Nỗi đau: mở chương theo cuộn, nội dung, quote, các video liên quan.
4. Chương 2 / Hỗn loạn: video 360, nội dung, quote Phương Vũ, các bản ngã, tuyển tập bốn CD/video, Xung đột và quote MCK.
5. Chương 3 / Tự do: chuyển mood sáng; nội dung, quá trình làm album, thế giới hình ảnh, cộng sự.
6. 30 ca khúc / gallery CD 3D; kết bài, credit và footer.

## Gallery 30 CD — trạng thái mới nhất

Được chuyển từ code người dùng cung cấp:
`C:\Users\APC 151\Downloads\cd-wave-gallery-standalone.html`.

Ảnh tham chiếu hộp CD: `images/cd-case-reference.png`.

- Hộp nhựa trong suốt 3D, đĩa in artwork HVL và một số artwork bài hát có sẵn.
- Không dùng hai ảnh logo N0L4B3L làm hình trên CD.
- Đã xóa hoàn toàn danh sách chữ 30 bài bên dưới, ô tìm kiếm, dropdown chọn bài, nút điều khiển và chú thích nhỏ.
- Đặt con trỏ vào canvas và lăn con lăn chuột để di chuyển các CD; trang giữ nguyên vị trí khi ở chế độ duyệt gallery.
- Đưa con trỏ ra ngoài canvas để cuộn trang bình thường. Ctrl+wheel vẫn dành cho zoom trình duyệt.
- Có thể kéo và dùng phím trái/phải để duyệt.
- Bấm CD hoặc Enter: phóng hộp ra, tự mở nắp, xoay đĩa và phát âm thanh nếu có đúng file.
- Bấm khoảng trống trong canvas hoặc Escape: trở về gallery, dừng nhạc.
- Bấm lại hộp đang chọn hoặc phím Space: tạm dừng / phát tiếp.
- Video dùng làm nguồn âm thanh bị ẩn, không có timeline video.
- Nền chuyển từ trắng sang đen rồi về trắng theo vị trí cuộn; canvas WebGL trong suốt để không giữ một khung đen cứng.
- Camera được tính để hộp mở nắp vẫn vừa màn hình dọc.
- Scene tải gần viewport, ngừng render ngoài viewport và giải phóng tài nguyên khi unmount. Rời canvas viewport sẽ đóng phần nghe.

### Giới hạn âm thanh cần biết

Chỉ có **9/30 bài có file media đúng tên hiện tại**: IDK, WTF BBY I'M LIT, Một Cái Ôm, LIEM, Nếu Như Ta Chẳng Còn, Xa Xôi, Oanh M = Thuoc, Nhìn Kẻ Thù Của Tao, Nguyễn Văn Mười.

Mapping ở `src/cd-wave-media.js`. Các bài còn lại vẫn có hộp CD và animation, nhưng chưa có âm thanh. Không lấy nhạc bài khác thay vào và không tuyên bố 30 bài đều phát được. Cần người dùng bổ sung file đúng bài nếu muốn phát đủ.

## Bản đồ source

| File / nhóm file | Vai trò |
| --- | --- |
| `src/main.jsx` | Entry và thứ tự import stylesheet |
| `src/App.jsx` | Các phần đầu, chương 1, chương 2 và ghép toàn trang |
| `src/FinalChapters.jsx` | Tự do đến cuối, nơi gắn gallery 30 CD |
| `src/CdWaveGallery.jsx` | React wrapper CD, player ẩn, fade nền |
| `src/cd-wave-scene.js` | Three.js: hộp, shader, đường cong, raycast, kéo/con lăn, nắp, xoay |
| `src/cd-wave-gallery.css` | Bố cục gallery, nền fade và responsive |
| `src/cd-wave-layout.js` | Tính camera vừa hộp mở |
| `src/cd-wave-media.js` | Media đúng bài và hàm fade nền |
| `src/chapter-data.js` | Metadata 30 bài và các nguồn tham khảo |
| `src/assets.js`, `src/web-media.json` | Asset URL và mapping video sang bản tối ưu |
| `src/identity-widgets.js`, `src/identity.css` | Gallery bản ngã và tuyển tập bốn bài của chương 2; khác gallery 30 CD |
| `src/ChapterScroll.jsx`, `src/chapter-scroll.*`, `src/Motion.jsx` | Mở chương theo cuộn |
| `src/hero-water.js`, `src/image-cover.js` | Hiệu ứng nước / cover |
| `src/timeline-model.js` | Kiếm 3D trong hành trình |
| `src/typography.css` | Font tự lưu trong dự án |
| `src/designly-editorial.css` | Các refinement toàn trang, drop cap và nhiều override bố cục |
| `src/freedom-mood.css` | Chuyển mood tối/sáng |
| `src/Media.jsx` | Video và điều khiển của các phần khác |

Lưu ý thứ tự CSS: `typography.css`, `freedom-mood.css`, `designly-editorial.css` được import sau các style của App. Kiểm tra specificity và computed style trước khi thêm override.

## Asset và tư liệu

- Giữ nguyên `images`, `videos/web`, `models`, `fonts` khi chuyển dự án sang máy khác.
- `images/album cover.png` là bìa HVL chung.
- Artwork riêng: `wtf-bby-cover.jpg`, `XA XÔI.jfif`, `NHÌN KẺ THÙ CỦA TAO.jfif`, `OANH M = Thuoc.jfif`.
- Hai logo không dùng trong gallery CD: `n0l4b3l-main-logo.png`, `www.n0l4b3l.com.jpg`. Không cần xóa asset vì có thể dùng ở chỗ khác.
- Hồ sơ nội dung người dùng: `F:\figma\HVL_EMagazine_Content_Dossier.docx` (ngoài thư mục dự án).
- Tư liệu đã có trong `docs/source`, báo cáo tích hợp CD ở `docs/cd-wave-integration.md`, review Designly ở `docs/designly-review-2026-12-04.md`.
- Những video/screenshot tham chiếu trong Temp và Downloads không tự đi theo dự án. Nếu AI mới cần đối chiếu mà không truy cập được, người dùng cần gửi lại đúng file.

## Hai AI cùng làm — phân quyền gợi ý

**AI 1 / CD:** chỉ sửa `CdWaveGallery.jsx`, `cd-wave-scene.js`, `cd-wave-gallery.css`, `cd-wave-layout.js`, `cd-wave-media.js` và test CD.

**AI 2 / E-magazine và tích hợp:** làm các phần nội dung/bố cục ngoài CD theo nhiệm vụ người dùng; giữ quyền ghép ở `FinalChapters.jsx`, `App.jsx`, `main.jsx` và các file style chung.

- Đây là cách chia phạm vi, không phải yêu cầu tự sửa thêm.
- Cả hai được đọc toàn dự án; không cùng sửa một file.
- AI 1 cần sửa vị trí gắn component hoặc style chung thì gửi hướng dẫn để AI 2 áp dụng.
- Không tự restore backup, đổi dependencies hoặc ghi đè các thay đổi của AI khác.
- Chỉ một AI điều khiển tab trình duyệt dùng chung tại một thời điểm.
- Chỉ một AI chạy build cuối cùng tại một thời điểm vì cùng ghi `dist`.
- Kết thúc từng nhiệm vụ: báo file đã sửa, hành vi thay đổi, kiểm tra đã chạy và giới hạn còn lại.
- Nếu AI ở máy khác, bàn giao cả thư mục source/assets; thay đổi không tự đồng bộ giữa hai máy.

## Kiểm tra

Build mới nhất sau yêu cầu xóa danh sách chữ và bắt con lăn: đã thành công. Có cảnh báo kích thước chunk Three.js lớn; không phải lỗi build.

Đã kiểm tra trực tiếp: danh sách chữ không còn; con lăn đổi tên bài/di chuyển CD trong khi `scrollY` giữ nguyên; bấm khoảng trống đóng hộp và dừng nhạc; IDK phát đúng nguồn, không muted; nền fade về trắng khi đi qua gallery. Camera mở hộp từng được kiểm tra ở desktop và mobile.

Các test liên quan:

```powershell
node tests/cd-wave-layout.test.mjs
node tests/cd-wave-media.test.mjs
node tests/chapter-data.test.mjs
node tests/build-entry.test.mjs
```

Sau khi đổi source, build lại rồi chạy `build-entry.test.mjs` để đối chiếu hai entry đã build. Các test khác xem trong thư mục `tests`; chạy theo phần thực sự thay đổi, không cần lặp toàn bộ khi không liên quan.

## Gửi sang máy / AI khác

Gửi cả thư mục `hvl`, gồm source, HTML entry, package manifest + lockfile, cấu hình Vite, test, docs, images, fonts, models, videos/web. Có thể bỏ `node_modules` và `dist` để giảm dung lượng; bên nhận cài dependencies theo lockfile rồi build lại. Chỉ gửi `hvl.html` sẽ không đủ chạy website.
