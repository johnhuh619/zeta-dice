"use strict";
(() => {
  // src/core/dice-table.ts
  var DIE_FACES = 12;
  var MAX_DIFF = DIE_FACES - 1;
  var MAX_LUCK = 3;
  var DAILY_LUCK = 1;
  var DAY_STARTS_AT_HOUR = 9;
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
  var cryptoRandomUint32 = () => crypto.getRandomValues(new Uint32Array(1))[0] ?? 0;
  function rollFace(random = cryptoRandomUint32) {
    const limit = Math.floor(4294967296 / DIE_FACES) * DIE_FACES;
    for (; ; ) {
      const value = random() >>> 0;
      if (value < limit) return value % DIE_FACES + 1;
    }
  }
  function pickFor(luckUsed, cursed) {
    if (luckUsed === cursed) return "one";
    return luckUsed ? "high" : "low";
  }
  function diceCount(pick) {
    return { foe: pick === "low" ? 2 : 1, me: pick === "high" ? 2 : 1 };
  }
  function highestIndex(faces) {
    let best = 0;
    for (let i = 1; i < faces.length; i++) if ((faces[i] ?? 0) > (faces[best] ?? 0)) best = i;
    return best;
  }
  function answerForDiff(diff) {
    const answer2 = ANSWERS.find((a) => diff >= a.diffFrom && diff <= a.diffTo);
    if (!answer2 || !Number.isInteger(diff)) throw new RangeError(`차이는 -${MAX_DIFF}부터 ${MAX_DIFF} 사이여야 해요: ${diff}`);
    return answer2;
  }
  function answerById(id) {
    const answer2 = ANSWERS.find((a) => a.id === id);
    if (!answer2) throw new RangeError(`없는 답이에요: ${id}`);
    return answer2;
  }
  function signedDiff(diff) {
    return diff > 0 ? `+${diff}` : String(diff);
  }
  function diffRange(answer2) {
    if (answer2.diffTo >= MAX_DIFF) return `${signedDiff(answer2.diffFrom)} 이상`;
    if (answer2.diffFrom <= -MAX_DIFF) return `${signedDiff(answer2.diffTo)} 이하`;
    return answer2.diffFrom >= 0 ? `${signedDiff(answer2.diffFrom)}~${signedDiff(answer2.diffTo)}` : `${signedDiff(answer2.diffTo)}~${signedDiff(answer2.diffFrom)}`;
  }
  function oddsFor(pick) {
    const count = diceCount(pick);
    const top = (n, v) => (v ** n - (v - 1) ** n) / DIE_FACES ** n;
    const chances = /* @__PURE__ */ new Map();
    for (let me = 1; me <= DIE_FACES; me++) {
      for (let foe = 1; foe <= DIE_FACES; foe++) {
        const id = answerForDiff(me - foe).id;
        chances.set(id, (chances.get(id) ?? 0) + top(count.me, me) * top(count.foe, foe));
      }
    }
    return ANSWERS.map((answer2) => {
      const chance = chances.get(answer2.id) ?? 0;
      return { answer: answer2, chance, percent: Math.round(chance * 100) };
    });
  }
  function successChance(pick) {
    return oddsFor(pick).filter(({ answer: answer2 }) => answer2.family === "yes").reduce((sum, { chance }) => sum + chance, 0);
  }

  // src/contract/storage-keys.ts
  var ENABLED_KEY = "enabled";
  var STAGE_FULL_KEY = "stage-full";
  var ME_PORTRAIT_KEY = "me-portrait";
  var ENCOUNTER_ENABLED_KEY = "encounter-enabled";
  var ENCOUNTER_STATUS_KEY = "encounter-status";
  var roomKey = (roomId) => `room:${roomId}`;
  var encounterKey = (roomId) => "enc:" + roomId;
  var THEME_KEY_PREFIX = "theme:";
  var themeKey = (roomId) => THEME_KEY_PREFIX + roomId;
  var AUTO_THEME_KEY_PREFIX = "theme-auto:";
  var autoThemeKey = (roomId) => AUTO_THEME_KEY_PREFIX + roomId;
  var onUnlessFalse = (value) => value !== false;

  // src/core/encounter-kinds.ts
  var ENCOUNTER_KINDS = ["crisis", "clash", "chance"];
  var ENCOUNTER_LEVELS = ["strong", "weak"];
  function isEncounterKind(value) {
    return ENCOUNTER_KINDS.includes(value);
  }
  function isEncounterLevel(value) {
    return ENCOUNTER_LEVELS.includes(value);
  }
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

  // src/core/room-state.ts
  var HISTORY_LIMIT = 50;
  function diceOf(roll) {
    if (roll.foe && roll.foe.length > 0) {
      const me = roll.second === void 0 ? [roll.face] : [roll.face, roll.second];
      return { foe: roll.foe, me, foeChosen: highestIndex(roll.foe), meChosen: highestIndex(me) };
    }
    if (roll.second === void 0) return { foe: [], me: [roll.final], foeChosen: null, meChosen: 0 };
    const low = roll.cursed === true && !roll.luckUsed;
    const firstWins = low ? roll.face <= roll.second : roll.face >= roll.second;
    return { foe: [], me: [roll.face, roll.second], foeChosen: null, meChosen: firstWins ? 0 : 1 };
  }
  function emptyRoom() {
    return { luck: 0, pending: null, history: [] };
  }
  function startRoll(state, req) {
    if (state.pending) return { ok: false, reason: "pending" };
    if (req.luckUsed && state.luck < 1) return { ok: false, reason: "no-luck" };
    const cursed = state.curse === true;
    const count = diceCount(pickFor(req.luckUsed, cursed));
    if (count.me === 2 && req.second === void 0) return { ok: false, reason: "no-second" };
    if (req.foe.length < count.foe) return { ok: false, reason: "no-foe" };
    const second = count.me === 2 ? req.second : void 0;
    const foe = req.foe.slice(0, count.foe);
    const mine = second === void 0 ? [req.face] : [req.face, second];
    const final = mine[highestIndex(mine)];
    const foeFinal = foe[highestIndex(foe)];
    const pending = {
      id: req.id,
      face: req.face,
      ...second === void 0 ? {} : { second },
      foe,
      foeFinal,
      luckUsed: req.luckUsed,
      ...cursed ? { cursed: true } : {},
      ...req.encounter ? { encounter: true } : {},
      ...req.encounter && req.encounterKind ? { encounterKind: req.encounterKind } : {},
      final,
      answerId: answerForDiff(final - foeFinal).id,
      rolledAt: req.rolledAt,
      afterIndex: req.afterIndex
    };
    return {
      ok: true,
      pending,
      state: { ...state, luck: state.luck - (req.luckUsed ? 1 : 0), pending }
    };
  }
  function confirmSent(state, rollId, at) {
    const pending = state.pending;
    if (!pending || pending.id !== rollId) return state;
    const answer2 = answerById(pending.answerId);
    const { curse: _lifted, ...rest } = state;
    return {
      ...rest,
      luck: Math.min(MAX_LUCK, state.luck + answer2.luck),
      ...answer2.curse ? { curse: true } : {},
      pending: null,
      history: pushHistory(state.history, toRecord(pending, "sent", at))
    };
  }
  function dropPending(state, at) {
    if (!state.pending) return state;
    return {
      ...state,
      pending: null,
      history: pushHistory(state.history, toRecord(state.pending, "dropped", at))
    };
  }
  function luckDayOf(at) {
    const d = new Date(at - DAY_STARTS_AT_HOUR * 60 * 60 * 1e3);
    const two = (n) => String(n).padStart(2, "0");
    return `${d.getFullYear()}-${two(d.getMonth() + 1)}-${two(d.getDate())}`;
  }
  function refillDaily(state, day) {
    if (state.luckDay === day) return state;
    return { ...state, luck: Math.max(state.luck, DAILY_LUCK), luckDay: day };
  }
  function attachMessageKey(state, rollId, key) {
    if (state.history.some((r) => r.messageKey === key)) return state;
    const target = state.history.find((r) => r.id === rollId);
    if (!target || target.messageKey) return state;
    return {
      ...state,
      history: state.history.map((r) => r.id === rollId ? { ...r, messageKey: key } : r)
    };
  }
  function recordForMessage(state, key) {
    return state.history.find((r) => r.messageKey === key);
  }
  function normalizeRoom(raw) {
    if (!isObject(raw)) return emptyRoom();
    const luck = typeof raw.luck === "number" && Number.isFinite(raw.luck) ? raw.luck : 0;
    return {
      luck: Math.max(0, Math.min(MAX_LUCK, Math.floor(luck))),
      ...typeof raw.luckDay === "string" && /^\d{4}-\d{2}-\d{2}$/.test(raw.luckDay) ? { luckDay: raw.luckDay } : {},
      ...raw.curse === true ? { curse: true } : {},
      pending: isPending(raw.pending) ? raw.pending : null,
      history: Array.isArray(raw.history) ? raw.history.filter(isRecord).slice(-HISTORY_LIMIT) : []
    };
  }
  function toRecord(p, outcome, at) {
    const { afterIndex: _unused, ...roll } = p;
    return { ...roll, outcome, endedAt: at };
  }
  function pushHistory(history, record) {
    return [...history, record].slice(-HISTORY_LIMIT);
  }
  function isObject(v) {
    return typeof v === "object" && v !== null;
  }
  function isFace(v) {
    return typeof v === "number" && Number.isInteger(v) && v >= 1 && v <= DIE_FACES;
  }
  function isRoll(v) {
    return isObject(v) && typeof v.id === "string" && typeof v.face === "number" && typeof v.final === "number" && (v.second === void 0 || isFace(v.second)) && // 상대의 눈은 함께 있어야 합니다. 둘 다 없으면 예전 규칙(혼자 굴림)의 기록입니다.
    (v.foe === void 0 && v.foeFinal === void 0 || Array.isArray(v.foe) && v.foe.length >= 1 && v.foe.length <= 2 && v.foe.every(isFace) && isFace(v.foeFinal)) && typeof v.luckUsed === "boolean" && (v.cursed === void 0 || typeof v.cursed === "boolean") && (v.encounter === void 0 || typeof v.encounter === "boolean") && (v.encounterKind === void 0 || isEncounterKind(v.encounterKind)) && typeof v.answerId === "string" && typeof v.rolledAt === "number" && v.final >= 1 && v.final <= DIE_FACES;
  }
  function isPending(v) {
    return isRoll(v) && typeof v.afterIndex === "number";
  }
  function isRecord(v) {
    return isRoll(v) && (v.outcome === "sent" || v.outcome === "dropped") && typeof v.endedAt === "number";
  }

  // src/contract/stage-dto.ts
  var CAST_MAX = 3;
  var DEFAULT_SCENE = {
    theme: "default",
    full: "always",
    foe: { portrait: null, line: null },
    me: { portrait: "f", attempt: null }
  };

  // src/core/outcome.ts
  var EDGES = { "yes-and": "crit", "no-and": "fumble" };
  function tierOf(id) {
    return EDGES[id] ?? (answerById(id).family === "yes" ? "good" : "bad");
  }
  function outcomeFx(tier) {
    return tier === "crit" || tier === "fumble" ? tier : null;
  }
  function summarizeRoll(roll) {
    const dice = diceOf(roll);
    const duel = dice.foe.length > 0;
    const foe = duel ? roll.foeFinal ?? dice.foe[dice.foeChosen ?? 0] : null;
    const pick = pickFor(roll.luckUsed, roll.cursed === true);
    const extraDie = dice.me.length + dice.foe.length > (duel ? 2 : 1);
    const extra = extraDie ? pick === "high" ? "bet" : pick === "low" ? "curse" : null : pick === "one" && roll.luckUsed ? "washed" : null;
    return { dice, me: roll.final, foe, diff: foe === null ? null : roll.final - foe, extra, tier: tierOf(roll.answerId) };
  }
  function eyesText(summary, style) {
    const { me, foe } = summary;
    if (style === "short") return foe === null ? String(me) : `${foe} 대 ${me}`;
    return foe === null ? `주사위 ${me}` : `상대 ${foe} 대 나 ${me}`;
  }

  // src/core/stage-map.ts
  var JOURNEY_DOTS = 8;
  function toStageRoll(pending) {
    const summary = summarizeRoll(pending);
    const { dice } = summary;
    const foeCount = dice.foe.length;
    return {
      id: pending.id,
      faces: [...dice.foe, ...dice.me],
      sides: [...dice.foe.map(() => "foe"), ...dice.me.map(() => "me")],
      chosen: foeCount + dice.meChosen,
      foeChosen: dice.foeChosen,
      final: pending.final,
      foeFinal: summary.foe,
      answerId: pending.answerId,
      // 표식은 실제로 주사위가 하나 더 올라간 굴림에만 붙습니다. 운과 액운이 겹쳐 지워졌으면 표식이 없습니다.
      mark: summary.extra === "bet" ? "bet" : summary.extra === "curse" ? "curse" : "none",
      big: pending.luckUsed || pending.cursed === true || pending.encounter === true,
      encounter: pending.encounter === true ? pending.encounterKind ?? null : null
    };
  }
  function lineupFor(bet, cursed) {
    const count = diceCount(pickFor(bet, cursed));
    return [...Array(count.foe).fill("foe"), ...Array(count.me).fill("me")];
  }
  function toStageState(room, view) {
    const bet = view.bet && room.luck > 0;
    const cursed = room.curse === true;
    const encounter = view.encounter ?? null;
    const lineup = lineupFor(bet, cursed);
    return {
      luck: room.luck,
      bet,
      cursed,
      lineup,
      can: room.pending ? "pending" : view.can,
      pending: room.pending ? toStageRoll(room.pending) : null,
      journey: room.history.filter((record) => record.outcome === "sent").slice(-JOURNEY_DOTS).map((record) => ({ final: record.final, foeFinal: summarizeRoll(record).foe, answerId: record.answerId })),
      encounter: encounter ? { id: encounter.id, kind: encounter.kind, level: encounter.level, fx: encounter.fx, raisedAt: encounter.raisedAt } : null,
      scene: view.scene ?? DEFAULT_SCENE
    };
  }

  // src/core/verdict.ts
  function appendVerdict(text, verdict) {
    return { value: `${text} ${verdict}`, caret: text.length };
  }
  function isBlankAttempt(text) {
    return stripVerdicts(text).trim() === "";
  }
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

  // src/contract/timing.ts
  var ENCOUNTER_FX_MS = 1250;
  var ENCOUNTER_FX_SKIP_WINDOW_MS = ENCOUNTER_FX_MS + 150;

  // src/ui/icons.ts
  function polygon(sides, radius, cx, cy) {
    return Array.from({ length: sides }, (_, i) => {
      const angle = (-90 + 360 / sides * i) * Math.PI / 180;
      return [cx + radius * Math.cos(angle), cy + radius * Math.sin(angle)];
    });
  }
  var points = (ps) => ps.map(([x, y]) => `${x.toFixed(2)},${y.toFixed(2)}`).join(" ");
  function diceIcon() {
    const outer = polygon(10, 10, 12, 12);
    const top = polygon(5, 5.4, 12, 10.4);
    const edges = [[2, 4], [3, 6]];
    const spokes = edges.map(([from, to]) => {
      const [x, y] = top[from];
      const [ox, oy] = outer[to];
      return `M${x.toFixed(2)} ${y.toFixed(2)}L${ox.toFixed(2)} ${oy.toFixed(2)}`;
    }).join("");
    return `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true"><polygon points="${points(outer)}"/><polygon points="${points(top)}"/><path d="${spokes}"/></svg>`;
  }
  function dieFace() {
    return `<svg viewBox="0 0 64 64" aria-hidden="true"><polygon points="${points(polygon(5, 28, 32, 34))}" fill="currentColor" stroke="currentColor" stroke-width="6" stroke-linejoin="round"/></svg>`;
  }
  function luckPip(filled) {
    return `<svg class="pip" viewBox="0 0 12 12" aria-hidden="true"><polygon points="${points(polygon(5, 4.6, 6, 6.4))}" fill="${filled ? "currentColor" : "none"}" stroke="currentColor" stroke-width="1.2" stroke-linejoin="round"/></svg>`;
  }
  function closeIcon() {
    return '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" aria-hidden="true"><path d="M4 4l8 8M12 4l-8 8"/></svg>';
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
  var OBSERVED_ATTRIBUTES = ["data-key", "data-index", "disabled", "readonly"];
  var SAVED_MESSAGE_KEY_PREFIX = "message-";
  var OURS = {
    buttonHost: "zeta-dice-button",
    panelHost: "zeta-dice-panel",
    stripHost: "zeta-dice-strip",
    badgeHost: "zeta-dice-badge",
    verdictAttr: "data-zeta-dice-verdict",
    verdictWrap: "span[data-zeta-dice-verdict]"
  };
  function findComposer(root) {
    return root.querySelector(ZETA.composer);
  }
  function findBottomDock(root) {
    return root.querySelector(ZETA.bottomDock);
  }
  function findTextarea(root) {
    return findComposer(root)?.querySelector("textarea") ?? root.querySelector(ZETA.textareaFallback);
  }
  function findSendButton(root) {
    return root.querySelector(ZETA.sendButton);
  }
  function listMessageItems(root) {
    return [...root.querySelectorAll(ZETA.messageItem)];
  }
  function messageIndex(item) {
    const value = Number.parseInt(item.getAttribute("data-index") ?? "", 10);
    return Number.isFinite(value) ? value : -1;
  }
  function messageKey(item) {
    return item.getAttribute("data-key") ?? "";
  }
  function isSavedMessageKey(key) {
    return key.startsWith(SAVED_MESSAGE_KEY_PREFIX);
  }
  function isCharacterMessage(item) {
    const avatar = item.querySelector(ZETA.avatarImage);
    const paragraphs = item.querySelectorAll("p");
    const lastParagraph = paragraphs[paragraphs.length - 1];
    if (!avatar || !lastParagraph) return false;
    return Boolean(avatar.compareDocumentPosition(lastParagraph) & Node.DOCUMENT_POSITION_FOLLOWING);
  }
  function isUserMessage(item) {
    const avatar = item.querySelector(ZETA.avatarImage);
    if (!avatar) return false;
    const button = avatar.closest("button") ?? avatar;
    let textBefore = false;
    for (const node of textNodes(item)) {
      const position = button.compareDocumentPosition(node);
      if (position & Node.DOCUMENT_POSITION_CONTAINED_BY) continue;
      if (position & Node.DOCUMENT_POSITION_FOLLOWING) return false;
      textBefore = true;
    }
    return textBefore;
  }
  function messageText(item) {
    const paragraphs = [...item.querySelectorAll("p")].map((p) => (p.textContent ?? "").trim()).filter(Boolean);
    if (paragraphs.length > 0) return paragraphs.join("\n");
    return textNodes(item).filter((node) => !node.parentElement?.closest("button")).map((node) => (node.nodeValue ?? "").trim()).join("\n");
  }
  function lastAvatar(item) {
    const images = item.querySelectorAll(ZETA.avatarImage);
    return images[images.length - 1] ?? null;
  }
  function messageParagraphs(item) {
    const paragraphs = [...item.querySelectorAll("p")];
    if (paragraphs.length === 0) {
      const text = messageText(item);
      return text ? [{ text, narration: false }] : [];
    }
    return paragraphs.map(readParagraph).filter((paragraph) => paragraph.text !== "");
  }
  function readParagraph(p) {
    return {
      text: (p.textContent ?? "").trim(),
      narration: textNodes(p).every((node) => {
        const italic = node.parentElement?.closest("em, i");
        return italic !== null && italic !== void 0 && p.contains(italic);
      })
    };
  }
  var NAME_MAX = 24;
  function speakerBlocks(item) {
    const avatars = [...item.querySelectorAll(ZETA.avatarImage)];
    const withParagraphs = item.querySelector("p") !== null;
    const out = [];
    for (const avatar of avatars) {
      const button = avatar.closest("button") ?? avatar;
      let found = null;
      for (let at = button.parentElement; at && item.contains(at); at = at.parentElement) {
        if (at.querySelectorAll(ZETA.avatarImage).length > 1) break;
        const holds = withParagraphs ? at.querySelector("p") !== null : textNodes(at).some((node) => !button.contains(node));
        if (holds) {
          found = at;
          break;
        }
        if (at === item) break;
      }
      if (!found) return null;
      out.push({ avatar, block: found, ...speakerText(found, button, avatar) });
    }
    return out;
  }
  function speakerText(block, button, avatar) {
    const loose = textNodes(block).filter((node) => !button.contains(node) && !node.parentElement?.closest("p"));
    const hasParagraphs = block.querySelector("p") !== null;
    const label = hasParagraphs || loose.length > 1 ? (loose[0]?.nodeValue ?? "").trim() : "";
    const alt = (avatar.getAttribute("alt") ?? "").trim();
    const name = label && Array.from(label).length <= NAME_MAX ? label : alt && Array.from(alt).length <= NAME_MAX ? alt : null;
    const paragraphs = [...block.querySelectorAll("p")].map(readParagraph).filter((paragraph) => paragraph.text !== "");
    if (hasParagraphs) return { name, paragraphs };
    const text = loose.slice(label && name === label ? 1 : 0).map((node) => (node.nodeValue ?? "").trim()).filter(Boolean).join("\n");
    return { name, paragraphs: text ? [{ text, narration: false }] : [] };
  }
  function looseParagraphs(item, blocks) {
    if (blocks.length === 0 && item.querySelector("p") === null) return messageParagraphs(item);
    return [...item.querySelectorAll("p")].filter((p) => !blocks.some(({ block }) => block.contains(p))).map(readParagraph).filter((paragraph) => paragraph.text !== "");
  }
  var PORTRAIT_WIDTH = 384;
  function avatarUrl(img) {
    if ((img.getAttribute("src") ?? "").trim() === "" && !img.currentSrc) return null;
    const url = img.currentSrc || img.src;
    if (!/^(https?:|data:image\/)/i.test(url)) return null;
    return largerPortrait(url);
  }
  function largerPortrait(url) {
    try {
      const parsed = new URL(url);
      if (parsed.hostname !== "image.zeta-ai.io" || !parsed.searchParams.has("w")) return url;
      const width = Number(parsed.searchParams.get("w"));
      if (Number.isFinite(width) && width >= PORTRAIT_WIDTH) return url;
      parsed.searchParams.set("w", String(PORTRAIT_WIDTH));
      return parsed.toString();
    } catch {
      return url;
    }
  }
  function textNodes(root) {
    const walker = root.ownerDocument.createTreeWalker(
      root,
      4
      /* NodeFilter.SHOW_TEXT */
    );
    const nodes = [];
    for (let node = walker.nextNode(); node; node = walker.nextNode()) {
      if ((node.nodeValue ?? "").trim() !== "") nodes.push(node);
    }
    return nodes;
  }

  // src/frame/badges.ts
  var VISUALLY_HIDDEN = "position:absolute;width:1px;height:1px;margin:-1px;padding:0;overflow:hidden;clip:rect(0 0 0 0);clip-path:inset(50%);white-space:nowrap;border:0;";
  var BADGE_CSS = `
:host { display: inline-flex; vertical-align: -0.2em; margin: 0 2px; user-select: none; }
span.badge {
  display: inline-flex; align-items: center; gap: 4px; height: 22px; padding: 0 8px 0 6px;
  border-radius: 999px; background: rgba(255, 255, 255, 0.1); color: rgba(255, 255, 255, 0.9);
  font: 600 12px/1 var(--zd-font, inherit); white-space: nowrap; letter-spacing: -0.01em;
}
svg { width: 14px; height: 14px; color: rgba(255, 255, 255, 0.6); }
b { font-weight: 600; font-variant-numeric: tabular-nums; color: rgba(255, 255, 255, 0.6); }
`;
  var splits = /* @__PURE__ */ new WeakMap();
  function scanBadges(doc, recordFor) {
    const found = [];
    for (const item of listMessageItems(doc)) {
      if (isCharacterMessage(item)) continue;
      wrapVerdicts(item);
      const key = messageKey(item);
      for (const wrap of item.querySelectorAll(OURS.verdictWrap)) {
        const answerId = wrap.getAttribute(OURS.verdictAttr);
        updateBadge(wrap, answerId, recordFor(key));
        found.push({ key, index: messageIndex(item), answerId, verdict: wrap.textContent ?? "" });
      }
    }
    return found;
  }
  function removeBadges(doc) {
    const wraps = [...doc.querySelectorAll(OURS.verdictWrap)].reverse();
    for (const wrap of wraps) {
      const badge = wrap.previousElementSibling;
      if (badge?.localName === OURS.badgeHost) badge.remove();
      const split = splits.get(wrap);
      const verdict = wrap.textContent ?? "";
      if (split?.anchor.isConnected) {
        split.anchor.appendData(verdict + (split.tail?.data ?? ""));
        split.tail?.remove();
        wrap.remove();
      } else {
        wrap.replaceWith(doc.createTextNode(verdict));
      }
    }
    doc.querySelectorAll(OURS.badgeHost).forEach((b) => b.remove());
  }
  function wrapVerdicts(item) {
    const doc = item.ownerDocument;
    const walker = doc.createTreeWalker(item, NodeFilter.SHOW_TEXT);
    const texts = [];
    while (walker.nextNode()) {
      const node = walker.currentNode;
      if (!node.parentElement?.closest(OURS.verdictWrap)) texts.push(node);
    }
    for (const text of texts) wrapFirstVerdict(text);
  }
  function wrapFirstVerdict(anchor) {
    const match = findVerdicts(anchor.data)[0];
    if (!match) return;
    const doc = anchor.ownerDocument;
    const full = anchor.data;
    const after = full.slice(match.end);
    const wrap = doc.createElement("span");
    wrap.setAttribute(OURS.verdictAttr, match.answer.id);
    wrap.style.cssText = VISUALLY_HIDDEN;
    wrap.append(doc.createTextNode(full.slice(match.start, match.end)));
    const tail = after ? doc.createTextNode(after) : null;
    anchor.data = full.slice(0, match.start);
    anchor.after(createBadge(doc), wrap, ...tail ? [tail] : []);
    splits.set(wrap, { anchor, tail });
    if (tail) wrapFirstVerdict(tail);
  }
  function createBadge(doc) {
    const host = createShadowHost(doc, OURS.badgeHost, BADGE_CSS);
    host.setAttribute("aria-hidden", "true");
    const badge = doc.createElement("span");
    badge.className = "badge";
    host.shadowRoot?.append(badge);
    return host;
  }
  function updateBadge(wrap, answerId, record) {
    const host = wrap.previousElementSibling;
    if (host?.localName !== OURS.badgeHost) return;
    const name = answerById(record?.answerId ?? answerId).name;
    const summary = record ? summarizeRoll(record) : null;
    const eyes = summary ? eyesText(summary, "short") : "";
    const label = record ? `${name}|${eyes}` : name;
    if (host.getAttribute("data-label") === label) return;
    host.setAttribute("data-label", label);
    const title = summary ? eyesText(summary, "spoken") : "주사위";
    host.setAttribute("title", `${title} · ${name}`);
    const badge = host.shadowRoot?.querySelector(".badge");
    if (badge) {
      badge.innerHTML = diceIcon() + `<span>${name}</span>` + (record ? `<b>${eyes}</b>` : "");
    }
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

  // src/frame/theme.ts
  var FALLBACK_THEME = {
    surface: "#232325",
    accent: "#5B33F0"
  };
  var lastAccent = null;
  function applyTheme(host) {
    const doc = host.ownerDocument;
    const view = doc.defaultView;
    const composer = findComposer(doc);
    const send = findSendButton(doc);
    const textarea = findTextarea(doc);
    const read = (el, prop) => el && view ? view.getComputedStyle(el)[prop] : "";
    if (send && !send.disabled) lastAccent = opaque(read(send, "backgroundColor")) ?? lastAccent;
    host.style.setProperty("--zd-surface", opaque(read(composer, "backgroundColor")) ?? FALLBACK_THEME.surface);
    host.style.setProperty("--zd-accent", lastAccent ?? FALLBACK_THEME.accent);
    const font = read(textarea, "fontFamily");
    if (font) host.style.setProperty("--zd-font", font);
  }
  function opaque(color) {
    const value = color.trim();
    if (!value || value === "transparent") return null;
    const rgba = /^rgba\(([^)]+)\)$/.exec(value);
    const alphaText = rgba ? rgba[1]?.split(",")[3] : /\/\s*([\d.]+%?)\s*\)$/.exec(value)?.[1];
    if (alphaText === void 0) return value;
    const alpha = alphaText.trim().endsWith("%") ? Number.parseFloat(alphaText) / 100 : Number.parseFloat(alphaText);
    return alpha >= 0.95 ? value : null;
  }

  // src/frame/dice-button.ts
  var BUTTON_CSS = `
:host { display: flex; flex-shrink: 0; }
button {
  all: unset; box-sizing: border-box; cursor: pointer;
  width: 32px; height: 32px; display: grid; place-items: center; border-radius: 999px;
  color: rgba(255, 255, 255, 0.7);
  transition: color 120ms ease-out, background-color 120ms ease-out;
}
button:hover { color: #fff; background: rgba(255, 255, 255, 0.08); }
button[aria-expanded="true"] { color: #fff; background: rgba(255, 255, 255, 0.12); }
button:focus-visible { outline: 2px solid var(--zd-accent, #5B33F0); outline-offset: 1px; }
svg { width: 20px; height: 20px; }
/* 인카운터가 떠 있으면 버튼 오른쪽 위에 종류의 색으로 점 하나가 켜집니다. */
button[data-encounter] { position: relative; color: #fff; }
button[data-encounter]::after {
  content: ""; position: absolute; top: 4px; right: 4px; width: 7px; height: 7px; border-radius: 999px;
  background: rgb(var(--enc)); box-shadow: 0 0 0 2px #1c1c1e;
}
${encounterVars((kind) => 'button[data-encounter="' + kind + '"]', "--enc")}
/* 약한 인카운터는 속이 빈 점입니다. */
button[data-level="weak"]::after { background: #1c1c1e; box-shadow: 0 0 0 2px #1c1c1e, inset 0 0 0 1.5px rgb(var(--enc)); }
`;
  var BUTTON_LABEL = "주사위 굴리기";
  function ensureDiceButton(doc, onPress, expanded, encounter = null) {
    const composer = findComposer(doc);
    const send = composer ? findSendButton(composer) : null;
    const hosts = [...doc.querySelectorAll(OURS.buttonHost)];
    if (!composer || !send) {
      hosts.forEach((h) => h.remove());
      return;
    }
    const { parent, before } = slotBeforeSend(composer, send);
    let host = hosts.find((h) => h.parentElement === parent) ?? null;
    for (const h of hosts) if (h !== host) h.remove();
    if (!host) host = createButtonHost(doc, onPress);
    if (host.parentElement !== parent || host.nextElementSibling !== before) {
      parent.insertBefore(host, before);
      applyTheme(host);
    }
    const button = host.shadowRoot?.querySelector("button");
    if (button && button.getAttribute("aria-expanded") !== String(expanded)) {
      button.setAttribute("aria-expanded", String(expanded));
    }
    const wanted = encounter ? encounter.kind + ":" + encounter.level : null;
    const shown = button?.dataset.encounter ? button.dataset.encounter + ":" + button.dataset.level : null;
    if (button && shown !== wanted) {
      if (encounter) {
        const copy = ENCOUNTER_COPY[encounter.kind];
        button.dataset.encounter = encounter.kind;
        button.dataset.level = encounter.level;
        button.title = copy.title + " " + copy.invite;
        button.setAttribute("aria-label", BUTTON_LABEL + ". " + copy.word + ": " + copy.title);
      } else {
        delete button.dataset.encounter;
        delete button.dataset.level;
        button.removeAttribute("title");
        button.setAttribute("aria-label", BUTTON_LABEL);
      }
    }
  }
  function removeDiceButtons(doc) {
    doc.querySelectorAll(OURS.buttonHost).forEach((h) => h.remove());
  }
  function slotBeforeSend(composer, send) {
    let group = send;
    while (group.parentElement && group.parentElement !== composer) group = group.parentElement;
    if (group === send) return { parent: composer, before: send };
    let slot = send;
    while (slot.parentElement && slot.parentElement !== group) slot = slot.parentElement;
    return { parent: group, before: slot };
  }
  function createButtonHost(doc, onPress) {
    const host = createShadowHost(doc, OURS.buttonHost, BUTTON_CSS);
    const button = doc.createElement("button");
    button.type = "button";
    button.setAttribute("aria-label", BUTTON_LABEL);
    button.setAttribute("aria-haspopup", "dialog");
    button.setAttribute("aria-expanded", "false");
    button.innerHTML = diceIcon();
    button.addEventListener("click", () => onPress());
    host.shadowRoot?.append(button);
    return host;
  }

  // src/core/encounter.ts
  var RECENT_TURNS = 6;
  var MAX_FX_IN_WINDOW = 2;
  var IGNORED_FX_LIMIT = 2;
  function emptyEncounter() {
    return { recentFx: [], recentLocal: [], ignoredFx: 0, active: null, lastTurn: null };
  }
  var isCount = (value) => typeof value === "number" && Number.isInteger(value) && value >= 0;
  function normalizeEncounter(value) {
    if (!value || typeof value !== "object") return emptyEncounter();
    const raw = value;
    const state = emptyEncounter();
    if (Array.isArray(raw.recentFx)) state.recentFx = raw.recentFx.filter((v) => typeof v === "boolean").slice(-RECENT_TURNS);
    if (Array.isArray(raw.recentLocal)) state.recentLocal = raw.recentLocal.filter((v) => typeof v === "boolean").slice(-RECENT_TURNS);
    if (isCount(raw.ignoredFx)) state.ignoredFx = raw.ignoredFx;
    const active = raw.active;
    if (active && typeof active.id === "string" && isEncounterKind(active.kind) && typeof active.turnId === "string" && typeof active.tailKey === "string" && typeof active.raisedAt === "number") {
      state.active = {
        id: active.id,
        kind: active.kind,
        level: isEncounterLevel(active.level) ? active.level : "strong",
        fx: active.fx === true,
        turnId: active.turnId,
        tailKey: active.tailKey,
        raisedAt: active.raisedAt
      };
    }
    const last = raw.lastTurn;
    if (last && typeof last.id === "string" && typeof last.tailKey === "string") state.lastTurn = { id: last.id, tailKey: last.tailKey };
    return state;
  }
  function beginTurn(state, turn) {
    const last = state.lastTurn;
    if (last && last.id === turn.id) {
      if (last.tailKey === turn.tailKey) return { state, ask: false };
      const own = state.active?.turnId === turn.id;
      return {
        state: {
          ...state,
          recentFx: own ? [...state.recentFx.slice(0, -1), false] : state.recentFx,
          recentLocal: own ? [...state.recentLocal.slice(0, -1), false] : state.recentLocal,
          active: own ? null : state.active,
          lastTurn: { ...turn }
        },
        ask: true
      };
    }
    return {
      state: {
        ...state,
        active: null,
        recentFx: [...state.recentFx, false].slice(-RECENT_TURNS),
        recentLocal: [...state.recentLocal, false].slice(-RECENT_TURNS),
        lastTurn: { ...turn }
      },
      ask: true
    };
  }
  function fxAllowed(state) {
    const before = state.recentFx.slice(0, -1);
    const previous = before[before.length - 1] === true;
    const inWindow = before.slice(-(RECENT_TURNS - 1)).filter(Boolean).length;
    return !previous && inWindow < MAX_FX_IN_WINDOW && state.ignoredFx < IGNORED_FX_LIMIT;
  }
  function localAllowed(state) {
    const before = state.recentLocal.slice(0, -1);
    return before[before.length - 1] !== true;
  }
  function raiseEncounter(state, raised) {
    const turn = state.lastTurn;
    if (!turn) return state;
    const { by = "model", ...shown } = raised;
    const local = by === "local";
    const fx = !local && shown.level === "strong" && fxAllowed(state);
    const recentFx = state.recentFx.length ? [...state.recentFx.slice(0, -1), fx] : [fx];
    const recentLocal = state.recentLocal.length ? [...state.recentLocal.slice(0, -1), local] : [local];
    return { ...state, recentFx, recentLocal, active: { ...shown, fx, turnId: turn.id, tailKey: turn.tailKey } };
  }
  function endEncounter(state, how) {
    if (how === "rolled") {
      const fresh = !state.active && state.ignoredFx === 0 && !state.recentFx.includes(true) && !state.recentLocal.includes(true);
      return fresh ? state : { ...state, active: null, ignoredFx: 0, recentFx: state.recentFx.map(() => false), recentLocal: state.recentLocal.map(() => false) };
    }
    const active = state.active;
    if (!active) return state;
    if (how === "ignored" && active.fx) return { ...state, active: null, ignoredFx: state.ignoredFx + 1 };
    return { ...state, active: null };
  }

  // src/core/encounter-local.ts
  var TAIL = "[.!?~…ㅋㅎㅠㅜ♡♥\\s]*$";
  var DEMANDS = [
    { name: "물음", re: /[가-힣A-Za-z0-9][^?]*\?[?!~…\s]*$/ },
    { name: "말해", re: new RegExp("(말|대답|설명|해명|선택|결정|고백|증명|얘기|이야기)(을|를|좀)?\\s?(해|하라|하라고|하든가|하던가|해\\s?봐|해\\s?줘|하세요|해요|하시죠|하십시오)" + TAIL) },
    { name: "골라", re: new RegExp("(골라|고르든가|골라\\s?봐|택해)" + TAIL) },
    { name: "둘 중", re: /둘\s?중(에)?\s?(하나|뭐|누구|어느)/ },
    { name: "-든가", re: new RegExp("[가-힣](든가|던가|든지)" + TAIL) },
    { name: "명령", re: new RegExp("(그만둬|그만해|멈춰|비켜|꺼져|내놔|따라와|돌아와|내려와|가만있어|기다려|들어와|나와)(요)?" + TAIL) },
    { name: "-지 마", re: new RegExp("지\\s?마(세요|요|라)?" + TAIL) },
    { name: "-해 봐", re: new RegExp("[가-힣](어|아|해)\\s?봐(요)?" + TAIL) }
  ];
  var PRESSURES = [
    // 시한: 흘려들을 수 없게 몰아붙임
    { kind: "chance", name: "시한", re: /당장/ },
    { kind: "chance", name: "시한", re: /(^|[\s.,!?])지금[.!~…]*$/ },
    { kind: "chance", name: "시한", re: /지금\s?(당장|바로|빨리)?\s?(말|대답|골라|고르|선택|결정|그만|해\s|해[.!])/ },
    { kind: "chance", name: "시한", re: /(빨리|얼른|어서)\s?(말|대답|골라|고르|결정)/ },
    // 양자택일: 답의 선택지를 좁힘
    { kind: "chance", name: "양자택일", re: /둘\s?중/ },
    { kind: "chance", name: "양자택일", re: /[가-힣][?,]?\s+아니면\s+[^.]*\?/ },
    { kind: "chance", name: "양자택일", re: /^아니면\s[^.]*\?/ },
    { kind: "chance", name: "양자택일", re: /(거야|건데|거니|거냐)[?,]?\s*(아닌|말)\s?(거야|거냐|건데)/ },
    // 대답을 피했다고 짚으며 다시 요구함
    { kind: "chance", name: "대답 추궁", re: /(대답|답)(을|도)?\s?안\s?(했|한|하)/ },
    // 해명 요구: 잘못을 전제하고 따짐
    { kind: "clash", name: "해명 요구", re: /왜\s?(이래|그래|이러|그러|맨날|자꾸|계속)/ },
    { kind: "clash", name: "해명 요구", re: /이유가\s?뭔데/ },
    { kind: "clash", name: "해명 요구", re: /어떻게\s?(그럴|이럴|그래|나한테|네가|니가)/ },
    { kind: "clash", name: "해명 요구", re: /말이\s?(돼|되냐|되니|된다고)/ },
    { kind: "clash", name: "해명 요구", re: /(^|\s)설마/ },
    { kind: "clash", name: "해명 요구", re: /일부러/ },
    { kind: "clash", name: "해명 요구", re: /(거|것)\s?아니(야|지|냐)\?/ },
    // 조건부 불이익: 응하지 않으면 생길 일을 밝힘
    { kind: "clash", name: "불이익", re: /안\s?그러면|그렇지\s?않으면/ },
    { kind: "clash", name: "불이익", re: /그러면\s?가만|가만\s?(안|못)\s?(둬|둔다|둘|있|놔)/ },
    { kind: "clash", name: "불이익", re: /(택시|차)(를|좀)?\s?세우|세워\s?달라/ },
    { kind: "clash", name: "불이익", re: /(나|난)\s?(여기서\s?|그냥\s?)?(내린다|내릴|갈\s?거|간다|나갈|일어날)/ },
    { kind: "clash", name: "불이익", re: /장난이면|끝이야|끝낼|헤어지|절교|다시는\s?안/ }
  ];
  var PERSON = /(^|[\s,.…"'“‘(])(나|너|난|넌|날|널|내가|네가|니가|내|네|니|나도|너도|나는|너는|나를|너를|나한테|너한테|나랑|너랑|우리|제가|당신)(?=[\s,.?!~…"'”’)]|$)/;
  function looksLikeNarration(text) {
    const t = text.trim();
    if (!/[가-힣A-Za-z0-9]/.test(t)) return true;
    if (!/[.!?~…ㅋㅎㅠㅜ♡♥"'”’)]$/.test(t)) return true;
    const sentences = splitSentences(t);
    const last = sentences[sentences.length - 1] ?? t;
    if (/(니다|시다)[.!]*$/.test(last)) return false;
    return /다[.!]*$/.test(last) && !PERSON.test(t);
  }
  function splitSentences(text) {
    return text.split(/(?<=[.!?~…])\s+/).map((s) => s.trim()).filter(Boolean);
  }
  function toLines(input) {
    const lines = typeof input === "string" ? input.split("\n").map((text) => ({ text })) : [...input];
    return lines.map((l) => ({ text: l.text.trim(), narration: l.narration })).filter((l) => l.text !== "");
  }
  function readLocal(input) {
    const dialogue = toLines(input).filter((l) => l.narration !== true && !looksLikeNarration(l.text));
    const last = dialogue[dialogue.length - 1];
    if (!last) return { judged: null, line: null, demand: [], pressure: [] };
    const demand = /* @__PURE__ */ new Set();
    for (const sentence of splitSentences(last.text)) {
      for (const m of DEMANDS) if (m.re.test(sentence)) demand.add(m.name);
    }
    const near = dialogue.slice(-2).map((l) => l.text);
    const found = /* @__PURE__ */ new Map();
    for (const text of near) {
      for (const sentence of splitSentences(text)) {
        for (const m of PRESSURES) if (m.re.test(sentence)) found.set(m.name, m.kind);
      }
    }
    const pressure = [...found.keys()];
    if (demand.size === 0 || pressure.length === 0) return { judged: null, line: last.text, demand: [...demand], pressure };
    const kind = [...found.values()].includes("clash") ? "clash" : "chance";
    return { judged: { kind, level: "weak" }, line: last.text, demand: [...demand], pressure };
  }
  function judgeLocal(input) {
    return readLocal(input).judged;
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
  function ask(message2) {
    try {
      return chrome.runtime.sendMessage(message2).catch(() => void 0);
    } catch {
      return Promise.resolve(void 0);
    }
  }
  function tell(message2, missed) {
    try {
      chrome.runtime.sendMessage(message2).catch(() => missed?.());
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
      chrome.runtime.onMessage.addListener((message2, sender, sendResponse) => {
        const type = message2?.type;
        if (!isMessageType(type)) return;
        const handle = handlers[type];
        if (typeof handle !== "function") return;
        return answer(handle(message2, sender), sendResponse);
      });
      return true;
    } catch {
      return false;
    }
  }

  // src/zeta/chat-read.ts
  function sortedMessages(doc) {
    return listMessageItems(doc).filter((item) => messageIndex(item) >= 0).sort((a, b) => messageIndex(a) - messageIndex(b));
  }
  function readLastCharacterTurn(doc, options) {
    const items = sortedMessages(doc);
    let end = items.length - 1;
    if (end < 0) return { kind: "empty" };
    if (!options.skipTrailingUser && isUserMessage(items[end])) {
      return { kind: "user", item: items[end] };
    }
    while (end >= 0 && isUserMessage(items[end])) end--;
    if (end < 0) return { kind: "empty" };
    const group = [];
    let asked = null;
    for (let i = end; i >= 0; i--) {
      const item = items[i];
      const next = group[0];
      if (isUserMessage(item)) {
        asked = item;
        break;
      }
      if (next && messageIndex(next) - messageIndex(item) !== 1) break;
      group.unshift(item);
    }
    const trailingUser = end !== items.length - 1;
    return { kind: "character", items: group, asked, trailingUser, generating: !trailingUser && isGenerating(doc, asked) };
  }
  function isGenerating(doc, asked) {
    if (findSendButton(doc)?.disabled) return true;
    return asked !== null && !isSavedMessageKey(messageKey(asked));
  }
  function readTurnLines(doc, turnId) {
    const items = listMessageItems(doc).filter((item) => messageIndex(item) >= Number(turnId)).sort((a, b) => messageIndex(a) - messageIndex(b));
    return items.flatMap(messageParagraphs);
  }
  function readSpeakers(items) {
    const people = /* @__PURE__ */ new Map();
    const narration = [];
    for (const item of items) {
      const blocks = speakerBlocks(item);
      if (!blocks) return null;
      narration.push(...looseParagraphs(item, blocks));
      for (const { avatar, name, paragraphs } of blocks) {
        if (paragraphs.length === 0) continue;
        const portrait = avatarUrl(avatar);
        const key = (name ?? "") + "\0" + (portrait ?? "");
        const known = people.get(key);
        people.delete(key);
        people.set(key, { name, portrait, paragraphs: [...known?.paragraphs ?? [], ...paragraphs] });
      }
    }
    return { people: [...people.values()], narration };
  }

  // src/frame/encounter-watch.ts
  var encounterEnabled = onUnlessFalse;
  var SETTLE_MS = 600;
  function readTail(doc) {
    const read = readLastCharacterTurn(doc, { skipTrailingUser: false });
    if (read.kind === "empty") return { kind: "empty" };
    if (read.kind === "user") return { kind: "user", index: messageIndex(read.item), text: messageText(read.item) };
    const group = read.items;
    const first = group[0];
    const last = group[group.length - 1];
    const text = group.map(messageText).filter(Boolean).join("\n");
    return {
      kind: "character",
      index: messageIndex(last),
      turn: {
        id: String(messageIndex(first)),
        tailKey: signature(messageIndex(last), text),
        text,
        generating: read.generating
      }
    };
  }
  function signature(index, text) {
    let hash = 2166136261;
    for (let i = 0; i < text.length; i++) {
      hash ^= text.charCodeAt(i);
      hash = Math.imul(hash, 16777619);
    }
    return index + ":" + (hash >>> 0).toString(36);
  }
  function judgeTurn(reply, lines) {
    if (reply.ok) return { judged: reply.judged, by: "model" };
    const judged = judgeLocal(lines);
    if (reply.reason === "off" || reply.reason === "nokey") return { judged, by: "local" };
    return { judged, by: "local", modelError: reply.reason };
  }
  var EncounterWatch = class {
    constructor(host) {
      this.host = host;
    }
    host;
    enabled = false;
    roomId = null;
    state = emptyEncounter();
    /** 방의 상태를 다 읽기 전에는 화면을 보지 않습니다. */
    loaded = false;
    /** 받는 중인 모습을 본 턴. 방에 들어왔을 때 이미 있던 답변은 묻지 않습니다. */
    liveTurnId = null;
    /** 다 받은 것처럼 보여, 잠시 그대로인지 기다리는 중인 답변(TurnView.tailKey) */
    candidate = null;
    timer;
    /** 판단을 기다리는 중인 답변(TurnView.tailKey) */
    asking = null;
    /** 떠 있는 인카운터의 답변이 지금 화면의 마지막 답변인지 */
    onScreen = false;
    ownWrites = /* @__PURE__ */ new Set();
    /** 지금 화면에 보여 줄 인카운터. 없으면 null입니다. */
    current() {
      return this.enabled && this.onScreen ? this.state.active : null;
    }
    setEnabled(on) {
      if (on === this.enabled) return;
      this.enabled = on;
      this.cancelWaiting();
      if (!on && this.state.active) this.finish("gone");
      else this.host.changed();
      if (on) this.observe();
    }
    async setRoom(roomId) {
      this.roomId = roomId;
      this.loaded = false;
      this.cancelWaiting();
      this.liveTurnId = null;
      this.onScreen = false;
      this.state = emptyEncounter();
      if (!roomId) return;
      const stored = await this.host.load(roomId);
      if (this.roomId !== roomId) return;
      this.state = normalizeEncounter(stored);
      this.loaded = true;
      this.observe();
    }
    /** 다른 탭에서 이 방의 상태가 바뀌었습니다. */
    onStored(key, value) {
      if (!this.roomId || key !== encounterKey(this.roomId)) return;
      if (this.ownWrites.delete(JSON.stringify(value))) return;
      this.state = normalizeEncounter(value);
      this.observe();
      this.host.changed();
    }
    /** 화면이 바뀔 때마다 불립니다. 여러 번 불러도 결과가 같아야 합니다. */
    observe() {
      if (!this.enabled || !this.roomId || !this.loaded) return;
      const tail = readTail(this.host.doc);
      this.followActive(tail);
      if (tail.kind !== "character") return this.clearCandidate();
      const turn = tail.turn;
      if (turn.generating) {
        this.liveTurnId = turn.id;
        return this.clearCandidate();
      }
      if (turn.id !== this.liveTurnId) return this.clearCandidate();
      if (this.candidate === turn.tailKey) return;
      this.clearCandidate();
      this.candidate = turn.tailKey;
      this.timer = setTimeout(() => this.settle(), SETTLE_MS);
    }
    /** 유저가 메시지를 보냈습니다. 떠 있던 인카운터는 여기서 끝납니다. */
    userSent(text) {
      if (!this.state.active) return;
      this.finish(findVerdicts(text).length > 0 ? "rolled" : "ignored");
    }
    /** 유저가 주사위를 굴렸습니다. 떠 있던 인카운터를 바로 거두고 연출 제한을 처음으로 돌립니다. */
    rolled() {
      if (!this.enabled || !this.roomId || !this.loaded) return;
      if (endEncounter(this.state, "rolled") === this.state) return;
      this.finish("rolled");
    }
    /** 넘기기를 눌렀습니다. 굴리지 않고 보낸 것과 같이 셉니다. */
    dismiss() {
      if (this.state.active) this.finish("ignored");
    }
    /* ---------- 안에서 쓰는 것 ---------- */
    /** 떠 있는 인카운터가 아직 마지막 답변의 것인지 확인하고, 아니면 거둡니다. */
    followActive(tail) {
      const active = this.state.active;
      if (!active) {
        this.onScreen = false;
        return;
      }
      if (tail.kind === "empty") return;
      if (tail.kind === "user") {
        return this.finish(findVerdicts(tail.text).length > 0 ? "rolled" : "ignored");
      }
      if (tail.turn.tailKey === active.tailKey) {
        if (!this.onScreen) {
          this.onScreen = true;
          this.host.changed();
        }
        return;
      }
      if (tail.turn.generating) {
        if (this.onScreen) {
          this.onScreen = false;
          this.host.changed();
        }
        return;
      }
      this.finish("gone");
    }
    async settle() {
      const waited = this.candidate;
      this.candidate = null;
      const roomId = this.roomId;
      const tail = readTail(this.host.doc);
      if (!waited || !roomId || !this.enabled || tail.kind !== "character") return;
      const turn = tail.turn;
      if (turn.generating || turn.tailKey !== waited) return this.observe();
      const begun = beginTurn(this.state, { id: turn.id, tailKey: turn.tailKey });
      if (begun.state !== this.state) {
        this.state = begun.state;
        this.onScreen = false;
        void this.save();
        this.host.changed();
      }
      if (!begun.ask || turn.text === "" || !this.host.quiet()) return;
      this.asking = turn.tailKey;
      const lines = readTurnLines(this.host.doc, turn.id);
      const reply = await this.host.judge(turn.text);
      if (this.asking !== turn.tailKey || this.roomId !== roomId) return;
      this.asking = null;
      const { judged, by, modelError } = judgeTurn(reply, lines);
      const held = judged !== null && by === "local" && !localAllowed(this.state);
      const at = (this.host.now ?? Date.now)();
      this.host.report?.({
        at,
        by,
        verdict: judged?.kind ?? "none",
        ...judged ? { level: judged.level } : {},
        ...modelError ? { modelError } : {},
        ...held ? { held } : {}
      });
      if (!judged || held || !this.enabled) return;
      const now = readTail(this.host.doc);
      if (now.kind !== "character" || now.turn.tailKey !== turn.tailKey || !this.host.quiet()) return;
      this.state = raiseEncounter(this.state, { id: at.toString(36) + "-" + turn.id, ...judged, raisedAt: at, by });
      this.onScreen = this.state.active !== null;
      void this.save();
      this.host.changed();
    }
    finish(how) {
      this.state = endEncounter(this.state, how);
      this.onScreen = false;
      void this.save();
      this.host.changed();
    }
    clearCandidate() {
      clearTimeout(this.timer);
      this.candidate = null;
    }
    cancelWaiting() {
      this.clearCandidate();
      this.asking = null;
    }
    async save() {
      if (!this.roomId) return;
      this.ownWrites.add(JSON.stringify(this.state));
      await this.host.save(this.roomId, this.state);
    }
  };
  async function askBackground(text) {
    const reply = await ask({ type: "encounter-judge", text });
    return reply && typeof reply === "object" && "ok" in reply ? reply : { ok: false, reason: "error" };
  }

  // src/frame/panel-view.ts
  function renderView(view) {
    switch (view.kind) {
      case "hint":
        return {
          main: message("시도를 먼저 써 주세요.", "입력창에 하려는 행동을 쓰고 주사위를 눌러 주세요."),
          foot: ""
        };
      case "blocked":
        return {
          main: message("지금은 입력할 수 없어요.", "입력창이 다시 열리면 굴릴 수 있어요."),
          foot: ""
        };
      case "ready":
        return {
          title: readyTitle(view.bet, view.cursed),
          main: readyMain(view.luck, view.bet, view.cursed),
          foot: '<button type="button" class="roll" data-action="roll">굴리기</button>'
        };
      case "rolling": {
        const die = `<div class="die" data-state="rolling">${dieFace()}<b></b></div>`;
        const side = (who, label) => `<div class="side" data-side="${who}"><div class="dice">${die}</div><span class="who">${label}</span></div>`;
        return {
          main: `<div class="result"><div class="duel">${side("foe", "상대")}<span class="vs">대</span>${side("me", "나")}</div><div class="result-text"><p class="answer waiting">굴리는 중이에요</p></div></div>`,
          foot: ""
        };
      }
      case "result":
        return { main: resultMain(view.pending, view.luck), foot: resultFoot(view) };
    }
  }
  function readyTitle(bet, cursed) {
    const success = Math.round(successChance(pickFor(bet, cursed)) * 100);
    return `<span class="summary"><b>성공 ${success}%</b><span class="fail">실패 ${100 - success}%</span><span class="how">상대와 맞굴림</span></span>`;
  }
  function readyMain(luck, bet, cursed) {
    const base = new Map(oddsFor("one").map((o) => [o.answer.id, o.percent]));
    const odds = oddsFor(pickFor(bet, cursed)).reverse();
    const split = odds.map(({ answer: answer2, percent }) => `<i data-tier="${answer2.id}" data-width="${percent}"></i>`).join("");
    const rows = odds.map(({ answer: answer2, percent }) => {
      const flags = (percent === 0 ? " data-zero" : "") + (percent !== base.get(answer2.id) ? " data-changed" : "");
      return `<li${flags}><span class="name">${answer2.name}</span><span class="range">${diffRange(answer2)}</span><span class="pct">${percent}%</span></li>`;
    }).join("");
    const pips = Array.from({ length: MAX_LUCK }, (_, i) => {
      const owned = i < luck;
      const svg = luckPip(owned);
      return bet && i === luck - 1 ? svg.replace('class="pip"', 'class="pip" data-spent') : svg;
    }).join("");
    const curse = !cursed ? "" : `<p class="curse" data-lifted="${bet}">` + (bet ? "건 운이 액운을 씻어요. 하나씩 굴려요." : "액운이 붙었어요. 상대 주사위가 하나 더 올라와요.") + `</p>`;
    const betLabel = cursed ? bet ? "운으로 액운을 씻어요" : "운 하나로 액운 씻기" : bet ? "운 하나 걸었어요" : "운 하나 걸기";
    const hint = luckHint(luck, bet, cursed);
    const explain = "내 눈에서 상대 눈을 뺀 차이로 정해요. 같은 눈이면 겨우 성공이에요.";
    return `<div class="split" aria-hidden="true">${split}</div><ol class="odds" aria-label="내 눈에서 상대 눈을 뺀 차이별 확률" title="${explain}">${rows}</ol>${curse}<div class="luck"><div class="luck-count"><span class="label">운</span><span class="pips" role="img" aria-label="운 ${luck}개, 최대 ${MAX_LUCK}개">${pips}</span></div><p class="luck-hint" title="${hint.full}">${hint.short}</p><button type="button" class="bet" data-action="toggle-bet" aria-pressed="${bet}"${luck < 1 ? " disabled" : ""}>${betLabel}</button></div>`;
  }
  function luckHint(luck, bet, cursed) {
    return cursed ? bet ? { short: "운과 액운이 서로 지워져요.", full: "운과 액운이 서로 지워져요. 건 운은 굴리는 순간 써요." } : { short: "액운은 보내면 사라져요.", full: "액운은 이 굴림의 메시지를 보내면 사라져요." } : bet ? { short: "내 주사위가 하나 더 올라와요.", full: "내 쪽에 주사위를 하나 더 굴려 높은 눈을 써요. 건 운은 굴리는 순간 써요." } : luck < 1 ? {
      short: "아까운 실패나 대성공을 보내면 얻어요.",
      full: "아까운 실패나 대성공이 나온 메시지를 보내면 운을 하나 얻어요. 날마다 하나는 채워져요."
    } : { short: "걸면 내 주사위가 하나 더 올라와요.", full: "운을 걸면 내 쪽에 주사위를 하나 더 굴려 높은 눈을 써요." };
  }
  function critOf(summary) {
    const fx = outcomeFx(summary.tier);
    return fx === "crit" ? "high" : fx === "fumble" ? "low" : "";
  }
  function resultMain(pending, luck) {
    const answer2 = answerById(pending.answerId);
    const summary = summarizeRoll(pending);
    const crit = critOf(summary);
    const dice = summary.dice;
    const gain = answer2.curse ? `<p class="gain">이 메시지를 보내면 다음 굴림에 액운이 붙어요. 상대 주사위가 하나 더 올라와요.</p>` : answer2.luck > 0 ? `<p class="gain">${luck < MAX_LUCK ? "이 메시지를 보내면 운을 하나 얻어요." : "운은 이미 가득 찼어요."}</p>` : "";
    const picture = dice.foe.length > 0 ? duelMarkup(dice, crit) : soloMarkup(pending, dice, crit);
    return `<div class="result">${picture}<div class="result-text"><p class="answer">${answer2.name}</p><p class="detail">${rollDetail(pending, summary)}</p><p class="note">${answer2.note}</p>${gain}</div></div>`;
  }
  function rollDetail(pending, summary) {
    if (summary.diff !== null) {
      const line = `${eyesText(summary, "short")} · 차이 ${signedDiff(summary.diff)}`;
      if (summary.extra === "curse") return `${line} · 액운으로 상대 주사위가 둘`;
      if (summary.extra === "bet") return `${line} · 운으로 내 주사위가 둘`;
      if (summary.extra === "washed") return `${line} · 운으로 액운을 씻었어요`;
      return line;
    }
    if (pending.second !== void 0) {
      const which = pending.cursed === true && !pending.luckUsed ? "낮은" : "높은";
      return pending.face === pending.second ? `눈 ${pending.face} · ${pending.second}` : `눈 ${pending.face} · ${pending.second} 가운데 ${which} ${pending.final}`;
    }
    if (pending.cursed && pending.luckUsed) return `눈 ${pending.final} · 운으로 액운을 씻었어요`;
    if (pending.luckUsed) return `눈 ${pending.face} + 운 1 = ${pending.final}`;
    return `눈 ${pending.final}`;
  }
  function dieMarkup(face, attrs) {
    return `<div class="die"${attrs}>${dieFace()}<b>${face}</b></div>`;
  }
  function duelMarkup(dice, crit) {
    const side = (who, faces, chosen, label) => {
      const shown = faces.map((face, i) => dieMarkup(face, i !== chosen ? " data-dropped" : who === "me" && crit ? ` data-crit="${crit}"` : "")).join("");
      return `<div class="side" data-side="${who}"><div class="dice">${shown}</div><span class="who">${label}</span></div>`;
    };
    return `<div class="duel">${side("foe", dice.foe, dice.foeChosen, "상대")}<span class="vs">대</span>${side("me", dice.me, dice.meChosen, "나")}</div>`;
  }
  function soloMarkup(pending, dice, crit) {
    if (dice.me.length === 1) return dieMarkup(pending.final, ` data-crit="${crit}"`);
    const shown = dice.me.map((face, i) => dieMarkup(face, i === dice.meChosen ? ` data-crit="${crit}"` : " data-dropped"));
    return `<div class="dice-pair">${shown.join("")}</div>`;
  }
  var STATUS_TEXT = {
    inserting: "입력창에 지문을 붙이고 있어요.",
    inserted: "입력창 끝에 지문을 붙였어요. 그대로 보내거나 이어 써 주세요.",
    copied: "지문을 붙이지 못해 복사해 뒀어요. 입력창 끝에 붙여넣어 주세요.",
    manual: "지문을 붙이지 못했어요. 아래 문장을 복사해서 입력창 끝에 붙여넣어 주세요.",
    present: "지문이 입력창에 있어요. 메시지를 보내면 다음 판정을 굴릴 수 있어요.",
    missing: "입력창에서 지문이 지워졌어요. 같은 결과를 다시 붙일 수 있어요.",
    blocked: "지금은 입력할 수 없어요. 입력창이 열리면 지문을 다시 붙일 수 있어요."
  };
  function resultFoot(view) {
    const { status, confirmDrop, pending } = view;
    if (status === "inserting") return `<p class="status">${STATUS_TEXT.inserting}</p>`;
    const verdictBox = status === "copied" || status === "manual" ? `<p class="verdict-copy">${answerById(pending.answerId).verdict}</p>` : "";
    const canReinsert = status === "missing" || status === "copied" || status === "manual";
    const actions = confirmDrop ? `<div class="confirm"><p>판정을 내려놓으면 건 운은 돌아오지 않고, 이 결과로 얻을 운도 받지 못해요.${pending.cursed ? " 붙어 있던 액운은 그대로 남아요." : ""}</p><div class="actions"><button type="button" class="secondary" data-action="drop">내려놓기</button><button type="button" class="ghost" data-action="cancel-drop">취소</button></div></div>` : `<div class="actions">` + (canReinsert ? `<button type="button" class="secondary" data-action="reinsert">지문 다시 붙이기</button>` : "") + `<button type="button" class="ghost" data-action="ask-drop">이 판정 내려놓기</button></div>`;
    return `<p class="status">${STATUS_TEXT[status]}</p>${verdictBox}${actions}`;
  }
  function message(title, sub) {
    return `<p class="message">${title}</p><p class="sub">${sub}</p>`;
  }
  function announceText(pending) {
    const answer2 = answerById(pending.answerId);
    const summary = summarizeRoll(pending);
    const { dice } = summary;
    if (summary.diff !== null) {
      const pair2 = dice.foe.length > 1 ? ` (상대 주사위 둘: ${dice.foe.join(", ")})` : dice.me.length > 1 ? ` (내 주사위 둘: ${dice.me.join(", ")})` : "";
      return `주사위 결과 ${eyesText(summary, "spoken")}${pair2}, 차이 ${signedDiff(summary.diff)}, ${answer2.name}. ${answer2.note}`;
    }
    const pair = pending.second === void 0 ? "" : ` (주사위 둘: ${pending.face}, ${pending.second})`;
    return `주사위 결과 ${pending.final}${pair}, ${answer2.name}. ${answer2.note}`;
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

  // src/frame/result-strip.ts
  var TEXT = {
    inserting: "지문을 붙이고 있어요",
    inserted: "지문을 붙였어요",
    present: "지문을 붙였어요",
    missing: "지문이 지워졌어요",
    blocked: "지금은 입력할 수 없어요",
    copied: "지문을 붙이지 못했어요",
    manual: "지문을 붙이지 못했어요"
  };
  function stripParts(pending, status) {
    const answer2 = answerById(pending.answerId);
    const action = status === "inserted" || status === "present" ? { id: "ask-drop", label: "내려놓기" } : status === "missing" || status === "copied" || status === "manual" ? { id: "reinsert", label: "다시 붙이기" } : null;
    const { me, foe } = summarizeRoll(pending);
    return { eyes: String(me), foeEyes: foe === null ? null : String(foe), name: answer2.name, tier: answer2.id, text: TEXT[status], action };
  }
  var STRIP_CSS = `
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
  var ResultStrip = class {
    host;
    strip;
    live;
    last = "";
    constructor(doc, onAction) {
      this.host = createShadowHost(doc, OURS.stripHost, STRIP_CSS);
      const root = this.host.shadowRoot;
      this.strip = doc.createElement("div");
      this.strip.className = "strip";
      this.live = doc.createElement("div");
      this.live.className = "sr";
      this.live.setAttribute("role", "status");
      this.live.setAttribute("aria-live", "polite");
      root.append(this.strip, this.live);
      this.strip.addEventListener("click", (event) => {
        const button = event.target.closest("button[data-action]");
        if (button) onAction(button.dataset.action);
      });
    }
    get isShown() {
      return this.host.isConnected;
    }
    /** 입력 영역이 다시 그려졌으면 새 입력 영역으로 옮겨 붙입니다. */
    mount(dock) {
      if (this.host.parentElement === dock) return;
      dock.append(this.host);
      applyTheme(this.host);
    }
    unmount() {
      if (!this.host.isConnected && this.last === "") return;
      this.host.remove();
      this.strip.innerHTML = "";
      delete this.strip.dataset.flash;
      this.live.textContent = "";
      this.last = "";
    }
    /** 바뀐 것이 있을 때만 다시 그립니다. */
    render(pending, status) {
      const parts = stripParts(pending, status);
      const key = JSON.stringify(parts);
      if (key === this.last) return;
      this.last = key;
      this.strip.dataset.tier = parts.tier;
      const die = (side, eyes) => `<span class="die" data-side="${side}">${dieFace()}<b>${eyes}</b></span>`;
      const dice = parts.foeEyes === null ? die("me", parts.eyes) : `<span class="pair">${die("foe", parts.foeEyes)}<span class="vs">대</span>${die("me", parts.eyes)}</span>`;
      const said = eyesText(summarizeRoll(pending), "spoken");
      this.strip.innerHTML = `<button type="button" class="body" data-action="details" title="판정 자세히 보기" aria-label="${said}, ${parts.name}. ${parts.text}. 눌러서 자세히 보기">` + dice + `<span class="name">${parts.name}</span><span class="text">${parts.text}</span></button>` + (parts.action ? `<button type="button" class="act" data-action="${parts.action.id}">${parts.action.label}</button>` : "");
    }
    /** 한 번 밝아집니다. */
    flash() {
      retrigger(this.strip, "flash", "true");
    }
    announce(text) {
      this.live.textContent = text;
    }
  };

  // src/frame/panel-styles.ts
  var PANEL_CSS = `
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

  // src/frame/roll-panel.ts
  var ROLL_TICKS = [40, 40, 45, 50, 55, 65, 80, 95, 115, 135];
  var PANEL_TITLE = "운명의 주사위";
  var RollPanel = class {
    host;
    title;
    main;
    foot;
    live;
    last = { title: "", main: "", foot: "" };
    constructor(doc, onAction) {
      this.host = createShadowHost(doc, OURS.panelHost, PANEL_CSS);
      const root = this.host.shadowRoot;
      const panel = doc.createElement("section");
      panel.className = "panel";
      panel.setAttribute("role", "dialog");
      panel.setAttribute("aria-label", "운명의 주사위");
      panel.innerHTML = `<header><h2 class="title">${PANEL_TITLE}</h2><button type="button" class="icon-btn" data-action="close" aria-label="닫기">${closeIcon()}</button></header><div class="main"></div><div class="foot"></div><div class="sr" role="status" aria-live="polite"></div>`;
      root.append(panel);
      this.title = panel.querySelector(".title");
      this.main = panel.querySelector(".main");
      this.foot = panel.querySelector(".foot");
      this.live = panel.querySelector(".sr");
      panel.addEventListener("click", (event) => {
        const button = event.target.closest("button[data-action]");
        if (button && !button.disabled) onAction(button.dataset.action);
      });
    }
    get isOpen() {
      return this.host.isConnected;
    }
    /** 입력 영역이 다시 그려졌으면 새 입력 영역으로 옮겨 붙입니다. */
    mount(dock) {
      if (this.host.parentElement === dock) return;
      dock.append(this.host);
      applyTheme(this.host);
    }
    unmount() {
      this.host.remove();
      this.main.innerHTML = "";
      this.foot.innerHTML = "";
      this.title.textContent = PANEL_TITLE;
      this.last = { title: "", main: "", foot: "" };
      this.live.textContent = "";
    }
    /** 바뀐 부분만 다시 그립니다. 결과의 눈이 그대로면 연출도 다시 돌지 않습니다. */
    render(view) {
      const rendered = renderView(view);
      const parts = { title: rendered.title ?? PANEL_TITLE, main: rendered.main, foot: rendered.foot };
      if (parts.title !== this.last.title) this.title.innerHTML = parts.title;
      if (parts.main !== this.last.main) {
        this.main.innerHTML = parts.main;
        this.main.querySelectorAll("[data-width]").forEach((bar) => {
          bar.style.width = `${bar.dataset.width}%`;
        });
      }
      if (parts.foot !== this.last.foot) this.foot.innerHTML = parts.foot;
      this.last = parts;
    }
    focusFirstAction() {
      this.host.shadowRoot?.querySelector('.roll, [data-action="reinsert"], [data-action="ask-drop"], [data-action="close"]')?.focus({ preventScroll: true });
    }
    announce(text) {
      this.live.textContent = text;
    }
    /**
     * 주사위를 굴리는 연출입니다. 숫자가 점점 느리게 바뀌다가 멈춥니다. 연출을 줄이는 설정이면 건너뜁니다.
     * 상대와 내 주사위 하나씩, 숫자 둘이 함께 돕니다. 하나 더 올라간 주사위는 결과 화면에서 보여 줍니다.
     */
    async playRoll(roll, reducedMotion) {
      if (reducedMotion) return;
      this.render({ kind: "rolling" });
      const numbers = [...this.main.querySelectorAll(".die b")];
      let shown = roll.final;
      let due = performance.now();
      for (const delay of ROLL_TICKS) {
        shown = (shown + 4 + Math.floor(Math.random() * 6)) % 12 + 1;
        numbers.forEach((number, i) => {
          number.textContent = String((shown + i * 5 - 1) % 12 + 1);
        });
        due += delay;
        await new Promise((resolve) => setTimeout(resolve, Math.max(0, due - performance.now())));
      }
    }
  };

  // src/core/duel.ts
  function drawDuel(random, options) {
    const count = diceCount(pickFor(options.bet, options.cursed));
    const foe = Array.from({ length: count.foe }, () => rollFace(random));
    const face = rollFace(random);
    const second = count.me === 2 ? rollFace(random) : void 0;
    return second === void 0 ? { foe, face } : { foe, face, second };
  }

  // src/frame/room-session.ts
  var RoomSession = class {
    constructor(store) {
      this.store = store;
    }
    store;
    roomId = null;
    room = emptyRoom();
    /** 내가 저장한 값이 저장소 변경 알림으로 되돌아올 때 무시하려고 기억합니다. */
    ownWrites = /* @__PURE__ */ new Set();
    get id() {
      return this.roomId;
    }
    get state() {
      return this.room;
    }
    /**
     * 방을 바꿉니다. id는 바로 바뀌고, 상태는 저장소에서 읽은 뒤에 바뀝니다.
     * 읽는 사이에도 id는 새 방을 가리키므로, 그동안 저장하면 새 방에 씁니다(예전과 같은 동작).
     */
    enter(roomId) {
      this.roomId = roomId;
    }
    async load(roomId) {
      this.room = roomId ? await this.store.load(roomId) : emptyRoom();
    }
    /** 저장소가 바뀌었다는 알림입니다. 다른 곳(다른 탭, 팝업)이 이 방을 바꿨으면 받아들이고 true를 돌려줍니다. */
    acceptStored(key, value) {
      if (!this.roomId || key !== this.store.key(this.roomId)) return false;
      const json = JSON.stringify(value);
      if (this.ownWrites.delete(json)) return false;
      this.room = normalizeRoom(value);
      return true;
    }
    /** 하루의 첫 굴림 전에 운이 없으면 하나 채웁니다. 채웠으면 true입니다(저장은 부른 쪽이 합니다). */
    refill(now) {
      if (!this.roomId) return false;
      const next = refillDaily(this.room, luckDayOf(now));
      if (next === this.room) return false;
      this.room = next;
      return true;
    }
    /**
     * 눈을 뽑아 판정을 적습니다. 이미 판정이 있어 굴릴 수 없으면 null입니다.
     * 눈은 core/duel.ts의 순서대로 뽑습니다. 굴림 id는 예전처럼 시각과 Math.random으로 만듭니다(눈의 난수를 쓰지 않음).
     */
    roll(random, req) {
      const faces = drawDuel(random, { bet: req.bet, cursed: this.room.curse === true });
      const outcome = startRoll(this.room, {
        id: `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`,
        foe: faces.foe,
        face: faces.face,
        ...faces.second === void 0 ? {} : { second: faces.second },
        luckUsed: req.bet,
        encounter: req.encounterKind !== null,
        ...req.encounterKind ? { encounterKind: req.encounterKind } : {},
        rolledAt: Date.now(),
        afterIndex: req.afterIndex()
      });
      if (!outcome.ok) return null;
      this.room = outcome.state;
      return outcome.pending;
    }
    /** 대기 중인 판정을 내려놓습니다. */
    drop(now) {
      this.room = dropPending(this.room, now);
    }
    /** 판정이 든 메시지가 보내졌습니다. */
    confirmSent(rollId, now) {
      this.room = confirmSent(this.room, rollId, now);
    }
    /** 보낸 굴림을 말풍선(data-key)과 잇습니다. 배지가 그 말풍선에 눈을 보여 줍니다. */
    attachKey(rollId, key) {
      this.room = attachMessageKey(this.room, rollId, key);
    }
    async save() {
      if (!this.roomId) return;
      this.ownWrites.add(JSON.stringify(this.room));
      await this.store.save(this.roomId, this.room);
    }
  };

  // src/core/theme.ts
  var THEME_IDS = ["default", "romance", "academy", "fantasy", "battle", "noir", "east"];

  // src/core/plot-theme.ts
  var PLOT_ID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
  function isPlotId(value) {
    return typeof value === "string" && PLOT_ID.test(value);
  }
  function plotIdOf(url) {
    if (!url) return null;
    let parsed;
    try {
      parsed = new URL(url);
    } catch {
      return null;
    }
    if (parsed.protocol !== "https:" || !(parsed.hostname === "zeta-ai.io" || parsed.hostname.endsWith(".zeta-ai.io"))) return null;
    const match = /^\/profile-image\/([^/]+)\//.exec(parsed.pathname);
    const id = match?.[1]?.toLowerCase() ?? null;
    return isPlotId(id) ? id : null;
  }
  function commonPlotId(urls) {
    const counts = /* @__PURE__ */ new Map();
    let best = null;
    for (const url of urls) {
      const id = plotIdOf(url);
      if (!id) continue;
      const count = (counts.get(id) ?? 0) + 1;
      counts.set(id, count);
      if (best === null || count >= (counts.get(best) ?? 0)) best = id;
    }
    return best;
  }
  function facePath(url) {
    if (!url) return null;
    try {
      const parsed = new URL(url);
      if (parsed.protocol !== "https:" || !(parsed.hostname === "zeta-ai.io" || parsed.hostname.endsWith(".zeta-ai.io"))) return null;
      return parsed.origin + parsed.pathname;
    } catch {
      return null;
    }
  }
  function normalizePicked(value) {
    if (!value || typeof value !== "object") return null;
    const { theme, by, plotId, from } = value;
    if (!THEME_IDS.includes(theme)) return null;
    if (by !== "model" && by !== "local") return null;
    return {
      theme,
      by,
      ...isPlotId(plotId) ? { plotId } : {},
      ...typeof from === "string" && from !== "" && from.length <= 300 ? { from } : {}
    };
  }

  // src/core/scene-prefs.ts
  var AUTO_THEME = "auto";
  var FULL_MODES = ["always", "off"];
  var DEFAULT_FULL = "always";
  var ME_PORTRAITS = ["zeta", "f", "m"];
  function normalizeThemePref(value) {
    return THEME_IDS.includes(value) ? value : AUTO_THEME;
  }
  function normalizeFull(value) {
    return FULL_MODES.includes(value) ? value : DEFAULT_FULL;
  }
  function normalizePortrait(value) {
    return ME_PORTRAITS.includes(value) ? value : "zeta";
  }
  function scenePrefKeys(roomId) {
    return roomId ? [ME_PORTRAIT_KEY, STAGE_FULL_KEY, themeKey(roomId), autoThemeKey(roomId)] : [ME_PORTRAIT_KEY, STAGE_FULL_KEY];
  }
  function readScenePrefs(items, roomId) {
    return {
      theme: roomId ? normalizeThemePref(items[themeKey(roomId)]) : DEFAULT_SCENE.theme,
      full: normalizeFull(items[STAGE_FULL_KEY]),
      portrait: normalizePortrait(items[ME_PORTRAIT_KEY]),
      picked: roomId ? normalizePicked(items[autoThemeKey(roomId)]) : null
    };
  }
  function resolveTheme(prefs) {
    return prefs.theme === AUTO_THEME ? prefs.picked?.theme ?? DEFAULT_SCENE.theme : prefs.theme;
  }
  function isScenePrefKey(key, roomId) {
    return key === ME_PORTRAIT_KEY || key === STAGE_FULL_KEY || roomId !== null && (key === themeKey(roomId) || key === autoThemeKey(roomId));
  }

  // src/core/scene-text.ts
  var FOE_LINE_CHARS = 64;
  var CAST_LINE_CHARS = 36;
  var ATTEMPT_CHARS = 120;
  var ELLIPSIS = "…";
  var SENTENCE_END = /(?<=[.!?…~。]["'”’」』)\]]*)\s+/u;
  var chars = (text) => Array.from(text);
  function splitSentences2(text) {
    return text.split(/\n+/).map((paragraph) => paragraph.replace(/\s+/g, " ").trim()).filter(Boolean).flatMap((paragraph) => paragraph.split(SENTENCE_END)).map((sentence) => sentence.trim()).filter(Boolean);
  }
  function withLeadingEllipsis(text) {
    return /^(…|\.\.)/.test(text) ? text : ELLIPSIS + " " + text;
  }
  function foeLine(text, max = FOE_LINE_CHARS) {
    const sentences = splitSentences2(text);
    if (sentences.length === 0) return null;
    const kept = [];
    let length = 0;
    for (let i = sentences.length - 1; i >= 0; i--) {
      const sentence = sentences[i];
      const add = chars(sentence).length + (kept.length > 0 ? 1 : 0);
      if (length + add > max) break;
      kept.unshift(sentence);
      length += add;
    }
    if (kept.length === sentences.length) return kept.join(" ");
    if (kept.length > 0) return withLeadingEllipsis(kept.join(" "));
    const last = chars(sentences[sentences.length - 1]);
    let tail = last.slice(last.length - max).join("");
    const space = tail.indexOf(" ");
    if (space >= 0 && space < max / 4) tail = tail.slice(space + 1);
    return ELLIPSIS + tail;
  }
  function attemptText(value, max = ATTEMPT_CHARS) {
    const text = stripVerdicts(value).replace(/\s+/g, " ").trim();
    if (text === "") return null;
    const all = chars(text);
    if (all.length <= max) return text;
    let head = all.slice(0, max).join("");
    const space = head.lastIndexOf(" ");
    if (space > max * 0.75) head = head.slice(0, space);
    head = head.trimEnd() + ELLIPSIS;
    const stars = (head.match(/\*/g) ?? []).length;
    return stars % 2 === 1 ? head + "*" : head;
  }

  // src/frame/scene-watch.ts
  var ATTEMPT_DELAY_MS = 300;
  function spokenText(paragraphs) {
    const spoken = paragraphs.filter((paragraph) => !paragraph.narration);
    return (spoken.length > 0 ? spoken : paragraphs).map((paragraph) => paragraph.text).join("\n");
  }
  function readFoe(doc) {
    const turn = readLastCharacterTurn(doc, { skipTrailingUser: true });
    if (turn.kind !== "character") return null;
    const group = turn.items;
    const generating = turn.generating;
    const read = readSpeakers(group);
    if (read) {
      const lead = read.people[read.people.length - 1];
      const line = foeLine(spokenText(lead ? lead.paragraphs : read.narration));
      const cast = read.people.slice(-CAST_MAX).map((person) => ({
        name: person.name,
        portrait: person.portrait,
        line: person === lead ? line : foeLine(spokenText(person.paragraphs), CAST_LINE_CHARS)
      }));
      return { portrait: lead?.portrait ?? null, line, cast, generating };
    }
    let avatar = null;
    for (let i = group.length - 1; i >= 0 && !avatar; i--) avatar = lastAvatar(group[i]);
    return {
      portrait: avatar ? avatarUrl(avatar) : null,
      line: foeLine(spokenText(group.flatMap((item) => messageParagraphs(item)))),
      generating
    };
  }
  function readRoomFaces(doc) {
    const characterFaces = [];
    let mine = null;
    for (const item of sortedMessages(doc)) {
      if (isUserMessage(item)) {
        const avatar = lastAvatar(item);
        mine = (avatar ? avatarUrl(avatar) : null) ?? mine;
        continue;
      }
      for (const img of item.querySelectorAll(ZETA.avatarImage)) characterFaces.push(avatarUrl(img));
    }
    const faces = [...new Set(characterFaces.map(facePath).filter((f) => f !== null).reverse())].slice(0, 12);
    return { plotId: commonPlotId(characterFaces), faces, mine };
  }
  var SceneWatch = class {
    constructor(host) {
      this.host = host;
    }
    host;
    roomId = null;
    /** 저장소에서 읽은 설정 값 그대로. 바뀐 키만 덮어쓰고 설정은 그때마다 다시 셈합니다. */
    stored = {};
    prefs = readScenePrefs({}, null);
    foe = { portrait: null, line: null };
    attempt = null;
    timer;
    /** 화면에서 읽은 이 방의 플롯 id(캐릭터 그림 주소의 id). 모르면 null입니다. */
    plotId = null;
    /** 화면에서 읽은 캐릭터 그림 주소들 */
    faces = [];
    /** 화면에서 읽은 내 프로필 그림. 내 메시지가 화면에서 사라져도 이 방에 있는 동안은 기억합니다. */
    photo = null;
    /** 지금 테마를 묻고 있는 것(from) */
    asking = null;
    /** 고르지 못한 것(from)과 다시 물어도 되는 때. 방 제목을 아직 몰라서 못 고른 것만 잠시 뒤 다시 묻습니다(다섯 번까지). */
    failed = /* @__PURE__ */ new Map();
    /** 판에 넘길 장면 */
    current() {
      const words = this.prefs.full !== "off";
      const { cast } = this.foe;
      const photo = this.prefs.portrait === "zeta" ? this.photo : null;
      return {
        theme: resolveTheme(this.prefs),
        full: this.prefs.full,
        foe: {
          portrait: this.foe.portrait,
          line: words ? this.foe.line : null,
          // 우측(말풍선 없음)이면 인물의 이름과 그림만 넘기고 말은 넘기지 않습니다.
          ...cast ? { cast: cast.map((member) => ({ ...member, line: words ? member.line : null })) } : {}
        },
        // 제타 프로필을 골랐는데 화면에서 찾지 못했으면 기본 여자 그림입니다.
        me: { portrait: this.prefs.portrait === "m" ? "m" : "f", attempt: words ? this.attempt : null, ...photo ? { photo } : {} }
      };
    }
    /** 방이 바뀌었습니다. 이 방의 테마를 읽고, 앞 방의 글은 버립니다. */
    async setRoom(roomId) {
      this.roomId = roomId;
      this.cancelTyping();
      this.foe = { portrait: null, line: null };
      this.plotId = null;
      this.faces = [];
      this.photo = null;
      this.prefs = readScenePrefs(this.stored, roomId);
      let items = {};
      try {
        items = await this.host.load(scenePrefKeys(roomId));
      } catch {
      }
      if (this.roomId !== roomId) return;
      this.stored = { ...this.stored, ...items };
      this.prefs = readScenePrefs(this.stored, roomId);
      this.observe();
    }
    /** 팝업에서 설정을 바꿨습니다. 이 방의 설정이면 판에 다시 보냅니다. */
    onStored(key, value) {
      if (!isScenePrefKey(key, this.roomId)) return;
      this.stored = { ...this.stored, [key]: value };
      this.prefs = readScenePrefs(this.stored, this.roomId);
      this.pickIfNeeded();
      this.host.changed();
    }
    /**
     * 화면이 바뀔 때마다 불립니다. 마지막 답변과 입력창을 읽어 둡니다. 판에 보내는 일은 부른 쪽이 합니다.
     * 답변을 받는 중에는 덜 나온 글이 글자마다 판에 가지 않게 지난 값을 둡니다.
     * 입력창에 쓰는 중(기다리는 중)이면 입력창은 나중에 읽습니다.
     */
    observe() {
      if (!this.roomId) return;
      const foe = readFoe(this.host.doc);
      if (foe === null) this.foe = { portrait: null, line: null };
      else if (!foe.generating) this.foe = { portrait: foe.portrait, line: foe.line, ...foe.cast ? { cast: foe.cast } : {} };
      const faces = readRoomFaces(this.host.doc);
      if (faces.mine) this.photo = faces.mine;
      if (faces.plotId) this.plotId = faces.plotId;
      if (faces.faces.length > 0) this.faces = faces.faces;
      this.pickIfNeeded();
      if (this.timer === void 0) this.attempt = this.readAttempt();
    }
    /**
     * 테마가 자동이고 캐릭터 그림이 보이는데 이 방에서 아직 고르지 않았으면 백그라운드에 고르게 합니다.
     * 무엇을 보고 물었는지(from: 그림 주소의 id, 없으면 첫 캐릭터 그림)를 함께 적어, 같은 것을 다시 묻지 않습니다.
     * 고르면 방마다 적어 두고(theme-auto:<방 id>) 판에 다시 보냅니다. 고르는 동안이나 고르지 못하면 기본 테마로 둡니다.
     */
    pickIfNeeded() {
      const { roomId, plotId, faces } = this;
      const pick = this.host.pickTheme;
      if (!roomId || !pick || this.prefs.theme !== AUTO_THEME) return;
      const from = plotId ?? faces[0];
      if (!from) return;
      const { picked } = this.prefs;
      if (picked && (picked.from === from || plotId !== null && picked.plotId === plotId && picked.from === void 0)) return;
      const failed = this.failed.get(from);
      if (this.asking === from || failed && Date.now() < failed.until) return;
      this.asking = from;
      void pick(plotId, faces).catch(() => null).then((reply) => {
        if (this.asking === from) this.asking = null;
        if (!reply || !reply.ok) {
          const tries = (failed?.tries ?? 0) + 1;
          const retry = reply?.ok === false && reply.reason === "notitle" && tries < 5;
          this.failed.set(from, { until: retry ? Date.now() + 3e3 : Infinity, tries });
          if (retry) setTimeout(() => this.roomId === roomId && this.pickIfNeeded(), 3e3);
          return;
        }
        if (this.roomId !== roomId) return;
        const value = { theme: reply.theme, by: reply.by, plotId: reply.plotId, from };
        this.stored = { ...this.stored, [autoThemeKey(roomId)]: value };
        this.prefs = readScenePrefs(this.stored, roomId);
        this.host.save?.(autoThemeKey(roomId), value);
        this.host.changed();
      });
    }
    /** 입력창에 글을 쓰고 있습니다. 잠시 멈추면 판에 보냅니다. */
    typed() {
      clearTimeout(this.timer);
      this.timer = setTimeout(() => {
        this.timer = void 0;
        this.refreshAttempt();
      }, ATTEMPT_DELAY_MS);
    }
    /** 입력창에서 손을 뗐습니다(판이나 굴리기 버튼을 눌렀습니다). 기다리지 않고 바로 읽습니다. */
    flush() {
      if (this.timer === void 0) return;
      this.cancelTyping();
      this.refreshAttempt();
    }
    refreshAttempt() {
      const next = this.readAttempt();
      if (next === this.attempt) return;
      this.attempt = next;
      this.host.changed();
    }
    readAttempt() {
      return attemptText(findTextarea(this.host.doc)?.value ?? "");
    }
    cancelTyping() {
      clearTimeout(this.timer);
      this.timer = void 0;
    }
  };

  // src/frame/send-tracker.ts
  var SendTracker = class {
    constructor(doc, sends, host) {
      this.doc = doc;
      this.host = host;
      sends.onVerdictSent(
        () => {
          const pending = host.room().pending;
          if (!host.enabled() || !pending) return null;
          return { rollId: pending.id, verdict: answerById(pending.answerId).verdict };
        },
        (rollId) => host.sent(rollId, null)
      );
    }
    doc;
    host;
    maxSeenIndex = -1;
    /** 전송은 확인했지만 아직 말풍선(data-key)과 잇지 못한 굴림 */
    awaiting = null;
    /** 방이 바뀌었습니다. 지난 방의 말풍선 번호와 기다리던 키를 잊습니다. */
    reset() {
      this.maxSeenIndex = -1;
      this.awaiting = null;
    }
    /** 지금까지 본 말풍선 번호 가운데 가장 큰 것. 굴린 시점(afterIndex)으로 적습니다. */
    maxIndex() {
      return listMessageItems(this.doc).reduce((max, item) => Math.max(max, messageIndex(item)), this.maxSeenIndex);
    }
    /** 보냄은 확인했지만 말풍선의 저장된 키를 아직 모릅니다. 나타나면 keyed로 알립니다. */
    awaitKey(rollId, verdict, afterIndex) {
      this.awaiting = { rollId, verdict, afterIndex };
    }
    /**
     * 보조 신호: 굴린 시점보다 큰 data-index를 가진 내 말풍선에 그 지문이 나타났다면 전송된 것으로 봅니다.
     * 이미 다른 굴림과 이어진 말풍선은 지난 판정이므로 셈하지 않습니다.
     * 같은 지문을 여러 답이 함께 쓰므로 답이 아닌 지문 글자를 견줍니다.
     * 전송을 확인한 뒤에는 그 말풍선의 data-key를 굴림 기록에 잇게 알립니다.
     */
    follow(found) {
      this.maxSeenIndex = this.maxIndex();
      const isFresh = (f, verdict, afterIndex) => f.verdict === verdict && f.index > afterIndex && !recordForMessage(this.host.room(), f.key);
      const pending = this.host.room().pending;
      if (pending && !this.host.busy()) {
        const verdict = answerById(pending.answerId).verdict;
        const hit = found.find((f) => isFresh(f, verdict, pending.afterIndex));
        if (hit) this.host.sent(pending.id, hit.key);
      }
      const sent = this.awaiting;
      if (sent) {
        const hit = found.find((f) => isFresh(f, sent.verdict, sent.afterIndex) && isSavedMessageKey(f.key));
        if (hit) {
          this.awaiting = null;
          this.host.keyed(sent.rollId, hit.key);
        }
      }
    }
  };

  // src/frame/stage-link.ts
  var NO_STAGE = {
    isReady: () => false,
    publish() {
    },
    play: () => Promise.resolve(false),
    played: () => Promise.resolve(),
    skipFx() {
    }
  };
  var PLAYED_TIMEOUT_MS = 8e3;
  var PLAYED_GRACE_MS = 3e3;
  var PLAYED_MAX_MS = 6e4;
  function playedWaitMs(holdMs) {
    if (typeof holdMs !== "number" || !Number.isFinite(holdMs) || holdMs <= 0) return PLAYED_TIMEOUT_MS;
    return Math.min(PLAYED_MAX_MS, Math.max(PLAYED_TIMEOUT_MS, holdMs + PLAYED_GRACE_MS));
  }
  function connectStage(requests, republish, readyChanged = () => {
  }) {
    let ready = false;
    let fullOpen = false;
    let lastSent;
    const waiting = /* @__PURE__ */ new Map();
    const setReady = (next) => {
      if (next === ready) return;
      ready = next;
      readyChanged();
    };
    const played = (rollId) => new Promise((resolve) => {
      const startedAt = Date.now();
      let timer;
      const done = () => {
        clearTimeout(timer);
        waiting.delete(rollId);
        resolve();
      };
      timer = setTimeout(done, PLAYED_TIMEOUT_MS);
      waiting.set(rollId, {
        done,
        hold(holdMs) {
          const wait = playedWaitMs(holdMs);
          if (wait <= PLAYED_TIMEOUT_MS) return;
          clearTimeout(timer);
          timer = setTimeout(done, Math.max(0, startedAt + wait - Date.now()));
        }
      });
    });
    const listening = listen({
      "stage-hello"(message2) {
        setReady(message2.ready);
        lastSent = void 0;
        republish();
      },
      // 눈을 뽑아 저장한 뒤에 답합니다. 그사이에 프레임은 이 굴림의 연출이 끝나기를 기다리기 시작하므로(played),
      // 판이 알려 온 연출 길이로 그 기다림을 늘립니다.
      async "stage-roll"(message2) {
        const reply = await requests.roll();
        if (reply.ok) waiting.get(reply.roll.id)?.hold(message2.holdMs);
        return reply;
      },
      "stage-bet"() {
        requests.toggleBet();
      },
      "stage-poke"() {
        requests.poke();
      },
      "stage-dismiss"() {
        requests.dismissEncounter();
      },
      "stage-full"(message2) {
        fullOpen = message2.on;
      },
      "stage-played"(message2) {
        waiting.get(message2.rollId)?.done();
      }
    });
    if (!listening) return NO_STAGE;
    return {
      isReady: () => ready,
      publish(state) {
        const json = JSON.stringify(state);
        if (json === lastSent) return;
        lastSent = json;
        void ask({ type: "dice-state", state }).then((reply) => {
          setReady(reply?.ready === true);
        });
      },
      async play(roll) {
        if (!ready) return false;
        const done = played(roll.id);
        const reply = await ask({ type: "dice-rolled", roll });
        if (!reply?.accepted) {
          waiting.get(roll.id)?.done();
          return false;
        }
        waiting.get(roll.id)?.hold(reply.holdMs);
        await done;
        return true;
      },
      played,
      skipFx() {
        tell({ type: "dice-fx-skip" });
      },
      fullKey(event) {
        if (!fullOpen || event.repeat || ["Shift", "Control", "Alt", "Meta", "CapsLock"].includes(event.key)) return;
        tell({ type: "dice-full-key" });
      }
    };
  }

  // src/frame/dice-app.ts
  var HINT_CLOSE_MS = 2400;
  var FX_WINDOW_MS = ENCOUNTER_FX_SKIP_WINDOW_MS;
  var DiceApp = class {
    constructor(doc, ports) {
      this.doc = doc;
      this.ports = ports;
      this.session = new RoomSession(ports.rooms);
      this.composer = ports.composer;
      this.panel = new RollPanel(doc, (action) => void this.onPanelAction(action));
      this.strip = new ResultStrip(doc, (action) => this.onStripAction(action));
      this.encounter = new EncounterWatch({
        doc,
        judge: ports.judge,
        // 유저가 이미 쓰기 시작했거나 보내지 않은 판정이 있으면 권하지 않습니다.
        quiet: () => !this.busy && !this.room.pending && isBlankAttempt(this.composer.field()?.value ?? ""),
        changed: () => this.onEncounterChanged(),
        load: (roomId) => ports.values.load(encounterKey(roomId)),
        save: (roomId, state) => ports.values.save(encounterKey(roomId), state),
        report: (status) => void ports.values.save(ENCOUNTER_STATUS_KEY, status)
      });
      this.scene = new SceneWatch({
        doc,
        load: async (keys) => {
          const values = await Promise.all(keys.map((key) => ports.values.load(key)));
          return Object.fromEntries(keys.map((key, i) => [key, values[i]]));
        },
        save: (key, value) => void ports.values.save(key, value),
        pickTheme: (plotId, faces) => ports.pickTheme(plotId, faces),
        changed: () => this.publish()
      });
      this.sends = new SendTracker(doc, ports.sends, {
        enabled: () => this.enabled,
        room: () => this.room,
        busy: () => this.busy,
        sent: (rollId, messageKey2) => void this.markSent(rollId, messageKey2),
        keyed: (rollId, messageKey2) => this.onKeyed(rollId, messageKey2)
      });
      ports.sends.onAnySend((text) => this.encounter.userSent(text));
      doc.addEventListener("pointerdown", (event) => {
        this.skipFx();
        this.onPointerDown(event);
      }, true);
      doc.addEventListener("keydown", (event) => {
        this.skipFx();
        this.stage.fullKey?.(event);
        if (event.key === "Escape" && this.mode !== "closed") this.close(true);
      }, true);
      doc.addEventListener("input", () => {
        this.refreshPanel();
        this.syncStrip();
        this.scene.typed();
        this.publish();
      }, true);
      doc.addEventListener("focusout", () => this.scene.flush(), true);
      doc.defaultView?.addEventListener("blur", () => this.scene.flush());
    }
    doc;
    ports;
    session;
    composer;
    sends;
    enabled = false;
    mode = "closed";
    bet = false;
    busy = false;
    /** 굴림의 연출이 아직 끝나지 않았습니다. 그동안에는 띠에 결과를 먼저 보여 주지 않습니다. */
    rolling = false;
    status = "present";
    confirmDrop = false;
    hintTimer;
    panel;
    /** 판이 굴림을 보여 준 뒤 입력창 위에 남는 한 줄 띠 */
    strip;
    /** 바깥 페이지 여백의 주사위 판. 없으면 패널 안에서 굴립니다. */
    stage = NO_STAGE;
    /** 팝업의 인카운터 스위치. 저장소를 읽기 전에는 꺼 두고, 저장된 값이 없으면 켭니다(main.ts). */
    encounterOn = false;
    /** 캐릭터의 답변이 승부처인지 물어보고 인카운터를 띄우는 곳 */
    encounter;
    shownEncounterId = null;
    fxUntil = 0;
    /** 여백의 장면에 넘길 것(상대의 그림과 말, 내 시도, 테마와 설정) */
    scene;
    get roomId() {
      return this.session.id;
    }
    get room() {
      return this.session.state;
    }
    /* ---------- 바깥에서 부르는 것 ---------- */
    useStage(stage) {
      this.stage = stage;
      this.publish();
    }
    setEnabled(on) {
      this.enabled = on;
      this.encounter.setEnabled(on && this.encounterOn);
      this.sync();
    }
    /** 팝업에서 인카운터를 켜거나 껐습니다. */
    setEncounterEnabled(on) {
      this.encounterOn = on;
      this.encounter.setEnabled(this.enabled && on);
    }
    async setRoom(roomId) {
      if (roomId === this.roomId) return;
      this.session.enter(roomId);
      this.close(false);
      this.strip.unmount();
      this.bet = false;
      await this.session.load(roomId);
      this.sends.reset();
      await this.encounter.setRoom(roomId);
      await this.scene.setRoom(roomId);
      this.sync();
    }
    /** 다른 탭이나 팝업에서 저장소가 바뀌었을 때 */
    onStoredRoom(key, value) {
      this.encounter.onStored(key, value);
      this.scene.onStored(key, value);
      if (!this.session.acceptStored(key, value)) return;
      this.refreshPanel();
      this.sync();
    }
    /** 화면이 바뀔 때마다 불립니다. 여러 번 불러도 결과가 같아야 합니다. */
    sync() {
      if (!this.enabled || !this.roomId) {
        this.teardown();
        this.publish();
        return;
      }
      this.syncButton();
      if (this.mode !== "closed") {
        const dock = findBottomDock(this.doc);
        if (dock) this.panel.mount(dock);
        else this.panel.unmount();
      }
      const found = scanBadges(this.doc, (key) => recordForMessage(this.room, key));
      this.sends.follow(found);
      this.encounter.observe();
      this.scene.observe();
      this.syncStrip();
      this.publish();
    }
    /* ---------- 여백의 주사위 판 ---------- */
    /** 판에 지금 상태를 알립니다. 같은 상태면 통로가 걸러 냅니다. */
    publish() {
      const on = this.enabled && this.roomId !== null;
      this.stage.publish(
        on ? toStageState(this.room, {
          bet: this.bet,
          can: this.canRoll(),
          encounter: this.encounter.current(),
          scene: this.scene.current()
        }) : null
      );
    }
    /** 판에서 인카운터의 넘기기를 눌렀습니다(StageRequests). */
    dismissEncounter() {
      this.encounter.dismiss();
    }
    /** 보여 줄 인카운터가 생겼거나 사라졌습니다. 버튼의 점과 판을 맞춥니다. */
    onEncounterChanged() {
      const now = this.encounter.current();
      if (now && now.id !== this.shownEncounterId && now.fx) this.fxUntil = now.raisedAt + FX_WINDOW_MS;
      this.shownEncounterId = now?.id ?? null;
      if (this.enabled && this.roomId) this.syncButton();
      this.publish();
    }
    /** 등장 연출이 지나가는 동안 채팅 칸을 누르거나 키를 누르면 연출을 바로 끝냅니다. */
    skipFx() {
      if (Date.now() >= this.fxUntil) return;
      this.fxUntil = 0;
      this.stage.skipFx();
    }
    syncButton() {
      const encounter = this.encounter.current();
      ensureDiceButton(this.doc, () => this.onPress(), this.mode !== "closed", encounter ? { kind: encounter.kind, level: encounter.level } : null);
    }
    /**
     * 유저가 판을 눌러 굴렸습니다. 눈을 뽑아 돌려주고, 판의 연출이 끝나면 지문을 붙입니다.
     * 굴리지 못한 이유는 판이 누른 자리에서 알려 주므로 여기서는 패널을 열지 않습니다(StageRequests).
     */
    async roll() {
      const pending = this.commitRoll();
      if (typeof pending === "string") return { ok: false, reason: pending };
      clearTimeout(this.hintTimer);
      this.close(false);
      await this.save();
      void this.stage.played(pending.id).then(() => this.finishRoll(pending, true));
      return { ok: true, roll: toStageRoll(pending) };
    }
    /** 판에서 운 걸기를 눌렀습니다(StageRequests). */
    toggleBet() {
      if (this.busy || this.room.pending || this.room.luck < 1) return;
      this.bet = !this.bet;
      this.render();
      this.publish();
    }
    /** 보내지 않은 판정이 있는데 판을 눌렀습니다. 입력창 위의 띠를 한 번 밝혀, 이 메시지를 먼저 보내야 한다고 알려 줍니다(StageRequests). */
    poke() {
      if (!this.enabled || !this.roomId || this.busy || !this.room.pending) return;
      this.syncStrip();
      if (this.strip.isShown) this.strip.flash();
    }
    /**
     * 입력창 위의 띠를 지금 상태에 맞춥니다. 띠는 여백에 판이 있고, 보내지 않은 판정이 있고,
     * 패널이 닫혀 있을 때만 보입니다. 판이 없는 좁은 화면에서는 예전처럼 패널이 결과를 보여 줍니다.
     */
    syncStrip() {
      const pending = this.room.pending;
      const dock = findBottomDock(this.doc);
      const show = this.enabled && this.roomId !== null && pending !== null && !this.rolling && this.mode === "closed" && this.stage.isReady();
      if (!show || !pending || !dock) return this.strip.unmount();
      this.strip.mount(dock);
      this.strip.render(pending, this.stripStatus());
    }
    /* ---------- 버튼과 패널 ---------- */
    onPress() {
      if (this.mode !== "closed") {
        this.close(true);
        return;
      }
      this.refill();
      const textarea = this.composer.field();
      if (this.room.pending) {
        if (!this.busy) this.status = this.pendingStatus();
        this.open("result");
      } else if (!textarea) {
        return;
      } else if (isBlankAttempt(textarea.value) && !textarea.disabled) {
        this.openHint();
      } else {
        this.open("ready");
      }
    }
    openHint() {
      this.open("hint");
      this.hintTimer = setTimeout(() => this.mode === "hint" && this.close(false), HINT_CLOSE_MS);
    }
    /** 띠를 눌렀습니다. 다시 붙이기는 바로 하고, 나머지는 결과 패널을 엽니다(내려놓기는 패널에서 한 번 더 확인합니다). */
    onStripAction(action) {
      if (!this.room.pending) return;
      if (action === "reinsert") return void this.reinsert();
      if (!this.busy) this.status = this.stripStatus();
      this.confirmDrop = action === "ask-drop";
      this.open("result");
    }
    async onPanelAction(action) {
      switch (action) {
        case "close":
          return this.close(true);
        case "toggle-bet":
          this.bet = !this.bet;
          return this.render();
        case "roll":
          return this.rollFromPanel();
        case "reinsert":
          return this.reinsert();
        case "ask-drop":
        case "cancel-drop":
          this.confirmDrop = action === "ask-drop";
          return this.render();
        case "drop":
          this.session.drop(Date.now());
          this.confirmDrop = false;
          this.mode = "ready";
          this.render();
          void this.composer.removeVerdicts().then(() => this.render());
          return this.save();
      }
    }
    open(mode, focus = true) {
      const dock = findBottomDock(this.doc);
      if (!dock) return;
      clearTimeout(this.hintTimer);
      this.mode = mode;
      this.panel.mount(dock);
      this.render();
      this.syncButton();
      if (focus && mode !== "hint") this.panel.focusFirstAction();
    }
    close(returnFocus) {
      clearTimeout(this.hintTimer);
      if (this.mode === "closed") return;
      this.mode = "closed";
      this.confirmDrop = false;
      this.panel.unmount();
      if (this.enabled && this.roomId) this.syncButton();
      if (returnFocus) this.composer.field()?.focus({ preventScroll: true });
      this.syncStrip();
    }
    onPointerDown(event) {
      if (this.mode === "closed") return;
      const path = event.composedPath();
      const inside = path.some(
        (node) => node === this.panel.host || node instanceof Element && node.localName === OURS.buttonHost
      );
      if (!inside) this.close(false);
    }
    view() {
      const pending = this.room.pending;
      if (pending) {
        return { kind: "result", pending, status: this.status, confirmDrop: this.confirmDrop, luck: this.room.luck };
      }
      if (this.mode === "hint") return { kind: "hint" };
      const textarea = this.composer.field();
      if (!textarea || textarea.disabled || textarea.readOnly) return { kind: "blocked" };
      return {
        kind: "ready",
        luck: this.room.luck,
        bet: this.bet && this.room.luck > 0,
        cursed: this.room.curse === true
      };
    }
    render() {
      if (this.mode !== "closed") this.panel.render(this.view());
      this.syncStrip();
      this.publish();
    }
    /** 입력창이 바뀌면(지문을 지웠거나 입력이 막혔으면) 패널 문구를 맞춥니다. */
    refreshPanel() {
      if (this.mode === "closed" || this.busy) return;
      if (this.room.pending) {
        const now = this.pendingStatus();
        const keepCurrent = now === "present" && this.status === "inserted" || (this.status === "copied" || this.status === "manual") && now !== "present";
        if (!keepCurrent) this.status = now;
      }
      this.render();
    }
    pendingStatus() {
      const pending = this.room.pending;
      const textarea = this.composer.field();
      if (!pending) return "present";
      if (!textarea || textarea.disabled || textarea.readOnly) return "blocked";
      return textarea.value.includes(answerById(pending.answerId).verdict) ? "present" : "missing";
    }
    /** 띠에 보일 지문의 상태. 패널이 닫혀 있어도 입력창을 보고 그때그때 정합니다. */
    stripStatus() {
      if (this.busy) return "inserting";
      const now = this.pendingStatus();
      if ((this.status === "copied" || this.status === "manual") && now !== "present") return this.status;
      return now;
    }
    /* ---------- 굴림 ---------- */
    canRoll() {
      const textarea = this.composer.field();
      if (!textarea || textarea.disabled || textarea.readOnly) return "blocked";
      return isBlankAttempt(textarea.value) ? "blank" : "ok";
    }
    /**
     * 굴릴 수 있으면 눈을 뽑아 방 상태에 적고 그 판정을 돌려줍니다. 굴릴 수 없으면 이유를 돌려줍니다.
     * 눈은 여기 한 곳에서만 뽑습니다. 패널의 굴리기 버튼도, 여백의 주사위 판도 이 함수를 거칩니다.
     */
    commitRoll() {
      if (!this.enabled || !this.roomId) return "off";
      if (this.busy || this.room.pending) return "pending";
      const can = this.canRoll();
      if (can !== "ok") return can;
      this.refill();
      const bet = this.bet && this.room.luck > 0;
      const active = this.encounter.current();
      const pending = this.session.roll(this.ports.random, {
        bet,
        encounterKind: active ? active.kind : null,
        afterIndex: () => this.sends.maxIndex()
      });
      if (!pending) return "pending";
      this.bet = false;
      this.busy = true;
      this.rolling = true;
      this.status = "inserting";
      this.confirmDrop = false;
      this.encounter.rolled();
      return pending;
    }
    /** 패널의 굴리기 버튼 */
    async rollFromPanel() {
      const pending = this.commitRoll();
      if (pending === "blank") this.mode = "hint";
      if (typeof pending === "string") return pending === "pending" || pending === "off" ? void 0 : this.render();
      this.mode = "result";
      await this.save();
      let onStage = false;
      if (this.stage.isReady()) {
        this.close(true);
        onStage = await this.stage.play(toStageRoll(pending));
      }
      if (!onStage) {
        this.showRolling(pending);
        await this.panel.playRoll(pending, prefersReducedMotion(this.doc.defaultView));
      }
      await this.finishRoll(pending, onStage);
    }
    /** 패널에 굴리는 중인 화면을 띄웁니다. 닫혀 있었으면 결과를 먼저 보이지 않게 이 화면으로 엽니다. */
    showRolling(pending) {
      const dock = findBottomDock(this.doc);
      if (this.mode === "closed") {
        if (!dock) return;
        this.mode = "result";
        this.panel.mount(dock);
        this.syncButton();
      }
      this.panel.render({ kind: "rolling" });
    }
    /**
     * 연출이 끝났습니다. 결과를 보여 주고 지문을 입력창에 붙입니다.
     * 여백의 판이 굴림을 보여 줬으면(onStage) 결과는 판과 입력창 위의 띠에만 둡니다. 패널은 유저가 열 때만 엽니다.
     */
    async finishRoll(pending, onStage) {
      this.rolling = false;
      if (this.room.pending?.id !== pending.id) {
        this.busy = false;
        this.syncStrip();
        return;
      }
      const quiet = onStage && this.stage.isReady();
      if (quiet) this.close(false);
      else if (this.mode === "closed") this.open("result", false);
      this.render();
      if (quiet) this.strip.announce(announceText(pending));
      else this.panel.announce(announceText(pending));
      this.status = await this.composer.insert(answerById(pending.answerId).verdict);
      this.busy = false;
      const failed = this.status === "copied" || this.status === "manual";
      if (quiet && failed && this.mode === "closed" && this.room.pending?.id === pending.id) this.open("result", false);
      this.render();
    }
    async reinsert() {
      const pending = this.room.pending;
      if (!pending || this.busy) return;
      this.busy = true;
      this.status = "inserting";
      this.render();
      this.status = await this.composer.insert(answerById(pending.answerId).verdict);
      this.busy = false;
      this.render();
    }
    /* ---------- 전송 확인(SendTracker가 알려 줌) ---------- */
    async markSent(rollId, messageKey2) {
      const pending = this.room.pending;
      if (!pending || pending.id !== rollId) return;
      this.session.confirmSent(rollId, Date.now());
      if (messageKey2 && isSavedMessageKey(messageKey2)) {
        this.session.attachKey(rollId, messageKey2);
      } else {
        this.sends.awaitKey(rollId, answerById(pending.answerId).verdict, pending.afterIndex);
      }
      if (this.mode === "result") this.close(false);
      this.syncStrip();
      await this.save();
      this.sync();
    }
    /** 보낸 굴림의 말풍선이 저장된 키로 나타났습니다. 기록에 잇고 배지에 눈을 보여 줍니다. */
    onKeyed(rollId, messageKey2) {
      this.session.attachKey(rollId, messageKey2);
      void this.save();
      scanBadges(this.doc, (key) => recordForMessage(this.room, key));
    }
    /* ---------- 그 밖 ---------- */
    /** 하루의 첫 굴림 전에 운이 없으면 하나 채웁니다. 날짜가 그대로면 아무 일도 하지 않습니다. */
    refill() {
      if (this.session.refill(Date.now())) void this.save();
    }
    /** 판에 지금 상태를 알린 뒤 방 상태를 저장합니다. */
    async save() {
      if (!this.roomId) return;
      this.publish();
      await this.session.save();
    }
    /** 끄면 버튼, 패널, 배지를 모두 걷어 제타 화면을 원래대로 돌려놓습니다. */
    teardown() {
      this.close(false);
      this.strip.unmount();
      removeDiceButtons(this.doc);
      removeBadges(this.doc);
    }
  };

  // src/frame/insert-verdict.ts
  var HOLD_CHECK_MS = 150;
  var setWithNativeSetter = (textarea, value) => {
    const setter = Object.getOwnPropertyDescriptor(HTMLTextAreaElement.prototype, "value")?.set;
    if (!setter) throw new Error("value setter를 찾지 못했어요");
    setter.call(textarea, value);
    textarea.dispatchEvent(new Event("input", { bubbles: true }));
  };
  var insertWithExecCommand = (textarea, value) => {
    textarea.focus();
    textarea.select();
    const done = value === "" ? textarea.ownerDocument.execCommand("delete") : textarea.ownerDocument.execCommand("insertText", false, value);
    if (!done) {
      throw new Error("insertText를 쓸 수 없어요");
    }
  };
  var STRATEGIES = [setWithNativeSetter, insertWithExecCommand];
  async function insertVerdict(doc, verdict) {
    await waitForComposition();
    const first = findTextarea(doc);
    if (!first || first.disabled || first.readOnly) return copyToClipboard(doc, verdict);
    const original = first.value;
    const { value, caret } = appendVerdict(stripVerdicts(original), verdict);
    if (original === value) {
      placeCaret(first, caret);
      return "inserted";
    }
    for (const strategy of STRATEGIES) {
      const textarea = findTextarea(doc);
      if (!textarea) break;
      try {
        strategy(textarea, value);
      } catch {
        continue;
      }
      if (await valueHolds(doc, verdict)) {
        const current = findTextarea(doc);
        if (current) placeCaret(current, caret);
        return "inserted";
      }
    }
    return copyToClipboard(doc, verdict);
  }
  async function removeVerdicts(doc) {
    await waitForComposition();
    const first = findTextarea(doc);
    if (!first || first.disabled || first.readOnly) return;
    const value = stripVerdicts(first.value);
    if (value === first.value) return;
    for (const strategy of STRATEGIES) {
      const textarea = findTextarea(doc);
      if (!textarea) return;
      try {
        strategy(textarea, value);
      } catch {
        continue;
      }
      await sleep(HOLD_CHECK_MS);
      if (findTextarea(doc)?.value === value) return;
    }
  }
  async function valueHolds(doc, verdict) {
    await sleep(HOLD_CHECK_MS);
    return findTextarea(doc)?.value.includes(verdict) ?? false;
  }
  function placeCaret(textarea, caret) {
    textarea.focus({ preventScroll: true });
    textarea.setSelectionRange(caret, caret);
  }
  async function copyToClipboard(doc, text) {
    try {
      await doc.defaultView?.navigator.clipboard.writeText(text);
      return "copied";
    } catch {
    }
    try {
      const helper = doc.createElement("textarea");
      helper.value = text;
      helper.setAttribute("readonly", "");
      helper.style.cssText = "position:fixed;top:0;left:0;opacity:0;pointer-events:none;";
      doc.body.appendChild(helper);
      helper.select();
      const ok = doc.execCommand("copy");
      helper.remove();
      if (ok) return "copied";
    } catch {
    }
    return "manual";
  }
  var composing = false;
  var composeEndWaiters = [];
  function trackComposition(doc) {
    doc.addEventListener("compositionstart", () => composing = true, true);
    doc.addEventListener(
      "compositionend",
      () => {
        composing = false;
        composeEndWaiters.forEach((resolve) => resolve());
        composeEndWaiters = [];
      },
      true
    );
  }
  function waitForComposition(timeoutMs = 500) {
    if (!composing) return Promise.resolve();
    return new Promise((resolve) => {
      composeEndWaiters.push(resolve);
      setTimeout(resolve, timeoutMs);
    });
  }
  var sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

  // src/frame/send-watch.ts
  var CLEAR_WAIT_MS = 4e3;
  var POLL_MS = 100;
  function watchSends(doc, currentPending, onSent) {
    let timer;
    const arm = () => {
      const pending = currentPending();
      const textarea = findTextarea(doc);
      if (!pending || !textarea?.value.includes(pending.verdict)) return;
      clearInterval(timer);
      const startedAt = Date.now();
      timer = setInterval(() => {
        const now = findTextarea(doc);
        const stillSame = currentPending()?.rollId === pending.rollId;
        if (stillSame && now && now.value.trim() === "") {
          clearInterval(timer);
          onSent(pending.rollId);
        } else if (!stillSame || Date.now() - startedAt > CLEAR_WAIT_MS) {
          clearInterval(timer);
        }
      }, POLL_MS);
    };
    doc.addEventListener(
      "click",
      (event) => {
        const target = event.target;
        if (target instanceof Element && target.closest(ZETA.sendButton)) arm();
      },
      true
    );
    doc.addEventListener(
      "keydown",
      (event) => {
        const isSendKey = event.key === "Enter" && !event.shiftKey && !event.isComposing;
        if (isSendKey && event.target instanceof HTMLTextAreaElement) arm();
      },
      true
    );
  }
  function watchAnySend(doc, onSent) {
    let timer;
    const arm = () => {
      const text = findTextarea(doc)?.value ?? "";
      if (text.trim() === "") return;
      clearInterval(timer);
      const startedAt = Date.now();
      timer = setInterval(() => {
        const now = findTextarea(doc);
        if (now && now.value.trim() === "") {
          clearInterval(timer);
          onSent(text);
        } else if (Date.now() - startedAt > CLEAR_WAIT_MS) {
          clearInterval(timer);
        }
      }, POLL_MS);
    };
    doc.addEventListener(
      "click",
      (event) => {
        const target = event.target;
        if (target instanceof Element && target.closest(ZETA.sendButton)) arm();
      },
      true
    );
    doc.addEventListener(
      "keydown",
      (event) => {
        const isSendKey = event.key === "Enter" && !event.shiftKey && !event.isComposing;
        if (isSendKey && event.target instanceof HTMLTextAreaElement) arm();
      },
      true
    );
  }

  // src/frame/storage.ts
  async function loadRoom(roomId) {
    try {
      const key = roomKey(roomId);
      const items = await chrome.storage.local.get(key);
      return normalizeRoom(items[key]);
    } catch {
      return normalizeRoom(null);
    }
  }
  async function saveRoom(roomId, state) {
    try {
      await chrome.storage.local.set({ [roomKey(roomId)]: state });
    } catch {
    }
  }
  async function loadEnabled() {
    try {
      const items = await chrome.storage.local.get(ENABLED_KEY);
      return onUnlessFalse(items[ENABLED_KEY]);
    } catch {
      return true;
    }
  }
  async function loadValue(key) {
    try {
      return (await chrome.storage.local.get(key))[key];
    } catch {
      return void 0;
    }
  }
  async function saveValue(key, value) {
    try {
      await chrome.storage.local.set({ [key]: value });
    } catch {
    }
  }
  function watchStorage(listener) {
    try {
      chrome.storage.onChanged.addListener((changes, area) => {
        if (area !== "local") return;
        for (const [key, change] of Object.entries(changes)) listener(key, change.newValue);
      });
    } catch {
    }
  }

  // src/frame/ports.ts
  async function askTheme(plotId, faces) {
    const reply = await ask({ type: "theme-pick", plotId, faces });
    return reply && typeof reply === "object" && "ok" in reply ? reply : null;
  }
  function chromePorts(doc) {
    return {
      random: cryptoRandomUint32,
      rooms: { load: loadRoom, save: saveRoom, key: roomKey },
      values: { load: loadValue, save: saveValue },
      composer: {
        field: () => findTextarea(doc),
        insert: (verdict) => insertVerdict(doc, verdict),
        removeVerdicts: () => removeVerdicts(doc)
      },
      sends: {
        onVerdictSent: (current, sent) => watchSends(doc, current, sent),
        onAnySend: (sent) => watchAnySend(doc, sent)
      },
      judge: askBackground,
      pickTheme: askTheme
    };
  }

  // src/frame/room-link.ts
  function watchRoomId(onRoom) {
    let heardPush = false;
    const listening = listen({
      room(message2) {
        heardPush = true;
        onRoom(message2.roomId);
      }
    });
    if (!listening) return onRoom(null);
    void ask({ type: "get-room" }).then((reply) => {
      if (!heardPush) onRoom(reply?.roomId ?? null);
    });
  }

  // src/frame/main.ts
  function boot() {
    const scope = window;
    if (scope.__zetaDiceLoaded) return;
    scope.__zetaDiceLoaded = true;
    trackComposition(document);
    const app = new DiceApp(document, chromePorts(document));
    app.useStage(
      connectStage(
        app,
        () => app.publish(),
        // 판이 생기거나 사라지면 입력창 위의 띠를 맞춥니다.
        () => app.syncStrip()
      )
    );
    let scheduled = false;
    const schedule = () => {
      if (scheduled) return;
      scheduled = true;
      requestAnimationFrame(() => {
        scheduled = false;
        app.sync();
      });
    };
    new MutationObserver(schedule).observe(document.documentElement, {
      subtree: true,
      childList: true,
      attributes: true,
      attributeFilter: [...OBSERVED_ATTRIBUTES]
    });
    watchStorage((key, value) => {
      if (key === ENABLED_KEY) app.setEnabled(value !== false);
      else if (key === ENCOUNTER_ENABLED_KEY) app.setEncounterEnabled(encounterEnabled(value));
      else app.onStoredRoom(key, value);
    });
    watchRoomId((roomId) => void app.setRoom(roomId));
    void loadEnabled().then((on) => app.setEnabled(on));
    void loadValue(ENCOUNTER_ENABLED_KEY).then((on) => app.setEncounterEnabled(encounterEnabled(on)));
  }
  boot();
})();
