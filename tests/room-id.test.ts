import { describe, expect, it } from 'vitest';
import { parseRoomId } from '../src/core/room-id';

describe('방 id 읽기', () => {
  it('언어 경로가 있는 대화방 주소에서 방 id를 읽어요', () => {
    expect(parseRoomId('https://zeta-ai.io/ko/rooms/abc123')).toBe('abc123');
    expect(parseRoomId('https://zeta-ai.io/en/rooms/abc123/?tab=1#x')).toBe('abc123');
  });

  it('대화방이 아닌 주소는 null이에요', () => {
    expect(parseRoomId('https://zeta-ai.io/ko')).toBeNull();
    expect(parseRoomId('https://zeta-ai.io/ko/plots/abc')).toBeNull();
    expect(parseRoomId('not a url')).toBeNull();
  });
});
