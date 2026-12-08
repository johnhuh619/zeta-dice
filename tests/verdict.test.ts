import { describe, expect, it } from 'vitest';
import { ANSWERS, VERDICT_CLEAN, VERDICT_FAIL, VERDICT_OPEN } from '../src/core/dice-table';
import { appendVerdict, containsVerdict, findVerdicts, isBlankAttempt, stripVerdicts } from '../src/core/verdict';

const yes = ANSWERS.find((a) => a.id === 'yes')!;
const no = ANSWERS.find((a) => a.id === 'no')!;
const yesBut = ANSWERS.find((a) => a.id === 'yes-but')!;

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
  it('지문만 남은 글은 빈 시도로 봐요', () => {
    expect(isBlankAttempt(VERDICT_FAIL)).toBe(true);
    expect(isBlankAttempt(' ' + VERDICT_FAIL + ' ' + VERDICT_CLEAN)).toBe(true);
    expect(isBlankAttempt('문을 연다 ' + VERDICT_FAIL)).toBe(false);
  });

  it('지문을 걷어 내면 유저가 쓴 글만 남아요', () => {
    expect(stripVerdicts('문을 연다 ' + VERDICT_FAIL)).toBe('문을 연다');
    expect(stripVerdicts('문을 연다 ' + VERDICT_FAIL + ' ' + VERDICT_OPEN + ' ' + VERDICT_CLEAN)).toBe('문을 연다');
    expect(stripVerdicts('문을 연다 ' + VERDICT_FAIL + ' 그리고 웃는다')).toBe('문을 연다 그리고 웃는다');
    expect(stripVerdicts('[판정: 이 시도는 성공한다.]')).toBe('');
  });

  it('지문이 없으면 글을 그대로 둬요', () => {
    expect(stripVerdicts('문을 연다  ')).toBe('문을 연다  ');
    expect(stripVerdicts('[판정: 내가 쓴 글]')).toBe('[판정: 내가 쓴 글]');
  });

  it('지금 지문 세 가지를 모두 찾아요', () => {
    expect(new Set(ANSWERS.map((a) => a.verdict)).size).toBe(3);
    expect(findVerdicts(`앞 ${yes.verdict} 뒤`).map((m) => m.answer.id)).toEqual(['yes']);
    expect(findVerdicts(`앞 ${yesBut.verdict} 뒤`).map((m) => m.answer.id)).toEqual(['yes-but']);
    expect(findVerdicts(`앞 ${no.verdict} 뒤`).map((m) => m.answer.id)).toEqual(['no']);
  });

  it('여러 답이 함께 쓰는 지문은 꾸밈이 없는 답으로, 한 번만 찾아요', () => {
    // 대성공과 성공, 실패 쪽 셋은 같은 지문을 보냅니다. 글만 보고는 어느 답인지 알 수 없습니다.
    for (const answer of ANSWERS) {
      const expected = answer.id === 'yes-but' ? 'yes-but' : answer.family === 'yes' ? 'yes' : 'no';
      expect(findVerdicts(answer.verdict).map((m) => m.answer.id)).toEqual([expected]);
    }
  });

  it('짧은 지문과 긴 지문을 헷갈리지 않아요', () => {
    // 지문들은 "[판정: 이 시도는 성공한다. … 다만 이 답변이 끝날 때는"까지 같고 그 뒤가 다릅니다.
    expect(findVerdicts(yesBut.verdict).map((m) => m.answer.id)).toEqual(['yes-but']);
    expect(findVerdicts(yes.verdict).map((m) => m.answer.id)).toEqual(['yes']);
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
