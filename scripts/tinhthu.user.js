/**
 * @Author: VU Anh Tuan
 * @Date:   2026-12-26 15:08:30
 * @Email:  anh-tuan.vu@outlook.com
 * @Last Modified by:   VU Anh Tuan
 * @Last Modified time: 2026-12-26 15:08:37
 */
// ==UserScript==
// @name         tinhthu.site - Remove affiliate modal
// @namespace    https://violentmonkey.github.io/
// @version      2.1.0
// @description  Ẩn popup Shopee, lớp phủ click ẩn, hiện nội dung chương và gỡ khoá cuộn
// @match        https://tinhthu.site/*
// @run-at       document-start
// @grant        none
// ==/UserScript==

(() => {
  'use strict';

  const style = document.createElement('style');
  style.textContent = `
    /* Popup Shopee, lớp phủ trong suốt bắt click, và khối "Nội dung đang bị khóa" */
    #affiliate-modal, #invisible-overlay, #locked-message {
      display: none !important;
      pointer-events: none !important;
    }

    /* Nội dung chương: site giấu bằng class "hidden" cho tới khi bạn click link */
    #chapter-content { display: block !important; visibility: visible !important; }

    /* Gỡ khoá cuộn do popup gây ra */
    html, body { overflow: visible !important; overflow-y: auto !important; }
  `;
  document.documentElement.appendChild(style);
})();