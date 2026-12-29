/**
 * @Author: VU Anh Tuan
 * @Date:   2026-12-29 13:11:27
 * @Email:  anh-tuan.vu@outlook.com
 * @Last Modified by:   VU Anh Tuan
 * @Last Modified time: 2026-12-29 13:11:40
 */
// ==UserScript==
// @name         daotruyen.me - Reader helper
// @namespace    https://violentmonkey.github.io/
// @version      1.0.0
// @description  Hiện nội dung chương từ API và chặn tab quảng cáo mở khi click trên daotruyen.me
// @match        https://daotruyen.me/*
// @run-at       document-start
// @grant        none
// ==/UserScript==

(() => {
  'use strict';

  const DEBUG = false; // đổi thành true để xem log trong Console
  const log = (...a) => DEBUG && console.log('[daotruyen]', ...a);
  const warn = (...a) => DEBUG && console.warn('[daotruyen]', ...a);

  // ------------------------------------------------------------------
  // Phần 1: chặn tab quảng cáo. Phải cài trước khi script của site chạy.
  // ------------------------------------------------------------------
  try {
    const crossOrigin = (u) => {
      try { return new URL(String(u), location.href).origin !== location.origin; }
      catch { return true; }
    };

    // Trang đọc truyện không cần mở cửa sổ mới. Trả về đối tượng giả để mã quảng cáo
    // gọi .focus()/.close() không báo lỗi.
    window.open = function (url) {
      warn('blocked window.open', url, new Error().stack);
      return { closed: true, close() {}, focus() {}, blur() {}, postMessage() {},
        document: { write() {}, close() {} }, location: { href: '' } };
    };

    // a.click() do script gọi tới địa chỉ ngoài site (click thật của bạn không đi qua hàm này)
    const realClick = HTMLAnchorElement.prototype.click;
    HTMLAnchorElement.prototype.click = function (...args) {
      if (crossOrigin(this.href)) { warn('blocked a.click', this.href, new Error().stack); return; }
      return realClick.apply(this, args);
    };

    // dispatchEvent(new MouseEvent('click')) lên thẻ <a> ngoài site (click do script tạo)
    const realDispatch = EventTarget.prototype.dispatchEvent;
    EventTarget.prototype.dispatchEvent = function (ev) {
      if (ev && ev.type === 'click' && this instanceof HTMLAnchorElement && crossOrigin(this.href)) {
        warn('blocked dispatchEvent click', this.href, new Error().stack);
        return false;
      }
      return realDispatch.call(this, ev);
    };
  } catch (e) {
    console.error('[daotruyen] ad guard failed', e);
  }

  // ------------------------------------------------------------------
  // Phần 2: hiện chương từ API mà server đã gửi sẵn.
  // ------------------------------------------------------------------
  try {
    const ROUTE = /^\/([^/]+)\/chuong-(\d+)\.html$/; // /<slug>/chuong-<N>.html
    const HOST_ID = 'vvt-chapter';
    const MIN_SITE_TEXT = 2500; // main dài hơn mức này nghĩa là site tự hiện chương rồi
    const MAX_ATTEMPTS = 40;    // 40 lần × 500ms = tối đa 20 giây cho mỗi lượt điều hướng

    const style = document.createElement('style');
    style.textContent = `
      [data-vvt-hidden] { display: none !important; }
      #${HOST_ID} { max-width: 720px; margin: 0 auto; padding: 16px; font-size: 1.1rem; line-height: 1.8; color: inherit; }
      #${HOST_ID} h2 { font-size: 1.3rem; font-weight: 700; margin-bottom: 16px; }
      #${HOST_ID} p { margin: 0 0 1em; text-align: justify; }
    `;
    (document.head || document.documentElement).appendChild(style);

    const cache = new Map();
    const fetchChapter = (slug, n) => {
      const key = `${slug}/${n}`;
      if (!cache.has(key)) {
        cache.set(key, fetch(`/api/public/v2/${slug}/${n}`, {
          credentials: 'same-origin',
          headers: { Accept: 'application/json' },
        })
          .then((r) => (r.ok ? r.json() : Promise.reject(new Error(`HTTP ${r.status}`))))
          .then((j) => (j && j.chapter && j.chapter.paragraph) || '')
          .catch((e) => { cache.delete(key); log('fetch failed', e); return ''; }));
      }
      return cache.get(key);
    };

    // Chuỗi chương có thể là chữ thường hoặc HTML đơn giản; chỉ lấy chữ, không chèn HTML vào trang
    const toParagraphs = (raw) => {
      const withBreaks = String(raw).replace(/<\s*br\s*\/?>/gi, '\n').replace(/<\/p>/gi, '\n');
      const doc = new DOMParser().parseFromString(withBreaks, 'text/html');
      return doc.body.textContent.split(/\n+/).map((s) => s.trim()).filter(Boolean);
    };

    const unhideAll = () =>
      document.querySelectorAll('[data-vvt-hidden]').forEach((e) => e.removeAttribute('data-vvt-hidden'));

    // Chương đã được site tự hiện (sau khi bấm link) thì không chèn thêm để khỏi trùng
    const siteRendered = (main) => {
      const ours = document.getElementById(HOST_ID);
      return main.innerText.length - (ours ? ours.innerText.length : 0) > MIN_SITE_TEXT;
    };

    let busy = false;
    let lastPath = '';

    // Trả về true khi không còn việc phải làm, false khi cần thử lại
    const tick = async () => {
      if (busy) return false;
      const path = location.pathname;
      const m = ROUTE.exec(path);
      const main = document.querySelector('main');
      const ours = document.getElementById(HOST_ID);

      if (!m) { if (ours) ours.remove(); lastPath = ''; return true; } // không phải trang chương
      if (!main) return false;                                         // giao diện chưa dựng xong
      if (siteRendered(main)) { if (ours) ours.remove(); unhideAll(); return true; }
      if (ours && lastPath === path && main.contains(ours)) return true;

      busy = true;
      try {
        const raw = await fetchChapter(m[1], m[2]);
        if (location.pathname !== path) return true; // đã chuyển trang; lượt điều hướng mới sẽ tự chạy lại
        const paragraphs = toParagraphs(raw);
        if (!paragraphs.length) { log('không có nội dung'); return false; }

        const host = document.createElement('div');
        host.id = HOST_ID;
        const h = document.createElement('h2');
        h.textContent = `Chương ${m[2]}`;
        host.appendChild(h);
        paragraphs.forEach((t) => {
          const p = document.createElement('p');
          p.textContent = t;
          host.appendChild(p);
        });

        if (ours) ours.remove();
        const link = main.querySelector('a[href*="shopee."], a[href*="lazada."]');
        const gate = link && link.closest('.w-100');
        if (gate) { gate.before(host); gate.setAttribute('data-vvt-hidden', '1'); }
        else main.prepend(host);

        lastPath = path;
        log('rendered chapter', m[2], paragraphs.length, 'paragraphs');
        return true;
      } finally {
        busy = false;
      }
    };

    // Vòng thử lại có giới hạn: dừng khi xong hoặc hết số lần
    let timer = null;
    let session = 0;
    const stop = () => { clearInterval(timer); timer = null; };
    const start = () => {
      stop();
      const id = ++session;
      let attempts = 0;
      const run = async () => {
        attempts++;
        const done = await tick();
        if (id !== session) return; // đã có lượt điều hướng mới
        if (done || attempts >= MAX_ATTEMPTS) { stop(); log('stopped after', attempts, 'attempt(s)'); }
      };
      timer = setInterval(run, 500);
      run();
    };

    // Chạy lại khi đổi chương (ứng dụng React không tải lại trang)
    ['pushState', 'replaceState'].forEach((fn) => {
      const orig = history[fn];
      history[fn] = function (...args) {
        const ret = orig.apply(this, args);
        window.dispatchEvent(new Event('vvt:navigate'));
        return ret;
      };
    });
    window.addEventListener('vvt:navigate', start);
    window.addEventListener('popstate', start);

    start();
  } catch (e) {
    console.error('[daotruyen] chapter renderer failed', e);
  }
})();