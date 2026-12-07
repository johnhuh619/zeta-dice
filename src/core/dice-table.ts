/**
 * 주사위 면과 문장을 모아 둔 표입니다.
 * 면 구간, 답 이름, 풀이 문장을 바꿀 때는 이 파일만 고치면 됩니다.
 *
 * verdict는 모델에 보내는 지문입니다. 실제 제타에서 테스트해 고른 문장이므로
 * 글자 하나도 바꾸지 마세요. tests/dice.test.ts가 원문과 같은지 확인합니다.
 */

export const DIE_FACES = 12;
export const MAX_LUCK = 3;

export type AnswerId = 'no-and' | 'no' | 'no-but' | 'yes-but' | 'yes' | 'yes-and';
export type Family = 'yes' | 'no';

export interface Answer {
  id: AnswerId;
  /** 화면에 보이는 답 이름 */
  name: string;
  /** "아니" 계열이 붙은 메시지를 보내면 운을 하나 얻습니다. */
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

/** 눈이 작은 것부터 큰 것 순서입니다. 구간은 1부터 12까지 빈틈없이 이어져야 합니다. */
export const ANSWERS: readonly Answer[] = [
  {
    id: 'no-and',
    name: '아니, 그리고',
    family: 'no',
    from: 1,
    to: 1,
    verdict: '[판정: 이 시도는 실패한다. 게다가 상황이 전보다 나빠진다.]',
    note: '실패하고, 상황이 전보다 나빠져요.',
  },
  {
    id: 'no',
    name: '아니',
    family: 'no',
    from: 2,
    to: 3,
    verdict: '[판정: 이 시도는 실패한다. 무엇 때문에 실패하는지는 네가 정해서 장면에 쓴다.]',
    formerVerdicts: ['[판정: 이 시도는 실패한다.]'],
    note: '이번 시도는 실패해요.',
  },
  {
    id: 'no-but',
    name: '아니, 하지만',
    family: 'no',
    from: 4,
    to: 5,
    verdict: '[판정: 이 시도는 실패한다. 다만 실패 속에서 작은 수확이 하나 생긴다.]',
    note: '실패하지만, 작은 수확이 하나 생겨요.',
  },
  {
    id: 'yes-but',
    name: '예, 하지만',
    family: 'yes',
    from: 6,
    to: 8,
    verdict: '[판정: 이 시도는 성공한다. 다만 작은 문제가 하나 따라온다.]',
    note: '성공하지만, 작은 문제가 하나 따라와요.',
  },
  {
    id: 'yes',
    name: '예',
    family: 'yes',
    from: 9,
    to: 11,
    verdict: '[판정: 이 시도는 성공한다. 무엇 덕분에 성공하는지는 네가 정해서 장면에 쓴다.]',
    formerVerdicts: ['[판정: 이 시도는 성공한다.]'],
    note: '이번 시도는 성공해요.',
  },
  {
    id: 'yes-and',
    name: '예, 그리고',
    family: 'yes',
    from: 12,
    to: 12,
    verdict: '[판정: 이 시도는 성공한다. 게다가 뜻밖의 좋은 일이 하나 더 생긴다.]',
    note: '성공하고, 뜻밖의 좋은 일이 하나 더 생겨요.',
  },
];
