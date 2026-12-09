import { DiceApp } from './dice-app';
import { trackComposition } from './insert-verdict';
import { chromePorts } from './ports';
import { watchRoomId } from './room-link';
import { connectStage } from './stage-link';
import { ENABLED_KEY, ENCOUNTER_ENABLED_KEY } from '../contract/storage-keys';
import { encounterEnabled } from './encounter-watch';
import { loadEnabled, loadValue, watchStorage } from './storage';
import { OBSERVED_ATTRIBUTES } from '../zeta/selectors';

/**
 * 채팅 프레임(https://frame.pingpong.ai/v1/index.html)에서 도는 콘텐츠 스크립트의 시작점입니다.
 * 제타는 입력 영역과 메시지 목록을 수시로 다시 그리므로, MutationObserver로 바뀜을 따라가며
 * 한 프레임에 한 번씩 app.sync()를 부릅니다.
 */
function boot(): void {
  const scope = window as unknown as { __zetaDiceLoaded?: boolean };
  if (scope.__zetaDiceLoaded) return;
  scope.__zetaDiceLoaded = true;

  trackComposition(document);
  // 저장소, 입력창, 전송 감시는 실제 제타 프레임의 것을 넣습니다. 시연 모드는 이 자리만 바꾸면 됩니다.
  const app = new DiceApp(document, chromePorts(document));
  // 바깥 페이지 여백의 주사위 판과 잇습니다. 판이 부탁하는 일은 앱이 직접 받습니다. 판이 없으면 패널 안에서 굴립니다.
  app.useStage(
    connectStage(
      app,
      () => app.publish(),
      // 판이 생기거나 사라지면 입력창 위의 띠를 맞춥니다.
      () => app.syncStrip(),
    ),
  );

  let scheduled = false;
  const schedule = () => {
    if (scheduled) return;
    scheduled = true;
    requestAnimationFrame(() => {
      scheduled = false;
      app.sync();
    });
  };
  new MutationObserver(schedule).observe(document.documentElement, {
    subtree: true,
    childList: true,
    attributes: true,
    attributeFilter: [...OBSERVED_ATTRIBUTES],
  });

  watchStorage((key, value) => {
    if (key === ENABLED_KEY) app.setEnabled(value !== false);
    else if (key === ENCOUNTER_ENABLED_KEY) app.setEncounterEnabled(encounterEnabled(value));
    else app.onStoredRoom(key, value);
  });
  watchRoomId((roomId) => void app.setRoom(roomId));
  void loadEnabled().then((on) => app.setEnabled(on));
  // 인카운터는 기본으로 켜져 있습니다. 팝업에서 끈 사람에게만 꺼집니다. 키가 없으면 바깥으로 아무것도 보내지 않습니다.
  void loadValue(ENCOUNTER_ENABLED_KEY).then((on) => app.setEncounterEnabled(encounterEnabled(on)));
}

boot();
