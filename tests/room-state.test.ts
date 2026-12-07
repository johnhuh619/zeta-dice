import { describe, expect, it } from 'vitest';
import {
  HISTORY_LIMIT,
  attachMessageKey,
  confirmSent,
  dropPending,
  emptyRoom,
  luckDayOf,
  normalizeRoom,
  recordForMessage,
  refillDaily,
  startRoll,
  type RoomState,
} from '../src/core/room-state';

/** 운을 걸면 두 번째 눈(second)도 함께 넘깁니다. 따로 정하지 않으면 4입니다. */
const roll = (state: RoomState, face: number, luckUsed = false, id = 'r1', second = 4) =>
  startRoll(state, { id, face, ...(luckUsed ? { second } : {}), luckUsed, rolledAt: 1, afterIndex: 10 });

function rolled(state: RoomState, face: number, luckUsed = false, id = 'r1', second = 4): RoomState {
  const outcome = roll(state, face, luckUsed, id, second);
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

  it('건 운은 굴리는 순간 소모되고, 두 눈 가운데 높은 쪽을 써요', () => {
    const state = rolled({ ...emptyRoom(), luck: 2 }, 3, true, 'r1', 12);
    expect(state.luck).toBe(1);
    expect(state.pending).toMatchObject({ face: 3, second: 12, final: 12, answerId: 'yes-and', luckUsed: true });
  });

  it('첫 번째 눈이 더 높으면 첫 번째 눈을 써요', () => {
    const state = rolled({ ...emptyRoom(), luck: 1 }, 9, true, 'r1', 2);
    expect(state.pending).toMatchObject({ face: 9, second: 2, final: 9, answerId: 'yes' });
  });

  it('운을 걸었는데 둘 다 1이면 대실패예요', () => {
    const state = rolled({ ...emptyRoom(), luck: 1 }, 1, true, 'r1', 1);
    expect(state.pending).toMatchObject({ final: 1, answerId: 'no-and' });
  });

  it('운을 걸지 않으면 두 번째 눈이 와도 쓰지 않고 남기지 않아요', () => {
    const outcome = startRoll(emptyRoom(), { id: 'r1', face: 3, second: 12, luckUsed: false, rolledAt: 1, afterIndex: 10 });
    if (!outcome.ok) throw new Error(outcome.reason);
    expect(outcome.pending.final).toBe(3);
    expect('second' in outcome.pending).toBe(false);
  });

  it('운을 걸었는데 두 번째 눈이 없으면 굴리지 않아요', () => {
    const state = { ...emptyRoom(), luck: 1 };
    expect(startRoll(state, { id: 'r1', face: 3, luckUsed: true, rolledAt: 1, afterIndex: 10 })).toEqual({
      ok: false,
      reason: 'no-second',
    });
  });
});

describe('전송 확인', () => {
  it('실패 쪽 답을 보내면 운을 하나 얻고 대기가 풀려요', () => {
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

  it('운을 걸어 실패가 나와도 운을 하나 얻어요(소모 뒤 지급)', () => {
    const state = confirmSent(rolled({ ...emptyRoom(), luck: 1 }, 2, true), 'r1', 5);
    expect(state.pending).toBeNull();
    expect(state.luck).toBe(1);
  });

  it('다른 굴림의 확인은 무시해요', () => {
    const before = rolled(emptyRoom(), 3);
    expect(confirmSent(before, 'other', 5)).toBe(before);
    expect(confirmSent(emptyRoom(), 'r1', 5)).toEqual(emptyRoom());
  });

  it('보내거나 내려놓아도 운을 채운 날짜는 그대로 남아요', () => {
    const start = refillDaily(emptyRoom(), '2026-12-08');
    expect(confirmSent(rolled(start, 3), 'r1', 5).luckDay).toBe('2026-12-08');
    expect(dropPending(rolled(start, 3), 9).luckDay).toBe('2026-12-08');
  });
});

describe('날마다 채워지는 운', () => {
  it('오늘 처음이고 운이 없으면 하나로 채워요', () => {
    const state = refillDaily(emptyRoom(), '2026-12-08');
    expect(state).toMatchObject({ luck: 1, luckDay: '2026-12-08' });
  });

  it('같은 날에는 다시 채우지 않아요', () => {
    const morning = refillDaily(emptyRoom(), '2026-12-08');
    const spent = { ...morning, luck: 0 };
    expect(refillDaily(spent, '2026-12-08')).toBe(spent);
  });

  it('이미 가진 운에 더하지 않아요(채울 뿐이에요)', () => {
    const state = refillDaily({ ...emptyRoom(), luck: 2, luckDay: '2026-12-07' }, '2026-12-08');
    expect(state).toMatchObject({ luck: 2, luckDay: '2026-12-08' });
  });

  it('날이 바뀌면 다시 채워요', () => {
    const state = refillDaily({ ...emptyRoom(), luck: 0, luckDay: '2026-12-07' }, '2026-12-08');
    expect(state.luck).toBe(1);
  });

  it('하루는 오전 9시에 바뀌어요', () => {
    expect(luckDayOf(new Date(2026, 11, 8, 8, 59).getTime())).toBe('2026-12-07');
    expect(luckDayOf(new Date(2026, 11, 8, 9, 0).getTime())).toBe('2026-12-08');
    expect(luckDayOf(new Date(2026, 11, 9, 0, 30).getTime())).toBe('2026-12-08');
    expect(luckDayOf(new Date(2027, 0, 1, 3, 0).getTime())).toBe('2026-12-31');
  });
});

describe('내려놓기', () => {
  it('내려놓으면 대기가 풀리고, 건 운은 돌아오지 않고, 실패여도 운을 얻지 못해요', () => {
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

  it('운을 건 굴림과 채운 날짜도 되살려요', () => {
    const state = rolled(refillDaily(emptyRoom(), '2026-12-08'), 3, true, 'r1', 11);
    expect(normalizeRoom(JSON.parse(JSON.stringify(state)))).toEqual(state);
  });

  it('날짜 모양이 아닌 값은 버려요', () => {
    expect(normalizeRoom({ luck: 1, luckDay: 'tomorrow', pending: null, history: [] })).toEqual({
      ...emptyRoom(),
      luck: 1,
    });
  });

  it('눈에 1을 더하던 예전 기록(두 번째 눈 없음)도 읽어요', () => {
    const old = { id: 'old', face: 11, luckUsed: true, final: 12, answerId: 'yes-and', rolledAt: 1, afterIndex: 3 };
    expect(normalizeRoom({ luck: 0, pending: old, history: [] }).pending).toEqual(old);
  });

  it('두 번째 눈이 범위를 벗어난 판정은 버려요', () => {
    const bad = { id: 'x', face: 3, second: 99, luckUsed: true, final: 12, answerId: 'yes-and', rolledAt: 1, afterIndex: 3 };
    expect(normalizeRoom({ luck: 0, pending: bad, history: [] }).pending).toBeNull();
  });
});
