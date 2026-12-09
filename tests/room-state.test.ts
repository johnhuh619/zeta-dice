import { describe, expect, it } from 'vitest';
import {
  HISTORY_LIMIT,
  attachMessageKey,
  confirmSent,
  diceOf,
  dropPending,
  emptyRoom,
  luckDayOf,
  normalizeRoom,
  recordForMessage,
  refillDaily,
  startRoll,
  type RoomState,
} from '../src/core/room-state';

/**
 * 맞굴림 한 번을 굴립니다. me는 내 첫 눈, foe는 상대의 눈입니다(따로 정하지 않으면 상대 4).
 * 액운이 붙은 굴림(운을 걸지 않음)은 상대 눈이 둘 필요하므로, 하나만 주면 두 번째는 1로 채웁니다.
 * 운을 건 굴림(액운 없음)은 내 두 번째 눈(second)이 필요합니다. 따로 정하지 않으면 1입니다.
 */
interface Opts {
  foe?: number[];
  luckUsed?: boolean;
  id?: string;
  second?: number;
  encounter?: boolean;
  encounterKind?: 'crisis' | 'clash' | 'chance';
}
const roll = (state: RoomState, me: number, opts: Opts = {}) => {
  const luckUsed = opts.luckUsed ?? false;
  const cursed = state.curse === true;
  const foe = opts.foe ?? [4];
  return startRoll(state, {
    id: opts.id ?? 'r1',
    foe: cursed && !luckUsed && foe.length < 2 ? [...foe, 1] : foe,
    face: me,
    ...(luckUsed && !cursed ? { second: opts.second ?? 1 } : {}),
    luckUsed,
    ...(opts.encounter ? { encounter: true } : {}),
    ...(opts.encounterKind ? { encounterKind: opts.encounterKind } : {}),
    rolledAt: 1,
    afterIndex: 10,
  });
};

function rolled(state: RoomState, me: number, opts: Opts = {}): RoomState {
  const outcome = roll(state, me, opts);
  if (!outcome.ok) throw new Error(outcome.reason);
  return outcome.state;
}

/** 대실패(1 대 12)를 보내 액운이 붙은 방 */
const cursedRoom = (): RoomState => confirmSent(rolled(emptyRoom(), 1, { foe: [12] }), 'r1', 5);

describe('맞굴림', () => {
  it('굴리면 상대 눈과 내 눈을 함께 적고, 차이로 답을 정해요', () => {
    const state = rolled(emptyRoom(), 9, { foe: [5] });
    expect(state.pending).toMatchObject({ face: 9, foe: [5], foeFinal: 5, final: 9, answerId: 'yes', afterIndex: 10 });
    expect('second' in state.pending!).toBe(false);
  });

  it('동점은 시도한 쪽의 겨우 성공이에요', () => {
    expect(rolled(emptyRoom(), 7, { foe: [7] }).pending?.answerId).toBe('yes-but');
    expect(rolled(emptyRoom(), 12, { foe: [12] }).pending?.answerId).toBe('yes-but');
    expect(rolled(emptyRoom(), 1, { foe: [1] }).pending?.answerId).toBe('yes-but');
  });

  it('차이의 경계마다 답이 바뀌어요', () => {
    const answer = (me: number, foe: number) => rolled(emptyRoom(), me, { foe: [foe] }).pending?.answerId;
    expect([answer(9, 1), answer(8, 1), answer(4, 1), answer(3, 1), answer(3, 2)]).toEqual([
      'yes-and', 'yes', 'yes', 'yes-but', 'yes-but',
    ]);
    expect([answer(1, 2), answer(1, 3), answer(1, 4), answer(1, 8), answer(1, 9)]).toEqual([
      'no-but', 'no-but', 'no', 'no', 'no-and',
    ]);
  });

  it('상대 눈이 없으면 굴리지 않아요', () => {
    expect(startRoll(emptyRoom(), { id: 'r1', foe: [], face: 3, luckUsed: false, rolledAt: 1, afterIndex: 10 })).toEqual({
      ok: false,
      reason: 'no-foe',
    });
  });

  it('필요한 것보다 많은 눈이 와도 쓰지 않고 남기지 않아요', () => {
    const outcome = startRoll(emptyRoom(), { id: 'r1', foe: [3, 12], face: 5, second: 12, luckUsed: false, rolledAt: 1, afterIndex: 10 });
    if (!outcome.ok) throw new Error(outcome.reason);
    expect(outcome.pending).toMatchObject({ foe: [3], foeFinal: 3, final: 5, answerId: 'yes-but' });
    expect('second' in outcome.pending).toBe(false);
  });

  it('굴릴 때 인카운터가 떠 있었으면 적어 둬요', () => {
    expect(rolled(emptyRoom(), 5, { encounter: true }).pending?.encounter).toBe(true);
    expect('encounter' in rolled(emptyRoom(), 5).pending!).toBe(false);
  });

  it('인카운터의 종류도 적어 두고, 보낸 기록에도 남겨요. 인카운터 없이 굴렸으면 종류를 적지 않아요', () => {
    const state = rolled(emptyRoom(), 5, { encounter: true, encounterKind: 'crisis' });
    expect(state.pending?.encounterKind).toBe('crisis');
    expect(confirmSent(state, 'r1', 2).history.at(-1)?.encounterKind).toBe('crisis');
    expect('encounterKind' in rolled(emptyRoom(), 5, { encounterKind: 'crisis' }).pending!).toBe(false);
  });
});

describe('대기 중인 판정의 잠금', () => {
  it('대기 중인 판정이 있으면 다시 굴릴 수 없어요', () => {
    const state = rolled(emptyRoom(), 7);
    expect(roll(state, 12, { id: 'r2' })).toEqual({ ok: false, reason: 'pending' });
  });

  it('운이 없으면 운을 걸 수 없어요', () => {
    expect(roll(emptyRoom(), 3, { luckUsed: true })).toEqual({ ok: false, reason: 'no-luck' });
  });

  it('건 운은 굴리는 순간 소모되고, 내 쪽에 주사위가 하나 더 올라와 높은 눈을 써요', () => {
    const state = rolled({ ...emptyRoom(), luck: 2 }, 3, { luckUsed: true, second: 12, foe: [4] });
    expect(state.luck).toBe(1);
    expect(state.pending).toMatchObject({ face: 3, second: 12, foe: [4], final: 12, answerId: 'yes-and', luckUsed: true });
  });

  it('내 첫 번째 눈이 더 높으면 첫 번째 눈을 써요', () => {
    const state = rolled({ ...emptyRoom(), luck: 1 }, 9, { luckUsed: true, second: 2, foe: [6] });
    expect(state.pending).toMatchObject({ face: 9, second: 2, final: 9, answerId: 'yes' });
  });

  it('운을 걸었는데 두 번째 눈이 없으면 굴리지 않아요', () => {
    const state = { ...emptyRoom(), luck: 1 };
    expect(startRoll(state, { id: 'r1', foe: [4], face: 3, luckUsed: true, rolledAt: 1, afterIndex: 10 })).toEqual({
      ok: false,
      reason: 'no-second',
    });
  });
});

describe('전송 확인', () => {
  it('아까운 실패를 보내면 운을 하나 얻고 대기가 풀려요', () => {
    const state = confirmSent(rolled(emptyRoom(), 4, { foe: [5] }), 'r1', 5);
    expect(state.luck).toBe(1);
    expect(state.pending).toBeNull();
    expect(state.history).toEqual([
      expect.objectContaining({ id: 'r1', final: 4, foe: [5], foeFinal: 5, answerId: 'no-but', outcome: 'sent', endedAt: 5 }),
    ]);
  });

  it('대성공을 보내도 운을 하나 얻어요', () => {
    expect(confirmSent(rolled(emptyRoom(), 12, { foe: [2] }), 'r1', 5).luck).toBe(1);
  });

  it('실패, 겨우 성공, 성공을 보내면 운은 그대로예요', () => {
    for (const [me, foe] of [[2, 9], [4, 7], [6, 6], [8, 6], [9, 5], [11, 4]] as const) {
      const state = confirmSent(rolled(emptyRoom(), me, { foe: [foe] }), 'r1', 5);
      expect(state.luck).toBe(0);
      expect(state.pending).toBeNull();
      expect('curse' in state).toBe(false);
    }
  });

  it('운은 3을 넘지 않아요', () => {
    const state = confirmSent(rolled({ ...emptyRoom(), luck: 3 }, 4, { foe: [5] }), 'r1', 5);
    expect(state.luck).toBe(3);
  });

  it('운을 걸어 아까운 실패가 나와도 운을 하나 얻어요(소모 뒤 지급)', () => {
    const state = confirmSent(rolled({ ...emptyRoom(), luck: 1 }, 2, { luckUsed: true, second: 3, foe: [5] }), 'r1', 5);
    expect(state.history.at(-1)?.answerId).toBe('no-but');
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

describe('액운', () => {
  it('대실패를 보내면 액운이 붙고, 운은 얻지 못해요', () => {
    expect(cursedRoom()).toMatchObject({ luck: 0, curse: true, pending: null });
  });

  it('액운이 붙은 굴림은 상대 쪽에 주사위가 하나 더 올라와 높은 눈을 써요', () => {
    const state = rolled(cursedRoom(), 9, { foe: [3, 11], id: 'r2' });
    expect(state.pending).toMatchObject({ face: 9, foe: [3, 11], foeFinal: 11, final: 9, answerId: 'no-but', cursed: true, luckUsed: false });
    expect('second' in state.pending!).toBe(false);
  });

  it('액운이 붙었는데 상대 눈이 하나뿐이면 굴리지 않아요', () => {
    expect(startRoll(cursedRoom(), { id: 'r2', foe: [3], face: 3, luckUsed: false, rolledAt: 1, afterIndex: 10 })).toEqual({
      ok: false,
      reason: 'no-foe',
    });
  });

  it('운을 걸면 액운과 서로 지워져 하나씩 굴려요', () => {
    const outcome = startRoll(
      { ...cursedRoom(), luck: 1 },
      { id: 'r2', foe: [6, 12], face: 7, second: 12, luckUsed: true, rolledAt: 1, afterIndex: 10 },
    );
    if (!outcome.ok) throw new Error(outcome.reason);
    expect(outcome.state.luck).toBe(0);
    expect(outcome.pending).toMatchObject({ face: 7, foe: [6], foeFinal: 6, final: 7, answerId: 'yes-but', luckUsed: true, cursed: true });
    expect('second' in outcome.pending).toBe(false);
  });

  it('액운이 붙은 굴림의 메시지를 보내면 액운이 사라져요', () => {
    const state = confirmSent(rolled(cursedRoom(), 9, { foe: [6, 2], id: 'r2' }), 'r2', 7);
    expect('curse' in state).toBe(false);
    expect(state.history.at(-1)).toMatchObject({ id: 'r2', final: 9, foeFinal: 6, cursed: true, outcome: 'sent' });
  });

  it('액운이 붙은 굴림에서 또 대실패가 나오면 액운이 이어져요', () => {
    const state = confirmSent(rolled(cursedRoom(), 1, { foe: [2, 10], id: 'r2' }), 'r2', 7);
    expect(state.curse).toBe(true);
  });

  it('판정을 내려놓아도 액운은 남아요', () => {
    const state = dropPending(rolled(cursedRoom(), 9, { foe: [6, 2], id: 'r2' }), 7);
    expect(state.curse).toBe(true);
    expect(state.pending).toBeNull();
  });

  it('대실패를 보내지 않고 내려놓으면 액운이 붙지 않아요', () => {
    const state = dropPending(rolled(emptyRoom(), 1, { foe: [12] }), 7);
    expect('curse' in state).toBe(false);
  });
});

describe('주사위를 쪽마다 나누기', () => {
  it('맞굴림은 상대 쪽과 내 쪽의 높은 눈을 고르고, 같은 눈이면 먼저 굴린 쪽이에요', () => {
    expect(diceOf({ face: 9, foe: [5], luckUsed: false, final: 9 })).toEqual({
      foe: [5], me: [9], foeChosen: 0, meChosen: 0,
    });
    expect(diceOf({ face: 6, second: 6, foe: [3], luckUsed: true, final: 6 })).toMatchObject({ me: [6, 6], meChosen: 0 });
    expect(diceOf({ face: 6, foe: [8, 8], luckUsed: false, cursed: true, final: 6 })).toMatchObject({ foe: [8, 8], foeChosen: 0 });
    expect(diceOf({ face: 6, foe: [2, 8], luckUsed: false, cursed: true, final: 6 })).toMatchObject({ foeChosen: 1 });
  });

  it('예전 규칙의 기록은 상대 없이, 그때의 규칙대로 나눠요', () => {
    expect(diceOf({ face: 3, second: 10, luckUsed: true, final: 10 })).toEqual({ foe: [], me: [3, 10], foeChosen: null, meChosen: 1 });
    expect(diceOf({ face: 3, second: 10, luckUsed: false, cursed: true, final: 3 })).toEqual({ foe: [], me: [3, 10], foeChosen: null, meChosen: 0 });
    expect(diceOf({ face: 11, luckUsed: true, final: 12 })).toEqual({ foe: [], me: [12], foeChosen: null, meChosen: 0 });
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
  it('내려놓으면 대기가 풀리고, 건 운은 돌아오지 않고, 아까운 실패여도 운을 얻지 못해요', () => {
    const state = dropPending(rolled({ ...emptyRoom(), luck: 1 }, 1, { luckUsed: true, second: 3, foe: [4] }), 9);
    expect(state.history.at(-1)?.answerId).toBe('no-but');
    expect(state.luck).toBe(0);
    expect(state.pending).toBeNull();
    expect(state.history.at(-1)).toMatchObject({ outcome: 'dropped', endedAt: 9 });
  });

  it('내려놓은 뒤에는 다시 굴릴 수 있어요', () => {
    const state = dropPending(rolled(emptyRoom(), 4), 9);
    expect(roll(state, 6, { id: 'r2' }).ok).toBe(true);
  });
});

describe('굴림 기록', () => {
  it('보낸 굴림에 말풍선 키를 한 번만 이어요', () => {
    let state = confirmSent(rolled(emptyRoom(), 4), 'r1', 5);
    state = attachMessageKey(state, 'r1', 'message-MESSAGE-1');
    expect(recordForMessage(state, 'message-MESSAGE-1')).toMatchObject({ final: 4, foeFinal: 4 });
    expect(attachMessageKey(state, 'r1', 'message-MESSAGE-2')).toBe(state);
  });

  it(`최근 ${HISTORY_LIMIT}개만 남겨요`, () => {
    let state = emptyRoom();
    for (let i = 0; i < HISTORY_LIMIT + 5; i++) state = dropPending(rolled(state, 6, { id: `r${i}` }), i);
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
    const state = rolled({ ...emptyRoom(), luck: 2 }, 8, { encounter: true });
    expect(normalizeRoom(JSON.parse(JSON.stringify(state)))).toEqual(state);
  });

  it('운을 건 굴림과 채운 날짜도 되살려요', () => {
    const state = rolled(refillDaily(emptyRoom(), '2026-12-08'), 3, { luckUsed: true, second: 11 });
    expect(normalizeRoom(JSON.parse(JSON.stringify(state)))).toEqual(state);
  });

  it('액운과 액운이 붙은 굴림도 되살려요', () => {
    const cursed = cursedRoom();
    expect(normalizeRoom(JSON.parse(JSON.stringify(cursed)))).toEqual(cursed);
    const state = rolled(cursed, 9, { foe: [2, 7], id: 'r2' });
    expect(normalizeRoom(JSON.parse(JSON.stringify(state)))).toEqual(state);
    expect(normalizeRoom({ luck: 0, curse: 'yes', pending: null, history: [] })).toEqual(emptyRoom());
  });

  it('날짜 모양이 아닌 값은 버려요', () => {
    expect(normalizeRoom({ luck: 1, luckDay: 'tomorrow', pending: null, history: [] })).toEqual({
      ...emptyRoom(),
      luck: 1,
    });
  });

  it('혼자 굴리던 예전 규칙의 판정과 기록(상대 눈 없음)도 그대로 읽어요', () => {
    const pending = { id: 'p', face: 11, second: 3, luckUsed: false, cursed: true, final: 3, answerId: 'no', rolledAt: 1, afterIndex: 3 };
    const record = { id: 'h', face: 4, luckUsed: false, final: 4, answerId: 'no-but', rolledAt: 1, outcome: 'sent', endedAt: 2, messageKey: 'message-1' };
    const room = normalizeRoom({ luck: 1, pending, history: [record] });
    expect(room.pending).toEqual(pending);
    expect(room.history).toEqual([record]);
  });

  it('눈에 1을 더하던 더 예전 기록(두 번째 눈 없음)도 읽어요', () => {
    const old = { id: 'old', face: 11, luckUsed: true, final: 12, answerId: 'yes-and', rolledAt: 1, afterIndex: 3 };
    expect(normalizeRoom({ luck: 0, pending: old, history: [] }).pending).toEqual(old);
  });

  it('눈이 범위를 벗어났거나 상대 눈의 모양이 틀린 판정은 버려요', () => {
    const base = { id: 'x', face: 3, luckUsed: false, final: 3, answerId: 'no', rolledAt: 1, afterIndex: 3 };
    for (const bad of [
      { ...base, second: 99, luckUsed: true },
      { ...base, foe: [13], foeFinal: 13 },
      { ...base, foe: [], foeFinal: 4 },
      { ...base, foe: [4, 5, 6], foeFinal: 6 },
      { ...base, foe: [4] },
      { ...base, foeFinal: 4 },
      { ...base, foe: [4], foeFinal: 4, encounter: 'yes' },
      { ...base, foe: [4], foeFinal: 4, encounter: true, encounterKind: 'storm' },
    ]) {
      expect(normalizeRoom({ luck: 0, pending: bad, history: [] }).pending).toBeNull();
    }
  });
});
