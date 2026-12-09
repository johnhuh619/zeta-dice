import { describe, expect, it } from 'vitest';
import {
  FULL_LABELS,
  FULL_MODES,
  isScenePrefKey,
  normalizeFull,
  normalizePortrait,
  normalizeTheme,
  readScenePrefs,
  scenePrefKeys,
} from '../src/core/scene-prefs';
import { themeKey } from '../src/contract/storage-keys';
import { DEFAULT_SCENE } from '../src/contract/stage-dto';
import { THEME_IDS } from '../src/core/theme';

describe('장면 설정', () => {
  it('저장된 값이 없으면 처음 값(기본 테마, 와이드, 기본 여자)을 써요', () => {
    expect(readScenePrefs({}, 'room-1')).toEqual({ theme: 'default', full: 'always', portrait: 'f' });
    expect(readScenePrefs({}, null)).toEqual({ theme: DEFAULT_SCENE.theme, full: 'always', portrait: DEFAULT_SCENE.me.portrait });
  });

  it('테마는 방마다 따로 읽어요', () => {
    const items = { 'theme:room-1': 'noir', 'theme:room-2': 'east', 'stage-full': 'off', 'me-portrait': 'm' };
    expect(readScenePrefs(items, 'room-1')).toEqual({ theme: 'noir', full: 'off', portrait: 'm' });
    expect(readScenePrefs(items, 'room-2').theme).toBe('east');
    expect(readScenePrefs(items, 'room-3').theme).toBe('default');
    // 방이 아니면 테마는 늘 기본입니다.
    expect(readScenePrefs(items, null).theme).toBe('default');
  });

  it('알 수 없는 값은 처음 값으로 돌려요', () => {
    expect(normalizeTheme('space')).toBe('default');
    expect(normalizeTheme(3)).toBe('default');
    expect(normalizeFull('sometimes')).toBe('always');
    expect(normalizeFull(undefined)).toBe('always');
    expect(normalizePortrait('x')).toBe('f');
    for (const id of THEME_IDS) expect(normalizeTheme(id)).toBe(id);
  });

  it('굴림 화면은 와이드와 우측 둘뿐이고, 예전의 "큰 승부만"은 와이드로 읽어요', () => {
    expect(FULL_MODES).toEqual(['always', 'off']);
    expect(FULL_LABELS).toEqual({ always: '와이드', off: '우측' });
    expect(normalizeFull('always')).toBe('always');
    expect(normalizeFull('off')).toBe('off');
    expect(normalizeFull('big')).toBe('always');
  });

  it('이 방의 설정 키만 장면 설정으로 봐요', () => {
    expect(scenePrefKeys('room-1')).toEqual(['me-portrait', 'stage-full', 'theme:room-1']);
    expect(scenePrefKeys(null)).toEqual(['me-portrait', 'stage-full']);
    expect(themeKey('a b')).toBe('theme:a b');
    expect(isScenePrefKey('theme:room-1', 'room-1')).toBe(true);
    expect(isScenePrefKey('theme:room-2', 'room-1')).toBe(false);
    expect(isScenePrefKey('stage-full', null)).toBe(true);
    expect(isScenePrefKey('room:room-1', 'room-1')).toBe(false);
  });
});
