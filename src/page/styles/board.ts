import { FULL_HEADROOM, HUD_HEIGHT, TABLE_ASPECT } from '../stage-layout';
import { WIPE_COVER_MS } from '../stage-timing';

/*
 * 판 자리의 스타일입니다.
 * 조각은 stage-styles.ts가 정한 차례대로 이어 붙여 STAGE_CSS 하나가 됩니다. 차례를 바꾸면 같은 우선순위의 규칙끼리 이기는 쪽이 달라질 수 있습니다.
 */

/** 여백의 판과 3D 그림 자리입니다. */
export const BOARD_CSS = `/* 판: 왼쪽 아래(채팅 칸 옆)에 놓이고, 굴리는 동안 여백의 폭만큼 커집니다. 여백이 아주 넓으면 가운데로 옮겨 갑니다. */
.board {
  position: absolute; left: var(--bx); bottom: ${HUD_HEIGHT}px; width: var(--w); height: var(--h);
  transition: left 260ms var(--ease), width 260ms var(--ease), height 260ms var(--ease), opacity 200ms ease-out;
}
.root[data-can="blank"] .board, .root[data-can="blocked"] .board { opacity: 0.6; }
.root[data-grown="true"] .board, .root[data-full="true"] .board { opacity: 1; }
.board[data-nudge="true"] { animation: nudge 260ms cubic-bezier(0.3, 0.1, 0.3, 1); }
@keyframes nudge {
  0%, 100% { transform: translateX(0); }
  20% { transform: translateX(-6px); }
  45% { transform: translateX(5px); }
  70% { transform: translateX(-3px); }
}

/* 3D 그림은 늘 가장 큰 크기(--full)로 그려 두고, 판의 크기에 맞춰 줄여 보여 줍니다. 판이 커질 때 다시 그리지 않아도 됩니다. */
.stage {
  position: absolute; left: 0; top: 0; width: var(--full); height: calc(var(--full) / ${TABLE_ASPECT});
  transform-origin: 0 0; transform: scale(var(--k)); transition: transform 260ms var(--ease);
}

`;

/** 전체 화면의 넓은 판과, 전체 화면에서 감추는 여백 요소입니다. */
export const WIDE_BOARD_CSS = `/* 판: 창 가운데의 넓은 판. 3D 그림을 이 크기로 다시 그립니다. 누르는 자리는 창 전체입니다. */
.root[data-full="true"] .board {
  left: var(--fx0); top: var(--fy0); bottom: auto; width: var(--fw); height: var(--fh); transition: none;
  filter: drop-shadow(0 22px 26px rgba(0, 0, 0, 0.6)); animation: tray-in 320ms var(--ease) ${WIPE_COVER_MS}ms both;
}
.root[data-full="true"] .board[data-nudge="true"] { animation: nudge 260ms cubic-bezier(0.3, 0.1, 0.3, 1); }
/* 3D 그림은 판 위로 판 높이의 FULL_HEADROOM만큼 더 그립니다. 판은 아래쪽에 그대로 있고, 높이 던진 주사위가 그 빈 곳까지 솟습니다. */
.root[data-full="true"] .stage {
  top: calc(var(--fh) * -${FULL_HEADROOM}); width: var(--fw); height: calc(var(--fh) * ${1 + FULL_HEADROOM}); transform: none; transition: none;
}
.root[data-full="true"] .pad { left: 0; top: 0; bottom: auto; width: 100%; height: 100%; border-radius: 0; cursor: default; }
.root[data-full="true"] .hud, .root[data-full="true"] .aura, .root[data-full="true"] .enc,
.root[data-full="true"] .hint, .root[data-full="true"] .coach { display: none; }
@keyframes tray-in { from { opacity: 0; transform: translateY(10px) scale(0.97); } }

`;
