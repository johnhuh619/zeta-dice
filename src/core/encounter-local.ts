import type { Judgement } from './encounter';
import type { EncounterKind } from './encounter-kinds';

/**
 * 인카운터의 기본 규칙: 판단 모델의 키가 없을 때 이 기기 안에서만 도는 약한 판단입니다.
 * 캐릭터의 답변 글만 보고 정규식과 낱말 목록으로 판단하며, 바깥으로 아무것도 보내지 않습니다.
 * 화면도 저장소도 모르는 순수 함수만 둡니다.
 *
 * 판단 모델의 규칙(background/judges/jev.ts의 judgeReply)에서 말의 형식으로 가릴 수 있는 부분만 옮겼습니다.
 * 근거는 docs/작업-기록/research/2026-12-09-인카운터-판단-규칙-문헌.md 8절, 정확도는 docs/작업-기록/plans/2026-12-09-인카운터-기본-규칙-계획.md에 있습니다.
 *
 * 1. 대사 문단(기울여 쓴 서술이 아닌 것) 가운데 마지막 대사가 유저에게 대답이나 행동을 직접 요구해야 합니다
 *    (물음, 명령, 문미의 "-든가", "둘 중", "말해", "대답해"). 인접쌍의 첫 부분입니다.
 * 2. 물음은 일상 대화에서도 흔하므로, 마지막 대사나 그 앞 대사에 압박 표지가 함께 있어야 띄웁니다.
 *    시한("지금", "당장"), 양자택일("둘 중", "~야, 아니면 ~야?"), 대답을 피했다고 짚음("대답 안 한 거"),
 *    해명 요구("왜 이래", "어떻게 그럴 수", "말이 돼", "설마", "~한 거 아니야?"),
 *    조건부 불이익("안 그러면", "그러면 가만", "택시 세워", "나 내린다")입니다.
 * 3. 해명 요구나 조건부 불이익이 있으면 대립, 그 밖은 기회입니다.
 * 4. 세기는 언제나 작게(weak)입니다. 등장 연출은 판단 모델이 고를 때만 씁니다.
 * 5. 위기(신체적 위험)는 말의 형식으로 가릴 수 없어 내지 않습니다.
 */

/** 답변의 문단 하나. narration을 모르면(글만 있으면) 글의 모양으로 짐작합니다. */
export interface ReplyLine {
  text: string;
  /** 기울여 쓴 서술(행동, 묘사)인지. 화면에서 읽을 때만 압니다. */
  narration?: boolean;
}

/** 판단의 근거. 정확도를 잴 때 어떤 표지가 걸렸는지 보려고 함께 돌려줍니다. */
export interface LocalReading {
  judged: Judgement | null;
  /** 요구를 본 마지막 대사. 대사가 없으면 null입니다. */
  line: string | null;
  /** 마지막 대사에서 찾은 요구의 이름 */
  demand: string[];
  /** 압박 표지의 이름. 앞에 kind를 붙입니다(chance: 시한, 양자택일 등 · clash: 해명 요구, 불이익). */
  pressure: string[];
}

type Marker = { name: string; re: RegExp };

/** 문장 하나의 끝에 붙는 문장부호와 웃음, 물결 */
const TAIL = '[.!?~…ㅋㅎㅠㅜ♡♥\\s]*$';

/** 마지막 대사에서 찾는 요구. 문장마다 봅니다. */
const DEMANDS: Marker[] = [
  { name: '물음', re: /[가-힣A-Za-z0-9][^?]*\?[?!~…\s]*$/ },
  { name: '말해', re: new RegExp('(말|대답|설명|해명|선택|결정|고백|증명|얘기|이야기)(을|를|좀)?\\s?(해|하라|하라고|하든가|하던가|해\\s?봐|해\\s?줘|하세요|해요|하시죠|하십시오)' + TAIL) },
  { name: '골라', re: new RegExp('(골라|고르든가|골라\\s?봐|택해)' + TAIL) },
  { name: '둘 중', re: /둘\s?중(에)?\s?(하나|뭐|누구|어느)/ },
  { name: '-든가', re: new RegExp('[가-힣](든가|던가|든지)' + TAIL) },
  { name: '명령', re: new RegExp('(그만둬|그만해|멈춰|비켜|꺼져|내놔|따라와|돌아와|내려와|가만있어|기다려|들어와|나와)(요)?' + TAIL) },
  { name: '-지 마', re: new RegExp('지\\s?마(세요|요|라)?' + TAIL) },
  { name: '-해 봐', re: new RegExp('[가-힣](어|아|해)\\s?봐(요)?' + TAIL) },
];

/** 압박 표지. 마지막 대사와 그 앞 대사에서 찾습니다. */
const PRESSURES: (Marker & { kind: EncounterKind })[] = [
  // 시한: 흘려들을 수 없게 몰아붙임
  { kind: 'chance', name: '시한', re: /당장/ },
  { kind: 'chance', name: '시한', re: /(^|[\s.,!?])지금[.!~…]*$/ },
  { kind: 'chance', name: '시한', re: /지금\s?(당장|바로|빨리)?\s?(말|대답|골라|고르|선택|결정|그만|해\s|해[.!])/ },
  { kind: 'chance', name: '시한', re: /(빨리|얼른|어서)\s?(말|대답|골라|고르|결정)/ },
  // 양자택일: 답의 선택지를 좁힘
  { kind: 'chance', name: '양자택일', re: /둘\s?중/ },
  { kind: 'chance', name: '양자택일', re: /[가-힣][?,]?\s+아니면\s+[^.]*\?/ },
  { kind: 'chance', name: '양자택일', re: /^아니면\s[^.]*\?/ },
  { kind: 'chance', name: '양자택일', re: /(거야|건데|거니|거냐)[?,]?\s*(아닌|말)\s?(거야|거냐|건데)/ },
  // 대답을 피했다고 짚으며 다시 요구함
  { kind: 'chance', name: '대답 추궁', re: /(대답|답)(을|도)?\s?안\s?(했|한|하)/ },
  // 해명 요구: 잘못을 전제하고 따짐
  { kind: 'clash', name: '해명 요구', re: /왜\s?(이래|그래|이러|그러|맨날|자꾸|계속)/ },
  { kind: 'clash', name: '해명 요구', re: /이유가\s?뭔데/ },
  { kind: 'clash', name: '해명 요구', re: /어떻게\s?(그럴|이럴|그래|나한테|네가|니가)/ },
  { kind: 'clash', name: '해명 요구', re: /말이\s?(돼|되냐|되니|된다고)/ },
  { kind: 'clash', name: '해명 요구', re: /(^|\s)설마/ },
  { kind: 'clash', name: '해명 요구', re: /일부러/ },
  { kind: 'clash', name: '해명 요구', re: /(거|것)\s?아니(야|지|냐)\?/ },
  // 조건부 불이익: 응하지 않으면 생길 일을 밝힘
  { kind: 'clash', name: '불이익', re: /안\s?그러면|그렇지\s?않으면/ },
  { kind: 'clash', name: '불이익', re: /그러면\s?가만|가만\s?(안|못)\s?(둬|둔다|둘|있|놔)/ },
  { kind: 'clash', name: '불이익', re: /(택시|차)(를|좀)?\s?세우|세워\s?달라/ },
  { kind: 'clash', name: '불이익', re: /(나|난)\s?(여기서\s?|그냥\s?)?(내린다|내릴|갈\s?거|간다|나갈|일어날)/ },
  { kind: 'clash', name: '불이익', re: /장난이면|끝이야|끝낼|헤어지|절교|다시는\s?안/ },
];

/** 대사에 흔한 일인칭, 이인칭. 이것이 있으면 "-다."로 끝나도 서술로 보지 않습니다("너 진짜 죽는다."). */
const PERSON = /(^|[\s,.…"'“‘(])(나|너|난|넌|날|널|내가|네가|니가|내|네|니|나도|너도|나는|너는|나를|너를|나한테|너한테|나랑|너랑|우리|제가|당신)(?=[\s,.?!~…"'”’)]|$)/;

/**
 * 글만 있을 때 이 문단이 서술인지 짐작합니다.
 *   - 문장부호 없이 끝나면 서술로 봅니다("창밖을 보며 조용히 말한다", 말하는 이의 이름 줄).
 *   - "-다."로 끝나고 일인칭, 이인칭이 없으면 서술로 봅니다. "-니다.", "-시다."는 높임말 대사입니다.
 */
export function looksLikeNarration(text: string): boolean {
  const t = text.trim();
  if (!/[가-힣A-Za-z0-9]/.test(t)) return true;
  if (!/[.!?~…ㅋㅎㅠㅜ♡♥"'”’)]$/.test(t)) return true;
  const sentences = splitSentences(t);
  const last = sentences[sentences.length - 1] ?? t;
  if (/(니다|시다)[.!]*$/.test(last)) return false;
  return /다[.!]*$/.test(last) && !PERSON.test(t);
}

/** 문장부호 뒤의 빈칸에서 문장을 나눕니다. */
function splitSentences(text: string): string[] {
  return text
    .split(/(?<=[.!?~…])\s+/)
    .map((s) => s.trim())
    .filter(Boolean);
}

function toLines(input: string | readonly ReplyLine[]): ReplyLine[] {
  const lines: ReplyLine[] = typeof input === 'string' ? input.split('\n').map((text) => ({ text })) : [...input];
  return lines.map((l) => ({ text: l.text.trim(), narration: l.narration })).filter((l) => l.text !== '');
}

/** 답변을 읽고 판단의 근거와 함께 돌려줍니다. */
export function readLocal(input: string | readonly ReplyLine[]): LocalReading {
  const dialogue = toLines(input).filter((l) => l.narration !== true && !looksLikeNarration(l.text));
  const last = dialogue[dialogue.length - 1];
  if (!last) return { judged: null, line: null, demand: [], pressure: [] };

  const demand = new Set<string>();
  for (const sentence of splitSentences(last.text)) {
    for (const m of DEMANDS) if (m.re.test(sentence)) demand.add(m.name);
  }
  const near = dialogue.slice(-2).map((l) => l.text);
  const found = new Map<string, EncounterKind>();
  for (const text of near) {
    for (const sentence of splitSentences(text)) {
      for (const m of PRESSURES) if (m.re.test(sentence)) found.set(m.name, m.kind);
    }
  }
  const pressure = [...found.keys()];
  if (demand.size === 0 || pressure.length === 0) return { judged: null, line: last.text, demand: [...demand], pressure };
  const kind: EncounterKind = [...found.values()].includes('clash') ? 'clash' : 'chance';
  return { judged: { kind, level: 'weak' }, line: last.text, demand: [...demand], pressure };
}

/** 답변이 승부처면 종류와 세기(언제나 작게)를, 아니면 null을 돌려줍니다. */
export function judgeLocal(input: string | readonly ReplyLine[]): Judgement | null {
  return readLocal(input).judged;
}
