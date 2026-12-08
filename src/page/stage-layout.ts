/**
 * 주사위 판을 오른쪽 여백의 어디에, 얼마나 크게 둘지 정합니다.
 * 판은 여백의 왼쪽 아래(채팅 칸 바로 옆)에 작게 놓여 있다가, 굴리는 동안 여백 쪽으로 커집니다.
 */

export interface StageLayout {
  /** 여백의 왼쪽 끝. 채팅 칸의 오른쪽 끝입니다. */
  left: number;
  /** 여백의 폭 */
  width: number;
  /** 3D 판을 그리는 정사각형의 한 변. 가장 크게 커졌을 때의 크기입니다. */
  side: number;
  /** 평소의 판 크기. 앞은 주사위가 하나일 때, 뒤는 둘일 때의 한 판입니다. */
  rest: readonly [number, number];
  /** 굴리는 동안의 판 크기 */
  grown: readonly [number, number];
}

/** 여백이 이보다 좁으면 판을 그리지 않고, 프레임이 패널 안에서 굴립니다. */
export const MIN_MARGIN = 280;
export const MIN_HEIGHT = 480;

/** 여백 가장자리와 판 사이 */
export const PAD = 20;
/** 주사위가 둘일 때 두 판 사이 */
export const GAP = 12;
/** 판 아래에 운과 여정 줄이 놓이는 높이 */
export const HUD_HEIGHT = 84;

const MAX_SIDE = 420;
const REST_ONE = 168;
const REST_TWO = 132;

export function layoutFor(
  viewport: { width: number; height: number },
  chatRight: number | null,
): StageLayout | null {
  if (chatRight === null) return null;
  const width = viewport.width - chatRight;
  if (width < MIN_MARGIN || viewport.height < MIN_HEIGHT) return null;
  const room = width - PAD * 2;
  const side = Math.floor(Math.min(room, viewport.height - HUD_HEIGHT - PAD * 2, MAX_SIDE));
  const two = Math.floor(Math.min(side, (room - GAP) / 2));
  return {
    left: Math.round(chatRight),
    width: Math.round(width),
    side,
    rest: [Math.min(REST_ONE, side), Math.min(REST_TWO, two)],
    grown: [side, two],
  };
}
