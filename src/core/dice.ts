import { ANSWERS, DIE_FACES, type Answer, type AnswerId } from './dice-table';

/** 0 이상 2^32 미만의 정수를 돌려주는 난수 함수입니다. 테스트에서는 정해진 값을 넣습니다. */
export type RandomUint32 = () => number;

export const cryptoRandomUint32: RandomUint32 = () =>
  crypto.getRandomValues(new Uint32Array(1))[0] ?? 0;

/**
 * 1부터 12까지를 같은 확률로 돌려줍니다.
 * 2^32는 12로 나누어떨어지지 않으므로, 편향이 생기는 맨 끝 구간의 값은 버리고 다시 뽑습니다.
 */
export function rollFace(random: RandomUint32 = cryptoRandomUint32): number {
  const limit = Math.floor(0x1_0000_0000 / DIE_FACES) * DIE_FACES;
  for (;;) {
    const value = random() >>> 0;
    if (value < limit) return (value % DIE_FACES) + 1;
  }
}

/**
 * 주사위를 몇 개 굴려 어느 눈을 쓰는지입니다.
 * one은 하나만, high는 둘 가운데 높은 눈, low는 둘 가운데 낮은 눈입니다.
 */
export type Pick = 'one' | 'high' | 'low';

/**
 * 운을 걸면 높은 눈을, 액운이 붙었으면 낮은 눈을 씁니다.
 * 둘이 겹치면 서로 지워져 주사위 하나만 굴립니다.
 */
export function pickFor(luckUsed: boolean, cursed: boolean): Pick {
  if (luckUsed === cursed) return 'one';
  return luckUsed ? 'high' : 'low';
}

/**
 * 판정에 쓰는 눈을 정합니다.
 * 눈에 더하거나 빼는 보정은 두지 않습니다. 보이는 눈이 곧 결과입니다.
 */
export function finalFace(face: number, second?: number, pick: Pick = 'high'): number {
  if (second === undefined || pick === 'one') return face;
  return pick === 'low' ? Math.min(face, second) : Math.max(face, second);
}

export function answerForFace(face: number): Answer {
  const answer = ANSWERS.find((a) => face >= a.from && face <= a.to);
  if (!answer) throw new RangeError(`눈은 1부터 ${DIE_FACES} 사이여야 해요: ${face}`);
  return answer;
}

export function answerById(id: AnswerId): Answer {
  const answer = ANSWERS.find((a) => a.id === id);
  if (!answer) throw new RangeError(`없는 답이에요: ${id}`);
  return answer;
}

export interface Odds {
  answer: Answer;
  /** 반올림한 퍼센트 */
  percent: number;
}

/** 주사위를 어떻게 굴리는지에 따라 여섯 답의 확률을 표 순서대로 돌려줍니다. */
export function oddsFor(pick: Pick): Odds[] {
  const counts = new Map<AnswerId, number>();
  let total = 0;
  const count = (final: number) => {
    const id = answerForFace(final).id;
    counts.set(id, (counts.get(id) ?? 0) + 1);
    total += 1;
  };
  for (let face = 1; face <= DIE_FACES; face++) {
    if (pick === 'one') count(face);
    else for (let second = 1; second <= DIE_FACES; second++) count(finalFace(face, second, pick));
  }
  return ANSWERS.map((answer) => ({
    answer,
    percent: Math.round(((counts.get(answer.id) ?? 0) / total) * 100),
  }));
}
