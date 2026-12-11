import { describe, expect, it } from 'vitest';
import {
  FULL_LABELS,
  FULL_MODES,
  ME_PORTRAITS,
  PORTRAIT_LABELS,
  isScenePrefKey,
  normalizeFull,
  normalizePortrait,
  normalizeTheme,
  normalizeThemePref,
  readScenePrefs,
  resolveTheme,
  scenePrefKeys,
} from '../src/core/scene-prefs';
import { autoThemeKey, themeKey } from '../src/contract/storage-keys';
import { DEFAULT_SCENE } from '../src/contract/stage-dto';
import { THEME_IDS } from '../src/core/theme';

describe('장면 설정', () => {
  it('저장된 값이 없으면 처음 값(자동 테마, 와이드, 제타 프로필)을 써요', () => {
    expect(readScenePrefs({}, 'room-1')).toEqual({ theme: 'auto', full: 'always', portrait: 'zeta', picked: null });
    // 방이 아니면 테마는 늘 기본입니다.
    expect(readScenePrefs({}, null)).toEqual({ theme: DEFAULT_SCENE.theme, full: 'always', portrait: 'zeta', picked: null });
  });

  it('테마는 방마다 따로 읽어요', () => {
    const items = { 'theme:room-1': 'noir', 'theme:room-2': 'east', 'stage-full': 'off', 'me-portrait': 'm' };
    expect(readScenePrefs(items, 'room-1')).toEqual({ theme: 'noir', full: 'off', portrait: 'm', picked: null });
    expect(readScenePrefs(items, 'room-2').theme).toBe('east');
    expect(readScenePrefs(items, 'room-3').theme).toBe('auto');
    // 방이 아니면 테마는 늘 기본입니다.
    expect(readScenePrefs(items, null).theme).toBe('default');
  });

  it('자동이면 이 방에서 고른 테마를, 고르기 전이면 기본 테마를 판에 넘겨요', () => {
    const plotId = '3b0e84b9-0000-4000-8000-000000000001';
    const items = { [autoThemeKey('room-1')]: { theme: 'east', by: 'model', plotId } };
    const prefs = readScenePrefs(items, 'room-1');
    expect(prefs.picked).toEqual({ theme: 'east', by: 'model', plotId });
    expect(resolveTheme(prefs)).toBe('east');
    expect(resolveTheme(readScenePrefs({}, 'room-1'))).toBe('default');
    // 직접 고른 테마가 자동으로 고른 것보다 앞섭니다.
    expect(resolveTheme(readScenePrefs({ ...items, 'theme:room-1': 'noir' }, 'room-1'))).toBe('noir');
    // auto를 저장해도 자동입니다.
    expect(resolveTheme(readScenePrefs({ ...items, 'theme:room-1': 'auto' }, 'room-1'))).toBe('east');
    // 모양이 틀린 기록은 버립니다.
    expect(readScenePrefs({ [autoThemeKey('room-1')]: { theme: 'space', by: 'model' } }, 'room-1').picked).toBeNull();
    expect(readScenePrefs({ [autoThemeKey('room-1')]: { theme: 'east', by: 'someone' } }, 'room-1').picked).toBeNull();
  });

  it('알 수 없는 값은 처음 값으로 돌려요', () => {
    expect(normalizeTheme('space')).toBe('default');
    expect(normalizeTheme(3)).toBe('default');
    expect(normalizeThemePref('space')).toBe('auto');
    expect(normalizeThemePref(undefined)).toBe('auto');
    expect(normalizeFull('sometimes')).toBe('always');
    expect(normalizeFull(undefined)).toBe('always');
    expect(normalizePortrait('x')).toBe('zeta');
    expect(normalizePortrait(undefined)).toBe('zeta');
    for (const id of THEME_IDS) {
      expect(normalizeTheme(id)).toBe(id);
      expect(normalizeThemePref(id)).toBe(id);
    }
  });

  it('내 그림은 제타 프로필, 기본 여자, 기본 남자 셋이고, 전에 고른 기본 그림은 그대로 읽어요', () => {
    expect(ME_PORTRAITS).toEqual(['zeta', 'f', 'm']);
    expect(PORTRAIT_LABELS).toEqual({ zeta: '제타 프로필', f: '기본 여자', m: '기본 남자' });
    expect(normalizePortrait('f')).toBe('f');
    expect(normalizePortrait('m')).toBe('m');
  });

  it('굴림 화면은 와이드와 우측 둘뿐이고, 예전의 "큰 승부만"은 와이드로 읽어요', () => {
    expect(FULL_MODES).toEqual(['always', 'off']);
    expect(FULL_LABELS).toEqual({ always: '와이드', off: '우측' });
    expect(normalizeFull('always')).toBe('always');
    expect(normalizeFull('off')).toBe('off');
    expect(normalizeFull('big')).toBe('always');
  });

  it('이 방의 설정 키만 장면 설정으로 봐요', () => {
    expect(scenePrefKeys('room-1')).toEqual(['me-portrait', 'stage-full', 'theme:room-1', 'theme-auto:room-1']);
    expect(scenePrefKeys(null)).toEqual(['me-portrait', 'stage-full']);
    expect(themeKey('a b')).toBe('theme:a b');
    expect(isScenePrefKey('theme:room-1', 'room-1')).toBe(true);
    expect(isScenePrefKey('theme-auto:room-1', 'room-1')).toBe(true);
    expect(isScenePrefKey('theme-auto:room-2', 'room-1')).toBe(false);
    expect(isScenePrefKey('theme:room-2', 'room-1')).toBe(false);
    expect(isScenePrefKey('stage-full', null)).toBe(true);
    expect(isScenePrefKey('room:room-1', 'room-1')).toBe(false);
  });
});
