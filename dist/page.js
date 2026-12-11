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

  // src/contract/messages.ts
  var ROUTES = {
    "room-changed": { from: "page", to: "background" },
    "room-title": { from: "page", to: "background" },
    "get-room": { from: "frame", to: "background" },
    room: { from: "background", to: "frame" },
    "get-tab-room": { from: "popup", to: "background" },
    "dice-state": { from: "frame", to: "page" },
    "dice-rolled": { from: "frame", to: "page" },
    "dice-fx-skip": { from: "frame", to: "page" },
    "dice-full-key": { from: "frame", to: "page" },
    "stage-hello": { from: "page", to: "frame" },
    "stage-roll": { from: "page", to: "frame" },
    "stage-bet": { from: "page", to: "frame" },
    "stage-poke": { from: "page", to: "frame" },
    "stage-played": { from: "page", to: "frame" },
    "stage-dismiss": { from: "page", to: "frame" },
    "stage-full": { from: "page", to: "frame" },
    "encounter-judge": { from: "frame", to: "background" },
    "theme-pick": { from: "frame", to: "background" }
  };
  function isMessageType(type) {
    return typeof type === "string" && Object.hasOwn(ROUTES, type);
  }

  // src/shared/bridge.ts
  function ask(message) {
    try {
      return chrome.runtime.sendMessage(message).catch(() => void 0);
    } catch {
      return Promise.resolve(void 0);
    }
  }
  function tell(message, missed) {
    try {
      chrome.runtime.sendMessage(message).catch(() => missed?.());
    } catch {
    }
  }
  function answer(result, sendResponse) {
    if (result instanceof Promise) {
      result.then(sendResponse, () => sendResponse(void 0));
      return true;
    }
    if (result !== void 0) sendResponse(result);
    return void 0;
  }
  function listen(handlers) {
    try {
      chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
        const type = message?.type;
        if (!isMessageType(type)) return;
        const handle = handlers[type];
        if (typeof handle !== "function") return;
        return answer(handle(message, sender), sendResponse);
      });
      return true;
    } catch {
      return false;
    }
  }

  // src/zeta/selectors.ts
  var ZETA = {
    /** 입력 영역 전체. 굴림 패널을 이 요소 위쪽에 띄웁니다. */
    bottomDock: '[data-testid="chat-bottom-dock"]',
    /** 둥근 입력 상자. 안에 textarea와 버튼 묶음이 있습니다. */
    composer: '[data-testid="composer-input-box"]',
    /** 입력 상자 안에서 찾지 못할 때 쓰는 입력창 선택자 */
    textareaFallback: 'textarea[name="message"], textarea[placeholder="내용 입력하기"]',
    sendButton: '[data-testid="chat-send-button"]',
    /** 가상 목록의 메시지 한 개. 스크롤하면 사라졌다가 새 요소로 다시 생깁니다. */
    messageItem: "[data-index][data-key]",
    /** 메시지 안의 프로필 이미지 버튼 */
    avatarImage: "button img",
    /** 바깥 페이지에서 본 채팅 칸. 이 주소의 iframe이고, 그 오른쪽이 판을 올리는 여백입니다. */
    chatFrame: 'iframe[src*="frame.pingpong.ai"]',
    /**
     * 바깥 페이지 위쪽의 방 제목(플롯 이름). 누르면 플롯 프로필로 가는 버튼이고, 접근성 이름이 "Open plot profile"입니다(2026-12-12 실제 제타에서 확인).
     * 테마를 고를 때 그림 주소로 플롯을 찾지 못하면 이 제목으로 공개 검색을 합니다.
     */
    roomTitle: 'button[aria-label="Open plot profile"]'
  };
  function readRoomTitle(root) {
    const title = (root.querySelector(ZETA.roomTitle)?.textContent ?? "").replace(/\s+/g, " ").trim();
    return title ? title.slice(0, 100) : null;
  }

  // src/core/encounter-colors.ts
  var ENCOUNTER_RGB = {
    crisis: [224, 82, 104],
    clash: [226, 164, 69],
    chance: [63, 201, 180]
  };
  function encounterRgb(kind) {
    return ENCOUNTER_RGB[kind].join(", ");
  }
  function encounterVars(selector, name) {
    return Object.keys(ENCOUNTER_RGB).map((kind) => selector(kind) + " { " + name + ": " + encounterRgb(kind) + "; }").join("\n");
  }

  // src/ui/motion.ts
  function prefersReducedMotion(win = typeof window === "undefined" ? void 0 : window) {
    return win?.matchMedia?.("(prefers-reduced-motion: reduce)").matches ?? false;
  }
  function retrigger(el, name, value) {
    delete el.dataset[name];
    void el.offsetWidth;
    el.dataset[name] = value;
  }

  // src/ui/shadow.ts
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

  // src/core/encounter-kinds.ts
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

  // src/page/encounter-plate.ts
  function plateCss(sel) {
    return `
${sel} {
  display: inline-block; padding: 0.1em 0.46em 0.14em; white-space: nowrap; line-height: 1; isolation: isolate;
  font-family: -apple-system, BlinkMacSystemFont, "Apple SD Gothic Neo", "Pretendard", sans-serif;
  font-weight: 900; letter-spacing: -0.02em; color: #0b0b0e; text-shadow: 0.055em 0.055em 0 rgba(255, 255, 255, 0.9);
}
${sel}::before, ${sel}::after { content: ""; position: absolute; inset: 0; transform: skewX(-14deg); }
${sel}::before { z-index: -1; background: rgb(var(--enc)); box-shadow: 0 16px 34px -12px rgba(0, 0, 0, 0.85); }
${sel}::after { z-index: -2; background: #050507; translate: 0.16em 0.16em; rotate: 2deg; }
${sel} .lt { display: inline-block; rotate: -3deg; }
${sel} .lt:nth-child(even) { rotate: 3deg; scale: 0.86; translate: 0 0.05em; }
${sel} .lt:first-child { scale: 1.14; rotate: -5deg; }
`;
  }
  function fillPlate(el, kind) {
    const doc = el.ownerDocument;
    el.replaceChildren(
      ...Array.from(ENCOUNTER_COPY[kind].word).map((letter) => {
        const span = doc.createElement("span");
        span.className = "lt";
        span.textContent = letter;
        return span;
      })
    );
  }

  // src/contract/timing.ts
  var ENCOUNTER_FX_MS = 1250;
  var ENCOUNTER_FX_SKIP_WINDOW_MS = ENCOUNTER_FX_MS + 150;

  // src/page/stage-timing.ts
  var WIPE_BANDS = 7;
  var WIPE_STAGGER = 8;
  var WIPE_OUT_STAGGER = 6;
  var WIPE_IN_MS = 380;
  var WIPE_COVER_MS = 180;
  var WIPE_OUT_MS = 240;
  var WIPE_CLEAR_GRACE_MS = 40;
  var BARS_AT_MS = WIPE_COVER_MS - 30;
  var FRAME_AT_MS = WIPE_COVER_MS + 40;
  var FOE_PANEL_AT_MS = WIPE_COVER_MS;
  var ME_PANEL_AT_MS = WIPE_COVER_MS + 60;
  var PANEL_IN_MS = 360;
  var ENC_STAMP_AT_MS = WIPE_COVER_MS + 20;
  var ENC_STAMP_MS = 450;
  var ENC_STAMP_END_MS = ENC_STAMP_AT_MS + ENC_STAMP_MS;
  var ENC_GLOW_MS = 900;
  var ROLL_ENC_CLEAR_MS = Math.max(ENC_GLOW_MS, ENC_STAMP_END_MS) + 60;
  var SAY_OPEN_MS = 360;
  var TYPE_START_MS = 100;
  var TYPE_STEP_MS = 42;
  var TYPE_MIN_MS = 300;
  var TYPE_MAX_MS = 580;
  var TYPE_BEAT_MS = 100;
  var ME_ALONE_MS = 420;
  var ME_TYPE_START_MS = 80;
  var ME_TYPE_STEP_MS = 24;
  var ME_TYPE_MIN_MS = 240;
  var ME_TYPE_MAX_MS = 480;
  var ME_FLASH_MS = 280;
  var THROW_REST_MS = 200;
  var ENC_SAY_OPEN_MS = ENC_STAMP_END_MS - 30;
  var ENC_TYPE_MAX_MS = 480;
  var ENC_TYPE_BEAT_MS = 80;
  var ENC_ME_TYPE_MAX_MS = 420;
  var ENC_THROW_REST_MS = 120;
  var NORMAL_INTRO = {
    sayOpen: SAY_OPEN_MS,
    meAlone: ME_ALONE_MS,
    typeMax: TYPE_MAX_MS,
    beat: TYPE_BEAT_MS,
    meTypeMax: ME_TYPE_MAX_MS,
    rest: THROW_REST_MS,
    silent: 0
  };
  var ENCOUNTER_INTRO = {
    sayOpen: ENC_SAY_OPEN_MS,
    meAlone: ENC_SAY_OPEN_MS,
    typeMax: ENC_TYPE_MAX_MS,
    beat: ENC_TYPE_BEAT_MS,
    meTypeMax: ENC_ME_TYPE_MAX_MS,
    rest: ENC_THROW_REST_MS,
    silent: ENC_STAMP_END_MS
  };
  var CUE_AT_MS = WIPE_COVER_MS + 120;
  var ENC_CUE_AT_MS = ENC_STAMP_AT_MS + 260;
  var CUE_STEP_MS = 70;
  var FX_MS = ENCOUNTER_FX_MS;
  var FX_COVER_MS = 550;
  var ENC_CHIP_SLAM_AT_MS = FX_COVER_MS + 70;
  var ENC_CHIP_NOTE_AT_MS = ENC_CHIP_SLAM_AT_MS + 200;
  var ENCOUNTER_FRESH_MS = 3e3;
  function isFreshEncounter(encounter, now) {
    return now - encounter.raisedAt <= ENCOUNTER_FRESH_MS;
  }
  var THROW_MS = 1550;
  var RESULT_FX_MS = 850;
  var SETTLE_HOLD_MS = THROW_MS + RESULT_FX_MS;

  // src/page/encounter-fx.ts
  var FX_HOST = "zeta-dice-fx";
  var at = (ms) => Math.round(ms / FX_MS * 1e3) / 10 + "%";
  var FX_CSS = `
:host {
  all: initial; position: fixed; inset: 0; z-index: 5; pointer-events: none; overflow: hidden; color-scheme: dark;
  --enc: 224, 82, 104; --fs: clamp(40px, 8vh, 76px); --edge: clamp(30px, 6.5vh, 58px);
}
${encounterVars((kind) => ':host([data-kind="' + kind + '"])', "--enc")}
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

${plateCss(".plate")}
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
      if (!win || prefersReducedMotion(win)) return;
      const host = createShadowHost(this.doc, FX_HOST, FX_CSS);
      host.dataset.kind = kind;
      host.setAttribute("aria-hidden", "true");
      const root = this.doc.createElement("div");
      root.innerHTML = '<div class="dim"></div><div class="edge top"><i class="bar"></i><i class="slash s1"></i><i class="slash s2"></i></div><div class="edge bottom"><i class="bar"></i><i class="slash s1"></i><i class="slash s2"></i></div><div class="cut"></div><strong class="plate"></strong>';
      fillPlate(root.querySelector(".plate"), kind);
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

  // src/page/frame-port.ts
  var ChromeFramePort = class {
    hello(ready) {
      tell({ type: "stage-hello", ready });
    }
    roll(holdMs) {
      return ask(holdMs === void 0 ? { type: "stage-roll" } : { type: "stage-roll", holdMs });
    }
    played(rollId) {
      tell({ type: "stage-played", rollId });
    }
    toggleBet() {
      tell({ type: "stage-bet" });
    }
    poke() {
      tell({ type: "stage-poke" });
    }
    dismissEncounter() {
      tell({ type: "stage-dismiss" });
    }
    fullChanged(on) {
      tell({ type: "stage-full", on });
    }
    listen(requests) {
      return listen({
        "dice-state": (message) => requests.state(message.state),
        "dice-rolled": (message) => requests.rolled(message.roll),
        "dice-fx-skip"() {
          requests.fxSkip();
        },
        "dice-full-key"() {
          requests.fullKey();
        }
      });
    }
  };

  // src/page/stage-controller.ts
  var SETTLE_AFTER_MS = 380;
  var AFTER_RESULT_QUIET_MS = 450;
  var SHRINK_AFTER_MS = 1400;
  var FULL_HOLD_MS = 2100;
  var MASH_GRACE_MS = 800;
  var PANEL_SPIN_MS = 460;
  var BECKON_QUIET_MS = 1200;
  function wantsFull(mode, reducedMotion) {
    if (reducedMotion) return false;
    return mode === "always";
  }
  var StageController = class {
    constructor(view, frame, now = () => performance.now(), reducedMotion = () => prefersReducedMotion()) {
      this.view = view;
      this.frame = frame;
      this.now = now;
      this.reducedMotion = reducedMotion;
    }
    view;
    frame;
    now;
    reducedMotion;
    state = null;
    phase = "idle";
    presses = 0;
    resultAt = Number.NEGATIVE_INFINITY;
    beckonedAt = Number.NEGATIVE_INFINITY;
    pressedAt = Number.NEGATIVE_INFINITY;
    /** 지금 전체 화면인지 */
    full = false;
    /** 이번 굴림을 연 인카운터의 종류 */
    rollKind = null;
    /** 멎는 동안 닫아 달라는 누름이 있었는지. 결과가 나오면 기다리지 않고 닫습니다. */
    closeWhenDone = false;
    /** 굴림마다 하나씩 늘어납니다. 늦게 도착한 타이머가 다음 굴림을 건드리지 않게 합니다. */
    turn = 0;
    settleTimer;
    shrinkTimer;
    fullTimer;
    introTimer;
    /** 도입이 끝나면 부를 것. 도입 중이 아니면 null입니다. */
    introEnd = null;
    introDone = Promise.resolve();
    /** 도입이 끝나는 때(now 기준). 도입 중이 아니면 음의 무한대입니다. */
    introUntil = Number.NEGATIVE_INFINITY;
    /** 패널에서 굴린 눈을 받아 판이 먼저 도는 것이 끝나는 때(now 기준) */
    spinUntil = Number.NEGATIVE_INFINITY;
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
      if (opened && !this.full && this.now() - this.beckonedAt >= BECKON_QUIET_MS) {
        this.beckonedAt = this.now();
        this.view.beckon();
      }
    }
    /** 지금 전체 화면인지 */
    isFull() {
      return this.full;
    }
    /**
     * 지금 굴림의 연출이 끝나기까지 판이 예상하는 길이(ms). 던질 수 있게 되기까지(남은 도입, 패널 굴림의 첫 돌기)에
     * 던짐과 결과 연출(SETTLE_HOLD_MS)을 더합니다. 프레임은 이 값에 여유를 더해 연출이 끝났다는 소식을 기다립니다.
     */
    holdMs() {
      const now = this.now();
      return Math.max(0, this.introUntil - now, this.spinUntil - now) + SETTLE_HOLD_MS;
    }
    /** 유저가 판을 눌렀습니다. 전체 화면에서는 화면 어디를 눌러도 여기로 옵니다. */
    press() {
      const state = this.state;
      if (!state || this.phase === "asking") return;
      const now = this.now();
      if (this.phase === "holding") {
        this.presses += 1;
        this.pressedAt = now;
        this.view.kick(this.presses);
        return;
      }
      if (this.phase === "settling") {
        this.view.skip();
        if (this.full && now - this.pressedAt >= MASH_GRACE_MS) this.closeWhenDone = true;
        this.pressedAt = now;
        return;
      }
      if (this.phase === "idle") {
        if (now - this.resultAt < AFTER_RESULT_QUIET_MS) return;
        if (this.full) return this.closeFull();
        if (state.can !== "ok") {
          this.view.nudge();
          if (state.can === "pending") this.frame.poke();
          else this.view.hint(state.can);
          return;
        }
        this.begin();
        this.view.clearResult();
        this.view.setLineup(state.lineup);
        this.openWith(state.encounter?.kind ?? null);
        this.view.setGrown(true);
        this.openFull(wantsFull(state.scene.full, this.reducedMotion()));
      }
      this.phase = "spinning";
      this.presses += 1;
      this.pressedAt = now;
      this.view.kick(this.presses);
      clearTimeout(this.settleTimer);
      this.settleTimer = setTimeout(() => void this.ask(), SETTLE_AFTER_MS);
    }
    /**
     * 판 바깥에서 키를 눌렀습니다(전체 화면일 때만 불립니다). 멎는 중이면 남은 연출을 건너뛰고 결과가 나오면 닫고,
     * 결과를 띄워 둔 채면 바로 닫습니다. 도는 중에는 아무 일도 하지 않습니다. 눈은 아직 정해지지 않았습니다.
     * 도입 중이면 도입을 끊고, 결과가 나오자마자 닫습니다.
     */
    dismiss() {
      if (!this.full) return;
      if (this.introEnd && this.phase !== "idle") {
        this.view.endIntro();
        this.finishIntro();
        this.closeWhenDone = true;
      } else if (this.phase === "settling") {
        this.view.skip();
        this.closeWhenDone = true;
      } else if (this.phase === "idle") {
        this.closeFull();
      }
    }
    /**
     * 프레임의 패널에서 굴렸습니다. 판이 잠깐 돌다가 그 눈으로 멈춥니다.
     * 판이 맡을 수 없으면 false를 돌려주고, 프레임이 패널 안에서 굴립니다.
     */
    playFromPanel(roll) {
      if (!this.state || this.phase === "asking" || this.phase === "holding" || this.phase === "settling") return false;
      clearTimeout(this.settleTimer);
      const spinning = this.phase === "spinning";
      if (!spinning) this.begin();
      this.phase = "holding";
      this.view.clearResult();
      this.view.setLineup(roll.sides);
      if (!spinning) this.openWith(roll.encounter ?? null);
      this.view.setGrown(true);
      this.openFull(wantsFull(this.state.scene.full, this.reducedMotion()));
      if (spinning) {
        void this.play(roll);
      } else {
        const turn = this.turn;
        this.view.kick(1);
        this.presses = 1;
        this.spinUntil = this.now() + PANEL_SPIN_MS;
        setTimeout(() => {
          if (turn !== this.turn || this.phase !== "holding") return;
          this.presses += 1;
          this.view.kick(this.presses);
        }, PANEL_SPIN_MS / 2);
        setTimeout(() => turn === this.turn && this.phase === "holding" && void this.play(roll), PANEL_SPIN_MS);
      }
      return true;
    }
    /** 새 굴림을 시작합니다. 앞 굴림이 남긴 타이머와 전체 화면을 정리합니다. */
    begin() {
      this.turn += 1;
      this.closeWhenDone = false;
      this.spinUntil = Number.NEGATIVE_INFINITY;
      clearTimeout(this.shrinkTimer);
      clearTimeout(this.fullTimer);
      this.finishIntro();
      if (this.full) {
        this.full = false;
        this.view.setFull(false);
      }
    }
    async ask() {
      this.phase = "asking";
      const turn = this.turn;
      const reply = await this.frame.roll(this.holdMs());
      if (this.phase !== "asking" || turn !== this.turn) return;
      if (!reply?.ok) {
        this.view.putDown();
        this.closeWhenDone = true;
        this.toIdle();
        if (reply && (reply.reason === "blank" || reply.reason === "blocked")) this.view.hint(reply.reason);
        return;
      }
      await this.play(reply.roll);
    }
    async play(roll) {
      this.phase = "holding";
      const turn = this.turn;
      this.view.setLineup(roll.sides);
      if (this.state && !this.full) {
        const kind = roll.encounter ?? null;
        if (kind !== null && kind !== this.rollKind) this.openWith(kind);
        this.openFull(wantsFull(this.state.scene.full, this.reducedMotion()));
      }
      if (this.introEnd) {
        await this.introDone;
        if (this.phase !== "holding" || turn !== this.turn) return;
      }
      this.phase = "settling";
      await this.view.settle(roll);
      if (this.phase !== "settling" || turn !== this.turn) return;
      this.resultAt = this.now();
      this.frame.played(roll.id);
      this.toIdle();
    }
    toIdle() {
      this.phase = "idle";
      this.presses = 0;
      clearTimeout(this.shrinkTimer);
      clearTimeout(this.fullTimer);
      if (this.full) {
        if (this.closeWhenDone) this.closeFull();
        else this.fullTimer = setTimeout(() => this.closeFull(), FULL_HOLD_MS);
      } else {
        this.shrinkTimer = setTimeout(() => this.view.setGrown(false), SHRINK_AFTER_MS);
      }
      this.closeWhenDone = false;
      if (this.state) this.showRest(this.state);
    }
    /** 이번 굴림을 연 인카운터의 종류를 판에 알립니다. */
    openWith(kind) {
      this.rollKind = kind;
      this.view.encounterRoll(kind);
    }
    openFull(on) {
      if (!on || this.full) return;
      this.full = true;
      this.view.setFull(true);
      const ms = this.view.intro();
      if (ms <= 0) return;
      this.introUntil = this.now() + ms;
      this.introDone = new Promise((resolve) => {
        this.introEnd = resolve;
      });
      this.introTimer = setTimeout(() => this.finishIntro(), ms);
    }
    /** 도입을 끝냅니다. 기다리던 굴림이 있으면 이제 던집니다. */
    finishIntro() {
      clearTimeout(this.introTimer);
      this.introUntil = Number.NEGATIVE_INFINITY;
      const end = this.introEnd;
      this.introEnd = null;
      end?.();
    }
    /** 전체 화면을 닫고 여백의 작은 판으로 바로 돌아갑니다. 결과는 작은 판 아래에 남습니다. */
    closeFull() {
      clearTimeout(this.fullTimer);
      this.finishIntro();
      if (!this.full) return;
      this.full = false;
      this.view.setFull(false);
      this.view.setGrown(false);
    }
    /** 놓여 있는 판의 모습: 보내지 않은 판정이 있으면 그 눈을, 없으면 다음에 굴릴 주사위를 보여 줍니다. */
    showRest(state) {
      if (state.pending) {
        this.view.setLineup(state.pending.sides);
        this.view.show(state.pending);
      } else {
        this.view.clearResult();
        this.view.setLineup(state.lineup);
      }
    }
    reset() {
      clearTimeout(this.settleTimer);
      clearTimeout(this.shrinkTimer);
      clearTimeout(this.fullTimer);
      if (this.phase !== "idle") this.view.putDown();
      this.phase = "idle";
      this.presses = 0;
      this.turn += 1;
      this.spinUntil = Number.NEGATIVE_INFINITY;
      this.finishIntro();
      this.closeWhenDone = false;
      if (this.full) {
        this.full = false;
        this.view.setFull(false);
      }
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
  var CARD_TOP = 24;
  var CARD_MIN = 64;
  var CARD_MAX = 208;
  var CARD_ROOM = CARD_TOP + CARD_MIN + 16;
  var MAX_GROWN = 560;
  var REST = 264;
  function layoutFor(viewport, chatRight) {
    if (chatRight === null) return null;
    const width = viewport.width - chatRight;
    if (width < MIN_MARGIN || viewport.height < MIN_HEIGHT) return null;
    const tallest = (viewport.height - HUD_HEIGHT - CAPTION_ROOM - PAD - CARD_ROOM) * TABLE_ASPECT;
    const grown = Math.floor(Math.min(width - PAD * 2, tallest, MAX_GROWN));
    const grownLeft = Math.max(PAD, Math.floor((width - grown) / 2));
    const tableTop = viewport.height - HUD_HEIGHT - grown / TABLE_ASPECT;
    const room = tableTop - CAPTION_ROOM - CARD_TOP - 8;
    const card2 = Math.floor(Math.max(CARD_MIN, Math.min(CARD_MAX, width * 0.34, room)));
    return {
      left: Math.round(chatRight),
      width: Math.round(width),
      height: Math.round(viewport.height),
      rest: Math.min(REST, grown),
      grown,
      grownLeft,
      card: card2
    };
  }
  var FULL_ASPECT = 2.1;
  var FULL_HEADROOM = 0.45;
  var FULL_BAR = 0.09;
  var PANEL_H = 0.36;
  var PANEL_MIN = 200;
  var PANEL_MAX = 400;
  var PANEL_RATIO = 0.66;
  var PANEL_SLANT = 0.16;
  var PANEL_INTO_BAR = 0.3;
  var SAY_GAP = 14;
  var CUE_ROW = 22;
  var CUE_GAP = 4;
  function cueRoom(bar) {
    return Math.max(0, Math.min(2, Math.floor((bar - 8 + CUE_GAP) / (CUE_ROW + CUE_GAP))));
  }
  var SAY_CLEAR = 8;
  var SAY_LINES = 3;
  var SAY_PAD = 22;
  function sayFont(width) {
    return Math.min(18, Math.max(15, width * 0.0105));
  }
  function wordFont(height) {
    return Math.round(Math.min(84, Math.max(40, height * 0.072)));
  }
  var WORD_PLATE = 1.24;
  var WORD_ABOVE = 0.65;
  var TRAY_SIDE = 0.115;
  var TRAY_TOP = 0.235;
  var TRAY_BOTTOM = 0.975;
  var THROW_APEX = 0.28;
  var APEX_ROOM = 12;
  function fullLayoutFor(viewport) {
    const { width, height } = viewport;
    const bar = Math.round(height * FULL_BAR);
    const panelHeight = Math.round(Math.min(PANEL_MAX, Math.max(PANEL_MIN, height * PANEL_H)));
    const panelWidth = Math.round(panelHeight * PANEL_RATIO);
    const panel2 = {
      width: panelWidth,
      height: panelHeight,
      slant: Math.round(panelWidth * PANEL_SLANT),
      edge: Math.round(Math.max(20, width * 0.035)),
      inset: Math.round(bar * PANEL_INTO_BAR)
    };
    const frame = Math.round(Math.min(18, Math.max(10, width * 9e-3)));
    const word = wordFont(height);
    const say = sayFont(width) * 1.5 * SAY_LINES + SAY_PAD;
    const top = bar + SAY_GAP + say + SAY_CLEAR + word * WORD_PLATE * WORD_ABOVE + frame;
    const bottom = height - (bar + SAY_GAP + say + SAY_CLEAR + frame);
    const trayShare = 1 - 2 * TRAY_SIDE;
    const trayDepth = TRAY_BOTTOM - TRAY_TOP;
    const lift = TRAY_TOP + THROW_APEX;
    const tableHeight = Math.round(
      Math.max(
        200 / FULL_ASPECT,
        Math.min(
          width * 0.6 / trayShare / FULL_ASPECT,
          (width - 2 * (panel2.edge + panel2.width + frame + 10)) / trayShare / FULL_ASPECT,
          (bottom - top) / trayDepth,
          (bottom - APEX_ROOM) / (trayDepth + lift)
        )
      )
    );
    const tableWidth = Math.round(tableHeight * FULL_ASPECT);
    const trayHeight = Math.round(tableHeight * trayDepth);
    const centered = (height - trayHeight) / 2;
    const trayTop = Math.round(Math.min(bottom - trayHeight, Math.max(centered, top, APEX_ROOM + lift * tableHeight)));
    const tableLeft = Math.round((width - tableWidth) / 2);
    const tableTop = trayTop - Math.round(tableHeight * TRAY_TOP);
    const trayWidth = Math.round(tableWidth * trayShare);
    return {
      width,
      height,
      bar,
      panel: panel2,
      frame,
      word,
      table: { left: tableLeft, top: tableTop, width: tableWidth, height: tableHeight },
      tray: { left: Math.round((width - trayWidth) / 2), top: trayTop, width: trayWidth, height: trayHeight }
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

  // src/contract/storage-keys.ts
  var STAGE_ENABLED_KEY = "stage-enabled";
  var STAGE_SOUND_KEY = "stage-sound";
  var STAGE_ROLLED_KEY = "stage-rolled";
  var onUnlessFalse = (value) => value !== false;

  // src/page/stage-prefs.ts
  var KEYS = [STAGE_SOUND_KEY, STAGE_ROLLED_KEY, STAGE_ENABLED_KEY];
  function readStagePrefs(items) {
    return {
      stage: onUnlessFalse(items[STAGE_ENABLED_KEY]),
      sound: onUnlessFalse(items[STAGE_SOUND_KEY]),
      coach: items[STAGE_ROLLED_KEY] !== true
    };
  }
  function watchStagePrefs(watch) {
    void chrome.storage.local.get(KEYS).then(readStagePrefs).catch(() => null).then((prefs) => watch.loaded(prefs));
    chrome.storage.onChanged.addListener((changes, area) => {
      if (area !== "local" || !(STAGE_ENABLED_KEY in changes)) return;
      watch.stageChanged(onUnlessFalse(changes[STAGE_ENABLED_KEY]?.newValue));
    });
  }
  function saveSound(on) {
    void chrome.storage.local.set({ [STAGE_SOUND_KEY]: on }).catch(() => {
    });
  }
  function saveRolled() {
    void chrome.storage.local.set({ [STAGE_ROLLED_KEY]: true }).catch(() => {
    });
  }

  // src/core/dice-table.ts
  var DIE_FACES = 12;
  var MAX_DIFF = DIE_FACES - 1;
  var MAX_LUCK = 3;
  var SUCCESS = "[판정: 이 시도는 성공한다. 성공에 이르는 과정은 네가 사건과 묘사로 만든다. 다만 이 답변이 끝날 때는 ";
  var FAILURE = "[판정: 이 시도는 실패한다. 실패에 이르는 과정은 네가 사건과 묘사로 만든다. 다만 이 답변이 끝날 때는 ";
  var VERDICT_CLEAN = `${SUCCESS}조건이나 되묻기 없이 시도한 일이 이루어져 있다.]`;
  var VERDICT_OPEN = `${SUCCESS}시도한 일이 이루어지긴 했지만 완전하지는 않다. 아직 풀리지 않은 것이 하나 남아 있다.]`;
  var VERDICT_FAIL = `${FAILURE}시도한 일이 이루어지지 않은 채다.]`;
  var PLAIN = { yes: "yes", no: "no" };
  var ANSWERS = [
    {
      id: "no-and",
      name: "대실패",
      family: "no",
      diffFrom: -MAX_DIFF,
      diffTo: -8,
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
      diffFrom: -7,
      diffTo: -3,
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
      diffFrom: -2,
      diffTo: -1,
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
      diffFrom: 0,
      diffTo: 2,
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
      diffFrom: 3,
      diffTo: 7,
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
      diffFrom: 8,
      diffTo: MAX_DIFF,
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
    const answer2 = ANSWERS.find((a) => a.id === id);
    if (!answer2) throw new RangeError(`없는 답이에요: ${id}`);
    return answer2;
  }

  // src/core/outcome.ts
  var EDGES = { "yes-and": "crit", "no-and": "fumble" };
  function tierOf(id) {
    return EDGES[id] ?? (answerById(id).family === "yes" ? "good" : "bad");
  }
  function toneOf(tier) {
    return tier === "crit" || tier === "good" ? "good" : "bad";
  }
  function outcomeFx(tier) {
    return tier === "crit" || tier === "fumble" ? tier : null;
  }

  // src/page/board-notice.ts
  var HINTS = {
    blank: "시도를 먼저 써 주세요",
    blocked: "지금은 입력할 수 없어요"
  };
  var HINT_MS = 2400;
  var BoardNotice = class {
    constructor(root, refs, context, announce) {
      this.root = root;
      this.refs = refs;
      this.context = context;
      this.announce = announce;
    }
    root;
    refs;
    context;
    announce;
    hintTimer;
    /** 이 브라우저에서 아직 판으로 굴려 본 적이 없으면 "눌러서 굴리기"를 보여 줍니다. */
    coach = false;
    /** 지금 판에 보여 주고 있는 인카운터의 id */
    encounterId = null;
    /** 이번 굴림을 연 인카운터의 종류. 없으면 null입니다. */
    kind = null;
    kindTimer;
    /** 이번 굴림을 연 인카운터의 종류. 도입의 시간표를 고를 때 씁니다. */
    get rollKind() {
      return this.kind;
    }
    setCoach(on) {
      this.coach = on;
      this.sync();
    }
    hint(reason) {
      clearTimeout(this.hintTimer);
      const encounter = this.context().state?.encounter;
      const text = reason === "blank" && encounter ? ENCOUNTER_COPY[encounter.kind].prompt : HINTS[reason];
      const line = this.refs.hintLine;
      line.textContent = text;
      line.hidden = false;
      retrigger(line, "fresh", "true");
      this.announce(text);
      this.hintTimer = setTimeout(() => this.clearHint(), HINT_MS);
      this.sync();
    }
    clearHint() {
      clearTimeout(this.hintTimer);
      this.refs.hintLine.hidden = true;
      this.sync();
    }
    /**
     * 판 위의 한 줄 자리에는 한 번에 하나만 둡니다. 누른 자리의 안내가 가장 먼저이고, 그다음이 인카운터의 낱말,
     * 마지막이 "눌러서 굴리기"입니다. "눌러서 굴리기"는 굴릴 수 있고 판이 평소 크기일 때만 보입니다.
     */
    sync() {
      const { state, grown, full } = this.context();
      const { hintLine, encounterChip, coachLine } = this.refs;
      const encounter = state?.encounter != null;
      encounterChip.hidden = !(encounter && hintLine.hidden);
      coachLine.hidden = !(this.coach && state?.can === "ok" && !grown && !full && hintLine.hidden && !encounter);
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
        this.sync();
        return;
      }
      const chip = this.refs.encounterChip;
      const copy = ENCOUNTER_COPY[encounter.kind];
      this.root.dataset.enc = encounter.kind;
      this.root.dataset.encLevel = encounter.level;
      chip.dataset.fx = String(encounter.fx);
      fillPlate(this.refs.encounterTag, encounter.kind);
      chip.title = copy.title + " " + copy.invite;
      this.sync();
      if (!isFreshEncounter(encounter, Date.now())) return;
      retrigger(chip, "fresh", "true");
      this.announce(copy.word + ". " + copy.title + " " + copy.invite);
    }
    /** 이번 굴림을 연 인카운터의 종류를 표시합니다. null이면 걷습니다. */
    encounterRoll(kind) {
      clearTimeout(this.kindTimer);
      this.kind = kind;
      if (!kind) {
        delete this.root.dataset.rollEnc;
        return;
      }
      fillPlate(this.refs.stamp, kind);
      retrigger(this.root, "rollEnc", kind);
      this.kindTimer = setTimeout(() => delete this.root.dataset.rollEnc, ROLL_ENC_CLEAR_MS);
    }
    dispose() {
      clearTimeout(this.hintTimer);
      clearTimeout(this.kindTimer);
    }
  };

  // src/ui/icons.ts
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

  // src/page/margin-hud.ts
  var MarginHud = class {
    constructor(refs) {
      this.refs = refs;
    }
    refs;
    key = "";
    setSound(on) {
      const button = this.refs.soundButton;
      button.setAttribute("aria-pressed", String(on));
      button.innerHTML = soundIcon(on);
      button.title = on ? "주사위 소리 끄기" : "주사위 소리 켜기";
      button.setAttribute("aria-label", button.title);
    }
    render(state) {
      const key = JSON.stringify([state.luck, state.bet, state.cursed, state.pending !== null, state.journey]);
      if (key === this.key) return;
      this.key = key;
      const { luck, curse, journey } = this.refs;
      luck.innerHTML = Array.from({ length: MAX_LUCK }, (_, i) => luckPip(i < state.luck)).join("");
      luck.disabled = state.luck < 1 || state.pending !== null;
      luck.setAttribute("aria-pressed", String(state.bet));
      luck.title = luckTip(state);
      luck.setAttribute("aria-label", "운 " + state.luck + "개. " + luck.title);
      curse.hidden = !state.cursed;
      curse.title = state.bet ? "건 운이 액운을 씻어요. 내 주사위와 상대 주사위를 하나씩만 굴려요." : "액운이 붙었어요. 상대가 주사위를 하나 더 굴려 높은 눈을 써요. 이 굴림의 메시지를 보내면 사라져요.";
      curse.setAttribute("aria-label", curse.title);
      journey.innerHTML = state.journey.map((dot) => '<span title="' + dotText(dot) + '">' + journeyDot(dot.answerId) + "</span>").join("");
      journey.setAttribute(
        "aria-label",
        state.journey.length ? "이 방의 지난 판정: " + state.journey.map(dotText).join(", ") : "이 방에서 아직 굴리지 않았어요"
      );
    }
  };
  function dotText(dot) {
    const name = answerById(dot.answerId).name;
    return typeof dot.foeFinal === "number" ? "상대 " + dot.foeFinal + " : 나 " + dot.final + " " + name : dot.final + " " + name;
  }
  function luckTip(state) {
    if (state.pending) return "이 판정의 메시지를 보내면 다시 걸 수 있어요.";
    if (state.luck < 1) return "운이 없어요. 아까운 실패나 대성공이 나온 메시지를 보내면 하나 얻어요.";
    if (state.cursed) return state.bet ? "운으로 액운을 씻어요. 눌러서 취소해요." : "운 하나로 액운을 씻어요.";
    return state.bet ? "운을 걸었어요. 내 주사위를 하나 더 굴려 높은 눈을 써요. 눌러서 취소해요." : "운 하나를 걸면 내 주사위를 하나 더 굴려 높은 눈을 써요.";
  }

  // src/page/result-view.ts
  var CaptionResult = class {
    constructor(parts) {
      this.parts = parts;
    }
    parts;
    show(roll, { fresh, full }) {
      const { doc, root, board, flash, caption, meNum, vs, word, foeNums, sound } = this.parts;
      const answer2 = answerById(roll.answerId);
      const duel = roll.foeFinal !== null;
      meNum.textContent = String(roll.final);
      vs.textContent = duel ? "상대 " + roll.foeFinal + " · " : "";
      word.replaceChildren(
        ...Array.from(answer2.name).map((letter) => {
          if (letter === " ") return doc.createTextNode(" ");
          const span = doc.createElement("span");
          span.className = "lt";
          span.textContent = letter;
          return span;
        })
      );
      for (const num of foeNums) {
        num.textContent = duel ? String(roll.foeFinal) : "";
        num.hidden = !duel;
        if (duel && fresh) retrigger(num, "fresh", "true");
      }
      const said = resultText(roll);
      caption.title = said;
      caption.setAttribute("aria-label", said);
      caption.dataset.tier = roll.answerId;
      caption.hidden = false;
      if (!fresh) {
        delete caption.dataset.fresh;
        return;
      }
      retrigger(caption, "fresh", "true");
      this.parts.announce(said);
      const tier = tierOf(roll.answerId);
      if (full) {
        retrigger(root, "vfx", tier);
        sound.accent(toneOf(tier));
      }
      const fx = outcomeFx(tier);
      sound.settle(fx);
      if (fx === "crit") retrigger(flash, "kind", "crit");
      if (fx === "fumble") {
        retrigger(flash, "kind", "fumble");
        if (!full) retrigger(board, "nudge", "true");
      }
    }
    clear() {
      const { root, caption, foeNums } = this.parts;
      caption.hidden = true;
      for (const num of foeNums) num.hidden = true;
      delete root.dataset.vfx;
    }
  };
  function resultText(roll) {
    const name = answerById(roll.answerId).name;
    const of = (side) => roll.faces.filter((_, i) => (roll.sides[i] ?? "me") === side);
    const mine = of("me");
    if (roll.foeFinal === null) {
      const pair = roll.faces.length > 1 ? " (주사위 둘: " + roll.faces.join(", ") + " 가운데 " + roll.final + ")" : "";
      return "주사위 " + roll.final + ", " + name + pair;
    }
    const foes = of("foe");
    const notes = [];
    if (foes.length > 1) notes.push("상대 주사위 " + foes.join(", ") + " 가운데 " + roll.foeFinal);
    if (mine.length > 1) notes.push("내 주사위 " + mine.join(", ") + " 가운데 " + roll.final);
    return "상대 " + roll.foeFinal + ", 나 " + roll.final + ", " + name + (notes.length ? " (" + notes.join(", ") + ")" : "");
  }

  // src/contract/stage-dto.ts
  var CAST_MAX = 3;

  // src/core/verdict.ts
  function stripVerdicts(text) {
    const matches = findVerdicts(text);
    if (matches.length === 0) return text;
    let kept = "";
    let from = 0;
    for (const match of matches) {
      if (match.start < from) continue;
      const cut = match.start > from && text[match.start - 1] === " " ? match.start - 1 : match.start;
      kept += text.slice(from, cut);
      from = match.end;
    }
    return (kept + text.slice(from)).trimEnd();
  }
  function findVerdicts(text) {
    const matches = [];
    for (const [verdict, answer2] of KNOWN_VERDICTS) {
      let from = 0;
      for (; ; ) {
        const start = text.indexOf(verdict, from);
        if (start < 0) break;
        matches.push({ answer: answer2, start, end: start + verdict.length });
        from = start + verdict.length;
      }
    }
    return matches.sort((a, b) => a.start - b.start);
  }
  var KNOWN_VERDICTS = (() => {
    const known = /* @__PURE__ */ new Map();
    for (const answer2 of ANSWERS) {
      for (const former of answer2.formerVerdicts ?? []) known.set(former, answer2);
    }
    for (const answer2 of ANSWERS) {
      const sharers = ANSWERS.filter((a) => a.verdict === answer2.verdict);
      const plain = sharers.find((a) => a.id === PLAIN[answer2.family]);
      known.set(answer2.verdict, sharers.length > 1 && plain ? plain : answer2);
    }
    return known;
  })();

  // src/page/intro-plan.ts
  function typeMs(count, max = TYPE_MAX_MS) {
    return Math.min(max, Math.max(TYPE_MIN_MS, count * TYPE_STEP_MS));
  }
  function meTypeMs(count, max = ME_TYPE_MAX_MS) {
    return Math.min(max, Math.max(ME_TYPE_MIN_MS, count * ME_TYPE_STEP_MS));
  }
  function planIntro(input) {
    const { foeChars, meChars, timing } = input;
    const steps = [];
    const typeOut = (act, count, start, total) => {
      const step = total / count;
      for (let index = 0; index < count; index++) steps.push({ at: start + Math.round(index * step), act, index });
    };
    let at2 = timing.meAlone;
    if (foeChars > 0) {
      steps.push({ at: timing.sayOpen, act: "foe-open" });
      const total = typeMs(foeChars, timing.typeMax);
      typeOut("foe-char", foeChars, timing.sayOpen + TYPE_START_MS, total);
      at2 = timing.sayOpen + TYPE_START_MS + total + timing.beat;
    }
    if (meChars > 0) {
      steps.push({ at: at2, act: "me-open" });
      const total = meTypeMs(meChars, timing.meTypeMax);
      typeOut("me-char", meChars, at2 + ME_TYPE_START_MS, total);
      at2 += ME_TYPE_START_MS + total;
      steps.push({ at: at2, act: "me-flash" });
      at2 += ME_FLASH_MS;
    } else if (foeChars === 0) {
      return { steps, total: timing.silent };
    }
    return { steps, total: at2 + timing.rest };
  }

  // src/page/stage-dom.ts
  var SILHOUETTE = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="8.5" r="3.6"/><path d="M4.5 20c.9-3.6 3.9-5.6 7.5-5.6s6.6 2 7.5 5.6"/></svg>';
  var card = (name, alt) => '<figure class="card ' + name + '" data-empty="true"><img alt="' + alt + '" decoding="async">' + SILHOUETTE + "</figure>";
  var panel = (side) => '<div class="panel ' + side + '-p"><div class="edge"></div>' + card(side + "-f", "") + "</div>";
  var CORNER_PATH = '<path d="M3 40V13Q3 3 13 3H40"/><path d="M9 34V16Q9 9 16 9H34" opacity="0.55"/><path d="M15 10.5L19.5 15L15 19.5L10.5 15Z" fill="currentColor" stroke="none"/><circle cx="40" cy="3" r="1.6" fill="currentColor" stroke="none"/><circle cx="3" cy="40" r="1.6" fill="currentColor" stroke="none"/>';
  var corners = (width) => ["tl", "tr", "bl", "br"].map((at2) => '<svg class="' + at2 + '" viewBox="0 0 44 44" fill="none" stroke="currentColor" stroke-width="' + width + '" stroke-linecap="round" aria-hidden="true">' + CORNER_PATH + "</svg>").join("");
  var FRAME = '<div class="frame">' + corners(1.4) + "</div>";
  var AURA = '<div class="aura" aria-hidden="true">' + corners(2.6) + "</div>";
  function stageTemplate() {
    return '<div class="backdrop tall" aria-hidden="true"></div><div class="scene-m" aria-hidden="true">' + card("foe-m", "") + '<div class="cast-m"></div><p class="foe-num m" hidden></p></div><div class="full" aria-hidden="true"><div class="backdrop wide"></div><div class="light"></div>' + FRAME + '<i class="bar top"><span class="cues"></span></i><i class="bar bottom"></i>' + panel("foe") + '<div class="say foe-say" hidden><p></p></div>' + panel("me") + '<div class="say me-say" hidden><p></p></div><p class="enc-stamp"></p><div class="vfx"></div><p class="foe-num f" hidden></p></div><div class="flash" aria-hidden="true"></div>' + AURA + '<p class="caption" hidden><b></b><span class="word"><i class="vs"></i><i class="layer" aria-hidden="true"></i><span></span></span></p><p class="hint" hidden></p><p class="coach" hidden>눌러서 굴리기</p><p class="enc" hidden><span class="tag"></span><span class="note" aria-hidden="true">굴려 볼까요?</span><button type="button" class="enc-skip" aria-label="이번 인카운터 넘기기" title="넘기기">' + closeIcon() + '</button></p><div class="board"><div class="stage"></div></div><button type="button" class="pad" aria-label="주사위 굴리기. 누를 때마다 다시 돌고, 멈추면 눈이 나와요"></button><div class="hud"><div class="row"><button type="button" class="luck" aria-pressed="false"></button><span class="curse" role="img" hidden>' + curseIcon() + '</span><button type="button" class="sound" aria-pressed="true"></button></div><div class="journey" role="img"></div></div><div class="sr" role="status" aria-live="polite"></div><div class="wipe" aria-hidden="true">' + "<i></i>".repeat(WIPE_BANDS) + "</div>";
  }
  function findRefs(root) {
    const find = (selector) => root.querySelector(selector);
    return {
      board: find(".board"),
      stage: find(".stage"),
      flash: find(".flash"),
      caption: find(".caption"),
      meNum: find(".caption b"),
      vs: find(".caption .vs"),
      word: find(".caption .word > span"),
      foeNums: [find(".foe-num.m"), find(".foe-num.f")],
      tall: find(".backdrop.tall"),
      wide: find(".backdrop.wide"),
      foeCards: [find(".foe-m"), find(".foe-f")],
      meCard: find(".me-f"),
      foeSay: find(".foe-say"),
      meSay: find(".me-say"),
      cues: find(".cues"),
      castFaces: find(".cast-m"),
      hintLine: find(".hint"),
      coachLine: find(".coach"),
      encounterChip: find(".enc"),
      encounterTag: find(".enc .tag"),
      encounterSkip: find(".enc-skip"),
      stamp: find(".enc-stamp"),
      pad: find(".pad"),
      luck: find(".luck"),
      curse: find(".curse"),
      soundButton: find(".sound"),
      journey: find(".journey"),
      live: find(".sr")
    };
  }
  function castFace(doc, member) {
    const holder = doc.createElement("div");
    holder.innerHTML = card("face", "");
    const face = holder.firstElementChild;
    setPortrait(face, member.portrait);
    return face;
  }
  function setPortrait(figure, src, fallback) {
    const img = figure.querySelector("img");
    figure.dataset.empty = "true";
    img.onload = null;
    img.onerror = null;
    if (!src) {
      if (fallback) setPortrait(figure, fallback);
      else img.removeAttribute("src");
      return;
    }
    img.onload = () => {
      if (img.getAttribute("src") === src) figure.dataset.empty = String(img.naturalWidth === 0);
    };
    img.onerror = () => {
      if (fallback && fallback !== src && img.getAttribute("src") === src) {
        setPortrait(figure, fallback);
        return;
      }
      figure.dataset.empty = "true";
    };
    img.setAttribute("src", src);
  }

  // src/page/say-layer.ts
  var CUE_CLEAR = 12;
  var CUE_MIN_WIDTH = 150;
  var CUE_PROBE_STEP = 8;
  var SayLayer = class {
    constructor(doc, host, root, refs, announce) {
      this.doc = doc;
      this.host = host;
      this.root = root;
      this.refs = refs;
      this.announce = announce;
    }
    doc;
    host;
    root;
    refs;
    announce;
    /** 지금 위 필름 띠에 놓을 수 있는 조연 줄의 수. 창 높이로 정합니다. */
    cueRoom = 2;
    /** 화면 낭독기에 줄 상대의 말. 인물이 여럿이면 이름을 붙여 말한 순서대로 잇습니다. */
    foeSpoken = "";
    /** 상대의 말과 내 시도를 한 글자씩 감싼 것. 도입에서 차례로 드러냅니다. */
    typing = [];
    meTyping = [];
    introTimers = [];
    /**
     * 전체 화면의 두 말풍선을 채웁니다. 글이 없으면 말풍선을 두지 않습니다.
     * 두 말 모두 도입에서 한 글자씩 써집니다. 다 쓴 글로 말풍선의 크기와 줄바꿈을 먼저 잡아 두고 말풍선과 글자만 감춰 둡니다.
     *
     * 인물이 여럿이면 말풍선의 말은 주인공의 것이고 맨 앞에 이름표가 붙습니다(이름표는 써지지 않고 말풍선과 함께 보입니다).
     * 조연의 말은 위 필름 띠 안에 한 줄씩 놓입니다(cues). 서술만 있는 턴이면 말풍선의 글을 기울여 서술로 보입니다.
     */
    fill(scene) {
      const { foeSay, meSay } = this.refs;
      const foeLine = foeSay.firstElementChild;
      const line = scene?.foe.line ?? "";
      foeSay.hidden = !fillSay(foeLine, line);
      this.typing = foeSay.hidden ? [] : splitChars(foeLine);
      if (this.typing.length > 0) foeSay.dataset.stage = "wait";
      else delete foeSay.dataset.stage;
      const { lead, others, narrated } = castOf(scene?.foe);
      const cues = foeSay.hidden ? [] : others.slice(-this.cueRoom);
      if (narrated) foeSay.dataset.kind = "narration";
      else delete foeSay.dataset.kind;
      const said = (foeLine.textContent ?? "").trim();
      const named = (name, text) => (name ? name + ": " : "") + text;
      this.foeSpoken = cues.length > 0 ? "상대의 말. " + [...cues.map((member) => named(member.name, member.line ?? "")), named(lead?.name, said)].join(" ") : "상대의 말: " + said;
      if (cues.length > 0 && lead?.name) foeLine.prepend(nameTag(this.doc, lead.name));
      this.refs.cues.replaceChildren(...cues.map((member, i) => cueRow(this.doc, member, i)));
      delete meSay.dataset.flash;
      const meLine = meSay.firstElementChild;
      meSay.hidden = !fillSay(meLine, stripVerdicts(scene?.me.attempt ?? ""));
      this.meTyping = meSay.hidden ? [] : splitChars(meLine);
      if (this.meTyping.length > 0) meSay.dataset.stage = "wait";
      else delete meSay.dataset.stage;
    }
    /** 도입을 시작하고 그 길이(ms)를 돌려줍니다. 시간표는 intro-plan.ts가 짜고, 여기서는 그 차례대로 말풍선을 열고 글자를 드러냅니다. */
    intro(timing) {
      const foe = this.typing;
      const mine = this.meTyping;
      const { foeSay, meSay } = this.refs;
      const plan = planIntro({ foeChars: foe.length, meChars: mine.length, timing });
      const act = (step) => {
        switch (step.act) {
          case "foe-open":
            foeSay.dataset.stage = "open";
            this.announce(this.foeSpoken);
            break;
          case "foe-char":
            foe[step.index].dataset.on = "true";
            break;
          case "me-open":
            meSay.dataset.stage = "open";
            break;
          case "me-char":
            mine[step.index].dataset.on = "true";
            break;
          case "me-flash":
            retrigger(meSay, "flash", "true");
            break;
        }
      };
      for (const step of plan.steps) this.introTimers.push(setTimeout(() => act(step), step.at));
      return plan.total;
    }
    /** 남은 도입을 건너뛰고 다 쓴 말을 보여 줍니다. */
    endIntro() {
      this.stopIntro();
      if (this.typing.length > 0) this.refs.foeSay.dataset.stage = "open";
      if (this.meTyping.length > 0) this.refs.meSay.dataset.stage = "open";
      for (const ch of [...this.typing, ...this.meTyping]) ch.dataset.on = "true";
    }
    stopIntro() {
      for (const timer of this.introTimers) clearTimeout(timer);
      this.introTimers = [];
    }
    /**
     * 제타의 광고나 안내 창은 판보다 위에 있어서(판의 z-index를 올리지 않습니다) 위 필름 띠의 가운데를 덮을 수 있습니다.
     * 조연 줄이 그 밑으로 들어가 읽히지 않는 일이 없게, 줄마다 그 높이에서 왼쪽부터 짚어 판이 아닌 것이 처음 나오는 자리를 찾고
     * 줄들을 그 앞에서 끝냅니다(넘치는 말은 말줄임표). 전체 화면에서는 판의 누르는 자리가 창 전체를 덮으므로,
     * 짚은 자리의 맨 위가 판이 아니면 무언가 판을 가린 것입니다. 남는 폭이 좁으면 줄을 두지 않고, 주인공 말풍선의 이름표는 그대로 둡니다.
     * 실제 제타에서 맨 위의 광고 띠가 필름 띠 가운데를 덮는 것을 보고 넣었습니다(2026-12-09).
     */
    fitCues(full) {
      const box = this.refs.cues;
      box.style.removeProperty("right");
      delete box.dataset.cramped;
      const rows = [...box.children];
      if (!full || rows.length === 0) return;
      const area = box.getBoundingClientRect();
      const bar = box.parentElement;
      const lift = bar.getBoundingClientRect().top - this.root.getBoundingClientRect().top;
      let limit = area.right;
      for (const row of rows) {
        const rect = row.getBoundingClientRect();
        const y = rect.top - lift + rect.height / 2;
        for (let x = area.left + 1; x < limit; x += CUE_PROBE_STEP) {
          const hit = this.doc.elementFromPoint(x, y);
          if (hit && hit !== this.host) {
            limit = x;
            break;
          }
        }
      }
      if (limit >= area.right) return;
      if (limit - CUE_CLEAR - area.left < CUE_MIN_WIDTH) {
        box.dataset.cramped = "true";
        return;
      }
      box.style.right = "calc(var(--px) + " + Math.ceil(area.right - limit + CUE_CLEAR) + "px)";
    }
  };
  function fillSay(el, text) {
    el.replaceChildren();
    const doc = el.ownerDocument;
    const parts = text.trim().split(/\*([^*]+)\*/);
    parts.forEach((part, i) => {
      const clean = part.replace(/\*/g, "");
      if (!clean.trim()) {
        if (clean && el.childNodes.length) el.append(doc.createTextNode(" "));
        return;
      }
      if (i % 2 === 1) {
        const em = doc.createElement("em");
        em.textContent = clean.trim();
        el.append(em);
      } else {
        el.append(doc.createTextNode(clean));
      }
    });
    return (el.textContent ?? "").trim() !== "";
  }
  function splitChars(el) {
    const doc = el.ownerDocument;
    const out = [];
    const walk = (node) => {
      for (const child of Array.from(node.childNodes)) {
        if (child.nodeType === 3) {
          const pieces = Array.from(child.textContent ?? "").map((letter) => {
            const span = doc.createElement("span");
            span.className = "ch";
            span.textContent = letter;
            if (letter.trim()) out.push(span);
            return span;
          });
          child.replaceWith(...pieces);
        } else {
          walk(child);
        }
      }
    };
    walk(el);
    return out;
  }
  function safePortrait(url) {
    if (!url) return null;
    if (/^data:image\//i.test(url)) return url;
    try {
      const parsed = new URL(url);
      return parsed.protocol === "https:" || parsed.protocol === "http:" ? parsed.href : null;
    } catch {
      return null;
    }
  }
  var NAME_CHARS = 24;
  var CUE_CHARS = 80;
  var clip = (value, max) => {
    if (typeof value !== "string" || value.trim() === "") return null;
    const letters = Array.from(value.trim());
    return letters.length > max ? letters.slice(0, max).join("") + "…" : letters.join("");
  };
  function castOf(foe) {
    if (!foe || !Array.isArray(foe.cast)) return { lead: null, others: [], narrated: false };
    const list = foe.cast.filter((member) => typeof member === "object" && member !== null).slice(-CAST_MAX).map((member) => ({ name: clip(member.name, NAME_CHARS), portrait: safePortrait(member.portrait), line: clip(member.line, CUE_CHARS) }));
    return { lead: list[list.length - 1] ?? null, others: list.slice(0, -1), narrated: list.length === 0 && Boolean(foe.line) };
  }
  function nameTag(doc, name) {
    const tag = doc.createElement("b");
    tag.className = "who";
    tag.textContent = name;
    return tag;
  }
  function cueRow(doc, member, i) {
    const row = doc.createElement("p");
    row.className = "cue";
    row.style.setProperty("--i", String(i));
    const said = doc.createElement("span");
    said.className = "said";
    said.textContent = member.line ?? "";
    row.append(castFace(doc, member), ...member.name ? [nameTag(doc, member.name)] : [], said);
    return row;
  }

  // src/page/stage-themes.ts
  var THEME_LOOKS = {
    default: { tall: null, wide: null, bright: false, accent: "#b9a8ff", frame: "#a796f0", fail: "#4b3047" },
    romance: { tall: "bg-romance.webp", wide: "bgw-romance.webp", bright: false, accent: "#ffc2cf", frame: "#e8a3b6", fail: "#5a2335" },
    academy: { tall: "bg-academy.webp", wide: "bgw-academy.webp", bright: true, accent: "#ffe08a", frame: "#d9b860", fail: "#3d3645" },
    fantasy: { tall: "bg-fantasy.webp", wide: "bgw-fantasy.webp", bright: false, accent: "#f0b46a", frame: "#c9934f", fail: "#5a261a" },
    battle: { tall: "bg-battle.webp", wide: "bgw-battle.webp", bright: false, accent: "#ff9a5c", frame: "#d97a42", fail: "#5c1a1a" },
    noir: { tall: "bg-noir.webp", wide: "bgw-noir.webp", bright: false, accent: "#8fd9cf", frame: "#6fb2a9", fail: "#2c2f35" },
    east: { tall: "bg-east.webp", wide: "bgw-east.webp", bright: false, accent: "#e6c98a", frame: "#c4a366", fail: "#4f1e1e" }
  };
  function mePortraitFile(portrait) {
    return "pt-default-" + (portrait === "m" ? "m" : "f") + ".webp";
  }
  function lookOf(theme) {
    return THEME_LOOKS[theme] ?? THEME_LOOKS.default;
  }

  // src/page/scene-look.ts
  var SceneLook = class {
    constructor(doc, root, refs, table, assetUrl) {
      this.doc = doc;
      this.root = root;
      this.refs = refs;
      this.table = table;
      this.assetUrl = assetUrl;
    }
    doc;
    root;
    refs;
    table;
    assetUrl;
    /** 지금 판에 입힌 테마와 그림. undefined는 아직 정하지 않음입니다. */
    theme;
    foePortrait;
    mePortrait;
    castKey = "";
    apply(scene) {
      const look = lookOf(scene.theme);
      const theme = look === lookOf("default") ? "default" : scene.theme;
      if (theme !== this.theme) {
        this.theme = theme;
        this.root.dataset.theme = theme;
        this.root.dataset.bright = String(look.bright);
        this.root.style.setProperty("--accent", look.accent);
        this.root.style.setProperty("--frame", look.frame);
        this.root.style.setProperty("--fail", look.fail);
        this.refs.tall.style.backgroundImage = look.tall ? cssUrl(this.assetUrl(look.tall)) : "";
        this.refs.wide.style.backgroundImage = look.wide ? cssUrl(this.assetUrl(look.wide)) : "";
        this.table.setTheme(theme, this.assetUrl);
      }
      const foe = safePortrait(scene.foe.portrait);
      if (foe !== this.foePortrait) {
        this.foePortrait = foe;
        for (const each of this.refs.foeCards) setPortrait(each, foe);
      }
      const fallback = this.assetUrl(mePortraitFile(scene.me.portrait));
      const me = safePortrait(scene.me.photo) ?? fallback;
      if (me !== this.mePortrait) {
        this.mePortrait = me;
        setPortrait(this.refs.meCard, me, fallback);
      }
      const { others } = castOf(scene.foe);
      const key = JSON.stringify(others.map((member) => [member.name, member.portrait]));
      if (key !== this.castKey) {
        this.castKey = key;
        this.refs.castFaces.replaceChildren(
          ...others.map((member) => {
            const face = castFace(this.doc, member);
            face.title = member.name ?? "";
            return face;
          })
        );
      }
    }
  };
  function cssUrl(url) {
    return 'url("' + url.replace(/["\\\n]/g, "") + '")';
  }

  // src/page/styles/base.ts
  var BASE_CSS = `
:host {
  all: initial;
  position: fixed; top: 0; bottom: 0; right: 0; left: var(--left, 100vw);
  z-index: 5; pointer-events: none; color-scheme: dark;
  font-family: -apple-system, BlinkMacSystemFont, "Apple SD Gothic Neo", "Pretendard", sans-serif;
  --ease: cubic-bezier(0.2, 0.8, 0.2, 1);
  --gold: #f0c975; --violet: #987dff; --amber: #e2a445; --red: #e05268;
  /*
   * 편의 색. 판 위 주사위 밑의 빛 고리와 같은 색입니다(src/stage3d/emphasis.ts의 SIDE_TINT).
   * 인물 그림의 테두리와 큰 숫자의 빛에도 입혀, 어느 주사위와 어느 숫자가 누구의 것인지 색으로 이어 줍니다.
   */
  --me-tint: 154, 128, 255; --foe-tint: 223, 227, 238;
}
/* 전체 화면은 창 전체를 덮습니다. z-index는 그대로여서 제타의 광고나 안내 창보다 위로 올라가지 않습니다. */
:host([data-full="true"]) { left: 0; }
:host([data-on="false"]) { visibility: hidden; }
* { box-sizing: border-box; }
button { font: inherit; color: inherit; cursor: pointer; border: 0; background: transparent; padding: 0; }
button:focus-visible { outline: 2px solid var(--violet); outline-offset: 2px; }

.root {
  position: absolute; inset: 0; overflow: hidden; color: #fff; --h: calc(var(--w) / ${TABLE_ASPECT});
  --accent: #b9a8ff; --frame: #a796f0; --fail: #4b3047;
}
/* 전체 화면을 닫는 순간에는 움직임 없이 바로 제자리로 돌아갑니다. 걷히는 전환 띠만 움직입니다. */
.root[data-snap="true"], .root[data-snap="true"] *:not(.wipe, .wipe i) { transition: none !important; animation: none !important; }

`;

  // src/page/styles/board.ts
  var BOARD_CSS = `/* 판: 왼쪽 아래(채팅 칸 옆)에 놓이고, 굴리는 동안 여백의 폭만큼 커집니다. 여백이 아주 넓으면 가운데로 옮겨 갑니다. */
.board {
  position: absolute; left: var(--bx); bottom: ${HUD_HEIGHT}px; width: var(--w); height: var(--h);
  transition: left 260ms var(--ease), width 260ms var(--ease), height 260ms var(--ease), opacity 200ms ease-out;
}
.root[data-can="blank"] .board, .root[data-can="blocked"] .board { opacity: 0.6; }
.root[data-grown="true"] .board, .root[data-full="true"] .board { opacity: 1; }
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

`;
  var WIDE_BOARD_CSS = `/* 판: 창 가운데의 넓은 판. 3D 그림을 이 크기로 다시 그립니다. 누르는 자리는 창 전체입니다. */
.root[data-full="true"] .board {
  left: var(--fx0); top: var(--fy0); bottom: auto; width: var(--fw); height: var(--fh); transition: none;
  filter: drop-shadow(0 22px 26px rgba(0, 0, 0, 0.6)); animation: tray-in 320ms var(--ease) ${WIPE_COVER_MS}ms both;
}
.root[data-full="true"] .board[data-nudge="true"] { animation: nudge 260ms cubic-bezier(0.3, 0.1, 0.3, 1); }
/* 3D 그림은 판 위로 판 높이의 FULL_HEADROOM만큼 더 그립니다. 판은 아래쪽에 그대로 있고, 높이 던진 주사위가 그 빈 곳까지 솟습니다. */
.root[data-full="true"] .stage {
  top: calc(var(--fh) * -${FULL_HEADROOM}); width: var(--fw); height: calc(var(--fh) * ${1 + FULL_HEADROOM}); transform: none; transition: none;
}
.root[data-full="true"] .pad { left: 0; top: 0; bottom: auto; width: 100%; height: 100%; border-radius: 0; cursor: default; }
.root[data-full="true"] .hud, .root[data-full="true"] .aura, .root[data-full="true"] .enc,
.root[data-full="true"] .hint, .root[data-full="true"] .coach { display: none; }
@keyframes tray-in { from { opacity: 0; transform: translateY(10px) scale(0.97); } }

`;

  // src/page/styles/hud.ts
  var HUD_CSS = `/* 누르는 자리. 평소에는 판의 크기만큼이고, 판이 커져 있는 동안에는 커진 판 전체입니다. 떠 있는 주사위를 바로 눌러도 눌립니다. */
.pad {
  position: absolute; left: ${PAD}px; bottom: ${HUD_HEIGHT}px;
  width: var(--pad-w); height: calc(var(--pad-w) / ${TABLE_ASPECT});
  pointer-events: auto; border-radius: 18px; -webkit-tap-highlight-color: transparent;
  user-select: none; -webkit-user-select: none;
}
.root[data-grown="true"] .pad { left: var(--bx); width: var(--w); height: var(--h); }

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

`;

  // src/page/styles/motion.ts
  var REDUCED_MOTION_CSS = `@media (prefers-reduced-motion: reduce) {
  .board, .stage, .caption, .backdrop.tall, .scene-m, .foe-m { transition: none; }
  .flash[data-kind], .board[data-nudge], .caption[data-fresh], .hint[data-fresh] { animation: none; }
  .aura, .enc { transition: none; }
  .root[data-enc-level="strong"] .aura::before { animation: none; opacity: 0.8; }
  .root[data-roll-enc] .aura { animation: none; }
  .enc[data-fresh] .tag, .enc[data-fresh] .note, .enc[data-fresh] .enc-skip { animation: none !important; }
  .root .wipe { display: none; }
  .full, .full *, .root[data-full="true"] .board, .root[data-full="true"] .caption *, .root[data-full="true"] .caption *::before, .root[data-full="true"] .caption *::after { animation: none; }
}
`;

  // src/page/styles/notice.ts
  var HINT_CSS = `/* 굴릴 수 없을 때 판을 누르면 판 바로 위에 잠깐 보이는 안내. 누른 자리에서 이유를 알려 줍니다. */
.hint, .coach {
  position: absolute; left: calc(var(--bx) + 6px); bottom: calc(${HUD_HEIGHT}px + var(--h) + 6px); margin: 0;
  height: ${CAPTION_ROOM - 10}px; display: flex; align-items: center; white-space: nowrap;
  font-size: 13px; font-weight: 600; letter-spacing: -0.01em; color: rgba(255, 255, 255, 0.88);
}
.hint[hidden], .coach[hidden] { display: none; }
.hint[data-fresh="true"] { animation: caption-in 180ms var(--ease); }
/* 이 브라우저에서 처음 굴리기 전까지만 보이는 한 줄. 판을 누를 수 있다는 것을 알려 줍니다. */
.coach { font-size: 12.5px; font-weight: 500; color: rgba(255, 255, 255, 0.6); }

`;
  var ENCOUNTER_CSS = `/*
 * 인카운터: 캐릭터의 답변이 승부처일 때 판 위에 종류의 명판이 놓입니다. 와이드 화면의 결과 명판을 작게 줄인 모양입니다.
 * 강하게 알릴 때는 명판이 종류의 색으로 채워지고, 판 네 모서리에 그 색의 장식(와이드 화면의 판 틀과 같은 꺾쇠)이 켜지고 그 안쪽이 옅게 숨 쉽니다.
 * 작게 알릴 때는 테두리만 있는 명판뿐입니다. 판의 테두리 선 색(운의 금빛, 액운의 붉은빛)과 섞이지 않게 장식은 판 바깥에 둡니다.
 * 인카운터에서 시작한 굴림은 data-roll-enc에 그 종류를 적습니다(--renc). 우측에서는 모서리 장식이 그 색으로 한 번 빛나고,
 * 와이드에서는 전환 띠와 도입의 명판이 그 색입니다.
 */
${encounterVars((kind) => '.root[data-enc="' + kind + '"]', "--enc")}
${encounterVars((kind) => '.root[data-roll-enc="' + kind + '"]', "--renc")}
.aura {
  position: absolute; left: calc(var(--bx) - 6px); bottom: ${HUD_HEIGHT - 6}px; width: calc(var(--w) + 12px); height: calc(var(--h) + 12px);
  opacity: 0; color: rgb(var(--enc, 224, 82, 104));
  transition: opacity 320ms ease-out, left 260ms var(--ease), width 260ms var(--ease), height 260ms var(--ease);
}
.aura::before {
  content: ""; position: absolute; inset: -10px;
  background: radial-gradient(ellipse at 50% 55%, rgba(var(--enc, 224, 82, 104), 0.2), rgba(var(--enc, 224, 82, 104), 0) 68%);
}
.aura svg { position: absolute; width: 28px; height: 28px; overflow: visible; filter: drop-shadow(0 0 5px rgba(var(--enc, 224, 82, 104), 0.75)); }
.aura .tl { left: -3px; top: -3px; }
.aura .tr { right: -3px; top: -3px; scale: -1 1; }
.aura .bl { left: -3px; bottom: -3px; scale: 1 -1; }
.aura .br { right: -3px; bottom: -3px; scale: -1 -1; }
.root[data-enc-level="strong"] .aura { opacity: 1; }
.root[data-enc-level="strong"] .aura::before { animation: aura 3600ms ease-in-out infinite; }
@keyframes aura { 0%, 100% { opacity: 0.5; } 50% { opacity: 1; } }
/* 인카운터에서 시작한 굴림(우측): 커지는 판의 모서리 장식이 그 종류의 색으로 한 번 빛났다 꺼집니다. */
.root[data-roll-enc] .aura { --enc: var(--renc); animation: aura-flash ${ENC_GLOW_MS}ms ease-out both; }
@keyframes aura-flash { 0% { opacity: 0; } 16%, 55% { opacity: 1; } 100% { opacity: 0; } }

/* 판 위의 명판 하나(위기, 대립, 기회)와 넘기기. 누른 자리의 안내가 뜨는 동안에는 자리를 내줍니다. */
.enc {
  position: absolute; left: calc(var(--bx) + 10px); bottom: calc(${HUD_HEIGHT}px + var(--h) + 8px); margin: 0;
  height: ${CAPTION_ROOM - 8}px; display: inline-flex; align-items: center; gap: 10px; white-space: nowrap; pointer-events: auto;
  transition: bottom 260ms var(--ease), left 260ms var(--ease);
}
.enc[hidden] { display: none; }
${plateCss(".enc .tag")}
/* 작은 명판에서는 흰 글자의 겹 찍기가 번져 보여 뺍니다. 뒤의 검은 판은 남깁니다. */
.enc .tag { position: relative; font-size: 16px; rotate: -3deg; text-shadow: none; }
/* 명판 옆의 한마디. 무엇을 하라는 표시인지 알려 줍니다. 명판보다 한 단계 옅게 둡니다. */
.enc .note { font-size: 12.5px; font-weight: 600; letter-spacing: -0.01em; color: rgba(255, 255, 255, 0.66); text-shadow: 0 1px 10px rgba(0, 0, 0, 0.7); }
/*
 * 약한 인카운터(키 없이 쓰는 기본 규칙은 늘 이것입니다): 속이 어두운 명판에 종류 색의 테두리와 글자, 왼쪽 가장자리에 종류 색의 굵은 띠.
 * 채운 명판보다 조용하지만 같은 모양이라 같은 표시로 읽힙니다. 판 모서리의 장식은 켜지 않습니다.
 */
.root[data-enc-level="weak"] .enc .tag { color: rgb(var(--enc)); }
.root[data-enc-level="weak"] .enc .tag::before {
  background: rgba(10, 10, 14, 0.82); box-shadow: inset 0 0 0 1.5px rgba(var(--enc), 0.85), inset 5px 0 0 rgb(var(--enc)), 0 10px 22px -10px rgba(0, 0, 0, 0.8);
}
.root[data-enc-level="weak"] .enc .tag { padding-left: 0.62em; }
.root[data-enc-level="weak"] .enc .tag::after { translate: 0.12em 0.12em; }
/*
 * 방금 뜬 인카운터. 등장 연출을 쓴 것은 큰 명판이 비켜난 뒤(0.62초)에 작은 명판이 찍히듯 내려앉고, 한마디와 넘기기가 뒤따릅니다.
 * 연출이 없는 것(작게 알림, 연출을 아낀 크게 알림)은 기다리지 않고 바로 옆에서 미끄러져 들어옵니다.
 */
.enc[data-fresh="true"] .tag { animation: tag-in 260ms var(--ease) backwards; }
.enc[data-fresh="true"] .note, .enc[data-fresh="true"] .enc-skip { animation: caption-in 220ms var(--ease) 120ms backwards; }
.enc[data-fresh="true"][data-fx="true"] .tag { animation: tag-slam 360ms cubic-bezier(0.2, 0.8, 0.2, 1) ${ENC_CHIP_SLAM_AT_MS}ms backwards; }
.enc[data-fresh="true"][data-fx="true"] .note, .enc[data-fresh="true"][data-fx="true"] .enc-skip { animation-delay: ${ENC_CHIP_NOTE_AT_MS}ms; }
@keyframes tag-in { from { opacity: 0; translate: -10px 0; } }
@keyframes tag-slam { 0% { opacity: 0; scale: 1.8; rotate: -9deg; } 50% { opacity: 1; scale: 0.94; rotate: -2deg; } 100% { scale: 1; rotate: -3deg; } }
/* 넘기기: 명판 옆의 작은 사선 단추. 누르는 자리는 보이는 단추보다 사방 6px 넓습니다. */
.enc-skip {
  position: relative; width: 26px; height: 24px; display: grid; place-items: center; color: rgba(255, 255, 255, 0.92);
  background: rgba(12, 12, 16, 0.86); box-shadow: inset 0 0 0 1px rgba(255, 255, 255, 0.3); transform: skewX(-14deg);
  transition: color 140ms ease-out, background-color 140ms ease-out, box-shadow 140ms ease-out;
}
.enc-skip::after { content: ""; position: absolute; inset: -6px; }
.enc-skip:hover { color: #fff; background: rgba(40, 40, 48, 0.95); box-shadow: inset 0 0 0 1px rgba(255, 255, 255, 0.6); }
.enc-skip svg { width: 12px; height: 12px; display: block; transform: skewX(14deg); stroke-width: 2; }

`;
  var ENC_STAMP_CSS = `/*
 * 인카운터에서 시작한 와이드 굴림의 종류 명판. 전환 띠가 걷히기 시작할 때 판 가운데에 결과 명판보다 조금 크게 찍히고,
 * 잠깐 머문 뒤 오른쪽으로 비켜나며 사라집니다. 그 뒤에 상대의 말풍선이 열립니다(stage-timing.ts의 ENC_SAY_OPEN_MS).
 */
${plateCss(".enc-stamp")}
.enc-stamp {
  display: none; position: absolute; z-index: 4; margin: 0; --enc: var(--renc);
  left: calc(var(--tx0) + var(--tw) / 2); top: calc(var(--ty0) + var(--th) * 0.42); translate: -50% -50%; rotate: -3deg;
  font-size: calc(var(--word-fs) * 1.1);
}
.root[data-full="true"][data-roll-enc] .enc-stamp { display: inline-block; animation: enc-stamp ${ENC_STAMP_MS}ms cubic-bezier(0.2, 0.8, 0.2, 1) ${ENC_STAMP_AT_MS}ms both; }
.root[data-full="true"][data-roll-enc] .enc-stamp::after { animation: back-in 220ms var(--ease) ${ENC_STAMP_AT_MS + 70}ms both; }
@keyframes enc-stamp {
  0% { opacity: 0; scale: 1.9; rotate: -9deg; transform: translateX(0); }
  30% { opacity: 1; scale: 0.94; rotate: -2deg; }
  45% { scale: 1.04; }
  58%, 76% { opacity: 1; scale: 1; rotate: -3deg; transform: translateX(0); }
  100% { opacity: 0; scale: 1; rotate: -3deg; transform: translateX(1.6em); }
}

`;

  // src/page/styles/result.ts
  var FLASH_CSS = `/* 12와 1이 나왔을 때 판 둘레에 한 번 번지는 빛 */
.flash { position: absolute; inset: 0; opacity: 0; --fx: calc(var(--bx) + var(--w) / 2); --fy: calc(100% - ${HUD_HEIGHT}px - var(--h) / 2); }
.root[data-full="true"] .flash { --fx: calc(var(--fx0) + var(--fw) / 2); --fy: calc(var(--fy0) + var(--fh) / 2); }
.flash[data-kind="crit"] {
  background: radial-gradient(circle at var(--fx) var(--fy), rgba(244, 210, 122, 0.36), rgba(244, 210, 122, 0) 52%);
  animation: flash 800ms ease-out;
}
.flash[data-kind="fumble"] {
  background: radial-gradient(circle at var(--fx) var(--fy), rgba(217, 43, 72, 0.34), rgba(217, 43, 72, 0) 42%);
  animation: flash 520ms ease-out;
}
@keyframes flash { 0% { opacity: 0; } 18% { opacity: 1; } 100% { opacity: 0; } }

`;
  var CAPTION_CSS = `/*
 * 결과: 판 아래, 판의 오른쪽 끝에 맞춰 둡니다. 내 눈을 크게, 등급 이름을 그 아래에 적습니다.
 * 판이 쉬고 있을 때는 상대의 눈도 등급 앞에 작게 적습니다(커진 판에서는 상대 그림 옆에 크게 있습니다).
 */
.caption {
  position: absolute; right: calc(100% - var(--cap-x)); bottom: 18px; margin: 0;
  height: ${HUD_HEIGHT - 30}px; display: flex; flex-direction: column; align-items: flex-end; justify-content: center; gap: 4px;
  white-space: nowrap; line-height: 1; font-size: 12.5px; font-weight: 650; letter-spacing: -0.01em;
  text-shadow: 0 1px 12px rgba(0, 0, 0, 0.6);
}
.caption[hidden] { display: none; }
.caption[data-fresh="true"] { animation: caption-in 180ms var(--ease); }
@keyframes caption-in { from { opacity: 0; transform: translateY(4px); } }
.caption b { font-size: 36px; font-weight: 750; font-variant-numeric: tabular-nums; letter-spacing: -0.03em; }
.caption .vs { font-style: normal; color: rgba(255, 255, 255, 0.62); }
.root[data-grown="true"] .caption .vs, .root[data-full="true"] .caption .vs { display: none; }
/* 금빛은 12와 운에만 씁니다. */
.caption[data-tier="yes-and"] { color: var(--gold); }
.caption[data-tier="yes"] b { color: #c8b8ff; }
.caption[data-tier="no-but"], .caption[data-tier="no"] { color: rgba(255, 255, 255, 0.78); }
.caption[data-tier="no-and"] { color: #ff8295; }
/* 장면이 떠 있는 동안 등급 낱말은 테마의 색을 씁니다. 대성공과 대실패만 제 색을 지킵니다. */
.root[data-grown="true"]:not([data-full="true"]) .caption:not([data-tier="yes-and"]):not([data-tier="no-and"]) .word { color: var(--accent); }
/* 장면이 떠 있는 동안 내 눈은 보랏빛을 띠어 상대의 은빛 눈과 갈립니다. */
.root[data-grown="true"] .caption b { color: #fff; text-shadow: 0 0 18px rgba(var(--me-tint), 0.85), 0 1px 12px rgba(0, 0, 0, 0.6); }

`;
  var RESULT_PLATE_CSS = `/*
 * 숫자 명판: 상대의 눈은 상대 패널 아래 가장자리에, 내 눈은 내 패널 위 가장자리에 반쯤 걸쳐 붙습니다.
 * 검은 사선 판 아래쪽에 편의 색 줄이 있고, 숫자는 편의 색으로 빛나 같은 색의 패널 테두리, 주사위 밑의 빛 고리와 이어집니다.
 */
.root[data-full="true"] .foe-num.f, .root[data-full="true"] .caption b {
  position: absolute; z-index: 3; min-width: 1.75em; padding: 0.1em 0.38em 0.08em; text-align: center; line-height: 1;
  font-size: clamp(40px, 7.4vh, 72px); font-weight: 800; letter-spacing: -0.03em; isolation: isolate;
}
.root[data-full="true"] .foe-num.f::before, .root[data-full="true"] .caption b::before {
  content: ""; position: absolute; inset: 0; z-index: -1; transform: skewX(-12deg); background: rgba(8, 8, 11, 0.92);
  box-shadow: inset 0 -3px 0 rgba(var(--tint), 0.95), 0 14px 26px -10px rgba(0, 0, 0, 0.85);
}
.root[data-full="true"] .foe-num.f {
  --tint: var(--foe-tint); left: calc(var(--px) + (var(--pw) - var(--ps)) / 2); top: calc(var(--pt) + var(--ph) - 0.45em); translate: -50% 0;
  text-shadow: 0 0 22px rgba(var(--foe-tint), 0.6), 0 1px 3px rgba(0, 0, 0, 0.6);
}
.root[data-full="true"] .caption { display: contents; pointer-events: none; }
.root[data-full="true"] .caption[hidden] { display: none; }
.root[data-full="true"] .caption b {
  --tint: var(--me-tint); right: calc(var(--px) + (var(--pw) - var(--ps)) / 2); bottom: calc(var(--pt) + var(--ph) - 0.45em); translate: 50% 0;
  color: #fff; text-shadow: 0 0 22px rgba(var(--me-tint), 0.95), 0 0 44px rgba(var(--me-tint), 0.45), 0 1px 3px rgba(0, 0, 0, 0.6);
}

/*
 * 결과 낱말: 판 틀의 위 가장자리 가운데에 걸린 기울어진 명판 위에 크고 두꺼운 글자로 찍힙니다. 글자는 한 자씩 조금씩 기울고 크기가 달라
 * 오려 붙인 것처럼 보이고, 뒤에 반대 색으로 한 겹 더 찍혀 겹쳐 보입니다. 명판 뒤에는 검은 판이 한 장 더 어긋나게 깔립니다.
 * 성공 쪽 명판은 테마의 강조색, 실패 쪽은 테마의 어두운 색(붉은색이나 회색)입니다. 대성공(금빛)과 대실패(붉은색)는 더 크고 판이 한 장 더 깔립니다.
 * 명판은 판 위로 솟아 주사위를 거의 가리지 않습니다. 결과가 나올 때 주사위는 이미 판에 내려앉아 있습니다.
 */
.root[data-full="true"] .caption .word {
  position: absolute; z-index: 3; left: 50%; top: calc(var(--ty0) - var(--fm)); translate: -50% -${Math.round(WORD_ABOVE * 100)}%; rotate: -3deg;
  padding: 0.1em 0.5em 0.14em; font-size: var(--word-fs); font-weight: 900; letter-spacing: -0.02em; line-height: 1; white-space: nowrap;
  color: #0b0b0e; text-shadow: 0.055em 0.055em 0 rgba(255, 255, 255, 0.9); isolation: isolate; --plate: var(--accent);
}
.root[data-full="true"] .caption .word::before, .root[data-full="true"] .caption .word::after, .root[data-full="true"] .caption .layer {
  content: ""; position: absolute; inset: 0; transform: skewX(-14deg);
}
.root[data-full="true"] .caption .word::before { z-index: -1; background: var(--plate); box-shadow: 0 16px 34px -12px rgba(0, 0, 0, 0.85); }
.root[data-full="true"] .caption .word::after { z-index: -2; background: #050507; translate: 0.16em 0.16em; rotate: 2deg; }
.caption .layer { display: none; }
.root[data-full="true"] .caption .word .lt { display: inline-block; rotate: -3deg; }
.root[data-full="true"] .caption .word .lt:nth-child(even of .lt) { rotate: 3deg; scale: 0.86; translate: 0 0.05em; }
.root[data-full="true"] .caption .word .lt:first-child { scale: 1.14; rotate: -5deg; }
.root[data-full="true"] .caption:is([data-tier="no-but"], [data-tier="no"]) .word {
  --plate: var(--fail); color: #f5f1e8; text-shadow: 0.055em 0.055em 0 #000;
}
.root[data-full="true"] .caption[data-tier="yes-and"] .word { --plate: var(--gold); font-size: calc(var(--word-fs) * 1.18); }
.root[data-full="true"] .caption[data-tier="no-and"] .word { --plate: #b3243a; color: #fff; text-shadow: 0.055em 0.055em 0 #000; font-size: calc(var(--word-fs) * 1.18); }
.root[data-full="true"] .caption:is([data-tier="yes-and"], [data-tier="no-and"]) .layer { display: block; z-index: -3; inset: -0.1em -0.32em; }
.root[data-full="true"] .caption[data-tier="yes-and"] .layer { background: #fff7e2; rotate: -6deg; translate: -0.1em -0.06em; }
.root[data-full="true"] .caption[data-tier="no-and"] .layer { background: #0b0b0e; rotate: 5deg; translate: 0.12em 0.04em; box-shadow: inset 0 0 0 3px #b3243a; }

`;
  var RESULT_FX_CSS = `/*
 * 결과가 나온 순간(전체 화면). 결과 명판이 크게 찍히듯 내려앉고, 뒤의 검은 판이 조금 늦게 어긋나 깔리고, 두 눈의 명판도 튀어나옵니다.
 * 성공 쪽은 화면에 테마 색의 밝은 빛이 번쩍이고, 실패 쪽은 화면이 잠깐 어두워지며 짧게 흔들립니다.
 * 대성공과 대실패는 한 단계 더 셉니다. 빛과 어둠은 숫자와 낱말 아래에 깔려 글은 늘 읽힙니다.
 */
.vfx { position: absolute; inset: 0; opacity: 0; pointer-events: none; }
.root[data-vfx="good"] .vfx {
  background: radial-gradient(72% 82% at 50% 50%, color-mix(in srgb, var(--accent) 50%, #fff 30%) 0, color-mix(in srgb, var(--accent) 35%, transparent) 48%, transparent 82%);
  mix-blend-mode: screen; animation: vfx-flash 600ms ease-out both;
}
.root[data-vfx="crit"] .vfx {
  background: radial-gradient(75% 85% at 50% 50%, #fff3cf 0, color-mix(in srgb, var(--gold) 70%, var(--accent) 30%) 34%, transparent 78%);
  mix-blend-mode: screen; animation: vfx-flash 900ms ease-out both;
}
.root[data-vfx="bad"] .vfx { background: radial-gradient(90% 90% at 50% 50%, rgba(6, 6, 10, 0.35), rgba(6, 6, 10, 0.78)); animation: vfx-dim 780ms ease-out both; }
.root[data-vfx="fumble"] .vfx { background: radial-gradient(90% 90% at 50% 50%, rgba(40, 4, 12, 0.5), rgba(6, 2, 4, 0.9)); animation: vfx-dim 1100ms ease-out both; }
@keyframes vfx-flash { 0% { opacity: 0; } 14% { opacity: 1; } 100% { opacity: 0; } }
@keyframes vfx-dim { 0% { opacity: 0; } 12% { opacity: 1; } 55% { opacity: 0.85; } 100% { opacity: 0; } }
.root[data-full="true"][data-vfx="good"] .board { animation: board-glow 600ms ease-out; }
.root[data-full="true"][data-vfx="crit"] .board { animation: board-glow 900ms ease-out, board-pop 420ms var(--ease); }
@keyframes board-glow { 14% { filter: drop-shadow(0 22px 26px rgba(0, 0, 0, 0.6)) brightness(1.3); } }
@keyframes board-pop { 30% { scale: 1.03; } }
.root[data-vfx="bad"] .full, .root[data-full="true"][data-vfx="bad"] .board { animation: shake 320ms cubic-bezier(0.3, 0.1, 0.3, 1); }
.root[data-vfx="fumble"] .full, .root[data-full="true"][data-vfx="fumble"] .board { animation: shake-hard 480ms cubic-bezier(0.3, 0.1, 0.3, 1); }
@keyframes shake { 0%, 100% { translate: 0 0; } 20% { translate: -7px 2px; } 42% { translate: 6px -2px; } 64% { translate: -4px 1px; } 84% { translate: 2px 0; } }
@keyframes shake-hard {
  0%, 100% { translate: 0 0; } 12% { translate: -12px 4px; } 26% { translate: 11px -3px; } 40% { translate: -9px 2px; }
  56% { translate: 7px -2px; } 72% { translate: -4px 1px; } 86% { translate: 2px 0; }
}
.root[data-full="true"] .caption[data-fresh="true"] .word { animation: slam 440ms cubic-bezier(0.2, 0.8, 0.2, 1) both; }
.root[data-full="true"] .caption[data-fresh="true"] .word::after { animation: back-in 260ms var(--ease) 90ms both; }
.root[data-full="true"] .caption[data-fresh="true"] .layer { animation: back-in 300ms var(--ease) 150ms both; }
.root[data-full="true"] .caption[data-fresh="true"]:is([data-tier="yes-and"], [data-tier="no-and"]) .word { animation: slam-big 600ms cubic-bezier(0.2, 0.8, 0.2, 1) both; }
.root[data-full="true"] .caption[data-fresh="true"] b, .root[data-full="true"] .foe-num.f[data-fresh="true"] { animation: num-pop 420ms cubic-bezier(0.2, 0.8, 0.2, 1) both; }
@keyframes slam { 0% { opacity: 0; scale: 1.9; rotate: -9deg; } 45% { opacity: 1; scale: 0.94; rotate: -2deg; } 72% { scale: 1.04; } 100% { scale: 1; rotate: -3deg; } }
@keyframes slam-big { 0% { opacity: 0; scale: 2.6; rotate: -12deg; } 40% { opacity: 1; scale: 0.9; rotate: -1deg; } 66% { scale: 1.07; } 84% { scale: 0.98; } 100% { scale: 1; rotate: -3deg; } }
@keyframes back-in { from { opacity: 0; translate: -0.4em -0.3em; } }
@keyframes num-pop { 0% { opacity: 0; scale: 1.8; } 55% { opacity: 1; scale: 0.92; } 100% { scale: 1; } }

`;

  // src/page/styles/say.ts
  var SAY_CSS = `/*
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

  // src/page/styles/scene.ts
  var MARGIN_SCENE_CSS = `/* ---------- 여백의 장면: 세로 배경과 상대 그림 ---------- */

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
  var WIDE_SCENE_CSS = `/* 장면과 판은 띠가 다 덮은 뒤에 드러납니다. 그 전에는 채팅 화면 위로 띠만 지나갑니다. */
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

  // src/page/styles/wipe.ts
  var WIPE_CSS = `/* ---------- 전체 화면: 필름 띠, 왼쪽 위의 상대 패널과 상대의 말, 틀을 두른 가운데 판, 오른쪽 아래의 내 패널과 내 시도 ---------- */

/*
 * 전환. 열릴 때는 사선 띠 일곱 장이 양쪽에서 번갈아 밀려 들어와 화면을 덮고(0.17초), 덮인 동안 장면이 바뀌고,
 * 띠가 같은 방향으로 계속 빠져나가며 장면이 드러납니다(모두 0.38초). 닫힐 때는 덮인 채로 시작해 띠가 빠져나가기만 합니다(0.24초).
 * 띠는 창 전체에 고정되어 채팅 칸까지 덮습니다. 띠의 앞 가장자리에는 테마의 틀 색 선이 있어 속도감을 줍니다.
 */
.wipe { display: none; position: fixed; inset: 0; z-index: 10; overflow: hidden; pointer-events: none; }
.root[data-wipe] .wipe { display: block; }
.wipe i {
  position: absolute; left: -20%; width: 140%; height: calc(100% / ${WIPE_BANDS} + 2px); --dir: 1;
  background: #07070a; transform: skewX(-24deg); box-shadow: inset -4px 0 0 var(--frame);
  animation: wipe-in ${WIPE_IN_MS - WIPE_STAGGER * (WIPE_BANDS - 1)}ms cubic-bezier(0.55, 0, 0.3, 1) both;
}
.wipe i:nth-child(even) { --dir: -1; background: color-mix(in srgb, var(--frame) 16%, #0b0b0e); box-shadow: inset 4px 0 0 var(--frame); }
${bandRules(".wipe i", WIPE_STAGGER, true)}
.root[data-wipe="out"] .wipe i { animation: wipe-out ${WIPE_OUT_MS - WIPE_OUT_STAGGER * (WIPE_BANDS - 1)}ms cubic-bezier(0.5, 0, 0.75, 0.4) both; }
${bandRules('.root[data-wipe="out"] .wipe i', WIPE_OUT_STAGGER, false)}
@keyframes wipe-in { 0% { translate: calc(var(--dir) * -105%) 0; } 38%, 58% { translate: 0 0; } 100% { translate: calc(var(--dir) * 105%) 0; } }
@keyframes wipe-out { from { translate: 0 0; } to { translate: calc(var(--dir) * 105%) 0; } }
/* 인카운터에서 시작한 굴림: 띠를 그 종류의 색으로 칠합니다. 짝수 띠는 종류의 색, 홀수 띠는 검정에 종류 색의 앞 가장자리입니다. */
.root[data-roll-enc] .wipe i { background: #07070a; box-shadow: inset -4px 0 0 rgb(var(--renc)); }
.root[data-roll-enc] .wipe i:nth-child(even) { background: color-mix(in srgb, rgb(var(--renc)) 86%, #000); box-shadow: inset 4px 0 0 #07070a; }

`;
  function bandRules(selector, stagger, withTop) {
    return Array.from(
      { length: WIPE_BANDS },
      (_, i) => selector + ":nth-child(" + (i + 1) + ") { " + (withTop ? "top: calc(100% * " + i + " / " + WIPE_BANDS + "); " : "") + "animation-delay: " + i * stagger + "ms; }"
    ).join("\n");
  }

  // src/page/stage-styles.ts
  var STAGE_CSS = [
    BASE_CSS,
    MARGIN_SCENE_CSS,
    FLASH_CSS,
    BOARD_CSS,
    CAPTION_CSS,
    HINT_CSS,
    ENCOUNTER_CSS,
    HUD_CSS,
    WIPE_CSS,
    WIDE_SCENE_CSS,
    SAY_CSS,
    RESULT_PLATE_CSS,
    WIDE_BOARD_CSS,
    RESULT_FX_CSS,
    ENC_STAMP_CSS,
    REDUCED_MOTION_CSS
  ].join("");

  // src/page/stage-vars.ts
  function stageVars(layout, grown) {
    const width = grown ? layout.grown : layout.rest;
    const left = grown ? layout.grownLeft : PAD;
    const full = fullLayoutFor({ width: layout.left + layout.width, height: layout.height });
    return {
      host: { "--left": layout.left + "px" },
      root: {
        "--full": layout.grown + "px",
        "--w": width + "px",
        "--k": String(width / layout.grown),
        "--pad-w": layout.rest + "px",
        "--bx": left + "px",
        "--gx": layout.grownLeft + "px",
        "--card": layout.card + "px",
        "--cap-x": left + width - 4 + "px",
        "--vw": full.width + "px",
        "--bar": full.bar + "px",
        "--pw": full.panel.width + "px",
        "--ph": full.panel.height + "px",
        "--ps": full.panel.slant + "px",
        "--px": full.panel.edge + "px",
        "--pt": full.panel.inset + "px",
        "--fm": full.frame + "px",
        "--word-fs": full.word + "px",
        "--fx0": full.table.left + "px",
        "--fy0": full.table.top + "px",
        "--fw": full.table.width + "px",
        "--fh": full.table.height + "px",
        "--tx0": full.tray.left + "px",
        "--ty0": full.tray.top + "px",
        "--tw": full.tray.width + "px",
        "--th": full.tray.height + "px"
      },
      cueRoom: cueRoom(full.bar)
    };
  }

  // src/page/stage-view.ts
  var STAGE_HOST = "zeta-dice-stage";
  var PAD_TIPS = {
    ok: "눌러서 굴려요. 여러 번 눌러도 돼요.",
    blank: "입력창에 시도를 먼저 써 주세요.",
    blocked: "지금은 입력할 수 없어요.",
    pending: "이 판정의 메시지를 보내면 다시 굴릴 수 있어요."
  };
  var MODIFIERS = /* @__PURE__ */ new Set(["Shift", "Control", "Alt", "Meta", "CapsLock"]);
  var MarginStageView = class {
    host;
    doc;
    root;
    refs;
    sound;
    table;
    say;
    notice;
    hud;
    look;
    result;
    layout;
    grown = false;
    full = false;
    /** 멎는 중인 굴림. 눈이 읽히는 순간에 결과를 띄우려고 기억합니다. */
    settling = null;
    /** 지금 결과를 보여 주고 있는 굴림의 id */
    shownId = null;
    state = null;
    mark = "none";
    wipeTimer;
    handlers;
    onKey = (event) => {
      if (event.repeat || MODIFIERS.has(event.key)) return;
      if (event.composedPath().includes(this.refs.pad)) return;
      this.handlers.dismiss();
    };
    constructor(doc, lib, layout, handlers, assetUrl, options = {}) {
      this.doc = doc;
      this.layout = layout;
      this.handlers = handlers;
      this.sound = lib.createDiceSound();
      this.host = createShadowHost(doc, STAGE_HOST, STAGE_CSS);
      this.host.dataset.on = "false";
      this.host.dataset.full = "false";
      const shadow = this.host.shadowRoot;
      this.root = doc.createElement("div");
      this.root.className = "root";
      this.root.innerHTML = stageTemplate();
      shadow.append(this.root);
      const refs = findRefs(this.root);
      this.refs = refs;
      const announce = (text) => {
        refs.live.textContent = text;
      };
      this.say = new SayLayer(doc, this.host, this.root, refs, announce);
      this.notice = new BoardNotice(this.root, refs, () => ({ state: this.state, grown: this.grown, full: this.full }), announce);
      this.hud = new MarginHud(refs);
      const parts = { ...refs, doc, root: this.root, sound: this.sound, announce };
      this.result = options.result ? options.result(parts) : new CaptionResult(parts);
      const press = () => {
        this.sound.unlock();
        handlers.press();
      };
      refs.pad.addEventListener("pointerdown", (event) => {
        if (event.button !== 0) return;
        press();
      });
      refs.pad.addEventListener("keydown", (event) => {
        if (event.key !== " " && event.key !== "Enter" || event.repeat) return;
        event.preventDefault();
        press();
      });
      refs.pad.addEventListener("click", (event) => {
        if (event.detail !== 0) return;
        press();
      });
      refs.pad.addEventListener("contextmenu", (event) => event.preventDefault());
      refs.luck.addEventListener("click", () => handlers.toggleBet());
      refs.soundButton.addEventListener("click", () => handlers.toggleSound());
      refs.encounterSkip.addEventListener("click", () => handlers.dismissEncounter());
      doc.documentElement.append(this.host);
      this.applySize();
      try {
        this.table = lib.createTableStage(refs.stage, {
          onBounce: (strength) => this.sound.hit(strength),
          // 판정에 쓰이는 주사위의 눈이 읽히기 시작하는 순간에 결과를 띄웁니다.
          onSettle: () => this.settling && this.showResult(this.settling, true)
        });
      } catch (error) {
        this.host.remove();
        throw error;
      }
      this.look = new SceneLook(doc, this.root, refs, this.table, assetUrl);
      this.setSound(true);
    }
    /** 창 크기가 바뀌었습니다. 여백에 맞춰 자리와 크기를 다시 잡습니다. */
    place(layout) {
      const resized = layout.grown !== this.layout.grown || this.full;
      this.layout = layout;
      this.applySize();
      if (resized) this.table.resize();
      this.say.fitCues(this.full);
    }
    remove() {
      this.notice.dispose();
      clearTimeout(this.wipeTimer);
      this.say.stopIntro();
      this.listenKeys(false);
      this.table.dispose();
      this.host.remove();
    }
    setSound(on) {
      this.sound.setEnabled(on);
      this.hud.setSound(on);
    }
    /**
     * 소리 장치를 깨웁니다. 판을 누를 때는 판이 스스로 깨우지만, 입력창 옆 주사위 버튼(패널의 굴리기)으로 굴리면
     * 판은 눌리지 않으므로 여기서 깨웁니다. 채팅 프레임 안을 누른 것도 바깥 페이지의 사용자 활성화로 쳐 주므로 소리가 납니다.
     * 처음에는 판을 누를 때만 깨워서, 패널로 굴린 굴림은 소리가 하나도 나지 않았습니다(2026-12-09).
     */
    unlockSound() {
      this.sound.unlock();
    }
    /** 처음 굴리기 전까지 "눌러서 굴리기"를 보여 줄지 */
    setCoach(on) {
      this.notice.setCoach(on);
    }
    /* ---------- StageController가 부르는 것 ---------- */
    setLineup(sides) {
      this.table.setLineup(sides.length > 0 ? sides : ["me"]);
    }
    setGrown(grown) {
      if (grown === this.grown) return;
      this.grown = grown;
      this.applySize();
      this.notice.sync();
    }
    /**
     * 전체 화면을 열거나 닫습니다. 열 때 말풍선은 scene으로 채우고, scene을 넘기지 않으면 마지막 render로 받은 장면을 씁니다.
     * 지난 굴림을 다시 보여 주거나 각본의 장면을 띄울 때는 그 장면을 넘기면 됩니다.
     */
    setFull(full, scene) {
      if (full === this.full) return;
      this.full = full;
      this.say.stopIntro();
      delete this.root.dataset.vfx;
      if (!full) this.notice.encounterRoll(null);
      clearTimeout(this.wipeTimer);
      retrigger(this.root, "wipe", full ? "in" : "out");
      this.wipeTimer = setTimeout(() => delete this.root.dataset.wipe, (full ? WIPE_IN_MS : WIPE_OUT_MS) + WIPE_CLEAR_GRACE_MS);
      if (full) {
        this.say.fill(scene !== void 0 ? scene : this.state?.scene ?? null);
      } else {
        this.root.dataset.snap = "true";
      }
      this.root.dataset.full = String(full);
      this.host.dataset.full = String(full);
      this.applySize();
      this.table.setView(full ? "full" : "margin", full ? FULL_HEADROOM : 0);
      this.table.resize();
      this.say.fitCues(full);
      this.listenKeys(full);
      this.notice.sync();
      this.handlers.fullChanged?.(full);
      if (!full) {
        void this.root.offsetWidth;
        const win = this.doc.defaultView;
        const later = (fn) => win?.requestAnimationFrame ? win.requestAnimationFrame(fn) : setTimeout(fn, 16);
        later(() => later(() => !this.full && delete this.root.dataset.snap));
      }
    }
    kick(combo) {
      this.notice.clearHint();
      this.table.kick();
      this.sound.chatter(combo);
    }
    encounterRoll(kind) {
      this.notice.encounterRoll(kind);
    }
    intro() {
      if (!this.full) return 0;
      return this.say.intro(this.notice.rollKind !== null ? ENCOUNTER_INTRO : NORMAL_INTRO);
    }
    endIntro() {
      this.say.endIntro();
    }
    async settle(roll) {
      this.settling = roll;
      await this.table.settle(tableRoll(roll, true));
      this.showResult(roll, true);
      this.settling = null;
      this.handlers.rolled();
    }
    skip() {
      this.table.skip();
    }
    show(roll) {
      if (this.shownId === roll.id) return;
      this.table.show(tableRoll(roll, false));
      this.showResult(roll, false);
    }
    clearResult() {
      if (this.shownId === null) return;
      this.shownId = null;
      this.result.clear();
      this.table.clear();
      this.applyMark();
    }
    putDown() {
      this.settling = null;
      this.table.putDown();
    }
    nudge() {
      retrigger(this.refs.board, "nudge", "true");
    }
    hint(reason) {
      this.notice.hint(reason);
    }
    beckon() {
      this.table.beckon();
    }
    render(state) {
      this.host.dataset.on = String(state !== null);
      this.state = state;
      this.notice.renderEncounter(state);
      if (!state) return this.notice.clearHint();
      this.look.apply(state.scene);
      this.root.dataset.can = state.can;
      this.refs.pad.title = state.can === "blank" && state.encounter ? ENCOUNTER_COPY[state.encounter.kind].prompt + "." : PAD_TIPS[state.can];
      if (state.can === "ok" || state.can === "pending") this.notice.clearHint();
      this.applyMark();
      this.notice.sync();
      this.hud.render(state);
    }
    /* ---------- 안에서 쓰는 것 ---------- */
    listenKeys(on) {
      const win = this.doc.defaultView;
      if (!win) return;
      if (on) win.addEventListener("keydown", this.onKey, true);
      else win.removeEventListener("keydown", this.onKey, true);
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
    /** 자리와 크기의 CSS 변수를 씁니다. 계산은 stageVars가 합니다. */
    applySize() {
      const vars = stageVars(this.layout, this.grown);
      for (const [name, value] of Object.entries(vars.host)) this.host.style.setProperty(name, value);
      for (const [name, value] of Object.entries(vars.root)) this.root.style.setProperty(name, value);
      this.root.dataset.grown = String(this.grown);
      this.say.cueRoom = vars.cueRoom;
    }
    /** 같은 굴림을 두 번 띄우지 않게 거르고, 안내를 걷고 판 테두리를 맞춘 뒤 결과 표시에 넘깁니다. */
    showResult(roll, fresh) {
      if (this.shownId === roll.id) return;
      this.shownId = roll.id;
      this.notice.clearHint();
      this.applyMark();
      this.result.show(roll, { fresh, full: this.full });
    }
  };
  function tableRoll(roll, withTone) {
    return {
      faces: roll.faces,
      chosen: roll.chosen,
      sides: roll.sides,
      foeChosen: roll.foeChosen,
      grade: roll.answerId,
      ...withTone ? { tone: toneOf(tierOf(roll.answerId)) } : {}
    };
  }

  // src/page/stage-main.ts
  var themeUrl = (file) => chrome.runtime.getURL("themes/" + file);
  function startStage(doc = document, frame = new ChromeFramePort()) {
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
    const hello = (ready) => frame.hello(ready);
    function followEncounter() {
      const encounter = state?.encounter ?? null;
      if (!encounter) return fx.stop();
      if (encounter.id === playedEncounter) return;
      playedEncounter = encounter.id;
      if (encounter.fx && isFreshEncounter(encounter, Date.now())) fx.play(encounter.kind);
    }
    function measure() {
      if (!settingsLoaded || !stageOn) return null;
      const rect = doc.querySelector(ZETA.chatFrame)?.getBoundingClientRect();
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
          toggleBet: () => frame.toggleBet(),
          toggleSound: () => {
            soundOn = !soundOn;
            view?.setSound(soundOn);
            saveSound(soundOn);
          },
          rolled: () => {
            if (!coachOn) return;
            coachOn = false;
            view?.setCoach(false);
            saveRolled();
          },
          dismissEncounter: () => frame.dismissEncounter(),
          dismiss: () => controller?.dismiss(),
          fullChanged: (on) => frame.fullChanged(on)
        }, themeUrl);
      } catch {
        failed = true;
        return;
      }
      view.setSound(soundOn);
      view.setCoach(coachOn);
      placed = JSON.stringify(now);
      controller = new StageController(view, frame);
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
    function watchSettings() {
      try {
        watchStagePrefs({
          loaded(prefs) {
            if (prefs) {
              soundOn = prefs.sound;
              coachOn = prefs.coach;
              stageOn = prefs.stage;
              view?.setSound(soundOn);
              view?.setCoach(coachOn);
            }
            settingsLoaded = true;
            refresh();
          },
          stageChanged(on) {
            stageOn = on;
            refresh();
          }
        });
      } catch {
        failed = true;
      }
    }
    const listening = frame.listen({
      state(next) {
        state = next;
        refresh();
        controller?.setState(state);
        followEncounter();
        return { ready: controller !== null };
      },
      rolled(roll) {
        view?.unlockSound();
        if (!controller?.playFromPanel(roll)) return { accepted: false };
        return { accepted: true, holdMs: controller.holdMs() };
      },
      fxSkip() {
        fx.stop();
      },
      fullKey() {
        controller?.dismiss();
      }
    });
    if (listening) watchSettings();
    else failed = true;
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
  var lastTitle;
  var stage = startStage();
  function report() {
    stage.refresh();
    const roomId = parseRoomId(location.href);
    if (roomId !== lastReported) reportRoom(roomId);
    reportTitle(roomId);
  }
  function reportRoom(roomId) {
    if (lastReported !== void 0) stage.leave();
    lastReported = roomId;
    tell({ type: "room-changed", roomId }, () => {
      lastReported = void 0;
    });
  }
  function reportTitle(roomId) {
    if (!roomId) return;
    const title = readRoomTitle(document);
    if (!title) return;
    const key = roomId + "\n" + title;
    if (key === lastTitle) return;
    lastTitle = key;
    tell({ type: "room-title", roomId, title }, () => {
      lastTitle = void 0;
    });
  }
  report();
  setInterval(report, CHECK_INTERVAL_MS);
  addEventListener("popstate", report);
})();
