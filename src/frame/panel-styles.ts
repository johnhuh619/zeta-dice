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
  padding: 10px 14px 12px; border-radius: 18px;
  background: var(--zd-surface, #232325); color: var(--text);
  box-shadow: 0 0 0 1px rgba(255, 255, 255, 0.06), 0 2px 6px rgba(0, 0, 0, 0.3), 0 16px 40px rgba(0, 0, 0, 0.45);
  transform-origin: bottom right;
  animation: panel-in 160ms cubic-bezier(0.2, 0.8, 0.2, 1);
  font-size: 13px; line-height: 1.45; word-break: keep-all; overflow-wrap: anywhere;
}
@keyframes panel-in { from { opacity: 0; transform: translateY(6px) scale(0.98); } }

header { display: flex; align-items: center; justify-content: space-between; margin-bottom: 6px; }
.title { font-size: 14px; font-weight: 600; letter-spacing: -0.01em; }
/* 굴리기 전 화면의 머리: 성공과 실패의 확률 한 줄. 가장 먼저 읽혀야 하는 숫자입니다. */
.summary { display: inline-flex; align-items: baseline; gap: 8px; font-size: 15px; font-variant-numeric: tabular-nums; }
.summary b { font-weight: 700; }
.summary .fail { color: var(--muted); font-weight: 500; }
.summary .fail::before { content: "·"; margin-right: 8px; color: rgba(255, 255, 255, 0.3); }
/* 굴리기 전 화면의 머리 끝: 이 판정이 상대와의 맞굴림이라는 짧은 안내 */
.summary .how { color: var(--muted); font-size: 12px; font-weight: 500; }
.summary .how::before { content: "·"; margin-right: 8px; color: rgba(255, 255, 255, 0.3); }
button { font: inherit; color: inherit; cursor: pointer; }
button:focus-visible { outline: 2px solid var(--zd-accent, #5B33F0); outline-offset: 2px; }
button:disabled { cursor: default; opacity: 0.4; }
.icon-btn {
  width: 28px; height: 28px; display: grid; place-items: center; border: 0; border-radius: 8px;
  background: transparent; color: var(--muted); transition: background-color 120ms ease-out, color 120ms ease-out;
}
.icon-btn:hover { background: var(--line); color: var(--text); }
.icon-btn svg { width: 16px; height: 16px; }

/* 여섯 등급을 한 줄 막대로. 왼쪽 셋이 성공 쪽이라 밝고, 오른쪽 셋이 실패 쪽이라 어둡습니다. */
.split { display: flex; height: 6px; border-radius: 3px; overflow: hidden; background: var(--line); }
.split i {
  display: block; flex: none; height: 100%; background: rgba(255, 255, 255, 0.92);
  border-right: 2px solid var(--zd-surface, #232325); transition: width 200ms ease-out;
}
.split i[data-tier="yes"] { background: rgba(255, 255, 255, 0.68); }
.split i[data-tier="yes-but"] { background: rgba(255, 255, 255, 0.46); }
.split i[data-tier="no-but"] { background: rgba(255, 255, 255, 0.24); }
.split i[data-tier="no"] { background: rgba(255, 255, 255, 0.16); }
.split i[data-tier="no-and"] { background: rgba(255, 255, 255, 0.1); border-right: 0; }
/* 등급마다 이름, 차이 구간, 확률. 석 줄 두 칸으로 놓아 높이를 줄였습니다. 윗줄이 성공 쪽, 아랫줄이 실패 쪽입니다. */
.odds { list-style: none; padding: 0; margin-top: 8px; display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 6px 10px; }
.odds li { display: grid; grid-template-columns: auto minmax(0, 1fr); column-gap: 6px; row-gap: 1px; align-items: baseline; min-width: 0; }
.odds .name { grid-column: 1 / -1; white-space: nowrap; font-size: 12.5px; }
.odds .range, .odds .pct { font-size: 12px; font-variant-numeric: tabular-nums; white-space: nowrap; }
.odds .range { color: var(--muted); }
.odds .pct { color: rgba(255, 255, 255, 0.82); }
.odds li[data-zero] { color: var(--muted); }
.odds li[data-changed] .pct { font-weight: 700; color: var(--text); }

.luck {
  display: flex; align-items: center; gap: 10px;
  margin-top: 8px; padding-top: 8px; border-top: 1px solid var(--line);
}
.luck-count { display: flex; align-items: center; gap: 8px; flex: none; }
.luck-count .label { color: var(--muted); }
/* 운 줄의 짧은 설명. 버튼 옆에 두어 무엇을 거는지 바로 읽히게 합니다. */
.luck-hint { flex: 1 1 0; min-width: 0; color: var(--muted); font-size: 11.5px; line-height: 1.3; }
.pips { display: inline-flex; gap: 3px; color: rgba(255, 255, 255, 0.85); }
.pip { width: 13px; height: 13px; }
.pip[data-spent] { opacity: 0.35; }
/* 액운 안내. 운으로 씻으면 흐리게 보입니다. */
.curse { margin-top: 10px; font-size: 12.5px; font-weight: 600; }
.curse[data-lifted="true"] { color: var(--muted); font-weight: 400; }
.bet {
  flex: none; height: 30px; padding: 0 12px; border-radius: 999px; border: 1px solid rgba(255, 255, 255, 0.14);
  background: transparent; font-size: 12.5px; transition: background-color 120ms ease-out, border-color 120ms ease-out;
}
.bet:hover:not(:disabled) { background: var(--line); }
.bet[aria-pressed="true"] { background: rgba(255, 255, 255, 0.14); border-color: transparent; }

.roll {
  width: 100%; height: 40px; margin-top: 8px; border: 0; border-radius: 999px;
  background: var(--zd-accent, #5B33F0); color: #fff; font-size: 14px; font-weight: 600;
  transition: filter 120ms ease-out, transform 80ms ease-out;
}
.roll:hover { filter: brightness(1.08); }
.roll:active { transform: scale(0.98); }
.message { font-size: 14px; font-weight: 600; }
.sub { margin-top: 4px; color: var(--muted); font-size: 12.5px; }

.result { display: flex; flex-wrap: wrap; align-items: center; gap: 10px 14px; padding: 4px 0 2px; }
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
.result-text { flex: 1 1 140px; min-width: 0; }
/* 맞굴림: 왼쪽이 상대, 오른쪽이 나. 주사위 아래에 주인을 적습니다. 상대의 주사위는 강조색 대신 무채색입니다. */
.duel { display: flex; align-items: flex-start; gap: 6px; flex: none; }
.side { display: flex; flex-direction: column; align-items: center; gap: 2px; }
.side .dice { display: flex; align-items: center; gap: 2px; }
.duel .die { width: 48px; height: 48px; }
.duel .die b { font-size: 18px; padding-top: 5px; }
.side[data-side="foe"] .die { color: rgba(255, 255, 255, 0.3); }
.side .die[data-dropped] { color: rgba(255, 255, 255, 0.16); }
.who { color: var(--muted); font-size: 11px; }
.vs { align-self: center; margin-bottom: 14px; color: var(--muted); font-size: 12px; }
/* 예전 규칙(혼자 굴림)으로 운을 건 굴림: 주사위 두 개를 나란히, 쓰지 않은 쪽은 작고 흐리게 */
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
