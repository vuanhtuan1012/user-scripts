/**
 * @Author: VU Anh Tuan
 * @Date:   2026-12-20 08:31:17
 * @Email:  anh-tuan.vu@outlook.com
 * @Last Modified by:   VU Anh Tuan
 * @Last Modified time: 2026-12-21 15:51:49
 */
// ==UserScript==
// @name         vivutruyen - Remove popups & unlock chapter
// @namespace    https://violentmonkey.github.io/
// @version      7.1.0
// @description  Xoá popup quảng cáo/affiliate, hiện nội dung chương và gỡ khoá cuộn trên vivutruyen
// @match        https://vivutruyen.net/*
// @match        https://vivutruyen2.net/*
// @match        https://yeutruyen.me/*
// @run-at       document-start
// @grant        none
// ==/UserScript==

(() => {
  'use strict';

  const DEBUG = false;
  const log = (...a) => DEBUG && console.log('[vivutruyen-unlock]', ...a);

  const KNOWN = '[id^="chuong_"][id$="_popup_content"], #fbwv-overlay, #invisible-link';
  const LOCK_CLASSES = ['uk-modal-page', 'wppg-locked'];
  const AFFILIATE = 'a[href*="shopee."], a[href*="lazada."]';

  const style = document.createElement('style');
  style.textContent = `
    ${KNOWN} { display: none !important; pointer-events: none !important; }
    article .reading { display: block !important; visibility: visible !important; }
    html, body, html.wppg-locked, body.wppg-locked {
      overflow: visible !important;
      overflow-y: auto !important;
      position: static !important;
      touch-action: auto !important;
      overscroll-behavior: auto !important;
    }
    [data-vvt-hidden] { display: none !important; }
  `;
  document.documentElement.appendChild(style);

  // Chỉ gỡ class khi nó đang có. remove() trên class không tồn tại vẫn ghi lại
  // thuộc tính, và sẽ kích hoạt lại chính observer này (nguyên nhân gây freeze).
  const unlockScroll = () => {
    [document.documentElement, document.body].forEach((el) => {
      if (!el) return;
      LOCK_CLASSES.forEach((c) => {
        if (el.classList.contains(c)) el.classList.remove(c);
      });
    });
  };

  const overlayRoot = (a) => {
    let root = null;
    for (let n = a; n && n !== document.body && n !== document.documentElement; n = n.parentElement) {
      if (getComputedStyle(n).position === 'fixed') root = n;
    }
    return root || a;
  };

  const hide = (el) => {
    if (el.hasAttribute('data-vvt-hidden')) return;
    el.setAttribute('data-vvt-hidden', '1');
    log('hidden:', el);
  };

  const scan = () => {
    document.querySelectorAll(KNOWN).forEach((el) => el.remove());

    document.querySelectorAll(AFFILIATE).forEach((a) => {
      if (a.hasAttribute('data-vvt-hidden')) return;
      const img = a.querySelector('img');
      if (!img) return;
      const root = overlayRoot(a);
      if (/popup/i.test(img.alt || '') || root !== a) hide(root);
    });

    unlockScroll();
  };

  // Debounce + giới hạn số lần quét để không bao giờ treo trình duyệt
  let timer;
  let runs = 0;
  const schedule = () => {
    if (runs > 200) return;
    clearTimeout(timer);
    timer = setTimeout(() => { runs++; scan(); }, 150);
  };

  new MutationObserver(schedule).observe(document.documentElement, {
    childList: true,
    subtree: true,
  });

  // Theo dõi class của <html>/<body>; unlockScroll không còn tự kích hoạt lại chính nó
  const classObserver = new MutationObserver(unlockScroll);
  const watchClass = (el) =>
    el && classObserver.observe(el, { attributes: true, attributeFilter: ['class'] });

  watchClass(document.documentElement);
  document.addEventListener('DOMContentLoaded', () => {
    watchClass(document.body);
    schedule();
  });
  window.addEventListener('load', schedule);
})();