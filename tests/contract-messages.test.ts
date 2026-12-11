import { describe, expect, it } from 'vitest';
import { ROUTES, isMessageType, type MessageType } from '../src/contract/messages';

/**
 * 메시지 계약의 길 표(ROUTES)가 예전의 이름 규칙과 같은 길을 주는지 고정합니다.
 * 예전 백그라운드는 이름이 dice-로 시작하면 바깥 페이지(판)로, stage-로 시작하면 채팅 프레임으로 중계했고,
 * 그 밖의 이름은 중계하지 않았습니다. 이미 열린 탭의 옛 스크립트와 맞도록 이 규칙은 그대로여야 합니다.
 */

const types = Object.keys(ROUTES) as MessageType[];
const content = (end: string) => end === 'page' || end === 'frame';

describe('메시지 길 표', () => {
  it('지금 쓰는 메시지 이름이 모두 표에 있어요', () => {
    expect([...types].sort()).toEqual(
      [
        'dice-full-key',
        'dice-fx-skip',
        'dice-rolled',
        'dice-state',
        'encounter-judge',
        'get-room',
        'get-tab-room',
        'room',
        'room-changed',
        'room-title',
        'stage-bet',
        'stage-dismiss',
        'stage-full',
        'stage-hello',
        'stage-played',
        'stage-poke',
        'stage-roll',
        'theme-pick',
      ].sort(),
    );
  });

  it.each(types)('%s의 중계 여부와 받는 쪽이 이름의 앞부분 규칙과 같아요', (type) => {
    const route = ROUTES[type];
    const relayed = content(route.from) && content(route.to);
    if (type.startsWith('dice-')) expect(route).toEqual({ from: 'frame', to: 'page' });
    else if (type.startsWith('stage-')) expect(route).toEqual({ from: 'page', to: 'frame' });
    else expect(relayed).toBe(false);
  });

  it('백그라운드가 받거나 보내는 메시지는 정해져 있어요', () => {
    expect(ROUTES['room-changed']).toEqual({ from: 'page', to: 'background' });
    expect(ROUTES['room-title']).toEqual({ from: 'page', to: 'background' });
    expect(ROUTES['get-room']).toEqual({ from: 'frame', to: 'background' });
    expect(ROUTES.room).toEqual({ from: 'background', to: 'frame' });
    expect(ROUTES['get-tab-room']).toEqual({ from: 'popup', to: 'background' });
    expect(ROUTES['encounter-judge']).toEqual({ from: 'frame', to: 'background' });
    expect(ROUTES['theme-pick']).toEqual({ from: 'frame', to: 'background' });
  });

  it('표에 없는 이름이나 글자가 아닌 것은 메시지 이름이 아니에요', () => {
    expect(isMessageType('stage-roll')).toBe(true);
    for (const type of ['dicey', 'something-else', 'toString', '__proto__', '', undefined, null, 3]) {
      expect(isMessageType(type)).toBe(false);
    }
  });
});
