/**
 * 굴림 패널의 스타일입니다. 제타의 어두운 화면에 맞춥니다.
 * 색은 theme.ts가 제타 화면에서 읽어 --zd-* 변수로 넘기고, 못 읽으면 아래 기본값을 씁니다.
 * 강조색(--zd-accent)은 "굴리기" 버튼과 결과의 눈에만 씁니다.
 */
export const PANEL_CSS = `
:host {
  all: initial;
  position: absolute; left: 8px; right: 8px; bottom: calc(100% + 4px);
  display: flex; justify-content: flex-end; pointer-events: none; z-index: 1;
  font-family: var(--zd-font, -apple-system, BlinkMacSystemFont, "Apple SD Gothic Neo", "Pretendard", sans-serif);
  --text: #fff;
  --muted: rgba(255, 255, 255, 0.6);
  --line: rgba(255, 255, 255, 0.08);
}
* { box-sizing: border-box; }
p, h2, ol { margin: 0; }

.panel {
  pointer-events: auto; width: min(100%, 360px); max-height: min(72vh, 480px); overflow: auto;
  padding: 12px 14px 14px; border-radius: 18px;
  background: var(--zd-surface, #232325); color: var(--text);
  box-shadow: 0 0 0 1px rgba(255, 255, 255, 0.06), 0 2px 6px rgba(0, 0, 0, 0.3), 0 16px 40px rgba(0, 0, 0, 0.45);
  transform-origin: bottom right;
  animation: panel-in 160ms cubic-bezier(0.2, 0.8, 0.2, 1);
  font-size: 13px; line-height: 1.45; word-break: keep-all; overflow-wrap: anywhere;
}
@keyframes panel-in { from { opacity: 0; transform: translateY(6px) scale(0.98); } }

header { display: flex; align-items: center; justify-content: space-between; margin-bottom: 8px; }
.title { font-size: 14px; font-weight: 600; letter-spacing: -0.01em; }
button { font: inherit; color: inherit; cursor: pointer; }
button:focus-visible { outline: 2px solid var(--zd-accent, #5B33F0); outline-offset: 2px; }
button:disabled { cursor: default; opacity: 0.4; }
.icon-btn {
  width: 28px; height: 28px; display: grid; place-items: center; border: 0; border-radius: 8px;
  background: transparent; color: var(--muted); transition: background-color 120ms ease-out, color 120ms ease-out;
}
.icon-btn:hover { background: var(--line); color: var(--text); }
.icon-btn svg { width: 16px; height: 16px; }

.odds { list-style: none; padding: 0; display: grid; gap: 1px; }
.odds li {
  display: grid; grid-template-columns: minmax(0, 1fr) 36px 56px 34px; align-items: center; gap: 8px;
  padding: 5px 4px; border-radius: 8px;
}
.odds .name { white-space: nowrap; }
.odds .faces, .odds .pct { text-align: right; font-variant-numeric: tabular-nums; }
.odds .faces { color: var(--muted); font-size: 12px; }
.odds .bar { height: 4px; border-radius: 2px; background: var(--line); overflow: hidden; }
.odds .bar i { display: block; height: 100%; background: rgba(255, 255, 255, 0.5); transition: width 200ms ease-out; }
.odds li[data-zero] { color: var(--muted); }
.odds li[data-changed] .pct { font-weight: 700; }

.luck {
  display: flex; align-items: center; justify-content: space-between; gap: 8px;
  margin-top: 10px; padding-top: 10px; border-top: 1px solid var(--line);
}
.luck-count { display: flex; align-items: center; gap: 8px; }
.luck-count .label { color: var(--muted); }
.pips { display: inline-flex; gap: 3px; color: rgba(255, 255, 255, 0.85); }
.pip { width: 13px; height: 13px; }
.pip[data-spent] { opacity: 0.35; }
/* 액운 안내. 운으로 씻으면 흐리게 보입니다. */
.curse { margin-top: 10px; font-size: 12.5px; font-weight: 600; }
.curse[data-lifted="true"] { color: var(--muted); font-weight: 400; }
.bet {
  height: 30px; padding: 0 12px; border-radius: 999px; border: 1px solid rgba(255, 255, 255, 0.14);
  background: transparent; font-size: 12.5px; transition: background-color 120ms ease-out, border-color 120ms ease-out;
}
.bet:hover:not(:disabled) { background: var(--line); }
.bet[aria-pressed="true"] { background: rgba(255, 255, 255, 0.14); border-color: transparent; }

.roll {
  width: 100%; height: 42px; margin-top: 12px; border: 0; border-radius: 999px;
  background: var(--zd-accent, #5B33F0); color: #fff; font-size: 14px; font-weight: 600;
  transition: filter 120ms ease-out, transform 80ms ease-out;
}
.roll:hover { filter: brightness(1.08); }
.roll:active { transform: scale(0.98); }
.hint { margin-top: 8px; color: var(--muted); font-size: 12px; text-align: center; }

.message { font-size: 14px; font-weight: 600; }
.sub { margin-top: 4px; color: var(--muted); font-size: 12.5px; }

.result { display: flex; align-items: center; gap: 14px; padding: 4px 0 2px; }
.die { position: relative; flex: none; width: 64px; height: 64px; color: var(--zd-accent, #5B33F0); }
.die svg { position: absolute; inset: 0; width: 100%; height: 100%; }
.die b {
  position: absolute; inset: 0; display: grid; place-items: center; padding-top: 6px;
  font-size: 24px; font-weight: 700; color: #fff; font-variant-numeric: tabular-nums; letter-spacing: -0.02em;
}
.die[data-state="rolling"] { color: rgba(255, 255, 255, 0.14); animation: tumble 720ms cubic-bezier(0.3, 0.7, 0.4, 1); }
@keyframes tumble {
  0% { transform: rotate(-150deg) scale(0.8); }
  70% { transform: rotate(12deg) scale(1.04); }
  100% { transform: rotate(0deg) scale(1); }
}
.die[data-crit="high"] { animation: crit-high 340ms cubic-bezier(0.2, 0.8, 0.2, 1); filter: drop-shadow(0 0 10px var(--zd-accent, #5B33F0)); }
@keyframes crit-high { 0% { transform: scale(1); } 45% { transform: scale(1.16); } 100% { transform: scale(1); } }
.die[data-crit="low"] { color: rgba(255, 255, 255, 0.16); animation: crit-low 320ms ease-out; }
.die[data-crit="low"] b { color: rgba(255, 255, 255, 0.85); }
@keyframes crit-low {
  0%, 100% { transform: translateX(0); }
  20% { transform: translateX(-5px) rotate(-4deg); }
  45% { transform: translateX(4px) rotate(3deg); }
  70% { transform: translateX(-2px); }
}
.result-text { min-width: 0; }
/* 운을 건 굴림: 주사위 두 개를 나란히, 쓰지 않은 쪽은 작고 흐리게 */
.dice-pair { display: flex; align-items: center; gap: 4px; flex: none; }
.dice-pair .die { width: 50px; height: 50px; }
.dice-pair .die b { font-size: 19px; padding-top: 5px; }
.die[data-dropped] { color: rgba(255, 255, 255, 0.16); opacity: 0.55; transform: scale(0.84); }
.die[data-dropped] b { color: rgba(255, 255, 255, 0.8); }
.answer { font-size: 18px; font-weight: 700; letter-spacing: -0.02em; line-height: 1.3; }
.answer.waiting { color: var(--muted); font-size: 15px; font-weight: 600; }
.detail { color: var(--muted); font-size: 12px; font-variant-numeric: tabular-nums; }
.note { margin-top: 2px; }
.gain { margin-top: 2px; color: var(--muted); font-size: 12px; }

.status { margin-top: 12px; color: var(--muted); font-size: 12.5px; }
.verdict-copy {
  margin-top: 8px; padding: 8px 10px; border-radius: 10px; background: rgba(0, 0, 0, 0.28);
  font-size: 12px; user-select: all; -webkit-user-select: all;
}
.actions { display: flex; flex-wrap: wrap; gap: 8px; margin-top: 12px; }
.secondary, .ghost {
  flex: 1 1 auto; min-height: 36px; padding: 0 14px; border: 0; border-radius: 999px; font-size: 13px;
  transition: background-color 120ms ease-out, color 120ms ease-out;
}
.secondary { background: rgba(255, 255, 255, 0.1); }
.secondary:hover { background: rgba(255, 255, 255, 0.16); }
.ghost { background: transparent; color: var(--muted); }
.ghost:hover { background: var(--line); color: var(--text); }
.confirm { margin-top: 12px; padding: 10px; border-radius: 12px; background: rgba(0, 0, 0, 0.22); font-size: 12.5px; }
.confirm .actions { margin-top: 8px; }

.sr {
  position: absolute; width: 1px; height: 1px; margin: -1px; overflow: hidden;
  clip: rect(0 0 0 0); clip-path: inset(50%); white-space: nowrap;
}

@media (prefers-reduced-motion: reduce) {
  *, *::before, *::after { animation: none !important; transition: none !important; }
}
`;
