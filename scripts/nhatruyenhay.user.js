/**
 * @Author: VU Anh Tuan
 * @Date:   2026-12-28 18:38:37
 * @Email:  anh-tuan.vu@outlook.com
 * @Last Modified by:   VU Anh Tuan
 * @Last Modified time: 2026-12-28 18:38:47
 */
// ==UserScript==
// @name         nhatruyenhay / bachngoclau - Remove ad modal
// @namespace    https://violentmonkey.github.io/
// @version      1.2.0
// @description  Ẩn popup quảng cáo Shopee, gỡ khoá cuộn và chặn tab quảng cáo mở khi click
// @match        https://nhatruyenhay.com/*
// @match        https://bachngoclau.com/*
// @run-at       document-start
// @grant        none
// ==/UserScript==

(() => {
  'use strict';

  const isAd = (u) => /shopee\.|lazada\.|shope\.ee/i.test(String(u));

  // Chặn tab quảng cáo mở bằng window.open
  const realOpen = window.open;
  window.open = function (url, ...rest) {
    if (isAd(url)) { console.debug('[ad-modal] blocked window.open', url); return null; }
    return realOpen.call(this, url, ...rest);
  };

  // Chặn tab quảng cáo mở bằng a.click() do script gọi
  // (click thật của người dùng không đi qua hàm này)
  const realClick = HTMLAnchorElement.prototype.click;
  HTMLAnchorElement.prototype.click = function (...args) {
    if (isAd(this.href)) { console.debug('[ad-modal] blocked a.click', this.href); return; }
    return realClick.apply(this, args);
  };

  const style = document.createElement('style');
  style.textContent = `
    /* Popup quảng cáo (modal Bootstrap chứa link Shopee/Lazada) và lớp nền mờ */
    #staticBackdrop,
    .modal:has(a[href*="shopee."]),
    .modal:has(a[href*="lazada."]),
    .modal-backdrop {
      display: none !important;
      pointer-events: none !important;
    }

    /* Bootstrap khoá cuộn bằng body.modal-open + style inline khi mở modal */
    html, body { overflow: visible !important; overflow-y: auto !important; }
    body.modal-open { padding-right: 0 !important; }
  `;
  document.documentElement.appendChild(style);
})();