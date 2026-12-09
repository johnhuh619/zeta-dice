import { HUD_HEIGHT, WORD_ABOVE } from '../stage-layout';

/*
 * 결과 표시의 스타일입니다. 결과 표시 부품(result-view.ts)이 다루는 요소를 꾸밉니다.
 * 조각은 stage-styles.ts가 정한 차례대로 이어 붙여 STAGE_CSS 하나가 됩니다. 차례를 바꾸면 같은 우선순위의 규칙끼리 이기는 쪽이 달라질 수 있습니다.
 */

/** 12와 1이 나왔을 때 판 둘레에 번지는 빛입니다. */
export const FLASH_CSS = `/* 12와 1이 나왔을 때 판 둘레에 한 번 번지는 빛 */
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

`;

/** 여백의 결과 글자(.caption)입니다. 내 눈, 상대 눈, 등급 이름을 적습니다. */
export const CAPTION_CSS = `/*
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
.root[data-grown="true"]:not([data-full="true"]) .caption:not([data-tier="yes-and"]):not([data-tier="no-and"]) .word { color: var(--accent); }
/* 장면이 떠 있는 동안 내 눈은 보랏빛을 띠어 상대의 은빛 눈과 갈립니다. */
.root[data-grown="true"] .caption b { color: #fff; text-shadow: 0 0 18px rgba(var(--me-tint), 0.85), 0 1px 12px rgba(0, 0, 0, 0.6); }

`;

/** 전체 화면의 결과 명판입니다. 같은 .caption 요소를 와이드 모양으로 바꿉니다. */
export const RESULT_PLATE_CSS = `/*
 * 숫자 명판: 상대의 눈은 상대 패널 아래 가장자리에, 내 눈은 내 패널 위 가장자리에 반쯤 걸쳐 붙습니다.
 * 검은 사선 판 아래쪽에 편의 색 줄이 있고, 숫자는 편의 색으로 빛나 같은 색의 패널 테두리, 주사위 밑의 빛 고리와 이어집니다.
 */
.root[data-full="true"] .foe-num.f, .root[data-full="true"] .caption b {
  position: absolute; z-index: 3; min-width: 1.75em; padding: 0.1em 0.38em 0.08em; text-align: center; line-height: 1;
  font-size: clamp(40px, 7.4vh, 72px); font-weight: 800; letter-spacing: -0.03em; isolation: isolate;
}
.root[data-full="true"] .foe-num.f::before, .root[data-full="true"] .caption b::before {
  content: ""; position: absolute; inset: 0; z-index: -1; transform: skewX(-12deg); background: rgba(8, 8, 11, 0.92);
  box-shadow: inset 0 -3px 0 rgba(var(--tint), 0.95), 0 14px 26px -10px rgba(0, 0, 0, 0.85);
}
.root[data-full="true"] .foe-num.f {
  --tint: var(--foe-tint); left: calc(var(--px) + (var(--pw) - var(--ps)) / 2); top: calc(var(--pt) + var(--ph) - 0.45em); translate: -50% 0;
  text-shadow: 0 0 22px rgba(var(--foe-tint), 0.6), 0 1px 3px rgba(0, 0, 0, 0.6);
}
.root[data-full="true"] .caption { display: contents; pointer-events: none; }
.root[data-full="true"] .caption[hidden] { display: none; }
.root[data-full="true"] .caption b {
  --tint: var(--me-tint); right: calc(var(--px) + (var(--pw) - var(--ps)) / 2); bottom: calc(var(--pt) + var(--ph) - 0.45em); translate: 50% 0;
  color: #fff; text-shadow: 0 0 22px rgba(var(--me-tint), 0.95), 0 0 44px rgba(var(--me-tint), 0.45), 0 1px 3px rgba(0, 0, 0, 0.6);
}

/*
 * 결과 낱말: 판 틀의 위 가장자리 가운데에 걸린 기울어진 명판 위에 크고 두꺼운 글자로 찍힙니다. 글자는 한 자씩 조금씩 기울고 크기가 달라
 * 오려 붙인 것처럼 보이고, 뒤에 반대 색으로 한 겹 더 찍혀 겹쳐 보입니다. 명판 뒤에는 검은 판이 한 장 더 어긋나게 깔립니다.
 * 성공 쪽 명판은 테마의 강조색, 실패 쪽은 테마의 어두운 색(붉은색이나 회색)입니다. 대성공(금빛)과 대실패(붉은색)는 더 크고 판이 한 장 더 깔립니다.
 * 명판은 판 위로 솟아 주사위를 거의 가리지 않습니다. 결과가 나올 때 주사위는 이미 판에 내려앉아 있습니다.
 */
.root[data-full="true"] .caption .word {
  position: absolute; z-index: 3; left: 50%; top: calc(var(--ty0) - var(--fm)); translate: -50% -${Math.round(WORD_ABOVE * 100)}%; rotate: -3deg;
  padding: 0.1em 0.5em 0.14em; font-size: var(--word-fs); font-weight: 900; letter-spacing: -0.02em; line-height: 1; white-space: nowrap;
  color: #0b0b0e; text-shadow: 0.055em 0.055em 0 rgba(255, 255, 255, 0.9); isolation: isolate; --plate: var(--accent);
}
.root[data-full="true"] .caption .word::before, .root[data-full="true"] .caption .word::after, .root[data-full="true"] .caption .layer {
  content: ""; position: absolute; inset: 0; transform: skewX(-14deg);
}
.root[data-full="true"] .caption .word::before { z-index: -1; background: var(--plate); box-shadow: 0 16px 34px -12px rgba(0, 0, 0, 0.85); }
.root[data-full="true"] .caption .word::after { z-index: -2; background: #050507; translate: 0.16em 0.16em; rotate: 2deg; }
.caption .layer { display: none; }
.root[data-full="true"] .caption .word .lt { display: inline-block; rotate: -3deg; }
.root[data-full="true"] .caption .word .lt:nth-child(even of .lt) { rotate: 3deg; scale: 0.86; translate: 0 0.05em; }
.root[data-full="true"] .caption .word .lt:first-child { scale: 1.14; rotate: -5deg; }
.root[data-full="true"] .caption:is([data-tier="no-but"], [data-tier="no"]) .word {
  --plate: var(--fail); color: #f5f1e8; text-shadow: 0.055em 0.055em 0 #000;
}
.root[data-full="true"] .caption[data-tier="yes-and"] .word { --plate: var(--gold); font-size: calc(var(--word-fs) * 1.18); }
.root[data-full="true"] .caption[data-tier="no-and"] .word { --plate: #b3243a; color: #fff; text-shadow: 0.055em 0.055em 0 #000; font-size: calc(var(--word-fs) * 1.18); }
.root[data-full="true"] .caption:is([data-tier="yes-and"], [data-tier="no-and"]) .layer { display: block; z-index: -3; inset: -0.1em -0.32em; }
.root[data-full="true"] .caption[data-tier="yes-and"] .layer { background: #fff7e2; rotate: -6deg; translate: -0.1em -0.06em; }
.root[data-full="true"] .caption[data-tier="no-and"] .layer { background: #0b0b0e; rotate: 5deg; translate: 0.12em 0.04em; box-shadow: inset 0 0 0 3px #b3243a; }

`;

/** 전체 화면에서 결과가 나온 순간의 반응(번쩍임, 어두워짐, 흔들기)과 명판이 찍히는 움직임입니다. */
export const RESULT_FX_CSS = `/*
 * 결과가 나온 순간(전체 화면). 결과 명판이 크게 찍히듯 내려앉고, 뒤의 검은 판이 조금 늦게 어긋나 깔리고, 두 눈의 명판도 튀어나옵니다.
 * 성공 쪽은 화면에 테마 색의 밝은 빛이 번쩍이고, 실패 쪽은 화면이 잠깐 어두워지며 짧게 흔들립니다.
 * 대성공과 대실패는 한 단계 더 셉니다. 빛과 어둠은 숫자와 낱말 아래에 깔려 글은 늘 읽힙니다.
 */
.vfx { position: absolute; inset: 0; opacity: 0; pointer-events: none; }
.root[data-vfx="good"] .vfx {
  background: radial-gradient(72% 82% at 50% 50%, color-mix(in srgb, var(--accent) 50%, #fff 30%) 0, color-mix(in srgb, var(--accent) 35%, transparent) 48%, transparent 82%);
  mix-blend-mode: screen; animation: vfx-flash 600ms ease-out both;
}
.root[data-vfx="crit"] .vfx {
  background: radial-gradient(75% 85% at 50% 50%, #fff3cf 0, color-mix(in srgb, var(--gold) 70%, var(--accent) 30%) 34%, transparent 78%);
  mix-blend-mode: screen; animation: vfx-flash 900ms ease-out both;
}
.root[data-vfx="bad"] .vfx { background: radial-gradient(90% 90% at 50% 50%, rgba(6, 6, 10, 0.35), rgba(6, 6, 10, 0.78)); animation: vfx-dim 780ms ease-out both; }
.root[data-vfx="fumble"] .vfx { background: radial-gradient(90% 90% at 50% 50%, rgba(40, 4, 12, 0.5), rgba(6, 2, 4, 0.9)); animation: vfx-dim 1100ms ease-out both; }
@keyframes vfx-flash { 0% { opacity: 0; } 14% { opacity: 1; } 100% { opacity: 0; } }
@keyframes vfx-dim { 0% { opacity: 0; } 12% { opacity: 1; } 55% { opacity: 0.85; } 100% { opacity: 0; } }
.root[data-full="true"][data-vfx="good"] .board { animation: board-glow 600ms ease-out; }
.root[data-full="true"][data-vfx="crit"] .board { animation: board-glow 900ms ease-out, board-pop 420ms var(--ease); }
@keyframes board-glow { 14% { filter: drop-shadow(0 22px 26px rgba(0, 0, 0, 0.6)) brightness(1.3); } }
@keyframes board-pop { 30% { scale: 1.03; } }
.root[data-vfx="bad"] .full, .root[data-full="true"][data-vfx="bad"] .board { animation: shake 320ms cubic-bezier(0.3, 0.1, 0.3, 1); }
.root[data-vfx="fumble"] .full, .root[data-full="true"][data-vfx="fumble"] .board { animation: shake-hard 480ms cubic-bezier(0.3, 0.1, 0.3, 1); }
@keyframes shake { 0%, 100% { translate: 0 0; } 20% { translate: -7px 2px; } 42% { translate: 6px -2px; } 64% { translate: -4px 1px; } 84% { translate: 2px 0; } }
@keyframes shake-hard {
  0%, 100% { translate: 0 0; } 12% { translate: -12px 4px; } 26% { translate: 11px -3px; } 40% { translate: -9px 2px; }
  56% { translate: 7px -2px; } 72% { translate: -4px 1px; } 86% { translate: 2px 0; }
}
.root[data-full="true"] .caption[data-fresh="true"] .word { animation: slam 440ms cubic-bezier(0.2, 0.8, 0.2, 1) both; }
.root[data-full="true"] .caption[data-fresh="true"] .word::after { animation: back-in 260ms var(--ease) 90ms both; }
.root[data-full="true"] .caption[data-fresh="true"] .layer { animation: back-in 300ms var(--ease) 150ms both; }
.root[data-full="true"] .caption[data-fresh="true"]:is([data-tier="yes-and"], [data-tier="no-and"]) .word { animation: slam-big 600ms cubic-bezier(0.2, 0.8, 0.2, 1) both; }
.root[data-full="true"] .caption[data-fresh="true"] b, .root[data-full="true"] .foe-num.f[data-fresh="true"] { animation: num-pop 420ms cubic-bezier(0.2, 0.8, 0.2, 1) both; }
@keyframes slam { 0% { opacity: 0; scale: 1.9; rotate: -9deg; } 45% { opacity: 1; scale: 0.94; rotate: -2deg; } 72% { scale: 1.04; } 100% { scale: 1; rotate: -3deg; } }
@keyframes slam-big { 0% { opacity: 0; scale: 2.6; rotate: -12deg; } 40% { opacity: 1; scale: 0.9; rotate: -1deg; } 66% { scale: 1.07; } 84% { scale: 0.98; } 100% { scale: 1; rotate: -3deg; } }
@keyframes back-in { from { opacity: 0; translate: -0.4em -0.3em; } }
@keyframes num-pop { 0% { opacity: 0; scale: 1.8; } 55% { opacity: 1; scale: 0.92; } 100% { scale: 1; } }

`;
