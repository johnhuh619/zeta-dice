// @vitest-environment happy-dom
import { describe, expect, it } from 'vitest';
import { RollPanel } from '../src/frame/roll-panel';
import type { PendingRoll } from '../src/core/room-state';
import { loadSnapshot } from './dom-fixture';

const pending: PendingRoll = {
  id: 'roll-1',
  face: 8,
  final: 8,
  luckUsed: false,
  answerId: 'yes-but',
  rolledAt: 0,
  afterIndex: 0,
};

describe('굴림 패널', () => {
  it('닫았다가 다시 열면 지난 결과의 문구와 버튼이 남지 않아요', () => {
    loadSnapshot();
    const dock = document.querySelector('[data-testid="chat-bottom-dock"]')!;
    const panel = new RollPanel(document, () => {});
    const root = panel.host.shadowRoot!;

    panel.mount(dock);
    panel.render({ kind: 'result', pending, status: 'inserted', confirmDrop: false, luck: 0 });
    expect(root.querySelector('[data-action="ask-drop"]')).not.toBeNull();

    // 전송이 확인되어 패널이 닫힌 뒤, 빈 입력창에서 다시 연 상황입니다.
    panel.unmount();
    panel.mount(dock);
    panel.render({ kind: 'hint' });

    expect(root.querySelector('.main')!.textContent).toContain('시도를 먼저 써 주세요.');
    expect(root.querySelector('[data-action="ask-drop"]')).toBeNull();
    expect(root.querySelector('.foot')!.innerHTML).toBe('');
  });

  it('운을 건 굴림은 주사위 둘을 보여 주고, 쓰지 않은 쪽을 흐리게 표시해요', () => {
    loadSnapshot();
    const dock = document.querySelector('[data-testid="chat-bottom-dock"]')!;
    const panel = new RollPanel(document, () => {});
    const root = panel.host.shadowRoot!;
    const lucky: PendingRoll = { ...pending, face: 4, second: 12, final: 12, luckUsed: true, answerId: 'yes-and' };

    panel.mount(dock);
    panel.render({ kind: 'result', pending: lucky, status: 'inserted', confirmDrop: false, luck: 0 });

    const dice = [...root.querySelectorAll('.dice-pair .die')];
    expect(dice.map((d) => d.querySelector('b')!.textContent)).toEqual(['4', '12']);
    expect(dice[0]!.hasAttribute('data-dropped')).toBe(true);
    expect(dice[1]!.getAttribute('data-crit')).toBe('high');
    expect(root.querySelector('.detail')!.textContent).toContain('눈 4 · 12 가운데 높은 12');
  });

  it('눈에 1을 더하던 예전 판정은 예전 풀이로 보여 줘요', () => {
    loadSnapshot();
    const dock = document.querySelector('[data-testid="chat-bottom-dock"]')!;
    const panel = new RollPanel(document, () => {});
    const old: PendingRoll = { ...pending, face: 11, final: 12, luckUsed: true, answerId: 'yes-and' };

    panel.mount(dock);
    panel.render({ kind: 'result', pending: old, status: 'inserted', confirmDrop: false, luck: 0 });

    expect(panel.host.shadowRoot!.querySelectorAll('.die')).toHaveLength(1);
    expect(panel.host.shadowRoot!.querySelector('.detail')!.textContent).toContain('눈 11 + 운 1 = 12');
  });
});
