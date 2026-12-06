"use strict";
(() => {
  // src/core/room-id.ts
  function parseRoomId(url) {
    let pathname;
    try {
      pathname = new URL(url).pathname;
    } catch {
      return null;
    }
    const match = /^(?:\/[^/]+)?\/rooms\/([^/?#]+)/.exec(pathname);
    if (!match?.[1]) return null;
    try {
      return decodeURIComponent(match[1]);
    } catch {
      return match[1];
    }
  }

  // src/page/main.ts
  var CHECK_INTERVAL_MS = 1e3;
  var lastReported;
  function report() {
    const roomId = parseRoomId(location.href);
    if (roomId === lastReported) return;
    lastReported = roomId;
    const message = { type: "room-changed", roomId };
    try {
      chrome.runtime.sendMessage(message).catch(() => {
        lastReported = void 0;
      });
    } catch {
    }
  }
  report();
  setInterval(report, CHECK_INTERVAL_MS);
  addEventListener("popstate", report);
})();
