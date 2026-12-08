import { answerById } from '../core/dice';
import type { AnswerId } from '../core/dice-table';
import type { PendingRoll } from '../core/room-state';
import { dieFace } from './icons';
import type { ResultStatus } from './panel-view';
import { createShadowHost } from './shadow';
import { applyTheme } from './theme';
import { OURS } from '../zeta/selectors';

/**
 * 입력창 바로 위에 놓이는 한 줄 띠입니다. 여백의 주사위 판이 굴림을 보여 준 뒤에는
 * 결과 패널을 띄우지 않고 이 띠만 둡니다. 띠에는 두 눈(상대 대 나)과 등급, 지문을 붙였다는 안내, 동작 하나가 있습니다.
 * 높이는 36px이고, 메시지를 보내거나 판정을 내려놓을 때까지 남아 있습니다.
 * 띠를 누르면 자세한 결과 패널이 열립니다.
 *
 * 띠는 채팅 위에 떠 있지 않고 입력 영역 안의 한 줄로 들어갑니다. 실제 제타에서는 입력 영역 바로 위에
 * 마지막 답변의 동작 버튼(신고, 수정, 다시 생성)이 있어서, 띠를 띄우면 그 버튼들을 가리기 때문입니다.
 * 입력 영역(chat-bottom-dock)은 세로로 쌓는 flex 상자이므로 order로 입력 상자 위에 놓습니다.
 */

/** details: 띠를 눌러 결과 패널 열기 · ask-drop: 판정 내려놓기(패널에서 한 번 더 확인) · reinsert: 지문 다시 붙이기 */
export type StripAction = 'details' | 'ask-drop' | 'reinsert';

export interface StripParts {
  /** 내 쪽에서 쓰인 눈 */
  eyes: string;
  /** 상대 쪽에서 쓰인 눈. 예전 규칙(혼자 굴림)의 판정이면 null입니다. */
  foeEyes: string | null;
  name: string;
  tier: AnswerId;
  text: string;
  action: { id: Exclude<StripAction, 'details'>; label: string } | null;
}

const TEXT: Record<ResultStatus, string> = {
  inserting: '지문을 붙이고 있어요',
  inserted: '지문을 붙였어요',
  present: '지문을 붙였어요',
  missing: '지문이 지워졌어요',
  blocked: '지금은 입력할 수 없어요',
  copied: '지문을 붙이지 못했어요',
  manual: '지문을 붙이지 못했어요',
};

/** 띠에 보일 글과 동작을 정합니다. 지문의 상태에 따라 동작이 하나만 붙습니다. */
export function stripParts(pending: PendingRoll, status: ResultStatus): StripParts {
  const answer = answerById(pending.answerId);
  const action: StripParts['action'] =
    status === 'inserted' || status === 'present'
      ? { id: 'ask-drop', label: '내려놓기' }
      : status === 'missing' || status === 'copied' || status === 'manual'
        ? { id: 'reinsert', label: '다시 붙이기' }
        : null;
  const foeEyes = pending.foe && pending.foeFinal !== undefined ? String(pending.foeFinal) : null;
  return { eyes: String(pending.final), foeEyes, name: answer.name, tier: answer.id, text: TEXT[status], action };
}

const STRIP_CSS = `
:host {
  all: initial;
  order: -1; display: flex; justify-content: flex-end; padding: 2px 8px 0; pointer-events: none;
  font-family: var(--zd-font, -apple-system, BlinkMacSystemFont, "Apple SD Gothic Neo", "Pretendard", sans-serif);
  --muted: rgba(255, 255, 255, 0.6);
  --hover: rgba(255, 255, 255, 0.08);
  --rest: 0 0 0 1px rgba(255, 255, 255, 0.06), 0 1px 3px rgba(0, 0, 0, 0.3), 0 8px 20px rgba(0, 0, 0, 0.35);
}
* { box-sizing: border-box; }
.strip {
  pointer-events: auto; display: inline-flex; align-items: center; gap: 2px; max-width: 100%; height: 36px;
  padding: 0 4px; border-radius: 12px; background: var(--zd-surface, #232325); color: #fff;
  box-shadow: var(--rest); font-size: 13px; line-height: 1; white-space: nowrap;
  animation: strip-in 160ms cubic-bezier(0.2, 0.8, 0.2, 1);
}
@keyframes strip-in { from { opacity: 0; transform: translateY(4px); } }
/* 판정이 걸려 있는데 판을 다시 누르면 한 번 밝아져, 먼저 이 메시지를 보내야 한다는 것을 알립니다. */
.strip[data-flash="true"] { animation: strip-flash 460ms ease-out; }
@keyframes strip-flash {
  0%, 100% { box-shadow: var(--rest); }
  25% { box-shadow: 0 0 0 2px var(--zd-accent, #5B33F0), 0 8px 20px rgba(0, 0, 0, 0.35); }
}
button { font: inherit; color: inherit; cursor: pointer; border: 0; background: transparent; padding: 0; }
button:focus-visible { outline: 2px solid var(--zd-accent, #5B33F0); outline-offset: 1px; }
.body {
  display: inline-flex; align-items: center; gap: 8px; min-width: 0; height: 28px; padding: 0 8px 0 4px;
  border-radius: 8px; transition: background-color 120ms ease-out;
}
.body:hover { background: var(--hover); }
.die { position: relative; flex: none; width: 24px; height: 24px; color: var(--zd-accent, #5B33F0); }
.die svg { position: absolute; inset: 0; width: 100%; height: 100%; }
.die b {
  position: absolute; inset: 0; display: grid; place-items: center; padding-top: 2px;
  font-size: 11.5px; font-weight: 700; color: #fff; font-variant-numeric: tabular-nums; letter-spacing: -0.03em;
}
/* 두 눈을 "상대 대 나"로 붙여 둡니다. 상대의 주사위는 강조색 대신 무채색입니다. */
.pair { display: inline-flex; align-items: center; gap: 4px; }
.vs { color: var(--muted); font-size: 12px; }
.die[data-side="foe"] { color: rgba(255, 255, 255, 0.22); }
/* 대실패는 패널의 결과 화면처럼 내 주사위가 어두운 면으로 보입니다. */
.strip[data-tier="no-and"] .die[data-side="me"] { color: rgba(255, 255, 255, 0.16); }
.strip[data-tier="no-and"] .die[data-side="me"] b { color: rgba(255, 255, 255, 0.85); }
.name { font-weight: 650; letter-spacing: -0.01em; }
.text { min-width: 0; overflow: hidden; text-overflow: ellipsis; color: var(--muted); }
.text::before { content: "·"; margin-right: 8px; color: rgba(255, 255, 255, 0.3); }
.act {
  flex: none; height: 28px; padding: 0 10px; border-radius: 8px; color: var(--muted); font-size: 12.5px;
  transition: background-color 120ms ease-out, color 120ms ease-out;
}
.act:hover { background: var(--hover); color: #fff; }
.act[data-action="reinsert"] { background: rgba(255, 255, 255, 0.1); color: #fff; }
.act[data-action="reinsert"]:hover { background: rgba(255, 255, 255, 0.16); }
.sr {
  position: absolute; width: 1px; height: 1px; margin: -1px; overflow: hidden;
  clip: rect(0 0 0 0); clip-path: inset(50%); white-space: nowrap;
}
@media (prefers-reduced-motion: reduce) {
  .strip, .strip[data-flash="true"] { animation: none; }
  .body, .act { transition: none; }
}
`;

export class ResultStrip {
  readonly host: HTMLElement;
  private readonly strip: HTMLElement;
  private readonly live: HTMLElement;
  private last = '';

  constructor(doc: Document, onAction: (action: StripAction) => void) {
    this.host = createShadowHost(doc, OURS.stripHost, STRIP_CSS);
    const root = this.host.shadowRoot as ShadowRoot;
    this.strip = doc.createElement('div');
    this.strip.className = 'strip';
    this.live = doc.createElement('div');
    this.live.className = 'sr';
    this.live.setAttribute('role', 'status');
    this.live.setAttribute('aria-live', 'polite');
    root.append(this.strip, this.live);
    this.strip.addEventListener('click', (event) => {
      const button = (event.target as Element).closest<HTMLButtonElement>('button[data-action]');
      if (button) onAction(button.dataset.action as StripAction);
    });
  }

  get isShown(): boolean {
    return this.host.isConnected;
  }

  /** 입력 영역이 다시 그려졌으면 새 입력 영역으로 옮겨 붙입니다. */
  mount(dock: Element): void {
    if (this.host.parentElement === dock) return;
    dock.append(this.host);
    applyTheme(this.host);
  }

  unmount(): void {
    if (!this.host.isConnected && this.last === '') return;
    this.host.remove();
    this.strip.innerHTML = '';
    delete this.strip.dataset.flash;
    this.live.textContent = '';
    this.last = '';
  }

  /** 바뀐 것이 있을 때만 다시 그립니다. */
  render(pending: PendingRoll, status: ResultStatus): void {
    const parts = stripParts(pending, status);
    const key = JSON.stringify(parts);
    if (key === this.last) return;
    this.last = key;
    this.strip.dataset.tier = parts.tier;
    const die = (side: 'foe' | 'me', eyes: string) => `<span class="die" data-side="${side}">${dieFace()}<b>${eyes}</b></span>`;
    const dice = parts.foeEyes === null
      ? die('me', parts.eyes)
      : `<span class="pair">${die('foe', parts.foeEyes)}<span class="vs">대</span>${die('me', parts.eyes)}</span>`;
    const said = parts.foeEyes === null ? `주사위 ${parts.eyes}` : `상대 ${parts.foeEyes} 대 나 ${parts.eyes}`;
    this.strip.innerHTML =
      `<button type="button" class="body" data-action="details" title="판정 자세히 보기" ` +
      `aria-label="${said}, ${parts.name}. ${parts.text}. 눌러서 자세히 보기">` +
      dice +
      `<span class="name">${parts.name}</span><span class="text">${parts.text}</span></button>` +
      (parts.action
        ? `<button type="button" class="act" data-action="${parts.action.id}">${parts.action.label}</button>`
        : '');
  }

  /** 한 번 밝아집니다. */
  flash(): void {
    delete this.strip.dataset.flash;
    void this.strip.offsetWidth;
    this.strip.dataset.flash = 'true';
  }

  announce(text: string): void {
    this.live.textContent = text;
  }
}
