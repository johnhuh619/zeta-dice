import { ANSWERS, PLAIN, type Answer, type AnswerId } from './dice-table';

export interface VerdictMatch {
  /**
   * 글만 보고 알 수 있는 답입니다. 지금 지문은 여러 답이 함께 쓰므로 꾸밈이 없는 답(성공, 실패)이 됩니다.
   * 정확한 답은 굴림 기록(room-state.ts)에 있습니다.
   */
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

/** 시도가 비어 있으면 굴리지 않습니다. 지문만 남아 있는 글도 빈 시도입니다. */
export function isBlankAttempt(text: string): boolean {
  return stripVerdicts(text).trim() === '';
}

/**
 * 글에서 지문을 모두 걷어 내고 유저가 쓴 글만 돌려줍니다. 지문 앞의 공백 한 칸도 함께 걷습니다.
 * 판정을 내려놓고 다시 굴리면 지난 지문이 입력창에 남는데, 그 위에 새 지문을 또 붙이면
 * 한 메시지에 성공과 실패가 함께 들어갑니다. 그래서 붙이기 전에 먼저 걷어 냅니다.
 */
export function stripVerdicts(text: string): string {
  const matches = findVerdicts(text);
  if (matches.length === 0) return text;
  let kept = '';
  let from = 0;
  for (const match of matches) {
    if (match.start < from) continue;
    const cut = match.start > from && text[match.start - 1] === ' ' ? match.start - 1 : match.start;
    kept += text.slice(from, cut);
    from = match.end;
  }
  return (kept + text.slice(from)).trimEnd();
}

/**
 * 글 안에서 지문과 글자까지 같은 부분을 모두 찾아 앞에서부터 돌려줍니다.
 * 예전에 보내던 지문도 같은 답으로 찾습니다. 지난 메시지의 배지가 사라지지 않게 하기 위해서입니다.
 */
export function findVerdicts(text: string): VerdictMatch[] {
  const matches: VerdictMatch[] = [];
  for (const [verdict, answer] of KNOWN_VERDICTS) {
    let from = 0;
    for (;;) {
      const start = text.indexOf(verdict, from);
      if (start < 0) break;
      matches.push({ answer, start, end: start + verdict.length });
      from = start + verdict.length;
    }
  }
  return matches.sort((a, b) => a.start - b.start);
}

/** 지문 글자마다 그 글이 뜻하는 답을 하나씩 정해 둡니다. */
const KNOWN_VERDICTS: ReadonlyMap<string, Answer> = (() => {
  const known = new Map<string, Answer>();
  for (const answer of ANSWERS) {
    for (const former of answer.formerVerdicts ?? []) known.set(former, answer);
  }
  for (const answer of ANSWERS) {
    const sharers = ANSWERS.filter((a) => a.verdict === answer.verdict);
    const plain = sharers.find((a) => a.id === PLAIN[answer.family]);
    known.set(answer.verdict, sharers.length > 1 && plain ? plain : answer);
  }
  return known;
})();

export function containsVerdict(text: string, id: AnswerId): boolean {
  return findVerdicts(text).some((m) => m.answer.id === id);
}
