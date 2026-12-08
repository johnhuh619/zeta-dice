import { closeIcon } from './icons';
import { PANEL_CSS } from './panel-styles';
import { renderView, type PanelView } from './panel-view';
import { createShadowHost } from './shadow';
import { applyTheme } from './theme';
import { OURS } from '../zeta/selectors';

export type PanelAction = 'close' | 'roll' | 'toggle-bet' | 'reinsert' | 'ask-drop' | 'cancel-drop' | 'drop';

/**
 * 굴림 연출에서 숫자를 바꾸는 간격(ms). 점점 느려지며 합은 0.72초입니다.
 * 뒤이은 1과 12의 연출(0.34초)까지 더해 1.2초 안에 끝나야 합니다(PRD FR-3).
 */
const ROLL_TICKS = [40, 40, 45, 50, 55, 65, 80, 95, 115, 135];

/** 패널 머리의 기본 글. 굴리기 전 화면은 이 자리에 성공과 실패의 확률을 보여 줍니다. */
const PANEL_TITLE = '운명의 주사위';

/**
 * 입력 영역 바로 위에 뜨는 굴림 패널입니다. 무엇을 보여 줄지는 dice-app.ts가 정하고,
 * 이 파일은 그리기와 연출만 맡습니다.
 */
export class RollPanel {
  readonly host: HTMLElement;
  private readonly title: HTMLElement;
  private readonly main: HTMLElement;
  private readonly foot: HTMLElement;
  private readonly live: HTMLElement;
  private last: { title: string; main: string; foot: string } = { title: '', main: '', foot: '' };

  constructor(doc: Document, onAction: (action: PanelAction) => void) {
    this.host = createShadowHost(doc, OURS.panelHost, PANEL_CSS);
    const root = this.host.shadowRoot as ShadowRoot;
    const panel = doc.createElement('section');
    panel.className = 'panel';
    panel.setAttribute('role', 'dialog');
    panel.setAttribute('aria-label', '운명의 주사위');
    panel.innerHTML =
      `<header><h2 class="title">${PANEL_TITLE}</h2>` +
      `<button type="button" class="icon-btn" data-action="close" aria-label="닫기">${closeIcon()}</button></header>` +
      `<div class="main"></div><div class="foot"></div><div class="sr" role="status" aria-live="polite"></div>`;
    root.append(panel);
    this.title = panel.querySelector('.title') as HTMLElement;
    this.main = panel.querySelector('.main') as HTMLElement;
    this.foot = panel.querySelector('.foot') as HTMLElement;
    this.live = panel.querySelector('.sr') as HTMLElement;
    panel.addEventListener('click', (event) => {
      const button = (event.target as Element).closest<HTMLButtonElement>('button[data-action]');
      if (button && !button.disabled) onAction(button.dataset.action as PanelAction);
    });
  }

  get isOpen(): boolean {
    return this.host.isConnected;
  }

  /** 입력 영역이 다시 그려졌으면 새 입력 영역으로 옮겨 붙입니다. */
  mount(dock: Element): void {
    if (this.host.parentElement === dock) return;
    dock.append(this.host);
    applyTheme(this.host);
  }

  unmount(): void {
    this.host.remove();
    // 그려 둔 내용도 함께 비웁니다. last만 비우면 다음에 같은 문자열(예: 빈 foot)을 그릴 때
    // "바뀐 것 없음"으로 판단해, 지난 결과의 문구와 버튼이 그대로 남습니다.
    this.main.innerHTML = '';
    this.foot.innerHTML = '';
    this.title.textContent = PANEL_TITLE;
    this.last = { title: '', main: '', foot: '' };
    this.live.textContent = '';
  }

  /** 바뀐 부분만 다시 그립니다. 결과의 눈이 그대로면 연출도 다시 돌지 않습니다. */
  render(view: PanelView): void {
    const rendered = renderView(view);
    const parts = { title: rendered.title ?? PANEL_TITLE, main: rendered.main, foot: rendered.foot };
    if (parts.title !== this.last.title) this.title.innerHTML = parts.title;
    if (parts.main !== this.last.main) {
      this.main.innerHTML = parts.main;
      this.main.querySelectorAll<HTMLElement>('[data-width]').forEach((bar) => {
        bar.style.width = `${bar.dataset.width}%`;
      });
    }
    if (parts.foot !== this.last.foot) this.foot.innerHTML = parts.foot;
    this.last = parts;
  }

  focusFirstAction(): void {
    this.host.shadowRoot
      ?.querySelector<HTMLElement>('.roll, [data-action="reinsert"], [data-action="ask-drop"], [data-action="close"]')
      ?.focus({ preventScroll: true });
  }

  announce(text: string): void {
    this.live.textContent = text;
  }

  /**
   * 주사위를 굴리는 연출입니다. 숫자가 점점 느리게 바뀌다가 멈춥니다. 연출을 줄이는 설정이면 건너뜁니다.
   * 운을 건 굴림(second가 있음)은 주사위 두 개가 함께 돕니다.
   */
  async playRoll(roll: { final: number; second?: number }, reducedMotion: boolean): Promise<void> {
    if (reducedMotion) return;
    this.render({ kind: 'rolling', dice: roll.second === undefined ? 1 : 2 });
    const numbers = [...this.main.querySelectorAll('.die b')];
    let shown = roll.final;
    let due = performance.now();
    for (const delay of ROLL_TICKS) {
      shown = ((shown + 4 + Math.floor(Math.random() * 6)) % 12) + 1;
      numbers.forEach((number, i) => {
        number.textContent = String(((shown + i * 5 - 1) % 12) + 1);
      });
      // 타이머가 늦어도 전체 길이가 늘지 않도록, 정해 둔 시각까지 남은 만큼만 기다립니다.
      due += delay;
      await new Promise((resolve) => setTimeout(resolve, Math.max(0, due - performance.now())));
    }
  }
}
