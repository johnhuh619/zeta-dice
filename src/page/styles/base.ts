import { TABLE_ASPECT } from '../stage-layout';

/*
 * 판의 바탕 스타일입니다.
 * 조각은 stage-styles.ts가 정한 차례대로 이어 붙여 STAGE_CSS 하나가 됩니다. 차례를 바꾸면 같은 우선순위의 규칙끼리 이기는 쪽이 달라질 수 있습니다.
 */

/** 판을 담는 바깥 요소와 .root의 바탕 규칙, 전체 화면을 닫을 때의 snap입니다. */
export const BASE_CSS = `
:host {
  all: initial;
  position: fixed; top: 0; bottom: 0; right: 0; left: var(--left, 100vw);
  z-index: 5; pointer-events: none; color-scheme: dark;
  font-family: -apple-system, BlinkMacSystemFont, "Apple SD Gothic Neo", "Pretendard", sans-serif;
  --ease: cubic-bezier(0.2, 0.8, 0.2, 1);
  --gold: #f0c975; --violet: #987dff; --amber: #e2a445; --red: #e05268;
  /*
   * 편의 색. 판 위 주사위 밑의 빛 고리와 같은 색입니다(src/stage3d/emphasis.ts의 SIDE_TINT).
   * 인물 그림의 테두리와 큰 숫자의 빛에도 입혀, 어느 주사위와 어느 숫자가 누구의 것인지 색으로 이어 줍니다.
   */
  --me-tint: 154, 128, 255; --foe-tint: 223, 227, 238;
}
/* 전체 화면은 창 전체를 덮습니다. z-index는 그대로여서 제타의 광고나 안내 창보다 위로 올라가지 않습니다. */
:host([data-full="true"]) { left: 0; }
:host([data-on="false"]) { visibility: hidden; }
* { box-sizing: border-box; }
button { font: inherit; color: inherit; cursor: pointer; border: 0; background: transparent; padding: 0; }
button:focus-visible { outline: 2px solid var(--violet); outline-offset: 2px; }

.root {
  position: absolute; inset: 0; overflow: hidden; color: #fff; --h: calc(var(--w) / ${TABLE_ASPECT});
  --accent: #b9a8ff; --frame: #a796f0; --fail: #4b3047;
}
/* 전체 화면을 닫는 순간에는 움직임 없이 바로 제자리로 돌아갑니다. 걷히는 전환 띠만 움직입니다. */
.root[data-snap="true"], .root[data-snap="true"] *:not(.wipe, .wipe i) { transition: none !important; animation: none !important; }

`;
