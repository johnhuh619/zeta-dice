import { DEFAULT_SCENE, type FullMode } from '../contract/stage-dto';
import { ME_PORTRAIT_KEY, STAGE_FULL_KEY, autoThemeKey, themeKey } from '../contract/storage-keys';
import { normalizePicked, type PickedTheme } from './plot-theme';
import { THEME_IDS, type ThemeId } from './theme';

/**
 * 장면의 설정 셋. 팝업에서 고르고 chrome.storage.local에 둡니다.
 * 테마는 방마다(theme:<방 id>), 내 그림과 전체 화면은 모든 방에 하나입니다.
 * 저장된 값이 없거나 알 수 없는 값이면 처음 값을 씁니다.
 *
 * 테마의 처음 값은 자동(auto)입니다. 채팅에 보이는 캐릭터 그림에서 플롯을 알아내 그 플롯에 맞는 테마를 고릅니다(core/plot-theme.ts).
 * 자동으로 고른 테마는 방마다 theme-auto:<방 id>에 적어 두고, 아직 고르지 못했으면 기본 테마를 씁니다.
 * 내 그림의 처음 값은 제타 프로필(zeta)입니다. 내 메시지 옆의 프로필 그림을 쓰고, 찾지 못하면 기본 여자 그림입니다.
 *
 * 굴림 화면(전체 화면)은 와이드(always, 매 굴림을 전체 화면으로)와 우측(off, 오른쪽 여백의 판에서만) 둘만 고릅니다.
 * 처음 값은 와이드입니다. 예전에 있던 "큰 승부만"(big)이 저장돼 있으면 와이드로 읽습니다.
 * 키 이름은 contract/storage-keys.ts에 있습니다.
 */

export type MePortrait = 'zeta' | 'f' | 'm';

/** 팝업에서 고르는 테마. auto는 플롯에 맞춰 자동으로 고릅니다. */
export type ThemePref = ThemeId | 'auto';
export const AUTO_THEME = 'auto';

/** 팝업에서 고르는 굴림 화면. 앞의 것이 처음 값입니다. */
export const FULL_MODES = ['always', 'off'] as const satisfies readonly FullMode[];
export type FullChoice = (typeof FULL_MODES)[number];
export const DEFAULT_FULL: FullChoice = 'always';
/** 팝업에서 고르는 내 그림. 앞의 것이 처음 값입니다. */
export const ME_PORTRAITS: readonly MePortrait[] = ['zeta', 'f', 'm'];

export const FULL_LABELS: Record<FullChoice, string> = { always: '와이드', off: '우측' };
export const PORTRAIT_LABELS: Record<MePortrait, string> = { zeta: '제타 프로필', f: '기본 여자', m: '기본 남자' };

export function normalizeTheme(value: unknown): ThemeId {
  return (THEME_IDS as readonly unknown[]).includes(value) ? (value as ThemeId) : DEFAULT_SCENE.theme;
}

/** 저장된 테마 설정. 테마 id가 아니면(값이 없거나 auto) 자동입니다. */
export function normalizeThemePref(value: unknown): ThemePref {
  return (THEME_IDS as readonly unknown[]).includes(value) ? (value as ThemeId) : AUTO_THEME;
}

export function normalizeFull(value: unknown): FullChoice {
  return (FULL_MODES as readonly unknown[]).includes(value) ? (value as FullChoice) : DEFAULT_FULL;
}

export function normalizePortrait(value: unknown): MePortrait {
  return (ME_PORTRAITS as readonly unknown[]).includes(value) ? (value as MePortrait) : 'zeta';
}

export interface ScenePrefs {
  theme: ThemePref;
  full: FullChoice;
  portrait: MePortrait;
  /** 이 방에서 자동으로 고른 테마, 찾아낸 플롯 id, 무엇을 보고 물었는지(from). 아직 고르지 못했으면 null입니다. */
  picked: (PickedTheme & { plotId?: string; from?: string }) | null;
}

/** 이 방의 설정을 읽을 때 저장소에서 가져올 키들. 방이 없으면 테마 키는 빠집니다. */
export function scenePrefKeys(roomId: string | null): string[] {
  return roomId ? [ME_PORTRAIT_KEY, STAGE_FULL_KEY, themeKey(roomId), autoThemeKey(roomId)] : [ME_PORTRAIT_KEY, STAGE_FULL_KEY];
}

/** 저장소에서 읽은 값들을 설정으로 바꿉니다. */
export function readScenePrefs(items: Record<string, unknown>, roomId: string | null): ScenePrefs {
  return {
    theme: roomId ? normalizeThemePref(items[themeKey(roomId)]) : DEFAULT_SCENE.theme,
    full: normalizeFull(items[STAGE_FULL_KEY]),
    portrait: normalizePortrait(items[ME_PORTRAIT_KEY]),
    picked: roomId ? normalizePicked(items[autoThemeKey(roomId)]) : null,
  };
}

/** 판에 넘길 테마. 자동이면 이 방에서 고른 테마이고, 아직 고르지 못했으면 기본 테마입니다. */
export function resolveTheme(prefs: Pick<ScenePrefs, 'theme' | 'picked'>): ThemeId {
  return prefs.theme === AUTO_THEME ? (prefs.picked?.theme ?? DEFAULT_SCENE.theme) : prefs.theme;
}

/** 이 키가 장면 설정의 것인지. 바뀌면 판에 상태를 다시 보냅니다. */
export function isScenePrefKey(key: string, roomId: string | null): boolean {
  return key === ME_PORTRAIT_KEY || key === STAGE_FULL_KEY || (roomId !== null && (key === themeKey(roomId) || key === autoThemeKey(roomId)));
}
