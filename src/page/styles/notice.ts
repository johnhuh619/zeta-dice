import { encounterVars } from '../../core/encounter-colors';
import { plateCss } from '../encounter-plate';
import { CAPTION_ROOM, HUD_HEIGHT } from '../stage-layout';
import { ENC_CHIP_NOTE_AT_MS, ENC_CHIP_SLAM_AT_MS, ENC_GLOW_MS, ENC_STAMP_AT_MS, ENC_STAMP_MS } from '../stage-timing';

/*
 * 판 위 안내와 인카운터 표시의 스타일입니다. BoardNotice(board-notice.ts)가 다루는 요소를 꾸밉니다.
 * 조각은 stage-styles.ts가 정한 차례대로 이어 붙여 STAGE_CSS 하나가 됩니다. 차례를 바꾸면 같은 우선순위의 규칙끼리 이기는 쪽이 달라질 수 있습니다.
 */

/** 판 위의 한 줄 안내(.hint)와 "눌러서 굴리기"(.coach)입니다. */
export const HINT_CSS = `/* 굴릴 수 없을 때 판을 누르면 판 바로 위에 잠깐 보이는 안내. 누른 자리에서 이유를 알려 줍니다. */
.hint, .coach {
  position: absolute; left: calc(var(--bx) + 6px); bottom: calc(${HUD_HEIGHT}px + var(--h) + 6px); margin: 0;
  height: ${CAPTION_ROOM - 10}px; display: flex; align-items: center; white-space: nowrap;
  font-size: 13px; font-weight: 600; letter-spacing: -0.01em; color: rgba(255, 255, 255, 0.88);
}
.hint[hidden], .coach[hidden] { display: none; }
.hint[data-fresh="true"] { animation: caption-in 180ms var(--ease); }
/* 이 브라우저에서 처음 굴리기 전까지만 보이는 한 줄. 판을 누를 수 있다는 것을 알려 줍니다. */
.coach { font-size: 12.5px; font-weight: 500; color: rgba(255, 255, 255, 0.6); }

`;

/** 인카운터의 판 모서리 장식(.aura), 판 위 명판(.enc), 넘기기 단추입니다. */
export const ENCOUNTER_CSS = `/*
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
.enc[data-fresh="true"][data-fx="true"] .tag { animation: tag-slam 360ms cubic-bezier(0.2, 0.8, 0.2, 1) ${ENC_CHIP_SLAM_AT_MS}ms backwards; }
.enc[data-fresh="true"][data-fx="true"] .note, .enc[data-fresh="true"][data-fx="true"] .enc-skip { animation-delay: ${ENC_CHIP_NOTE_AT_MS}ms; }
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

`;

/** 인카운터에서 시작한 굴림의 와이드 도입 명판입니다. */
export const ENC_STAMP_CSS = `/*
 * 인카운터에서 시작한 와이드 굴림의 종류 명판. 전환 띠가 걷히기 시작할 때 판 가운데에 결과 명판보다 조금 크게 찍히고,
 * 잠깐 머문 뒤 오른쪽으로 비켜나며 사라집니다. 그 뒤에 상대의 말풍선이 열립니다(stage-timing.ts의 ENC_SAY_OPEN_MS).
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

`;
