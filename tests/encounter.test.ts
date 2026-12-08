import { describe, expect, it } from 'vitest';
import {
  IGNORED_FX_LIMIT,
  beginTurn,
  emptyEncounter,
  endEncounter,
  judgeReply,
  normalizeEncounter,
  raiseEncounter,
  type EncounterLevel,
  type EncounterState,
  type JudgeScores,
} from '../src/core/encounter';

/** 모든 질문에 "아니오"인 답. 여기서 필요한 질문만 "예"로 바꿔 씁니다. */
const NO: JudgeScores = { closed: 0.1, demand: 0.1, force: 0.1, account: 0.1, sanction: 0.1, stakes: 0.1, inner: 0.1, threat: 0.1, danger: 0.1 };
const yes = (...ids: (keyof JudgeScores)[]): JudgeScores => ({ ...NO, ...Object.fromEntries(ids.map((id) => [id, 0.9])) });

describe('판단 결과를 종류와 세기로 바꾸기', () => {
  it('요구가 없거나 걸린 것이 없으면 띄우지 않아요', () => {
    expect(judgeReply(NO)).toBeNull();
    expect(judgeReply(yes('demand', 'force', 'inner'))).toBeNull(); // 잘못 대응해도 잃을 것이 없음
    expect(judgeReply(yes('stakes', 'account', 'sanction'))).toBeNull(); // 마지막 말이 아무것도 요구하지 않음
  });

  it('답변 안에서 매듭지어졌으면 무엇이 걸려 있어도 띄우지 않아요', () => {
    expect(judgeReply(yes('closed', 'demand', 'stakes', 'force', 'threat', 'danger'))).toBeNull();
  });

  it('몰아붙이거나 따지거나 불이익을 밝혔으면 강하게 알려요', () => {
    expect(judgeReply(yes('demand', 'stakes', 'force'))).toEqual({ kind: 'chance', level: 'strong' });
    expect(judgeReply(yes('demand', 'stakes', 'account'))).toEqual({ kind: 'clash', level: 'strong' });
    expect(judgeReply(yes('demand', 'stakes', 'sanction'))).toEqual({ kind: 'clash', level: 'strong' });
  });

  it('몰아붙이지 않고 속마음만 물으면 약하게 알려요', () => {
    expect(judgeReply(yes('demand', 'stakes', 'inner'))).toEqual({ kind: 'chance', level: 'weak' });
    expect(judgeReply(yes('demand', 'stakes'))).toBeNull();
  });

  it('새 위협과 신체적 위험이 있으면 요구가 없어도 위기예요', () => {
    expect(judgeReply(yes('threat', 'danger'))).toEqual({ kind: 'crisis', level: 'strong' });
    expect(judgeReply(yes('threat'))).toBeNull();
  });

  it('값이 수가 아니면 "예"로 보지 않아요', () => {
    expect(judgeReply({ ...yes('demand', 'stakes', 'force'), demand: Number.NaN })).toBeNull();
  });
});

const turn = (n: number, tail = 't' + n) => ({ id: String(n), tailKey: tail });

/** 턴 하나를 돌립니다. level이 있으면 그 세기로 판단됐다고 보고 띄웁니다. */
function play(state: EncounterState, n: number, level: EncounterLevel | null) {
  const begun = beginTurn(state, turn(n));
  if (!begun.ask || !level) return { state: begun.state, asked: begun.ask };
  return { state: raiseEncounter(begun.state, { id: 'e' + n, kind: 'clash', level, raisedAt: n }), asked: true };
}
/** 강한 턴을 차례로 돌리고, 연출을 썼는지 모읍니다. how로 매번 어떻게 끝냈는지 정합니다. */
function run(levels: (EncounterLevel | null)[], how: 'rolled' | 'ignored' = 'rolled') {
  let state = emptyEncounter();
  const fx: string[] = [];
  levels.forEach((level, i) => {
    state = play(state, i + 1, level).state;
    fx.push(state.active ? (state.active.fx ? '연출' : state.active.level === 'strong' ? '강' : '약') : '-');
    state = endEncounter(state, how);
  });
  return { fx, state };
}

describe('얼마나 자주 연출할지', () => {
  it('판단은 매 턴 해요. 뜬 바로 다음 턴도 물어요', () => {
    const first = play(emptyEncounter(), 1, 'strong').state;
    expect(play(endEncounter(first, 'ignored'), 2, null).asked).toBe(true);
  });

  it('직전 턴에 연출했으면 연출하지 않고 낱말만 남겨요', () => {
    expect(run(['strong', 'strong', 'strong']).fx).toEqual(['연출', '강', '연출']);
  });

  it('최근 여섯 턴에 두 번 연출했으면 더 연출하지 않아요', () => {
    expect(run(['strong', null, 'strong', null, 'strong', null, 'strong']).fx).toEqual(['연출', '-', '연출', '-', '강', '-', '연출']);
  });

  it('약한 인카운터는 연출하지 않아요', () => {
    expect(run(['weak', 'weak']).fx).toEqual(['약', '약']);
  });

  it('연출한 인카운터를 두 번 연달아 넘기면, 굴려서 보낼 때까지 연출하지 않아요', () => {
    const ignored = run(['strong', null, 'strong', null, null, null, 'strong'], 'ignored');
    expect(ignored.fx).toEqual(['연출', '-', '연출', '-', '-', '-', '강']);
    expect(ignored.state.ignoredFx).toBe(IGNORED_FX_LIMIT);
    let state = play(ignored.state, 8, 'weak').state;
    state = endEncounter(state, 'rolled');
    expect(state.ignoredFx).toBe(0);
    expect(play(play(state, 9, null).state, 10, 'strong').state.active?.fx).toBe(true);
  });

  it('약한 인카운터나 연출하지 않은 인카운터를 넘긴 것은 세지 않아요', () => {
    expect(run(['weak', null, 'weak'], 'ignored').state.ignoredFx).toBe(0);
  });

  it('답변이 화면에서 사라져 거둔 인카운터는 넘긴 것으로 세지 않아요', () => {
    const s = play(emptyEncounter(), 1, 'strong').state;
    expect(endEncounter(s, 'gone')).toMatchObject({ active: null, ignoredFx: 0 });
  });
});

describe('같은 턴을 다시 알려 올 때', () => {
  it('같은 답변이면 한 번만 세고 다시 묻지 않아요', () => {
    const first = beginTurn(emptyEncounter(), turn(1));
    const again = beginTurn(first.state, turn(1));
    expect(first.ask).toBe(true);
    expect(again.ask).toBe(false);
    expect(again.state.recentFx).toEqual([false]);
  });

  it('같은 턴의 답변이 달라지면(다시 생성) 턴 수는 그대로 두고 다시 물어요', () => {
    const s = play(emptyEncounter(), 1, 'strong').state;
    const again = beginTurn(s, turn(1, 'other'));
    expect(again.ask).toBe(true);
    expect(again.state.active).toBeNull();
    expect(again.state.recentFx).toEqual([false]);
  });

  it('새 턴이 오면 남아 있던 지난 인카운터를 거둬요', () => {
    const s = play(emptyEncounter(), 1, 'strong').state;
    expect(beginTurn(s, turn(2)).state.active).toBeNull();
  });
});

describe('저장소에서 읽은 값', () => {
  it('모양이 다르면 빈 상태로 봐요', () => {
    expect(normalizeEncounter(null)).toEqual(emptyEncounter());
    expect(normalizeEncounter('x')).toEqual(emptyEncounter());
    expect(normalizeEncounter({ recentFx: 'no', ignoredFx: -1, active: { kind: 'boss' } })).toEqual(emptyEncounter());
  });

  it('예전 모양(쉬는 턴)으로 저장된 값은 떠 있던 인카운터만 살리고, 세기는 강으로 봐요', () => {
    const old = { recent: [true], rest: 3, ignored: 1, active: { id: 'e1', kind: 'clash', turnId: '1', tailKey: 't1', raisedAt: 5 }, lastTurn: { id: '1', tailKey: 't1', rested: false } };
    expect(normalizeEncounter(old)).toEqual({
      recentFx: [],
      ignoredFx: 0,
      active: { id: 'e1', kind: 'clash', level: 'strong', fx: false, turnId: '1', tailKey: 't1', raisedAt: 5 },
      lastTurn: { id: '1', tailKey: 't1' },
    });
  });

  it('저장했던 상태를 그대로 되읽어요', () => {
    const s = play(emptyEncounter(), 1, 'weak').state;
    expect(normalizeEncounter(JSON.parse(JSON.stringify(s)))).toEqual(s);
  });
});
