import { describe, expect, it } from 'vitest';
import { confirmSent, dropPending, emptyRoom, startRoll, type RoomState } from '../src/core/room-state';
import { JOURNEY_DOTS, toStageRoll, toStageState } from '../src/core/stage-state';

function rolled(state: RoomState, face: number, opts: { luckUsed?: boolean; second?: number; id?: string } = {}): RoomState {
  const outcome = startRoll(state, {
    id: opts.id ?? 'r1',
    face,
    ...(opts.second === undefined ? {} : { second: opts.second }),
    luckUsed: opts.luckUsed ?? false,
    rolledAt: 1,
    afterIndex: 0,
  });
  if (!outcome.ok) throw new Error(outcome.reason);
  return outcome.state;
}

describe('판에 보내는 굴림', () => {
  it('주사위 하나면 눈 하나를 보내요', () => {
    const room = rolled(emptyRoom(), 9);
    expect(toStageRoll(room.pending!)).toEqual({
      id: 'r1',
      faces: [9],
      sides: ['me'],
      chosen: 0,
      foeChosen: null,
      final: 9,
      foeFinal: null,
      answerId: 'yes',
      mark: 'none',
      big: false,
    });
  });

  it('운을 건 굴림은 높은 눈의 주사위가 쓰여요', () => {
    const room = rolled({ ...emptyRoom(), luck: 1 }, 3, { luckUsed: true, second: 10 });
    expect(toStageRoll(room.pending!)).toMatchObject({ faces: [3, 10], chosen: 1, final: 10, mark: 'bet' });
  });

  it('액운이 붙은 굴림은 낮은 눈의 주사위가 쓰여요', () => {
    const room = rolled({ ...emptyRoom(), curse: true }, 3, { second: 10 });
    expect(toStageRoll(room.pending!)).toMatchObject({ faces: [3, 10], chosen: 0, final: 3, mark: 'curse' });
  });

  it('운으로 액운을 씻은 굴림은 주사위가 하나이고 표식이 없어요', () => {
    const room = rolled({ ...emptyRoom(), luck: 1, curse: true }, 7, { luckUsed: true });
    expect(toStageRoll(room.pending!)).toMatchObject({ faces: [7], chosen: 0, final: 7, mark: 'none' });
  });

  it('두 눈이 같으면 먼저 굴린 주사위가 쓰여요', () => {
    const lucky = rolled({ ...emptyRoom(), luck: 1 }, 6, { luckUsed: true, second: 6 });
    const cursed = rolled({ ...emptyRoom(), curse: true }, 6, { second: 6 });
    expect(toStageRoll(lucky.pending!).chosen).toBe(0);
    expect(toStageRoll(cursed.pending!).chosen).toBe(0);
  });

  it('눈에 1을 더하던 예전 기록은 판정에 쓰인 눈을 보여 줘요', () => {
    const old = { ...rolled(emptyRoom(), 5).pending!, luckUsed: true, final: 6, answerId: 'yes-but' as const };
    expect(toStageRoll(old)).toMatchObject({ faces: [6], chosen: 0, final: 6 });
  });
});

describe('판에 보내는 방 상태', () => {
  it('운을 걸었거나 액운이 붙었으면 주사위가 둘이에요', () => {
    const room = { ...emptyRoom(), luck: 2 };
    expect(toStageState(room, { bet: false, can: 'ok' }).dice).toBe(1);
    expect(toStageState(room, { bet: true, can: 'ok' }).dice).toBe(2);
    expect(toStageState({ ...room, curse: true }, { bet: false, can: 'ok' }).dice).toBe(2);
  });

  it('운과 액운이 겹치면 서로 지워져 주사위가 하나예요', () => {
    const state = toStageState({ ...emptyRoom(), luck: 1, curse: true }, { bet: true, can: 'ok' });
    expect(state).toMatchObject({ bet: true, cursed: true, dice: 1 });
  });

  it('운이 없으면 걸어 둔 것으로 치지 않아요', () => {
    expect(toStageState(emptyRoom(), { bet: true, can: 'ok' })).toMatchObject({ bet: false, dice: 1 });
  });

  it('보내지 않은 판정이 있으면 입력창과 상관없이 굴릴 수 없어요', () => {
    const state = toStageState(rolled(emptyRoom(), 12), { bet: false, can: 'ok' });
    expect(state.can).toBe('pending');
    expect(state.pending).toMatchObject({ final: 12, answerId: 'yes-and' });
  });

  it('여정 줄에는 보낸 판정만, 최근 것부터 정해진 수만큼 남아요', () => {
    let room = emptyRoom();
    // 1이 나오면 액운이 붙어 다음 굴림이 달라지므로 2부터 11까지만 굴립니다.
    for (let i = 0; i < JOURNEY_DOTS + 2; i++) {
      room = confirmSent(rolled(room, i + 2, { id: 'r' + i }), 'r' + i, i);
    }
    room = dropPending(rolled(room, 12, { id: 'dropped' }), 99);
    const { journey } = toStageState(room, { bet: false, can: 'blank' });
    // 열 번 보낸 것 가운데 최근 여덟 개만 남고, 내려놓은 12는 들어가지 않습니다.
    expect(journey.map((dot) => dot.final)).toEqual([4, 5, 6, 7, 8, 9, 10, 11]);
    expect(journey.at(-1)).toEqual({ final: 11, answerId: 'yes' });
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
