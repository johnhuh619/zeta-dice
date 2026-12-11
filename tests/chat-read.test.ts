// @vitest-environment happy-dom
import { beforeEach, describe, expect, it } from 'vitest';
import { readLastCharacterTurn } from '../src/zeta/chat-read';
import { messageIndex, readRoomTitle } from '../src/zeta/selectors';

/**
 * 인카운터(readTail)와 장면(readFoe)이 함께 쓰는 턴 읽기에서, 두 쪽이 달리 보는 곳만 확인합니다.
 * 턴 묶기 자체는 tests/encounter-watch.test.ts와 tests/scene-watch.test.ts가 실제 제타 모양으로 지킵니다.
 */

const AVATAR = '<button type="button"><img width="32" height="32" alt="" src=""></button>';
const userItem = (index: number, key = 'message-u' + index) =>
  '<div data-index="' + index + '" data-key="' + key + '"><div><div><span>유저</span><div><div>문을 연다</div></div></div>' + AVATAR + '</div></div>';
const replyItem = (index: number) =>
  '<div data-index="' + index + '" data-key="message-r' + index + '"><div><div><p><em>문이 열렸다.</em></p></div>' +
  '<div>' + AVATAR + '<div><span>캐릭터</span><div><p>들어와.</p></div></div></div></div></div>';
const PAGE = '<div id="list"></div><button type="button" data-testid="chat-send-button"></button>';

const add = (html: string) => document.querySelector('#list')!.insertAdjacentHTML('beforeend', html);
const setGenerating = (on: boolean) => ((document.querySelector('[data-testid="chat-send-button"]') as HTMLButtonElement).disabled = on);
const indexes = (items: Element[]) => items.map(messageIndex);

beforeEach(() => {
  document.body.innerHTML = PAGE;
  add(userItem(10));
  add(replyItem(11));
  add(replyItem(12));
});

describe('마지막 캐릭터 턴 읽기', () => {
  it('끝이 캐릭터면 두 옵션이 같은 턴을 읽어요', () => {
    for (const skipTrailingUser of [false, true]) {
      const turn = readLastCharacterTurn(document, { skipTrailingUser });
      expect(turn.kind).toBe('character');
      if (turn.kind !== 'character') return;
      expect(indexes(turn.items)).toEqual([11, 12]);
      expect(turn.asked && messageIndex(turn.asked)).toBe(10);
      expect(turn.trailingUser).toBe(false);
      expect(turn.generating).toBe(false);
    }
  });

  it('끝이 내 메시지면 건너뛰지 않을 때는 user, 건너뛸 때는 그 앞의 턴이에요', () => {
    add(userItem(13, 'pending-u13'));
    const tail = readLastCharacterTurn(document, { skipTrailingUser: false });
    expect(tail.kind === 'user' && messageIndex(tail.item)).toBe(13);
    const foe = readLastCharacterTurn(document, { skipTrailingUser: true });
    expect(foe.kind).toBe('character');
    if (foe.kind !== 'character') return;
    expect(indexes(foe.items)).toEqual([11, 12]);
    expect(foe.trailingUser).toBe(true);
  });

  it('끝난 턴은 답변을 받는 중이어도 받는 중으로 보지 않아요', () => {
    add(userItem(13, 'pending-u13'));
    setGenerating(true);
    const foe = readLastCharacterTurn(document, { skipTrailingUser: true });
    expect(foe.kind === 'character' && foe.generating).toBe(false);
  });

  it('마지막 턴은 전송 버튼이 비활성이거나 앞의 내 메시지가 저장 전이면 받는 중이에요', () => {
    setGenerating(true);
    const byButton = readLastCharacterTurn(document, { skipTrailingUser: false });
    expect(byButton.kind === 'character' && byButton.generating).toBe(true);
    setGenerating(false);
    document.querySelector('[data-index="10"]')!.setAttribute('data-key', 'pending-u10');
    const byKey = readLastCharacterTurn(document, { skipTrailingUser: true });
    expect(byKey.kind === 'character' && byKey.generating).toBe(true);
  });

  it('내 메시지만 있으면 건너뛸 때는 빈 것이에요', () => {
    document.body.innerHTML = PAGE;
    expect(readLastCharacterTurn(document, { skipTrailingUser: true })).toEqual({ kind: 'empty' });
    add(userItem(1));
    expect(readLastCharacterTurn(document, { skipTrailingUser: true })).toEqual({ kind: 'empty' });
    expect(readLastCharacterTurn(document, { skipTrailingUser: false }).kind).toBe('user');
  });

  it('번호가 건너뛰면 거기서 턴을 끊어요', () => {
    add(replyItem(14));
    const turn = readLastCharacterTurn(document, { skipTrailingUser: false });
    expect(turn.kind === 'character' && indexes(turn.items)).toEqual([14]);
    expect(turn.kind === 'character' && turn.asked).toBeNull();
  });
});

describe('바깥 페이지의 방 제목', () => {
  it('플롯 프로필 단추의 글자를 띄어쓰기를 줄여 100자까지 읽고, 없으면 null이에요', () => {
    document.body.innerHTML = '<header><button type="button" aria-label="Open plot profile"> 자고 일어나니\n  모습이 바뀌어 있었다 </button></header>';
    expect(readRoomTitle(document)).toBe('자고 일어나니 모습이 바뀌어 있었다');
    document.body.innerHTML = '<button type="button" aria-label="Open plot profile">' + '가'.repeat(150) + '</button>';
    expect(readRoomTitle(document)).toBe('가'.repeat(100));
    document.body.innerHTML = '<button type="button" aria-label="Open plot profile">  </button>';
    expect(readRoomTitle(document)).toBeNull();
    document.body.innerHTML = '';
    expect(readRoomTitle(document)).toBeNull();
  });
});
