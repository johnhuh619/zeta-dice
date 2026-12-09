/**
 * 채팅 프레임과 바깥 페이지(판)가 함께 보는 시간입니다. 한쪽이 연출을 바꾸면 다른 쪽의 창도 함께 바뀌도록 값을 여기 한곳에 둡니다.
 * 판 안에서만 쓰는 시간은 page/stage-timing.ts에 있습니다.
 */

/** 인카운터가 뜨는 순간 화면을 한 번 지나가는 등장 연출(page/encounter-fx.ts)의 길이 */
export const ENCOUNTER_FX_MS = 1250;

/**
 * 프레임이 등장 연출을 건너뛰라고 판에 알리는 창. 인카운터가 뜬 때부터 셉니다.
 * 그사이에 채팅 칸을 누르거나 키를 누르면 판에 알립니다(frame/dice-app.ts). 메시지가 건너가는 시간만큼 연출보다 조금 깁니다.
 */
export const ENCOUNTER_FX_SKIP_WINDOW_MS = ENCOUNTER_FX_MS + 150;
