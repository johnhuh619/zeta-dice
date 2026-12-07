import { describe, expect, it } from 'vitest';
import { answerForFace, finalFace, oddsFor, rollFace } from '../src/core/dice';
import { ANSWERS, DIE_FACES } from '../src/core/dice-table';

/** PRD 4장의 지문 원문입니다. 표의 문장이 글자 하나라도 바뀌면 이 테스트가 실패합니다. */
const PRD_VERDICTS = {
  'no-and': '[판정: 이 시도는 실패한다. 실패에 이르는 과정은 네가 사건과 묘사로 만든다. 다만 이 답변이 끝날 때는 시도한 일이 이루어지지 않았고, 상황이 전보다 나빠져 있다.]',
  no: '[판정: 이 시도는 실패한다. 실패에 이르는 과정은 네가 사건과 묘사로 만든다. 다만 이 답변이 끝날 때는 시도한 일이 이루어지지 않은 채다.]',
  'no-but': '[판정: 이 시도는 실패한다. 실패에 이르는 과정은 네가 사건과 묘사로 만든다. 다만 이 답변이 끝날 때는 시도한 일이 이루어지지 않았고, 작은 수확이 하나 남아 있다.]',
  'yes-but': '[판정: 이 시도는 성공한다. 성공에 이르는 과정은 네가 사건과 묘사로 만든다. 다만 이 답변이 끝날 때는 시도한 일이 이루어져 있고, 작은 문제가 하나 생겨 있다.]',
  yes: '[판정: 이 시도는 성공한다. 성공에 이르는 과정은 네가 사건과 묘사로 만든다. 다만 이 답변이 끝날 때는 조건이나 되묻기 없이 시도한 일이 이루어져 있다.]',
  'yes-and': '[판정: 이 시도는 성공한다. 성공에 이르는 과정은 네가 사건과 묘사로 만든다. 다만 이 답변이 끝날 때는 시도한 일이 이루어져 있고, 뜻밖의 좋은 일이 하나 더 생겨 있다.]',
};

describe('주사위 표', () => {
  it('눈과 답의 구간이 PRD 4장과 같아요', () => {
    const byFace = Array.from({ length: 12 }, (_, i) => answerForFace(i + 1).name);
    expect(byFace).toEqual([
      '대실패',
      '실패', '실패',
      '아까운 실패', '아까운 실패',
      '겨우 성공', '겨우 성공', '겨우 성공',
      '성공', '성공', '성공',
      '대성공',
    ]);
  });

  it('구간이 1부터 12까지 빈틈 없이 이어져요', () => {
    let next = 1;
    for (const answer of ANSWERS) {
      expect(answer.from).toBe(next);
      next = answer.to + 1;
    }
    expect(next - 1).toBe(DIE_FACES);
  });

  it('여섯 지문이 PRD 원문과 글자까지 같아요', () => {
    expect(Object.fromEntries(ANSWERS.map((a) => [a.id, a.verdict]))).toEqual(PRD_VERDICTS);
  });

  it('실패 쪽은 1~5, 성공 쪽은 6~12예요', () => {
    for (let face = 1; face <= 12; face++) {
      expect(answerForFace(face).family).toBe(face <= 5 ? 'no' : 'yes');
    }
  });

  it('범위 밖의 눈은 거절해요', () => {
    expect(() => answerForFace(0)).toThrow(RangeError);
    expect(() => answerForFace(13)).toThrow(RangeError);
  });
});

describe('굴림', () => {
  it('난수를 1부터 12까지의 눈으로 바꿔요', () => {
    const values = [0, 1, 11, 12, 23];
    const faces = values.map((v) => rollFace(() => v));
    expect(faces).toEqual([1, 2, 12, 1, 12]);
  });

  it('편향이 생기는 맨 끝 구간의 값은 버리고 다시 뽑아요', () => {
    const limit = Math.floor(2 ** 32 / 12) * 12;
    const queue = [limit, 2 ** 32 - 1, 4];
    expect(rollFace(() => queue.shift() ?? 0)).toBe(5);
    expect(queue).toEqual([]);
  });

  it('crypto 난수로 굴리면 1~12가 모두 나오고 범위를 벗어나지 않아요', () => {
    const seen = new Set<number>();
    for (let i = 0; i < 2000; i++) seen.add(rollFace());
    expect([...seen].sort((a, b) => a - b)).toEqual([1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12]);
  });

  it('주사위가 하나면 그 눈을, 둘이면 높은 눈을 써요', () => {
    expect(finalFace(5)).toBe(5);
    expect(finalFace(5, 9)).toBe(9);
    expect(finalFace(9, 5)).toBe(9);
    expect(finalFace(7, 7)).toBe(7);
    expect(finalFace(1, 1)).toBe(1);
  });
});

describe('확률 표시', () => {
  const percents = (luck: boolean) => oddsFor(luck).map((o) => o.percent);

  it('운을 걸지 않으면 8, 17, 17, 25, 25, 8퍼센트예요(눈 작은 답부터)', () => {
    expect(percents(false)).toEqual([8, 17, 17, 25, 25, 8]);
  });

  it('운을 하나 걸면(주사위 둘 가운데 높은 눈) 1, 6, 11, 27, 40, 16퍼센트예요', () => {
    expect(percents(true)).toEqual([1, 6, 11, 27, 40, 16]);
  });
});
