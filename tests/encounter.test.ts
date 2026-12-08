import { describe, expect, it } from 'vitest';
import {
  GATE_AT,
  beginTurn,
  decideKind,
  emptyEncounter,
  endEncounter,
  normalizeEncounter,
  raiseEncounter,
  type EncounterState,
} from '../src/core/encounter';

const turn = (n: number, tail = 'message-' + n) => ({ id: String(n), tailKey: tail });
const raised = (n: number) => ({ id: 'enc-' + n, kind: 'clash' as const, raisedAt: 1000 + n });

/** 턴 하나를 돌립니다. hit이면 승부처로 판단됐다고 보고 인카운터를 띄웁니다. */
function play(state: EncounterState, n: number, hit: boolean): { state: EncounterState; asked: boolean } {
  const begun = beginTurn(state, turn(n));
  if (!begun.ask || !hit) return { state: begun.state, asked: begun.ask };
  return { state: raiseEncounter(begun.state, raised(n)), asked: true };
}

describe('판단 결과를 종류로 바꾸기', () => {
  const base = { q1: 0.9, q2: 0.1, q3: 0.1, q4: 0.1 };

  it('무게 질문이 문턱보다 낮으면 띄우지 않아요', () => {
    expect(decideKind({ q1: GATE_AT - 0.01, q2: 0.9, q3: 0.9, q4: 0.9 })).toBeNull();
  });

  it('위기, 대립, 기회의 순서로 먼저 걸리는 것을 골라요', () => {
    expect(decideKind({ ...base, q2: 0.6, q3: 0.9, q4: 0.9 })).toBe('crisis');
    expect(decideKind({ ...base, q3: 0.6, q4: 0.9 })).toBe('clash');
    expect(decideKind({ ...base, q4: 0.6 })).toBe('chance');
  });

  it('무게만 있고 어느 종류도 아니면 띄우지 않아요', () => {
    expect(decideKind(base)).toBeNull();
  });

  it('값이 수가 아니면 띄우지 않아요', () => {
    expect(decideKind({ ...base, q1: Number.NaN, q2: 0.9 })).toBeNull();
  });
});

describe('얼마나 자주 띄울지', () => {
  it('뜬 뒤 바로 다음 턴은 묻지 않고, 그다음 턴부터 다시 물어요', () => {
    let s = play(emptyEncounter(), 1, true).state;
    expect(s.active?.kind).toBe('clash');
    s = endEncounter(s, 'rolled');
    const next = play(s, 2, true);
    expect(next.asked).toBe(false);
    expect(next.state.active).toBeNull();
    expect(play(next.state, 3, true).asked).toBe(true);
  });

  it('최근 여섯 턴에 두 번 떴으면 다음 두 턴을 쉬어요', () => {
    let s = endEncounter(play(emptyEncounter(), 1, true).state, 'rolled');
    s = play(s, 2, false).state; // 쉬는 턴
    s = endEncounter(play(s, 3, true).state, 'rolled'); // 두 번째
    expect(s.rest).toBe(2);
    expect(play(s, 4, true).asked).toBe(false);
    s = play(s, 4, true).state;
    expect(play(s, 5, true).asked).toBe(false);
    s = play(s, 5, true).state;
    expect(play(s, 6, true).asked).toBe(true);
  });

  it('굴리지 않고 그냥 보내면 세 턴을 쉬어요', () => {
    let s = endEncounter(play(emptyEncounter(), 1, true).state, 'ignored');
    expect(s.rest).toBe(3);
    for (const n of [2, 3, 4]) {
      const r = play(s, n, true);
      expect(r.asked).toBe(false);
      s = r.state;
    }
    expect(play(s, 5, true).asked).toBe(true);
  });

  it('두 번 연달아 그냥 보내면 다섯 턴을 쉬고, 굴려서 보내면 그 셈이 지워져요', () => {
    let s = endEncounter(play(emptyEncounter(), 1, true).state, 'ignored');
    for (const n of [2, 3, 4]) s = play(s, n, false).state;
    s = endEncounter(play(s, 5, true).state, 'ignored');
    expect(s.rest).toBe(5);
    expect(s.ignored).toBe(2);

    let t = endEncounter(play(emptyEncounter(), 1, true).state, 'ignored');
    for (const n of [2, 3, 4]) t = play(t, n, false).state;
    t = endEncounter(play(t, 5, true).state, 'rolled');
    expect(t.ignored).toBe(0);
  });

  it('답변이 화면에서 사라져 거둔 인카운터는 쉬는 턴을 늘리지 않아요', () => {
    const s = play(emptyEncounter(), 1, true).state;
    const gone = endEncounter(s, 'gone');
    expect(gone.active).toBeNull();
    expect(gone.rest).toBe(s.rest);
    expect(gone.ignored).toBe(0);
  });
});

describe('같은 턴을 다시 알려 올 때', () => {
  it('같은 답변이면 한 번만 세고 다시 묻지 않아요', () => {
    const first = beginTurn(emptyEncounter(), turn(1));
    const again = beginTurn(first.state, turn(1));
    expect(first.ask).toBe(true);
    expect(again.ask).toBe(false);
    expect(again.state.recent).toEqual([false]);
  });

  it('같은 턴의 답변이 달라지면(다시 생성) 턴 수는 그대로 두고 다시 물어요', () => {
    const s = play(emptyEncounter(), 1, true).state;
    const again = beginTurn(s, turn(1, 'message-other'));
    expect(again.ask).toBe(true);
    expect(again.state.active).toBeNull();
    expect(again.state.recent).toEqual([false]);
  });

  it('쉬어 가는 턴은 답변이 달라져도 묻지 않아요', () => {
    let s = endEncounter(play(emptyEncounter(), 1, true).state, 'rolled');
    s = play(s, 2, false).state;
    expect(beginTurn(s, turn(2, 'message-other')).ask).toBe(false);
  });

  it('새 턴이 오면 남아 있던 지난 인카운터를 거둬요', () => {
    const s = play(emptyEncounter(), 1, true).state;
    expect(beginTurn(s, turn(2)).state.active).toBeNull();
  });
});

describe('저장소에서 읽은 값', () => {
  it('모양이 다르면 빈 상태로 봐요', () => {
    expect(normalizeEncounter(null)).toEqual(emptyEncounter());
    expect(normalizeEncounter('x')).toEqual(emptyEncounter());
    expect(normalizeEncounter({ recent: 'no', rest: -1, active: { kind: 'boss' } })).toEqual(emptyEncounter());
  });

  it('저장했던 상태를 그대로 되읽어요', () => {
    const s = play(emptyEncounter(), 1, true).state;
    expect(normalizeEncounter(JSON.parse(JSON.stringify(s)))).toEqual(s);
  });
});
