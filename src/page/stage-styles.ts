import { encounterVars } from '../core/encounter-colors';
import { plateCss } from './encounter-plate';
import { CAPTION_ROOM, CARD_TOP, CUE_GAP, CUE_ROW, FULL_HEADROOM, HUD_HEIGHT, PAD, SAY_GAP, TABLE_ASPECT, WORD_ABOVE } from './stage-layout';

/**
 * 전체 화면의 전환(사선 띠). 열릴 때 띠가 다 덮는 때(WIPE_COVER_MS)에 장면이 드러나고, WIPE_IN_MS에 띠가 다 빠져나갑니다.
 * 닫힐 때는 덮인 채로 시작해 WIPE_OUT_MS 안에 빠져나갑니다. 들어올 때보다 빨리 나갑니다.
 */
export const WIPE_BANDS = 7;
export const WIPE_STAGGER = 8;
export const WIPE_OUT_STAGGER = 6;
export const WIPE_IN_MS = 380;
export const WIPE_COVER_MS = 180;
export const WIPE_OUT_MS = 240;

/**
 * 인카운터에서 시작한 와이드 굴림. 전환 띠가 그 종류의 색으로 칠해지고, 띠가 걷히기 시작할 때(ENC_STAMP_AT_MS)
 * 판 가운데에 종류 명판이 찍혔다가 ENC_STAMP_MS 안에 옆으로 비켜납니다. 우측에서는 판 모서리의 장식이 그 색으로 한 번 빛납니다(ENC_GLOW_MS).
 */
export const ENC_STAMP_AT_MS = WIPE_COVER_MS + 20;
export const ENC_STAMP_MS = 450;
export const ENC_GLOW_MS = 900;

/**
 * 인물이 여럿인 턴에서 조연의 줄이 위 필름 띠 안에 놓이는 때와 줄마다 늦추는 시간. 띠가 거의 다 들어온 뒤이고, 주인공의 말풍선(0.36초)보다 조금 앞섭니다.
 * 인카운터에서 시작한 굴림이면 종류 명판이 비켜나기 시작할 때 놓여, 명판과 겹쳐 눈을 다투지 않게 합니다.
 */
export const CUE_AT_MS = WIPE_COVER_MS + 120;
export const ENC_CUE_AT_MS = ENC_STAMP_AT_MS + 260;
export const CUE_STEP_MS = 70;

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
 *   data-wipe: 전체 화면이 열리고(in) 닫히는(out) 동안의 사선 띠 전환.
 * 나타날 때는 부드럽게 떠오르고, 전체 화면이 닫힐 때는 기다리지 않고 바로 걷힙니다(data-snap).
 * 테마는 --accent(강조색), --frame(판 틀과 전환 띠의 선), --fail(실패 쪽 결과 명판)을 넘깁니다(stage-themes.ts).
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

.root {
  position: absolute; inset: 0; overflow: hidden; color: #fff; --h: calc(var(--w) / ${TABLE_ASPECT});
  --accent: #b9a8ff; --frame: #a796f0; --fail: #4b3047;
}
/* 전체 화면을 닫는 순간에는 움직임 없이 바로 제자리로 돌아갑니다. 걷히는 전환 띠만 움직입니다. */
.root[data-snap="true"], .root[data-snap="true"] *:not(.wipe, .wipe i) { transition: none !important; animation: none !important; }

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
/* 상대 그림은 은빛 테를 두릅니다. 판 위 주사위 밑의 빛 고리와 같은 색입니다. */
.foe-m { box-shadow: 0 0 0 2px rgba(var(--foe-tint), 0.62), 0 0 20px rgba(var(--foe-tint), 0.16), 0 24px 48px -20px rgba(0, 0, 0, 0.9); }
.root[data-grown="true"] .foe-m { transform: none; }
/*
 * 우측에서 인물이 여럿이면, 조연(주인공 앞에 말한 인물, 둘까지)의 얼굴을 상대 그림의 왼쪽 아래 가장자리에 작게 겹쳐 둡니다.
 * 말한 순서대로 왼쪽부터이고, 가장자리에 반쯤 걸칩니다. 주사위의 주인은 큰 그림(주인공)이므로 은빛 테는 큰 그림에만 두르고, 얼굴에는 옅게 둘러 한 무리로 보이게 합니다.
 */
.cast-m {
  position: absolute; left: calc(var(--gx) + 10px); top: calc(${CARD_TOP}px + var(--card) - var(--cf) * 0.55); display: flex;
  --cf: clamp(26px, calc(var(--card) * 0.24), 44px); transform: translateY(-8px); transition: transform 360ms var(--ease);
}
.root[data-grown="true"] .cast-m { transform: none; }
.cast-m .card {
  position: relative; width: var(--cf); border-radius: 50%; margin-right: calc(var(--cf) * -0.22);
  box-shadow: 0 0 0 2px #0e0e10, 0 0 0 3px rgba(var(--foe-tint), 0.42), 0 8px 16px -8px rgba(0, 0, 0, 0.9);
}
.cast-m .card img { object-position: 50% 22%; }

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
.root[data-grown="true"]:not([data-full="true"]) .caption:not([data-tier="yes-and"]):not([data-tier="no-and"]) .word { color: var(--accent); }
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
 * 인카운터: 캐릭터의 답변이 승부처일 때 판 위에 종류의 명판이 놓입니다. 와이드 화면의 결과 명판을 작게 줄인 모양입니다.
 * 강하게 알릴 때는 명판이 종류의 색으로 채워지고, 판 네 모서리에 그 색의 장식(와이드 화면의 판 틀과 같은 꺾쇠)이 켜지고 그 안쪽이 옅게 숨 쉽니다.
 * 작게 알릴 때는 테두리만 있는 명판뿐입니다. 판의 테두리 선 색(운의 금빛, 액운의 붉은빛)과 섞이지 않게 장식은 판 바깥에 둡니다.
 * 인카운터에서 시작한 굴림은 data-roll-enc에 그 종류를 적습니다(--renc). 우측에서는 모서리 장식이 그 색으로 한 번 빛나고,
 * 와이드에서는 전환 띠와 도입의 명판이 그 색입니다.
 */
${encounterVars((kind) => '.root[data-enc="' + kind + '"]', '--enc')}
${encounterVars((kind) => '.root[data-roll-enc="' + kind + '"]', '--renc')}
.aura {
  position: absolute; left: calc(var(--bx) - 6px); bottom: ${HUD_HEIGHT - 6}px; width: calc(var(--w) + 12px); height: calc(var(--h) + 12px);
  opacity: 0; color: rgb(var(--enc, 224, 82, 104));
  transition: opacity 320ms ease-out, left 260ms var(--ease), width 260ms var(--ease), height 260ms var(--ease);
}
.aura::before {
  content: ""; position: absolute; inset: -10px;
  background: radial-gradient(ellipse at 50% 55%, rgba(var(--enc, 224, 82, 104), 0.2), rgba(var(--enc, 224, 82, 104), 0) 68%);
}
.aura svg { position: absolute; width: 28px; height: 28px; overflow: visible; filter: drop-shadow(0 0 5px rgba(var(--enc, 224, 82, 104), 0.75)); }
.aura .tl { left: -3px; top: -3px; }
.aura .tr { right: -3px; top: -3px; scale: -1 1; }
.aura .bl { left: -3px; bottom: -3px; scale: 1 -1; }
.aura .br { right: -3px; bottom: -3px; scale: -1 -1; }
.root[data-enc-level="strong"] .aura { opacity: 1; }
.root[data-enc-level="strong"] .aura::before { animation: aura 3600ms ease-in-out infinite; }
@keyframes aura { 0%, 100% { opacity: 0.5; } 50% { opacity: 1; } }
/* 인카운터에서 시작한 굴림(우측): 커지는 판의 모서리 장식이 그 종류의 색으로 한 번 빛났다 꺼집니다. */
.root[data-roll-enc] .aura { --enc: var(--renc); animation: aura-flash ${ENC_GLOW_MS}ms ease-out both; }
@keyframes aura-flash { 0% { opacity: 0; } 16%, 55% { opacity: 1; } 100% { opacity: 0; } }

/* 판 위의 명판 하나(위기, 대립, 기회)와 넘기기. 누른 자리의 안내가 뜨는 동안에는 자리를 내줍니다. */
.enc {
  position: absolute; left: calc(var(--bx) + 10px); bottom: calc(${HUD_HEIGHT}px + var(--h) + 8px); margin: 0;
  height: ${CAPTION_ROOM - 8}px; display: inline-flex; align-items: center; gap: 10px; white-space: nowrap; pointer-events: auto;
  transition: bottom 260ms var(--ease), left 260ms var(--ease);
}
.enc[hidden] { display: none; }
${plateCss('.enc .tag')}
/* 작은 명판에서는 흰 글자의 겹 찍기가 번져 보여 뺍니다. 뒤의 검은 판은 남깁니다. */
.enc .tag { position: relative; font-size: 16px; rotate: -3deg; text-shadow: none; }
/* 명판 옆의 한마디. 무엇을 하라는 표시인지 알려 줍니다. 명판보다 한 단계 옅게 둡니다. */
.enc .note { font-size: 12.5px; font-weight: 600; letter-spacing: -0.01em; color: rgba(255, 255, 255, 0.66); text-shadow: 0 1px 10px rgba(0, 0, 0, 0.7); }
/*
 * 약한 인카운터(키 없이 쓰는 기본 규칙은 늘 이것입니다): 속이 어두운 명판에 종류 색의 테두리와 글자, 왼쪽 가장자리에 종류 색의 굵은 띠.
 * 채운 명판보다 조용하지만 같은 모양이라 같은 표시로 읽힙니다. 판 모서리의 장식은 켜지 않습니다.
 */
.root[data-enc-level="weak"] .enc .tag { color: rgb(var(--enc)); }
.root[data-enc-level="weak"] .enc .tag::before {
  background: rgba(10, 10, 14, 0.82); box-shadow: inset 0 0 0 1.5px rgba(var(--enc), 0.85), inset 5px 0 0 rgb(var(--enc)), 0 10px 22px -10px rgba(0, 0, 0, 0.8);
}
.root[data-enc-level="weak"] .enc .tag { padding-left: 0.62em; }
.root[data-enc-level="weak"] .enc .tag::after { translate: 0.12em 0.12em; }
/*
 * 방금 뜬 인카운터. 등장 연출을 쓴 것은 큰 명판이 비켜난 뒤(0.62초)에 작은 명판이 찍히듯 내려앉고, 한마디와 넘기기가 뒤따릅니다.
 * 연출이 없는 것(작게 알림, 연출을 아낀 크게 알림)은 기다리지 않고 바로 옆에서 미끄러져 들어옵니다.
 */
.enc[data-fresh="true"] .tag { animation: tag-in 260ms var(--ease) backwards; }
.enc[data-fresh="true"] .note, .enc[data-fresh="true"] .enc-skip { animation: caption-in 220ms var(--ease) 120ms backwards; }
.enc[data-fresh="true"][data-fx="true"] .tag { animation: tag-slam 360ms cubic-bezier(0.2, 0.8, 0.2, 1) 620ms backwards; }
.enc[data-fresh="true"][data-fx="true"] .note, .enc[data-fresh="true"][data-fx="true"] .enc-skip { animation-delay: 820ms; }
@keyframes tag-in { from { opacity: 0; translate: -10px 0; } }
@keyframes tag-slam { 0% { opacity: 0; scale: 1.8; rotate: -9deg; } 50% { opacity: 1; scale: 0.94; rotate: -2deg; } 100% { scale: 1; rotate: -3deg; } }
/* 넘기기: 명판 옆의 작은 사선 단추. 누르는 자리는 보이는 단추보다 사방 6px 넓습니다. */
.enc-skip {
  position: relative; width: 26px; height: 24px; display: grid; place-items: center; color: rgba(255, 255, 255, 0.92);
  background: rgba(12, 12, 16, 0.86); box-shadow: inset 0 0 0 1px rgba(255, 255, 255, 0.3); transform: skewX(-14deg);
  transition: color 140ms ease-out, background-color 140ms ease-out, box-shadow 140ms ease-out;
}
.enc-skip::after { content: ""; position: absolute; inset: -6px; }
.enc-skip:hover { color: #fff; background: rgba(40, 40, 48, 0.95); box-shadow: inset 0 0 0 1px rgba(255, 255, 255, 0.6); }
.enc-skip svg { width: 12px; height: 12px; display: block; transform: skewX(14deg); stroke-width: 2; }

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

/* ---------- 전체 화면: 필름 띠, 왼쪽 위의 상대 패널과 상대의 말, 틀을 두른 가운데 판, 오른쪽 아래의 내 패널과 내 시도 ---------- */

/*
 * 전환. 열릴 때는 사선 띠 일곱 장이 양쪽에서 번갈아 밀려 들어와 화면을 덮고(0.17초), 덮인 동안 장면이 바뀌고,
 * 띠가 같은 방향으로 계속 빠져나가며 장면이 드러납니다(모두 0.38초). 닫힐 때는 덮인 채로 시작해 띠가 빠져나가기만 합니다(0.24초).
 * 띠는 창 전체에 고정되어 채팅 칸까지 덮습니다. 띠의 앞 가장자리에는 테마의 틀 색 선이 있어 속도감을 줍니다.
 */
.wipe { display: none; position: fixed; inset: 0; z-index: 10; overflow: hidden; pointer-events: none; }
.root[data-wipe] .wipe { display: block; }
.wipe i {
  position: absolute; left: -20%; width: 140%; height: calc(100% / ${WIPE_BANDS} + 2px); --dir: 1;
  background: #07070a; transform: skewX(-24deg); box-shadow: inset -4px 0 0 var(--frame);
  animation: wipe-in ${WIPE_IN_MS - WIPE_STAGGER * (WIPE_BANDS - 1)}ms cubic-bezier(0.55, 0, 0.3, 1) both;
}
.wipe i:nth-child(even) { --dir: -1; background: color-mix(in srgb, var(--frame) 16%, #0b0b0e); box-shadow: inset 4px 0 0 var(--frame); }
${bandRules('.wipe i', WIPE_STAGGER, true)}
.root[data-wipe="out"] .wipe i { animation: wipe-out ${WIPE_OUT_MS - WIPE_OUT_STAGGER * (WIPE_BANDS - 1)}ms cubic-bezier(0.5, 0, 0.75, 0.4) both; }
${bandRules('.root[data-wipe="out"] .wipe i', WIPE_OUT_STAGGER, false)}
@keyframes wipe-in { 0% { translate: calc(var(--dir) * -105%) 0; } 38%, 58% { translate: 0 0; } 100% { translate: calc(var(--dir) * 105%) 0; } }
@keyframes wipe-out { from { translate: 0 0; } to { translate: calc(var(--dir) * 105%) 0; } }
/* 인카운터에서 시작한 굴림: 띠를 그 종류의 색으로 칠합니다. 짝수 띠는 종류의 색, 홀수 띠는 검정에 종류 색의 앞 가장자리입니다. */
.root[data-roll-enc] .wipe i { background: #07070a; box-shadow: inset -4px 0 0 rgb(var(--renc)); }
.root[data-roll-enc] .wipe i:nth-child(even) { background: color-mix(in srgb, rgb(var(--renc)) 86%, #000); box-shadow: inset 4px 0 0 #07070a; }

/* 장면과 판은 띠가 다 덮은 뒤에 드러납니다. 그 전에는 채팅 화면 위로 띠만 지나갑니다. */
.full { display: none; position: absolute; inset: 0; }
.root[data-full="true"] .full { display: block; animation: under-wipe ${WIPE_COVER_MS}ms linear; }
@keyframes under-wipe { from, to { opacity: 0; } }
/* 실패 쪽 결과에서 화면이 흔들려도 가장자리가 비지 않게 배경을 창보다 조금 크게 깝니다. 드러날 때 카메라가 살짝 다가서듯 줄어듭니다. */
.backdrop.wide { inset: -16px; background-position: center; animation: push-in 900ms var(--ease) ${WIPE_COVER_MS}ms both; }
.backdrop.wide::after { background: linear-gradient(to bottom, rgba(14, 14, 16, 0.25) 0, rgba(14, 14, 16, 0.08) 45%, rgba(14, 14, 16, 0.4) 100%); }
.root[data-theme="default"] .backdrop.wide { background: #0e0e10 radial-gradient(70% 60% at 50% 56%, rgba(91, 51, 240, 0.26), transparent 72%); }
.root[data-bright="true"] .backdrop.wide::after { background: linear-gradient(to bottom, rgba(14, 14, 16, 0.42) 0, rgba(14, 14, 16, 0.18) 45%, rgba(14, 14, 16, 0.5) 100%); }
@keyframes push-in { from { scale: 1.05; } }

/*
 * 조명. 판 위로 떨어지는 빛(판 가운데가 밝고 바깥으로 갈수록 어두운 비네트)이 판을 화면의 주인공으로 세우고,
 * 왼쪽 위에서는 상대 쪽의 차가운 은빛이, 오른쪽 아래에서는 내 쪽의 보랏빛이 비스듬히 들어와 대치의 무게를 나눕니다.
 */
.light {
  position: absolute; inset: 0; pointer-events: none;
  background: radial-gradient(calc(var(--tw) * 0.95) calc(var(--th) * 1.6) at calc(var(--tx0) + var(--tw) / 2) calc(var(--ty0) + var(--th) * 0.4),
    rgba(4, 4, 7, 0) 0, rgba(4, 4, 7, 0) 45%, rgba(4, 4, 7, 0.7) 100%);
}
.light::before, .light::after { content: ""; position: absolute; inset: 0; mix-blend-mode: screen; }
.light::before { background: radial-gradient(55% 75% at 0 0, rgba(var(--foe-tint), 0.2), transparent 72%); }
.light::after { background: radial-gradient(55% 75% at 100% 100%, rgba(var(--me-tint), 0.28), transparent 72%); }

/*
 * 판의 틀. 보이는 쟁반 둘레에 테마의 틀 색으로 가는 두 줄 테두리를 두르고, 네 모서리에 장식을 답니다. 위 가장자리 가운데의 마름모에 결과 명판이 걸립니다.
 * 틀 안에는 주사위와 결과 낱말만 놓입니다. 틀 안쪽 바닥에는 테마 색이 아주 옅게 고여 판에 빛이 떨어지는 느낌을 줍니다.
 * 높이 던진 주사위는 틀 위로 솟았다가 틀 안으로 떨어집니다.
 */
.frame {
  position: absolute; left: calc(var(--tx0) - var(--fm)); top: calc(var(--ty0) - var(--fm));
  width: calc(var(--tw) + 2 * var(--fm)); height: calc(var(--th) + 2 * var(--fm)); color: var(--frame);
  border: 1px solid color-mix(in srgb, var(--frame) 62%, transparent); border-radius: 6px;
  background: radial-gradient(60% 70% at 50% 55%, color-mix(in srgb, var(--accent) 12%, transparent), transparent 75%);
  box-shadow: 0 0 0 5px rgba(5, 5, 8, 0.32), 0 30px 60px -30px rgba(0, 0, 0, 0.9);
  animation: frame-in 320ms var(--ease) ${WIPE_COVER_MS + 40}ms both;
}
.frame::before { content: ""; position: absolute; inset: 5px; border: 1px solid color-mix(in srgb, var(--frame) 26%, transparent); border-radius: 3px; }
.frame::after { content: ""; position: absolute; left: 50%; top: -6px; width: 11px; height: 11px; margin-left: -5.5px; rotate: 45deg; background: var(--frame); }
.frame svg { position: absolute; width: 44px; height: 44px; overflow: visible; }
.frame .tl { left: -9px; top: -9px; }
.frame .tr { right: -9px; top: -9px; scale: -1 1; }
.frame .bl { left: -9px; bottom: -9px; scale: 1 -1; }
.frame .br { right: -9px; bottom: -9px; scale: -1 -1; }
@keyframes frame-in { from { opacity: 0; transform: scale(1.025); } }

/* 위아래 필름 띠. 띠가 들어오면서 화면이 영화의 한 장면처럼 좁아집니다. */
.bar { position: absolute; left: 0; right: 0; height: var(--bar); background: #040405; }
.bar.top { top: 0; box-shadow: 0 1px 0 rgba(255, 255, 255, 0.06); animation: bar-top 300ms var(--ease) ${WIPE_COVER_MS - 30}ms both; }
.bar.bottom { bottom: 0; box-shadow: 0 -1px 0 rgba(255, 255, 255, 0.06); animation: bar-bottom 300ms var(--ease) ${WIPE_COVER_MS - 30}ms both; }
@keyframes bar-top { from { transform: translateY(-100%); } }
@keyframes bar-bottom { from { transform: translateY(100%); } }

/*
 * 인물 패널. 정사각형 그림을 비스듬히 잘린 세로 패널에 채우고 키워서 얼굴 쪽(가운데 위)을 크게 잡습니다.
 * 상대 패널은 위 띠 안에서 시작해 띠를 뚫고 내려오고, 내 패널은 아래 띠 안에서 시작해 띠를 뚫고 올라옵니다.
 * 테두리와 빛은 편의 색입니다(상대 은빛, 나 보라). 판 위 주사위 밑의 빛 고리와 같은 색입니다.
 */
.panel {
  position: absolute; width: var(--pw); height: var(--ph); --tint: var(--foe-tint);
  filter: drop-shadow(0 0 18px rgba(var(--tint), 0.32)) drop-shadow(0 24px 30px rgba(0, 0, 0, 0.75));
}
.foe-p { left: var(--px); top: var(--pt); animation: panel-foe 360ms var(--ease) ${WIPE_COVER_MS}ms both; }
.me-p {
  right: var(--px); bottom: var(--pt); --tint: var(--me-tint); animation: panel-me 360ms var(--ease) ${WIPE_COVER_MS + 60}ms both;
  filter: drop-shadow(0 0 22px rgba(var(--tint), 0.5)) drop-shadow(0 24px 30px rgba(0, 0, 0, 0.75));
}
@keyframes panel-foe { from { opacity: 0; transform: translate(-28px, -36px); } }
@keyframes panel-me { from { opacity: 0; transform: translate(28px, 36px); } }
.panel .edge, .panel .card { clip-path: polygon(var(--ps) 0, 100% 0, calc(100% - var(--ps)) 100%, 0 100%); }
.panel .edge { position: absolute; inset: 0; background: rgba(var(--tint), 0.92); }
.panel .card { position: absolute; inset: 3px; aspect-ratio: auto; border-radius: 0; box-shadow: none; background: #16161a; }
.panel .card img { object-position: 50% 22%; transform: scale(1.3); transform-origin: 50% 22%; }
.panel .card svg { left: 18%; top: 24%; width: 64%; height: auto; aspect-ratio: 1; }
.panel .card::after { content: ""; position: absolute; inset: 0; pointer-events: none; }
.foe-p .card::after { background: linear-gradient(155deg, rgba(var(--foe-tint), 0.24) 0, transparent 36%, transparent 60%, rgba(4, 4, 7, 0.55) 100%); }
.me-p .card::after { background: linear-gradient(-25deg, rgba(var(--me-tint), 0.38) 0, transparent 40%, transparent 64%, rgba(4, 4, 7, 0.45) 100%); }

/*
 * 말풍선: 상대의 직전 말은 상대 패널의 오른쪽, 위 띠 바로 아래에 붙고, 내 시도는 내 패널의 왼쪽, 아래 띠 바로 위에 붙습니다.
 * 꼬리가 각자의 패널을 가리킵니다. 색은 제타의 말풍선을 따릅니다.
 */
.say {
  position: absolute; padding: 11px 15px; border-radius: 14px; color: #f1f1f3; line-height: 1.5;
  font-size: clamp(15px, 1.05vw, 18px); box-shadow: 0 14px 30px -14px rgba(0, 0, 0, 0.85);
}
.say[hidden] { display: none; }
.say::before { content: ""; position: absolute; width: 11px; height: 11px; background: inherit; border-radius: 2px; rotate: 45deg; }
.say p { position: relative; margin: 0; display: -webkit-box; -webkit-box-orient: vertical; -webkit-line-clamp: 3; overflow: hidden; word-break: keep-all; overflow-wrap: anywhere; }
/* 별표로 감싼 행동 지문은 별표를 떼고 기울여 보여 줍니다. */
.say em { font-style: italic; color: #e3defc; }
.foe-say {
  left: calc(var(--px) + var(--pw) + 16px); top: calc(var(--bar) + ${SAY_GAP}px);
  max-width: min(440px, calc(var(--vw) - 2 * var(--px) - 2 * var(--pw) - 32px)); background: rgba(35, 35, 37, 0.96);
  transform-origin: 0 0;
}
.foe-say::before { left: -5px; top: 16px; }
/*
 * 두 말은 채팅에서 메시지가 오듯 나타납니다. 말풍선은 처음에 숨어 있다가(wait) 제 패널 쪽에서 살짝 밀려 들어오며 커지고(open),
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
  right: calc(var(--px) + var(--pw) + 16px); bottom: calc(var(--bar) + ${SAY_GAP}px);
  max-width: min(420px, calc(var(--vw) - 2 * var(--px) - 2 * var(--pw) - 32px)); background: rgba(72, 49, 178, 0.96);
  transform-origin: 100% 100%;
}
.me-say::before { right: -5px; bottom: 16px; }
/* 내 시도를 다 쓰면 보낸 것처럼 말풍선의 테두리와 빛이 한 번 밝아졌다 꺼집니다. */
.me-say::after {
  content: ""; position: absolute; inset: -3px; border-radius: 17px; pointer-events: none; opacity: 0;
  background: rgba(196, 182, 255, 0.12);
  box-shadow: 0 0 0 2px rgba(222, 214, 255, 0.95), 0 0 28px 6px rgba(152, 125, 255, 0.85);
}
.me-say[data-flash="true"]::after { animation: me-glow 280ms ease-out both; }
@keyframes me-glow { 0% { opacity: 0; } 28% { opacity: 1; } 100% { opacity: 0; } }

/*
 * 인물이 여럿인 턴(와이드). 마지막에 말한 인물(주인공)이 큰 상대 패널과 말풍선을 갖고, 주사위의 주인도 주인공입니다.
 * 말풍선 맨 앞에는 이름표가 붙습니다. 그 앞에 말한 인물(조연, 최근의 둘까지)의 말은 위 필름 띠 안에 영화 자막처럼 한 줄씩 놓입니다.
 * 한 줄은 작은 얼굴(상대 패널을 줄인 모양), 이름표, 짧은 말이고, 위에서 아래로 말한 순서입니다. 그 아래의 말풍선이 마지막 말이라
 * 위에서 아래로 읽으면 대화가 이어집니다. 줄은 띠와 함께 바로 놓이고, 한 글자씩 써지는 것은 주인공의 말뿐입니다.
 * 줄은 띠 안에만 있어서 판과 말풍선의 자리를 빼앗지 않습니다. 길면 한 줄에서 끊고 말줄임표를 붙입니다.
 */
.cues {
  position: absolute; left: calc(var(--px) + var(--pw) + 16px); right: var(--px); top: 0; bottom: 0;
  display: flex; flex-direction: column; justify-content: center; gap: ${CUE_GAP}px; font-style: normal;
}
/* 제타의 광고나 안내 창이 띠를 덮어 줄을 둘 폭이 남지 않으면 줄을 두지 않습니다(stage-view.ts의 fitCues). */
.cues[data-cramped] { display: none; }
.cue {
  margin: 0; height: ${CUE_ROW}px; min-width: 0; display: flex; align-items: center; gap: 8px; white-space: nowrap;
  font-size: clamp(13px, 0.98vw, 15.5px); line-height: 1.3; color: rgba(255, 255, 255, 0.84);
  animation: cue-in 220ms var(--ease) both; animation-delay: calc(${CUE_AT_MS}ms + var(--i) * ${CUE_STEP_MS}ms);
}
.root[data-roll-enc] .cue { animation-delay: calc(${ENC_CUE_AT_MS}ms + var(--i) * ${CUE_STEP_MS}ms); }
@keyframes cue-in { from { opacity: 0; translate: -10px 0; } }
.cue .card {
  position: relative; flex: none; width: 20px; height: ${CUE_ROW}px; aspect-ratio: auto; border-radius: 0; box-shadow: none;
  background: rgba(var(--foe-tint), 0.62); clip-path: polygon(3px 0, 100% 0, calc(100% - 3px) 100%, 0 100%);
}
.cue .card img, .cue .card svg {
  position: absolute; left: 1.5px; top: 1.5px; width: calc(100% - 3px); height: calc(100% - 3px); background: #16161a;
  object-position: 50% 22%; clip-path: polygon(3px 0, 100% 0, calc(100% - 3px) 100%, 0 100%);
}
.cue .card svg { padding: 3px 1px 0; }
.cue .said { min-width: 0; overflow: hidden; text-overflow: ellipsis; }
/* 이름표: 편의 색(은빛)으로 굵게. 띠의 줄과 주인공의 말풍선에 같은 모양으로 붙습니다. */
.who { flex: none; font-weight: 700; letter-spacing: -0.01em; color: rgb(var(--foe-tint)); }
.foe-say .who {
  display: inline-block; margin-right: 0.5em; padding: 0.05em 0.42em; font-size: 0.8em; vertical-align: 0.08em;
  border-radius: 4px; background: rgba(var(--foe-tint), 0.14); box-shadow: inset 0 0 0 1px rgba(var(--foe-tint), 0.3);
}
/* 말한 인물이 없는 턴(서술만 있는 턴): 말풍선의 글을 기울여 서술로 보입니다. 패널은 사람 윤곽(세상)입니다. */
.foe-say[data-kind="narration"] { background: rgba(24, 24, 28, 0.94); box-shadow: inset 0 0 0 1px rgba(var(--foe-tint), 0.18), 0 14px 30px -14px rgba(0, 0, 0, 0.85); }
.foe-say[data-kind="narration"] p { font-style: italic; color: #dcdae6; }

/*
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

/* 판: 창 가운데의 넓은 판. 3D 그림을 이 크기로 다시 그립니다. 누르는 자리는 창 전체입니다. */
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

/*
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

/*
 * 인카운터에서 시작한 와이드 굴림의 종류 명판. 전환 띠가 걷히기 시작할 때 판 가운데에 결과 명판보다 조금 크게 찍히고,
 * 잠깐 머문 뒤 오른쪽으로 비켜나며 사라집니다. 그 뒤에 상대의 말풍선이 열립니다(stage-view.ts의 ENC_SAY_OPEN_MS).
 */
${plateCss('.enc-stamp')}
.enc-stamp {
  display: none; position: absolute; z-index: 4; margin: 0; --enc: var(--renc);
  left: calc(var(--tx0) + var(--tw) / 2); top: calc(var(--ty0) + var(--th) * 0.42); translate: -50% -50%; rotate: -3deg;
  font-size: calc(var(--word-fs) * 1.1);
}
.root[data-full="true"][data-roll-enc] .enc-stamp { display: inline-block; animation: enc-stamp ${ENC_STAMP_MS}ms cubic-bezier(0.2, 0.8, 0.2, 1) ${ENC_STAMP_AT_MS}ms both; }
.root[data-full="true"][data-roll-enc] .enc-stamp::after { animation: back-in 220ms var(--ease) ${ENC_STAMP_AT_MS + 70}ms both; }
@keyframes enc-stamp {
  0% { opacity: 0; scale: 1.9; rotate: -9deg; transform: translateX(0); }
  30% { opacity: 1; scale: 0.94; rotate: -2deg; }
  45% { scale: 1.04; }
  58%, 76% { opacity: 1; scale: 1; rotate: -3deg; transform: translateX(0); }
  100% { opacity: 0; scale: 1; rotate: -3deg; transform: translateX(1.6em); }
}

@media (prefers-reduced-motion: reduce) {
  .board, .stage, .caption, .backdrop.tall, .scene-m, .foe-m { transition: none; }
  .flash[data-kind], .board[data-nudge], .caption[data-fresh], .hint[data-fresh] { animation: none; }
  .aura, .enc { transition: none; }
  .root[data-enc-level="strong"] .aura::before { animation: none; opacity: 0.8; }
  .root[data-roll-enc] .aura { animation: none; }
  .enc[data-fresh] .tag, .enc[data-fresh] .note, .enc[data-fresh] .enc-skip { animation: none !important; }
  .root .wipe { display: none; }
  .full, .full *, .root[data-full="true"] .board, .root[data-full="true"] .caption *, .root[data-full="true"] .caption *::before, .root[data-full="true"] .caption *::after { animation: none; }
}
`;

/** 전환 띠마다 자리(열릴 때만)와 늦춤을 적습니다. */
function bandRules(selector: string, stagger: number, withTop: boolean): string {
  return Array.from({ length: WIPE_BANDS }, (_, i) =>
    selector + ':nth-child(' + (i + 1) + ') { ' + (withTop ? 'top: calc(100% * ' + i + ' / ' + WIPE_BANDS + '); ' : '') + 'animation-delay: ' + i * stagger + 'ms; }',
  ).join('\n');
}
