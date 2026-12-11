import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import * as keys from '../src/contract/storage-keys';
import { ENABLED_KEY, ENCOUNTER_ENABLED_KEY, ENCOUNTER_STATUS_KEY, ME_PORTRAIT_KEY, STAGE_FULL_KEY, THEME_KEY_PREFIX, encounterKey, roomKey, themeKey } from '../src/contract/storage-keys';
import { isScenePrefKey, scenePrefKeys } from '../src/core/scene-prefs';
import { encounterEnabled } from '../src/frame/encounter-watch';
import { loadEnabled, loadRoom, loadValue, saveRoom, saveValue, watchStorage } from '../src/frame/storage';
import { normalizeRoom } from '../src/core/room-state';
import { readStagePrefs } from '../src/page/stage-prefs';
import { installFakeChrome, type FakeChrome } from './fake-chrome';

/**
 * chrome.storage에 쓰는 키의 글자를 고정합니다. 키 글자가 바뀌면 유저가 저장해 둔 운, 기록, 설정이 조용히 끊기므로
 * 키를 한곳(contract/storage-keys.ts)에 모은 뒤에도 값이 그대로인지 이 테스트가 지킵니다.
 *
 * 채팅 프레임의 모듈(frame/storage.ts, frame/encounter-watch.ts, core/encounter.ts, core/scene-prefs.ts)은 같은 키를 다시 내보내므로
 * 아래 앞의 단언들은 그 길로도 글자를 확인합니다.
 * background의 'encounter-enabled', 'encounter-key', 'tab:<탭 id>'는 tests/background.test.ts가 동작으로도 고정합니다.
 * popup.ts와 page/stage-main.ts가 키를 쓰는 동작은 아직 단위 테스트가 없고 check-extension(Playwright)만 지킵니다.
 */

describe('저장소 키 글자', () => {
  it('프레임의 켜기 스위치와 방마다의 상태', () => {
    expect(ENABLED_KEY).toBe('enabled');
    expect(roomKey('abc')).toBe('room:abc');
    expect(roomKey('72ab0ab0-7bed-4b7b-91a6-550a59874465')).toBe('room:72ab0ab0-7bed-4b7b-91a6-550a59874465');
  });

  it('인카운터의 스위치, 방마다의 인카운터 상태, 마지막 판단', () => {
    expect(ENCOUNTER_ENABLED_KEY).toBe('encounter-enabled');
    expect(keys.ENCOUNTER_KEY_KEY).toBe('encounter-key');
    expect(keys.ENCOUNTER_DEMO_KEY).toBe('encounter-demo');
    expect(encounterKey('abc')).toBe('enc:abc');
    expect(ENCOUNTER_STATUS_KEY).toBe('encounter-status');
  });

  it('장면 설정: 내 그림, 굴림 화면, 방마다의 테마', () => {
    expect(ME_PORTRAIT_KEY).toBe('me-portrait');
    expect(STAGE_FULL_KEY).toBe('stage-full');
    expect(THEME_KEY_PREFIX).toBe('theme:');
    expect(themeKey('abc')).toBe('theme:abc');
    expect(keys.autoThemeKey('abc')).toBe('theme-auto:abc');
    expect(keys.plotThemeKey('p-1')).toBe('plot-theme:p-1');
    expect(scenePrefKeys('abc')).toEqual(['me-portrait', 'stage-full', 'theme:abc', 'theme-auto:abc']);
    expect(scenePrefKeys(null)).toEqual(['me-portrait', 'stage-full']);
  });

  it('장면 설정의 키인지 가려요', () => {
    expect(isScenePrefKey('me-portrait', null)).toBe(true);
    expect(isScenePrefKey('stage-full', null)).toBe(true);
    expect(isScenePrefKey('theme:abc', 'abc')).toBe(true);
    expect(isScenePrefKey('theme:abc', 'xyz')).toBe(false);
    expect(isScenePrefKey('theme:abc', null)).toBe(false);
    expect(isScenePrefKey('stage-enabled', 'abc')).toBe(false);
  });

  it('인카운터 스위치는 false일 때만 꺼짐이에요', () => {
    expect(encounterEnabled(false)).toBe(false);
    for (const value of [undefined, null, true, 'false', 0]) expect(encounterEnabled(value)).toBe(true);
  });

  it('방 id가 같아도 키의 앞부분으로 서로 갈려요', () => {
    const keys = [roomKey('abc'), encounterKey('abc'), themeKey('abc')];
    expect(new Set(keys).size).toBe(3);
  });

  it('한곳에 모은 키: 판의 스위치, 소리, 처음 안내, 판단 모델의 키', () => {
    expect(keys.ENABLED_KEY).toBe('enabled');
    expect(keys.STAGE_ENABLED_KEY).toBe('stage-enabled');
    expect(keys.STAGE_SOUND_KEY).toBe('stage-sound');
    expect(keys.STAGE_ROLLED_KEY).toBe('stage-rolled');
    expect(keys.ENCOUNTER_ENABLED_KEY).toBe('encounter-enabled');
    expect(keys.ENCOUNTER_KEY_KEY).toBe('encounter-key');
    expect(keys.ENCOUNTER_STATUS_KEY).toBe('encounter-status');
    expect(keys.STAGE_FULL_KEY).toBe('stage-full');
    expect(keys.ME_PORTRAIT_KEY).toBe('me-portrait');
    expect(keys.roomKey('abc')).toBe('room:abc');
    expect(keys.encounterKey('abc')).toBe('enc:abc');
    expect(keys.themeKey('abc')).toBe('theme:abc');
  });

  it('session 저장소의 탭마다의 방 id는 tab:<탭 id>예요', () => {
    expect(keys.tabKey(1)).toBe('tab:1');
    expect(keys.tabKey(123456)).toBe('tab:123456');
  });

  it('session 저장소의 탭마다의 방 제목은 tab-title:<탭 id>예요', () => {
    expect(keys.tabTitleKey(1)).toBe('tab-title:1');
    expect(keys.tabTitleKey(123456)).toBe('tab-title:123456');
  });

  it('스위치는 false일 때만 꺼짐이에요', () => {
    expect(keys.onUnlessFalse(false)).toBe(false);
    for (const value of [undefined, null, true, 'false', 0]) expect(keys.onUnlessFalse(value)).toBe(true);
  });

  it('판의 설정: 판과 소리는 false일 때만 꺼짐, 안내는 굴린 적이 true일 때만 숨김이에요', () => {
    expect(readStagePrefs({})).toEqual({ stage: true, sound: true, coach: true });
    expect(readStagePrefs({ 'stage-enabled': false, 'stage-sound': false, 'stage-rolled': true })).toEqual({ stage: false, sound: false, coach: false });
    expect(readStagePrefs({ 'stage-enabled': 'false', 'stage-sound': 0, 'stage-rolled': 'true' })).toEqual({ stage: true, sound: true, coach: true });
  });
});

describe('프레임의 저장 도우미(frame/storage.ts)가 쓰는 키', () => {
  let fake: FakeChrome;

  beforeEach(() => {
    fake = installFakeChrome();
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('방의 상태는 room:<방 id>에 쓰고 읽어요', async () => {
    const state = { ...normalizeRoom(null), luck: 2 };
    await saveRoom('abc', state);
    expect(Object.keys(fake.local)).toEqual(['room:abc']);
    expect(fake.local['room:abc']).toEqual(state);
    expect(await loadRoom('abc')).toEqual(normalizeRoom(state));
    expect(await loadRoom('xyz')).toEqual(normalizeRoom(null));
  });

  it('켜기 스위치는 enabled를 읽고, false일 때만 꺼짐이에요', async () => {
    expect(await loadEnabled()).toBe(true);
    fake.local.enabled = false;
    expect(await loadEnabled()).toBe(false);
    fake.local.enabled = 'false';
    expect(await loadEnabled()).toBe(true);
  });

  it('값 하나를 그 키 그대로 쓰고 읽어요', async () => {
    await saveValue(encounterKey('abc'), { turn: 1 });
    await saveValue(ENCOUNTER_STATUS_KEY, { at: 1 });
    expect(fake.local).toEqual({ 'enc:abc': { turn: 1 }, 'encounter-status': { at: 1 } });
    expect(await loadValue('enc:abc')).toEqual({ turn: 1 });
    expect(await loadValue('enc:none')).toBeUndefined();
  });

  it('바뀜은 local 저장소의 것만 키와 새 값으로 알려요', async () => {
    const seen: [string, unknown][] = [];
    watchStorage((key, value) => seen.push([key, value]));
    await fake.chrome.storage.local.set({ enabled: false, 'theme:abc': 'noir' });
    await fake.chrome.storage.session.set({ 'tab:1': 'abc' });
    await Promise.resolve();
    expect(seen).toEqual([
      ['enabled', false],
      ['theme:abc', 'noir'],
    ]);
  });

  it('chrome API가 끊겨도 던지지 않고 처음 값으로 넘어가요', async () => {
    vi.stubGlobal('chrome', undefined);
    expect(await loadEnabled()).toBe(true);
    expect(await loadRoom('abc')).toEqual(normalizeRoom(null));
    expect(await loadValue('enabled')).toBeUndefined();
    await expect(saveRoom('abc', normalizeRoom(null))).resolves.toBeUndefined();
    await expect(saveValue('enabled', false)).resolves.toBeUndefined();
    expect(() => watchStorage(() => {})).not.toThrow();
  });
});
