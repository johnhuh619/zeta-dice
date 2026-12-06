"use strict";
(() => {
  // src/background.ts
  var tabKey = (tabId) => `tab:${tabId}`;
  chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
    const tabId = sender.tab?.id;
    if (tabId === void 0) return;
    if (message.type === "room-changed") {
      void chrome.storage.session.set({ [tabKey(tabId)]: message.roomId });
      const push = { type: "room", roomId: message.roomId };
      chrome.tabs.sendMessage(tabId, push).catch(() => {
      });
      return;
    }
    if (message.type === "get-room") {
      chrome.storage.session.get(tabKey(tabId)).then((items) => {
        const reply = { roomId: items[tabKey(tabId)] ?? null };
        sendResponse(reply);
      }).catch(() => sendResponse({ roomId: null }));
      return true;
    }
  });
  chrome.tabs.onRemoved.addListener((tabId) => {
    void chrome.storage.session.remove(tabKey(tabId));
  });
})();
