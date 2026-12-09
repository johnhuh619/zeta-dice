import { describe, expect, it } from 'vitest';
import { JEV_MAX_CHARS, JEV_MODEL, JUDGE_IDS, buildJudgeBody, clipReply, judgeReply, parseJudgeReply, type JudgeScores } from '../src/background/judges/jev';

describe('판단 모델에 보내는 요청', () => {
  it('캐릭터의 답변 하나와 질문만 담아요', () => {
    const body = JSON.parse(buildJudgeBody('  택시 세워달라고 할까?  '));
    expect(body.model).toBe(JEV_MODEL);
    expect(body.state).toEqual({ character_reply: '택시 세워달라고 할까?' });
    expect(Object.keys(body)).toEqual(['model', 'state', 'questions']);
  });

  it('질문은 규칙이 읽는 이름과 같고, 모두 예/아니오 질문이에요', () => {
    const { questions } = JSON.parse(buildJudgeBody('x'));
    expect(Object.keys(questions)).toEqual([...JUDGE_IDS]);
    for (const q of Object.values(questions) as { type: string; instructions: string; criteria: { true: string; false: string } }[]) {
      expect(q.type).toBe('noul');
      expect(q.instructions.length).toBeGreaterThan(10);
      expect(q.criteria.true && q.criteria.false).toBeTruthy();
    }
  });

  it('긴 답변은 끝부분만 보내요', () => {
    const long = '가'.repeat(JEV_MAX_CHARS) + '끝';
    const clipped = clipReply(long);
    expect(clipped).toHaveLength(JEV_MAX_CHARS);
    expect(clipped.endsWith('끝')).toBe(true);
  });
});

describe('판단 모델의 답', () => {
  const answers = Object.fromEntries(JUDGE_IDS.map((id, i) => [id, { noul: i / 10 }]));

  it('질문마다의 값을 꺼내요', () => {
    expect(parseJudgeReply({ answers })).toEqual(Object.fromEntries(JUDGE_IDS.map((id, i) => [id, i / 10])));
  });

  it('값이 하나라도 없거나 0~1의 수가 아니면 버려요', () => {
    expect(parseJudgeReply(null)).toBeNull();
    expect(parseJudgeReply({})).toBeNull();
    expect(parseJudgeReply({ answers: { ...answers, force: undefined } })).toBeNull();
    expect(parseJudgeReply({ answers: { ...answers, demand: { noul: '0.5' } } })).toBeNull();
    expect(parseJudgeReply({ answers: { ...answers, stakes: { noul: 1.2 } } })).toBeNull();
  });
});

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
