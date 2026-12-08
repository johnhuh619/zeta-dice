"use strict";
(() => {
  // src/core/room-id.ts
  function parseRoomId(url) {
    let pathname;
    try {
      pathname = new URL(url).pathname;
    } catch {
      return null;
    }
    const match = /^(?:\/[^/]+)?\/rooms\/([^/?#]+)/.exec(pathname);
    if (!match?.[1]) return null;
    try {
      return decodeURIComponent(match[1]);
    } catch {
      return match[1];
    }
  }

  // src/page/stage-controller.ts
  var SETTLE_AFTER_MS = 380;
  var AFTER_RESULT_QUIET_MS = 450;
  var SHRINK_AFTER_MS = 1400;
  var PANEL_SPIN_MS = 460;
  var StageController = class {
    constructor(view, send, now = () => performance.now()) {
      this.view = view;
      this.send = send;
      this.now = now;
    }
    view;
    send;
    now;
    state = null;
    phase = "idle";
    presses = 0;
    resultAt = Number.NEGATIVE_INFINITY;
    settleTimer;
    shrinkTimer;
    /** 프레임이 방의 상태를 알려 왔습니다. null이면 판을 걷습니다. */
    setState(state) {
      this.state = state;
      this.view.render(state);
      if (!state) {
        this.reset();
        return;
      }
      if (this.phase === "idle") this.showRest(state);
    }
    /** 유저가 판을 눌렀습니다. */
    press() {
      const state = this.state;
      if (!state || this.phase === "asking") return;
      if (this.phase === "settling") return this.view.skip();
      if (this.phase === "idle") {
        if (this.now() - this.resultAt < AFTER_RESULT_QUIET_MS) return;
        if (state.can !== "ok") {
          this.view.nudge();
          void this.send({ type: "stage-poke" });
          return;
        }
        this.view.clearResult();
        this.view.setDice(state.dice);
        this.view.setGrown(true);
      }
      this.phase = "spinning";
      this.presses += 1;
      this.view.kick(this.presses);
      clearTimeout(this.shrinkTimer);
      clearTimeout(this.settleTimer);
      this.settleTimer = setTimeout(() => void this.ask(), SETTLE_AFTER_MS);
    }
    /**
     * 프레임의 패널에서 굴렸습니다. 판이 잠깐 돌다가 그 눈으로 멈춥니다.
     * 판이 맡을 수 없으면 false를 돌려주고, 프레임이 패널 안에서 굴립니다.
     */
    playFromPanel(roll) {
      if (!this.state || this.phase === "asking" || this.phase === "settling") return false;
      clearTimeout(this.settleTimer);
      clearTimeout(this.shrinkTimer);
      const spinning = this.phase === "spinning";
      this.phase = "settling";
      this.view.clearResult();
      this.view.setDice(roll.faces.length === 2 ? 2 : 1);
      this.view.setGrown(true);
      if (spinning) {
        void this.play(roll);
      } else {
        this.view.kick(1);
        setTimeout(() => this.phase === "settling" && this.view.kick(2), PANEL_SPIN_MS / 2);
        setTimeout(() => this.phase === "settling" && void this.play(roll), PANEL_SPIN_MS);
      }
      return true;
    }
    async ask() {
      this.phase = "asking";
      const reply = await this.send({ type: "stage-roll" });
      if (this.phase !== "asking") return;
      if (!reply?.ok) {
        this.view.putDown();
        this.toIdle();
        return;
      }
      await this.play(reply.roll);
    }
    async play(roll) {
      this.phase = "settling";
      this.view.setDice(roll.faces.length === 2 ? 2 : 1);
      await this.view.settle(roll);
      if (this.phase !== "settling") return;
      this.resultAt = this.now();
      void this.send({ type: "stage-played", rollId: roll.id });
      this.toIdle();
    }
    toIdle() {
      this.phase = "idle";
      this.presses = 0;
      clearTimeout(this.shrinkTimer);
      this.shrinkTimer = setTimeout(() => this.view.setGrown(false), SHRINK_AFTER_MS);
      if (this.state) this.showRest(this.state);
    }
    /** 놓여 있는 판의 모습: 보내지 않은 판정이 있으면 그 눈을, 없으면 다음에 굴릴 주사위 수를 보여 줍니다. */
    showRest(state) {
      if (state.pending) {
        this.view.setDice(state.pending.faces.length === 2 ? 2 : 1);
        this.view.show(state.pending);
      } else {
        this.view.setDice(state.dice);
        this.view.clearResult();
      }
    }
    reset() {
      clearTimeout(this.settleTimer);
      clearTimeout(this.shrinkTimer);
      if (this.phase !== "idle") this.view.putDown();
      this.phase = "idle";
      this.presses = 0;
      this.view.setGrown(false);
    }
  };

  // src/page/stage-layout.ts
  var MIN_MARGIN = 280;
  var MIN_HEIGHT = 480;
  var PAD = 20;
  var GAP = 12;
  var HUD_HEIGHT = 84;
  var MAX_SIDE = 420;
  var REST_ONE = 168;
  var REST_TWO = 132;
  function layoutFor(viewport, chatRight) {
    if (chatRight === null) return null;
    const width = viewport.width - chatRight;
    if (width < MIN_MARGIN || viewport.height < MIN_HEIGHT) return null;
    const room = width - PAD * 2;
    const side = Math.floor(Math.min(room, viewport.height - HUD_HEIGHT - PAD * 2, MAX_SIDE));
    const two = Math.floor(Math.min(side, (room - GAP) / 2));
    return {
      left: Math.round(chatRight),
      width: Math.round(width),
      side,
      rest: [Math.min(REST_ONE, side), Math.min(REST_TWO, two)],
      grown: [side, two]
    };
  }

  // src/page/stage-loader.ts
  var loading;
  function loadStageLib() {
    loading ??= (async () => {
      try {
        return await import(chrome.runtime.getURL("stage.js"));
      } catch {
        return null;
      }
    })();
    return loading;
  }

  // src/core/dice-table.ts
  var MAX_LUCK = 3;
  var SUCCESS = "[판정: 이 시도는 성공한다. 성공에 이르는 과정은 네가 사건과 묘사로 만든다. 다만 이 답변이 끝날 때는 ";
  var FAILURE = "[판정: 이 시도는 실패한다. 실패에 이르는 과정은 네가 사건과 묘사로 만든다. 다만 이 답변이 끝날 때는 ";
  var VERDICT_CLEAN = `${SUCCESS}조건이나 되묻기 없이 시도한 일이 이루어져 있다.]`;
  var VERDICT_OPEN = `${SUCCESS}시도한 일이 이루어지긴 했지만 완전하지는 않다. 아직 풀리지 않은 것이 하나 남아 있다.]`;
  var VERDICT_FAIL = `${FAILURE}시도한 일이 이루어지지 않은 채다.]`;
  var ANSWERS = [
    {
      id: "no-and",
      name: "대실패",
      family: "no",
      from: 1,
      to: 1,
      verdict: VERDICT_FAIL,
      formerVerdicts: [
        `${FAILURE}시도한 일이 이루어지지 않았고, 상황이 전보다 나빠져 있다.]`,
        "[판정: 이 시도는 실패한다. 게다가 상황이 전보다 나빠진다.]"
      ],
      note: "실패해요. 보내면 다음 굴림에 액운이 붙어요.",
      luck: 0,
      curse: true
    },
    {
      id: "no",
      name: "실패",
      family: "no",
      from: 2,
      to: 3,
      verdict: VERDICT_FAIL,
      formerVerdicts: [
        "[판정: 이 시도는 실패한다. 무엇 때문에 실패하는지는 네가 정해서 장면에 쓴다.]",
        "[판정: 이 시도는 실패한다.]"
      ],
      note: "이번 시도는 실패해요.",
      luck: 0,
      curse: false
    },
    {
      id: "no-but",
      name: "아까운 실패",
      family: "no",
      from: 4,
      to: 5,
      verdict: VERDICT_FAIL,
      formerVerdicts: [
        `${FAILURE}시도한 일이 이루어지지 않았고, 작은 수확이 하나 남아 있다.]`,
        "[판정: 이 시도는 실패한다. 다만 실패 속에서 작은 수확이 하나 생긴다.]"
      ],
      note: "실패해요. 보내면 운을 하나 얻어요.",
      luck: 1,
      curse: false
    },
    {
      id: "yes-but",
      name: "겨우 성공",
      family: "yes",
      from: 6,
      to: 8,
      verdict: VERDICT_OPEN,
      formerVerdicts: [
        `${SUCCESS}시도한 일이 이루어져 있고, 작은 문제가 하나 생겨 있다.]`,
        "[판정: 이 시도는 성공한다. 다만 작은 문제가 하나 따라온다.]"
      ],
      note: "성공하지만, 풀리지 않은 것이 하나 남아요.",
      luck: 0,
      curse: false
    },
    {
      id: "yes",
      name: "성공",
      family: "yes",
      from: 9,
      to: 11,
      verdict: VERDICT_CLEAN,
      formerVerdicts: [
        "[판정: 이 시도는 성공한다. 무엇 덕분에 성공하는지는 네가 정해서 장면에 쓴다.]",
        "[판정: 이 시도는 성공한다.]"
      ],
      note: "조건 없이 깔끔하게 성공해요.",
      luck: 0,
      curse: false
    },
    {
      id: "yes-and",
      name: "대성공",
      family: "yes",
      from: 12,
      to: 12,
      verdict: VERDICT_CLEAN,
      formerVerdicts: [
        `${SUCCESS}시도한 일이 이루어져 있고, 뜻밖의 좋은 일이 하나 더 생겨 있다.]`,
        "[판정: 이 시도는 성공한다. 게다가 뜻밖의 좋은 일이 하나 더 생긴다.]"
      ],
      note: "깔끔하게 성공해요. 보내면 운을 하나 얻어요.",
      luck: 1,
      curse: false
    }
  ];

  // src/core/dice.ts
  function answerById(id) {
    const answer = ANSWERS.find((a) => a.id === id);
    if (!answer) throw new RangeError(`없는 답이에요: ${id}`);
    return answer;
  }

  // src/frame/icons.ts
  function polygon(sides, radius, cx, cy) {
    return Array.from({ length: sides }, (_, i) => {
      const angle = (-90 + 360 / sides * i) * Math.PI / 180;
      return [cx + radius * Math.cos(angle), cy + radius * Math.sin(angle)];
    });
  }
  var points = (ps) => ps.map(([x, y]) => `${x.toFixed(2)},${y.toFixed(2)}`).join(" ");
  function luckPip(filled) {
    return `<svg class="pip" viewBox="0 0 12 12" aria-hidden="true"><polygon points="${points(polygon(5, 4.6, 6, 6.4))}" fill="${filled ? "currentColor" : "none"}" stroke="currentColor" stroke-width="1.2" stroke-linejoin="round"/></svg>`;
  }

  // src/frame/shadow.ts
  function createShadowHost(doc, tagName, css) {
    const host = doc.createElement(tagName);
    const root = host.attachShadow({ mode: "open" });
    const SheetCtor = doc.defaultView?.CSSStyleSheet;
    try {
      if (!SheetCtor || !("adoptedStyleSheets" in root)) throw new Error("constructable stylesheet 없음");
      const sheet = new SheetCtor();
      sheet.replaceSync(css);
      root.adoptedStyleSheets = [sheet];
    } catch {
      const style = doc.createElement("style");
      style.textContent = css;
      root.append(style);
    }
    return host;
  }

  // src/page/stage-icons.ts
  var PENTAGON = "10,2 18,7.8 15,17.2 5,17.2 2,7.8";
  var svg = (body) => '<svg viewBox="0 0 20 20" aria-hidden="true">' + body + "</svg>";
  var DOTS = {
    // 대성공: 금빛으로 꽉 찬 오각형에 가운데 점
    "yes-and": svg(
      '<polygon points="' + PENTAGON + '" fill="#f0c975" stroke="#fff0c2" stroke-width="1.3"/><circle cx="10" cy="10.4" r="2.2" fill="#151516"/>'
    ),
    // 성공: 보랏빛으로 꽉 찬 오각형
    yes: svg('<polygon points="' + PENTAGON + '" fill="#987dff" stroke="#c8b8ff" stroke-width="1.2"/>'),
    // 겨우 성공: 아래 절반만 찬 오각형
    "yes-but": svg(
      '<polygon points="10,10.5 16.4,10.5 15,17.2 5,17.2 3.6,10.5" fill="#e2a445" fill-opacity="0.85"/><polygon points="' + PENTAGON + '" fill="none" stroke="#e2a445" stroke-width="1.5"/>'
    ),
    // 아까운 실패: 빈 오각형에 가운데 점(운을 하나 얻음)
    "no-but": svg(
      '<polygon points="' + PENTAGON + '" fill="none" stroke="#c5b4ff" stroke-width="1.5"/><circle cx="10" cy="10.4" r="2.1" fill="#c5b4ff"/>'
    ),
    // 실패: 빈 오각형
    no: svg('<polygon points="' + PENTAGON + '" fill="none" stroke="rgba(255,255,255,0.4)" stroke-width="1.4"/>'),
    // 대실패: 붉은 오각형에 빗금
    "no-and": svg(
      '<polygon points="' + PENTAGON + '" fill="rgba(224,82,104,0.18)" stroke="#e05268" stroke-width="1.6"/><line x1="6.6" y1="13.6" x2="13.4" y2="6.8" stroke="#ff8295" stroke-width="1.5" stroke-linecap="round"/>'
    )
  };
  var journeyDot = (id) => DOTS[id];
  var curseIcon = () => svg(
    '<circle cx="10" cy="10" r="6.6" fill="none" stroke="currentColor" stroke-width="1.6" stroke-dasharray="9 3.2"/><path d="M10 6.6v4.2M10 13.2v.4" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/>'
  );
  var soundIcon = (on) => svg(
    '<path d="M3.5 8h2.6l3.4-3v10l-3.4-3H3.5z" fill="currentColor"/>' + (on ? '<path d="M12.4 7.4a3.6 3.6 0 0 1 0 5.2M14.6 5.4a6.4 6.4 0 0 1 0 9.2" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/>' : '<path d="M12.6 8l4 4M16.6 8l-4 4" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/>')
  );

  // src/page/stage-styles.ts
  var STAGE_CSS = `
:host {
  all: initial;
  position: fixed; top: 0; bottom: 0; right: 0; left: var(--left, 100vw);
  z-index: 5; pointer-events: none; color-scheme: dark;
  font-family: -apple-system, BlinkMacSystemFont, "Apple SD Gothic Neo", "Pretendard", sans-serif;
  --ease: cubic-bezier(0.2, 0.8, 0.2, 1);
  --gold: #f0c975; --violet: #987dff; --amber: #e2a445; --red: #e05268;
}
:host([data-on="false"]) { visibility: hidden; }
* { box-sizing: border-box; }
button { font: inherit; color: inherit; cursor: pointer; border: 0; background: transparent; padding: 0; }
button:focus-visible { outline: 2px solid var(--violet); outline-offset: 2px; }

.root { position: absolute; inset: 0; overflow: hidden; color: #fff; }

/* 12와 1이 나왔을 때 판 둘레에 한 번 번지는 빛 */
.flash { position: absolute; inset: 0; opacity: 0; }
.flash[data-kind="crit"] {
  background: radial-gradient(circle at var(--fx) var(--fy), rgba(244, 210, 122, 0.4), rgba(244, 210, 122, 0) 46%);
  animation: flash 800ms ease-out;
}
.flash[data-kind="fumble"] {
  background: radial-gradient(circle at var(--fx) var(--fy), rgba(217, 43, 72, 0.36), rgba(217, 43, 72, 0) 36%);
  animation: flash 520ms ease-out;
}
@keyframes flash { 0% { opacity: 0; } 18% { opacity: 1; } 100% { opacity: 0; } }

/* 판: 왼쪽 아래(채팅 칸 옆)에 놓이고, 굴리는 동안 오른쪽 위로 커집니다. */
.board {
  position: absolute; left: ${PAD}px; bottom: ${HUD_HEIGHT}px;
  width: calc(var(--s) * var(--n) + ${GAP}px * (var(--n) - 1)); height: var(--s);
  transition: width 260ms var(--ease), height 260ms var(--ease);
}
.board[data-nudge="true"] { animation: nudge 260ms cubic-bezier(0.3, 0.1, 0.3, 1); }
@keyframes nudge {
  0%, 100% { transform: translateX(0); }
  20% { transform: translateX(-6px); }
  45% { transform: translateX(5px); }
  70% { transform: translateX(-3px); }
}
.slot {
  position: absolute; left: 0; bottom: 0; width: var(--s); height: var(--s);
  border-radius: 22px; overflow: hidden; background: #131316;
  box-shadow: 0 0 0 1px rgba(255, 255, 255, 0.07), 0 12px 32px rgba(0, 0, 0, 0.5);
  transition: width 260ms var(--ease), height 260ms var(--ease), left 260ms var(--ease),
    opacity 200ms ease-out, box-shadow 200ms ease-out;
}
.slot[data-i="1"] { left: calc(var(--s) + ${GAP}px); }
.slot[data-dropped="true"] { opacity: 0.38; }
.root[data-can="blank"] .slot, .root[data-can="blocked"] .slot { opacity: 0.62; }
.root[data-dice="1"] .slot[data-i="1"] { left: 0; opacity: 0; }
/* 운을 걸면 금빛, 액운이 붙으면 붉은 테두리. 둘이 겹치면 서로 지워져 평소 모습입니다. */
.root[data-mark="bet"] .slot { box-shadow: 0 0 0 1px rgba(240, 201, 117, 0.7), 0 0 24px rgba(240, 201, 117, 0.22), 0 12px 32px rgba(0, 0, 0, 0.5); }
.root[data-mark="curse"] .slot { box-shadow: 0 0 0 1px rgba(224, 82, 104, 0.75), 0 0 24px rgba(224, 82, 104, 0.25), 0 12px 32px rgba(0, 0, 0, 0.5); }

/* 3D 그림은 늘 같은 크기(--side)로 그리고, 판의 크기에 맞춰 줄여 보여 줍니다. 판이 커질 때 다시 그리지 않아도 됩니다. */
.stage {
  position: absolute; left: 0; top: 0; width: var(--side); height: var(--side);
  transform-origin: 0 0; transform: scale(var(--k)); transition: transform 260ms var(--ease);
}

.caption {
  position: absolute; left: var(--cx); bottom: 7%; margin: 0; transform: translateX(-50%);
  display: flex; align-items: baseline; gap: 0.4em; white-space: nowrap;
  font-size: clamp(12px, calc(var(--s) * 0.062), 19px); font-weight: 650; letter-spacing: -0.01em;
  text-shadow: 0 1px 6px rgba(0, 0, 0, 0.9);
  transition: left 260ms var(--ease), font-size 260ms var(--ease);
}
.caption[hidden] { display: none; }
.caption[data-fresh="true"] { animation: caption-in 180ms var(--ease); }
@keyframes caption-in { from { opacity: 0; transform: translateX(-50%) translateY(4px); } }
.caption b { font-variant-numeric: tabular-nums; font-weight: 750; }
.caption[data-tier="yes-and"] { color: var(--gold); }
.caption[data-tier="yes"] b { color: #c8b8ff; }
.caption[data-tier="yes-but"] b { color: var(--amber); }
.caption[data-tier="no-but"], .caption[data-tier="no"] { color: rgba(255, 255, 255, 0.78); }
.caption[data-tier="no-and"] { color: #ff8295; }

/* 누르는 자리. 평소 판의 크기만큼이고, 판이 커져도 그 자리에 있어 손을 옮기지 않고 계속 누를 수 있습니다. */
.pad {
  position: absolute; left: ${PAD}px; bottom: ${HUD_HEIGHT}px; width: var(--pad-w); height: var(--pad-h);
  pointer-events: auto; border-radius: 22px; -webkit-tap-highlight-color: transparent;
  user-select: none; -webkit-user-select: none;
}

.hud {
  position: absolute; left: ${PAD}px; bottom: 18px; height: ${HUD_HEIGHT - 30}px; width: var(--pad-w); min-width: 150px;
  display: flex; flex-direction: column; justify-content: space-between;
}
.row { display: flex; align-items: center; gap: 8px; }
.luck {
  pointer-events: auto; display: inline-flex; align-items: center; gap: 4px; height: 26px; padding: 0 9px;
  border-radius: 999px; background: rgba(255, 255, 255, 0.05); color: rgba(255, 255, 255, 0.82);
  box-shadow: inset 0 0 0 1px rgba(255, 255, 255, 0.08);
  transition: background-color 140ms ease-out, box-shadow 140ms ease-out, color 140ms ease-out;
}
.luck:hover:not(:disabled) { background: rgba(255, 255, 255, 0.09); }
.luck:disabled { cursor: default; color: rgba(255, 255, 255, 0.45); }
.luck[aria-pressed="true"] { color: var(--gold); background: rgba(240, 201, 117, 0.12); box-shadow: inset 0 0 0 1px rgba(240, 201, 117, 0.55); }
.pip { width: 13px; height: 13px; display: block; }
.curse { display: inline-grid; place-items: center; width: 26px; height: 26px; color: var(--red); pointer-events: auto; }
.curse[hidden] { display: none; }
.curse svg, .sound svg { width: 16px; height: 16px; display: block; }
.sound {
  pointer-events: auto; width: 26px; height: 26px; display: inline-grid; place-items: center;
  border-radius: 999px; color: rgba(255, 255, 255, 0.5); transition: color 140ms ease-out, background-color 140ms ease-out;
}
.sound:hover { color: #fff; background: rgba(255, 255, 255, 0.07); }
.sound[aria-pressed="false"] { color: rgba(255, 255, 255, 0.28); }
.journey { display: flex; align-items: center; gap: 6px; height: 16px; padding-left: 2px; }
.journey svg { width: 14px; height: 14px; display: block; }

.sr { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); }

@media (prefers-reduced-motion: reduce) {
  .board, .slot, .stage, .caption { transition: none; }
  .flash[data-kind], .board[data-nudge], .caption[data-fresh] { animation: none; }
}
`;

  // src/page/stage-view.ts
  var STAGE_HOST = "zeta-dice-stage";
  var PAD_TIPS = {
    ok: "눌러서 굴려요. 여러 번 눌러도 돼요.",
    blank: "입력창에 시도를 먼저 써 주세요.",
    blocked: "지금은 입력할 수 없어요.",
    pending: "이 판정의 메시지를 보내면 다시 굴릴 수 있어요."
  };
  var MarginStageView = class {
    constructor(doc, lib, layout, handlers) {
      this.doc = doc;
      this.lib = lib;
      this.layout = layout;
      this.sound = lib.createDiceSound();
      this.host = createShadowHost(doc, STAGE_HOST, STAGE_CSS);
      this.host.dataset.on = "false";
      const shadow = this.host.shadowRoot;
      this.root = doc.createElement("div");
      this.root.className = "root";
      this.root.innerHTML = '<div class="flash" aria-hidden="true"></div><div class="board"><div class="slot" data-i="0"><div class="stage"></div></div><div class="slot" data-i="1"><div class="stage"></div></div><p class="caption" hidden><b></b><span></span></p></div><button type="button" class="pad" aria-label="주사위 굴리기. 누를 때마다 다시 돌고, 멈추면 눈이 나와요"></button><div class="hud"><div class="row"><button type="button" class="luck" aria-pressed="false"></button><span class="curse" role="img" hidden>' + curseIcon() + '</span><button type="button" class="sound" aria-pressed="true"></button></div><div class="journey" role="img"></div></div><div class="sr" role="status" aria-live="polite"></div>';
      shadow.append(this.root);
      const find = (selector) => this.root.querySelector(selector);
      this.board = find(".board");
      this.flash = find(".flash");
      this.caption = find(".caption");
      this.pad = find(".pad");
      this.luck = find(".luck");
      this.curse = find(".curse");
      this.soundButton = find(".sound");
      this.journey = find(".journey");
      this.live = find(".sr");
      this.pad.addEventListener("pointerdown", (event) => {
        if (event.button !== 0) return;
        this.sound.unlock();
        handlers.press();
      });
      this.pad.addEventListener("keydown", (event) => {
        if (event.key !== " " && event.key !== "Enter" || event.repeat) return;
        event.preventDefault();
        this.sound.unlock();
        handlers.press();
      });
      this.pad.addEventListener("contextmenu", (event) => event.preventDefault());
      this.luck.addEventListener("click", () => handlers.toggleBet());
      this.soundButton.addEventListener("click", () => handlers.toggleSound());
      doc.documentElement.append(this.host);
      this.place(layout);
      this.addDie();
      this.setSound(true);
    }
    doc;
    lib;
    host;
    root;
    board;
    flash;
    caption;
    pad;
    luck;
    curse;
    soundButton;
    journey;
    live;
    sound;
    dice = [];
    layout;
    count = 1;
    grown = false;
    /** 멎는 중인 굴림. 눈이 읽히는 순간에 결과를 띄우려고 기억합니다. */
    settling = null;
    /** 지금 결과를 보여 주고 있는 굴림의 id */
    shownId = null;
    hud = "";
    /** 판정에 쓰인 주사위가 몇 번째 판인지. 결과 글자를 그 아래에 둡니다. */
    chosenIndex = 0;
    /** 창 크기가 바뀌었습니다. 여백에 맞춰 자리와 크기를 다시 잡습니다. */
    place(layout) {
      const resized = layout.side !== this.layout.side;
      this.layout = layout;
      this.host.style.setProperty("--left", layout.left + "px");
      this.root.style.setProperty("--side", layout.side + "px");
      this.applySize();
      if (resized) for (const die of this.dice) die.stage.resize();
    }
    remove() {
      for (const die of this.dice) die.stage.dispose();
      this.dice.length = 0;
      this.host.remove();
    }
    setSound(on) {
      this.sound.setEnabled(on);
      this.soundButton.setAttribute("aria-pressed", String(on));
      this.soundButton.innerHTML = soundIcon(on);
      this.soundButton.title = on ? "주사위 소리 끄기" : "주사위 소리 켜기";
      this.soundButton.setAttribute("aria-label", this.soundButton.title);
    }
    /* ---------- StageController가 부르는 것 ---------- */
    setDice(count) {
      if (count === 2 && this.dice.length < 2 && !this.addDie()) count = 1;
      if (count === this.count) return;
      this.count = count;
      this.applySize();
    }
    setGrown(grown) {
      if (grown === this.grown) return;
      this.grown = grown;
      this.applySize();
    }
    kick(combo) {
      for (const die of this.active()) die.stage.kick();
      this.sound.chatter(combo);
    }
    async settle(roll) {
      this.settling = roll;
      const dice = this.active();
      await Promise.all(
        dice.map((die, i) => {
          const { face, chosen } = this.faceFor(roll, i, dice.length);
          die.face = face;
          const special = chosen && (face === 1 || face === 12);
          return die.stage.settle(face, { duration: special ? 950 : 850, tossHeight: 0.6, tossScale: 0.16, plain: !chosen });
        })
      );
      this.showResult(roll, true);
      this.settling = null;
    }
    skip() {
      for (const die of this.active()) die.stage.skipToResult();
    }
    show(roll) {
      if (this.shownId === roll.id) return;
      const dice = this.active();
      dice.forEach((die, i) => {
        const { face, chosen } = this.faceFor(roll, i, dice.length);
        die.face = face;
        void die.stage.roll(face, { instant: true, plain: !chosen });
      });
      this.showResult(roll, false);
    }
    clearResult() {
      if (this.shownId === null) return;
      this.shownId = null;
      this.caption.hidden = true;
      for (const die of this.dice) delete die.slot.dataset.dropped;
    }
    putDown() {
      this.settling = null;
      for (const die of this.active()) void die.stage.settle(die.face, { duration: 600, tossHeight: 0.12, plain: true });
    }
    nudge() {
      retrigger(this.board, "nudge", "true");
    }
    render(state) {
      this.host.dataset.on = String(state !== null);
      if (!state) return;
      this.root.dataset.can = state.can;
      this.root.dataset.mark = state.bet === state.cursed ? "" : state.bet ? "bet" : "curse";
      this.pad.title = PAD_TIPS[state.can];
      const key = JSON.stringify([state.luck, state.bet, state.cursed, state.pending !== null, state.journey]);
      if (key === this.hud) return;
      this.hud = key;
      const pips = Array.from({ length: MAX_LUCK }, (_, i) => luckPip(i < state.luck)).join("");
      this.luck.innerHTML = pips;
      this.luck.disabled = state.luck < 1 || state.pending !== null;
      this.luck.setAttribute("aria-pressed", String(state.bet));
      this.luck.title = luckTip(state);
      this.luck.setAttribute("aria-label", "운 " + state.luck + "개. " + this.luck.title);
      this.curse.hidden = !state.cursed;
      this.curse.title = state.bet ? "건 운이 액운을 씻어요. 주사위 하나만 굴려요." : "액운이 붙었어요. 주사위 둘 가운데 낮은 눈을 써요. 이 굴림의 메시지를 보내면 사라져요.";
      this.curse.setAttribute("aria-label", this.curse.title);
      this.journey.innerHTML = state.journey.map((dot) => journeyDot(dot.answerId)).join("");
      this.journey.setAttribute(
        "aria-label",
        state.journey.length ? "이 방의 지난 판정: " + state.journey.map((dot) => dot.final + " " + answerById(dot.answerId).name).join(", ") : "이 방에서 아직 굴리지 않았어요"
      );
    }
    /* ---------- 안에서 쓰는 것 ---------- */
    active() {
      return this.dice.slice(0, this.count);
    }
    /** i번째 주사위가 보여 줄 눈. 주사위를 둘 굴렸는데 판이 하나뿐이면 판정에 쓰인 눈을 보여 줍니다. */
    faceFor(roll, i, shown) {
      if (shown < roll.faces.length) return { face: roll.final, chosen: true };
      return { face: roll.faces[i] ?? roll.final, chosen: i === roll.chosen };
    }
    addDie() {
      const i = this.dice.length;
      const slot = this.root.querySelector('.slot[data-i="' + i + '"]');
      const stageEl = slot?.querySelector(".stage");
      if (!slot || !stageEl) return false;
      try {
        const stage2 = this.lib.createDiceStage(stageEl, {
          theme: "obsidian",
          callbacks: {
            // 판에 닿을 때마다 딱. 뒤로 갈수록 작게.
            onBounce: (index) => this.sound.hit(([1, 0.5, 0.22][index] ?? 0.2) * (i === 0 ? 1 : 0.6)),
            // 눈이 읽히기 시작하는 순간에 결과를 띄웁니다.
            onSettle: () => {
              const roll = this.settling;
              if (roll && this.faceFor(roll, i, this.count).chosen) this.showResult(roll, true);
            }
          }
        });
        const die = { slot, stage: stage2, face: 12 };
        void stage2.roll(die.face, { instant: true, plain: true });
        this.dice.push(die);
        return true;
      } catch {
        if (i === 0) throw new Error("WebGL을 쓸 수 없어요");
        return false;
      }
    }
    applySize() {
      const { layout } = this;
      const n = this.count;
      const size = (this.grown ? layout.grown : layout.rest)[n - 1];
      const rest = layout.rest[n - 1];
      const style = this.root.style;
      style.setProperty("--n", String(n));
      style.setProperty("--s", size + "px");
      style.setProperty("--k", String(size / layout.side));
      style.setProperty("--pad-w", rest * n + GAP * (n - 1) + "px");
      style.setProperty("--pad-h", rest + "px");
      this.root.dataset.dice = String(n);
      this.root.dataset.grown = String(this.grown);
      this.placeCaption(size);
    }
    /** 결과 글자와 번지는 빛을 판정에 쓰인 주사위 아래에 둡니다. */
    placeCaption(size) {
      const center = this.chosenIndex * (size + GAP) + size / 2;
      this.root.style.setProperty("--cx", center + "px");
      this.root.style.setProperty("--fx", PAD + center + "px");
      this.root.style.setProperty("--fy", "calc(100% - " + (HUD_HEIGHT + size / 2) + "px)");
    }
    showResult(roll, fresh) {
      if (this.shownId === roll.id) return;
      this.shownId = roll.id;
      const answer = answerById(roll.answerId);
      const dice = this.active();
      this.chosenIndex = dice.length < roll.faces.length ? 0 : roll.chosen;
      dice.forEach((die, i) => {
        if (i === this.chosenIndex) delete die.slot.dataset.dropped;
        else die.slot.dataset.dropped = "true";
      });
      this.applySize();
      this.caption.querySelector("b").textContent = String(roll.final);
      this.caption.querySelector("span").textContent = answer.name;
      this.caption.dataset.tier = roll.answerId;
      this.caption.hidden = false;
      if (!fresh) {
        delete this.caption.dataset.fresh;
        return;
      }
      retrigger(this.caption, "fresh", "true");
      this.live.textContent = "주사위 " + roll.final + ", " + answer.name;
      this.sound.settle(roll.final);
      if (roll.final === 12) retrigger(this.flash, "kind", "crit");
      if (roll.final === 1) {
        retrigger(this.flash, "kind", "fumble");
        retrigger(this.board, "nudge", "true");
      }
    }
  };
  function luckTip(state) {
    if (state.pending) return "이 판정의 메시지를 보내면 다시 걸 수 있어요.";
    if (state.luck < 1) return "운이 없어요. 아까운 실패나 대성공이 나온 메시지를 보내면 하나 얻어요.";
    if (state.cursed) return state.bet ? "운으로 액운을 씻어요. 눌러서 취소해요." : "운 하나로 액운을 씻어요.";
    return state.bet ? "운을 걸었어요. 주사위 둘 가운데 높은 눈을 써요. 눌러서 취소해요." : "운 하나를 걸면 주사위를 하나 더 굴려 높은 눈을 써요.";
  }
  function retrigger(el, name, value) {
    delete el.dataset[name];
    void el.offsetWidth;
    el.dataset[name] = value;
  }

  // src/page/stage-main.ts
  var SOUND_KEY = "stage-sound";
  var CHAT_FRAME = 'iframe[src*="frame.pingpong.ai"]';
  function startStage(doc = document) {
    const win = doc.defaultView;
    let state = null;
    let view = null;
    let controller = null;
    let placed = "";
    let soundOn = true;
    let failed = false;
    let building = false;
    const send = (message) => {
      try {
        return chrome.runtime.sendMessage(message).catch(() => void 0);
      } catch {
        return Promise.resolve(void 0);
      }
    };
    const hello = (ready) => void send({ type: "stage-hello", ready });
    function measure() {
      const rect = doc.querySelector(CHAT_FRAME)?.getBoundingClientRect();
      const chatRight = rect && rect.width > 0 ? rect.right : null;
      return layoutFor({ width: win.innerWidth, height: win.innerHeight }, chatRight);
    }
    function drop() {
      if (!view) return;
      controller?.setState(null);
      view.remove();
      view = null;
      controller = null;
      placed = "";
      hello(false);
    }
    async function build() {
      if (building) return;
      building = true;
      const lib = await loadStageLib();
      building = false;
      const now = measure();
      if (!lib) failed = true;
      if (!lib || !state || !now || view) return;
      try {
        view = new MarginStageView(doc, lib, now, {
          press: () => controller?.press(),
          toggleBet: () => void send({ type: "stage-bet" }),
          toggleSound: () => {
            soundOn = !soundOn;
            view?.setSound(soundOn);
            void chrome.storage.local.set({ [SOUND_KEY]: soundOn }).catch(() => {
            });
          }
        });
      } catch {
        failed = true;
        return;
      }
      view.setSound(soundOn);
      placed = JSON.stringify(now);
      controller = new StageController(view, send);
      controller.setState(state);
      hello(true);
    }
    function refresh() {
      const layout = measure();
      if (!layout) return drop();
      if (failed) return;
      if (!view) {
        if (state) void build();
        return;
      }
      const key = JSON.stringify(layout);
      if (key !== placed) {
        placed = key;
        view.place(layout);
      }
    }
    try {
      chrome.runtime.onMessage.addListener((message, _sender, sendResponse) => {
        if (message?.type === "dice-state") {
          state = message.state;
          refresh();
          controller?.setState(state);
          sendResponse({ ready: controller !== null });
        } else if (message?.type === "dice-rolled") {
          sendResponse({ accepted: controller?.playFromPanel(message.roll) ?? false });
        }
      });
      void chrome.storage.local.get(SOUND_KEY).then((items) => {
        soundOn = items[SOUND_KEY] !== false;
        view?.setSound(soundOn);
      }).catch(() => {
      });
    } catch {
      failed = true;
    }
    win.addEventListener("resize", refresh);
    return {
      refresh,
      leave() {
        state = null;
        controller?.setState(null);
      }
    };
  }

  // src/page/main.ts
  var CHECK_INTERVAL_MS = 1e3;
  var lastReported;
  var stage = startStage();
  function report() {
    stage.refresh();
    const roomId = parseRoomId(location.href);
    if (roomId === lastReported) return;
    if (lastReported !== void 0) stage.leave();
    lastReported = roomId;
    const message = { type: "room-changed", roomId };
    try {
      chrome.runtime.sendMessage(message).catch(() => {
        lastReported = void 0;
      });
    } catch {
    }
  }
  report();
  setInterval(report, CHECK_INTERVAL_MS);
  addEventListener("popstate", report);
})();
