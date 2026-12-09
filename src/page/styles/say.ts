import { CUE_GAP, CUE_ROW, SAY_GAP } from '../stage-layout';
import { CUE_AT_MS, CUE_STEP_MS, ENC_CUE_AT_MS, ME_FLASH_MS } from '../stage-timing';

/*
 * 말풍선과 조연 줄의 스타일입니다. SayLayer(say-layer.ts)가 다루는 요소를 꾸밉니다.
 * 조각은 stage-styles.ts가 정한 차례대로 이어 붙여 STAGE_CSS 하나가 됩니다. 차례를 바꾸면 같은 우선순위의 규칙끼리 이기는 쪽이 달라질 수 있습니다.
 */

/** 전체 화면의 말풍선, 조연 줄, 이름표입니다. */
export const SAY_CSS = `/*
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
.me-say[data-flash="true"]::after { animation: me-glow ${ME_FLASH_MS}ms ease-out both; }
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

`;
