// @vitest-environment happy-dom
import { beforeEach, describe, expect, it } from 'vitest';
import { ensureDiceButton, removeDiceButtons } from '../src/frame/dice-button';
import { loadSnapshot } from './dom-fixture';

const noop = () => {};
const buttons = () => document.querySelectorAll('zeta-dice-button');

describe('주사위 버튼(스냅샷 구조)', () => {
  beforeEach(() => loadSnapshot());

  it('오른쪽 버튼 묶음에서 전송 버튼 바로 앞에 넣어요', () => {
    ensureDiceButton(document, noop, false);
    const host = buttons()[0]!;
    expect(host.nextElementSibling?.querySelector('[data-testid="chat-send-button"]')).not.toBeNull();
    expect(host.previousElementSibling?.querySelector('[aria-label="Insert asterisk"]')).not.toBeNull();
  });

  it('여러 번 불러도 하나만 있어요', () => {
    ensureDiceButton(document, noop, false);
    ensureDiceButton(document, noop, false);
    expect(buttons()).toHaveLength(1);
  });

  it('입력 영역을 다시 그리면 새 자리에 하나만 다시 넣어요', () => {
    ensureDiceButton(document, noop, false);
    const dock = document.querySelector('[data-testid="chat-bottom-dock"]')!;
    const html = dock.outerHTML.replace(/<zeta-dice-button[\s\S]*?<\/zeta-dice-button>/, '');
    dock.outerHTML = html;
    expect(buttons()).toHaveLength(0);
    ensureDiceButton(document, noop, false);
    expect(buttons()).toHaveLength(1);
  });

  it('엉뚱한 곳에 남은 버튼은 지우고 하나만 남겨요', () => {
    ensureDiceButton(document, noop, false);
    document.body.append(document.createElement('zeta-dice-button'));
    ensureDiceButton(document, noop, false);
    expect(buttons()).toHaveLength(1);
  });

  it('전송 버튼을 찾지 못하면 아무것도 넣지 않아요', () => {
    document.querySelector('[data-testid="chat-send-button"]')!.remove();
    ensureDiceButton(document, noop, false);
    expect(buttons()).toHaveLength(0);
  });

  it('버튼을 누르면 콜백을 부르고, 끄면 사라져요', () => {
    let pressed = 0;
    ensureDiceButton(document, () => pressed++, false);
    buttons()[0]!.shadowRoot!.querySelector('button')!.click();
    expect(pressed).toBe(1);
    removeDiceButtons(document);
    expect(buttons()).toHaveLength(0);
  });
});
