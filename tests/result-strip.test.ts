// @vitest-environment happy-dom
import { describe, expect, it } from 'vitest';
import type { PendingRoll } from '../src/core/room-state';
import type { ResultStatus } from '../src/frame/panel-view';
import { ResultStrip, stripParts, type StripAction } from '../src/frame/result-strip';
import { loadSnapshot } from './dom-fixture';

/** 상대 7 대 나 3: 차이 -4로 실패 */
const pending: PendingRoll = {
  id: 'roll-1',
  face: 3,
  foe: [7],
  foeFinal: 7,
  final: 3,
  luckUsed: false,
  answerId: 'no',
  rolledAt: 0,
  afterIndex: 0,
};

describe('입력창 위의 한 줄 띠', () => {
  it('상대 눈과 내 눈, 등급을 보여 주고, 지문을 붙였으면 내려놓기만 둬요', () => {
    for (const status of ['inserted', 'present'] as const) {
      expect(stripParts(pending, status)).toEqual({
        eyes: '3',
        foeEyes: '7',
        name: '실패',
        tier: 'no',
        text: '지문을 붙였어요',
        action: { id: 'ask-drop', label: '내려놓기' },
      });
    }
  });

  it('지문이 입력창에 없으면 다시 붙이기를 둬요', () => {
    for (const status of ['missing', 'copied', 'manual'] as const) {
      expect(stripParts(pending, status).action).toEqual({ id: 'reinsert', label: '다시 붙이기' });
    }
    expect(stripParts(pending, 'missing').text).toBe('지문이 지워졌어요');
    expect(stripParts(pending, 'copied').text).toBe('지문을 붙이지 못했어요');
  });

  it('붙이는 중이거나 입력할 수 없으면 동작을 두지 않아요', () => {
    for (const status of ['inserting', 'blocked'] as const) {
      expect(stripParts(pending, status).action).toBeNull();
    }
  });

  it('한쪽 주사위가 둘이면 그쪽에서 쓰인 눈만 보여 줘요', () => {
    const lucky: PendingRoll = { ...pending, face: 3, second: 10, foe: [4], foeFinal: 4, final: 10, luckUsed: true, answerId: 'yes' };
    expect(stripParts(lucky, 'inserted')).toMatchObject({ eyes: '10', foeEyes: '4', name: '성공' });
    const cursed: PendingRoll = { ...pending, face: 9, foe: [2, 11], foeFinal: 11, final: 9, cursed: true, answerId: 'no-but' };
    expect(stripParts(cursed, 'inserted')).toMatchObject({ eyes: '9', foeEyes: '11', name: '아까운 실패' });
  });

  it('혼자 굴리던 예전 판정은 내 눈 하나만 보여 줘요', () => {
    const old: PendingRoll = { id: 'old', face: 3, second: 10, final: 10, luckUsed: true, answerId: 'yes', rolledAt: 0, afterIndex: 0 };
    expect(stripParts(old, 'inserted')).toMatchObject({ eyes: '10', foeEyes: null, name: '성공' });
    loadSnapshot();
    const strip = new ResultStrip(document, () => {});
    strip.mount(document.querySelector('[data-testid="chat-bottom-dock"]')!);
    strip.render(old, 'inserted');
    const root = strip.host.shadowRoot!;
    expect(root.querySelectorAll('.die')).toHaveLength(1);
    expect(root.querySelector('.body')!.getAttribute('aria-label')).toContain('주사위 10, 성공');
  });

  it('띠에는 "상대 눈 대 내 눈 등급"이 한 줄로 보이고, 낭독기에도 두 눈을 알려요', () => {
    loadSnapshot();
    const strip = new ResultStrip(document, () => {});
    strip.mount(document.querySelector('[data-testid="chat-bottom-dock"]')!);
    strip.render(pending, 'inserted');
    const root = strip.host.shadowRoot!;
    const dice = [...root.querySelectorAll('.die')].map((d) => `${d.getAttribute('data-side')}:${d.textContent}`);
    expect(dice).toEqual(['foe:7', 'me:3']);
    expect(root.querySelector('.body')!.textContent).toBe('7대3실패지문을 붙였어요');
    expect(root.querySelector('.body')!.getAttribute('aria-label')).toBe('상대 7 대 나 3, 실패. 지문을 붙였어요. 눌러서 자세히 보기');
  });

  it('누른 곳에 따라 자세히 보기, 내려놓기, 다시 붙이기를 알려요', () => {
    loadSnapshot();
    const dock = document.querySelector('[data-testid="chat-bottom-dock"]')!;
    const actions: StripAction[] = [];
    const strip = new ResultStrip(document, (action) => actions.push(action));
    const root = strip.host.shadowRoot!;
    const click = (selector: string) => (root.querySelector(selector) as HTMLElement).click();

    strip.mount(dock);
    strip.render(pending, 'inserted');
    click('.body .name');
    click('.act');
    strip.render(pending, 'missing');
    click('.act');

    expect(actions).toEqual(['details', 'ask-drop', 'reinsert']);
  });

  it('걷었다가 다시 붙이면 지난 판정의 글이 남지 않아요', () => {
    loadSnapshot();
    const dock = document.querySelector('[data-testid="chat-bottom-dock"]')!;
    const strip = new ResultStrip(document, () => {});
    const root = strip.host.shadowRoot!;
    const statuses: ResultStatus[] = ['inserted', 'inserted'];

    strip.mount(dock);
    strip.render(pending, statuses[0]!);
    strip.unmount();
    expect(strip.isShown).toBe(false);
    expect(root.querySelector('.strip')!.innerHTML).toBe('');

    strip.mount(dock);
    strip.render({ ...pending, id: 'roll-2', face: 9, foe: [5], foeFinal: 5, final: 9, answerId: 'yes' }, statuses[1]!);
    expect(root.querySelector('.name')!.textContent).toBe('성공');
    expect(root.querySelector('.die[data-side="me"] b')!.textContent).toBe('9');
    expect(root.querySelector('.die[data-side="foe"] b')!.textContent).toBe('5');
  });
});
