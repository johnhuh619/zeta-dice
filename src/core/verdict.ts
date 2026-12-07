import { ANSWERS, type Answer, type AnswerId } from './dice-table';

export interface VerdictMatch {
  answer: Answer;
  start: number;
  end: number;
}

/**
 * 유저가 쓴 글 뒤에 공백 한 칸과 지문을 붙입니다. 유저의 글은 그대로 둡니다.
 * caret은 유저 글이 끝나는 자리, 곧 지문 앞입니다. 그 자리에서 바로 이어 쓸 수 있습니다.
 */
export function appendVerdict(text: string, verdict: string): { value: string; caret: number } {
  return { value: `${text} ${verdict}`, caret: text.length };
}

/** 시도가 비어 있으면 굴리지 않습니다. */
export function isBlankAttempt(text: string): boolean {
  return text.trim() === '';
}

/**
 * 글 안에서 여섯 지문과 글자까지 같은 부분을 모두 찾아 앞에서부터 돌려줍니다.
 * 예전에 보내던 지문도 같은 답으로 찾습니다. 지난 메시지의 배지가 사라지지 않게 하기 위해서입니다.
 */
export function findVerdicts(text: string): VerdictMatch[] {
  const matches: VerdictMatch[] = [];
  for (const answer of ANSWERS) {
    for (const verdict of [answer.verdict, ...(answer.formerVerdicts ?? [])]) {
      let from = 0;
      for (;;) {
        const start = text.indexOf(verdict, from);
        if (start < 0) break;
        matches.push({ answer, start, end: start + verdict.length });
        from = start + verdict.length;
      }
    }
  }
  return matches.sort((a, b) => a.start - b.start);
}

export function containsVerdict(text: string, id: AnswerId): boolean {
  return findVerdicts(text).some((m) => m.answer.id === id);
}
