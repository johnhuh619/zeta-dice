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
});
