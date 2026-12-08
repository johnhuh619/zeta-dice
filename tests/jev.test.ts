import { describe, expect, it } from 'vitest';
import { JEV_MAX_CHARS, JEV_MODEL, buildJudgeBody, clipReply, parseJudgeReply } from '../src/core/jev';

describe('판단 모델에 보내는 요청', () => {
  it('캐릭터의 답변 하나와 질문 넷만 담아요', () => {
    const body = JSON.parse(buildJudgeBody('  택시 세워달라고 할까?  '));
    expect(body.model).toBe(JEV_MODEL);
    expect(body.state).toEqual({ character_reply: '택시 세워달라고 할까?' });
    expect(Object.keys(body.questions)).toEqual(['q1', 'q2', 'q3', 'q4']);
    expect(Object.keys(body)).toEqual(['model', 'state', 'questions']);
  });

  it('긴 답변은 끝부분만 보내요', () => {
    const long = '가'.repeat(JEV_MAX_CHARS) + '끝';
    const clipped = clipReply(long);
    expect(clipped).toHaveLength(JEV_MAX_CHARS);
    expect(clipped.endsWith('끝')).toBe(true);
  });
});

describe('판단 모델의 답', () => {
  const answers = { q1: { noul: 0.9 }, q2: { noul: 0.1 }, q3: { noul: 0.7 }, q4: { noul: 0 } };

  it('네 질문의 값을 꺼내요', () => {
    expect(parseJudgeReply({ answers })).toEqual({ q1: 0.9, q2: 0.1, q3: 0.7, q4: 0 });
  });

  it('값이 하나라도 없거나 0~1의 수가 아니면 버려요', () => {
    expect(parseJudgeReply(null)).toBeNull();
    expect(parseJudgeReply({})).toBeNull();
    expect(parseJudgeReply({ answers: { ...answers, q4: undefined } })).toBeNull();
    expect(parseJudgeReply({ answers: { ...answers, q2: { noul: '0.5' } } })).toBeNull();
    expect(parseJudgeReply({ answers: { ...answers, q3: { noul: 1.2 } } })).toBeNull();
  });
});
