/**
 * 맞굴림의 차이 구간과 문장, 등급마다 따라오는 규칙을 모아 둔 표입니다.
 * 차이 구간, 답 이름, 풀이 문장, 얻는 운, 액운을 바꿀 때는 이 파일만 고치면 됩니다.
 *
 * verdict는 모델에 보내는 지문입니다. 실제 제타에서 테스트해 고른 문장이므로
 * 글자 하나도 바꾸지 마세요. tests/dice.test.ts가 원문과 같은지 확인합니다.
 */

export const DIE_FACES = 12;
/** 맞굴림에서 나올 수 있는 가장 큰 차이(12 대 1). 가장 작은 차이는 이 값에 마이너스를 붙인 것입니다. */
export const MAX_DIFF = DIE_FACES - 1;
export const MAX_LUCK = 3;
/** 하루의 첫 굴림 전에 운이 이보다 적으면 이만큼으로 채워 줍니다. 더해 주는 것이 아니라 채워 주는 것이라 쌓이지 않습니다. */
export const DAILY_LUCK = 1;
/** 하루가 바뀌는 시각(현지 시각)입니다. 제타의 대화 한도가 풀리는 오전 9시에 맞췄습니다. */
export const DAY_STARTS_AT_HOUR = 9;

export type AnswerId = 'no-and' | 'no' | 'no-but' | 'yes-but' | 'yes' | 'yes-and';
export type Family = 'yes' | 'no';
/*
 * id와 family는 처음 이름("예, 그리고"부터 "아니, 그리고"까지)에서 왔습니다.
 * 화면 이름은 "대성공"부터 "대실패"까지로 바꿨지만, id는 저장된 굴림 기록에 쓰이므로 그대로 둡니다.
 * yes는 성공 쪽, no는 실패 쪽입니다.
 */

export interface Answer {
  id: AnswerId;
  /** 화면에 보이는 답 이름 */
  name: string;
  family: Family;
  /**
   * 맞굴림에서 이 답이 나오는 차이(내 눈 - 상대 눈)의 구간(양 끝 포함).
   * 구간은 -MAX_DIFF부터 MAX_DIFF까지 빈틈없이 이어집니다.
   */
  diffFrom: number;
  diffTo: number;
  /**
   * 예전 규칙(주사위 하나를 혼자 굴림)에서 이 답이 나오던 눈의 구간(양 끝 포함).
   * 새로 굴릴 때는 쓰지 않고, 상대의 눈이 없는 예전 기록을 읽을 때만 씁니다.
   */
  from: number;
  to: number;
  /** 모델에 보내는 지문. 세 가지 가운데 하나입니다(아래 설명). */
  verdict: string;
  /**
   * 예전에 보내던 지문입니다. 새로 붙이지는 않고, 지난 메시지의 배지를 그릴 때만 알아봅니다.
   */
  formerVerdicts?: readonly string[];
  /** 결과 화면과 팝업의 한 줄 풀이 */
  note: string;
  /** 이 답이 붙은 메시지를 보내면 얻는 운 */
  luck: number;
  /** 이 답이 붙은 메시지를 보내면 다음 굴림에 액운이 붙는지. 액운이 붙은 굴림은 상대 쪽에 주사위가 하나 더 올라와 높은 눈을 씁니다. */
  curse: boolean;
}

/*
 * 모델에 보내는 지문은 세 가지뿐입니다. 깔끔한 성공, 덜 이뤄진 성공, 실패입니다.
 *
 * 처음에는 여섯 답마다 지문이 달랐습니다("…좋은 일이 하나 더 생겨 있다", "…상황이 전보다 나빠져 있다").
 * 제타에서 답변 68개를 받아 보니 모델은 성패는 지키지만 "하나 더"는 거의 쓰지 않았습니다.
 * 한 답변에는 한 박자만 들어가기 때문입니다(docs/기획.md의 검증 기록).
 * 그래서 "하나 더"는 글에 싣지 않고 다음 굴림에 싣습니다. 그것이 아래의 luck과 curse입니다.
 *
 * 판정은 "이 답변이 끝날 때 어디에 와 있는지"만 정하고, 거기에 이르는 사건과 묘사는 모델이 만듭니다.
 */
const SUCCESS = '[판정: 이 시도는 성공한다. 성공에 이르는 과정은 네가 사건과 묘사로 만든다. 다만 이 답변이 끝날 때는 ';
const FAILURE = '[판정: 이 시도는 실패한다. 실패에 이르는 과정은 네가 사건과 묘사로 만든다. 다만 이 답변이 끝날 때는 ';

/** 성공, 대성공 */
export const VERDICT_CLEAN = `${SUCCESS}조건이나 되묻기 없이 시도한 일이 이루어져 있다.]`;
/** 겨우 성공 */
export const VERDICT_OPEN = `${SUCCESS}시도한 일이 이루어지긴 했지만 완전하지는 않다. 아직 풀리지 않은 것이 하나 남아 있다.]`;
/** 아까운 실패, 실패, 대실패 */
export const VERDICT_FAIL = `${FAILURE}시도한 일이 이루어지지 않은 채다.]`;

/**
 * 같은 지문을 여러 답이 함께 쓰므로, 글만 보고는 어느 답인지 알 수 없습니다.
 * 굴림 기록이 없는 말풍선(다른 기기에서 보낸 것, 오래된 것)은 꾸밈이 없는 답으로 보여 줍니다.
 */
export const PLAIN: Record<Family, AnswerId> = { yes: 'yes', no: 'no' };

/**
 * 나쁜 답부터 좋은 답 순서입니다. 차이 구간은 -11부터 11까지, 예전 눈 구간은 1부터 12까지 빈틈없이 이어져야 합니다.
 * 동점(차이 0)은 시도한 쪽의 겨우 성공입니다.
 */
export const ANSWERS: readonly Answer[] = [
  {
    id: 'no-and',
    name: '대실패',
    family: 'no',
    diffFrom: -MAX_DIFF,
    diffTo: -8,
    from: 1,
    to: 1,
    verdict: VERDICT_FAIL,
    formerVerdicts: [
      `${FAILURE}시도한 일이 이루어지지 않았고, 상황이 전보다 나빠져 있다.]`,
      '[판정: 이 시도는 실패한다. 게다가 상황이 전보다 나빠진다.]',
    ],
    note: '실패해요. 보내면 다음 굴림에 액운이 붙어요.',
    luck: 0,
    curse: true,
  },
  {
    id: 'no',
    name: '실패',
    family: 'no',
    diffFrom: -7,
    diffTo: -3,
    from: 2,
    to: 3,
    verdict: VERDICT_FAIL,
    formerVerdicts: [
      '[판정: 이 시도는 실패한다. 무엇 때문에 실패하는지는 네가 정해서 장면에 쓴다.]',
      '[판정: 이 시도는 실패한다.]',
    ],
    note: '이번 시도는 실패해요.',
    luck: 0,
    curse: false,
  },
  {
    id: 'no-but',
    name: '아까운 실패',
    family: 'no',
    diffFrom: -2,
    diffTo: -1,
    from: 4,
    to: 5,
    verdict: VERDICT_FAIL,
    formerVerdicts: [
      `${FAILURE}시도한 일이 이루어지지 않았고, 작은 수확이 하나 남아 있다.]`,
      '[판정: 이 시도는 실패한다. 다만 실패 속에서 작은 수확이 하나 생긴다.]',
    ],
    note: '실패해요. 보내면 운을 하나 얻어요.',
    luck: 1,
    curse: false,
  },
  {
    id: 'yes-but',
    name: '겨우 성공',
    family: 'yes',
    diffFrom: 0,
    diffTo: 2,
    from: 6,
    to: 8,
    verdict: VERDICT_OPEN,
    formerVerdicts: [
      `${SUCCESS}시도한 일이 이루어져 있고, 작은 문제가 하나 생겨 있다.]`,
      '[판정: 이 시도는 성공한다. 다만 작은 문제가 하나 따라온다.]',
    ],
    note: '성공하지만, 풀리지 않은 것이 하나 남아요.',
    luck: 0,
    curse: false,
  },
  {
    id: 'yes',
    name: '성공',
    family: 'yes',
    diffFrom: 3,
    diffTo: 7,
    from: 9,
    to: 11,
    verdict: VERDICT_CLEAN,
    formerVerdicts: [
      '[판정: 이 시도는 성공한다. 무엇 덕분에 성공하는지는 네가 정해서 장면에 쓴다.]',
      '[판정: 이 시도는 성공한다.]',
    ],
    note: '조건 없이 깔끔하게 성공해요.',
    luck: 0,
    curse: false,
  },
  {
    id: 'yes-and',
    name: '대성공',
    family: 'yes',
    diffFrom: 8,
    diffTo: MAX_DIFF,
    from: 12,
    to: 12,
    verdict: VERDICT_CLEAN,
    formerVerdicts: [
      `${SUCCESS}시도한 일이 이루어져 있고, 뜻밖의 좋은 일이 하나 더 생겨 있다.]`,
      '[판정: 이 시도는 성공한다. 게다가 뜻밖의 좋은 일이 하나 더 생긴다.]',
    ],
    note: '깔끔하게 성공해요. 보내면 운을 하나 얻어요.',
    luck: 1,
    curse: false,
  },
];
