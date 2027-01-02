/**
 * @Author: VU Anh Tuan
 * @Date:   2027-01-01 23:40:51
 * @Email:  anh-tuan.vu@outlook.com
 * @Last Modified by:   VU Anh Tuan
 * @Last Modified time: 2027-01-02 16:21:08
 */
// ==UserScript==
// @name         truyennhaminh / hoamattroi - Remove popups
// @namespace    https://violentmonkey.github.io/
// @version      1.3.0
// @description  Ẩn popup Shopee và TikTok Shop chèn vào lúc đang đọc, và giữ cho trang cuộn được
// @match        https://truyennhaminh.io.vn/*
// @match        https://hoamattroi.site/*
// @run-at       document-start
// @grant        none
// ==/UserScript==

(() => {
  "use strict";

  const DEBUG = false; // đổi thành true để xem log trong Console
  const log = (...a) => DEBUG && console.log("[popup-remover]", ...a);

  // Popup Shopee (class ndt-popup*) và popup TikTok Shop
  const POPUP =
    '[class*="ndt-popup"], #tiktok-popup-overlay, #tiktok_continue_btn';
  const LOCK_CLASSES = ["modal-open", "overflow-hidden", "no-scroll"];

  // CSS chèn sớm: popup bị ẩn ngay khi vừa được JS của site tạo ra
  const style = document.createElement("style");
  style.textContent = `
    ${POPUP} { display: none !important; pointer-events: none !important; }
    html, body {
      overflow: visible !important;
      overflow-y: auto !important;
      position: static !important;
    }
  `;
  (document.head || document.documentElement).appendChild(style);

  // Dọn hẳn popup khỏi DOM và gỡ các kiểu khoá cuộn của trang
  const purge = () => {
    document.querySelectorAll(POPUP).forEach((el) => {
      el.remove();
      log("removed:", el);
    });
    const body = document.body;
    if (!body) return;
    body.style.setProperty("overflow", "auto", "important");
    LOCK_CLASSES.forEach((c) => {
      if (body.classList.contains(c)) body.classList.remove(c);
    });
  };

  // Debounce + giới hạn số lần quét để không bao giờ treo trình duyệt
  let timer;
  let runs = 0;
  const schedule = () => {
    if (runs > 200) return;
    clearTimeout(timer);
    timer = setTimeout(() => {
      runs++;
      purge();
    }, 150);
  };

  // Popup được chèn vào lúc đang đọc, nên theo dõi DOM
  new MutationObserver(schedule).observe(document.documentElement, {
    childList: true,
    subtree: true,
  });
  document.addEventListener("DOMContentLoaded", schedule);
})();
