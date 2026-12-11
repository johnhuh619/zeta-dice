"use strict";
(() => {
  // src/core/dice-table.ts
  var DIE_FACES = 12;
  var MAX_DIFF = DIE_FACES - 1;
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
  function diceCount(pick) {
    return { foe: pick === "low" ? 2 : 1, me: pick === "high" ? 2 : 1 };
  }
  function answerForDiff(diff) {
    const answer = ANSWERS.find((a) => diff >= a.diffFrom && diff <= a.diffTo);
    if (!answer || !Number.isInteger(diff)) throw new RangeError(`차이는 -${MAX_DIFF}부터 ${MAX_DIFF} 사이여야 해요: ${diff}`);
    return answer;
  }
  function signedDiff(diff) {
    return diff > 0 ? `+${diff}` : String(diff);
  }
  function diffRange(answer) {
    if (answer.diffTo >= MAX_DIFF) return `${signedDiff(answer.diffFrom)} 이상`;
    if (answer.diffFrom <= -MAX_DIFF) return `${signedDiff(answer.diffTo)} 이하`;
    return answer.diffFrom >= 0 ? `${signedDiff(answer.diffFrom)}~${signedDiff(answer.diffTo)}` : `${signedDiff(answer.diffTo)}~${signedDiff(answer.diffFrom)}`;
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
    return ANSWERS.map((answer) => {
      const chance = chances.get(answer.id) ?? 0;
      return { answer, chance, percent: Math.round(chance * 100) };
    });
  }
  function successChance(pick) {
    return oddsFor(pick).filter(({ answer }) => answer.family === "yes").reduce((sum, { chance }) => sum + chance, 0);
  }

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

  // src/core/encounter.ts
  var MODEL_ERRORS = ["key", "timeout", "error"];
  function normalizeStatus(value) {
    if (!value || typeof value !== "object") return void 0;
    const raw = value;
    if (typeof raw.at !== "number") return void 0;
    const level = isEncounterLevel(raw.level) ? raw.level : void 0;
    const verdict = isEncounterKind(raw.verdict) ? raw.verdict : "none";
    if (raw.by === "model" || raw.by === "local") {
      const status = { at: raw.at, by: raw.by, verdict };
      if (verdict !== "none" && level) status.level = level;
      if (MODEL_ERRORS.includes(raw.modelError)) status.modelError = raw.modelError;
      if (raw.held === true) status.held = true;
      return status;
    }
    if (raw.result === "ok") return { at: raw.at, by: "model", verdict, ...verdict !== "none" && level ? { level } : {} };
    if (MODEL_ERRORS.includes(raw.result)) return { at: raw.at, by: "model", verdict: "none", modelError: raw.result };
    return void 0;
  }

  // src/contract/storage-keys.ts
  var ENABLED_KEY = "enabled";
  var STAGE_ENABLED_KEY = "stage-enabled";
  var STAGE_FULL_KEY = "stage-full";
  var ME_PORTRAIT_KEY = "me-portrait";
  var ENCOUNTER_ENABLED_KEY = "encounter-enabled";
  var ENCOUNTER_KEY_KEY = "encounter-key";
  var ENCOUNTER_DEMO_KEY = "encounter-demo";
  var ENCOUNTER_STATUS_KEY = "encounter-status";
  var THEME_KEY_PREFIX = "theme:";
  var themeKey = (roomId) => THEME_KEY_PREFIX + roomId;
  var AUTO_THEME_KEY_PREFIX = "theme-auto:";
  var autoThemeKey = (roomId) => AUTO_THEME_KEY_PREFIX + roomId;
  var onUnlessFalse = (value) => value !== false;

  // src/contract/stage-dto.ts
  var DEFAULT_SCENE = {
    theme: "default",
    full: "always",
    foe: { portrait: null, line: null },
    me: { portrait: "f", attempt: null }
  };

  // src/core/theme.ts
  var THEME_IDS = ["default", "romance", "academy", "fantasy", "battle", "noir", "east"];
  var THEME_LABELS = {
    default: "기본",
    romance: "로맨스",
    academy: "학원",
    fantasy: "판타지",
    battle: "판타지 전투",
    noir: "느와르",
    east: "동양"
  };

  // src/core/plot-theme.ts
  var PLOT_ID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
  function isPlotId(value) {
    return typeof value === "string" && PLOT_ID.test(value);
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
  var FULL_LABELS = { always: "와이드", off: "우측" };
  var PORTRAIT_LABELS = { zeta: "제타 프로필", f: "기본 여자", m: "기본 남자" };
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

  // src/shared/bridge.ts
  function ask(message) {
    try {
      return chrome.runtime.sendMessage(message).catch(() => void 0);
    } catch {
      return Promise.resolve(void 0);
    }
  }

  // src/shared/demo-key.ts
  var DEMO_JEV_KEY = true ? "apikey_22551c7ee705a9e4171bfb107afc781f39d_0a7e36e8d19edae108cf18a3f3b27cac8f51a42b7b1e116f2a2817b202960302".trim() : "";

  // src/popup/popup.ts
  var STATUS_FRESH_MS = 10 * 60 * 1e3;
  var toggle = document.querySelector("#toggle");
  var state = document.querySelector("#state");
  var stageToggle = document.querySelector("#stage-toggle");
  var stageState = document.querySelector("#stage-state");
  var encounterToggle = document.querySelector("#encounter-toggle");
  var encounterState = document.querySelector("#encounter-state");
  var encounterKeyRow = document.querySelector("#encounter-key-row");
  var encounterLast = document.querySelector("#encounter-last");
  var encounterKey = document.querySelector("#encounter-key");
  var encounterDemoRow = document.querySelector("#encounter-demo-row");
  var encounterDemoToggle = document.querySelector("#encounter-demo-toggle");
  var rules = document.querySelector("#rules");
  var rulesHow = document.querySelector("#rules-how");
  var luck = document.querySelector("#luck");
  var themeSelect = document.querySelector("#theme-select");
  var themeState = document.querySelector("#theme-state");
  var portraitPick = document.querySelector("#portrait-pick");
  var portraitState = document.querySelector("#portrait-state");
  var fullPick = document.querySelector("#full-pick");
  var fullState = document.querySelector("#full-state");
  var percent = (chance) => `${Math.round(chance * 100)}%`;
  function renderRules() {
    if (!rules) return;
    rules.innerHTML = [...ANSWERS].reverse().map((a) => `<li><span class="faces">${diffRange(a)}</span><span class="name">${a.name}</span><span class="note">${a.note}</span></li>`).join("");
    if (rulesHow) {
      rulesHow.textContent = `상대(직전 캐릭터)와 내가 주사위를 하나씩 굴려, 내 눈에서 상대 눈을 뺀 차이로 정해요. 같은 눈이면 겨우 성공이고, 성공할 확률은 ${percent(successChance("one"))}예요.`;
    }
    if (luck) {
      luck.textContent = `운은 날마다 하나 채워지고, 아까운 실패나 대성공이 나온 메시지를 보내면 하나 더 얻어요(최대 ${MAX_LUCK}개). 굴리기 전에 운을 걸면 내 주사위를 하나 더 굴려 높은 눈을 써요(성공 ${percent(successChance("high"))}). 대실패가 나온 메시지를 보내면 다음 굴림에 액운이 붙어, 상대 주사위가 하나 더 올라와요(성공 ${percent(successChance("low"))}). 운을 걸면 액운을 씻을 수 있어요.`;
    }
  }
  function renderToggle(on) {
    toggle?.setAttribute("aria-checked", String(on));
    if (state) state.textContent = on ? "켜져 있어요. 제타 채팅 입력창에 주사위 버튼이 보여요." : "꺼져 있어요. 제타 화면은 원래대로예요.";
  }
  function renderStageToggle(on) {
    stageToggle?.setAttribute("aria-checked", String(on));
    if (stageState) {
      stageState.textContent = on ? "넓은 창에서 채팅 오른쪽 여백에 주사위 판이 보여요." : "판을 접었어요. 입력창 위의 패널 안에서 굴려요.";
    }
  }
  function finalOf(word) {
    const last = word.charCodeAt(word.length - 1) - 44032;
    return last >= 0 && last < 11172 ? last % 28 : 0;
  }
  function withRo(word) {
    const final = finalOf(word);
    return word + (final === 0 || final === 8 ? "로" : "으로");
  }
  function quotedWithEul(word) {
    return '"' + word + '"' + (finalOf(word) === 0 ? "를" : "을");
  }
  var JUDGE_NAMES = { model: "판단 모델", local: "기본 규칙" };
  function keyInUse(ownKey, demoOn) {
    if (ownKey.trim() !== "") return "own";
    return demoOn && DEMO_JEV_KEY !== "" ? "demo" : "none";
  }
  function lastVerdictLine(on, status) {
    if (!on || !status) return "";
    const minutes = Math.floor((Date.now() - status.at) / 6e4);
    const when = minutes < 1 ? "방금" : minutes < 60 ? minutes + "분 전" : Math.floor(minutes / 60) + "시간 전";
    const what = status.verdict === "none" ? "승부처가 아니라고 봤어요" : withRo(ENCOUNTER_COPY[status.verdict].word) + " 봤어요" + (status.held ? "(바로 앞 턴에 알려서 이번에는 띄우지 않음)" : status.level === "weak" ? "(작게 알림)" : "");
    const fallback = status.modelError ? " 판단 모델이 답하지 않아 기본 규칙이 대신했어요." : "";
    return "마지막 판단(" + JUDGE_NAMES[status.by] + "): " + when + " 답변을 " + what + "." + fallback;
  }
  function encounterLine(on, using, status) {
    if (!on) return "꺼져 있어요. 켜면 캐릭터의 답변이 승부처일 때 굴려 보라고 알려 줘요. 굴림은 그대로 돼요.";
    if (using === "none") return "켜져 있어요. 캐릭터의 답변을 이 기기 안의 기본 규칙으로 보고, 승부처면 작게 알려요. 답변은 바깥으로 보내지 않아요.";
    const fresh = status !== void 0 && Date.now() - status.at < STATUS_FRESH_MS;
    if (fresh && status.modelError === "key") {
      return using === "demo" ? "체험용 키가 만료됐거나 거절됐어요. 그동안은 기본 규칙으로 작게만 알려요. 자기 키가 있으면 아래 칸에 넣어 주세요." : "키가 거절됐어요. 키를 다시 확인해 주세요. 그동안은 기본 규칙으로 작게만 알려요.";
    }
    if (fresh && status.modelError) {
      return "방금은 판단 모델이 답하지 않아 기본 규칙으로 판단했어요. 굴림은 그대로 돼요.";
    }
    return "켜져 있어요. " + (using === "demo" ? "체험용 키로 " : "") + "캐릭터의 마지막 답변 하나를 판단 모델(jev)에 보내 승부처인지 묻고, 클 때는 크게 알려요.";
  }
  function renderEncounter(on, ownKey, demoOn, status) {
    const using = keyInUse(ownKey, demoOn);
    encounterToggle?.setAttribute("aria-checked", String(on));
    if (encounterState) encounterState.textContent = encounterLine(on, using, status);
    if (encounterKeyRow) encounterKeyRow.hidden = !on;
    if (encounterDemoRow) encounterDemoRow.hidden = !on || DEMO_JEV_KEY === "";
    encounterDemoToggle?.setAttribute("aria-checked", String(demoOn));
    if (encounterKey) encounterKey.placeholder = demoOn && DEMO_JEV_KEY !== "" ? "체험용 키를 쓰는 중이에요" : "없어도 돼요";
    const last = lastVerdictLine(on, status);
    if (encounterLast) {
      encounterLast.textContent = last;
      encounterLast.hidden = last === "";
    }
  }
  var FULL_LINES = {
    always: "굴릴 때마다 화면 가득 장면을 보여 줘요. 상대의 말과 내 시도가 말풍선으로 붙어요.",
    off: "오른쪽 여백의 판에서만 굴려요. 상대의 말과 내 시도는 판에 넘기지 않아요."
  };
  var PORTRAIT_LINES = {
    zeta: "내 메시지 옆의 제타 프로필 그림을 써요. 찾지 못하면 기본 여자 그림이에요.",
    f: "익스텐션의 기본 여자 그림을 써요.",
    m: "익스텐션의 기본 남자 그림을 써요."
  };
  var THEME_CHOICES = [AUTO_THEME, ...THEME_IDS];
  var themeChoiceLabel = (pref) => pref === AUTO_THEME ? "자동(플롯에 맞춰)" : THEME_LABELS[pref];
  function themeLine(roomId, prefs) {
    if (!roomId) return "제타 대화방에서 고를 수 있어요.";
    if (prefs.theme !== AUTO_THEME) return "이 방에서 굴릴 때 배경과 판이 이 테마로 바뀌어요.";
    const { picked } = prefs;
    if (!picked) return "캐릭터의 그림에서 플롯을 알아내, 플롯의 공개 정보(이름, 해시태그, 소개)를 보고 골라요. 고르기 전에는 기본 테마예요.";
    const who = picked.by === "model" ? "판단 모델(jev)" : "해시태그 낱말 규칙";
    return "이 방의 플롯을 보고 " + who + "이 " + quotedWithEul(THEME_LABELS[picked.theme]) + " 골랐어요. 다른 테마로 바꿀 수 있어요.";
  }
  async function activeRoom() {
    try {
      const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
      if (tab?.id === void 0) return null;
      const reply = await ask({ type: "get-tab-room", tabId: tab.id });
      return reply?.roomId ?? null;
    } catch {
      return null;
    }
  }
  function renderSeg(host, name, values, labels, current, onPick) {
    if (!host) return;
    host.replaceChildren(
      ...values.map((value) => {
        const label = document.createElement("label");
        const input = document.createElement("input");
        input.type = "radio";
        input.name = name;
        input.value = value;
        input.checked = value === current;
        input.addEventListener("change", () => input.checked && onPick(value));
        const text = document.createElement("span");
        text.textContent = labels[value];
        label.append(input, text);
        return label;
      })
    );
  }
  async function setupScene() {
    const roomId = await activeRoom();
    const prefs = readScenePrefs(await chrome.storage.local.get(scenePrefKeys(roomId)), roomId);
    if (themeSelect) {
      themeSelect.replaceChildren(
        ...THEME_CHOICES.map((id) => {
          const option = document.createElement("option");
          option.value = id;
          option.textContent = themeChoiceLabel(id);
          return option;
        })
      );
      themeSelect.value = prefs.theme;
      themeSelect.disabled = roomId === null;
      themeSelect.addEventListener("change", () => {
        if (!roomId) return;
        const theme = themeSelect.value;
        if (themeState) themeState.textContent = themeLine(roomId, { theme, picked: prefs.picked });
        void chrome.storage.local.set({ [themeKey(roomId)]: theme });
      });
    }
    if (themeState) themeState.textContent = themeLine(roomId, prefs);
    const paintPortrait = (portrait) => {
      if (portraitState) portraitState.textContent = PORTRAIT_LINES[portrait];
    };
    paintPortrait(prefs.portrait);
    renderSeg(portraitPick, "me-portrait", ME_PORTRAITS, PORTRAIT_LABELS, prefs.portrait, (value) => {
      paintPortrait(value);
      void chrome.storage.local.set({ [ME_PORTRAIT_KEY]: value });
    });
    const paintFull = (mode) => {
      if (fullState) fullState.textContent = FULL_LINES[mode];
    };
    paintFull(prefs.full);
    renderSeg(fullPick, "stage-full", FULL_MODES, FULL_LABELS, prefs.full, (value) => {
      paintFull(value);
      void chrome.storage.local.set({ [STAGE_FULL_KEY]: value });
    });
  }
  async function main() {
    renderRules();
    void setupScene();
    const items = await chrome.storage.local.get([
      ENABLED_KEY,
      STAGE_ENABLED_KEY,
      ENCOUNTER_ENABLED_KEY,
      ENCOUNTER_KEY_KEY,
      ENCOUNTER_DEMO_KEY,
      ENCOUNTER_STATUS_KEY
    ]);
    let on = onUnlessFalse(items[ENABLED_KEY]);
    renderToggle(on);
    toggle?.addEventListener("click", async () => {
      on = !on;
      renderToggle(on);
      await chrome.storage.local.set({ [ENABLED_KEY]: on });
    });
    let stageOn = onUnlessFalse(items[STAGE_ENABLED_KEY]);
    renderStageToggle(stageOn);
    stageToggle?.addEventListener("click", async () => {
      stageOn = !stageOn;
      renderStageToggle(stageOn);
      await chrome.storage.local.set({ [STAGE_ENABLED_KEY]: stageOn });
    });
    let encounterOn = onUnlessFalse(items[ENCOUNTER_ENABLED_KEY]);
    let key = typeof items[ENCOUNTER_KEY_KEY] === "string" ? items[ENCOUNTER_KEY_KEY] : "";
    let demoOn = items[ENCOUNTER_DEMO_KEY] === true;
    let status = normalizeStatus(items[ENCOUNTER_STATUS_KEY]);
    const paint = () => renderEncounter(encounterOn, key, demoOn, status);
    if (encounterKey) encounterKey.value = key;
    paint();
    encounterToggle?.addEventListener("click", async () => {
      encounterOn = !encounterOn;
      paint();
      await chrome.storage.local.set({ [ENCOUNTER_ENABLED_KEY]: encounterOn });
    });
    encounterDemoToggle?.addEventListener("click", async () => {
      demoOn = !demoOn;
      status = void 0;
      paint();
      await chrome.storage.local.set({ [ENCOUNTER_DEMO_KEY]: demoOn });
      await chrome.storage.local.remove(ENCOUNTER_STATUS_KEY);
    });
    encounterKey?.addEventListener("input", async () => {
      key = encounterKey.value.trim();
      status = void 0;
      paint();
      await chrome.storage.local.set({ [ENCOUNTER_KEY_KEY]: key });
      await chrome.storage.local.remove(ENCOUNTER_STATUS_KEY);
    });
    chrome.storage.onChanged.addListener((changes, area) => {
      if (area !== "local" || !(ENCOUNTER_STATUS_KEY in changes)) return;
      status = normalizeStatus(changes[ENCOUNTER_STATUS_KEY]?.newValue);
      paint();
    });
  }
  void main();
})();
