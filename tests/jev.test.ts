import { describe, expect, it } from 'vitest';
import { JUDGE_IDS } from '../src/core/encounter';
import { JEV_MAX_CHARS, JEV_MODEL, buildJudgeBody, clipReply, parseJudgeReply } from '../src/core/jev';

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
