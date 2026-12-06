import { parseRoomId } from '../core/room-id';
import type { ExtMessage } from '../messages';

/**
 * 바깥 페이지(https://zeta-ai.io/...)에서 도는 콘텐츠 스크립트입니다.
 * 주소에서 방 id를 읽어 백그라운드에 알립니다. 제타는 새로고침 없이 주소를 바꾸므로
 * 1초마다 주소를 확인하고, 뒤로 가기(popstate)에도 확인합니다.
 */
const CHECK_INTERVAL_MS = 1000;

let lastReported: string | null | undefined;

function report(): void {
  const roomId = parseRoomId(location.href);
  if (roomId === lastReported) return;
  lastReported = roomId;
  const message: ExtMessage = { type: 'room-changed', roomId };
  try {
    chrome.runtime.sendMessage(message).catch(() => {
      lastReported = undefined; // 다음 확인 때 다시 보냅니다.
    });
  } catch {
    // 익스텐션이 다시 로드되어 연결이 끊겼습니다. 새로고침하면 다시 붙습니다.
  }
}

report();
setInterval(report, CHECK_INTERVAL_MS);
addEventListener('popstate', report);
