// @vitest-environment happy-dom
import { describe, expect, it } from 'vitest';
import type { PendingRoll } from '../src/core/room-state';
import type { ResultStatus } from '../src/frame/panel-view';
import { ResultStrip, stripParts, type StripAction } from '../src/frame/result-strip';
import { loadSnapshot } from './dom-fixture';

const pending: PendingRoll = {
  id: 'roll-1',
  face: 3,
  final: 3,
  luckUsed: false,
  answerId: 'no',
  rolledAt: 0,
  afterIndex: 0,
};

describe('입력창 위의 한 줄 띠', () => {
  it('눈과 등급을 보여 주고, 지문을 붙였으면 내려놓기만 둬요', () => {
    for (const status of ['inserted', 'present'] as const) {
      expect(stripParts(pending, status)).toEqual({
        eyes: '3',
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

  it('주사위를 둘 굴렸으면 판정에 쓰인 눈만 보여 줘요', () => {
    const two: PendingRoll = { ...pending, face: 3, second: 10, final: 10, luckUsed: true, answerId: 'yes' };
    expect(stripParts(two, 'inserted')).toMatchObject({ eyes: '10', name: '성공' });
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
    strip.render({ ...pending, id: 'roll-2', face: 9, final: 9, answerId: 'yes' }, statuses[1]!);
    expect(root.querySelector('.name')!.textContent).toBe('성공');
    expect(root.querySelector('.die b')!.textContent).toBe('9');
  });
});
