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

  // src/core/encounter.ts
  var ENCOUNTER_COPY = {
    crisis: {
      word: "위기",
      title: "위기가 찾아왔어요",
      invite: "지금 움직여야 해요. 주사위로 넘겨 볼까요?",
      prompt: "어떻게 벗어날지 적어 보세요"
    },
    clash: {
      word: "대립",
      title: "팽팽한 순간이에요",
      invite: "쉽게 넘어가지 않을 것 같아요. 주사위에 맡겨 볼까요?",
      prompt: "어떻게 설득하거나 맞설지 적어 보세요"
    },
    chance: {
      word: "기회",
      title: "결정적인 순간이에요",
      invite: "흐름을 바꿀 기회예요. 주사위를 굴려 볼까요?",
      prompt: "지금 어떤 말이나 행동을 할지 적어 보세요"
    }
  };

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

  // src/page/encounter-fx.ts
  var FX_HOST = "zeta-dice-fx";
  var FX_MS = 1250;
  var FX_CSS = `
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
  var MOTIF = '<svg viewBox="0 0 64 24" width="64" height="24" fill="none" aria-hidden="true"><line x1="2" y1="12" x2="22" y2="12" stroke="currentColor" stroke-width="1" stroke-opacity="0.65"/><line x1="42" y1="12" x2="62" y2="12" stroke="currentColor" stroke-width="1" stroke-opacity="0.65"/><polygon points="32,3 40,12 32,21 24,12" stroke="currentColor" stroke-width="1.4"/><polygon points="32,7.5 36.2,12 32,16.5 27.8,12" fill="currentColor"/></svg>';
  var EncounterFx = class {
    constructor(doc) {
      this.doc = doc;
    }
    doc;
    host = null;
    timer;
    end = () => this.stop();
    /** 등장 연출을 한 번 보여 줍니다. 이미 지나가는 중이면 처음부터 다시 틉니다. */
    play(kind) {
      this.stop();
      const win = this.doc.defaultView;
      if (!win || win.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return;
      const host = createShadowHost(this.doc, FX_HOST, FX_CSS);
      host.dataset.kind = kind;
      host.setAttribute("aria-hidden", "true");
      const root = this.doc.createElement("div");
      root.innerHTML = '<div class="dim"></div><div class="bar top"></div><div class="bar bottom"></div><div class="center"><div class="rule"></div><span class="motif">' + MOTIF + '</span><strong class="word"></strong><div class="rule"></div></div>';
      root.querySelector(".word").textContent = ENCOUNTER_COPY[kind].word;
      host.shadowRoot.append(...root.childNodes);
      this.doc.documentElement.append(host);
      this.host = host;
      this.timer = setTimeout(this.end, FX_MS + 60);
      win.addEventListener("pointerdown", this.end, true);
      win.addEventListener("keydown", this.end, true);
    }
    /** 남은 연출을 건너뜁니다. */
    stop() {
      clearTimeout(this.timer);
      const win = this.doc.defaultView;
      win?.removeEventListener("pointerdown", this.end, true);
      win?.removeEventListener("keydown", this.end, true);
      this.host?.remove();
      this.host = null;
    }
  };

  // src/page/stage-controller.ts
  var SETTLE_AFTER_MS = 380;
  var AFTER_RESULT_QUIET_MS = 450;
  var SHRINK_AFTER_MS = 1400;
  var PANEL_SPIN_MS = 460;
  var BECKON_QUIET_MS = 1200;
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
    beckonedAt = Number.NEGATIVE_INFINITY;
    settleTimer;
    shrinkTimer;
    /** 프레임이 방의 상태를 알려 왔습니다. null이면 판을 걷습니다. */
    setState(state) {
      const was = this.state;
      this.state = state;
      this.view.render(state);
      if (!state) {
        this.reset();
        return;
      }
      if (this.phase !== "idle") return;
      this.showRest(state);
      const opened = was !== null && (was.can === "blank" || was.can === "blocked") && state.can === "ok";
      if (opened && this.now() - this.beckonedAt >= BECKON_QUIET_MS) {
        this.beckonedAt = this.now();
        this.view.beckon();
      }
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
          if (state.can === "pending") void this.send({ type: "stage-poke" });
          else this.view.hint(state.can);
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
        if (reply && (reply.reason === "blank" || reply.reason === "blocked")) this.view.hint(reply.reason);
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
  var TABLE_ASPECT = 1.6;
  var MIN_MARGIN = 320;
  var MIN_HEIGHT = 480;
  var PAD = 20;
  var HUD_HEIGHT = 84;
  var CAPTION_ROOM = 34;
  var MAX_GROWN = 560;
  var REST = 264;
  function layoutFor(viewport, chatRight) {
    if (chatRight === null) return null;
    const width = viewport.width - chatRight;
    if (width < MIN_MARGIN || viewport.height < MIN_HEIGHT) return null;
    const tallest = (viewport.height - HUD_HEIGHT - CAPTION_ROOM - PAD) * TABLE_ASPECT;
    const grown = Math.floor(Math.min(width - PAD * 2, tallest, MAX_GROWN));
    return { left: Math.round(chatRight), width: Math.round(width), rest: Math.min(REST, grown), grown };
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
  function closeIcon() {
    return '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" aria-hidden="true"><path d="M4 4l8 8M12 4l-8 8"/></svg>';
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

.root { position: absolute; inset: 0; overflow: hidden; color: #fff; --h: calc(var(--w) / ${TABLE_ASPECT}); }

/* 12와 1이 나왔을 때 판 둘레에 한 번 번지는 빛 */
.flash { position: absolute; inset: 0; opacity: 0; --fx: calc(${PAD}px + var(--w) / 2); --fy: calc(100% - ${HUD_HEIGHT}px - var(--h) / 2); }
.flash[data-kind="crit"] {
  background: radial-gradient(circle at var(--fx) var(--fy), rgba(244, 210, 122, 0.36), rgba(244, 210, 122, 0) 52%);
  animation: flash 800ms ease-out;
}
.flash[data-kind="fumble"] {
  background: radial-gradient(circle at var(--fx) var(--fy), rgba(217, 43, 72, 0.34), rgba(217, 43, 72, 0) 42%);
  animation: flash 520ms ease-out;
}
@keyframes flash { 0% { opacity: 0; } 18% { opacity: 1; } 100% { opacity: 0; } }

/* 판: 왼쪽 아래(채팅 칸 옆)에 놓이고, 굴리는 동안 오른쪽 위로 커집니다. */
.board {
  position: absolute; left: ${PAD}px; bottom: ${HUD_HEIGHT}px; width: var(--w); height: var(--h);
  transition: width 260ms var(--ease), height 260ms var(--ease), opacity 200ms ease-out;
}
.root[data-can="blank"] .board, .root[data-can="blocked"] .board { opacity: 0.6; }
.board[data-nudge="true"] { animation: nudge 260ms cubic-bezier(0.3, 0.1, 0.3, 1); }
@keyframes nudge {
  0%, 100% { transform: translateX(0); }
  20% { transform: translateX(-6px); }
  45% { transform: translateX(5px); }
  70% { transform: translateX(-3px); }
}

/* 3D 그림은 늘 가장 큰 크기(--full)로 그려 두고, 판의 크기에 맞춰 줄여 보여 줍니다. 판이 커질 때 다시 그리지 않아도 됩니다. */
.stage {
  position: absolute; left: 0; top: 0; width: var(--full); height: calc(var(--full) / ${TABLE_ASPECT});
  transform-origin: 0 0; transform: scale(var(--k)); transition: transform 260ms var(--ease);
}

/*
 * 결과: 판 아래, 평소 판의 오른쪽 끝에 맞춰 둡니다. 눈을 크게, 등급 이름을 그 아래에 적습니다.
 * 판이 커지거나 줄어도 이 자리는 움직이지 않고, 주사위가 어디에 멈추든 가리지 않습니다.
 */
.caption {
  position: absolute; right: calc(100% - ${PAD - 4}px - var(--pad-w)); bottom: 18px; margin: 0;
  height: ${HUD_HEIGHT - 30}px; display: flex; flex-direction: column; align-items: flex-end; justify-content: center; gap: 4px;
  white-space: nowrap; line-height: 1; font-size: 12.5px; font-weight: 650; letter-spacing: -0.01em;
}
.caption[hidden] { display: none; }
.caption[data-fresh="true"] { animation: caption-in 180ms var(--ease); }
@keyframes caption-in { from { opacity: 0; transform: translateY(4px); } }
.caption b { font-size: 36px; font-weight: 750; font-variant-numeric: tabular-nums; letter-spacing: -0.03em; }
/* 금빛은 12와 운에만 씁니다. */
.caption[data-tier="yes-and"] { color: var(--gold); }
.caption[data-tier="yes"] b { color: #c8b8ff; }
.caption[data-tier="no-but"], .caption[data-tier="no"] { color: rgba(255, 255, 255, 0.78); }
.caption[data-tier="no-and"] { color: #ff8295; }

/* 굴릴 수 없을 때 판을 누르면 판 바로 위에 잠깐 보이는 안내. 누른 자리에서 이유를 알려 줍니다. */
.hint, .coach {
  position: absolute; left: ${PAD + 6}px; bottom: calc(${HUD_HEIGHT}px + var(--h) + 6px); margin: 0;
  height: ${CAPTION_ROOM - 10}px; display: flex; align-items: center; white-space: nowrap;
  font-size: 13px; font-weight: 600; letter-spacing: -0.01em; color: rgba(255, 255, 255, 0.88);
}
.hint[hidden], .coach[hidden] { display: none; }
.hint[data-fresh="true"] { animation: caption-in 180ms var(--ease); }
/* 이 브라우저에서 처음 굴리기 전까지만 보이는 한 줄. 판을 누를 수 있다는 것을 알려 줍니다. */
.coach { font-size: 12.5px; font-weight: 500; color: rgba(255, 255, 255, 0.6); }

/*
 * 인카운터: 캐릭터의 답변이 승부처일 때 판 둘레에 그 종류의 색이 은은하게 남습니다.
 * 테두리 선의 색(운의 금빛, 액운의 붉은빛)과 섞이지 않게 판 바깥의 빛으로만 알립니다.
 */
.root[data-enc="crisis"] { --enc: 224, 82, 104; }
.root[data-enc="clash"] { --enc: 226, 164, 69; }
.root[data-enc="chance"] { --enc: 152, 125, 255; }
.aura {
  position: absolute; left: 0; bottom: ${HUD_HEIGHT - 22}px; width: calc(var(--w) + ${PAD * 2}px); height: calc(var(--h) + 44px);
  opacity: 0; background: radial-gradient(ellipse at 50% 52%, rgba(var(--enc, 152, 125, 255), 0.3), rgba(var(--enc, 152, 125, 255), 0) 70%);
  transition: opacity 320ms ease-out, width 260ms var(--ease), height 260ms var(--ease);
}
.root[data-enc-level="strong"] .aura { opacity: 1; animation: aura 3600ms ease-in-out infinite; }
@keyframes aura { 0%, 100% { opacity: 0.55; } 50% { opacity: 1; } }

/* 판 위의 낱말 하나(위기, 대립, 기회). 누른 자리의 안내가 뜨는 동안에는 자리를 내줍니다. */
.enc {
  position: absolute; left: ${PAD + 4}px; bottom: calc(${HUD_HEIGHT}px + var(--h) + 6px); margin: 0;
  height: ${CAPTION_ROOM - 10}px; display: inline-flex; align-items: center; gap: 7px; padding: 0 2px 0 10px;
  border-radius: 999px; white-space: nowrap; pointer-events: auto;
  font-size: 12.5px; font-weight: 650; letter-spacing: 0.04em; color: rgb(var(--enc));
  background: rgba(var(--enc), 0.12); box-shadow: inset 0 0 0 1px rgba(var(--enc), 0.4);
  transition: bottom 260ms var(--ease);
}
.enc[hidden] { display: none; }
/* 약한 인카운터: 채우지 않은 테두리와 옅은 글자. 판 둘레의 빛은 켜지 않습니다. */
.root[data-enc-level="weak"] .enc { background: transparent; color: rgba(var(--enc), 0.82); box-shadow: inset 0 0 0 1px rgba(var(--enc), 0.32); }
.root[data-enc-level="weak"] .enc i { opacity: 0.6; }
.enc[data-fresh="true"] { animation: caption-in 220ms var(--ease) 620ms backwards; }
.enc i { width: 6px; height: 6px; transform: rotate(45deg); background: rgb(var(--enc)); }
.enc-skip {
  width: 20px; height: 20px; display: grid; place-items: center; border-radius: 999px; color: rgba(255, 255, 255, 0.6);
  transition: color 140ms ease-out, background-color 140ms ease-out;
}
.enc-skip:hover { color: #fff; background: rgba(255, 255, 255, 0.12); }
.enc-skip svg { width: 10px; height: 10px; display: block; }

/* 누르는 자리. 평소에는 판의 크기만큼이고, 판이 커져 있는 동안에는 커진 판 전체입니다. 떠 있는 주사위를 바로 눌러도 눌립니다. */
.pad {
  position: absolute; left: ${PAD}px; bottom: ${HUD_HEIGHT}px;
  width: var(--pad-w); height: calc(var(--pad-w) / ${TABLE_ASPECT});
  pointer-events: auto; border-radius: 18px; -webkit-tap-highlight-color: transparent;
  user-select: none; -webkit-user-select: none;
}
.root[data-grown="true"] .pad { width: var(--w); height: var(--h); }

.hud {
  position: absolute; left: ${PAD + 4}px; bottom: 18px; height: ${HUD_HEIGHT - 30}px;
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
  border-radius: 999px; color: rgba(255, 255, 255, 0.72); transition: color 140ms ease-out, background-color 140ms ease-out;
}
.sound:hover { color: #fff; background: rgba(255, 255, 255, 0.07); }
.sound[aria-pressed="false"] { color: rgba(255, 255, 255, 0.42); }
.journey { display: flex; align-items: center; gap: 6px; height: 16px; padding-left: 2px; }
/* 점마다 마우스를 올리면 그 판정의 눈과 등급이 보입니다. */
.journey span { pointer-events: auto; display: block; width: 14px; height: 14px; }
.journey svg { width: 14px; height: 14px; display: block; }

.sr { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); }

@media (prefers-reduced-motion: reduce) {
  .board, .stage, .caption { transition: none; }
  .flash[data-kind], .board[data-nudge], .caption[data-fresh], .hint[data-fresh] { animation: none; }
  .aura, .enc { transition: none; }
  .root[data-enc-level="strong"] .aura { animation: none; opacity: 0.8; }
  .enc[data-fresh] { animation: none; }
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
  var HINTS = {
    blank: "시도를 먼저 써 주세요",
    blocked: "지금은 입력할 수 없어요"
  };
  var HINT_MS = 2400;
  var ENCOUNTER_FRESH_MS = 3e3;
  var MarginStageView = class {
    host;
    root;
    board;
    flash;
    caption;
    hintLine;
    coachLine;
    encounterChip;
    pad;
    luck;
    curse;
    soundButton;
    journey;
    live;
    sound;
    table;
    layout;
    grown = false;
    /** 멎는 중인 굴림. 눈이 읽히는 순간에 결과를 띄우려고 기억합니다. */
    settling = null;
    /** 지금 결과를 보여 주고 있는 굴림의 id */
    shownId = null;
    hud = "";
    state = null;
    mark = "none";
    hintTimer;
    /** 이 브라우저에서 아직 판으로 굴려 본 적이 없으면 "눌러서 굴리기"를 보여 줍니다. */
    coach = false;
    /** 지금 판에 보여 주고 있는 인카운터의 id */
    encounterId = null;
    handlers;
    constructor(doc, lib, layout, handlers) {
      this.layout = layout;
      this.handlers = handlers;
      this.sound = lib.createDiceSound();
      this.host = createShadowHost(doc, STAGE_HOST, STAGE_CSS);
      this.host.dataset.on = "false";
      const shadow = this.host.shadowRoot;
      this.root = doc.createElement("div");
      this.root.className = "root";
      this.root.innerHTML = '<div class="flash" aria-hidden="true"></div><div class="aura" aria-hidden="true"></div><p class="caption" hidden><b></b><span></span></p><p class="hint" hidden></p><p class="coach" hidden>눌러서 굴리기</p><p class="enc" hidden><i aria-hidden="true"></i><span></span><button type="button" class="enc-skip" aria-label="이번 인카운터 넘기기" title="넘기기">' + closeIcon() + '</button></p><div class="board"><div class="stage"></div></div><button type="button" class="pad" aria-label="주사위 굴리기. 누를 때마다 다시 돌고, 멈추면 눈이 나와요"></button><div class="hud"><div class="row"><button type="button" class="luck" aria-pressed="false"></button><span class="curse" role="img" hidden>' + curseIcon() + '</span><button type="button" class="sound" aria-pressed="true"></button></div><div class="journey" role="img"></div></div><div class="sr" role="status" aria-live="polite"></div>';
      shadow.append(this.root);
      const find = (selector) => this.root.querySelector(selector);
      this.board = find(".board");
      this.flash = find(".flash");
      this.caption = find(".caption");
      this.hintLine = find(".hint");
      this.coachLine = find(".coach");
      this.encounterChip = find(".enc");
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
      this.pad.addEventListener("click", (event) => {
        if (event.detail !== 0) return;
        this.sound.unlock();
        handlers.press();
      });
      this.pad.addEventListener("contextmenu", (event) => event.preventDefault());
      this.luck.addEventListener("click", () => handlers.toggleBet());
      this.soundButton.addEventListener("click", () => handlers.toggleSound());
      find(".enc-skip").addEventListener("click", () => handlers.dismissEncounter());
      doc.documentElement.append(this.host);
      this.applySize();
      try {
        this.table = lib.createTableStage(find(".stage"), {
          onBounce: (strength) => this.sound.hit(strength),
          // 판정에 쓰이는 주사위의 눈이 읽히기 시작하는 순간에 결과를 띄웁니다.
          onSettle: () => this.settling && this.showResult(this.settling, true)
        });
      } catch (error) {
        this.host.remove();
        throw error;
      }
      this.setSound(true);
    }
    /** 창 크기가 바뀌었습니다. 여백에 맞춰 자리와 크기를 다시 잡습니다. */
    place(layout) {
      const resized = layout.grown !== this.layout.grown;
      this.layout = layout;
      this.applySize();
      if (resized) this.table.resize();
    }
    remove() {
      clearTimeout(this.hintTimer);
      this.table.dispose();
      this.host.remove();
    }
    setSound(on) {
      this.sound.setEnabled(on);
      this.soundButton.setAttribute("aria-pressed", String(on));
      this.soundButton.innerHTML = soundIcon(on);
      this.soundButton.title = on ? "주사위 소리 끄기" : "주사위 소리 켜기";
      this.soundButton.setAttribute("aria-label", this.soundButton.title);
    }
    /** 처음 굴리기 전까지 "눌러서 굴리기"를 보여 줄지 */
    setCoach(on) {
      this.coach = on;
      this.syncCoach();
    }
    /* ---------- StageController가 부르는 것 ---------- */
    setDice(count) {
      this.table.setDice(count);
    }
    setGrown(grown) {
      if (grown === this.grown) return;
      this.grown = grown;
      this.applySize();
      this.syncCoach();
    }
    kick(combo) {
      this.clearHint();
      this.table.kick();
      this.sound.chatter(combo);
    }
    async settle(roll) {
      this.settling = roll;
      const tone = roll.answerId.startsWith("yes") ? "good" : "bad";
      await this.table.settle({ faces: roll.faces, chosen: roll.chosen, tone });
      this.showResult(roll, true);
      this.settling = null;
      this.handlers.rolled();
    }
    skip() {
      this.table.skip();
    }
    show(roll) {
      if (this.shownId === roll.id) return;
      this.table.show({ faces: roll.faces, chosen: roll.chosen });
      this.showResult(roll, false);
    }
    clearResult() {
      if (this.shownId === null) return;
      this.shownId = null;
      this.caption.hidden = true;
      this.table.clear();
      this.applyMark();
    }
    putDown() {
      this.settling = null;
      this.table.putDown();
    }
    nudge() {
      retrigger(this.board, "nudge", "true");
    }
    hint(reason) {
      clearTimeout(this.hintTimer);
      const encounter = this.state?.encounter;
      const text = reason === "blank" && encounter ? ENCOUNTER_COPY[encounter.kind].prompt : HINTS[reason];
      this.hintLine.textContent = text;
      this.hintLine.hidden = false;
      retrigger(this.hintLine, "fresh", "true");
      this.live.textContent = text;
      this.hintTimer = setTimeout(() => this.clearHint(), HINT_MS);
      this.syncCoach();
    }
    beckon() {
      this.table.beckon();
    }
    render(state) {
      this.host.dataset.on = String(state !== null);
      this.state = state;
      this.renderEncounter(state);
      if (!state) return this.clearHint();
      this.root.dataset.can = state.can;
      this.pad.title = state.can === "blank" && state.encounter ? ENCOUNTER_COPY[state.encounter.kind].prompt + "." : PAD_TIPS[state.can];
      if (state.can === "ok" || state.can === "pending") this.clearHint();
      this.applyMark();
      this.syncCoach();
      const key = JSON.stringify([state.luck, state.bet, state.cursed, state.pending !== null, state.journey]);
      if (key === this.hud) return;
      this.hud = key;
      this.luck.innerHTML = Array.from({ length: MAX_LUCK }, (_, i) => luckPip(i < state.luck)).join("");
      this.luck.disabled = state.luck < 1 || state.pending !== null;
      this.luck.setAttribute("aria-pressed", String(state.bet));
      this.luck.title = luckTip(state);
      this.luck.setAttribute("aria-label", "운 " + state.luck + "개. " + this.luck.title);
      this.curse.hidden = !state.cursed;
      this.curse.title = state.bet ? "건 운이 액운을 씻어요. 주사위 하나만 굴려요." : "액운이 붙었어요. 주사위 둘 가운데 낮은 눈을 써요. 이 굴림의 메시지를 보내면 사라져요.";
      this.curse.setAttribute("aria-label", this.curse.title);
      this.journey.innerHTML = state.journey.map((dot) => '<span title="' + dot.final + " " + answerById(dot.answerId).name + '">' + journeyDot(dot.answerId) + "</span>").join("");
      this.journey.setAttribute(
        "aria-label",
        state.journey.length ? "이 방의 지난 판정: " + state.journey.map((dot) => dot.final + " " + answerById(dot.answerId).name).join(", ") : "이 방에서 아직 굴리지 않았어요"
      );
    }
    /* ---------- 안에서 쓰는 것 ---------- */
    clearHint() {
      clearTimeout(this.hintTimer);
      this.hintLine.hidden = true;
      this.syncCoach();
    }
    /**
     * 판 위의 한 줄 자리에는 한 번에 하나만 둡니다. 누른 자리의 안내가 가장 먼저이고, 그다음이 인카운터의 낱말,
     * 마지막이 "눌러서 굴리기"입니다. "눌러서 굴리기"는 굴릴 수 있고 판이 평소 크기일 때만 보입니다.
     */
    syncCoach() {
      const encounter = this.state?.encounter != null;
      this.encounterChip.hidden = !(encounter && this.hintLine.hidden);
      this.coachLine.hidden = !(this.coach && this.state?.can === "ok" && !this.grown && this.hintLine.hidden && !encounter);
    }
    /**
     * 인카운터가 떠 있는 동안 판 위에 낱말 하나가 놓입니다. 강한 인카운터면 판 둘레에 그 종류의 색이 은은하게 남고,
     * 약한 인카운터면 낱말만 옅게 놓입니다.
     * 여백의 글자는 이 낱말 하나뿐이고, 풀어 쓴 설명은 마우스를 올렸을 때와 화면 낭독기에만 줍니다.
     */
    renderEncounter(state) {
      const encounter = state?.encounter ?? null;
      if ((encounter?.id ?? null) === this.encounterId) return;
      this.encounterId = encounter?.id ?? null;
      if (!encounter) {
        delete this.root.dataset.enc;
        delete this.root.dataset.encLevel;
        this.syncCoach();
        return;
      }
      const copy = ENCOUNTER_COPY[encounter.kind];
      this.root.dataset.enc = encounter.kind;
      this.root.dataset.encLevel = encounter.level;
      this.encounterChip.querySelector("span").textContent = copy.word;
      this.encounterChip.title = copy.title + " " + copy.invite;
      this.syncCoach();
      if (Date.now() - encounter.raisedAt > ENCOUNTER_FRESH_MS) return;
      retrigger(this.encounterChip, "fresh", "true");
      this.live.textContent = copy.word + ". " + copy.title + " " + copy.invite;
    }
    /**
     * 판 테두리 선의 색을 정합니다.
     * 굴리기 전에는 운을 걸면 금빛, 액운이 붙으면 붉은빛입니다. 둘이 겹치면 서로 지워지므로 평소 색입니다.
     * 굴린 뒤에는 결과가 나올 때까지 그 굴림의 색을 그대로 두고, 결과를 보여 주는 동안(보내지 않은 판정)에는 선을 끕니다.
     */
    applyMark() {
      const state = this.state;
      if (!state) return;
      const pending = state.pending;
      let mark;
      if (pending) mark = this.shownId === pending.id ? "off" : pending.mark ?? "none";
      else mark = state.bet === state.cursed ? "none" : state.bet ? "bet" : "curse";
      if (mark === this.mark) return;
      this.mark = mark;
      this.table.setMark(mark);
    }
    applySize() {
      const { layout } = this;
      const width = this.grown ? layout.grown : layout.rest;
      this.host.style.setProperty("--left", layout.left + "px");
      const style = this.root.style;
      style.setProperty("--full", layout.grown + "px");
      style.setProperty("--w", width + "px");
      style.setProperty("--k", String(width / layout.grown));
      style.setProperty("--pad-w", layout.rest + "px");
      this.root.dataset.grown = String(this.grown);
    }
    showResult(roll, fresh) {
      if (this.shownId === roll.id) return;
      this.shownId = roll.id;
      this.clearHint();
      this.applyMark();
      const answer = answerById(roll.answerId);
      const pair = roll.faces.length > 1 ? "주사위 둘: " + roll.faces.join(", ") + " 가운데 " + roll.final : "";
      this.caption.querySelector("b").textContent = String(roll.final);
      this.caption.querySelector("span").textContent = answer.name;
      this.caption.title = pair;
      this.caption.dataset.tier = roll.answerId;
      this.caption.hidden = false;
      if (!fresh) {
        delete this.caption.dataset.fresh;
        return;
      }
      retrigger(this.caption, "fresh", "true");
      this.live.textContent = "주사위 " + roll.final + ", " + answer.name + (pair ? " (" + pair + ")" : "");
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
  var ROLLED_KEY = "stage-rolled";
  var STAGE_KEY = "stage-enabled";
  var CHAT_FRAME = 'iframe[src*="frame.pingpong.ai"]';
  function startStage(doc = document) {
    const win = doc.defaultView;
    let state = null;
    let view = null;
    let controller = null;
    let placed = "";
    let soundOn = true;
    let coachOn = false;
    let settingsLoaded = false;
    let stageOn = true;
    let failed = false;
    let building = false;
    const fx = new EncounterFx(doc);
    let playedEncounter = null;
    const send = (message) => {
      try {
        return chrome.runtime.sendMessage(message).catch(() => void 0);
      } catch {
        return Promise.resolve(void 0);
      }
    };
    const hello = (ready) => void send({ type: "stage-hello", ready });
    function followEncounter() {
      const encounter = state?.encounter ?? null;
      if (!encounter) return fx.stop();
      if (encounter.id === playedEncounter) return;
      playedEncounter = encounter.id;
      if (encounter.fx && Date.now() - encounter.raisedAt <= ENCOUNTER_FRESH_MS) fx.play(encounter.kind);
    }
    function measure() {
      if (!settingsLoaded || !stageOn) return null;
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
          },
          rolled: () => {
            if (!coachOn) return;
            coachOn = false;
            view?.setCoach(false);
            void chrome.storage.local.set({ [ROLLED_KEY]: true }).catch(() => {
            });
          },
          dismissEncounter: () => void send({ type: "stage-dismiss" })
        });
      } catch {
        failed = true;
        return;
      }
      view.setSound(soundOn);
      view.setCoach(coachOn);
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
          followEncounter();
          sendResponse({ ready: controller !== null });
        } else if (message?.type === "dice-rolled") {
          sendResponse({ accepted: controller?.playFromPanel(message.roll) ?? false });
        } else if (message?.type === "dice-fx-skip") {
          fx.stop();
        }
      });
      void chrome.storage.local.get([SOUND_KEY, ROLLED_KEY, STAGE_KEY]).then((items) => {
        soundOn = items[SOUND_KEY] !== false;
        coachOn = items[ROLLED_KEY] !== true;
        stageOn = items[STAGE_KEY] !== false;
        view?.setSound(soundOn);
        view?.setCoach(coachOn);
      }).catch(() => {
      }).finally(() => {
        settingsLoaded = true;
        refresh();
      });
      chrome.storage.onChanged.addListener((changes, area) => {
        if (area !== "local" || !(STAGE_KEY in changes)) return;
        stageOn = changes[STAGE_KEY]?.newValue !== false;
        refresh();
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
        fx.stop();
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
