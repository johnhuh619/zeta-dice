// @vitest-environment happy-dom
import { describe, expect, it } from 'vitest';
import { DEFAULT_SCENE, type DieSide, type StageRoll, type StageState } from '../src/core/stage-state';
import type { TableRoll, TableStage } from '../src/stage3d/main';
import { layoutFor } from '../src/page/stage-layout';
import type { StageLib } from '../src/page/stage-loader';
import { MarginStageView, fillSay, resultText, safePortrait } from '../src/page/stage-view';

const DUEL: StageRoll = {
  id: 'r1',
  faces: [5, 9],
  sides: ['foe', 'me'],
  chosen: 1,
  foeChosen: 0,
  final: 9,
  foeFinal: 5,
  answerId: 'yes',
  mark: 'none',
  big: false,
};
const STATE: StageState = {
  luck: 1,
  bet: false,
  cursed: false,
  dice: 1,
  lineup: ['foe', 'me'],
  can: 'ok',
  pending: null,
  journey: [],
  encounter: null,
  scene: DEFAULT_SCENE,
};

/** 부른 것을 적어 두는 가짜 3D 판 */
function fakeLib() {
  const calls: string[] = [];
  const rolls: TableRoll[] = [];
  const table: TableStage = {
    setDice: () => {},
    setLineup: (sides: DieSide[]) => void calls.push('lineup:' + sides.join(',')),
    setTheme: (theme, assetUrl) => void calls.push('theme:' + theme + ':' + assetUrl('tx-oak.webp')),
    setView: (view) => void calls.push('view:' + view),
    setMark: () => {},
    kick: () => {},
    beckon: () => {},
    settle: async (roll) => void rolls.push(roll),
    skip: () => false,
    show: (roll) => void rolls.push(roll),
    clear: () => {},
    putDown: () => {},
    resize: () => void calls.push('resize'),
    dispose: () => {},
  };
  const lib: StageLib = {
    createTableStage: () => table,
    createDiceSound: () => ({ unlock() {}, setEnabled() {}, chatter() {}, hit() {}, settle() {} }) as never,
  };
  return { lib, calls, rolls };
}

function makeView() {
  const fake = fakeLib();
  const dismissed: string[] = [];
  const layout = layoutFor({ width: 1440, height: 900 }, 960)!;
  const view = new MarginStageView(
    document,
    fake.lib,
    layout,
    { press() {}, toggleBet() {}, toggleSound() {}, rolled() {}, dismissEncounter() {}, dismiss: () => void dismissed.push('key') },
    (file) => 'chrome-extension://test/themes/' + file,
  );
  const shadow = view.host.shadowRoot as ShadowRoot;
  const $ = (selector: string) => shadow.querySelector(selector) as HTMLElement;
  return { ...fake, view, $, dismissed };
}

describe('결과 글', () => {
  it('맞굴림이면 두 눈과 등급을, 예전 기록이면 내 눈과 등급을 적어요', () => {
    expect(resultText(DUEL)).toBe('상대 5, 나 9, 성공');
    expect(resultText({ ...DUEL, faces: [5, 3, 9], sides: ['foe', 'me', 'me'], chosen: 2 })).toBe(
      '상대 5, 나 9, 성공 (내 주사위 3, 9 가운데 9)',
    );
    expect(resultText({ ...DUEL, faces: [9], sides: ['me'], chosen: 0, foeChosen: null, foeFinal: null })).toBe('주사위 9, 성공');
  });

  it('판 아래에 내 눈을 크게, 그 옆에 상대의 눈과 등급을 적고, 판에는 주인과 등급을 넘겨요', () => {
    const { view, $, rolls } = makeView();
    view.render({ ...STATE, can: 'pending', pending: DUEL });
    view.show(DUEL);
    expect($('.caption b').textContent).toBe('9');
    expect($('.caption .word').textContent).toBe('상대 5 · 성공');
    expect($('.foe-num.m').textContent).toBe('5');
    expect(rolls.at(-1)).toMatchObject({ sides: ['foe', 'me'], foeChosen: 0, grade: 'yes' });
  });
});

describe('말풍선', () => {
  it('별표로 감싼 행동은 별표를 떼고 기울이고, 글은 HTML로 넣지 않아요', () => {
    const p = document.createElement('p');
    expect(fillSay(p, '*문을 연다* "<b>안녕</b>"')).toBe(true);
    expect(p.querySelector('em')?.textContent).toBe('문을 연다');
    expect(p.querySelector('b')).toBeNull();
    expect(p.textContent).toBe('문을 연다 "<b>안녕</b>"');
    expect(fillSay(p, '  ')).toBe(false);
    expect(fillSay(p, '*')).toBe(false);
  });

  it('전체 화면을 띄우는 순간의 상대 말과 내 시도로 채우고, 시도가 없으면 내 말풍선을 두지 않아요', () => {
    const { view, $ } = makeView();
    view.render({ ...STATE, scene: { ...DEFAULT_SCENE, foe: { portrait: null, line: '… 세 번은 안 묻는다.' }, me: { portrait: 'm', attempt: '*잡아뗀다* [판정: 이 시도는 성공한다.]' } } });
    view.setFull(true);
    expect($('.foe-say').hidden).toBe(false);
    expect($('.foe-say p').textContent).toBe('… 세 번은 안 묻는다.');
    expect($('.me-say p').textContent).toContain('잡아뗀다');
    expect($('.me-say p').textContent).not.toContain('*');
    view.setFull(false);
    view.render({ ...STATE, scene: { ...DEFAULT_SCENE, me: { portrait: 'f', attempt: null } } });
    view.setFull(true);
    expect($('.me-say').hidden).toBe(true);
    expect($('.foe-say').hidden).toBe(true);
  });
});

describe('장면', () => {
  it('테마를 판에 넘기고 배경 그림을 깔아요. 기본 테마는 그림이 없어요', () => {
    const { view, $, calls } = makeView();
    view.render({ ...STATE, scene: { ...DEFAULT_SCENE, theme: 'academy' } });
    expect(calls).toContain('theme:academy:chrome-extension://test/themes/tx-oak.webp');
    expect($('.backdrop.tall').style.backgroundImage).toContain('themes/bg-academy.webp');
    expect($('.backdrop.wide').style.backgroundImage).toContain('themes/bgw-academy.webp');
    expect($('.root').dataset.bright).toBe('true');
    view.render(STATE);
    expect($('.backdrop.tall').style.backgroundImage).toBe('');
    expect($('.root').dataset.theme).toBe('default');
  });

  it('상대 그림이 없거나 읽지 못하면 사람 윤곽으로 둬요', () => {
    const { view, $ } = makeView();
    view.render(STATE);
    expect($('.foe-m').dataset.empty).toBe('true');
    view.render({ ...STATE, scene: { ...DEFAULT_SCENE, foe: { portrait: 'https://example.test/a.png', line: null } } });
    const img = $('.foe-m img') as HTMLImageElement;
    expect(img.getAttribute('src')).toBe('https://example.test/a.png');
    img.dispatchEvent(new Event('error'));
    expect($('.foe-m').dataset.empty).toBe('true');
    expect(safePortrait('javascript:alert(1)')).toBeNull();
    expect(safePortrait('data:image/png;base64,AAAA')).toBe('data:image/png;base64,AAAA');
  });

  it('내 자리에는 고른 기본 인물 그림을 넣어요', () => {
    const { view, $ } = makeView();
    view.render({ ...STATE, scene: { ...DEFAULT_SCENE, me: { portrait: 'm', attempt: null } } });
    expect(($('.me-f img') as HTMLImageElement).getAttribute('src')).toBe('chrome-extension://test/themes/pt-default-m.webp');
  });

  it('전체 화면에서는 판의 시점을 바꿔 다시 그리고, 바깥에서 누른 키는 닫기로 넘겨요', () => {
    const { view, $, calls, dismissed } = makeView();
    view.render(STATE);
    view.setFull(true);
    expect(view.host.dataset.full).toBe('true');
    expect(calls.slice(-2)).toEqual(['view:full', 'resize']);
    window.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }));
    window.dispatchEvent(new KeyboardEvent('keydown', { key: 'Shift' }));
    expect(dismissed).toEqual(['key']);
    view.setFull(false);
    expect(calls.slice(-2)).toEqual(['view:margin', 'resize']);
    window.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }));
    expect(dismissed).toEqual(['key']);
    expect($('.root').dataset.full).toBe('false');
  });
});
