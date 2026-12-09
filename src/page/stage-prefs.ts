import { STAGE_ENABLED_KEY, STAGE_ROLLED_KEY, STAGE_SOUND_KEY, onUnlessFalse } from '../contract/storage-keys';

/**
 * 바깥 페이지의 판이 직접 읽고 쓰는 설정 셋입니다. 판 켜기(팝업의 스위치), 소리, 처음 안내("눌러서 굴리기").
 * 테마, 굴림 화면, 내 그림은 아직 채팅 프레임이 읽어 판에 보내 줍니다.
 */

export interface StagePrefs {
  /** 판을 띄울지. false일 때만 꺼짐입니다. */
  stage: boolean;
  /** 판의 소리. false일 때만 꺼짐입니다. */
  sound: boolean;
  /** "눌러서 굴리기" 안내를 보여 줄지. 판으로 굴린 적이 없을 때만 보여 줍니다. */
  coach: boolean;
}

const KEYS = [STAGE_SOUND_KEY, STAGE_ROLLED_KEY, STAGE_ENABLED_KEY];

export function readStagePrefs(items: Record<string, unknown>): StagePrefs {
  return {
    stage: onUnlessFalse(items[STAGE_ENABLED_KEY]),
    sound: onUnlessFalse(items[STAGE_SOUND_KEY]),
    coach: items[STAGE_ROLLED_KEY] !== true,
  };
}

export interface StagePrefsWatch {
  /** 처음 읽기가 끝났습니다. 읽지 못했으면 null입니다. */
  loaded(prefs: StagePrefs | null): void;
  /** 팝업에서 판을 켜거나 껐습니다. */
  stageChanged(on: boolean): void;
}

/**
 * 판의 설정을 한 번 읽고, 그 뒤로 판 켜기 스위치를 따라갑니다.
 * chrome API가 끊겨 있으면(익스텐션을 다시 불러옴) 바로 던집니다. 부르는 쪽이 판을 만들지 않기로 합니다.
 */
export function watchStagePrefs(watch: StagePrefsWatch): void {
  void chrome.storage.local
    .get(KEYS)
    .then(readStagePrefs)
    .catch(() => null)
    .then((prefs) => watch.loaded(prefs));
  chrome.storage.onChanged.addListener((changes, area) => {
    if (area !== 'local' || !(STAGE_ENABLED_KEY in changes)) return;
    watch.stageChanged(onUnlessFalse(changes[STAGE_ENABLED_KEY]?.newValue));
  });
}

/** 소리 단추를 눌렀습니다. 저장에 실패해도 판은 계속 동작합니다. */
export function saveSound(on: boolean): void {
  void chrome.storage.local.set({ [STAGE_SOUND_KEY]: on }).catch(() => {});
}

/** 판으로 처음 굴렸습니다. 다음부터 "눌러서 굴리기" 안내를 숨깁니다. */
export function saveRolled(): void {
  void chrome.storage.local.set({ [STAGE_ROLLED_KEY]: true }).catch(() => {});
}
