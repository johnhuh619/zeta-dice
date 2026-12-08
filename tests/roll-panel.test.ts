// @vitest-environment happy-dom
import { describe, expect, it } from 'vitest';
import { RollPanel } from '../src/frame/roll-panel';
import { announceText, type PanelView } from '../src/frame/panel-view';
import type { PendingRoll } from '../src/core/room-state';
import { loadSnapshot } from './dom-fixture';

/** 상대 6 대 나 8: 차이 +2로 겨우 성공 */
const pending: PendingRoll = {
  id: 'roll-1',
  face: 8,
  foe: [6],
  foeFinal: 6,
  final: 8,
  luckUsed: false,
  answerId: 'yes-but',
  rolledAt: 0,
  afterIndex: 0,
};

function openPanel() {
  loadSnapshot();
  const dock = document.querySelector('[data-testid="chat-bottom-dock"]')!;
  const panel = new RollPanel(document, () => {});
  panel.mount(dock);
  const root = panel.host.shadowRoot!;
  const show = (view: PanelView) => panel.render(view);
  const result = (roll: PendingRoll, confirmDrop = false) =>
    show({ kind: 'result', pending: roll, status: 'inserted', confirmDrop, luck: 0 });
  /** 쪽마다 주사위의 눈과 표시. 흐린 주사위는 ":버림", 강조는 ":크게"나 ":작게"를 붙입니다. */
  const dice = (side: 'foe' | 'me') =>
    [...root.querySelectorAll(`.side[data-side="${side}"] .die`)].map(
      (d) =>
        d.querySelector('b')!.textContent! +
        (d.hasAttribute('data-dropped') ? ':버림' : '') +
        (d.getAttribute('data-crit') === 'high' ? ':크게' : d.getAttribute('data-crit') === 'low' ? ':작게' : ''),
    );
  const text = (selector: string) => root.querySelector(selector)?.textContent ?? '';
  return { panel, root, show, result, dice, text };
}

describe('굴림 패널', () => {
  it('닫았다가 다시 열면 지난 결과의 문구와 버튼이 남지 않아요', () => {
    const { panel, root, result } = openPanel();
    result(pending);
    expect(root.querySelector('[data-action="ask-drop"]')).not.toBeNull();

    // 전송이 확인되어 패널이 닫힌 뒤, 빈 입력창에서 다시 연 상황입니다.
    panel.unmount();
    panel.mount(document.querySelector('[data-testid="chat-bottom-dock"]')!);
    panel.render({ kind: 'hint' });

    expect(root.querySelector('.main')!.textContent).toContain('시도를 먼저 써 주세요.');
    expect(root.querySelector('[data-action="ask-drop"]')).toBeNull();
    expect(root.querySelector('.foot')!.innerHTML).toBe('');
  });

  it('맞굴림 결과는 왼쪽에 상대, 오른쪽에 나의 주사위와 차이를 보여 줘요', () => {
    const { result, dice, text } = openPanel();
    result({ ...pending, face: 9, foe: [5], foeFinal: 5, final: 9, answerId: 'yes' });
    expect(dice('foe')).toEqual(['5']);
    expect(dice('me')).toEqual(['9']);
    expect(text('.duel')).toBe('5상대대9나');
    expect(text('.answer')).toBe('성공');
    expect(text('.detail')).toBe('5 대 9 · 차이 +4');
  });

  it('운을 건 굴림은 내 주사위 둘 가운데 쓰지 않은 쪽을 흐리게 보여 줘요', () => {
    const { result, dice, text } = openPanel();
    result({ ...pending, face: 4, second: 12, foe: [4], foeFinal: 4, final: 12, luckUsed: true, answerId: 'yes-and' });
    expect(dice('foe')).toEqual(['4']);
    expect(dice('me')).toEqual(['4:버림', '12:크게']);
    expect(text('.detail')).toBe('4 대 12 · 차이 +8 · 운으로 내 주사위가 둘');
  });

  it('액운이 붙은 굴림은 상대 주사위 둘 가운데 쓰지 않은 쪽을 흐리게 보여 줘요', () => {
    const { result, dice, text } = openPanel();
    result({ ...pending, face: 6, foe: [3, 11], foeFinal: 11, final: 6, cursed: true, answerId: 'no' }, true);
    expect(dice('foe')).toEqual(['3:버림', '11']);
    expect(dice('me')).toEqual(['6']);
    expect(text('.detail')).toBe('11 대 6 · 차이 -5 · 액운으로 상대 주사위가 둘');
    expect(text('.confirm')).toContain('액운은 그대로 남아요');
  });

  it('대성공과 대실패는 눈이 아니라 등급으로 강조해요', () => {
    const { result, dice } = openPanel();
    result({ ...pending, face: 3, foe: [12], foeFinal: 12, final: 3, answerId: 'no-and' });
    expect(dice('me')).toEqual(['3:작게']);
    result({ ...pending, face: 10, foe: [2], foeFinal: 2, final: 10, answerId: 'yes-and' });
    expect(dice('me')).toEqual(['10:크게']);
    result({ ...pending, face: 12, foe: [12], foeFinal: 12, final: 12, answerId: 'yes-but' });
    expect(dice('me')).toEqual(['12']);
    result({ ...pending, face: 1, foe: [1], foeFinal: 1, final: 1, answerId: 'yes-but' });
    expect(dice('me')).toEqual(['1']);
  });

  it('굴리기 전에는 차이 구간마다 확률을 보여 주고, 운과 액운에 따라 바뀌어요', () => {
    const { root, show, text } = openPanel();
    const pcts = () => [...root.querySelectorAll('.odds .pct')].map((n) => n.textContent);
    const ranges = () => [...root.querySelectorAll('.odds .range')].map((n) => n.textContent);

    show({ kind: 'ready', luck: 1, bet: false, cursed: false });
    expect(ranges()).toEqual(['+8 이상', '+3~+7', '0~+2', '-1~-2', '-3~-7', '-8 이하']);
    expect(pcts()).toEqual(['7%', '24%', '23%', '15%', '24%', '7%']);
    expect(text('.title')).toBe('성공 54%실패 46%상대와 맞굴림');

    show({ kind: 'ready', luck: 1, bet: true, cursed: false });
    expect(pcts()).toEqual(['12%', '34%', '25%', '13%', '15%', '2%']);
    expect(text('.summary b')).toBe('성공 71%');
    expect(text('.luck-hint')).toBe('내 주사위가 하나 더 올라와요.');
  });

  it('굴리기 전에 액운이 붙어 있으면 알려 주고, 운을 걸면 씻을 수 있다고 보여 줘요', () => {
    const { root, show, text } = openPanel();
    const pcts = () => [...root.querySelectorAll('.odds .pct')].map((n) => n.textContent);

    show({ kind: 'ready', luck: 1, bet: false, cursed: true });
    expect(text('.curse')).toContain('상대 주사위가 하나 더');
    expect(pcts()).toEqual(['2%', '15%', '21%', '16%', '34%', '12%']);
    expect(text('.summary b')).toBe('성공 38%');
    expect(text('.bet')).toBe('운 하나로 액운 씻기');

    show({ kind: 'ready', luck: 1, bet: true, cursed: true });
    expect(text('.curse')).toContain('하나씩 굴려요');
    expect(pcts()).toEqual(['7%', '24%', '23%', '15%', '24%', '7%']);
  });

  it('굴리는 중에는 상대와 내 주사위 하나씩, 숫자 둘이 돌아요', () => {
    const { root, show } = openPanel();
    show({ kind: 'rolling' });
    expect([...root.querySelectorAll('.side')].map((s) => s.getAttribute('data-side'))).toEqual(['foe', 'me']);
    expect(root.querySelectorAll('.die[data-state="rolling"] b')).toHaveLength(2);
    expect(root.querySelector('.answer.waiting')).not.toBeNull();
  });

  it('결과마다 따라오는 규칙을 한 줄로 알려 줘요', () => {
    const { root, result } = openPanel();
    const gain = (answerId: PendingRoll['answerId']) => {
      result({ ...pending, answerId });
      return root.querySelector('.gain')?.textContent ?? '';
    };
    expect(gain('no-and')).toContain('액운');
    expect(gain('no')).toBe('');
    expect(gain('no-but')).toContain('운을 하나 얻어요');
    expect(gain('yes-but')).toBe('');
    expect(gain('yes-and')).toContain('운을 하나 얻어요');
  });

  it('화면 낭독기에는 두 눈과 차이, 등급을 알려요', () => {
    expect(announceText({ ...pending, face: 4, foe: [5], foeFinal: 5, final: 4, answerId: 'no-but' })).toBe(
      '주사위 결과 상대 5 대 나 4, 차이 -1, 아까운 실패. 실패해요. 보내면 운을 하나 얻어요.',
    );
    expect(announceText({ ...pending, face: 6, foe: [3, 11], foeFinal: 11, final: 6, cursed: true, answerId: 'no' })).toBe(
      '주사위 결과 상대 11 대 나 6 (상대 주사위 둘: 3, 11), 차이 -5, 실패. 이번 시도는 실패해요.',
    );
  });
});

describe('혼자 굴리던 예전 판정', () => {
  const old: PendingRoll = { id: 'old', face: 8, final: 8, luckUsed: false, answerId: 'yes-but', rolledAt: 0, afterIndex: 0 };

  it('운을 건 굴림은 주사위 둘을 보여 주고, 쓰지 않은 쪽을 흐리게 표시해요', () => {
    const { root, result, text } = openPanel();
    result({ ...old, face: 4, second: 12, final: 12, luckUsed: true, answerId: 'yes-and' });
    const dice = [...root.querySelectorAll('.dice-pair .die')];
    expect(dice.map((d) => d.querySelector('b')!.textContent)).toEqual(['4', '12']);
    expect(dice[0]!.hasAttribute('data-dropped')).toBe(true);
    expect(dice[1]!.getAttribute('data-crit')).toBe('high');
    expect(root.querySelector('.duel')).toBeNull();
    expect(text('.detail')).toContain('눈 4 · 12 가운데 높은 12');
  });

  it('액운이 붙은 굴림은 둘 가운데 낮은 눈을 썼어요', () => {
    const { root, result, text } = openPanel();
    result({ ...old, face: 11, second: 3, final: 3, cursed: true, answerId: 'no' });
    const dice = [...root.querySelectorAll('.dice-pair .die')];
    expect(dice[0]!.hasAttribute('data-dropped')).toBe(true);
    expect(text('.detail')).toContain('눈 11 · 3 가운데 낮은 3');
    expect(announceText({ ...old, face: 11, second: 3, final: 3, cursed: true, answerId: 'no' })).toBe(
      '주사위 결과 3 (주사위 둘: 11, 3), 실패. 이번 시도는 실패해요.',
    );
  });

  it('눈에 1을 더하던 더 예전 판정은 예전 풀이로 보여 줘요', () => {
    const { root, result, text } = openPanel();
    result({ ...old, face: 11, final: 12, luckUsed: true, answerId: 'yes-and' });
    expect(root.querySelectorAll('.die')).toHaveLength(1);
    expect(text('.detail')).toContain('눈 11 + 운 1 = 12');
  });
});
