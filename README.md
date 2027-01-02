# Novel Reader Userscripts

A small collection of userscripts that remove intrusive affiliate popups and invisible click-trap overlays from a few Vietnamese online-novel sites, so chapters can be read without being redirected to ad pages.

## Scripts

| Script                  | Sites                                                                               | What it does                                                                                                                                                                   |
| ----------------------- | ----------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `vivutruyen.user.js`    | `vivutruyen.net`, `vivutruyen2.net`, `yeutruyen.me`                                 | Removes the Shopee/Lazada popups and the invisible link overlay, reveals the chapter text, and removes the scroll lock.                                                        |
| `tinhthu.user.js`       | `tinhthu.site`                                                                      | Hides the affiliate modal, the transparent click-catching overlay and the "content locked" box, and makes the chapter visible.                                                 |
| `comong.user.js`        | `comong.site`, `comong2.site`, `hongtruyenhot.site`, `nangtho.site`, `tinhvan.site` | Hides the Shopee popup and the transparent full-screen overlays that open ads on any click.                                                                                    |
| `nhatruyenhay.user.js`  | `nhatruyenhay.com`, `bachngoclau.com`                                               | Hides the Shopee ad modal (Bootstrap modal and its backdrop), restores page scrolling, and blocks ad tabs opened through `window.open` or `a.click()`.                         |
| `daotruyen.user.js`     | `daotruyen.me`                                                                      | Shows the chapter text that the site's API already delivered but the interface holds back behind an ad block, and blocks the ad tabs that open on click.                       |
| `truyennhaminh.user.js` | `truyennhaminh.io.vn`, `hoamattroi.site`                                            | Hides the Shopee and TikTok Shop popups that the sites inject while you are reading (the TikTok one is titled "Đang đọc dở chương truyện?"), and keeps page scrolling enabled. |

## Requirements

A userscript manager installed in your browser:

- **Chrome / Edge / Firefox:** [Violentmonkey](https://violentmonkey.github.io/) or Tampermonkey
- **Safari (macOS / iOS):** [Userscripts](https://github.com/quoid/userscripts) (Violentmonkey has no Safari version)

## Installation

1. Install a userscript manager from the list above.
2. Open the script you want in this repository and click **Raw**. If the file name ends with `.user.js`, your userscript manager will offer to install it.
   Otherwise, create a new script in the manager and paste the file's contents.
3. Reload the novel site. The popup should no longer appear.

Raw links follow this pattern:

```
https://raw.githubusercontent.com/vuanhtuan1012/user-scripts/HEAD/<script-name>.user.js
```

To get all scripts locally:

```bash
git clone https://github.com/vuanhtuan1012/user-scripts.git
```

### Safari notes

1. Install **Userscripts** from the App Store and enable it in _Settings > Safari > Extensions_. Allow it on the sites you want.
2. Choose the folder where the extension stores scripts, then add the script files there (or paste them into the extension's editor).
3. `@run-at document-start` is less reliable on Safari, so a popup may flash briefly before being hidden.
4. `comong.user.js` uses the CSS `:has()` selector, which needs Safari 15.4 or later.

## Usage

There is nothing to configure. Once installed, the scripts run automatically on their matching sites.

The `vivutruyen` script has a debug switch at the top of the file:

```js
const DEBUG = false; // set to true to log every hidden element to the console
```

Set it to `true`, reload the page and open the browser console to see which elements were hidden.

## How it works

- **CSS injected at `document-start`.** Known popups and overlays are hidden with `display: none !important` before they can render. `!important` also beats inline styles and framework classes, even if the site re-adds the elements later. `tinhthu` and `comong` rely on CSS only.
- **MutationObserver (`vivutruyen` only).** Popups on that site are inserted after the page loads, so the script watches the DOM and hides affiliate image popups (links to Shopee/Lazada wrapped around an image, inside a fixed overlay).
- **Scroll unlock.** Classes such as `wppg-locked` and `uk-modal-page`, which freeze page scrolling, are removed. The script only removes a class when it is actually present, to avoid triggering its own observer in an endless loop.
- **Reveal hidden chapter text.** Some sites ship the full chapter in the HTML and only hide it with CSS. The scripts force the chapter container to be visible.

## Troubleshooting

- **The popup is still shown.** The site may have renamed the element. Open DevTools, inspect the popup, and update the selector in the script (see below).
- **The page does not scroll.** Check `document.body.className` for a new "locked" class and add it to the unlock list in the script.
- **The chapter is cut off or blank.** See [Limitations](#limitations).
- **The tab freezes.** Disable the script and [open an issue](https://github.com/vuanhtuan1012/user-scripts/issues) with the site URL. Scripts here are written to avoid observer loops, but a site change can still cause unexpected behavior.

## Adding support for a new site

1. Open a chapter page while the popup is visible and run this in the console to list large floating elements:

   ```js
   [...document.querySelectorAll("body *")]
     .filter((e) => {
       const cs = getComputedStyle(e);
       const r = e.getBoundingClientRect();
       return (
         ["fixed", "absolute"].includes(cs.position) &&
         cs.display !== "none" &&
         r.width >= innerWidth * 0.5 &&
         r.height >= innerHeight * 0.3
       );
     })
     .map((e) => ({
       tag: e.tagName,
       id: e.id,
       cls: String(e.className).slice(0, 80),
       z: getComputedStyle(e).zIndex,
     }));
   ```

2. Prefer exact `id` or class selectors over text matching. Text-based detection can hide real content by accident.
3. Create a new script with the site's `@match`, inject a `<style>` that hides the elements, and keep it CSS-only if possible.
4. If the chapter text is hidden, compare `document.body.textContent.length` with `document.body.innerText.length`. A large gap means the text is in the DOM and only hidden by CSS.

## Limitations

- These scripts only change what the browser displays. If a site withholds part of a chapter on the server until an ad is clicked, no userscript can recover it.
- Selectors are based on each site's current markup and may break when the site changes.
- Only the sites listed above are supported.

## Disclaimer

These scripts are provided for personal use, as a convenience against intrusive overlays and misleading click traps. Many free reading sites depend on advertising or affiliate revenue, so use them at your own discretion. The author is not affiliated with any of the sites listed.
