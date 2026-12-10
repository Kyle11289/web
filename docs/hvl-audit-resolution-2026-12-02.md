# HVL — Kết quả sửa sau review

Phạm vi: tiếp tục các lỗi trong `.impeccable/audit/2026-11-28T18-57-30Z__hvl-html.md`, giữ thiết kế E-magazine đọc liên tục, ưu tiên máy tính. Báo cáo cũ là bằng chứng lịch sử, không bị ghi đè.

| Mục audit | Thay đổi và bằng chứng |
| --- | --- |
| 1. Hai bản HTML/React, thiếu entry production | `index.html` và `hvl.html` cùng mount `src/main.jsx`; Vite xuất cả hai entry. Bản HTML cũ lưu ở `docs/backups`. |
| 2. Tương tác 360° | Dùng chung component có focus, phím mũi tên và hướng dẫn; vùng cảm ứng cho phép cuộn dọc. Sửa thêm phép chiếu đúng nguồn EAC sáu mặt, chờ kích thước video hợp lệ và giữ đúng chiều hình. |
| 3. Link chương khi mở trực tiếp | Căn fragment sau mount/font/gallery thay đổi; dừng tự căn khi người đọc thao tác. Tắt phục hồi vị trí cũ của trình duyệt để reload không ghi đè link chương. Chromium: `#chapter-03` ở top khoảng 92px trên desktop và mobile. |
| 4. CD phát ngoài màn hình | Tự tạm dừng khi rời vùng CD; không tự phát tiếp và không thêm lại player nổi. Đã chọn XA XÔI, kiểm tra nguồn đúng và trạng thái pause khi chuyển phần. |
| 5. Dung lượng media | Video web 303,1 MB so với 627,0 MB của mười nguồn; gói dist khoảng 315,6 MB so với khoảng 673 MB trước audit. Bỏ asset không dùng khỏi glob build; không xóa nguồn. Giữ thời lượng, âm thanh và fast-start. |
| 6. Tiến độ tải giả | Bỏ phần trăm theo timer, dùng nhãn trạng thái và `canplay`; có nút phát phục hồi. Intro nghệ thuật được giữ ngắn hơn. |
| 7. Crop hiệu ứng nước | Shader dùng cùng object-position với ảnh CSS; kiểm tra crop desktop/mobile bằng test riêng. |
| 8. Thiếu định hướng | Mục lục sáu phần trên nav, đánh dấu phần đang đọc, đóng bằng Escape và trả focus; rút gallery sticky từ 420svh xuống 340svh. |
| 9. Khoảng trống cộng dồn | Khoảng heading–body ở phần editorial giảm từ khoảng 130px xuống 64px trên desktop; rút khoảng quote–CD. |
| 10. Nội dung lặp, câu chữ | Đặt chi tiết bản 23 bài tới bản phát hành 30 ca khúc ở phần hậu trường; phần Xung đột tập trung vào áp lực sáng tạo. Việt hóa các đầu mục còn tiếng Anh, giữ tên tác phẩm. |
| 11. Tên video Chương 1 | Hiện tên LIEM, Một Cái Ôm, Nếu Như Ta Chẳng Còn, Nguyễn Văn Mười và dùng tên thật cho điều khiển. |
| 12. Bìa WTF nhỏ | Trích ảnh nét hơn tại 00:12 từ chính video người dùng, lưu `images/wtf-bby-cover.jpg`; trình duyệt xác nhận nguồn 1920px. Giữ file 280px cũ ngoài bundle. |

## Kiểm tra

- Production build thành công; test entry HTML, crop ảnh, ánh xạ EAC, kho 30 bài/tìm kiếm và MP4 web đều qua. FFmpeg đối chiếu thời lượng mười cặp nguồn/web trong sai số 0,2 giây.
- Chromium: desktop 1440×900, mobile 390×844 và ảnh toàn cảnh cuối ở viewport người dùng 1100×900. Kiểm tra menu, Escape, link chương/reload, CD, phát/dừng, tìm không dấu, kết quả rỗng và khôi phục danh sách. Không ghi nhận lỗi console trong lượt kiểm tra.
- Ảnh bằng chứng hiện tại: `.impeccable/review/audit-fixes/`. Các ảnh full-audit cũ thuộc báo cáo trước khi sửa.
- Giữ các lựa chọn đã được người dùng yêu cầu: marquee MCK và ánh sáng đỏ quanh kiếm. Sau hook cuối, thêm ngoại lệ theo từng rule chỉ cho bản lưu lịch sử `docs/backups/hvl-before-unify-2026-12-02.html`: hero-eyebrow-chip, undersized-ui-text, tiny-text, wide-tracking, cramped-padding. File này không được runtime hoặc build tham chiếu; giữ nguyên để khôi phục. Không áp dụng các ngoại lệ mới lên giao diện React đang chạy.

## Giới hạn

Chưa kiểm tra Safari, cảm ứng trên điện thoại thật, mạng chậm giả lập hoặc WCAG đầy đủ. Vite còn cảnh báo chunk Three.js lớn hơn 500 kB; module này được tải động. Gói video vẫn phù hợp thử nghiệm local hơn một chiến lược streaming sản xuất; không coi việc giảm dung lượng là kết quả Lighthouse.

Kết luận kiểm tra độc lập: **SHIP trong phạm vi sửa các lỗi đã audit**. Reviewer mới đã đọc tám ảnh hiện tại và mã liên quan, không yêu cầu sửa thêm; đây không phải chứng nhận tương thích mọi trình duyệt hoặc hiệu năng xuất bản.
