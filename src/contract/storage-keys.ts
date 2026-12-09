/**
 * chrome.storage에 쓰는 키를 한곳에 모읍니다. 팝업, 백그라운드, 채팅 프레임, 바깥 페이지의 판이 모두 이 이름을 씁니다.
 * 키 글자를 바꾸면 유저가 저장해 둔 운, 기록, 설정이 조용히 끊기므로 글자는 바꾸지 않습니다(tests/storage-keys.test.ts가 지킵니다).
 *
 * 스위치는 저장된 값이 없으면 켜짐이고, 유저가 끈 적이 있을 때만 false가 저장되어 있습니다. 읽을 때는 onUnlessFalse를 씁니다.
 */

/* ---------- chrome.storage.local: 모든 방에 하나인 설정 ---------- */

/** 팝업의 켜기 스위치. 끄면 채팅 프레임이 패널을 걷습니다. */
export const ENABLED_KEY = 'enabled';
/** 팝업의 "여백의 주사위 판" 스위치. 끄면 판을 걷고, 프레임이 입력창 위의 패널 안에서 굴립니다. */
export const STAGE_ENABLED_KEY = 'stage-enabled';
/** 판의 소리. 판의 소리 단추가 적습니다. */
export const STAGE_SOUND_KEY = 'stage-sound';
/** 판으로 한 번이라도 굴렸는지. true면 "눌러서 굴리기" 안내를 숨깁니다. */
export const STAGE_ROLLED_KEY = 'stage-rolled';
/** 굴림 화면(와이드 always, 우측 off). 값을 읽는 규칙은 core/scene-prefs.ts에 있습니다. */
export const STAGE_FULL_KEY = 'stage-full';
/** 내 그림(기본 여자 f, 기본 남자 m). 값을 읽는 규칙은 core/scene-prefs.ts에 있습니다. */
export const ME_PORTRAIT_KEY = 'me-portrait';
/** 팝업의 인카운터 스위치 */
export const ENCOUNTER_ENABLED_KEY = 'encounter-enabled';
/** 판단 모델의 키. 유저가 팝업에서 넣을 때만 있고, 백그라운드가 읽습니다. */
export const ENCOUNTER_KEY_KEY = 'encounter-key';
/** 팝업의 "체험용 키 쓰기" 스위치. 처음은 꺼짐이고 true일 때만 켜짐입니다. 자기 키가 없을 때 백그라운드가 체험용 키(shared/demo-key.ts)로 묻습니다. */
export const ENCOUNTER_DEMO_KEY = 'encounter-demo';
/** 마지막 판단. 채팅 프레임이 적고 팝업이 읽습니다. */
export const ENCOUNTER_STATUS_KEY = 'encounter-status';

/* ---------- chrome.storage.local: 방마다의 값 ---------- */

/** 방의 운, 대기 중인 판정, 굴림 기록 */
export const roomKey = (roomId: string) => `room:${roomId}`;
/** 방의 인카운터 상태 */
export const encounterKey = (roomId: string) => 'enc:' + roomId;
export const THEME_KEY_PREFIX = 'theme:';
/** 방의 테마 */
export const themeKey = (roomId: string) => THEME_KEY_PREFIX + roomId;

/* ---------- chrome.storage.session ---------- */

/** 탭마다 바깥 페이지가 알려 준 방 id. 백그라운드가 적고 읽습니다. */
export const tabKey = (tabId: number) => `tab:${tabId}`;

/* ---------- 읽기 규칙 ---------- */

/** 저장된 스위치 값을 읽습니다. false일 때만 꺼짐입니다. 'false' 같은 글자나 0도 켜짐입니다. */
export const onUnlessFalse = (value: unknown): boolean => value !== false;
