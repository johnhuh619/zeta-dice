import type { EncounterKind } from '../core/encounter-kinds';
import { encounterVars } from '../core/encounter-colors';
import { prefersReducedMotion } from '../ui/motion';
import { createShadowHost } from '../ui/shadow';
import { fillPlate, plateCss } from './encounter-plate';
import { FX_COVER_MS, FX_MS } from './stage-timing';

/**
 * 인카운터가 뜨는 순간 화면을 한 번 지나가는 등장 연출입니다. 와이드 화면의 전환과 결과 명판과 같은 문법을 씁니다.
 * 위아래 가장자리에 사선 띠가 빠르게 스치며 검은 띠가 들어오고, 가운데에 기울어진 띠가 그어지며
 * 그 위에 종류의 색 명판이 낱말 하나(위기, 대립, 기회)를 찍었다가 옆으로 비켜납니다. 그 뒤로는 위아래 띠만 남았다 같은 방향으로 빠져나갑니다.
 *
 * 지키는 것:
 *   - 전체 1.25초이고, 채팅 글을 어둡게 가리는 시간(어둠, 가운데 띠, 명판)은 0.55초입니다.
 *     두 시간(FX_MS, FX_COVER_MS)은 stage-timing.ts에 있고, 프레임이 건너뛰기를 알리는 창도 같은 길이에서 나옵니다(contract/timing.ts).
 *   - 클릭을 막지 않습니다(pointer-events: none). 어디든 누르거나 키를 누르면 바로 끝납니다.
 *   - 움직임 줄이기를 켠 사람에게는 보여 주지 않습니다. 판 위의 명판과 색만 바뀝니다.
 *   - 제타의 광고나 안내 창보다 위로 올라가지 않습니다(판과 같은 z-index).
 */

export const FX_HOST = 'zeta-dice-fx';

/** 전체 시간 가운데 ms가 차지하는 자리(%) */
const at = (ms: number) => Math.round((ms / FX_MS) * 1000) / 10 + '%';

const FX_CSS = `
:host {
  all: initial; position: fixed; inset: 0; z-index: 5; pointer-events: none; overflow: hidden; color-scheme: dark;
  --enc: 224, 82, 104; --fs: clamp(40px, 8vh, 76px); --edge: clamp(30px, 6.5vh, 58px);
}
${encounterVars((kind) => ':host([data-kind="' + kind + '"])', '--enc')}
* { box-sizing: border-box; }

.dim {
  position: absolute; inset: 0; opacity: 0;
  background: radial-gradient(70% 60% at 50% 50%, rgba(8, 8, 12, 0.78), rgba(8, 8, 12, 0.4));
  animation: dim ${FX_MS}ms linear forwards;
}
@keyframes dim { 0% { opacity: 0; } ${at(90)} { opacity: 1; } ${at(400)} { opacity: 0.9; } ${at(FX_COVER_MS)}, 100% { opacity: 0; } }

/* 위아래 가장자리. 검은 사선 띠가 들어와 머물다 같은 방향으로 빠져나가고, 종류 색의 가는 띠 둘이 그 안쪽을 빠르게 스칩니다. */
.edge { position: absolute; left: 0; right: 0; height: calc(var(--edge) + 24px); --dir: 1; }
.edge.top { top: 0; }
.edge.bottom { bottom: 0; --dir: -1; }
.edge i { position: absolute; left: -20%; width: 140%; transform: skewX(-24deg); }
.edge .bar { height: var(--edge); background: #07070a; animation: bar ${FX_MS}ms cubic-bezier(0.55, 0, 0.3, 1) both; }
.top .bar { top: 0; box-shadow: inset 0 -3px 0 rgb(var(--enc)); }
.bottom .bar { bottom: 0; box-shadow: inset 0 3px 0 rgb(var(--enc)); }
@keyframes bar {
  0% { translate: calc(var(--dir) * -105%) 0; }
  ${at(200)}, ${at(880)} { translate: 0 0; }
  100% { translate: calc(var(--dir) * 105%) 0; }
}
.edge .slash { width: 70%; background: rgb(var(--enc)); animation: slash 440ms cubic-bezier(0.3, 0.6, 0.3, 1) both; }
.top .s1 { top: calc(var(--edge) + 6px); height: 6px; }
.top .s2 { top: calc(var(--edge) + 17px); height: 2px; animation-delay: 50ms; }
.bottom .s1 { bottom: calc(var(--edge) + 6px); height: 6px; animation-delay: 30ms; }
.bottom .s2 { bottom: calc(var(--edge) + 17px); height: 2px; animation-delay: 80ms; }
@keyframes slash { 0% { translate: calc(var(--dir) * -110%) 0; opacity: 1; } 80% { opacity: 1; } 100% { translate: calc(var(--dir) * 150%) 0; opacity: 0; } }

/* 가운데 띠: 명판 뒤로 화면을 가로지르는 기울어진 검은 띠. 왼쪽에서 그어지고 오른쪽으로 걷힙니다. */
.cut {
  position: absolute; left: -5%; width: 110%; top: 50%; height: calc(var(--fs) * 2); margin-top: calc(var(--fs) * -1);
  background: rgba(7, 7, 10, 0.9); box-shadow: inset 0 2px 0 rgba(var(--enc), 0.9), inset 0 -2px 0 rgba(var(--enc), 0.9);
  rotate: -3deg; animation: cut ${FX_MS}ms cubic-bezier(0.2, 0.8, 0.2, 1) both;
}
@keyframes cut {
  0% { transform: scaleX(0); transform-origin: 0 50%; }
  ${at(140)} { transform: scaleX(1); transform-origin: 0 50%; }
  ${at(420)} { transform: scaleX(1); transform-origin: 100% 50%; }
  ${at(FX_COVER_MS)}, 100% { transform: scaleX(0); transform-origin: 100% 50%; }
}

${plateCss('.plate')}
.plate {
  position: absolute; left: 50%; top: 50%; translate: -50% -50%; font-size: var(--fs); rotate: -3deg;
  animation: plate ${FX_MS}ms cubic-bezier(0.2, 0.8, 0.2, 1) both;
}
.plate::after { animation: back ${FX_MS}ms ease-out both; }
@keyframes plate {
  0%, ${at(60)} { opacity: 0; scale: 1.9; rotate: -9deg; transform: translateX(0); }
  ${at(160)} { opacity: 1; scale: 0.94; rotate: -2deg; }
  ${at(230)} { scale: 1.04; }
  ${at(290)}, ${at(420)} { opacity: 1; scale: 1; rotate: -3deg; transform: translateX(0); }
  ${at(FX_COVER_MS - 20)}, 100% { opacity: 0; scale: 1; rotate: -3deg; transform: translateX(1.4em); }
}
@keyframes back { 0%, ${at(140)} { opacity: 0; translate: -0.24em -0.2em; } ${at(260)} { opacity: 1; translate: 0.16em 0.16em; } }
`;

export class EncounterFx {
  private host: HTMLElement | null = null;
  private timer: ReturnType<typeof setTimeout> | undefined;
  private readonly end = () => this.stop();

  constructor(private readonly doc: Document) {}

  /** 등장 연출을 한 번 보여 줍니다. 이미 지나가는 중이면 처음부터 다시 틉니다. */
  play(kind: EncounterKind): void {
    this.stop();
    const win = this.doc.defaultView;
    if (!win || prefersReducedMotion(win)) return;
    const host = createShadowHost(this.doc, FX_HOST, FX_CSS);
    host.dataset.kind = kind;
    host.setAttribute('aria-hidden', 'true');
    const root = this.doc.createElement('div');
    root.innerHTML =
      '<div class="dim"></div>' +
      '<div class="edge top"><i class="bar"></i><i class="slash s1"></i><i class="slash s2"></i></div>' +
      '<div class="edge bottom"><i class="bar"></i><i class="slash s1"></i><i class="slash s2"></i></div>' +
      '<div class="cut"></div><strong class="plate"></strong>';
    fillPlate(root.querySelector('.plate') as HTMLElement, kind);
    (host.shadowRoot as ShadowRoot).append(...root.childNodes);
    this.doc.documentElement.append(host);
    this.host = host;
    this.timer = setTimeout(this.end, FX_MS + 60);
    win.addEventListener('pointerdown', this.end, true);
    win.addEventListener('keydown', this.end, true);
  }

  /** 남은 연출을 건너뜁니다. */
  stop(): void {
    clearTimeout(this.timer);
    const win = this.doc.defaultView;
    win?.removeEventListener('pointerdown', this.end, true);
    win?.removeEventListener('keydown', this.end, true);
    this.host?.remove();
    this.host = null;
  }
}
