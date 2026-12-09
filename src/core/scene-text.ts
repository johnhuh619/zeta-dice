import { stripVerdicts } from './verdict';

/**
 * 여백의 장면(전체 화면)에 말풍선으로 붙일 글을 다듬습니다.
 * 상대의 말은 답변의 끝부분만, 내 시도는 앞부분만 담습니다. 승부처는 대개 답변의 끝에 있고,
 * 무엇을 하려는지는 대개 시도의 앞에 있기 때문입니다.
 * 글자 수는 화면에 보이는 글자 하나를 하나로 셉니다(이모지가 둘로 세어지지 않게).
 */

/** 상대의 말에 담는 글자 수. 잘랐을 때 앞에 붙는 말줄임표는 세지 않습니다. */
export const FOE_LINE_CHARS = 64;
/** 인물이 여럿일 때 주인공이 아닌 인물(조연)의 말에 담는 글자 수. 위 필름 띠에 한 줄로 놓입니다. */
export const CAST_LINE_CHARS = 36;
/** 내 시도에 담는 글자 수. 말풍선은 세 줄까지만 보이므로 그보다 조금 넉넉하게 둡니다. */
export const ATTEMPT_CHARS = 120;

const ELLIPSIS = '…';

/** 문장이 끝나는 자리. 마침표, 물음표, 느낌표, 말줄임표 뒤에 닫는 따옴표나 괄호가 와도 됩니다. */
const SENTENCE_END = /(?<=[.!?…~。]["'”’」』)\]]*)\s+/u;

const chars = (text: string) => Array.from(text);

/** 문단마다 나누고, 문단 안에서는 문장 끝마다 나눕니다. 빈 조각은 버립니다. */
export function splitSentences(text: string): string[] {
  return text
    .split(/\n+/)
    .map((paragraph) => paragraph.replace(/\s+/g, ' ').trim())
    .filter(Boolean)
    .flatMap((paragraph) => paragraph.split(SENTENCE_END))
    .map((sentence) => sentence.trim())
    .filter(Boolean);
}

/** 이미 말줄임으로 시작하는 글에는 말줄임표를 겹쳐 붙이지 않습니다. */
function withLeadingEllipsis(text: string): string {
  return /^(…|\.\.)/.test(text) ? text : ELLIPSIS + ' ' + text;
}

/**
 * 캐릭터 답변의 끝부분. 끝에서부터 문장을 하나씩 더해 max자 안쪽을 담고, 앞을 잘랐으면 말줄임표를 붙입니다.
 * 마지막 문장 하나가 max자보다 길면 그 문장의 끝 max자를 낱말 경계에서 자릅니다. 글이 없으면 null입니다.
 */
export function foeLine(text: string, max = FOE_LINE_CHARS): string | null {
  const sentences = splitSentences(text);
  if (sentences.length === 0) return null;
  const kept: string[] = [];
  let length = 0;
  for (let i = sentences.length - 1; i >= 0; i--) {
    const sentence = sentences[i] as string;
    const add = chars(sentence).length + (kept.length > 0 ? 1 : 0);
    if (length + add > max) break;
    kept.unshift(sentence);
    length += add;
  }
  if (kept.length === sentences.length) return kept.join(' ');
  if (kept.length > 0) return withLeadingEllipsis(kept.join(' '));
  // 마지막 문장 하나가 너무 깁니다. 끝 max자만 남기되, 낱말 중간에서 시작하지 않게 첫 공백 뒤부터 씁니다.
  const last = chars(sentences[sentences.length - 1] as string);
  let tail = last.slice(last.length - max).join('');
  const space = tail.indexOf(' ');
  if (space >= 0 && space < max / 4) tail = tail.slice(space + 1);
  return ELLIPSIS + tail;
}

/**
 * 입력창에 써 둔 시도. 우리가 붙인 판정 지문을 걷어 내고, 공백을 한 칸으로 줄이고, 비면 null입니다.
 * 별표로 감싼 행동 지문은 그대로 둡니다(판이 별표를 떼고 기울여 보여 줍니다).
 * 너무 길면 앞의 max자만 남기고 말줄임표를 붙입니다. 자르다 별표 하나가 남으면 닫아 줍니다.
 */
export function attemptText(value: string, max = ATTEMPT_CHARS): string | null {
  const text = stripVerdicts(value).replace(/\s+/g, ' ').trim();
  if (text === '') return null;
  const all = chars(text);
  if (all.length <= max) return text;
  let head = all.slice(0, max).join('');
  const space = head.lastIndexOf(' ');
  if (space > max * 0.75) head = head.slice(0, space);
  head = head.trimEnd() + ELLIPSIS;
  const stars = (head.match(/\*/g) ?? []).length;
  return stars % 2 === 1 ? head + '*' : head;
}
