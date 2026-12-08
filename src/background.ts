import { judgeReply } from './core/encounter';
import { JEV_ENDPOINT, JEV_TIMEOUT_MS, buildJudgeBody, parseJudgeReply } from './core/jev';
import type { ExtMessage, JudgeReply, RoomReply } from './messages';

/**
 * 바깥 페이지가 알려 준 방 id를 탭마다 기억했다가 채팅 프레임에 전달합니다.
 * 서비스 워커는 언제든 잠들 수 있으므로 기억은 chrome.storage.session에 둡니다.
 *
 * 채팅 프레임과 바깥 페이지의 주사위 판 사이 메시지도 여기서 같은 탭 안으로 전해 줍니다.
 * 받은 쪽의 답을 그대로 보낸 쪽에 돌려줍니다.
 *
 * 인카운터가 켜져 있으면 판단 모델(jev)을 부르는 일도 여기서 합니다. 익스텐션이 바깥으로 보내는 요청은 이것 하나뿐이고,
 * 유저가 팝업에서 스위치를 켜고 자기 키를 넣었을 때만 나갑니다.
 */
const tabKey = (tabId: number) => `tab:${tabId}`;

/** 팝업이 쓰는 설정. 스위치의 기본값은 꺼짐입니다. */
const ENCOUNTER_ENABLED_KEY = 'encounter-enabled';
const ENCOUNTER_KEY_KEY = 'encounter-key';
/** 마지막 판단 요청이 어떻게 끝났는지. 팝업이 읽어 키가 틀렸는지, 방금 답변을 무엇으로 봤는지 알려 줍니다. */
const ENCOUNTER_STATUS_KEY = 'encounter-status';

/** 캐릭터의 답변 하나를 판단 모델에 보내 승부처인지 묻습니다. 늦거나 실패하면 조용히 포기합니다. */
async function judge(text: string): Promise<JudgeReply> {
  const items = await chrome.storage.local.get([ENCOUNTER_ENABLED_KEY, ENCOUNTER_KEY_KEY]);
  const key = typeof items[ENCOUNTER_KEY_KEY] === 'string' ? (items[ENCOUNTER_KEY_KEY] as string).trim() : '';
  if (items[ENCOUNTER_ENABLED_KEY] !== true || key === '') return { ok: false, reason: 'off' };

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), JEV_TIMEOUT_MS);
  let reply: JudgeReply;
  try {
    const response = await fetch(JEV_ENDPOINT, {
      method: 'POST',
      headers: { Authorization: 'Bearer ' + key, 'Content-Type': 'application/json' },
      body: buildJudgeBody(text),
      signal: controller.signal,
    });
    if (response.status === 401 || response.status === 403) reply = { ok: false, reason: 'key' };
    else if (!response.ok) reply = { ok: false, reason: 'error' };
    else {
      const scores = parseJudgeReply(await response.json());
      reply = scores ? { ok: true, scores } : { ok: false, reason: 'error' };
    }
  } catch {
    reply = { ok: false, reason: controller.signal.aborted ? 'timeout' : 'error' };
  } finally {
    clearTimeout(timer);
  }
  // 팝업이 "마지막 판단"을 보여 줄 수 있게 결과만 적어 둡니다. 보낸 글은 어디에도 남기지 않습니다.
  const judged = reply.ok ? judgeReply(reply.scores) : null;
  const status = reply.ok ? { result: 'ok', verdict: judged?.kind ?? 'none', level: judged?.level } : { result: reply.reason };
  void chrome.storage.local.set({ [ENCOUNTER_STATUS_KEY]: { at: Date.now(), ...status } });
  return reply;
}

/** 그 탭에서 바깥 페이지가 알려 준 방 id. 제타 대화방이 아니거나 모르면 null입니다. */
async function roomOfTab(tabId: number): Promise<string | null> {
  const items = await chrome.storage.session.get(tabKey(tabId));
  const roomId = items[tabKey(tabId)];
  return typeof roomId === 'string' && roomId !== '' ? roomId : null;
}

chrome.runtime.onMessage.addListener((message: ExtMessage, sender, sendResponse) => {
  // 팝업은 탭 안에 있지 않으므로 sender.tab이 없습니다. 익스텐션 자신의 페이지가 보낸 것만 받습니다.
  if (message.type === 'get-tab-room') {
    if (sender.id !== chrome.runtime.id) return;
    roomOfTab(message.tabId).then(
      (roomId) => sendResponse({ roomId } satisfies RoomReply),
      () => sendResponse({ roomId: null } satisfies RoomReply),
    );
    return true;
  }

  const tabId = sender.tab?.id;
  if (tabId === undefined) return;

  if (message.type === 'encounter-judge') {
    judge(message.text).then(sendResponse, () => sendResponse({ ok: false, reason: 'error' } satisfies JudgeReply));
    return true;
  }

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
