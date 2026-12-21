# QA tối ưu Marketing, UI/UX, CRO — 21/12/2026

Phạm vi: triển khai theo báo cáo audit ngày 21/12/2026 và các điều chỉnh Owner duyệt, trực tiếp trên PR #1 (branch `claude/landing-android-first`). Không merge, không deploy production, không chạy quảng cáo.

## Thay đổi chính
- Hero: nhãn "DINH DƯỠNG · SỨC KHỎE · GIẢM MỠ", tiêu đề "Hiểu cơ thể. Quản lý dinh dưỡng. Giảm mỡ có cơ sở khoa học.", mô tả thêm "món Việt" và "mã vạch" (hướng quảng cáo 1), CTA "TẢI MIỄN PHÍ TRÊN GOOGLE PLAY". App Store thu nhỏ, vẫn là `span.btn-soon` aria-disabled.
- Ảnh màn hình thật của CNFI Health (Hôm nay, Kết quả quét, Tiến độ, Quyết định tuần) ở `assets/app/`, có chú thích "dữ liệu từ hồ sơ mẫu".
- 6 nhóm lợi ích với icon SVG thay khối 4 vấn đề và 12 thẻ tính năng trùng nội dung.
- Phần mới "Đánh giá mỗi tuần" với tên tiếng Việt của 5 hướng, đúng câu chữ trong hướng dẫn sử dụng của app (guide.html mục 08 tại e65a5bb). Không có câu nào nói app tự điều chỉnh kế hoạch.
- Banner cookie: chỉ đổi CSS (gọn trên mobile, góc phải trên màn ≥980px). Nội dung và logic consent không đổi.
- Bảng giá: nút gói miễn phí nổi bật, bỏ dòng trùng ở gói năm, "calo" thay "calories".
- FAQ thêm "CNFI Health dành cho ai?". favicon, apple-touch-icon, og:image 1200×630, og:url, theme-color.
- Three.js tải sau sự kiện `load` (requestIdleCallback); hiệu ứng giữ nguyên, khối wireframe nhạt hơn trên mobile.

## Nguồn ảnh màn hình
`app-giam-beo/docs/user-guide/screens/*.jpg` tại commit e65a5bb (Android 1.2.0 (12)). Ảnh do script hướng dẫn chụp ngày 02/10/2026 với hồ sơ mẫu hư cấu, không có dữ liệu cá nhân. Đã cắt phần đầu chứa ngày. Các chuỗi trên ảnh đã đối chiếu với mã production tại e65a5bb (logic/app-controller.js, outcome-engine.js, cnfi-hybrid-presenter.js, mam-cnfi.js, index.html). Giới hạn: ảnh không chụp lại trực tiếp từ bản cài 1.2.0.

## Kết quả kiểm tra
| Hạng mục | Kết quả |
|---|---|
| QA tracking và consent (`../2026-12-20-android-first/qa-tracking.mjs`, jsdom 31.3.0) | 65/65 |
| Khối consent + Pixel (script đầu) so với 3977ffe | giống hệt |
| Pixel ID, số CTA `data-play-cta`, số tham chiếu UTM | không đổi (1 / 10 / 30) |
| 9 vị trí `data-cta` đúng thứ tự | nav, hero, feature-demo, pricing-free, pricing-month, pricing-year, final-cta, footer, sticky |
| Banner cookie che nút Google Play ở Hero | không, ở cả 9 kích thước |
| Tràn ngang / chồng chữ ở Hero | không, ở cả 9 kích thước |
| Three.js | tải sau `load`, canvas khởi tạo ở cả 9 kích thước |
| Bấm "Từ chối" trên trình duyệt thật | banner ẩn, lưu lựa chọn, không tải fbevents |

Đáy nút Google Play / đỉnh banner cookie (px, Chrome, banner đang mở):

| Kích thước | Đáy nút | Đỉnh banner | Ghi chú |
|---|---|---|---|
| 320×568 | 341 | 380 | |
| 360×780 | 445 | 594 | trước sửa: nút 486–543, banner từ 517 (bị che) |
| 390×844 | 452 | 658 | |
| 412×915 | 458 | 729 | |
| 430×932 | 462 | 746 | |
| 768×1024 | 437 | 858 | |
| 1024×768 | 621 | 520 | banner ở góc phải (x 580–1000), nút ở cột trái (x 41–394): không giao nhau |
| 1440×900 | 646 | 652 | banner góc phải |
| 1920×1080 | 699 | 832 | banner góc phải |

## Hiệu năng (đo phòng thí nghiệm, không throttling)
Không có Chrome headless/Lighthouse trong môi trường, PageSpeed API hết hạn mức. Đo trong Chrome thật bằng iframe 390×844, có cache: FCP 96 ms, DOMContentLoaded 98 ms, load 151 ms, three.min.js bắt đầu tải ở 162 ms (sau load). HTML 113 KB (gzip 27 KB). Ảnh app: 17–41 KB mỗi ảnh (WebP). Chưa đo được với CPU throttling và mạng di động.

## Ảnh trước/sau
`screenshots/before-*` là ảnh audit tại 3977ffe, `screenshots/*-after-*` là ảnh sau. Mobile 360/390/412 chụp bằng iframe trong Chrome (chiều cao 740 px); desktop 1440×900 bằng trình duyệt đám mây.

## Giới hạn còn lại
- og:image dùng URL tuyệt đối của domain production, chỉ hoạt động sau khi merge.
- Không có số liệu chuyển đổi thật; đánh giá thẩm mỹ và CRO là nhận định, không phải kết quả đo.
