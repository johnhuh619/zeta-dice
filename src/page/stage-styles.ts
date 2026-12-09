import { CAPTION_ROOM, CARD_TOP, FULL_HEADROOM, HUD_HEIGHT, PAD, TABLE_ASPECT } from './stage-layout';

/**
 * 오른쪽 여백에 놓이는 주사위 판의 스타일입니다. 제타의 어두운 화면에 맞춥니다.
 * 판 자체(천, 벽, 주사위)는 3D로 그리고, 여기서는 자리와 크기, 운과 여정 줄, 결과 글자, 장면(배경과 인물 그림, 말풍선)을 맡습니다.
 * 여백에는 글자를 거의 두지 않습니다. 결과가 나왔을 때만 눈과 등급 이름이 보입니다.
 * 크기는 stage-view.ts가 --w(지금 판의 너비), --k(3D 그림의 축소 비율) 같은 변수로 넘깁니다.
 *
 * 상태는 .root의 속성으로 나눕니다.
 *   data-grown="true": 굴리는 동안과 결과. 여백에 배경이 떠오르고 판이 커지며 상대 그림이 나옵니다.
 *   data-full="true": 전체 화면. 창 전체에 가로 배경, 상대와 내 그림, 말풍선, 가운데의 넓은 판을 둡니다.
 *   data-vfx: 전체 화면에서 결과가 나온 순간의 반응(good 성공 쪽, bad 실패 쪽, crit 대성공, fumble 대실패).
 * 나타날 때는 부드럽게 떠오르고, 전체 화면이 닫힐 때는 기다리지 않고 바로 걷힙니다(data-snap).
 */
export const STAGE_CSS = `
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

.root { position: absolute; inset: 0; overflow: hidden; color: #fff; --h: calc(var(--w) / ${TABLE_ASPECT}); --accent: #b9a8ff; }
/* 전체 화면을 닫는 순간에는 움직임 없이 바로 제자리로 돌아갑니다. */
.root[data-snap="true"], .root[data-snap="true"] * { transition: none !important; animation: none !important; }

/* ---------- 여백의 장면: 세로 배경과 상대 그림 ---------- */

/* 배경: 여백 전체를 채우는 세로 그림. 왼쪽 72px은 투명에서 불투명으로 이어져 채팅 칸과 경계선 없이 붙고, 아래쪽은 어둡게 눌러 숫자가 읽힙니다. */
.backdrop { position: absolute; inset: 0; background: #0e0e10 center bottom / cover no-repeat; }
.backdrop::after { content: ""; position: absolute; inset: 0; }
.backdrop.tall {
  opacity: 0; transition: opacity 360ms var(--ease);
  -webkit-mask-image: linear-gradient(to right, transparent 0, #000 72px); mask-image: linear-gradient(to right, transparent 0, #000 72px);
}
.backdrop.tall::after { background: linear-gradient(to bottom, rgba(14, 14, 16, 0.28) 0, rgba(14, 14, 16, 0.08) 34%, rgba(14, 14, 16, 0.3) 62%, rgba(14, 14, 16, 0.86) 100%); }
.root[data-grown="true"] .backdrop.tall { opacity: 1; }
.root[data-full="true"] .backdrop.tall { display: none; }
/* 기본 테마는 그림 없이 옅은 보랏빛입니다. */
.root[data-theme="default"] .backdrop.tall { background: radial-gradient(120% 70% at 60% 78%, rgba(91, 51, 240, 0.22), transparent 70%); }
.root[data-bright="true"] .backdrop.tall::after { background: linear-gradient(to bottom, rgba(14, 14, 16, 0.42) 0, rgba(14, 14, 16, 0.12) 36%, rgba(14, 14, 16, 0.3) 62%, rgba(14, 14, 16, 0.78) 100%); }

/* 인물 그림. 그림이 없거나 읽지 못하면 사람 윤곽 하나가 놓인 빈 자리입니다. */
.card {
  position: absolute; margin: 0; aspect-ratio: 1; border-radius: 14px; overflow: hidden; background: #1f1f23;
  box-shadow: 0 0 0 1px rgba(255, 255, 255, 0.16), 0 24px 48px -20px rgba(0, 0, 0, 0.9);
}
.card img { display: block; width: 100%; height: 100%; object-fit: cover; }
.card svg { display: none; position: absolute; left: 27%; top: 27%; width: 46%; height: 46%; color: #85858f; }
.card[data-empty="true"] img { display: none; }
.card[data-empty="true"] svg { display: block; }

.scene-m { position: absolute; inset: 0; opacity: 0; transition: opacity 300ms ease-out; }
.root[data-grown="true"] .scene-m { opacity: 1; }
.root[data-full="true"] .scene-m { display: none; }
.foe-m { left: var(--gx); top: ${CARD_TOP}px; width: var(--card); transform: translateY(-8px); transition: transform 360ms var(--ease); }
/* 상대 그림은 은빛, 내 그림은 보랏빛 테를 두릅니다. 판 위 주사위 밑의 빛 고리와 같은 색입니다. */
.foe-m, .foe-f { box-shadow: 0 0 0 2px rgba(var(--foe-tint), 0.62), 0 0 20px rgba(var(--foe-tint), 0.16), 0 24px 48px -20px rgba(0, 0, 0, 0.9); }
.me-f { box-shadow: 0 0 0 2px rgba(var(--me-tint), 0.95), 0 0 24px rgba(var(--me-tint), 0.4), 0 24px 48px -20px rgba(0, 0, 0, 0.9); }
.root[data-grown="true"] .foe-m { transform: none; }

/* 눈: 상대의 눈은 상대 그림 가까이, 내 눈은 판 아래 오른쪽(결과 글자)에 둡니다. 숫자는 주사위가 멈춘 뒤에 나옵니다. */
.foe-num {
  position: absolute; margin: 0; line-height: 1; font-weight: 750; font-variant-numeric: tabular-nums; letter-spacing: -0.03em;
  color: rgb(var(--foe-tint)); text-shadow: 0 0 16px rgba(var(--foe-tint), 0.45), 0 1px 14px rgba(0, 0, 0, 0.75);
}
.foe-num[hidden] { display: none; }
.foe-num.m { left: calc(var(--gx) + var(--card) + 16px); top: calc(${CARD_TOP}px + var(--card) / 2); transform: translateY(-50%); font-size: 40px; }
.root[data-bright="true"] .foe-num { text-shadow: 0 0 16px rgba(var(--foe-tint), 0.4), 0 1px 3px rgba(0, 0, 0, 0.7), 0 2px 18px rgba(0, 0, 0, 0.8); }

/* 12와 1이 나왔을 때 판 둘레에 한 번 번지는 빛 */
.flash { position: absolute; inset: 0; opacity: 0; --fx: calc(var(--bx) + var(--w) / 2); --fy: calc(100% - ${HUD_HEIGHT}px - var(--h) / 2); }
.root[data-full="true"] .flash { --fx: calc(var(--fx0) + var(--fw) / 2); --fy: calc(var(--fy0) + var(--fh) / 2); }
.flash[data-kind="crit"] {
  background: radial-gradient(circle at var(--fx) var(--fy), rgba(244, 210, 122, 0.36), rgba(244, 210, 122, 0) 52%);
  animation: flash 800ms ease-out;
}
.flash[data-kind="fumble"] {
  background: radial-gradient(circle at var(--fx) var(--fy), rgba(217, 43, 72, 0.34), rgba(217, 43, 72, 0) 42%);
  animation: flash 520ms ease-out;
}
@keyframes flash { 0% { opacity: 0; } 18% { opacity: 1; } 100% { opacity: 0; } }

/* 판: 왼쪽 아래(채팅 칸 옆)에 놓이고, 굴리는 동안 여백의 폭만큼 커집니다. 여백이 아주 넓으면 가운데로 옮겨 갑니다. */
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

/*
 * 결과: 판 아래, 판의 오른쪽 끝에 맞춰 둡니다. 내 눈을 크게, 등급 이름을 그 아래에 적습니다.
 * 판이 쉬고 있을 때는 상대의 눈도 등급 앞에 작게 적습니다(커진 판에서는 상대 그림 옆에 크게 있습니다).
 */
.caption {
  position: absolute; right: calc(100% - var(--cap-x)); bottom: 18px; margin: 0;
  height: ${HUD_HEIGHT - 30}px; display: flex; flex-direction: column; align-items: flex-end; justify-content: center; gap: 4px;
  white-space: nowrap; line-height: 1; font-size: 12.5px; font-weight: 650; letter-spacing: -0.01em;
  text-shadow: 0 1px 12px rgba(0, 0, 0, 0.6);
}
.caption[hidden] { display: none; }
.caption[data-fresh="true"] { animation: caption-in 180ms var(--ease); }
@keyframes caption-in { from { opacity: 0; transform: translateY(4px); } }
.caption b { font-size: 36px; font-weight: 750; font-variant-numeric: tabular-nums; letter-spacing: -0.03em; }
.caption .vs { font-style: normal; color: rgba(255, 255, 255, 0.62); }
.root[data-grown="true"] .caption .vs, .root[data-full="true"] .caption .vs { display: none; }
/* 금빛은 12와 운에만 씁니다. */
.caption[data-tier="yes-and"] { color: var(--gold); }
.caption[data-tier="yes"] b { color: #c8b8ff; }
.caption[data-tier="no-but"], .caption[data-tier="no"] { color: rgba(255, 255, 255, 0.78); }
.caption[data-tier="no-and"] { color: #ff8295; }
/* 장면이 떠 있는 동안 등급 낱말은 테마의 색을 씁니다. 대성공과 대실패만 제 색을 지킵니다. */
.root[data-grown="true"] .caption:not([data-tier="yes-and"]):not([data-tier="no-and"]) .word { color: var(--accent); }
/* 장면이 떠 있는 동안 내 눈은 보랏빛을 띠어 상대의 은빛 눈과 갈립니다. */
.root[data-grown="true"] .caption b { color: #fff; text-shadow: 0 0 18px rgba(var(--me-tint), 0.85), 0 1px 12px rgba(0, 0, 0, 0.6); }

/* 굴릴 수 없을 때 판을 누르면 판 바로 위에 잠깐 보이는 안내. 누른 자리에서 이유를 알려 줍니다. */
.hint, .coach {
  position: absolute; left: calc(var(--bx) + 6px); bottom: calc(${HUD_HEIGHT}px + var(--h) + 6px); margin: 0;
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
  position: absolute; left: calc(var(--bx) - ${PAD}px); bottom: ${HUD_HEIGHT - 22}px; width: calc(var(--w) + ${PAD * 2}px); height: calc(var(--h) + 44px);
  opacity: 0; background: radial-gradient(ellipse at 50% 52%, rgba(var(--enc, 152, 125, 255), 0.3), rgba(var(--enc, 152, 125, 255), 0) 70%);
  transition: opacity 320ms ease-out, left 260ms var(--ease), width 260ms var(--ease), height 260ms var(--ease);
}
.root[data-enc-level="strong"] .aura { opacity: 1; animation: aura 3600ms ease-in-out infinite; }
@keyframes aura { 0%, 100% { opacity: 0.55; } 50% { opacity: 1; } }

/* 판 위의 낱말 하나(위기, 대립, 기회). 누른 자리의 안내가 뜨는 동안에는 자리를 내줍니다. */
.enc {
  position: absolute; left: calc(var(--bx) + 4px); bottom: calc(${HUD_HEIGHT}px + var(--h) + 6px); margin: 0;
  height: ${CAPTION_ROOM - 10}px; display: inline-flex; align-items: center; gap: 7px; padding: 0 2px 0 10px;
  border-radius: 999px; white-space: nowrap; pointer-events: auto;
  font-size: 12.5px; font-weight: 650; letter-spacing: 0.04em; color: rgb(var(--enc));
  background: rgba(var(--enc), 0.12); box-shadow: inset 0 0 0 1px rgba(var(--enc), 0.4);
  transition: bottom 260ms var(--ease), left 260ms var(--ease);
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
.root[data-grown="true"] .pad { left: var(--bx); width: var(--w); height: var(--h); }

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

/* ---------- 전체 화면: 왼쪽 위에 상대와 상대의 말, 가운데에 넓은 판, 오른쪽 아래에 나와 내 시도 ---------- */

.full { display: none; position: absolute; inset: 0; }
.root[data-full="true"] .full { display: block; }
/* 실패 쪽 결과에서 화면이 흔들려도 가장자리가 비지 않게 배경을 창보다 조금 크게 깝니다. */
.backdrop.wide { inset: -16px; background-position: center; animation: fade-in 360ms var(--ease) both; }
.backdrop.wide::after {
  background: radial-gradient(120% 90% at 50% 50%, rgba(14, 14, 16, 0) 40%, rgba(14, 14, 16, 0.55) 100%),
    linear-gradient(to bottom, rgba(14, 14, 16, 0.3) 0, rgba(14, 14, 16, 0.1) 40%, rgba(14, 14, 16, 0.62) 100%);
}
.root[data-theme="default"] .backdrop.wide { background: #0e0e10 radial-gradient(70% 60% at 50% 56%, rgba(91, 51, 240, 0.26), transparent 72%); }
.root[data-bright="true"] .backdrop.wide::after { background: linear-gradient(to bottom, rgba(14, 14, 16, 0.42) 0, rgba(14, 14, 16, 0.12) 36%, rgba(14, 14, 16, 0.3) 62%, rgba(14, 14, 16, 0.78) 100%); }
@keyframes fade-in { from { opacity: 0; } }

.foe-f { top: var(--edge-y); left: var(--edge-x); width: var(--card-f); animation: card-down 300ms var(--ease) both; }
.me-f { bottom: var(--edge-y); right: var(--edge-x); width: var(--card-f); animation: card-up 300ms var(--ease) 80ms both; }
@keyframes card-down { from { opacity: 0; transform: translateY(-8px); } }
@keyframes card-up { from { opacity: 0; transform: translateY(8px); } }

/* 말풍선: 상대의 직전 말은 상대 그림의 오른쪽에, 내가 써 둔 시도는 내 그림의 왼쪽에 붙습니다. 색은 제타의 말풍선을 따릅니다. */
.say {
  position: absolute; padding: 11px 15px; border-radius: 14px; color: #f1f1f3; line-height: 1.5;
  font-size: clamp(15px, 1.05vw, 18px); box-shadow: 0 14px 30px -14px rgba(0, 0, 0, 0.85);
}
.say[hidden] { display: none; }
.say::before { content: ""; position: absolute; top: 50%; width: 11px; height: 11px; margin-top: -5.5px; background: inherit; border-radius: 2px; rotate: 45deg; }
.say p { position: relative; margin: 0; display: -webkit-box; -webkit-box-orient: vertical; -webkit-line-clamp: 3; overflow: hidden; word-break: keep-all; overflow-wrap: anywhere; }
/* 별표로 감싼 행동 지문은 별표를 떼고 기울여 보여 줍니다. */
.say em { font-style: italic; color: #e3defc; }
.foe-say {
  left: calc(var(--edge-x) + var(--card-f) + 18px); top: calc(var(--edge-y) + var(--card-f) / 2); transform: translateY(-50%);
  max-width: min(440px, calc(var(--vw) - 2 * var(--edge-x) - var(--card-f) - 18px)); background: rgba(35, 35, 37, 0.96);
  transform-origin: 0 50%;
}
.foe-say::before { left: -5px; }
/*
 * 두 말은 채팅에서 메시지가 오듯 나타납니다. 말풍선은 처음에 숨어 있다가(wait) 제 그림 쪽에서 살짝 밀려 들어오며 커지고(open),
 * 글자가 한 자씩 드러납니다. 글자는 처음부터 제자리를 차지하고 있어서 써지는 동안 말풍선의 크기와 줄바꿈이 바뀌지 않습니다.
 * 상대의 말이 먼저, 내 시도가 그다음입니다.
 */
.say[data-stage="wait"] { visibility: hidden; }
.foe-say[data-stage="open"] { animation: say-pop 240ms var(--ease) both; }
@keyframes say-pop { from { opacity: 0; translate: -14px 0; scale: 0.88; } }
.me-say[data-stage="open"] { animation: say-pop-right 240ms var(--ease) both; }
@keyframes say-pop-right { from { opacity: 0; translate: 14px 0; scale: 0.88; } }
.say .ch { opacity: 0; transition: opacity 90ms ease-out; }
.say .ch[data-on] { opacity: 1; }
.me-say {
  right: calc(var(--edge-x) + var(--card-f) + 18px); bottom: calc(var(--edge-y) + var(--card-f) / 2); transform: translateY(50%);
  max-width: min(380px, calc(var(--vw) / 2 - var(--card-f) - var(--edge-x) - 18px - 130px)); background: rgba(72, 49, 178, 0.96);
  transform-origin: 100% 50%;
}
.me-say::before { right: -5px; }
/* 내 시도를 다 쓰면 보낸 것처럼 말풍선의 테두리와 빛이 한 번 밝아졌다 꺼집니다. */
.me-say::after {
  content: ""; position: absolute; inset: -3px; border-radius: 17px; pointer-events: none; opacity: 0;
  background: rgba(196, 182, 255, 0.12);
  box-shadow: 0 0 0 2px rgba(222, 214, 255, 0.95), 0 0 28px 6px rgba(152, 125, 255, 0.85);
}
.me-say[data-flash="true"]::after { animation: me-glow 280ms ease-out both; }
@keyframes me-glow { 0% { opacity: 0; } 28% { opacity: 1; } 100% { opacity: 0; } }

/* 숫자: 상대의 눈은 상대 그림 아래에, 내 눈은 내 그림 위에 둡니다. 등급 낱말은 판 아래 가운데에 둡니다. */
.foe-num.f { left: var(--edge-x); width: var(--card-f); top: calc(var(--edge-y) + var(--card-f) + 14px); text-align: center; font-size: clamp(48px, 9vh, 80px); }
.root[data-full="true"] .caption { display: contents; }
.root[data-full="true"] .caption[hidden] { display: none; }
.root[data-full="true"] .caption b {
  position: absolute; right: var(--edge-x); width: var(--card-f); bottom: calc(var(--edge-y) + var(--card-f) + 14px);
  text-align: center; line-height: 1; font-size: clamp(48px, 9vh, 80px); animation: caption-in 220ms var(--ease);
}
.root[data-full="true"] .caption .word {
  position: absolute; left: 50%; bottom: calc(var(--edge-y) + var(--card-f) / 2); transform: translate(-50%, 50%);
  font-size: clamp(28px, 5vh, 44px); font-weight: 700; letter-spacing: -0.02em; line-height: 1.2; animation: fade-in 220ms ease-out;
}
.root[data-full="true"][data-narrow="true"] .me-say { max-width: calc(var(--vw) - 2 * var(--edge-x) - var(--card-f) - 18px); }
.root[data-full="true"][data-narrow="true"] .caption .word { left: var(--edge-x); bottom: calc(var(--edge-y) + var(--card-f) + 18px); transform: none; }
.root[data-full="true"] .caption { text-shadow: 0 1px 3px rgba(0, 0, 0, 0.6), 0 2px 18px rgba(0, 0, 0, 0.8); }
/* 큰 두 눈은 편의 색으로 빛나 같은 색의 그림 테두리, 주사위 밑의 빛 고리와 이어집니다. */
.root[data-full="true"] .foe-num.f { text-shadow: 0 0 24px rgba(var(--foe-tint), 0.6), 0 1px 3px rgba(0, 0, 0, 0.6), 0 2px 18px rgba(0, 0, 0, 0.8); }
.root[data-full="true"] .caption b { text-shadow: 0 0 24px rgba(var(--me-tint), 0.95), 0 0 48px rgba(var(--me-tint), 0.45), 0 1px 3px rgba(0, 0, 0, 0.6); }

/* 판: 창 가운데의 넓은 판. 3D 그림을 이 크기로 다시 그립니다. 누르는 자리는 창 전체입니다. */
.root[data-full="true"] .board {
  left: var(--fx0); top: var(--fy0); bottom: auto; width: var(--fw); height: var(--fh); transition: none;
  filter: drop-shadow(0 22px 26px rgba(0, 0, 0, 0.6)); animation: tray-in 420ms var(--ease) both;
}
.root[data-full="true"] .board[data-nudge="true"] { animation: nudge 260ms cubic-bezier(0.3, 0.1, 0.3, 1); }
/* 3D 그림은 판 위로 판 높이의 FULL_HEADROOM만큼 더 그립니다. 판은 아래쪽에 그대로 있고, 높이 던진 주사위가 그 빈 곳까지 솟습니다. */
.root[data-full="true"] .stage {
  top: calc(var(--fh) * -${FULL_HEADROOM}); width: var(--fw); height: calc(var(--fh) * ${1 + FULL_HEADROOM}); transform: none; transition: none;
}
.root[data-full="true"] .pad { left: 0; top: 0; bottom: auto; width: 100%; height: 100%; border-radius: 0; cursor: default; }
.root[data-full="true"] .hud, .root[data-full="true"] .aura, .root[data-full="true"] .enc,
.root[data-full="true"] .hint, .root[data-full="true"] .coach { display: none; }
@keyframes tray-in { from { opacity: 0; transform: translateY(8px) scale(0.96); } }

/*
 * 결과가 나온 순간(전체 화면). 등급 낱말이 크게 튀어나왔다가 자리 잡고, 두 눈의 숫자도 튀어나옵니다.
 * 성공 쪽은 화면에 테마 색의 밝은 빛이 번쩍이고, 실패 쪽은 화면이 잠깐 어두워지며 짧게 흔들립니다.
 * 대성공과 대실패는 한 단계 더 셉니다. 빛과 어둠은 숫자와 낱말 아래에 깔려 글은 늘 읽힙니다.
 */
.vfx { position: absolute; inset: 0; opacity: 0; pointer-events: none; }
.root[data-vfx="good"] .vfx {
  background: radial-gradient(72% 82% at 50% 50%, color-mix(in srgb, var(--accent) 60%, #fff 40%) 0, color-mix(in srgb, var(--accent) 45%, transparent) 48%, transparent 82%);
  mix-blend-mode: screen; animation: vfx-flash 640ms ease-out both;
}
.root[data-vfx="crit"] .vfx {
  background: radial-gradient(75% 85% at 50% 50%, #fff3cf 0, color-mix(in srgb, var(--gold) 70%, var(--accent) 30%) 34%, transparent 78%);
  mix-blend-mode: screen; animation: vfx-flash 980ms ease-out both;
}
.root[data-vfx="bad"] .vfx { background: radial-gradient(90% 90% at 50% 50%, rgba(6, 6, 10, 0.35), rgba(6, 6, 10, 0.78)); animation: vfx-dim 780ms ease-out both; }
.root[data-vfx="fumble"] .vfx { background: radial-gradient(90% 90% at 50% 50%, rgba(40, 4, 12, 0.5), rgba(6, 2, 4, 0.9)); animation: vfx-dim 1100ms ease-out both; }
@keyframes vfx-flash { 0% { opacity: 0; } 14% { opacity: 1; } 100% { opacity: 0; } }
@keyframes vfx-dim { 0% { opacity: 0; } 12% { opacity: 1; } 55% { opacity: 0.85; } 100% { opacity: 0; } }
.root[data-full="true"][data-vfx="good"] .board { animation: board-glow 640ms ease-out; }
.root[data-full="true"][data-vfx="crit"] .board { animation: board-glow 980ms ease-out, board-pop 420ms var(--ease); }
@keyframes board-glow { 14% { filter: drop-shadow(0 22px 26px rgba(0, 0, 0, 0.6)) brightness(1.3); } }
@keyframes board-pop { 30% { scale: 1.03; } }
.root[data-vfx="bad"] .full, .root[data-full="true"][data-vfx="bad"] .board { animation: shake 320ms cubic-bezier(0.3, 0.1, 0.3, 1); }
.root[data-vfx="fumble"] .full, .root[data-full="true"][data-vfx="fumble"] .board { animation: shake-hard 480ms cubic-bezier(0.3, 0.1, 0.3, 1); }
@keyframes shake { 0%, 100% { translate: 0 0; } 20% { translate: -7px 2px; } 42% { translate: 6px -2px; } 64% { translate: -4px 1px; } 84% { translate: 2px 0; } }
@keyframes shake-hard {
  0%, 100% { translate: 0 0; } 12% { translate: -12px 4px; } 26% { translate: 11px -3px; } 40% { translate: -9px 2px; }
  56% { translate: 7px -2px; } 72% { translate: -4px 1px; } 86% { translate: 2px 0; }
}
.root[data-full="true"] .caption[data-fresh="true"] .word { animation: punch 480ms cubic-bezier(0.2, 0.8, 0.2, 1) both; }
.root[data-full="true"] .caption[data-fresh="true"] b, .root[data-full="true"] .foe-num.f[data-fresh="true"] { animation: num-pop 420ms cubic-bezier(0.2, 0.8, 0.2, 1) both; }
.root[data-vfx="crit"] .caption[data-fresh="true"] .word, .root[data-vfx="fumble"] .caption[data-fresh="true"] .word { animation: punch-big 640ms cubic-bezier(0.2, 0.8, 0.2, 1) both; }
@keyframes punch { 0% { opacity: 0; scale: 2.2; } 45% { opacity: 1; scale: 0.9; } 72% { scale: 1.06; } 100% { scale: 1; } }
@keyframes punch-big { 0% { opacity: 0; scale: 3; } 40% { opacity: 1; scale: 0.86; } 66% { scale: 1.12; } 84% { scale: 0.97; } 100% { scale: 1; } }
@keyframes num-pop { 0% { opacity: 0; scale: 1.8; } 55% { opacity: 1; scale: 0.92; } 100% { scale: 1; } }
.root[data-vfx="good"] .caption .word { text-shadow: 0 0 22px color-mix(in srgb, var(--accent) 75%, transparent), 0 2px 18px rgba(0, 0, 0, 0.8); }
.root[data-vfx="crit"] .caption .word { text-shadow: 0 0 26px rgba(244, 210, 122, 0.9), 0 0 60px rgba(244, 210, 122, 0.5), 0 2px 18px rgba(0, 0, 0, 0.8); }
.root[data-vfx="fumble"] .caption .word { text-shadow: 0 0 24px rgba(224, 82, 104, 0.85), 0 2px 18px rgba(0, 0, 0, 0.9); }

@media (prefers-reduced-motion: reduce) {
  .board, .stage, .caption, .backdrop.tall, .scene-m, .foe-m { transition: none; }
  .flash[data-kind], .board[data-nudge], .caption[data-fresh], .hint[data-fresh] { animation: none; }
  .aura, .enc { transition: none; }
  .root[data-enc-level="strong"] .aura { animation: none; opacity: 0.8; }
  .enc[data-fresh] { animation: none; }
  .full *, .root[data-full="true"] .board, .root[data-full="true"] .caption * { animation: none; }
}
`;
