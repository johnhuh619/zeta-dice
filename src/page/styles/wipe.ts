import { WIPE_BANDS, WIPE_IN_MS, WIPE_OUT_MS, WIPE_OUT_STAGGER, WIPE_STAGGER } from '../stage-timing';

/*
 * 전체 화면 전환 띠의 스타일입니다.
 * 조각은 stage-styles.ts가 정한 차례대로 이어 붙여 STAGE_CSS 하나가 됩니다. 차례를 바꾸면 같은 우선순위의 규칙끼리 이기는 쪽이 달라질 수 있습니다.
 */

/** 전체 화면을 열고 닫는 사선 띠 전환입니다. */
export const WIPE_CSS = `/* ---------- 전체 화면: 필름 띠, 왼쪽 위의 상대 패널과 상대의 말, 틀을 두른 가운데 판, 오른쪽 아래의 내 패널과 내 시도 ---------- */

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

`;

/** 전환 띠마다 자리(열릴 때만)와 늦춤을 적습니다. */
function bandRules(selector: string, stagger: number, withTop: boolean): string {
  return Array.from({ length: WIPE_BANDS }, (_, i) =>
    selector + ':nth-child(' + (i + 1) + ') { ' + (withTop ? 'top: calc(100% * ' + i + ' / ' + WIPE_BANDS + '); ' : '') + 'animation-delay: ' + i * stagger + 'ms; }',
  ).join('\n');
}
