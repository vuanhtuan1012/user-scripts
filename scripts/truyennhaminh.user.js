/**
 * @Author: VU Anh Tuan
 * @Date:   2027-01-01 23:40:51
 * @Email:  anh-tuan.vu@outlook.com
 * @Last Modified by:   VU Anh Tuan
 * @Last Modified time: 2027-01-01 23:41:46
 */
// ==UserScript==
// @name         TruyenNhaMinh - All-in-One Popup Blocker
// @namespace    http://tampermonkey.net/
// @version      1.2
// @description  Chặn popup Shopee (ndt-popup-overlay), TikTok (#tiktok-popup-overlay) và giữ cuộn trang trên truyennhaminh.io.vn
// @match        https://truyennhaminh.io.vn/*
// @match        https://hoamattroi.site/*
// @run-at       document-start
// @grant        GM_addStyle
// ==/UserScript==

(function () {
  "use strict";

  const BLOCKED_SELECTORS = [
    "div.ndt-popup-overlay",
    '[class*="ndt-popup"]',
    "#tiktok-popup-overlay",
    "#tiktok_continue_btn",
  ];

  const css = `
        /* Popup Shopee & TikTok */
        ${BLOCKED_SELECTORS.join(",\n        ")} {
            display: none !important;
            visibility: hidden !important;
            opacity: 0 !important;
            pointer-events: none !important;
        }

        /* Đảm bảo trang luôn cuộn được */
        html, body {
            overflow: auto !important;
            position: static !important;
        }
    `;

  if (typeof GM_addStyle !== "undefined") {
    GM_addStyle(css);
  } else {
    const style = document.createElement("style");
    style.textContent = css;
    (document.head || document.documentElement).appendChild(style);
  }

  const purge = () => {
    for (const sel of BLOCKED_SELECTORS) {
      document.querySelectorAll(sel).forEach((el) => el.remove());
    }
    if (document.body) {
      document.body.style.setProperty("overflow", "auto", "important");
      document.body.classList.remove(
        "modal-open",
        "overflow-hidden",
        "no-scroll",
      );
    }
  };

  const observer = new MutationObserver((mutations) => {
    for (const m of mutations) {
      for (const node of m.addedNodes) {
        if (node.nodeType !== 1) continue;
        if (
          BLOCKED_SELECTORS.some(
            (sel) => node.matches?.(sel) || node.querySelector?.(sel),
          )
        ) {
          purge();
          return;
        }
      }
    }
  });

  const start = () => {
    purge();
    if (document.body) {
      observer.observe(document.body, { childList: true, subtree: true });
    }
  };

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", start, { once: true });
  } else {
    start();
  }
})();
