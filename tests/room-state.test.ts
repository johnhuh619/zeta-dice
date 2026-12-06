import { describe, expect, it } from 'vitest';
import {
  HISTORY_LIMIT,
  attachMessageKey,
  confirmSent,
  dropPending,
  emptyRoom,
  normalizeRoom,
  recordForMessage,
  startRoll,
  type RoomState,
} from '../src/core/room-state';

const roll = (state: RoomState, face: number, luckUsed = false, id = 'r1') =>
  startRoll(state, { id, face, luckUsed, rolledAt: 1, afterIndex: 10 });

function rolled(state: RoomState, face: number, luckUsed = false, id = 'r1'): RoomState {
  const outcome = roll(state, face, luckUsed, id);
  if (!outcome.ok) throw new Error(outcome.reason);
  return outcome.state;
}

describe('대기 중인 판정의 잠금', () => {
  it('굴리면 대기 중인 판정이 생겨요', () => {
    const state = rolled(emptyRoom(), 7);
    expect(state.pending).toMatchObject({ face: 7, final: 7, answerId: 'yes-but', afterIndex: 10 });
  });

  it('대기 중인 판정이 있으면 다시 굴릴 수 없어요', () => {
    const state = rolled(emptyRoom(), 7);
    expect(roll(state, 12, false, 'r2')).toEqual({ ok: false, reason: 'pending' });
  });

  it('운이 없으면 운을 걸 수 없어요', () => {
    expect(roll(emptyRoom(), 3, true)).toEqual({ ok: false, reason: 'no-luck' });
  });

  it('건 운은 굴리는 순간 소모되고 눈에 1이 더해져요', () => {
    const state = rolled({ ...emptyRoom(), luck: 2 }, 11, true);
    expect(state.luck).toBe(1);
    expect(state.pending).toMatchObject({ face: 11, final: 12, answerId: 'yes-and', luckUsed: true });
  });
});

describe('전송 확인', () => {
  it('"아니" 계열을 보내면 운을 하나 얻고 대기가 풀려요', () => {
    const state = confirmSent(rolled(emptyRoom(), 3), 'r1', 5);
    expect(state.luck).toBe(1);
    expect(state.pending).toBeNull();
    expect(state.history).toEqual([
      expect.objectContaining({ id: 'r1', final: 3, answerId: 'no', outcome: 'sent', endedAt: 5 }),
    ]);
  });

  it('"예" 계열을 보내면 운은 그대로예요', () => {
    const state = confirmSent(rolled(emptyRoom(), 9), 'r1', 5);
    expect(state.luck).toBe(0);
    expect(state.pending).toBeNull();
  });

  it('운은 3을 넘지 않아요', () => {
    const state = confirmSent(rolled({ ...emptyRoom(), luck: 3 }, 1), 'r1', 5);
    expect(state.luck).toBe(3);
  });

  it('운을 걸어 "아니"가 나와도 운을 하나 얻어요(소모 뒤 지급)', () => {
    const state = confirmSent(rolled({ ...emptyRoom(), luck: 1 }, 2, true), 'r1', 5);
    expect(state.pending).toBeNull();
    expect(state.luck).toBe(1);
  });

  it('다른 굴림의 확인은 무시해요', () => {
    const before = rolled(emptyRoom(), 3);
    expect(confirmSent(before, 'other', 5)).toBe(before);
    expect(confirmSent(emptyRoom(), 'r1', 5)).toEqual(emptyRoom());
  });
});

describe('내려놓기', () => {
  it('내려놓으면 대기가 풀리고, 건 운은 돌아오지 않고, "아니"여도 운을 얻지 못해요', () => {
    const state = dropPending(rolled({ ...emptyRoom(), luck: 1 }, 1, true), 9);
    expect(state.luck).toBe(0);
    expect(state.pending).toBeNull();
    expect(state.history.at(-1)).toMatchObject({ outcome: 'dropped', endedAt: 9 });
  });

  it('내려놓은 뒤에는 다시 굴릴 수 있어요', () => {
    const state = dropPending(rolled(emptyRoom(), 4), 9);
    expect(roll(state, 6, false, 'r2').ok).toBe(true);
  });
});

describe('굴림 기록', () => {
  it('보낸 굴림에 말풍선 키를 한 번만 이어요', () => {
    let state = confirmSent(rolled(emptyRoom(), 4), 'r1', 5);
    state = attachMessageKey(state, 'r1', 'message-MESSAGE-1');
    expect(recordForMessage(state, 'message-MESSAGE-1')?.final).toBe(4);
    expect(attachMessageKey(state, 'r1', 'message-MESSAGE-2')).toBe(state);
  });

  it(`최근 ${HISTORY_LIMIT}개만 남겨요`, () => {
    let state = emptyRoom();
    for (let i = 0; i < HISTORY_LIMIT + 5; i++) state = dropPending(rolled(state, 6, false, `r${i}`), i);
    expect(state.history).toHaveLength(HISTORY_LIMIT);
    expect(state.history[0]?.id).toBe('r5');
  });
});

describe('저장소 값 읽기', () => {
  it('깨진 값은 빈 방으로 봐요', () => {
    expect(normalizeRoom(undefined)).toEqual(emptyRoom());
    expect(normalizeRoom('x')).toEqual(emptyRoom());
    expect(normalizeRoom({ luck: 99, pending: { id: 1 }, history: [null] })).toEqual({ ...emptyRoom(), luck: 3 });
  });

  it('저장한 값을 그대로 되살려요', () => {
    const state = rolled({ ...emptyRoom(), luck: 2 }, 8);
    expect(normalizeRoom(JSON.parse(JSON.stringify(state)))).toEqual(state);
  });
});
