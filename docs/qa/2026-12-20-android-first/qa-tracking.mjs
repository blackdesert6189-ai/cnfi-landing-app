// QA for cnfi-landing-app index.html: Google Play CTAs, GooglePlayClick, attribution, links.
// Usage: node qa-tracking.mjs <path-to-index.html>
import { readFileSync } from 'node:fs';
import { JSDOM, VirtualConsole } from 'jsdom';

const file = process.argv[2];
const html = readFileSync(file, 'utf8');
const PLAY = 'https://play.google.com/store/apps/details?id=vn.hocviensogiambeo.cnfi';
const META_KEYS = ['utm_source', 'utm_medium', 'utm_campaign', 'utm_content'];
let failures = 0;
const results = [];
function check(name, ok, detail = '') {
  results.push(`${ok ? 'PASS' : 'FAIL'}  ${name}${detail ? '  — ' + detail : ''}`);
  if (!ok) failures++;
}

function load(url) {
  const errors = [];
  const vc = new VirtualConsole();
  vc.on('jsdomError', (e) => errors.push(String(e.message || e).split('\n')[0]));
  const dom = new JSDOM(html, { url, runScripts: 'dangerously', pretendToBeVisual: true, virtualConsole: vc });
  // Block navigation for clicks without stopping other listeners.
  dom.window.document.addEventListener('click', (e) => e.preventDefault());
  return { dom, errors };
}
const calls = (w, method, name) =>
  (w.fbq && w.fbq.queue ? w.fbq.queue : []).map((a) => Array.from(a)).filter((a) => a[0] === method && (!name || a[1] === name));

// ---------- Run 1: campaign URL with extra/sensitive params ----------
const url1 = 'https://landing.example/?utm_source=facebook&utm_medium=paid_social&utm_campaign=android_launch' +
  '&utm_content=ad_01&utm_term=giam_mo&fbclid=FBCLID123&email=test%40example.com&phone=0900000000&name=An&weight=80kg&benh=tieu_duong';
const { dom, errors } = load(url1);
const w = dom.window, d = w.document;
const ctas = [...d.querySelectorAll('a[data-play-cta]')];
const EXPECTED = ['nav','hero','feature-demo','pricing-free','pricing-month','pricing-year','final-cta','footer','sticky'];
const N = EXPECTED.length;

check(`${N} CTA Google Play đúng vị trí: ${EXPECTED.join(', ')}`, JSON.stringify(ctas.map((a) => a.dataset.cta)) === JSON.stringify(EXPECTED), `found ${ctas.length}`);
const placements = ctas.map((a) => a.getAttribute('data-cta'));
check('Mỗi CTA có data-cta riêng, không trùng', new Set(placements).size === ctas.length, placements.join(','));
check('Mọi CTA mở tab mới với rel=noopener', ctas.every((a) => a.target === '_blank' && /noopener/.test(a.rel)));
for (const a of ctas) {
  const u = new URL(a.href);
  const ok = u.origin + u.pathname === 'https://play.google.com/store/apps/details' && u.searchParams.get('id') === 'vn.hocviensogiambeo.cnfi';
  if (!ok) check(`Link Play đúng (${a.dataset.cta})`, false, a.href);
}
check('Mọi CTA trỏ đúng play.google.com …?id=vn.hocviensogiambeo.cnfi', ctas.every((a) => {
  const u = new URL(a.href); return u.hostname === 'play.google.com' && u.searchParams.get('id') === 'vn.hocviensogiambeo.cnfi';
}));
const ref = new URLSearchParams(new URL(ctas[0].href).searchParams.get('referrer') || '');
check('Link Play mang UTM qua tham số referrer', ref.get('utm_source') === 'facebook' && ref.get('utm_campaign') === 'android_launch' && ref.get('utm_term') === 'giam_mo');
check('referrer không chứa fbclid/email/phone/name', !['fbclid', 'email', 'phone', 'name'].some((k) => ref.has(k)), ref.toString());

// ---------- Consent gate ----------
const scriptTagsBefore = d.querySelectorAll('script[src*="fbevents.js"]').length;
check('Chưa chọn: không tải fbevents.js, không có fbq', scriptTagsBefore === 0 && typeof w.fbq === 'undefined');
const banner = d.getElementById('cnfi-consent');
check('Chưa chọn: banner đồng ý hiện, có nút Từ chối và Đồng ý', banner && !banner.hidden && !!banner.querySelector('[data-consent-choice="denied"]') && !!banner.querySelector('[data-consent-choice="granted"]'));
check('Banner hiện thì ẩn sticky CTA (class consent-open)', d.getElementById('cnfi-landing').classList.contains('consent-open'));
// Click a CTA before consent: no Meta event, dataLayer still records
ctas[0].dispatchEvent(new w.MouseEvent('click', { bubbles: true, cancelable: true }));
check('Bấm CTA trước khi đồng ý: không gửi gì cho Meta', typeof w.fbq === 'undefined');
w.dataLayer = [];
banner.querySelector('[data-consent-choice="granted"]').click();
check('Bấm Đồng ý: banner ẩn, sticky CTA hiện lại', banner.hidden && !d.getElementById('cnfi-landing').classList.contains('consent-open'));
check('Bấm Đồng ý: lưu lựa chọn granted trong localStorage', JSON.parse(w.localStorage.getItem('cnfi_ads_consent_v1')).choice === 'granted');

// URL that Meta sees after load
check('URL trang sau khi tải chỉ giữ 4 UTM cho Meta', [...new URL(w.location.href).searchParams.keys()].every((k) => META_KEYS.includes(k)), w.location.search);

// Pixel bootstrap
check('Pixel: autoConfig tắt (không có sự kiện bấm nút tự động trùng)', calls(w, 'set').some((a) => a[1] === 'autoConfig' && a[2] === false));
check('Pixel: gửi consent grant trước khi init', calls(w, 'consent').some((a) => a[1] === 'grant'));
check('Pixel: init đúng 1 lần, ID 25557731277214603', calls(w, 'init').length === 1 && calls(w, 'init')[0][1] === '25557731277214603');
check('Pixel: PageView đúng 1 lần', calls(w, 'track', 'PageView').length === 1);
check('Chỉ 1 thẻ fbevents.js', d.querySelectorAll('script[src*="fbevents.js"]').length === 1);

// Click each CTA once
for (const a of ctas) a.dispatchEvent(new w.MouseEvent('click', { bubbles: true, cancelable: true }));
const gp = calls(w, 'trackCustom', 'GooglePlayClick');
check(`Bấm ${N} CTA → đúng ${N} sự kiện GooglePlayClick (không trùng)`, gp.length === N, `got ${gp.length}`);
const gpPlacements = gp.map((a) => a[2].cta_placement);
check('Mỗi CTA ghi đúng 1 lần với cta_placement của nó', JSON.stringify(gpPlacements) === JSON.stringify(placements), gpPlacements.join(','));
const allowed = new Set(['cta_placement', ...META_KEYS]);
check('Payload GooglePlayClick chỉ có cta_placement + 4 UTM', gp.every((a) => Object.keys(a[2]).every((k) => allowed.has(k))), JSON.stringify(gp[0][2]));
check('Payload không chứa fbclid/email/phone/name, cân nặng, bệnh hoặc ký tự @', gp.every((a) => !JSON.stringify(a[2]).match(/fbclid|FBCLID123|email|phone|0900000000|weight|80kg|benh|tieu_duong|@/)));
check('PageView không chứa tham số nhạy cảm', calls(w, 'track', 'PageView').every((a) => !JSON.stringify(a[2] || {}).match(/fbclid|email|phone|weight|80kg|benh|tieu_duong|@/)));
check('Không có sự kiện Meta chuẩn nào khác ngoài PageView (vd Lead, Purchase, ClickToApp)', calls(w, 'track').every((a) => a[1] === 'PageView') && calls(w, 'trackCustom').every((a) => a[1] === 'GooglePlayClick'));
const dl = (w.dataLayer || []).filter((e) => e.event === 'click_to_google_play');
check(`dataLayer: ${N} sự kiện click_to_google_play`, dl.length === N, `got ${dl.length}`);
check('dataLayer không chứa email/phone/name', !(w.dataLayer || []).some((e) => /email|phone|0900000000|@/.test(JSON.stringify(e))));

// Re-run the main landing script (simulates GHL re-render) → listeners must not double-bind
const mainScript = [...d.querySelectorAll('script')].find((s) => s.textContent.includes('ATTRIBUTION'));
try { w.eval(mainScript.textContent); } catch (e) { /* later 3D/GSAP code may throw without CDN; binding happens first */ }
const before = calls(w, 'trackCustom', 'GooglePlayClick').length;
ctas[1].dispatchEvent(new w.MouseEvent('click', { bubbles: true, cancelable: true }));
const after = calls(w, 'trackCustom', 'GooglePlayClick').length;
check('Chạy lại script lần 2: 1 lần bấm vẫn chỉ ra 1 sự kiện', after - before === 1, `delta ${after - before}`);
const refAfter = new URLSearchParams(new URL(ctas[1].href).searchParams.getAll('referrer').join('&'));
check('Chạy lại script: link Play chỉ có 1 tham số referrer', new URL(ctas[1].href).searchParams.getAll('referrer').length === 1);

// App Store, Web App, legal links
const soon = [...d.querySelectorAll('.btn-soon')];
check('2 nút App Store "Sắp ra mắt" không phải thẻ <a>, không href, aria-disabled', soon.length === 2 && soon.every((e) => e.tagName === 'SPAN' && !e.hasAttribute('href') && e.getAttribute('aria-disabled') === 'true'));
check('Không có link apps.apple.com', !html.includes('apps.apple.com'));
const hrefs = [...d.querySelectorAll('a[href]')].map((a) => a.getAttribute('href'));
check('Không còn CTA tới Web App/trang thanh toán web', !hrefs.some((h) => /^https:\/\/app\.hocviensogiambeo\.vn\/?$|offer\.hocviensogiambeo\.vn|fitprosolution/.test(h)), hrefs.filter((h) => /app\.hocviensogiambeo\.vn\/?$|offer\.|fitpro/.test(h)).join(','));
// Revoke via "Cài đặt cookie"
d.cookie = '_fbp=fb.1.test; path=/';
w.localStorage.setItem('lastExternalReferrer', 'facebook.com'); w.localStorage.setItem('lastExternalReferrerTime', '1');
const footBtn = d.querySelector('footer [data-consent-open]');
check('Footer có nút "Cài đặt cookie"', !!footBtn && footBtn.textContent.trim() === 'Cài đặt cookie');
footBtn.click();
check('Bấm "Cài đặt cookie": banner hiện lại', !banner.hidden);
banner.querySelector('[data-consent-choice="denied"]').click();
check('Đổi sang Từ chối: gửi consent revoke cho Meta', calls(w, 'consent').some((a) => a[1] === 'revoke'));
check('Đổi sang Từ chối: cookie _fbp bị xóa', !d.cookie.includes('_fbp'));
check('Đổi sang Từ chối: xóa mục lastExternalReferrer của Meta trong localStorage', w.localStorage.getItem('lastExternalReferrer') === null && w.localStorage.getItem('lastExternalReferrerTime') === null);
const gpBeforeRevokeClick = calls(w, 'trackCustom', 'GooglePlayClick').length;
ctas[2].dispatchEvent(new w.MouseEvent('click', { bubbles: true, cancelable: true }));
check('Sau khi từ chối: bấm CTA không gửi GooglePlayClick', calls(w, 'trackCustom', 'GooglePlayClick').length === gpBeforeRevokeClick);

// Privacy dialog
const pv = d.getElementById('quyen-rieng-tu-website');
d.querySelector('footer [data-privacy-open]').click();
check('Footer "Quyền riêng tư website" mở hộp thoại chính sách', !pv.hidden);
check('Hộp thoại có 10 mục, nêu Meta Pixel, API Chuyển đổi với Meta, Cloudflare Pages, Google Play; không còn GoHighLevel', pv.querySelectorAll('h3').length === 10 && /Meta Pixel/.test(pv.textContent) && /API Chuyển đổi với Meta/.test(pv.textContent) && /Cloudflare Pages/.test(pv.textContent) && !/GoHighLevel|LeadConnector/.test(pv.textContent) && /Cloudflare/.test(pv.textContent) && /Google Play/.test(pv.textContent));
const bgInert = () => ['cnfi-consent'].map((id) => d.getElementById(id)).concat([d.querySelector('footer'), d.querySelector('nav')]);
check('Hộp thoại mở: banner cookie, footer, nav bị khóa (inert, aria-hidden)', bgInert().every((el) => el.hasAttribute('inert') && el.getAttribute('aria-hidden') === 'true') && !pv.hasAttribute('inert'));
const pf = [...pv.querySelectorAll('a[href], button:not([disabled])')];
pf[pf.length - 1].focus();
d.dispatchEvent(new w.KeyboardEvent('keydown', { key: 'Tab', bubbles: true, cancelable: true }));
const tabWrap = d.activeElement === pf[0];
d.dispatchEvent(new w.KeyboardEvent('keydown', { key: 'Tab', shiftKey: true, bubbles: true, cancelable: true }));
check('Tab ở cuối quay về đầu hộp thoại; Shift+Tab ở đầu sang cuối', tabWrap && d.activeElement === pf[pf.length - 1]);
d.getElementById('cnfi-consent').querySelector('button').focus();
d.dispatchEvent(new w.KeyboardEvent('keydown', { key: 'Tab', shiftKey: true, bubbles: true, cancelable: true }));
check('Focus lọt ra ngoài thì Shift+Tab kéo về trong hộp thoại', pv.contains(d.activeElement));
d.dispatchEvent(new w.KeyboardEvent('keydown', { key: 'Escape' }));
check('Esc đóng hộp thoại chính sách', pv.hidden);
check('Đóng hộp thoại: bỏ khóa nền (không còn inert, aria-hidden)', bgInert().every((el) => !el.hasAttribute('inert') && !el.hasAttribute('aria-hidden')));

const legal = ['https://app.hocviensogiambeo.vn/chinh-sach-bao-mat', 'https://app.hocviensogiambeo.vn/dieu-khoan-su-dung', 'https://app.hocviensogiambeo.vn/xoa-tai-khoan.html'];
const pvt = pv.textContent;
const pvLinks = [...pv.querySelectorAll('a')].map((a) => a.getAttribute('href'));
check('Chính sách có link chính sách quyền riêng tư Meta, Google, Cloudflare', ['https://www.facebook.com/privacy/policy/', 'https://policies.google.com/privacy', 'https://www.cloudflare.com/privacypolicy/'].every((h) => pvLinks.includes(h)));
check('Chính sách nêu rút đồng ý không tự xóa dữ liệu đã gửi', /Rút lại đồng ý không tự xóa dữ liệu Meta đã nhận trước đó/.test(pvt));
check('Chính sách không khẳng định tuyệt đối Cloudflare không đặt cookie', !/không có cookie của Cloudflare|Cloudflare không đặt cookie/.test(pvt) && /cookie kỹ thuật/.test(pvt));
check('Chính sách nêu lượt bấm không phải lượt cài, UTM qua referrer', /không có nghĩa bạn đã cài ứng dụng/.test(pvt) && /tham số referrer/.test(pvt));
check('Chính sách nêu quyền theo Luật 91/2025/QH15, lưu giữ, chuyển ra nước ngoài', /91\/2025\/QH15/.test(pvt) && /Lưu giữ:/.test(pvt) && /Chuyển ra nước ngoài:/.test(pvt));
check('Pháp nhân, MSDN, email khớp chính sách ứng dụng', /CÔNG TY TNHH CNFI \(CNFI COMPANY LIMITED/.test(pvt) && /2902296207/.test(pvt) && /cnfi@hocviensogiambeo\.vn/.test(pvt));
check('Footer có đủ 3 link pháp lý', legal.every((l) => hrefs.includes(l)));
check('Không còn ClickToApp / data-app-cta', !/ClickToApp|data-app-cta/.test(html));

check('Link chính sách app đổi nhãn thành "Chính sách quyền riêng tư ứng dụng"', [...d.querySelectorAll('footer a')].some((a) => a.getAttribute('href') === legal[0] && a.textContent.trim() === 'Chính sách quyền riêng tư ứng dụng'));
check('Không còn script Pixel ở <head> (ngoài phần copy GHL)', html.indexOf('fbevents.js') > html.indexOf('GHL: COPY TỪ ĐÂY'));

// ---------- Run 2: no campaign params, consent stored as granted ----------
function loadWithChoice(url, rec) {
  const errors = [];
  const vc = new VirtualConsole();
  vc.on('jsdomError', (e) => errors.push(String(e.message || e).split('\n')[0]));
  const dom = new JSDOM(html, { url, runScripts: 'dangerously', pretendToBeVisual: true, virtualConsole: vc,
    beforeParse(win) { if (rec) win.localStorage.setItem('cnfi_ads_consent_v1', JSON.stringify(rec)); } });
  dom.window.document.addEventListener('click', (e) => e.preventDefault());
  return { dom, errors };
}
const r2 = loadWithChoice('https://landing.example/', { v: 1, choice: 'granted', ts: Date.now() });
check('Đã đồng ý trước đó: tự tải Pixel, banner ẩn', typeof r2.dom.window.fbq === 'function' && r2.dom.window.document.getElementById('cnfi-consent').hidden);
check('Đã đồng ý trước đó: PageView đúng 1 lần', calls(r2.dom.window, 'track', 'PageView').length === 1);
const r3 = loadWithChoice('https://landing.example/', { v: 1, choice: 'denied', ts: Date.now() });
check('Đã từ chối trước đó: không tải Pixel, banner ẩn', typeof r3.dom.window.fbq === 'undefined' && r3.dom.window.document.getElementById('cnfi-consent').hidden);
const r4 = loadWithChoice('https://landing.example/', { v: 1, choice: 'granted', ts: Date.now() - 181 * 864e5 });
check('Lựa chọn quá 180 ngày: hỏi lại, không tải Pixel', typeof r4.dom.window.fbq === 'undefined' && !r4.dom.window.document.getElementById('cnfi-consent').hidden);
const r5 = loadWithChoice('https://landing.example/#quyen-rieng-tu-website', null);
check('Mở đường dẫn #quyen-rieng-tu-website: hiện hộp thoại chính sách', !r5.dom.window.document.getElementById('quyen-rieng-tu-website').hidden);
const c2 = [...r2.dom.window.document.querySelectorAll('a[data-play-cta]')];
check('Không có UTM: link Play giữ nguyên, không thêm referrer', c2.every((a) => a.href === PLAY));
c2[0].dispatchEvent(new r2.dom.window.MouseEvent('click', { bubbles: true, cancelable: true }));
const gp2 = calls(r2.dom.window, 'trackCustom', 'GooglePlayClick');
check('Không có UTM: payload chỉ có cta_placement', gp2.length === 1 && JSON.stringify(gp2[0][2]) === '{"cta_placement":"nav"}', JSON.stringify(gp2[0] && gp2[0][2]));

// ---------- Đồng bộ lựa chọn giữa các tab (sự kiện storage) ----------
function otherTabWrites(win, rec) {
  if (rec) win.localStorage.setItem('cnfi_ads_consent_v1', JSON.stringify(rec)); else win.localStorage.removeItem('cnfi_ads_consent_v1');
  win.dispatchEvent(new win.StorageEvent('storage', { key: 'cnfi_ads_consent_v1' }));
}
const w2 = r2.dom.window;
otherTabWrites(w2, { v: 1, choice: 'denied', ts: Date.now() });
check('Tab khác Từ chối: tab này gửi consent revoke, adsGranted() = false', calls(w2, 'consent').some((a) => a[1] === 'revoke') && w2.CNFIConsent.adsGranted() === false);
c2[0].dispatchEvent(new w2.MouseEvent('click', { bubbles: true, cancelable: true }));
check('Tab khác Từ chối: bấm CTA ở tab này không gửi GooglePlayClick', calls(w2, 'trackCustom', 'GooglePlayClick').length === 1);
const w3 = r3.dom.window;
otherTabWrites(w3, { v: 1, choice: 'granted', ts: Date.now() });
check('Tab khác Đồng ý: tab này tải Pixel, PageView 1 lần', typeof w3.fbq === 'function' && calls(w3, 'track', 'PageView').length === 1);
otherTabWrites(w3, null);
check('Lựa chọn bị xóa ở tab khác: tab này revoke và hiện lại banner', calls(w3, 'consent').some((a) => a[1] === 'revoke') && !w3.document.getElementById('cnfi-consent').hidden && w3.CNFIConsent.choice() === null);

console.log(results.join('\n'));
console.log(`\nScript errors in jsdom (CDN libraries are not loaded here): ${[...new Set(errors)].slice(0, 5).join(' | ') || 'none'}`);
console.log(`\n${results.length - failures}/${results.length} PASS`);
process.exit(failures ? 1 : 0);
