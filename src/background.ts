import type { ExtMessage, RoomReply } from './messages';

/**
 * 바깥 페이지가 알려 준 방 id를 탭마다 기억했다가 채팅 프레임에 전달합니다.
 * 서비스 워커는 언제든 잠들 수 있으므로 기억은 chrome.storage.session에 둡니다.
 *
 * 채팅 프레임과 바깥 페이지의 주사위 판 사이 메시지도 여기서 같은 탭 안으로 전해 줍니다.
 * 받은 쪽의 답을 그대로 보낸 쪽에 돌려줍니다.
 */
const tabKey = (tabId: number) => `tab:${tabId}`;

chrome.runtime.onMessage.addListener((message: ExtMessage, sender, sendResponse) => {
  const tabId = sender.tab?.id;
  if (tabId === undefined) return;

  if (message.type === 'room-changed') {
    void chrome.storage.session.set({ [tabKey(tabId)]: message.roomId });
    const push: ExtMessage = { type: 'room', roomId: message.roomId };
    chrome.tabs.sendMessage(tabId, push).catch(() => {
      // 아직 프레임 스크립트가 없으면, 프레임이 시작할 때 get-room으로 물어봅니다.
    });
    return;
  }

  if (message.type === 'get-room') {
    chrome.storage.session
      .get(tabKey(tabId))
      .then((items) => {
        const reply: RoomReply = { roomId: (items[tabKey(tabId)] as string | null | undefined) ?? null };
        sendResponse(reply);
      })
      .catch(() => sendResponse({ roomId: null } satisfies RoomReply));
    return true; // 비동기로 답합니다.
  }

  // 프레임 → 판: 바깥 페이지(탭의 맨 위 프레임)에만 보냅니다.
  if (message.type.startsWith('dice-')) {
    chrome.tabs.sendMessage(tabId, message, { frameId: 0 }).then(sendResponse, () => sendResponse(undefined));
    return true;
  }
  // 판 → 프레임: 채팅 프레임이 몇 번째 프레임인지 모르므로 탭 전체에 보내고, 프레임 스크립트만 답합니다.
  if (message.type.startsWith('stage-')) {
    chrome.tabs.sendMessage(tabId, message).then(sendResponse, () => sendResponse(undefined));
    return true;
  }
});

chrome.tabs.onRemoved.addListener((tabId) => {
  void chrome.storage.session.remove(tabKey(tabId));
});
