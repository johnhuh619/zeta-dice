/**
 * 주사위 판을 오른쪽 여백의 어디에, 얼마나 크게 둘지 정합니다.
 * 판은 당구대처럼 가로로 넓습니다. 여백의 왼쪽 아래(채팅 칸 바로 옆)에 작게 놓여 있다가,
 * 굴리는 동안 여백의 폭만큼 커집니다. 커진 판 위쪽, 여백의 왼쪽 위에는 상대 그림이 놓입니다.
 *
 * 전체 화면(fullLayoutFor)은 창 전체를 씁니다. 왼쪽 위에 상대 그림, 가운데에 넓은 판, 오른쪽 아래에 내 그림을 둡니다.
 */

export interface StageLayout {
  /** 여백의 왼쪽 끝. 채팅 칸의 오른쪽 끝입니다. */
  left: number;
  /** 여백의 폭 */
  width: number;
  /** 창의 높이 */
  height: number;
  /** 평소의 판 너비 */
  rest: number;
  /** 굴리는 동안의 판 너비. 3D 그림도 이 크기로 그려 둡니다. */
  grown: number;
  /** 굴리는 동안 판의 왼쪽 끝(여백 안에서 잼). 여백이 판보다 아주 넓으면 판을 가운데에 둡니다. */
  grownLeft: number;
  /** 굴리는 동안 여백 왼쪽 위에 놓는 상대 그림의 한 변 */
  card: number;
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
/** 여백 위 끝과 상대 그림 사이 */
export const CARD_TOP = 24;
/** 상대 그림의 가장 작은 크기와 가장 큰 크기 */
export const CARD_MIN = 64;
const CARD_MAX = 208;
/** 판이 커질 때 위쪽에 남겨 두는 자리. 상대 그림이 판에 겹치지 않게 합니다. */
const CARD_ROOM = CARD_TOP + CARD_MIN + 16;

const MAX_GROWN = 560;
const REST = 264;

export function layoutFor(
  viewport: { width: number; height: number },
  chatRight: number | null,
): StageLayout | null {
  if (chatRight === null) return null;
  const width = viewport.width - chatRight;
  if (width < MIN_MARGIN || viewport.height < MIN_HEIGHT) return null;
  const tallest = (viewport.height - HUD_HEIGHT - CAPTION_ROOM - PAD - CARD_ROOM) * TABLE_ASPECT;
  const grown = Math.floor(Math.min(width - PAD * 2, tallest, MAX_GROWN));
  const grownLeft = Math.max(PAD, Math.floor((width - grown) / 2));
  // 상대 그림은 판 위의 한 줄(인카운터 낱말, 안내) 자리까지 내려오지 않습니다.
  const tableTop = viewport.height - HUD_HEIGHT - grown / TABLE_ASPECT;
  const room = tableTop - CAPTION_ROOM - CARD_TOP - 8;
  const card = Math.floor(Math.max(CARD_MIN, Math.min(CARD_MAX, width * 0.34, room)));
  return {
    left: Math.round(chatRight),
    width: Math.round(width),
    height: Math.round(viewport.height),
    rest: Math.min(REST, grown),
    grown,
    grownLeft,
    card,
  };
}

/* ---------- 전체 화면 ---------- */

/** 전체 화면의 판은 내려다보는 각도가 낮아 가로로 더 넓게 보입니다. 3D 판도 이 비율의 그림으로 그립니다. */
export const FULL_ASPECT = 2.1;
/** 인물 그림과 판 사이에 남기는 틈 */
const FULL_GAP = 12;
/** 창이 이보다 좁으면 등급 낱말을 왼쪽으로 옮겨 내 말풍선에 자리를 내줍니다. */
export const FULL_NARROW = 1000;
/**
 * 전체 화면에서 3D 그림을 판 위로 더 그리는 높이(판 높이에 대한 비율). 높이 던진 주사위가 이 빈 곳까지 솟습니다.
 * 판은 창의 가운데에 있고 그 위로 상대 그림의 줄이 있어서, 창 높이가 어떻든 판 위에는 판 높이의 절반쯤이 비어 있습니다.
 */
export const FULL_HEADROOM = 0.45;

export interface FullLayout {
  width: number;
  height: number;
  /** 상대 그림과 내 그림의 한 변 */
  card: number;
  /** 창 가장자리와 그림 사이(가로, 세로) */
  edgeX: number;
  edgeY: number;
  /** 가운데 판의 자리와 크기 */
  table: { left: number; top: number; width: number; height: number };
  narrow: boolean;
}

/**
 * 전체 화면의 배치. 시안(prototypes/theme-kit, SPEC 8장)의 값입니다.
 * 판은 창 폭의 66%까지 커지되, 위아래의 그림과 좌우의 그림 줄에 겹치지 않을 만큼만 커집니다.
 */
export function fullLayoutFor(viewport: { width: number; height: number }): FullLayout {
  const { width, height } = viewport;
  const card = Math.round(Math.min(196, Math.max(112, height * 0.2)));
  const edgeX = Math.round(Math.max(24, width * 0.05));
  const edgeY = Math.round(Math.max(20, height * 0.06));
  const tableWidth = Math.floor(
    Math.max(
      200,
      Math.min(width * 0.66, (height - 2 * card - height * 0.08) * FULL_ASPECT, width - 2 * (edgeX + card + FULL_GAP)),
    ),
  );
  const tableHeight = Math.round(tableWidth / FULL_ASPECT);
  return {
    width,
    height,
    card,
    edgeX,
    edgeY,
    table: {
      left: Math.round((width - tableWidth) / 2),
      top: Math.round((height - tableHeight) / 2),
      width: tableWidth,
      height: tableHeight,
    },
    narrow: width < FULL_NARROW,
  };
}
