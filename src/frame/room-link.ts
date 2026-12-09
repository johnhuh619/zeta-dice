import { ask, listen } from '../shared/bridge';

/**
 * 채팅 프레임은 교차 출처 iframe이라 바깥 페이지 주소를 읽을 수 없습니다.
 * 바깥 페이지 스크립트(src/page/main.ts)가 읽은 방 id를 백그라운드를 거쳐 받습니다.
 * 시작할 때 한 번 물어보고, 그 뒤로는 바뀔 때마다 백그라운드가 알려 줍니다.
 * 물어본 답을 받지 못하면(백그라운드에 닿지 못함) 방이 아닌 것(null)으로 봅니다. 처음 방이 null이라 아무 일도 생기지 않습니다.
 */
export function watchRoomId(onRoom: (roomId: string | null) => void): void {
  let heardPush = false;
  const listening = listen({
    room(message) {
      heardPush = true;
      onRoom(message.roomId);
    },
  });
  if (!listening) return onRoom(null);
  void ask({ type: 'get-room' }).then((reply) => {
    if (!heardPush) onRoom(reply?.roomId ?? null);
  });
}
