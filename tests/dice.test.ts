import { describe, expect, it } from 'vitest';
import {
  answerForDiff,
  answerForFace,
  diceCount,
  diffRange,
  finalFace,
  highestIndex,
  oddsFor,
  pickFor,
  rollFace,
  signedDiff,
  successChance,
  type Pick,
} from '../src/core/dice';
import { ANSWERS, DIE_FACES, MAX_DIFF } from '../src/core/dice-table';

/**
 * PRD 4장의 지문 원문입니다. 표의 문장이 글자 하나라도 바뀌면 이 테스트가 실패합니다.
 * 모델에 보내는 지문은 세 가지입니다. 깔끔한 성공, 덜 이뤄진 성공, 실패.
 */
const CLEAN = '[판정: 이 시도는 성공한다. 성공에 이르는 과정은 네가 사건과 묘사로 만든다. 다만 이 답변이 끝날 때는 조건이나 되묻기 없이 시도한 일이 이루어져 있다.]';
const OPEN = '[판정: 이 시도는 성공한다. 성공에 이르는 과정은 네가 사건과 묘사로 만든다. 다만 이 답변이 끝날 때는 시도한 일이 이루어지긴 했지만 완전하지는 않다. 아직 풀리지 않은 것이 하나 남아 있다.]';
const FAIL = '[판정: 이 시도는 실패한다. 실패에 이르는 과정은 네가 사건과 묘사로 만든다. 다만 이 답변이 끝날 때는 시도한 일이 이루어지지 않은 채다.]';
const PRD_VERDICTS = {
  'no-and': FAIL,
  no: FAIL,
  'no-but': FAIL,
  'yes-but': OPEN,
  yes: CLEAN,
  'yes-and': CLEAN,
};

describe('맞굴림 표', () => {
  it('차이(내 눈 - 상대 눈)와 답의 구간이 정한 규칙과 같아요', () => {
    const byDiff = Object.fromEntries(
      Array.from({ length: MAX_DIFF * 2 + 1 }, (_, i) => i - MAX_DIFF).map((d) => [d, answerForDiff(d).name]),
    );
    expect(byDiff).toEqual({
      '-11': '대실패', '-10': '대실패', '-9': '대실패', '-8': '대실패',
      '-7': '실패', '-6': '실패', '-5': '실패', '-4': '실패', '-3': '실패',
      '-2': '아까운 실패', '-1': '아까운 실패',
      0: '겨우 성공', 1: '겨우 성공', 2: '겨우 성공',
      3: '성공', 4: '성공', 5: '성공', 6: '성공', 7: '성공',
      8: '대성공', 9: '대성공', 10: '대성공', 11: '대성공',
    });
  });

  it('경계: 동점은 겨우 성공, -1은 아까운 실패, 8은 대성공, -8은 대실패예요', () => {
    expect(answerForDiff(0).id).toBe('yes-but');
    expect(answerForDiff(-1).id).toBe('no-but');
    expect(answerForDiff(2).id).toBe('yes-but');
    expect(answerForDiff(3).id).toBe('yes');
    expect(answerForDiff(7).id).toBe('yes');
    expect(answerForDiff(8).id).toBe('yes-and');
    expect(answerForDiff(-2).id).toBe('no-but');
    expect(answerForDiff(-3).id).toBe('no');
    expect(answerForDiff(-7).id).toBe('no');
    expect(answerForDiff(-8).id).toBe('no-and');
  });

  it('차이 구간이 -11부터 11까지 빈틈 없이 이어져요', () => {
    let next = -MAX_DIFF;
    for (const answer of ANSWERS) {
      expect(answer.diffFrom).toBe(next);
      next = answer.diffTo + 1;
    }
    expect(next - 1).toBe(MAX_DIFF);
  });

  it('범위 밖의 차이는 거절해요', () => {
    expect(() => answerForDiff(MAX_DIFF + 1)).toThrow(RangeError);
    expect(() => answerForDiff(-MAX_DIFF - 1)).toThrow(RangeError);
    expect(() => answerForDiff(0.5)).toThrow(RangeError);
  });

  it('차이 구간을 짧게 적어요(0에 가까운 쪽이 앞)', () => {
    expect([...ANSWERS].reverse().map(diffRange)).toEqual(['+8 이상', '+3~+7', '0~+2', '-1~-2', '-3~-7', '-8 이하']);
    expect([signedDiff(4), signedDiff(0), signedDiff(-2)]).toEqual(['+4', '0', '-2']);
  });

  it('답마다 보내는 지문이 PRD 원문과 글자까지 같아요(세 가지)', () => {
    expect(Object.fromEntries(ANSWERS.map((a) => [a.id, a.verdict]))).toEqual(PRD_VERDICTS);
  });

  it('"하나 더"는 다음 굴림에 실려요: 아까운 실패와 대성공은 운 하나, 대실패는 액운', () => {
    expect(Object.fromEntries(ANSWERS.map((a) => [a.name, { luck: a.luck, curse: a.curse }]))).toEqual({
      대실패: { luck: 0, curse: true },
      실패: { luck: 0, curse: false },
      '아까운 실패': { luck: 1, curse: false },
      '겨우 성공': { luck: 0, curse: false },
      성공: { luck: 0, curse: false },
      대성공: { luck: 1, curse: false },
    });
  });

  it('차이가 0 이상이면 성공 쪽, 음수면 실패 쪽이에요', () => {
    for (let d = -MAX_DIFF; d <= MAX_DIFF; d++) {
      expect(answerForDiff(d).family).toBe(d >= 0 ? 'yes' : 'no');
    }
  });
});

describe('예전 규칙(혼자 굴림)의 기록 읽기', () => {
  it('예전 눈과 답의 구간은 그대로예요', () => {
    const byFace = Array.from({ length: 12 }, (_, i) => answerForFace(i + 1).name);
    expect(byFace).toEqual([
      '대실패',
      '실패', '실패',
      '아까운 실패', '아까운 실패',
      '겨우 성공', '겨우 성공', '겨우 성공',
      '성공', '성공', '성공',
      '대성공',
    ]);
    let next = 1;
    for (const answer of ANSWERS) {
      expect(answer.from).toBe(next);
      next = answer.to + 1;
    }
    expect(next - 1).toBe(DIE_FACES);
  });

  it('예전 기록의 두 눈은 운이면 높은 눈, 액운이면 낮은 눈이었어요', () => {
    expect(finalFace(5)).toBe(5);
    expect(finalFace(5, 9)).toBe(9);
    expect(finalFace(5, 9, 'low')).toBe(5);
    expect(finalFace(5, 9, 'one')).toBe(5);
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

  it('운을 걸면 내 쪽에, 액운이 붙으면 상대 쪽에 주사위가 하나 더 올라오고, 겹치면 지워져요', () => {
    expect(pickFor(false, false)).toBe('one');
    expect(pickFor(true, false)).toBe('high');
    expect(pickFor(false, true)).toBe('low');
    expect(pickFor(true, true)).toBe('one');
    expect(diceCount('one')).toEqual({ foe: 1, me: 1 });
    expect(diceCount('high')).toEqual({ foe: 1, me: 2 });
    expect(diceCount('low')).toEqual({ foe: 2, me: 1 });
  });

  it('주사위가 둘인 쪽은 높은 눈을 쓰고, 같은 눈이면 먼저 굴린 쪽이에요', () => {
    expect(highestIndex([5])).toBe(0);
    expect(highestIndex([5, 9])).toBe(1);
    expect(highestIndex([9, 5])).toBe(0);
    expect(highestIndex([7, 7])).toBe(0);
  });
});

describe('확률', () => {
  const tenths = (pick: Pick) => oddsFor(pick).map((o) => (o.chance * 100).toFixed(1));

  /** 모든 눈의 조합을 하나씩 세어 본 값. oddsFor의 식과 견줍니다. */
  function counted(pick: Pick): number[] {
    const { foe, me } = diceCount(pick);
    const all = (n: number): number[][] =>
      n === 0 ? [[]] : all(n - 1).flatMap((rest) => Array.from({ length: DIE_FACES }, (_, i) => [...rest, i + 1]));
    const counts = new Map<string, number>();
    let total = 0;
    for (const mine of all(me)) {
      for (const theirs of all(foe)) {
        const id = answerForDiff(Math.max(...mine) - Math.max(...theirs)).id;
        counts.set(id, (counts.get(id) ?? 0) + 1);
        total += 1;
      }
    }
    return ANSWERS.map((a) => (counts.get(a.id) ?? 0) / total);
  }

  it('하나씩 굴리면 대실패부터 6.9, 24.3, 14.6, 22.9, 24.3, 6.9퍼센트예요', () => {
    expect(tenths('one')).toEqual(['6.9', '24.3', '14.6', '22.9', '24.3', '6.9']);
    expect(oddsFor('one').map((o) => o.chance * 144)).toEqual([10, 35, 21, 33, 35, 10].map((n) => expect.closeTo(n, 9)));
  });

  it('식으로 셈한 확률이 모든 조합을 세어 본 값과 같아요', () => {
    for (const pick of ['one', 'high', 'low'] as const) {
      const exact = counted(pick);
      oddsFor(pick).forEach((o, i) => expect(o.chance).toBeCloseTo(exact[i] ?? -1, 12));
    }
  });

  it('성공 확률은 하나씩 54.2%, 운을 걸면 70.7%, 액운이 붙으면 37.6%예요', () => {
    expect((successChance('one') * 100).toFixed(1)).toBe('54.2');
    // 운: 1 - (0² + 1² + … + 11²) / 12³ = 1222 / 1728
    expect(successChance('high')).toBeCloseTo(1222 / 1728, 12);
    expect((successChance('high') * 100).toFixed(1)).toBe('70.7');
    // 액운: (1² + 2² + … + 12²) / 12³ = 650 / 1728
    expect(successChance('low')).toBeCloseTo(650 / 1728, 12);
    expect((successChance('low') * 100).toFixed(1)).toBe('37.6');
  });

  it('패널에 보이는 반올림 퍼센트(대실패부터)', () => {
    const percents = (pick: Pick) => oddsFor(pick).map((o) => o.percent);
    expect(percents('one')).toEqual([7, 24, 15, 23, 24, 7]);
    expect(percents('high')).toEqual([2, 15, 13, 25, 34, 12]);
    expect(percents('low')).toEqual([12, 34, 16, 21, 15, 2]);
  });
});
