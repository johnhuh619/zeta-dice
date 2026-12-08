import { DEFAULT_SCENE, THEME_IDS, type FullMode, type ThemeId } from './stage-state';

/**
 * 장면의 설정 셋. 팝업에서 고르고 chrome.storage.local에 둡니다.
 * 테마는 방마다(theme:<방 id>), 내 그림과 전체 화면은 모든 방에 하나입니다.
 * 저장된 값이 없거나 알 수 없는 값이면 처음 값을 씁니다.
 *
 * 굴림 화면(전체 화면)은 와이드(always, 매 굴림을 전체 화면으로)와 우측(off, 오른쪽 여백의 판에서만) 둘만 고릅니다.
 * 처음 값은 와이드입니다. 예전에 있던 "큰 승부만"(big)이 저장돼 있으면 와이드로 읽습니다.
 */

export type MePortrait = 'f' | 'm';

export const ME_PORTRAIT_KEY = 'me-portrait';
export const STAGE_FULL_KEY = 'stage-full';
export const THEME_KEY_PREFIX = 'theme:';
export const themeKey = (roomId: string) => THEME_KEY_PREFIX + roomId;

/** 팝업에서 고르는 굴림 화면. 앞의 것이 처음 값입니다. */
export const FULL_MODES = ['always', 'off'] as const satisfies readonly FullMode[];
export type FullChoice = (typeof FULL_MODES)[number];
export const DEFAULT_FULL: FullChoice = 'always';
export const ME_PORTRAITS: readonly MePortrait[] = ['f', 'm'];

/** 팝업에 보이는 이름 */
export const THEME_LABELS: Record<ThemeId, string> = {
  default: '기본',
  romance: '로맨스',
  academy: '학원',
  fantasy: '판타지',
  battle: '판타지 전투',
  noir: '느와르',
  east: '동양',
};
export const FULL_LABELS: Record<FullChoice, string> = { always: '와이드', off: '우측' };
export const PORTRAIT_LABELS: Record<MePortrait, string> = { f: '기본 여자', m: '기본 남자' };

export function normalizeTheme(value: unknown): ThemeId {
  return (THEME_IDS as readonly unknown[]).includes(value) ? (value as ThemeId) : DEFAULT_SCENE.theme;
}

export function normalizeFull(value: unknown): FullChoice {
  return (FULL_MODES as readonly unknown[]).includes(value) ? (value as FullChoice) : DEFAULT_FULL;
}

export function normalizePortrait(value: unknown): MePortrait {
  return (ME_PORTRAITS as readonly unknown[]).includes(value) ? (value as MePortrait) : DEFAULT_SCENE.me.portrait;
}

export interface ScenePrefs {
  theme: ThemeId;
  full: FullChoice;
  portrait: MePortrait;
}

/** 이 방의 설정을 읽을 때 저장소에서 가져올 키들. 방이 없으면 테마 키는 빠집니다. */
export function scenePrefKeys(roomId: string | null): string[] {
  return roomId ? [ME_PORTRAIT_KEY, STAGE_FULL_KEY, themeKey(roomId)] : [ME_PORTRAIT_KEY, STAGE_FULL_KEY];
}

/** 저장소에서 읽은 값들을 설정으로 바꿉니다. */
export function readScenePrefs(items: Record<string, unknown>, roomId: string | null): ScenePrefs {
  return {
    theme: roomId ? normalizeTheme(items[themeKey(roomId)]) : DEFAULT_SCENE.theme,
    full: normalizeFull(items[STAGE_FULL_KEY]),
    portrait: normalizePortrait(items[ME_PORTRAIT_KEY]),
  };
}

/** 이 키가 장면 설정의 것인지. 바뀌면 판에 상태를 다시 보냅니다. */
export function isScenePrefKey(key: string, roomId: string | null): boolean {
  return key === ME_PORTRAIT_KEY || key === STAGE_FULL_KEY || (roomId !== null && key === themeKey(roomId));
}
