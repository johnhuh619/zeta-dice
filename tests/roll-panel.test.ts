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

  it('액운이 붙은 굴림은 주사위 둘 가운데 낮은 눈을 쓰고, 높은 쪽을 흐리게 표시해요', () => {
    loadSnapshot();
    const dock = document.querySelector('[data-testid="chat-bottom-dock"]')!;
    const panel = new RollPanel(document, () => {});
    const root = panel.host.shadowRoot!;
    const cursed: PendingRoll = { ...pending, face: 11, second: 3, final: 3, cursed: true, answerId: 'no' };

    panel.mount(dock);
    panel.render({ kind: 'result', pending: cursed, status: 'inserted', confirmDrop: true, luck: 0 });

    const dice = [...root.querySelectorAll('.dice-pair .die')];
    expect(dice.map((d) => d.querySelector('b')!.textContent)).toEqual(['11', '3']);
    expect(dice[0]!.hasAttribute('data-dropped')).toBe(true);
    expect(root.querySelector('.detail')!.textContent).toContain('눈 11 · 3 가운데 낮은 3');
    expect(root.querySelector('.confirm')!.textContent).toContain('액운은 그대로 남아요');
  });

  it('굴리기 전에 액운이 붙어 있으면 알려 주고, 운을 걸면 씻을 수 있다고 보여 줘요', () => {
    loadSnapshot();
    const dock = document.querySelector('[data-testid="chat-bottom-dock"]')!;
    const panel = new RollPanel(document, () => {});
    const root = panel.host.shadowRoot!;
    const pcts = () => [...root.querySelectorAll('.odds .pct')].map((n) => n.textContent);

    panel.mount(dock);
    panel.render({ kind: 'ready', luck: 1, bet: false, cursed: true });
    expect(root.querySelector('.curse')!.textContent).toContain('낮은 눈');
    expect(pcts()).toEqual(['1%', '10%', '23%', '22%', '28%', '16%']);
    expect(root.querySelector('.bet')!.textContent).toBe('운 하나로 액운 씻기');

    panel.render({ kind: 'ready', luck: 1, bet: true, cursed: true });
    expect(root.querySelector('.curse')!.textContent).toContain('주사위 하나만');
    expect(pcts()).toEqual(['8%', '25%', '25%', '17%', '17%', '8%']);
  });

  it('결과마다 따라오는 규칙을 한 줄로 알려 줘요', () => {
    loadSnapshot();
    const dock = document.querySelector('[data-testid="chat-bottom-dock"]')!;
    const panel = new RollPanel(document, () => {});
    const root = panel.host.shadowRoot!;
    const gain = (face: number, answerId: PendingRoll['answerId']) => {
      panel.render({ kind: 'result', pending: { ...pending, face, final: face, answerId }, status: 'inserted', confirmDrop: false, luck: 0 });
      return root.querySelector('.gain')?.textContent ?? '';
    };

    panel.mount(dock);
    expect(gain(1, 'no-and')).toContain('액운');
    expect(gain(3, 'no')).toBe('');
    expect(gain(4, 'no-but')).toContain('운을 하나 얻어요');
    expect(gain(8, 'yes-but')).toBe('');
    expect(gain(12, 'yes-and')).toContain('운을 하나 얻어요');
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
