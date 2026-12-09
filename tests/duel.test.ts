import { describe, expect, it } from 'vitest';
import { drawDuel } from '../src/core/duel';

/** 눈 n이 나오도록 난수를 차례로 돌려줍니다(rollFace는 값 % 12 + 1을 씁니다). */
function faces(...values: number[]) {
  const queue = values.map((v) => v - 1);
  return () => {
    const next = queue.shift();
    if (next === undefined) throw new Error('난수를 너무 많이 썼어요');
    return next;
  };
}

describe('drawDuel: 맞굴림의 눈을 뽑는 순서', () => {
  it('보통은 상대 하나, 나 하나를 이 순서로 뽑아요', () => {
    expect(drawDuel(faces(3, 10), { bet: false, cursed: false })).toEqual({ foe: [3], face: 10 });
  });

  it('운을 걸면 상대, 내 첫 눈, 내 둘째 눈 순서로 뽑아요', () => {
    expect(drawDuel(faces(3, 4, 10), { bet: true, cursed: false })).toEqual({ foe: [3], face: 4, second: 10 });
  });

  it('액운이면 상대 둘을 먼저 뽑고 내 눈을 뽑아요', () => {
    expect(drawDuel(faces(3, 4, 10), { bet: false, cursed: true })).toEqual({ foe: [3, 4], face: 10 });
  });

  it('운과 액운이 겹치면 하나씩만 뽑아요', () => {
    expect(drawDuel(faces(5, 6), { bet: true, cursed: true })).toEqual({ foe: [5], face: 6 });
  });
});
