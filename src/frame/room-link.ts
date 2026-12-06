import type { ExtMessage, RoomReply } from '../messages';

/**
 * 채팅 프레임은 교차 출처 iframe이라 바깥 페이지 주소를 읽을 수 없습니다.
 * 바깥 페이지 스크립트(src/page/main.ts)가 읽은 방 id를 백그라운드를 거쳐 받습니다.
 * 시작할 때 한 번 물어보고, 그 뒤로는 바뀔 때마다 백그라운드가 알려 줍니다.
 */
export function watchRoomId(onRoom: (roomId: string | null) => void): void {
  let heardPush = false;
  try {
    chrome.runtime.onMessage.addListener((message: ExtMessage) => {
      if (message?.type !== 'room') return;
      heardPush = true;
      onRoom(message.roomId);
    });
    const ask: ExtMessage = { type: 'get-room' };
    chrome.runtime
      .sendMessage(ask)
      .then((reply: RoomReply | undefined) => {
        if (!heardPush) onRoom(reply?.roomId ?? null);
      })
      .catch(() => {});
  } catch {
    onRoom(null);
  }
}
