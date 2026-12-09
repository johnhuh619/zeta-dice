import { CARD_TOP } from '../stage-layout';
import { BARS_AT_MS, FOE_PANEL_AT_MS, FRAME_AT_MS, ME_PANEL_AT_MS, PANEL_IN_MS, WIPE_COVER_MS } from '../stage-timing';

/*
 * 장면(배경과 인물 그림)의 스타일입니다. SceneLook(scene-look.ts)이 입히는 요소를 꾸밉니다.
 * 조각은 stage-styles.ts가 정한 차례대로 이어 붙여 STAGE_CSS 하나가 됩니다. 차례를 바꾸면 같은 우선순위의 규칙끼리 이기는 쪽이 달라질 수 있습니다.
 */

/** 여백의 장면입니다. 세로 배경, 인물 그림 틀(.card), 상대 그림과 조연 얼굴, 상대의 눈을 둡니다. */
export const MARGIN_SCENE_CSS = `/* ---------- 여백의 장면: 세로 배경과 상대 그림 ---------- */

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

`;

/** 전체 화면의 장면입니다. 가로 배경, 빛, 판 틀, 필름 띠, 두 인물 패널을 둡니다. */
export const WIDE_SCENE_CSS = `/* 장면과 판은 띠가 다 덮은 뒤에 드러납니다. 그 전에는 채팅 화면 위로 띠만 지나갑니다. */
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
  animation: frame-in 320ms var(--ease) ${FRAME_AT_MS}ms both;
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
.bar.top { top: 0; box-shadow: 0 1px 0 rgba(255, 255, 255, 0.06); animation: bar-top 300ms var(--ease) ${BARS_AT_MS}ms both; }
.bar.bottom { bottom: 0; box-shadow: 0 -1px 0 rgba(255, 255, 255, 0.06); animation: bar-bottom 300ms var(--ease) ${BARS_AT_MS}ms both; }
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
.foe-p { left: var(--px); top: var(--pt); animation: panel-foe ${PANEL_IN_MS}ms var(--ease) ${FOE_PANEL_AT_MS}ms both; }
.me-p {
  right: var(--px); bottom: var(--pt); --tint: var(--me-tint); animation: panel-me ${PANEL_IN_MS}ms var(--ease) ${ME_PANEL_AT_MS}ms both;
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

`;
