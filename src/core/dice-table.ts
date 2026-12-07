/**
 * 주사위 면과 문장을 모아 둔 표입니다.
 * 면 구간, 답 이름, 풀이 문장을 바꿀 때는 이 파일만 고치면 됩니다.
 *
 * verdict는 모델에 보내는 지문입니다. 실제 제타에서 테스트해 고른 문장이므로
 * 글자 하나도 바꾸지 마세요. tests/dice.test.ts가 원문과 같은지 확인합니다.
 */

export const DIE_FACES = 12;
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
 * yes는 성공 쪽, no는 실패 쪽이고, and는 덤이나 탈이 더 붙는 답, but은 반대쪽 것이 조금 섞이는 답입니다.
 */

export interface Answer {
  id: AnswerId;
  /** 화면에 보이는 답 이름 */
  name: string;
  /** 실패 쪽 답(1~5)이 붙은 메시지를 보내면 운을 하나 얻습니다. */
  family: Family;
  /** 이 답이 나오는 눈의 구간(양 끝 포함) */
  from: number;
  to: number;
  /** 모델에 보내는 지문 */
  verdict: string;
  /**
   * 예전에 보내던 지문입니다. 새로 붙이지는 않고, 지난 메시지의 배지를 그릴 때만 알아봅니다.
   */
  formerVerdicts?: readonly string[];
  /** 결과 화면과 팝업의 한 줄 풀이 */
  note: string;
}

/**
 * 여섯 지문은 같은 틀을 씁니다. 판정은 "이 답변이 끝날 때 어디에 와 있는지"만 정하고,
 * 거기에 이르는 사건과 묘사는 모델이 만듭니다. 답마다 달라지는 것은 끝점 문장뿐입니다.
 */
const SUCCESS = '[판정: 이 시도는 성공한다. 성공에 이르는 과정은 네가 사건과 묘사로 만든다. 다만 이 답변이 끝날 때는 ';
const FAILURE = '[판정: 이 시도는 실패한다. 실패에 이르는 과정은 네가 사건과 묘사로 만든다. 다만 이 답변이 끝날 때는 ';

/** 눈이 작은 것부터 큰 것 순서입니다. 구간은 1부터 12까지 빈틈없이 이어져야 합니다. */
export const ANSWERS: readonly Answer[] = [
  {
    id: 'no-and',
    name: '대실패',
    family: 'no',
    from: 1,
    to: 1,
    verdict: `${FAILURE}시도한 일이 이루어지지 않았고, 상황이 전보다 나빠져 있다.]`,
    formerVerdicts: ['[판정: 이 시도는 실패한다. 게다가 상황이 전보다 나빠진다.]'],
    note: '실패하고, 상황이 전보다 나빠져요.',
  },
  {
    id: 'no',
    name: '실패',
    family: 'no',
    from: 2,
    to: 3,
    verdict: `${FAILURE}시도한 일이 이루어지지 않은 채다.]`,
    formerVerdicts: [
      '[판정: 이 시도는 실패한다. 무엇 때문에 실패하는지는 네가 정해서 장면에 쓴다.]',
      '[판정: 이 시도는 실패한다.]',
    ],
    note: '이번 시도는 실패해요.',
  },
  {
    id: 'no-but',
    name: '아까운 실패',
    family: 'no',
    from: 4,
    to: 5,
    verdict: `${FAILURE}시도한 일이 이루어지지 않았고, 작은 수확이 하나 남아 있다.]`,
    formerVerdicts: ['[판정: 이 시도는 실패한다. 다만 실패 속에서 작은 수확이 하나 생긴다.]'],
    note: '실패하지만, 작은 수확이 하나 생겨요.',
  },
  {
    id: 'yes-but',
    name: '겨우 성공',
    family: 'yes',
    from: 6,
    to: 8,
    verdict: `${SUCCESS}시도한 일이 이루어져 있고, 작은 문제가 하나 생겨 있다.]`,
    formerVerdicts: ['[판정: 이 시도는 성공한다. 다만 작은 문제가 하나 따라온다.]'],
    note: '성공하지만, 작은 문제가 하나 따라와요.',
  },
  {
    id: 'yes',
    name: '성공',
    family: 'yes',
    from: 9,
    to: 11,
    verdict: `${SUCCESS}조건이나 되묻기 없이 시도한 일이 이루어져 있다.]`,
    formerVerdicts: [
      '[판정: 이 시도는 성공한다. 무엇 덕분에 성공하는지는 네가 정해서 장면에 쓴다.]',
      '[판정: 이 시도는 성공한다.]',
    ],
    note: '이번 시도는 성공해요.',
  },
  {
    id: 'yes-and',
    name: '대성공',
    family: 'yes',
    from: 12,
    to: 12,
    verdict: `${SUCCESS}시도한 일이 이루어져 있고, 뜻밖의 좋은 일이 하나 더 생겨 있다.]`,
    formerVerdicts: ['[판정: 이 시도는 성공한다. 게다가 뜻밖의 좋은 일이 하나 더 생긴다.]'],
    note: '성공하고, 뜻밖의 좋은 일이 하나 더 생겨요.',
  },
];
