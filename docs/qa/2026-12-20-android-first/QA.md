# QA — Landing Android First (branch `claude/landing-android-first`)

Ngày kiểm: 20/12/2026. Người kiểm: Claude. Chưa merge, chưa deploy, chưa chạy quảng cáo.

## Đối tượng kiểm

| Mục | Giá trị |
|---|---|
| Bản gốc | `a5dc3901b6449ab7dd5a2023feafe2615d02201e` (main) |
| Commit sửa landing | `2072a8b` (nội dung, CTA, logo, tracking), `3dd7848` (thẻ Review ở Hero) |
| Commit đồng ý cookie (vòng 2, 21/12) | `1d13478` (banner đồng ý, Pixel chỉ tải sau khi đồng ý, quyền riêng tư website), `7fe40a2` (giãn dòng hộp thoại), `67fb4da` (chừa chỗ footer khi banner mở), `c937ae0` (đồng bộ giữa các tab, giữ focus trong hộp thoại, theo góp ý Codex tại 481ede4) |
| `index.html` được kiểm | git blob `0e1fdd3b72f4069e56c9186bb0a9d4957ecd32be`, SHA-256 `6c747f79164be2b550e37a44bdb2cea7b9e9cde1ce6f1792dd51dd462c958a70` |
| File thay đổi so với main | `index.html` (+369 −130). Thư mục `docs/qa/2026-12-20-android-first/` chỉ chứa bằng chứng QA, không phải mã chạy của landing |

Kiểm định độc lập: so blob của `index.html` tại HEAD với blob ở trên. Nếu khác, kết quả QA này không còn áp dụng.

## 1. Bằng chứng Android 1.2.0 (12) trên production

- Play Console (ảnh Owner gửi 20/12): Production `12 (1.2.0)`, phát hành 100% từ 13/12/2026 17:40.
- Trang Google Play công khai (đọc 20/12/2026, khoảng 23:00 giờ Việt Nam): Phiên bản **1.2.0**, cập nhật **13/12/2026**, "Tính năng mới" mô tả đồng bộ 5 nhóm Health Connect (Bước chân, Vận động, Giấc ngủ, Thành phần cơ thể, Tim mạch & thể lực). Ảnh: `screenshots/09-play-listing-phien-ban-va-gia.png`.
- Repo app `app-giam-beo`: `mobile/config/app-identity.json` có lịch sử `0fdb9f9` 08/12 → 1.1.0 (9); `57e7966` 11/12 → 1.2.0 (10); `e65a5bb` 13/12 → 1.2.0 (12).
- Vì sao báo cáo trước ghi 1.1.0 (9): bản audit đầu dựa vào hồ sơ `docs/store/submission-v9-df-b/` trong repo app, ghi bản 9 lên production ngày 10/12. Repo không có hồ sơ cho lần lên production của bản 12 ngày 13/12, nên con số đó đã cũ. Đã đính chính theo Play Console và trang Play công khai.

## 2. Giá Google Play hiện hành

- Trang Google Play công khai (20/12/2026): "Mua trong ứng dụng: **99.000 ₫ – 499.000 ₫ mỗi mặt hàng**". Khớp với 99.000đ/tháng và 499.000đ/năm trên landing.
- Đơn thử của license tester ngày 27/11 (ảnh Owner gửi): CNFI Pro 99.000 VND và 499.000 VND.
- Giới hạn: trang Play chỉ cho khoảng giá, không ghi giá nào thuộc gói nào. Muốn khẳng định gói tháng = 99.000 và gói năm = 499.000 tại thời điểm này, cần ảnh Play Console → Kiếm tiền → Gói thuê bao (chỉ Owner truy cập được). Landing đã ghi "Giá hiện trên màn hình thanh toán của Google Play khi bạn xác nhận mua là giá áp dụng".

## 3. GooglePlayClick và attribution

Kiểm tự động bằng `qa-tracking.mjs` (Node 22 + jsdom 31.3.0), tải `index.html` với URL chiến dịch có thêm `fbclid`, `email`, `phone`, `name` giả:

```
cd docs/qa/2026-12-20-android-first
npm install --no-save jsdom@31.3.0
node qa-tracking.mjs ../../../index.html
```

Kết quả: **57/57 PASS** (vòng 2 sau góp ý Codex, 21/12; trước đó 49/49, vòng 1 là 27/27). Trên bản 481ede4, 6 kiểm tra mới đều FAIL, đúng 2 lỗi Codex nêu. Các điểm chính:

- 9 CTA Google Play: `nav, hero, feature-demo, pricing-free, pricing-month, pricing-year, final-cta, footer, sticky`. Mỗi CTA trỏ `https://play.google.com/store/apps/details?id=vn.hocviensogiambeo.cnfi`, mở tab mới, `rel=noopener`.
- Bấm mỗi CTA một lần → đúng 9 sự kiện `trackCustom GooglePlayClick`, mỗi CTA 1 lần, `cta_placement` đúng vị trí. Không có sự kiện trùng.
- Chạy lại script landing lần 2 (giả lập GoHighLevel render lại): 1 lần bấm vẫn ra 1 sự kiện; link Play chỉ có 1 tham số `referrer`.
- Bấm "Đồng ý" rồi mới bấm CTA (vòng 2). Trước khi đồng ý, bấm CTA không gửi gì cho Meta.
- Pixel: chỉ 1 thẻ `fbevents.js`, `consent grant` trước `init`, `init` 1 lần (ID `25557731277214603`, không đổi), `PageView` 1 lần, `autoConfig` tắt nên Meta không tự gửi sự kiện bấm nút trùng.
- Payload `GooglePlayClick` chỉ có `cta_placement` và tối đa 4 khóa `utm_source, utm_medium, utm_campaign, utm_content`. Không có `fbclid`, email, số điện thoại, tên hay dữ liệu sức khỏe. URL trang mà Meta thấy cũng chỉ giữ 4 UTM đó.
- Link Play mang UTM qua tham số `referrer` (thêm `utm_term`), không mang `fbclid` hay tham số lạ. Không có UTM thì link giữ nguyên.
- Không còn `ClickToApp`, `data-app-cta`, link Web App gốc hay trang thanh toán web.
- `GooglePlayClick` là lượt bấm sang Google Play, không phải lượt cài. App không có Install Referrer hay Meta SDK, nên lượt cài theo chiến dịch xem trong Play Console (nguồn từ `referrer`).
- Ghi chú: `dataLayer`/`gtag` (nếu GoHighLevel có cài) nhận thêm `utm_term` và `fbclid` như bản gốc; không gửi cho Meta.

## 3b. Đồng ý cookie quảng cáo (vòng 2, 21/12/2026)

- Script Pixel cũ nằm trong `<head>`, ngoài phần copy dán vào GoHighLevel, và chạy không cần đồng ý. Đã chuyển vào trong phần copy, ngay sau dấu `GHL: COPY TỪ ĐÂY`, và chỉ tải `fbevents.js` khi người xem đã đồng ý.
- Chưa chọn: không có `fbq`, không có thẻ `fbevents.js`, banner "Cookie quảng cáo" hiện với 2 nút ngang nhau "Từ chối" và "Đồng ý", kèm "Xem chi tiết". Sticky CTA mobile ẩn khi banner mở; footer chừa chỗ để banner không che link.
- Đồng ý: lưu `cnfi_ads_consent_v1` = granted trong localStorage, gửi `consent grant`, `init`, 1 `PageView`; GooglePlayClick chạy.
- Từ chối hoặc đổi sang Từ chối qua nút "Cài đặt cookie" ở footer: gửi `consent revoke` nếu Pixel đã tải, xóa cookie `_fbp`, `_fbc` trên tên miền hiện tại và tên miền cha; GooglePlayClick dừng.
- Lựa chọn hết hạn sau 180 ngày thì hỏi lại. Đã đồng ý trước đó: Pixel tự tải, banner không hiện. Đã từ chối trước đó: không tải, banner không hiện.
- Hộp thoại "Quyền riêng tư website" (`#quyen-rieng-tu-website`) mở từ footer, từ banner và qua đường dẫn có `#quyen-rieng-tu-website`; Esc hoặc nút × để đóng.
- Đồng bộ giữa các tab (sự kiện `storage`): tab khác Từ chối thì tab này gửi `consent revoke`, xóa `_fbp`/`_fbc`, dừng GooglePlayClick; tab khác Đồng ý thì tab này tải Pixel, 1 PageView; lựa chọn bị xóa thì revoke và hiện lại banner.
- Hộp thoại mở: nav, các section, footer, banner cookie và sticky CTA có `inert` + `aria-hidden`; Tab ở cuối về đầu, Shift+Tab ở đầu về cuối, focus lọt ra ngoài bị kéo về. Đóng hộp thoại thì bỏ khóa và trả focus về chỗ cũ.
- Footer: thêm "Quyền riêng tư website", "Cài đặt cookie"; đổi "Chính sách bảo mật" thành "Chính sách quyền riêng tư ứng dụng" (cùng link cũ). Chính sách của ứng dụng không đổi.

Kiểm tra tracking thực tế do GoHighLevel chèn (21/12/2026, Chrome, trang `offer.hocviensogiambeo.vn/lt_28_ngay` cùng tài khoản GoHighLevel):
- Script `stcdn.leadconnectorhq.com`, gửi tới `backend.leadconnectorhq.com/attribution_service/user_session_v3` và `/stats/event`.
- Cookie `msgsndr_id`, `hl_timer_…`; localStorage lịch sử phiên của LeadConnector.
- Cloudflare Web Analytics (`static.cloudflareinsights.com`, `/cdn-cgi/rum`), không cookie.
- Không có Meta Pixel, GTM hay gtag trên trang đó. Tên miền đã có cookie `_fbp` từ trước, nghĩa là có trang khác trên cùng tên miền hoặc cài đặt GoHighLevel đã gắn Meta Pixel.
- Mã landing không tắt được phần GoHighLevel chèn; chính sách website ghi rõ phần này.
- Chưa xác định được địa chỉ landing đang chạy: không thấy liên kết từ hocviensogiambeo.vn, không có kết quả tìm kiếm, và phiên GoHighLevel không đăng nhập trong trình duyệt kiểm.

## 4. Link và trạng thái App Store

- Google Play: trang `vn.hocviensogiambeo.cnfi` mở được, đúng app CNFI Health của nhà phát triển CNFI.
- Chính sách quyền riêng tư `https://app.hocviensogiambeo.vn/chinh-sach-bao-mat`: mở được, hiệu lực 12/12/2026, có 5 nhóm Health Connect và Google Play Billing.
- Điều khoản `https://app.hocviensogiambeo.vn/dieu-khoan-su-dung`: mở được, hiệu lực 09/12/2026, gói Play tự gia hạn.
- Xóa tài khoản `https://app.hocviensogiambeo.vn/xoa-tai-khoan.html`: chuyển sang `/xoa-tai-khoan`, mở được, cập nhật 08/12/2026.
- Giới hạn: kiểm bằng trình duyệt đám mây; mã HTTP dạng số không đọc được vì môi trường kiểm không cho kết nối trực tiếp tới các host này. Cả 4 trang tải đủ nội dung.
- App Store: chưa có bản phát hành. Repo app ghi iOS dừng ở TestFlight build 5, chưa nộp xét duyệt (`docs/store/ios-app-store-submission-readiness-2026-11-13.md`); tìm trên web không thấy trang App Store của CNFI Health. Landing hiển thị "App Store · Sắp ra mắt" dạng `span` có `aria-disabled="true"`, không có link, không có `apps.apple.com`.

## 5. Giữ nguyên thiết kế và demo CSS

- Khối `<style>`: chỉ thay `.logo-dot` bằng `.logo-mark` và thêm 4 quy tắc nhỏ (`.store-ico`, `.btn-sm .store-ico`, `.btn-soon`, `.btn-soon:hover`). Màu, font, layout giữ nguyên.
- Khối demo `#demo` (khung điện thoại CSS): chỉ đổi nút CTA sang Google Play.
- Engine hiệu ứng (Three.js, GSAP, ScrollTrigger, từ đoạn `THREE.JS — hạt` tới cuối file): **giống hệt** bản gốc.
- Không thêm ảnh hay tài nguyên ngoài; logo là SVG inline từ "CNFI LOGO SSOT v2.0".
- Script inline qua `node --check`; số thẻ mở/đóng giữ như bản gốc.

## 6. Ảnh trước/sau

Chụp bằng trình duyệt đám mây, desktop 1440×900, mobile 500×900 (độ rộng nhỏ nhất công cụ cho phép). Bản dùng để chụp là bản sao đã bỏ khối Meta Pixel để không gửi sự kiện thật; phần còn lại giống `index.html`.

| Ảnh | Nội dung |
|---|---|
| `01-truoc-desktop-hero.png` / `03-sau-desktop-hero.png` | Hero desktop |
| `02-truoc-desktop-bang-gia.png` / `04-sau-desktop-bang-gia.png` | Bảng giá desktop |
| `05-truoc-mobile-hero.png` / `06-sau-mobile-hero.png` | Hero mobile |
| `07-truoc-mobile-bang-gia.png` / `08-sau-mobile-bang-gia.png` | Bảng giá mobile (gói tháng) |
| `09-play-listing-phien-ban-va-gia.png` | Trang Google Play: 1.2.0, 13/12/2026, 99.000 ₫ – 499.000 ₫ |
| `10-consent-desktop-banner.png` | Banner đồng ý cookie, desktop |
| `11-consent-desktop-chinh-sach.png` | Hộp thoại quyền riêng tư website, desktop |
| `12-consent-mobile-banner.png` | Banner đồng ý cookie, mobile |
| `13-consent-mobile-chinh-sach.png` | Hộp thoại quyền riêng tư website, mobile |
| `14-consent-mobile-footer.png` | Footer mobile khi banner đang mở: link mới, không bị che |

## 7. Việc còn mở (ngoài PR này)

- Owner chọn quyền riêng tư riêng cho website (20/12). Đã làm ở vòng 2, ngay trên landing; chờ Owner duyệt nội dung. Chính sách của app giữ nguyên.
- Owner cần kiểm trong GoHighLevel: funnel chứa landing không gắn Meta Pixel trong cài đặt/Tracking code (Pixel gắn ở đó chạy trước khi người xem đồng ý), và cho biết địa chỉ landing.
- Lỗi mô tả quyền lợi ở màn Nâng cấp của app: ghi riêng, xử lý ngoài PR landing.
- Branch tạm `claude/tmp-preview-shots`: Owner để nguyên, xử lý sau.
