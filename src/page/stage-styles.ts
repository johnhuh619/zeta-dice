import { GAP, HUD_HEIGHT, PAD } from './stage-layout';

/**
 * 오른쪽 여백에 놓이는 주사위 판의 스타일입니다. 제타의 어두운 화면에 맞춥니다.
 * 여백에는 글자를 거의 두지 않습니다. 평소에는 주사위와 점들만 있고, 결과가 나왔을 때만 눈과 등급 이름이 보입니다.
 * 크기는 stage-view.ts가 --s(지금 판의 한 변), --k(판 안 3D 그림의 축소 비율) 같은 변수로 넘깁니다.
 */
export const STAGE_CSS = `
:host {
  all: initial;
  position: fixed; top: 0; bottom: 0; right: 0; left: var(--left, 100vw);
  z-index: 5; pointer-events: none; color-scheme: dark;
  font-family: -apple-system, BlinkMacSystemFont, "Apple SD Gothic Neo", "Pretendard", sans-serif;
  --ease: cubic-bezier(0.2, 0.8, 0.2, 1);
  --gold: #f0c975; --violet: #987dff; --amber: #e2a445; --red: #e05268;
}
:host([data-on="false"]) { visibility: hidden; }
* { box-sizing: border-box; }
button { font: inherit; color: inherit; cursor: pointer; border: 0; background: transparent; padding: 0; }
button:focus-visible { outline: 2px solid var(--violet); outline-offset: 2px; }

.root { position: absolute; inset: 0; overflow: hidden; color: #fff; }

/* 12와 1이 나왔을 때 판 둘레에 한 번 번지는 빛 */
.flash { position: absolute; inset: 0; opacity: 0; }
.flash[data-kind="crit"] {
  background: radial-gradient(circle at var(--fx) var(--fy), rgba(244, 210, 122, 0.4), rgba(244, 210, 122, 0) 46%);
  animation: flash 800ms ease-out;
}
.flash[data-kind="fumble"] {
  background: radial-gradient(circle at var(--fx) var(--fy), rgba(217, 43, 72, 0.36), rgba(217, 43, 72, 0) 36%);
  animation: flash 520ms ease-out;
}
@keyframes flash { 0% { opacity: 0; } 18% { opacity: 1; } 100% { opacity: 0; } }

/* 판: 왼쪽 아래(채팅 칸 옆)에 놓이고, 굴리는 동안 오른쪽 위로 커집니다. */
.board {
  position: absolute; left: ${PAD}px; bottom: ${HUD_HEIGHT}px;
  width: calc(var(--s) * var(--n) + ${GAP}px * (var(--n) - 1)); height: var(--s);
  transition: width 260ms var(--ease), height 260ms var(--ease);
}
.board[data-nudge="true"] { animation: nudge 260ms cubic-bezier(0.3, 0.1, 0.3, 1); }
@keyframes nudge {
  0%, 100% { transform: translateX(0); }
  20% { transform: translateX(-6px); }
  45% { transform: translateX(5px); }
  70% { transform: translateX(-3px); }
}
.slot {
  position: absolute; left: 0; bottom: 0; width: var(--s); height: var(--s);
  border-radius: 22px; overflow: hidden; background: #131316;
  box-shadow: 0 0 0 1px rgba(255, 255, 255, 0.07), 0 12px 32px rgba(0, 0, 0, 0.5);
  transition: width 260ms var(--ease), height 260ms var(--ease), left 260ms var(--ease),
    opacity 200ms ease-out, box-shadow 200ms ease-out;
}
.slot[data-i="1"] { left: calc(var(--s) + ${GAP}px); }
.slot[data-dropped="true"] { opacity: 0.38; }
.root[data-can="blank"] .slot, .root[data-can="blocked"] .slot { opacity: 0.62; }
.root[data-dice="1"] .slot[data-i="1"] { left: 0; opacity: 0; }
/* 운을 걸면 금빛, 액운이 붙으면 붉은 테두리. 둘이 겹치면 서로 지워져 평소 모습입니다. */
.root[data-mark="bet"] .slot { box-shadow: 0 0 0 1px rgba(240, 201, 117, 0.7), 0 0 24px rgba(240, 201, 117, 0.22), 0 12px 32px rgba(0, 0, 0, 0.5); }
.root[data-mark="curse"] .slot { box-shadow: 0 0 0 1px rgba(224, 82, 104, 0.75), 0 0 24px rgba(224, 82, 104, 0.25), 0 12px 32px rgba(0, 0, 0, 0.5); }

/* 3D 그림은 늘 같은 크기(--side)로 그리고, 판의 크기에 맞춰 줄여 보여 줍니다. 판이 커질 때 다시 그리지 않아도 됩니다. */
.stage {
  position: absolute; left: 0; top: 0; width: var(--side); height: var(--side);
  transform-origin: 0 0; transform: scale(var(--k)); transition: transform 260ms var(--ease);
}

.caption {
  position: absolute; left: var(--cx); bottom: 7%; margin: 0; transform: translateX(-50%);
  display: flex; align-items: baseline; gap: 0.4em; white-space: nowrap;
  font-size: clamp(12px, calc(var(--s) * 0.062), 19px); font-weight: 650; letter-spacing: -0.01em;
  text-shadow: 0 1px 6px rgba(0, 0, 0, 0.9);
  transition: left 260ms var(--ease), font-size 260ms var(--ease);
}
.caption[hidden] { display: none; }
.caption[data-fresh="true"] { animation: caption-in 180ms var(--ease); }
@keyframes caption-in { from { opacity: 0; transform: translateX(-50%) translateY(4px); } }
.caption b { font-variant-numeric: tabular-nums; font-weight: 750; }
.caption[data-tier="yes-and"] { color: var(--gold); }
.caption[data-tier="yes"] b { color: #c8b8ff; }
.caption[data-tier="yes-but"] b { color: var(--amber); }
.caption[data-tier="no-but"], .caption[data-tier="no"] { color: rgba(255, 255, 255, 0.78); }
.caption[data-tier="no-and"] { color: #ff8295; }

/* 누르는 자리. 평소 판의 크기만큼이고, 판이 커져도 그 자리에 있어 손을 옮기지 않고 계속 누를 수 있습니다. */
.pad {
  position: absolute; left: ${PAD}px; bottom: ${HUD_HEIGHT}px; width: var(--pad-w); height: var(--pad-h);
  pointer-events: auto; border-radius: 22px; -webkit-tap-highlight-color: transparent;
  user-select: none; -webkit-user-select: none;
}

.hud {
  position: absolute; left: ${PAD}px; bottom: 18px; height: ${HUD_HEIGHT - 30}px; width: var(--pad-w); min-width: 150px;
  display: flex; flex-direction: column; justify-content: space-between;
}
.row { display: flex; align-items: center; gap: 8px; }
.luck {
  pointer-events: auto; display: inline-flex; align-items: center; gap: 4px; height: 26px; padding: 0 9px;
  border-radius: 999px; background: rgba(255, 255, 255, 0.05); color: rgba(255, 255, 255, 0.82);
  box-shadow: inset 0 0 0 1px rgba(255, 255, 255, 0.08);
  transition: background-color 140ms ease-out, box-shadow 140ms ease-out, color 140ms ease-out;
}
.luck:hover:not(:disabled) { background: rgba(255, 255, 255, 0.09); }
.luck:disabled { cursor: default; color: rgba(255, 255, 255, 0.45); }
.luck[aria-pressed="true"] { color: var(--gold); background: rgba(240, 201, 117, 0.12); box-shadow: inset 0 0 0 1px rgba(240, 201, 117, 0.55); }
.pip { width: 13px; height: 13px; display: block; }
.curse { display: inline-grid; place-items: center; width: 26px; height: 26px; color: var(--red); pointer-events: auto; }
.curse[hidden] { display: none; }
.curse svg, .sound svg { width: 16px; height: 16px; display: block; }
.sound {
  pointer-events: auto; width: 26px; height: 26px; display: inline-grid; place-items: center;
  border-radius: 999px; color: rgba(255, 255, 255, 0.5); transition: color 140ms ease-out, background-color 140ms ease-out;
}
.sound:hover { color: #fff; background: rgba(255, 255, 255, 0.07); }
.sound[aria-pressed="false"] { color: rgba(255, 255, 255, 0.28); }
.journey { display: flex; align-items: center; gap: 6px; height: 16px; padding-left: 2px; }
.journey svg { width: 14px; height: 14px; display: block; }

.sr { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); }

@media (prefers-reduced-motion: reduce) {
  .board, .slot, .stage, .caption { transition: none; }
  .flash[data-kind], .board[data-nudge], .caption[data-fresh] { animation: none; }
}
`;
