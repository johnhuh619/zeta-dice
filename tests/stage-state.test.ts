import { describe, expect, it } from 'vitest';
import { confirmSent, dropPending, emptyRoom, startRoll, type PendingRoll, type RoomState } from '../src/core/room-state';
import { JOURNEY_DOTS, toStageRoll, toStageState } from '../src/core/stage-state';

interface Opts {
  foe?: number[];
  luckUsed?: boolean;
  second?: number;
  id?: string;
  encounter?: boolean;
  encounterKind?: 'crisis' | 'clash' | 'chance';
}

/** 맞굴림 한 번. me는 내 첫 눈, foe는 상대의 눈(따로 정하지 않으면 4)입니다. */
function rolled(state: RoomState, me: number, opts: Opts = {}): RoomState {
  const outcome = startRoll(state, {
    id: opts.id ?? 'r1',
    foe: opts.foe ?? [4],
    face: me,
    ...(opts.second === undefined ? {} : { second: opts.second }),
    luckUsed: opts.luckUsed ?? false,
    ...(opts.encounter ? { encounter: true } : {}),
    ...(opts.encounterKind ? { encounterKind: opts.encounterKind } : {}),
    rolledAt: 1,
    afterIndex: 0,
  });
  if (!outcome.ok) throw new Error(outcome.reason);
  return outcome.state;
}

describe('판에 보내는 굴림', () => {
  it('상대의 주사위를 앞에, 내 주사위를 뒤에 두고 두 눈을 함께 보내요', () => {
    const room = rolled(emptyRoom(), 9, { foe: [5] });
    expect(toStageRoll(room.pending!)).toEqual({
      id: 'r1',
      faces: [5, 9],
      sides: ['foe', 'me'],
      chosen: 1,
      foeChosen: 0,
      final: 9,
      foeFinal: 5,
      answerId: 'yes',
      mark: 'none',
      big: false,
      encounter: null,
    });
  });

  it('운을 건 굴림은 내 주사위가 둘이고, 높은 눈의 주사위가 쓰여요', () => {
    const room = rolled({ ...emptyRoom(), luck: 1 }, 3, { luckUsed: true, second: 10, foe: [6] });
    expect(toStageRoll(room.pending!)).toMatchObject({
      faces: [6, 3, 10],
      sides: ['foe', 'me', 'me'],
      chosen: 2,
      foeChosen: 0,
      final: 10,
      foeFinal: 6,
      answerId: 'yes',
      mark: 'bet',
      big: true,
    });
  });

  it('액운이 붙은 굴림은 상대 주사위가 둘이고, 상대의 높은 눈이 쓰여요', () => {
    const room = rolled({ ...emptyRoom(), curse: true }, 7, { foe: [10, 3] });
    expect(toStageRoll(room.pending!)).toMatchObject({
      faces: [10, 3, 7],
      sides: ['foe', 'foe', 'me'],
      chosen: 2,
      foeChosen: 0,
      final: 7,
      foeFinal: 10,
      answerId: 'no',
      mark: 'curse',
      big: true,
    });
  });

  it('운으로 액운을 씻은 굴림은 하나씩이고 표식이 없지만 큰 승부예요', () => {
    const room = rolled({ ...emptyRoom(), luck: 1, curse: true }, 7, { luckUsed: true, foe: [2] });
    expect(toStageRoll(room.pending!)).toMatchObject({ faces: [2, 7], sides: ['foe', 'me'], chosen: 1, mark: 'none', big: true });
  });

  it('두 눈이 같으면 먼저 굴린 주사위가 쓰여요', () => {
    const lucky = rolled({ ...emptyRoom(), luck: 1 }, 6, { luckUsed: true, second: 6 });
    const cursed = rolled({ ...emptyRoom(), curse: true }, 6, { foe: [8, 8] });
    expect(toStageRoll(lucky.pending!).chosen).toBe(1);
    expect(toStageRoll(cursed.pending!).foeChosen).toBe(0);
  });

  it('인카운터가 떠 있을 때 굴렸으면 큰 승부예요', () => {
    expect(toStageRoll(rolled(emptyRoom(), 5, { encounter: true }).pending!).big).toBe(true);
    expect(toStageRoll(rolled(emptyRoom(), 5).pending!).big).toBe(false);
  });

  it('굴릴 때 떠 있던 인카운터의 종류를 함께 보내요. 종류를 적기 전의 기록은 없음으로 보내요', () => {
    expect(toStageRoll(rolled(emptyRoom(), 5, { encounter: true, encounterKind: 'clash' }).pending!).encounter).toBe('clash');
    expect(toStageRoll(rolled(emptyRoom(), 5, { encounter: true }).pending!).encounter).toBeNull();
    expect(toStageRoll(rolled(emptyRoom(), 5).pending!).encounter).toBeNull();
  });

  it('혼자 굴리던 예전 기록은 내 주사위만, 그때의 규칙대로 보내요', () => {
    const base: PendingRoll = { id: 'old', face: 9, final: 9, luckUsed: false, answerId: 'yes', rolledAt: 1, afterIndex: 0 };
    expect(toStageRoll(base)).toEqual({
      id: 'old', faces: [9], sides: ['me'], chosen: 0, foeChosen: null, final: 9, foeFinal: null,
      answerId: 'yes', mark: 'none', big: false, encounter: null,
    });
    const lucky = { ...base, face: 3, second: 10, final: 10, luckUsed: true };
    expect(toStageRoll(lucky)).toMatchObject({ faces: [3, 10], sides: ['me', 'me'], chosen: 1, mark: 'bet', foeFinal: null });
    const cursed = { ...base, face: 3, second: 10, final: 3, cursed: true, answerId: 'no' as const };
    expect(toStageRoll(cursed)).toMatchObject({ faces: [3, 10], chosen: 0, final: 3, mark: 'curse' });
  });

  it('눈에 1을 더하던 더 예전 기록은 판정에 쓰인 눈을 보여 줘요', () => {
    const old: PendingRoll = { id: 'old', face: 5, final: 6, luckUsed: true, answerId: 'yes-but', rolledAt: 1, afterIndex: 0 };
    expect(toStageRoll(old)).toMatchObject({ faces: [6], sides: ['me'], chosen: 0, final: 6, mark: 'none' });
  });
});

describe('판에 보내는 방 상태', () => {
  it('다음 굴림의 주사위 주인: 하나씩, 운이면 내 쪽 둘, 액운이면 상대 쪽 둘', () => {
    const room = { ...emptyRoom(), luck: 2 };
    expect(toStageState(room, { bet: false, can: 'ok' }).lineup).toEqual(['foe', 'me']);
    expect(toStageState(room, { bet: true, can: 'ok' }).lineup).toEqual(['foe', 'me', 'me']);
    expect(toStageState({ ...room, curse: true }, { bet: false, can: 'ok' }).lineup).toEqual(['foe', 'foe', 'me']);
  });

  it('예전 판이 읽는 주사위 수는 맞굴림에서 늘 2예요', () => {
    const room = { ...emptyRoom(), luck: 2 };
    expect(toStageState(room, { bet: false, can: 'ok' }).dice).toBe(2);
    expect(toStageState(room, { bet: true, can: 'ok' }).dice).toBe(2);
    expect(toStageState({ ...room, curse: true }, { bet: false, can: 'ok' }).dice).toBe(2);
  });

  it('운과 액운이 겹치면 서로 지워져 하나씩이에요', () => {
    const state = toStageState({ ...emptyRoom(), luck: 1, curse: true }, { bet: true, can: 'ok' });
    expect(state).toMatchObject({ bet: true, cursed: true, lineup: ['foe', 'me'] });
  });

  it('운이 없으면 걸어 둔 것으로 치지 않아요', () => {
    expect(toStageState(emptyRoom(), { bet: true, can: 'ok' })).toMatchObject({ bet: false, lineup: ['foe', 'me'] });
  });

  it('보내지 않은 판정이 있으면 입력창과 상관없이 굴릴 수 없어요', () => {
    const state = toStageState(rolled(emptyRoom(), 12, { foe: [2] }), { bet: false, can: 'ok' });
    expect(state.can).toBe('pending');
    expect(state.pending).toMatchObject({ final: 12, foeFinal: 2, answerId: 'yes-and' });
  });

  it('여정 줄에는 보낸 판정만, 최근 것부터 정해진 수만큼 남아요', () => {
    let room = emptyRoom();
    // 대실패가 나오면 액운이 붙어 다음 굴림이 달라지므로, 상대 눈을 6으로 두고 2부터 11까지만 굴립니다.
    for (let i = 0; i < JOURNEY_DOTS + 2; i++) {
      room = confirmSent(rolled(room, i + 2, { id: 'r' + i, foe: [6] }), 'r' + i, i);
    }
    room = dropPending(rolled(room, 12, { id: 'dropped' }), 99);
    const { journey } = toStageState(room, { bet: false, can: 'blank' });
    // 열 번 보낸 것 가운데 최근 여덟 개만 남고, 내려놓은 12는 들어가지 않습니다.
    expect(journey.map((dot) => dot.final)).toEqual([4, 5, 6, 7, 8, 9, 10, 11]);
    expect(journey.at(-1)).toEqual({ final: 11, foeFinal: 6, answerId: 'yes' });
  });

  it('여정 줄의 예전 기록은 상대 눈이 null이에요', () => {
    const record = { id: 'h', face: 4, luckUsed: false, final: 4, answerId: 'no-but' as const, rolledAt: 1, outcome: 'sent' as const, endedAt: 2 };
    const { journey } = toStageState({ ...emptyRoom(), history: [record] }, { bet: false, can: 'blank' });
    expect(journey).toEqual([{ final: 4, foeFinal: null, answerId: 'no-but' }]);
  });
});

describe('판에 알리는 인카운터', () => {
  it('떠 있는 인카운터의 종류, 세기, 연출 여부, 뜬 시각만 보내요', () => {
    const encounter = { id: 'e1', kind: 'crisis' as const, level: 'weak' as const, fx: false, turnId: '25', tailKey: 'message-x', raisedAt: 1234 };
    const state = toStageState(emptyRoom(), { bet: false, can: 'blank', encounter });
    expect(state.encounter).toEqual({ id: 'e1', kind: 'crisis', level: 'weak', fx: false, raisedAt: 1234 });
  });

  it('없으면 null이에요', () => {
    expect(toStageState(emptyRoom(), { bet: false, can: 'ok' }).encounter).toBeNull();
    expect(toStageState(emptyRoom(), { bet: false, can: 'ok', encounter: null }).encounter).toBeNull();
  });
});
