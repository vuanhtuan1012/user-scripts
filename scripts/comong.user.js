/**
 * @Author: VU Anh Tuan
 * @Date:   2026-12-27 00:44:28
 * @Email:  anh-tuan.vu@outlook.com
 * @Last Modified by:   VU Anh Tuan
 * @Last Modified time: 2027-01-02 18:22:07
 */
// ==UserScript==
// @name         comong.site - Remove Shopee popup & click overlays
// @namespace    https://violentmonkey.github.io/
// @version      1.0.0
// @description  Ẩn popup Shopee và các lớp phủ trong suốt bắt click
// @match        https://comong.site/*
// @match        https://comong2.site/*
// @match        https://hongtruyenhot.site/*
// @match        https://nangtho.site/*
// @match        https://tinhvan.site/*
// @run-at       document-start
// @grant        none
// ==/UserScript==

(() => {
  "use strict";

  const style = document.createElement("style");
  style.textContent = `
    /* Lớp phủ trong suốt bắt click (comong: overlay-aff-N; hongtruyenhot: #overlay) */
    .overlay-aff, [id^="overlay-aff-"], #overlay {
      display: none !important;
      pointer-events: none !important;
    }

    /* Popup Shopee: dạng ảnh/link (.popup_redirect-point) và dạng chữ */
    .popup:has(.popup_redirect-point),
    .popup:has(#popup-redirect-link),
    .popup:has(a[href*="shopee."]),
    .popup:has(a[href*="lazada."]),
    #popup-redirect-link {
      display: none !important;
      pointer-events: none !important;
    }
  `;
  document.documentElement.appendChild(style);
})();
