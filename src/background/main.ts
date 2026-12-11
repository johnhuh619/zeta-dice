import { ROUTES, isMessageType, type ExtMessage, type JudgeReply, type MessageOf, type MessageType, type Protocol, type ThemePickReply } from '../contract/messages';
import { tabKey, tabTitleKey } from '../contract/storage-keys';
import { answer, type Answer } from '../shared/bridge';
import { judge } from './judges';
import { pickTheme } from './theme-pick';

/**
 * 바깥 페이지가 알려 준 방 id를 탭마다 기억했다가 채팅 프레임에 전달합니다.
 * 서비스 워커는 언제든 잠들 수 있으므로 기억은 chrome.storage.session에 둡니다.
 *
 * 채팅 프레임과 바깥 페이지의 주사위 판 사이 메시지도 여기서 같은 탭 안으로 전해 줍니다.
 * 어디로 전할지는 메시지 계약의 길 표(contract/messages.ts의 ROUTES)를 보고 정하고, 받은 쪽의 답을 그대로 보낸 쪽에 돌려줍니다.
 *
 * 프레임이 부탁한 인카운터 판단은 판단 공급자(judges/)에게 넘기고, 그 판단(종류와 세기)을 돌려줍니다.
 * 프레임이 부탁한 테마 고르기는 theme-pick.ts가 맡습니다. 바깥 페이지가 알려 준 방 제목은 탭마다 기억해 두었다가 그때 씁니다.
 *
 * 익스텐션이 바깥으로 보내는 요청은 둘입니다.
 *   - 제타의 공개 플롯 API(api.zeta-ai.io): 테마를 자동으로 고를 때 플롯 id나 방 제목으로 플롯의 공개 정보를 읽습니다. 대화 내용은 싣지 않습니다.
 *   - 판단 모델 jev(api.typesafe.ai): 유저가 팝업에서 자기 키를 넣었거나 체험용 키를 켰을 때만 나갑니다.
 *     인카운터는 캐릭터의 마지막 답변 글을, 테마는 플롯의 공개 정보를 보냅니다.
 * 키가 없으면 인카운터와 테마 모두 기기 안의 규칙으로 고르므로 jev로는 아무것도 나가지 않습니다.
 */

/** 그 탭에서 바깥 페이지가 알려 준 방 id. 제타 대화방이 아니거나 모르면 null입니다. */
async function roomOfTab(tabId: number): Promise<string | null> {
  const items = await chrome.storage.session.get(tabKey(tabId));
  const roomId = items[tabKey(tabId)];
  return typeof roomId === 'string' && roomId !== '' ? roomId : null;
}

/** 백그라운드가 받는 메시지의 이름들 */
type ToBackground = { [K in MessageType]: Protocol[K]['to'] extends 'background' ? K : never }[MessageType];

/**
 * 백그라운드가 받는 메시지마다의 처리기. 계약에 백그라운드로 오는 메시지를 더하면 여기에 처리기를 적어야 컴파일됩니다.
 * tabId는 보낸 탭입니다. 팝업이 보낸 것에는 없습니다.
 */
const handlers: { [K in ToBackground]: (message: MessageOf<K>, tabId: number | undefined) => Answer<K> } = {
  'room-changed'(message, tabId) {
    if (tabId === undefined) return;
    void chrome.storage.session.set({ [tabKey(tabId)]: message.roomId });
    const push: MessageOf<'room'> = { type: 'room', roomId: message.roomId };
    chrome.tabs.sendMessage(tabId, push).catch(() => {
      // 아직 프레임 스크립트가 없으면, 프레임이 시작할 때 get-room으로 물어봅니다.
    });
  },
  'room-title'(message, tabId) {
    if (tabId === undefined || typeof message.roomId !== 'string' || typeof message.title !== 'string') return;
    void chrome.storage.session.set({ [tabTitleKey(tabId)]: { roomId: message.roomId, title: message.title.slice(0, 100) } });
  },
  'get-room'(_message, tabId) {
    if (tabId === undefined) return { roomId: null };
    return chrome.storage.session
      .get(tabKey(tabId))
      .then((items) => ({ roomId: (items[tabKey(tabId)] as string | null | undefined) ?? null }))
      .catch(() => ({ roomId: null }));
  },
  'get-tab-room'(message) {
    return roomOfTab(message.tabId).then(
      (roomId) => ({ roomId }),
      () => ({ roomId: null }),
    );
  },
  'encounter-judge'(message) {
    return judge(message.text).catch((): JudgeReply => ({ ok: false, reason: 'error' }));
  },
  'theme-pick'(message, tabId) {
    return pickTheme(message, tabId).catch((): ThemePickReply => ({ ok: false, reason: 'error' }));
  },
};

chrome.runtime.onMessage.addListener((message: ExtMessage | undefined, sender, sendResponse) => {
  const type = message?.type;
  if (!message || !isMessageType(type)) return;
  const route = ROUTES[type];

  // 보낸 쪽을 확인합니다. 팝업은 탭 안에 있지 않으므로 sender.tab이 없고, 익스텐션 자신의 페이지가 보낸 것만 받습니다.
  // 탭 안의 콘텐츠 스크립트(바깥 페이지, 채팅 프레임)가 보내는 것은 보낸 탭이 있어야 합니다.
  // 백그라운드가 보내는 메시지(room)가 거꾸로 오면 받지 않습니다.
  if (route.from === 'background') return;
  if (route.from === 'popup' && sender.id !== chrome.runtime.id) return;
  const tabId = sender.tab?.id;
  if (route.from !== 'popup' && tabId === undefined) return;

  if (route.to === 'background') {
    const handle = handlers[type as ToBackground] as (message: ExtMessage, tabId: number | undefined) => unknown;
    return answer(handle(message, tabId), sendResponse);
  }
  if (tabId === undefined) return;

  // 프레임 → 판: 바깥 페이지(탭의 맨 위 프레임)에만 보냅니다.
  if (route.to === 'page') {
    chrome.tabs.sendMessage(tabId, message, { frameId: 0 }).then(sendResponse, () => sendResponse(undefined));
    return true;
  }
  // 판 → 프레임: 채팅 프레임이 몇 번째 프레임인지 모르므로 탭 전체에 보내고, 프레임 스크립트만 답합니다.
  if (route.to === 'frame') {
    chrome.tabs.sendMessage(tabId, message).then(sendResponse, () => sendResponse(undefined));
    return true;
  }
});

chrome.tabs.onRemoved.addListener((tabId) => {
  void chrome.storage.session.remove([tabKey(tabId), tabTitleKey(tabId)]);
});
