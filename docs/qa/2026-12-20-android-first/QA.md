# QA — Landing Android First (branch `claude/landing-android-first`)

Ngày kiểm: 20/12/2026. Người kiểm: Claude. Chưa merge, chưa deploy, chưa chạy quảng cáo.

## Đối tượng kiểm

| Mục | Giá trị |
|---|---|
| Bản gốc | `a5dc3901b6449ab7dd5a2023feafe2615d02201e` (main) |
| Commit sửa landing | `2072a8b` (nội dung, CTA, logo, tracking), `3dd7848` (thẻ Review ở Hero) |
| Commit đồng ý cookie (vòng 2, 21/12) | `1d13478` (banner đồng ý, Pixel chỉ tải sau khi đồng ý, quyền riêng tư website), `7fe40a2` (giãn dòng hộp thoại), `67fb4da` (chừa chỗ footer khi banner mở), `c937ae0` (đồng bộ giữa các tab, giữ focus trong hộp thoại, theo góp ý Codex tại 481ede4), `43e372d` (chính sách theo trang thật trên Cloudflare Pages, xóa thêm localStorage của Meta khi từ chối), `290e336` (nêu đúng API Chuyển đổi với Meta do Meta vận hành), `ab63f4d`, `b5e6f05` (hoàn thiện chính sách theo 8 điểm Owner nêu) |
| `index.html` được kiểm | git blob `3a93573975724b96490f88a99f5b9669a00bc5ba`, SHA-256 `f41250c6626149255df8e83529268b8bf7d271cc10ed150e2524c6c11b2d79a7` |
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

Kết quả: **65/65 PASS** (vòng 2, 21/12; trước đó 58/58, 57/57, 49/49, vòng 1 là 27/27). Trên bản 481ede4 có 14 kiểm tra FAIL, đúng các phần thêm sau đó. Thêm ở vòng này: link chính sách Meta, Google, Cloudflare; rút đồng ý không tự xóa; không khẳng định tuyệt đối về cookie Cloudflare; lượt bấm không phải lượt cài; quyền, lưu giữ, chuyển ra nước ngoài; pháp nhân; URL có cân nặng, bệnh, email, số điện thoại không lọt vào PageView hay GooglePlayClick.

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

Trang đang chạy (Owner gửi ảnh Cloudflare 21/12): `cnfihealth.hocviensogiambeo.vn`, dự án Cloudflare Pages `landing-page-app-giam-beo`, production = `main` (`a5dc390`), bật tự deploy. **Merge PR vào `main` là deploy production ngay.**

Kiểm tra trang thật (21/12/2026, Chrome, bản `main` hiện tại):
- Script: Google Fonts, cdnjs (GSAP, ScrollTrigger, Three.js), `connect.facebook.net` (fbevents.js + cấu hình Pixel). Không có script GoHighLevel/LeadConnector, không có Cloudflare Web Analytics.
- Bản `main` hiện tại tải Meta Pixel ngay khi mở trang, chưa hỏi đồng ý (PR này sửa).
- Cookie đọc được từ trang: chỉ `_fbp`. localStorage: `lastExternalReferrer`, `lastExternalReferrerTime` (do fbevents.js ghi).
- Cấu hình Pixel phía Meta (`signals/config`) có mục `openbridge` (Conversions API Gateway) trỏ tới một máy chủ trên Google Cloud Run; trình duyệt gửi sự kiện tới máy chủ đó ngay trước `facebook.com/tr`. Chính sách mục 4 đã nêu.
- Events Manager (đọc bằng phiên đăng nhập của Owner, không đổi cấu hình, 21/12): dataset `25557731277214603` tên "Lead free opt-in", chủ sở hữu CNFI Business (`795298647488037`). Mục "API Chuyển đổi với Meta": đã kết nối, đang hoạt động, bật từ 7/1/2026 trong quy trình tạo Pixel. Trang Conversions API của Trình quản lý kinh doanh ghi "Supported by Meta", kết nối tự động bật cho 2 dataset của doanh nghiệp. Đây là kết nối phía máy chủ do Meta vận hành, không phải Conversions API Gateway CNFI tự dựng trên cloud riêng. So khớp nâng cao tự động: tắt. Cookie bên thứ nhất: bật.
- Header phản hồi: `server: cloudflare`, không thấy công cụ thống kê chèn vào HTML.

Kiểm tra trước đó trên trang GoHighLevel cùng tài khoản (`offer.hocviensogiambeo.vn`) không áp dụng cho landing này, vì landing không chạy trên GoHighLevel. Phần GoHighLevel đã bỏ khỏi chính sách.

## 3c. Kiểm trên trình duyệt thật (21/12/2026, Chrome, bản xem thử Cloudflare của commit `ab63f4d`)

Mở bằng đường dẫn có `utm_*`, `fbclid`, `email`, `weight` (giá trị thử). Kiểm bằng danh sách request trình duyệt đã gửi (Performance API) và nội dung request gửi tới máy chủ API Chuyển đổi với Meta (bắt `fetch` trong trang).

| Trạng thái | Meta Pixel (`facebook.com/tr`) | API Chuyển đổi với Meta (`…run.app/events`) | Cookie, bộ nhớ |
| --- | --- | --- | --- |
| Lần đầu, chưa chọn | Không tải `fbevents.js`, 0 request | 0 request | Không `_fbp` |
| Bấm Đồng ý | 1 PageView | 1 request | Có `_fbp`; không tạo `_fbc` (fbclid đã bị bỏ khỏi URL) |
| Bấm 1 nút Google Play | 1 GooglePlayClick | 1 request, cùng `custom_data` | |
| Tải lại khi đã đồng ý | 1 PageView tự gửi, banner ẩn | 1 request | |
| Rút lại (Cài đặt cookie → Từ chối) rồi bấm nút Play | 0 request mới | 0 request mới | `_fbp` và 2 mục `lastExternalReferrer…` bị xóa |
| Tải lại khi đã từ chối, bấm nút Play | Không tải `fbevents.js`, 0 request | 0 request | Không `_fbp` |
| Lần đầu bấm Từ chối ngay, bấm nút Play | 0 request | 0 request | Không `_fbp` |

Nội dung gửi đi khi đã đồng ý:
- Địa chỉ trang (`dl`, `website_context.location`) chỉ còn `utm_source, utm_medium, utm_campaign, utm_content`. `fbclid`, `email`, `weight` bị bỏ trước khi Pixel tải.
- `custom_data` / `cd[…]`: `cta_placement` (chỉ với GooglePlayClick) và 4 UTM. Request tới máy chủ API Chuyển đổi gồm `event_name, custom_data, event_id, fb.pixel_id, website_context (location, referrer, isInIFrame), fb.fbp`. Không có email, số điện thoại, tên, dữ liệu sức khỏe.
- Link Google Play: chỉ `id` và `referrer`; `referrer` chỉ gồm 5 UTM (thêm `utm_term`).

Giới hạn: từ trình duyệt chỉ thấy được những gì trình duyệt gửi đi. Không thấy được máy chủ API Chuyển đổi với Meta chuyển gì cho Meta, Meta lưu bao lâu, hay Meta xử lý `consent revoke` thế nào phía máy chủ. Cookie HttpOnly (như cookie bảo mật của Cloudflare) không đọc được bằng script. Kiểm thử đã gửi vài sự kiện thử từ tên miền xem thử `*.pages.dev` vào dataset (UTM `qa_test`, `consent_qa`), không đổi cấu hình Meta.

## 3d. Đối chiếu nguồn chính thức (21/12/2026)

- Pháp nhân, MSDN, trụ sở, email: khớp Chính sách quyền riêng tư ứng dụng đang công bố tại `app.hocviensogiambeo.vn/chinh-sach-bao-mat` (hiệu lực 12/12/2026). Không tra được trang Cổng đăng ký kinh doanh quốc gia từ máy kiểm.
- Luật Bảo vệ dữ liệu cá nhân số 91/2025/QH15, ban hành 26/06/2025, hiệu lực 01/01/2026 (chinhphu.vn, congbao.chinhphu.vn). Nội dung điều khoản đọc qua bản đăng lại (congluatviet.vn) vì bản PDF chính thức không đọc được từ máy kiểm: Điều 4 khoản 1 (quyền chủ thể), Điều 10 khoản 4 (rút/hạn chế không áp dụng cho xử lý trước đó), Điều 20 (chuyển dữ liệu xuyên biên giới), Điều 28 (dữ liệu trong dịch vụ quảng cáo).
- Link chính sách: Meta `facebook.com/privacy/policy/`, Google `policies.google.com/privacy`, Cloudflare `cloudflare.com/privacypolicy/` và danh sách cookie Cloudflare trên `developers.cloudflare.com`.
- Google Play: tài liệu Google mô tả UTM trong tham số `referrer` (Install Referrer) và Play Console thống kê nguồn UTM theo lượt xem trang ứng dụng/lượt cài dạng tổng hợp. App CNFI Health không đọc Install Referrer.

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
- Nếu sau này dán landing vào GoHighLevel, cần sửa lại mục 6 của chính sách theo phần GoHighLevel tự chèn.
- Pháp lý cần Owner/người phụ trách xem: Luật 91/2025/QH15 Điều 20 yêu cầu hồ sơ đánh giá tác động chuyển dữ liệu cá nhân xuyên biên giới trong 60 ngày kể từ lần chuyển đầu tiên. Chưa xác minh CNFI đã lập hay việc dùng Meta Pixel có thuộc diện này; chính sách website không khẳng định gì về việc này.
- Lỗi mô tả quyền lợi ở màn Nâng cấp của app: ghi riêng, xử lý ngoài PR landing.
- Branch tạm `claude/tmp-preview-shots`: Owner để nguyên, xử lý sau.
