/**
 * 주사위 판을 오른쪽 여백의 어디에, 얼마나 크게 둘지 정합니다.
 * 판은 당구대처럼 가로로 넓습니다. 여백의 왼쪽 아래(채팅 칸 바로 옆)에 작게 놓여 있다가,
 * 굴리는 동안 여백의 폭만큼 커집니다. 커진 판 위쪽, 여백의 왼쪽 위에는 상대 그림이 놓입니다.
 *
 * 전체 화면(fullLayoutFor)은 창 전체를 씁니다. 위아래에 필름 띠, 왼쪽 위에 상대 패널, 가운데에 틀을 두른 넓은 판, 오른쪽 아래에 내 패널을 둡니다.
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
/**
 * 전체 화면에서 3D 그림을 판 위로 더 그리는 높이(판 높이에 대한 비율). 높이 던진 주사위가 이 빈 곳까지 솟습니다.
 * 판은 창의 가운데에 있고 그 위로 상대 말풍선의 줄이 있어서, 창 높이가 어떻든 판 위에는 판 높이의 절반쯤이 비어 있습니다.
 */
export const FULL_HEADROOM = 0.45;
/** 위아래 검은 필름 띠의 높이(창 높이에 대한 비율) */
export const FULL_BAR = 0.09;
/** 인물 패널의 높이(창 높이에 대한 비율)와 그 범위, 너비(높이에 대한 비율), 비스듬히 잘린 정도(너비에 대한 비율) */
const PANEL_H = 0.36;
const PANEL_MIN = 200;
const PANEL_MAX = 400;
const PANEL_RATIO = 0.66;
const PANEL_SLANT = 0.16;
/** 상대 패널은 위 띠 안에서, 내 패널은 아래 띠 안에서 시작합니다(띠 높이에 대한 비율). 띠를 뚫고 나오는 것처럼 보입니다. */
const PANEL_INTO_BAR = 0.3;
/** 띠와 말풍선 사이, 말풍선과 판의 틀 사이의 틈 */
export const SAY_GAP = 14;
/** 위 필름 띠 안에 놓는 조연 줄 하나의 높이와 줄 사이(stage-styles.ts의 .cue와 같은 값) */
export const CUE_ROW = 22;
export const CUE_GAP = 4;

/** 위 필름 띠 안에 조연의 줄을 몇 개까지 놓을지. 둘까지이고, 띠의 위아래에 4px씩은 남깁니다. 창이 낮아 띠가 얇으면 하나만 놓습니다. */
export function cueRoom(bar: number): number {
  return Math.max(0, Math.min(2, Math.floor((bar - 8 + CUE_GAP) / (CUE_ROW + CUE_GAP))));
}
const SAY_CLEAR = 8;
/** 말풍선은 세 줄까지 보이고, 한 줄은 글자 크기의 1.5배, 위아래 여백이 22px입니다(stage-styles.ts의 .say와 같은 값). */
const SAY_LINES = 3;
const SAY_PAD = 22;

/** 말풍선의 글자 크기. CSS의 clamp(15px, 1.05vw, 18px)와 같은 셈입니다. */
export function sayFont(width: number): number {
  return Math.min(18, Math.max(15, width * 0.0105));
}

/** 결과 낱말의 글자 크기. 판 틀의 위 가장자리에 걸치는 명판의 크기를 정합니다. */
export function wordFont(height: number): number {
  return Math.round(Math.min(84, Math.max(40, height * 0.072)));
}

/** 결과 낱말 명판의 높이(글자 크기에 대한 비율)와, 그 가운데 틀 위로 솟는 몫. 명판이 판 안으로 덜 내려와야 먼 벽 쪽 주사위를 가리지 않습니다. */
export const WORD_PLATE = 1.24;
export const WORD_ABOVE = 0.65;
/**
 * 3D 판의 그림(나무 쟁반)이 판 자리(table) 안에서 차지하는 곳. 낮은 시점이라 쟁반은 판 자리의 좌우 11.5%를 비우고,
 * 위쪽 23.5%를 비운 채 아래 97.5%까지 옵니다(2026-12-09에 1440x900에서 잰 값, 판의 비율이 같으면 창 크기와 상관없음).
 * 틀과 결과 명판은 판 자리가 아니라 이 쟁반에 맞춥니다.
 */
export const TRAY_SIDE = 0.115;
export const TRAY_TOP = 0.235;
export const TRAY_BOTTOM = 0.975;
/** 높이 던진 주사위의 꼭대기가 판 자리의 위 끝에서 판 높이의 이만큼 위까지 갑니다(같은 날 잰 0.25에 여유를 더함). 창 밖으로 나가지 않게 씁니다. */
export const THROW_APEX = 0.28;
const APEX_ROOM = 12;

export interface FullLayout {
  width: number;
  height: number;
  /** 위아래 필름 띠의 높이 */
  bar: number;
  /** 인물 패널: 크기, 비스듬히 잘린 정도, 창의 옆 가장자리와 위(상대) 또는 아래(나) 가장자리에서 떨어진 거리 */
  panel: { width: number; height: number; slant: number; edge: number; inset: number };
  /** 판 둘레 장식 틀이 판에서 떨어진 거리 */
  frame: number;
  /** 결과 낱말의 글자 크기 */
  word: number;
  /** 가운데 판의 자리와 크기 */
  table: { left: number; top: number; width: number; height: number };
  /** 판 자리 안에서 3D 쟁반이 보이는 곳. 틀은 이 둘레에 두릅니다. */
  tray: { left: number; top: number; width: number; height: number };
}

/**
 * 전체 화면의 배치. 위아래 필름 띠, 왼쪽 위에 상대 패널, 오른쪽 아래에 내 패널, 가운데에 장식 틀을 두른 판을 둡니다.
 * 판의 크기는 보이는 쟁반으로 정하고, 쟁반은 세 가지에 걸립니다.
 *   가로: 쟁반의 틀이 두 패널 사이에 들어가고(패널은 판의 높이에 걸쳐 내려오므로 가로로 비켜야 합니다), 창 폭의 60%를 넘지 않습니다.
 *   세로: 위 띠 아래에 상대의 말풍선(세 줄)과 틀 위로 솟는 결과 명판이, 아래 띠 위에 내 말풍선이 들어갈 자리를 남깁니다.
 *   던짐: 높이 던진 주사위의 꼭대기가 창 위 끝 안에 남습니다.
 * 쟁반은 창의 가운데에 두되, 던질 자리가 모자라면 아래로 내립니다.
 */
export function fullLayoutFor(viewport: { width: number; height: number }): FullLayout {
  const { width, height } = viewport;
  const bar = Math.round(height * FULL_BAR);
  const panelHeight = Math.round(Math.min(PANEL_MAX, Math.max(PANEL_MIN, height * PANEL_H)));
  const panelWidth = Math.round(panelHeight * PANEL_RATIO);
  const panel = {
    width: panelWidth,
    height: panelHeight,
    slant: Math.round(panelWidth * PANEL_SLANT),
    edge: Math.round(Math.max(20, width * 0.035)),
    inset: Math.round(bar * PANEL_INTO_BAR),
  };
  const frame = Math.round(Math.min(18, Math.max(10, width * 0.009)));
  const word = wordFont(height);
  const say = sayFont(width) * 1.5 * SAY_LINES + SAY_PAD;
  // 쟁반이 놓일 수 있는 위 끝과 아래 끝
  const top = bar + SAY_GAP + say + SAY_CLEAR + word * WORD_PLATE * WORD_ABOVE + frame;
  const bottom = height - (bar + SAY_GAP + say + SAY_CLEAR + frame);
  const trayShare = 1 - 2 * TRAY_SIDE;
  const trayDepth = TRAY_BOTTOM - TRAY_TOP;
  const lift = TRAY_TOP + THROW_APEX;
  const tableHeight = Math.round(
    Math.max(
      200 / FULL_ASPECT,
      Math.min(
        (width * 0.6) / trayShare / FULL_ASPECT,
        (width - 2 * (panel.edge + panel.width + frame + 10)) / trayShare / FULL_ASPECT,
        (bottom - top) / trayDepth,
        (bottom - APEX_ROOM) / (trayDepth + lift),
      ),
    ),
  );
  const tableWidth = Math.round(tableHeight * FULL_ASPECT);
  const trayHeight = Math.round(tableHeight * trayDepth);
  const centered = (height - trayHeight) / 2;
  const trayTop = Math.round(Math.min(bottom - trayHeight, Math.max(centered, top, APEX_ROOM + lift * tableHeight)));
  const tableLeft = Math.round((width - tableWidth) / 2);
  const tableTop = trayTop - Math.round(tableHeight * TRAY_TOP);
  const trayWidth = Math.round(tableWidth * trayShare);
  return {
    width,
    height,
    bar,
    panel,
    frame,
    word,
    table: { left: tableLeft, top: tableTop, width: tableWidth, height: tableHeight },
    tray: { left: Math.round((width - trayWidth) / 2), top: trayTop, width: trayWidth, height: trayHeight },
  };
}
