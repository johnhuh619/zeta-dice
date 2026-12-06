/** 바깥 페이지, 백그라운드, 채팅 프레임 사이에 오가는 메시지입니다. */
export type ExtMessage =
  /** 바깥 페이지 → 백그라운드: 주소가 바뀌어 방 id가 정해졌어요. */
  | { type: 'room-changed'; roomId: string | null }
  /** 채팅 프레임 → 백그라운드: 이 탭의 방 id를 알려 주세요. */
  | { type: 'get-room' }
  /** 백그라운드 → 채팅 프레임: 이 탭의 방 id예요. */
  | { type: 'room'; roomId: string | null };

export interface RoomReply {
  roomId: string | null;
}
