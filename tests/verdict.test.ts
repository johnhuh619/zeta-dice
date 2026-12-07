import { describe, expect, it } from 'vitest';
import { ANSWERS } from '../src/core/dice-table';
import { appendVerdict, containsVerdict, findVerdicts, isBlankAttempt } from '../src/core/verdict';

const yes = ANSWERS.find((a) => a.id === 'yes')!;
const no = ANSWERS.find((a) => a.id === 'no')!;
const noBut = ANSWERS.find((a) => a.id === 'no-but')!;

describe('지문 붙이기', () => {
  it('유저 글 뒤에 공백 한 칸과 지문을 붙이고, 커서는 지문 앞에 둬요', () => {
    const text = '*"주말에 영화 보러 가자"라고 넌지시 청한다.*';
    const { value, caret } = appendVerdict(text, yes.verdict);
    expect(value).toBe(`${text} ${yes.verdict}`);
    expect(value.slice(0, caret)).toBe(text);
  });

  it('공백만 있는 시도는 빈 시도로 봐요', () => {
    expect(isBlankAttempt('  \n ')).toBe(true);
    expect(isBlankAttempt(' 문을 연다 ')).toBe(false);
  });
});

describe('지문 찾기', () => {
  it('여섯 지문을 모두 찾아요', () => {
    for (const answer of ANSWERS) {
      expect(findVerdicts(`앞 ${answer.verdict} 뒤`).map((m) => m.answer.id)).toEqual([answer.id]);
    }
  });

  it('짧은 지문과 긴 지문을 헷갈리지 않아요', () => {
    // 실패 지문들은 "[판정: 이 시도는 실패한다."까지 같고 그 뒤가 다릅니다.
    expect(findVerdicts(noBut.verdict).map((m) => m.answer.id)).toEqual(['no-but']);
    expect(findVerdicts(no.verdict).map((m) => m.answer.id)).toEqual(['no']);
  });

  it('예전에 보내던 지문도 같은 답으로 찾아요', () => {
    const text = 'a [판정: 이 시도는 실패한다.] b [판정: 이 시도는 성공한다.]';
    const found = findVerdicts(text);
    expect(found.map((m) => m.answer.id)).toEqual(['no', 'yes']);
    expect(text.slice(found[0]!.start, found[0]!.end)).toBe('[판정: 이 시도는 실패한다.]');
    for (const answer of ANSWERS) {
      for (const former of answer.formerVerdicts ?? []) {
        expect(findVerdicts(`앞 ${former} 뒤`).map((m) => m.answer.id)).toEqual([answer.id]);
      }
    }
  });

  it('한 글에 여러 지문이 있으면 앞에서부터 위치와 함께 돌려줘요', () => {
    const text = `a ${no.verdict} b ${yes.verdict}`;
    const found = findVerdicts(text);
    expect(found.map((m) => m.answer.id)).toEqual(['no', 'yes']);
    expect(text.slice(found[1]!.start, found[1]!.end)).toBe(yes.verdict);
  });

  it('글자가 하나라도 다르면 지문으로 보지 않아요', () => {
    expect(findVerdicts('[판정: 이 시도는 실패한다]')).toEqual([]);
    expect(findVerdicts('[판정: 실패]')).toEqual([]);
    expect(containsVerdict(`x ${no.verdict}`, 'no')).toBe(true);
    expect(containsVerdict(`x ${no.verdict}`, 'yes')).toBe(false);
  });
});
