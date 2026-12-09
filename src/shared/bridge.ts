import type { AskType, MessageOf, MessageType, ReplyOf, TellType } from '../contract/messages';
import { isMessageType } from '../contract/messages';

/**
 * 맥락 사이 메시지를 보내고 받는 다리입니다. chrome.runtime 메시지를 부르는 곳은 이 파일 하나입니다.
 * 메시지의 모양과 답의 짝은 contract/messages.ts의 표가 정하므로, 부르는 쪽이 답의 타입을 캐스팅하지 않습니다.
 *
 * 연결이 끊기는 경우는 둘입니다.
 *   - 받는 쪽이 없음: 판이나 프레임이 아직 없거나 사라졌습니다. 보내기가 거절됩니다. 나중에 다시 붙을 수 있습니다.
 *   - 익스텐션이 다시 로드됨: 이 스크립트의 chrome API가 바로 던집니다. 새로고침하기 전에는 다시 붙지 않습니다.
 * ask는 둘 다 답이 없는 것(undefined)으로 돌려주고, tell은 받는 쪽이 없을 때만 missed를 부릅니다.
 */

/** 받은 메시지에 돌려줄 수 있는 것. 답이 없는 알림이면 아무것도 돌려주지 않습니다. */
export type Answer<K extends MessageType> = [ReplyOf<K>] extends [void] ? void : ReplyOf<K> | Promise<ReplyOf<K>>;

/** 메시지 이름마다 받는 쪽의 처리기. 이 맥락이 받는 메시지만 적습니다. */
export type Handlers = {
  [K in MessageType]?: (message: MessageOf<K>, sender: chrome.runtime.MessageSender) => Answer<K>;
};

/** 요청을 보내고 답을 기다립니다. 받는 쪽이 없거나, 답하지 않았거나, 연결이 끊겼으면 undefined입니다. 던지지 않습니다. */
export function ask<K extends AskType>(message: MessageOf<K>): Promise<ReplyOf<K> | undefined> {
  try {
    return (chrome.runtime.sendMessage(message) as Promise<ReplyOf<K> | undefined>).catch(() => undefined);
  } catch {
    // 익스텐션이 다시 로드되어 연결이 끊겼습니다.
    return Promise.resolve(undefined);
  }
}

/**
 * 답이 없는 알림을 보냅니다. 던지지 않습니다.
 * 받는 쪽이 없어 보내기가 거절되면 missed를 부릅니다. 익스텐션이 다시 로드되어 끊긴 것은 조용히 넘깁니다.
 */
export function tell<K extends TellType>(message: MessageOf<K>, missed?: () => void): void {
  try {
    chrome.runtime.sendMessage(message).catch(() => missed?.());
  } catch {
    // 익스텐션이 다시 로드되어 연결이 끊겼습니다. 새로고침하면 다시 붙습니다.
  }
}

/**
 * 처리기의 결과를 보낸 쪽에 돌려줍니다. chrome.runtime.onMessage 리스너가 돌려줄 값을 냅니다.
 * Promise면 풀린 뒤에 답하고 true(답을 나중에 줌)를, 값이면 바로 답합니다. 아무것도 없으면 답하지 않습니다.
 * Promise가 거절되면 답이 없는 것(undefined)으로 답합니다.
 */
export function answer(result: unknown, sendResponse: (reply?: unknown) => void): true | undefined {
  if (result instanceof Promise) {
    result.then(sendResponse, () => sendResponse(undefined));
    return true;
  }
  if (result !== undefined) sendResponse(result);
  return undefined;
}

/**
 * 이 맥락이 받는 메시지의 처리기를 답니다. 부를 때마다 리스너를 하나 답니다.
 * 표에 없는 메시지, 모양이 틀린 메시지, 처리기가 없는 메시지는 무시합니다. 리스너를 달지 못하면(chrome API가 없음) false입니다.
 */
export function listen(handlers: Handlers): boolean {
  try {
    chrome.runtime.onMessage.addListener((message: unknown, sender, sendResponse) => {
      const type = (message as { type?: unknown } | null | undefined)?.type;
      if (!isMessageType(type)) return;
      const handle = handlers[type] as ((message: unknown, sender: chrome.runtime.MessageSender) => unknown) | undefined;
      if (typeof handle !== 'function') return;
      return answer(handle(message, sender), sendResponse);
    });
    return true;
  } catch {
    return false;
  }
}
