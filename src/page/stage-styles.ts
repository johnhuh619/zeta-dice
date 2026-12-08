import { CAPTION_ROOM, HUD_HEIGHT, PAD, TABLE_ASPECT } from './stage-layout';

/**
 * 오른쪽 여백에 놓이는 주사위 판의 스타일입니다. 제타의 어두운 화면에 맞춥니다.
 * 판 자체(천, 벽, 주사위)는 3D로 그리고, 여기서는 자리와 크기, 운과 여정 줄, 결과 글자를 맡습니다.
 * 여백에는 글자를 거의 두지 않습니다. 결과가 나왔을 때만 눈과 등급 이름이 판 위에 보입니다.
 * 크기는 stage-view.ts가 --w(지금 판의 너비), --k(3D 그림의 축소 비율) 같은 변수로 넘깁니다.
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

.root { position: absolute; inset: 0; overflow: hidden; color: #fff; --h: calc(var(--w) / ${TABLE_ASPECT}); }

/* 12와 1이 나왔을 때 판 둘레에 한 번 번지는 빛 */
.flash { position: absolute; inset: 0; opacity: 0; --fx: calc(${PAD}px + var(--w) / 2); --fy: calc(100% - ${HUD_HEIGHT}px - var(--h) / 2); }
.flash[data-kind="crit"] {
  background: radial-gradient(circle at var(--fx) var(--fy), rgba(244, 210, 122, 0.36), rgba(244, 210, 122, 0) 52%);
  animation: flash 800ms ease-out;
}
.flash[data-kind="fumble"] {
  background: radial-gradient(circle at var(--fx) var(--fy), rgba(217, 43, 72, 0.34), rgba(217, 43, 72, 0) 42%);
  animation: flash 520ms ease-out;
}
@keyframes flash { 0% { opacity: 0; } 18% { opacity: 1; } 100% { opacity: 0; } }

/* 판: 왼쪽 아래(채팅 칸 옆)에 놓이고, 굴리는 동안 오른쪽 위로 커집니다. */
.board {
  position: absolute; left: ${PAD}px; bottom: ${HUD_HEIGHT}px; width: var(--w); height: var(--h);
  transition: width 260ms var(--ease), height 260ms var(--ease), opacity 200ms ease-out;
}
.root[data-can="blank"] .board, .root[data-can="blocked"] .board { opacity: 0.6; }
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

/*
 * 결과: 판 아래, 평소 판의 오른쪽 끝에 맞춰 둡니다. 눈을 크게, 등급 이름을 그 아래에 적습니다.
 * 판이 커지거나 줄어도 이 자리는 움직이지 않고, 주사위가 어디에 멈추든 가리지 않습니다.
 */
.caption {
  position: absolute; right: calc(100% - ${PAD - 4}px - var(--pad-w)); bottom: 18px; margin: 0;
  height: ${HUD_HEIGHT - 30}px; display: flex; flex-direction: column; align-items: flex-end; justify-content: center; gap: 4px;
  white-space: nowrap; line-height: 1; font-size: 12.5px; font-weight: 650; letter-spacing: -0.01em;
}
.caption[hidden] { display: none; }
.caption[data-fresh="true"] { animation: caption-in 180ms var(--ease); }
@keyframes caption-in { from { opacity: 0; transform: translateY(4px); } }
.caption b { font-size: 36px; font-weight: 750; font-variant-numeric: tabular-nums; letter-spacing: -0.03em; }
/* 금빛은 12와 운에만 씁니다. */
.caption[data-tier="yes-and"] { color: var(--gold); }
.caption[data-tier="yes"] b { color: #c8b8ff; }
.caption[data-tier="no-but"], .caption[data-tier="no"] { color: rgba(255, 255, 255, 0.78); }
.caption[data-tier="no-and"] { color: #ff8295; }

/* 굴릴 수 없을 때 판을 누르면 판 바로 위에 잠깐 보이는 안내. 누른 자리에서 이유를 알려 줍니다. */
.hint, .coach {
  position: absolute; left: ${PAD + 6}px; bottom: calc(${HUD_HEIGHT}px + var(--h) + 6px); margin: 0;
  height: ${CAPTION_ROOM - 10}px; display: flex; align-items: center; white-space: nowrap;
  font-size: 13px; font-weight: 600; letter-spacing: -0.01em; color: rgba(255, 255, 255, 0.88);
}
.hint[hidden], .coach[hidden] { display: none; }
.hint[data-fresh="true"] { animation: caption-in 180ms var(--ease); }
/* 이 브라우저에서 처음 굴리기 전까지만 보이는 한 줄. 판을 누를 수 있다는 것을 알려 줍니다. */
.coach { font-size: 12.5px; font-weight: 500; color: rgba(255, 255, 255, 0.6); }

/*
 * 인카운터: 캐릭터의 답변이 승부처일 때 판 둘레에 그 종류의 색이 은은하게 남습니다.
 * 테두리 선의 색(운의 금빛, 액운의 붉은빛)과 섞이지 않게 판 바깥의 빛으로만 알립니다.
 */
.root[data-enc="crisis"] { --enc: 224, 82, 104; }
.root[data-enc="clash"] { --enc: 226, 164, 69; }
.root[data-enc="chance"] { --enc: 152, 125, 255; }
.aura {
  position: absolute; left: 0; bottom: ${HUD_HEIGHT - 22}px; width: calc(var(--w) + ${PAD * 2}px); height: calc(var(--h) + 44px);
  opacity: 0; background: radial-gradient(ellipse at 50% 52%, rgba(var(--enc, 152, 125, 255), 0.3), rgba(var(--enc, 152, 125, 255), 0) 70%);
  transition: opacity 320ms ease-out, width 260ms var(--ease), height 260ms var(--ease);
}
.root[data-enc-level="strong"] .aura { opacity: 1; animation: aura 3600ms ease-in-out infinite; }
@keyframes aura { 0%, 100% { opacity: 0.55; } 50% { opacity: 1; } }

/* 판 위의 낱말 하나(위기, 대립, 기회). 누른 자리의 안내가 뜨는 동안에는 자리를 내줍니다. */
.enc {
  position: absolute; left: ${PAD + 4}px; bottom: calc(${HUD_HEIGHT}px + var(--h) + 6px); margin: 0;
  height: ${CAPTION_ROOM - 10}px; display: inline-flex; align-items: center; gap: 7px; padding: 0 2px 0 10px;
  border-radius: 999px; white-space: nowrap; pointer-events: auto;
  font-size: 12.5px; font-weight: 650; letter-spacing: 0.04em; color: rgb(var(--enc));
  background: rgba(var(--enc), 0.12); box-shadow: inset 0 0 0 1px rgba(var(--enc), 0.4);
  transition: bottom 260ms var(--ease);
}
.enc[hidden] { display: none; }
/* 약한 인카운터: 채우지 않은 테두리와 옅은 글자. 판 둘레의 빛은 켜지 않습니다. */
.root[data-enc-level="weak"] .enc { background: transparent; color: rgba(var(--enc), 0.82); box-shadow: inset 0 0 0 1px rgba(var(--enc), 0.32); }
.root[data-enc-level="weak"] .enc i { opacity: 0.6; }
.enc[data-fresh="true"] { animation: caption-in 220ms var(--ease) 620ms backwards; }
.enc i { width: 6px; height: 6px; transform: rotate(45deg); background: rgb(var(--enc)); }
.enc-skip {
  width: 20px; height: 20px; display: grid; place-items: center; border-radius: 999px; color: rgba(255, 255, 255, 0.6);
  transition: color 140ms ease-out, background-color 140ms ease-out;
}
.enc-skip:hover { color: #fff; background: rgba(255, 255, 255, 0.12); }
.enc-skip svg { width: 10px; height: 10px; display: block; }

/* 누르는 자리. 평소에는 판의 크기만큼이고, 판이 커져 있는 동안에는 커진 판 전체입니다. 떠 있는 주사위를 바로 눌러도 눌립니다. */
.pad {
  position: absolute; left: ${PAD}px; bottom: ${HUD_HEIGHT}px;
  width: var(--pad-w); height: calc(var(--pad-w) / ${TABLE_ASPECT});
  pointer-events: auto; border-radius: 18px; -webkit-tap-highlight-color: transparent;
  user-select: none; -webkit-user-select: none;
}
.root[data-grown="true"] .pad { width: var(--w); height: var(--h); }

.hud {
  position: absolute; left: ${PAD + 4}px; bottom: 18px; height: ${HUD_HEIGHT - 30}px;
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
  border-radius: 999px; color: rgba(255, 255, 255, 0.72); transition: color 140ms ease-out, background-color 140ms ease-out;
}
.sound:hover { color: #fff; background: rgba(255, 255, 255, 0.07); }
.sound[aria-pressed="false"] { color: rgba(255, 255, 255, 0.42); }
.journey { display: flex; align-items: center; gap: 6px; height: 16px; padding-left: 2px; }
/* 점마다 마우스를 올리면 그 판정의 눈과 등급이 보입니다. */
.journey span { pointer-events: auto; display: block; width: 14px; height: 14px; }
.journey svg { width: 14px; height: 14px; display: block; }

.sr { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); }

@media (prefers-reduced-motion: reduce) {
  .board, .stage, .caption { transition: none; }
  .flash[data-kind], .board[data-nudge], .caption[data-fresh], .hint[data-fresh] { animation: none; }
  .aura, .enc { transition: none; }
  .root[data-enc-level="strong"] .aura { animation: none; opacity: 0.8; }
  .enc[data-fresh] { animation: none; }
}
`;
