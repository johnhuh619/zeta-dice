import { ANSWERS, DIE_FACES, MAX_DIFF, type Answer, type AnswerId } from './dice-table';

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
 * 맞굴림에서 어느 쪽이 주사위를 하나 더 굴리는지입니다.
 * one은 상대와 내가 하나씩, high는 내 쪽이 둘(운을 걸었음), low는 상대 쪽이 둘(액운이 붙었음)입니다.
 * 주사위가 둘인 쪽은 높은 눈을 쓰므로 high는 나에게 유리하고 low는 불리합니다.
 *
 * 예전 규칙(혼자 굴림)의 기록에서는 high가 내 두 눈 가운데 높은 눈, low가 낮은 눈이었습니다.
 */
export type Pick = 'one' | 'high' | 'low';

/**
 * 운을 걸면 내 쪽에, 액운이 붙었으면 상대 쪽에 주사위가 하나 더 올라옵니다.
 * 둘이 겹치면 서로 지워져 하나씩 굴립니다.
 */
export function pickFor(luckUsed: boolean, cursed: boolean): Pick {
  if (luckUsed === cursed) return 'one';
  return luckUsed ? 'high' : 'low';
}

/** 이번 굴림에 상대와 내가 굴릴 주사위 수 */
export function diceCount(pick: Pick): { foe: 1 | 2; me: 1 | 2 } {
  return { foe: pick === 'low' ? 2 : 1, me: pick === 'high' ? 2 : 1 };
}

/** 한쪽의 눈 가운데 판정에 쓰이는 눈(가장 높은 눈)의 자리. 같은 눈이면 먼저 굴린 쪽입니다. */
export function highestIndex(faces: readonly number[]): number {
  let best = 0;
  for (let i = 1; i < faces.length; i++) if ((faces[i] ?? 0) > (faces[best] ?? 0)) best = i;
  return best;
}

/**
 * 예전 규칙(혼자 굴림)에서 판정에 쓰던 눈입니다. 상대의 눈이 없는 예전 기록을 읽을 때만 씁니다.
 * 눈에 더하거나 빼는 보정은 두지 않았습니다. 보이는 눈이 곧 결과였습니다.
 */
export function finalFace(face: number, second?: number, pick: Pick = 'high'): number {
  if (second === undefined || pick === 'one') return face;
  return pick === 'low' ? Math.min(face, second) : Math.max(face, second);
}

/** 맞굴림의 답. diff는 내 눈에서 상대 눈을 뺀 값입니다. 동점(0)은 겨우 성공입니다. */
export function answerForDiff(diff: number): Answer {
  const answer = ANSWERS.find((a) => diff >= a.diffFrom && diff <= a.diffTo);
  if (!answer || !Number.isInteger(diff)) throw new RangeError(`차이는 -${MAX_DIFF}부터 ${MAX_DIFF} 사이여야 해요: ${diff}`);
  return answer;
}

/** 예전 규칙(혼자 굴림)의 답. 상대의 눈이 없는 예전 기록을 읽을 때만 씁니다. */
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

/** 차이를 부호와 함께 적습니다. 예: +4, 0, -2 */
export function signedDiff(diff: number): string {
  return diff > 0 ? `+${diff}` : String(diff);
}

/** 답이 나오는 차이 구간을 짧게 적습니다. 0에 가까운 쪽을 앞에 둡니다. 예: +8 이상, 0~+2, -1~-2, -8 이하 */
export function diffRange(answer: Answer): string {
  if (answer.diffTo >= MAX_DIFF) return `${signedDiff(answer.diffFrom)} 이상`;
  if (answer.diffFrom <= -MAX_DIFF) return `${signedDiff(answer.diffTo)} 이하`;
  return answer.diffFrom >= 0
    ? `${signedDiff(answer.diffFrom)}~${signedDiff(answer.diffTo)}`
    : `${signedDiff(answer.diffTo)}~${signedDiff(answer.diffFrom)}`;
}

export interface Odds {
  answer: Answer;
  /** 반올림한 퍼센트 */
  percent: number;
  /** 반올림하지 않은 확률(0~1) */
  chance: number;
}

/**
 * 맞굴림에서 여섯 답의 확률을 표 순서대로 돌려줍니다.
 * 주사위가 n개인 쪽의 높은 눈이 v일 확률은 (v^n - (v-1)^n) / 12^n입니다.
 */
export function oddsFor(pick: Pick): Odds[] {
  const count = diceCount(pick);
  const top = (n: number, v: number) => (v ** n - (v - 1) ** n) / DIE_FACES ** n;
  const chances = new Map<AnswerId, number>();
  for (let me = 1; me <= DIE_FACES; me++) {
    for (let foe = 1; foe <= DIE_FACES; foe++) {
      const id = answerForDiff(me - foe).id;
      chances.set(id, (chances.get(id) ?? 0) + top(count.me, me) * top(count.foe, foe));
    }
  }
  return ANSWERS.map((answer) => {
    const chance = chances.get(answer.id) ?? 0;
    return { answer, chance, percent: Math.round(chance * 100) };
  });
}

/** 성공 쪽(겨우 성공, 성공, 대성공)이 나올 확률(0~1) */
export function successChance(pick: Pick): number {
  return oddsFor(pick)
    .filter(({ answer }) => answer.family === 'yes')
    .reduce((sum, { chance }) => sum + chance, 0);
}
