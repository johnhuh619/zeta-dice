import { ENCOUNTER_COPY, type EncounterKind } from '../core/encounter';
import { createShadowHost } from '../frame/shadow';

/**
 * 인카운터가 뜨는 순간 화면을 한 번 지나가는 등장 연출입니다. 시안 D의 "장 전환" 묶음을 옮겼습니다.
 * 위아래 띠가 내려오고, 가운데 두 선 사이로 낱말 하나(위기, 대립, 기회)가 떠올랐다 사라집니다.
 *
 * 지키는 것:
 *   - 전체 1.25초이고, 채팅 글을 어둡게 가리는 시간은 0.55초입니다. 그 뒤로는 위아래 띠만 남았다 걷힙니다.
 *   - 클릭을 막지 않습니다(pointer-events: none). 어디든 누르거나 키를 누르면 바로 끝납니다.
 *   - 움직임 줄이기를 켠 사람에게는 보여 주지 않습니다. 판 위의 낱말과 색만 바뀝니다.
 *   - 제타의 광고나 안내 창보다 위로 올라가지 않습니다(판과 같은 z-index).
 */

export const FX_HOST = 'zeta-dice-fx';
export const FX_MS = 1250;

const FX_CSS = `
:host {
  all: initial; position: fixed; inset: 0; z-index: 5; pointer-events: none; overflow: hidden; color-scheme: dark;
  --enc: 152, 125, 255;
}
:host([data-kind="crisis"]) { --enc: 224, 82, 104; }
:host([data-kind="clash"]) { --enc: 226, 164, 69; }
:host([data-kind="chance"]) { --enc: 124, 92, 255; }
* { box-sizing: border-box; }

.dim {
  position: absolute; inset: 0; opacity: 0;
  background: radial-gradient(circle at 50% 50%, rgba(11, 12, 20, 0.72), rgba(11, 12, 20, 0.32));
  animation: dim ${FX_MS}ms ease-in-out forwards;
}
@keyframes dim { 0% { opacity: 0; } 14% { opacity: 1; } 34% { opacity: 0.88; } 44%, 100% { opacity: 0; } }

.bar { position: absolute; left: 0; right: 0; height: 54px; background: #0b0c14; opacity: 0; }
.bar.top { top: 0; border-bottom: 1px solid rgba(216, 220, 235, 0.14); animation: bar-top ${FX_MS}ms cubic-bezier(0.22, 0.85, 0.3, 1) forwards; }
.bar.bottom { bottom: 0; border-top: 1px solid rgba(216, 220, 235, 0.14); animation: bar-bottom ${FX_MS}ms cubic-bezier(0.22, 0.85, 0.3, 1) forwards; }
@keyframes bar-top {
  0% { opacity: 0; transform: translateY(-100%); }
  20%, 70% { opacity: 0.96; transform: translateY(0); }
  100% { opacity: 0; transform: translateY(-100%); }
}
@keyframes bar-bottom {
  0% { opacity: 0; transform: translateY(100%); }
  20%, 70% { opacity: 0.96; transform: translateY(0); }
  100% { opacity: 0; transform: translateY(100%); }
}

.center {
  position: absolute; left: 50%; top: 50%; width: min(76%, 430px); opacity: 0;
  display: flex; flex-direction: column; align-items: center; gap: 10px;
  animation: center ${FX_MS}ms ease-out forwards;
}
@keyframes center {
  0% { opacity: 0; transform: translate(-50%, -46%); }
  15%, 34% { opacity: 1; transform: translate(-50%, -50%); }
  44%, 100% { opacity: 0; transform: translate(-50%, -53%); }
}
.rule {
  width: 100%; height: 1px; transform: scaleX(0.12);
  background: linear-gradient(90deg, transparent, #d8dceb 28%, rgb(var(--enc)) 50%, #d8dceb 72%, transparent);
  animation: rule ${FX_MS}ms ease-out forwards;
}
@keyframes rule { 0% { transform: scaleX(0.12); } 28% { transform: scaleX(1); } 46%, 100% { transform: scaleX(1.1); } }
.motif { display: flex; color: rgb(var(--enc)); opacity: 0.92; }
.word {
  font-family: "AppleMyungjo", "Nanum Myeongjo", "Batang", Georgia, serif;
  font-size: 24px; font-weight: 300; letter-spacing: 0.52em; padding-left: 0.52em; line-height: 1.2;
  color: #f4f6ff; text-shadow: 0 0 22px rgba(var(--enc), 0.6);
}
`;

/** 마름모 책갈피 문양 */
const MOTIF =
  '<svg viewBox="0 0 64 24" width="64" height="24" fill="none" aria-hidden="true">' +
  '<line x1="2" y1="12" x2="22" y2="12" stroke="currentColor" stroke-width="1" stroke-opacity="0.65"/>' +
  '<line x1="42" y1="12" x2="62" y2="12" stroke="currentColor" stroke-width="1" stroke-opacity="0.65"/>' +
  '<polygon points="32,3 40,12 32,21 24,12" stroke="currentColor" stroke-width="1.4"/>' +
  '<polygon points="32,7.5 36.2,12 32,16.5 27.8,12" fill="currentColor"/></svg>';

export class EncounterFx {
  private host: HTMLElement | null = null;
  private timer: ReturnType<typeof setTimeout> | undefined;
  private readonly end = () => this.stop();

  constructor(private readonly doc: Document) {}

  /** 등장 연출을 한 번 보여 줍니다. 이미 지나가는 중이면 처음부터 다시 틉니다. */
  play(kind: EncounterKind): void {
    this.stop();
    const win = this.doc.defaultView;
    if (!win || win.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return;
    const host = createShadowHost(this.doc, FX_HOST, FX_CSS);
    host.dataset.kind = kind;
    host.setAttribute('aria-hidden', 'true');
    const root = this.doc.createElement('div');
    root.innerHTML =
      '<div class="dim"></div><div class="bar top"></div><div class="bar bottom"></div>' +
      '<div class="center"><div class="rule"></div><span class="motif">' + MOTIF + '</span>' +
      '<strong class="word"></strong><div class="rule"></div></div>';
    (root.querySelector('.word') as HTMLElement).textContent = ENCOUNTER_COPY[kind].word;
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
