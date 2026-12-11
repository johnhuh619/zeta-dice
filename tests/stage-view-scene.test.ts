// @vitest-environment happy-dom
import { describe, expect, it } from 'vitest';
import { DEFAULT_SCENE, type StageState } from '../src/contract/stage-dto';
import type { TableStage } from '../src/stage3d/main';
import { layoutFor } from '../src/page/stage-layout';
import type { StageLib } from '../src/page/stage-loader';
import { MarginStageView } from '../src/page/stage-view';

const STATE: StageState = {
  luck: 1,
  bet: false,
  cursed: false,
  lineup: ['foe', 'me'],
  can: 'ok',
  pending: null,
  journey: [],
  encounter: null,
  scene: { ...DEFAULT_SCENE, foe: { portrait: null, line: '지금 방의 말' }, me: { portrait: 'm', attempt: '지금 방의 시도' } },
};

function makeView() {
  const noop = () => {};
  const table = {
    setLineup: noop, setTheme: noop, setView: noop, setMark: noop, kick: noop, beckon: noop,
    settle: async () => {}, skip: () => false, show: noop, clear: noop, putDown: noop, resize: noop, dispose: noop,
  } as unknown as TableStage;
  const lib: StageLib = {
    createTableStage: () => table,
    createDiceSound: () => ({ unlock() {}, setEnabled() {}, chatter() {}, hit() {}, settle() {}, accent() {} }) as never,
  };
  const view = new MarginStageView(
    document,
    lib,
    layoutFor({ width: 1440, height: 900 }, 960)!,
    { press() {}, toggleBet() {}, toggleSound() {}, rolled() {}, dismissEncounter() {}, dismiss() {} },
    (file) => 'chrome-extension://test/themes/' + file,
  );
  const shadow = view.host.shadowRoot as ShadowRoot;
  const $ = (selector: string) => shadow.querySelector(selector) as HTMLElement;
  return { view, $ };
}

describe('전체 화면에 장면 넘기기', () => {
  it('장면을 넘기면 마지막 render의 장면 대신 그 장면으로 말풍선을 채워요', () => {
    const { view, $ } = makeView();
    view.render(STATE);
    view.setFull(true, { ...DEFAULT_SCENE, foe: { portrait: null, line: '지난 굴림의 말' }, me: { portrait: 'm', attempt: '지난 굴림의 시도' } });
    expect($('.foe-say p').textContent).toBe('지난 굴림의 말');
    expect($('.me-say p').textContent).toBe('지난 굴림의 시도');
    view.remove();
  });

  it('장면을 넘기지 않으면 마지막 render의 장면을 써요', () => {
    const { view, $ } = makeView();
    view.render(STATE);
    view.setFull(true);
    expect($('.foe-say p').textContent).toBe('지금 방의 말');
    expect($('.me-say p').textContent).toBe('지금 방의 시도');
    view.remove();
  });
});

describe('내 그림', () => {
  const PHOTO = 'https://image.zeta-ai.io/profile-image/7687b185-5705-4472-8fb8-7a177312ecb5/me.webp?w=384';
  const meImg = ($: (selector: string) => HTMLElement) => $('.me-f img') as HTMLImageElement;

  it('제타 프로필 그림이 오면 그것을 쓰고, 없으면 고른 기본 그림이에요', () => {
    const { view, $ } = makeView();
    view.render({ ...STATE, scene: { ...STATE.scene, me: { portrait: 'm', attempt: null, photo: PHOTO } } });
    expect(meImg($).getAttribute('src')).toBe(PHOTO);
    view.render({ ...STATE, scene: { ...STATE.scene, me: { portrait: 'm', attempt: null } } });
    expect(meImg($).getAttribute('src')).toBe('chrome-extension://test/themes/pt-default-m.webp');
    view.remove();
  });

  it('제타 프로필 그림을 읽지 못하면 고른 기본 그림으로 돌아가요', () => {
    const { view, $ } = makeView();
    view.render({ ...STATE, scene: { ...STATE.scene, me: { portrait: 'f', attempt: null, photo: PHOTO } } });
    const img = meImg($);
    img.onerror?.(new Event('error'));
    expect(img.getAttribute('src')).toBe('chrome-extension://test/themes/pt-default-f.webp');
    view.remove();
  });

  it('http(s)나 data 그림이 아닌 주소는 쓰지 않아요', () => {
    const { view, $ } = makeView();
    view.render({ ...STATE, scene: { ...STATE.scene, me: { portrait: 'f', attempt: null, photo: 'javascript:alert(1)' } } });
    expect(meImg($).getAttribute('src')).toBe('chrome-extension://test/themes/pt-default-f.webp');
    view.remove();
  });
});
