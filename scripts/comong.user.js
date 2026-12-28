/**
 * @Author: VU Anh Tuan
 * @Date:   2026-12-27 00:44:28
 * @Email:  anh-tuan.vu@outlook.com
 * @Last Modified by:   VU Anh Tuan
 * @Last Modified time: 2026-12-28 07:45:13
 */
// ==UserScript==
// @name         comong.site - Remove Shopee popup & click overlays
// @namespace    https://violentmonkey.github.io/
// @version      1.0.0
// @description  Ẩn popup Shopee và các lớp phủ trong suốt bắt click
// @match        https://comong.site/*
// @match        https://comong2.site/*
// @match        https://hongtruyenhot.site/*
// @run-at       document-start
// @grant        none
// ==/UserScript==

(() => {
  'use strict';

  const style = document.createElement('style');
  style.textContent = `
    /* Lớp phủ trong suốt bắt click (overlay-aff-0, -1, -2...) */
    .overlay-aff, [id^="overlay-aff-"] {
      display: none !important;
      pointer-events: none !important;
    }

    /* Popup Shopee: chỉ nhắm vào .popup có chứa link redirect, tránh ẩn nhầm popup khác */
    .popup:has(#popup-redirect-link), #popup-redirect-link {
      display: none !important;
      pointer-events: none !important;
    }
  `;
  document.documentElement.appendChild(style);
})();