/**
 * 주사위 판을 오른쪽 여백의 어디에, 얼마나 크게 둘지 정합니다.
 * 판은 당구대처럼 가로로 넓습니다. 여백의 왼쪽 아래(채팅 칸 바로 옆)에 작게 놓여 있다가,
 * 굴리는 동안 여백의 폭만큼 커집니다.
 */

export interface StageLayout {
  /** 여백의 왼쪽 끝. 채팅 칸의 오른쪽 끝입니다. */
  left: number;
  /** 여백의 폭 */
  width: number;
  /** 평소의 판 너비 */
  rest: number;
  /** 굴리는 동안의 판 너비. 3D 그림도 이 크기로 그려 둡니다. */
  grown: number;
}

/** 판의 가로세로 비율. 높이는 너비를 이 값으로 나눈 것입니다. */
export const TABLE_ASPECT = 1.6;

/** 여백이 이보다 좁으면 판을 그리지 않고, 프레임이 패널 안에서 굴립니다. 이보다 좁으면 굴릴 때 판이 거의 커지지 않습니다. */
export const MIN_MARGIN = 320;
export const MIN_HEIGHT = 480;

/** 여백 가장자리와 판 사이 */
export const PAD = 20;
/** 판 아래에 운과 여정 줄이 놓이는 높이 */
export const HUD_HEIGHT = 84;
/** 판 위에 결과 글자가 놓이는 높이 */
export const CAPTION_ROOM = 34;

const MAX_GROWN = 560;
const REST = 264;

export function layoutFor(
  viewport: { width: number; height: number },
  chatRight: number | null,
): StageLayout | null {
  if (chatRight === null) return null;
  const width = viewport.width - chatRight;
  if (width < MIN_MARGIN || viewport.height < MIN_HEIGHT) return null;
  const tallest = (viewport.height - HUD_HEIGHT - CAPTION_ROOM - PAD) * TABLE_ASPECT;
  const grown = Math.floor(Math.min(width - PAD * 2, tallest, MAX_GROWN));
  return { left: Math.round(chatRight), width: Math.round(width), rest: Math.min(REST, grown), grown };
}
