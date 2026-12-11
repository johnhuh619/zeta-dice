import { parseRoomId } from '../core/room-id';
import { tell } from '../shared/bridge';
import { readRoomTitle } from '../zeta/selectors';
import { startStage } from './stage-main';

/**
 * 바깥 페이지(https://zeta-ai.io/...)에서 도는 콘텐츠 스크립트입니다.
 * 주소에서 방 id를 읽어 백그라운드에 알립니다. 제타는 새로고침 없이 주소를 바꾸므로
 * 1초마다 주소를 확인하고, 뒤로 가기(popstate)에도 확인합니다.
 * 방 위쪽의 제목(플롯 이름)도 읽어 알립니다. 테마를 고를 때 그림 주소로 플롯을 찾지 못하면 백그라운드가 이 제목으로 공개 검색을 합니다.
 * 오른쪽 여백의 주사위 판도 여기서 띄웁니다(stage-main.ts).
 */
const CHECK_INTERVAL_MS = 1000;

let lastReported: string | null | undefined;
let lastTitle: string | undefined;
const stage = startStage();

function report(): void {
  // 창 크기는 그대로여도 채팅 칸의 자리가 바뀔 수 있어, 주소를 확인할 때 판의 자리도 함께 확인합니다.
  stage.refresh();
  const roomId = parseRoomId(location.href);
  if (roomId !== lastReported) reportRoom(roomId);
  reportTitle(roomId);
}

function reportRoom(roomId: string | null): void {
  // 방을 옮겼습니다. 새 방의 프레임이 상태를 알려 올 때까지 판을 숨깁니다.
  if (lastReported !== undefined) stage.leave();
  lastReported = roomId;
  // 백그라운드에 닿지 못하면 다음 확인 때 다시 보냅니다. 익스텐션이 다시 로드되어 끊긴 것은 새로고침해야 다시 붙습니다.
  tell({ type: 'room-changed', roomId }, () => {
    lastReported = undefined;
  });
}

/** 방 제목이 처음 보이거나 바뀌면 백그라운드에 알립니다. 제목은 화면이 그려진 뒤에 생기므로 확인할 때마다 봅니다. */
function reportTitle(roomId: string | null): void {
  if (!roomId) return;
  const title = readRoomTitle(document);
  if (!title) return;
  const key = roomId + '\n' + title;
  if (key === lastTitle) return;
  lastTitle = key;
  tell({ type: 'room-title', roomId, title }, () => {
    lastTitle = undefined;
  });
}

report();
setInterval(report, CHECK_INTERVAL_MS);
addEventListener('popstate', report);
