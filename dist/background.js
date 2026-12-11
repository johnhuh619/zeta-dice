"use strict";
(() => {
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

  // src/contract/storage-keys.ts
  var ENCOUNTER_ENABLED_KEY = "encounter-enabled";
  var ENCOUNTER_KEY_KEY = "encounter-key";
  var ENCOUNTER_DEMO_KEY = "encounter-demo";
  var PLOT_THEME_KEY_PREFIX = "plot-theme:";
  var plotThemeKey = (plotId) => PLOT_THEME_KEY_PREFIX + plotId;
  var tabKey = (tabId) => `tab:${tabId}`;
  var tabTitleKey = (tabId) => `tab-title:${tabId}`;
  var onUnlessFalse = (value) => value !== false;

  // src/shared/bridge.ts
  function answer(result, sendResponse) {
    if (result instanceof Promise) {
      result.then(sendResponse, () => sendResponse(void 0));
      return true;
    }
    if (result !== void 0) sendResponse(result);
    return void 0;
  }

  // src/shared/demo-key.ts
  var DEMO_JEV_KEY = true ? "apikey_22551c7ee705a9e4171bfb107afc781f39d_0a7e36e8d19edae108cf18a3f3b27cac8f51a42b7b1e116f2a2817b202960302".trim() : "";

  // src/background/judges/jev-questions.json
  var jev_questions_default = {
    closed: {
      type: "noul",
      instructions: "이 글 안에서 앞서 있던 긴장이나 물음이 풀렸거나 일이 매듭지어졌나요? (답을 받아들였다, 화해했다, 위험에서 벗어났다, 화제가 가벼운 쪽으로 넘어갔다)",
      criteria: {
        true: "긴장이나 물음이 풀리고 매듭지어진 채로 끝난다.",
        false: "풀리지 않은 채로 끝난다."
      }
    },
    demand: {
      type: "noul",
      instructions: "이 글의 마지막 대사나 행동이 상대방(유저)에게 대답이나 행동을 직접 요구하며 끝나나요?",
      criteria: {
        true: "마지막이 상대방의 대답이나 행동을 직접 요구한다(따져 묻기, 명령, 재촉).",
        false: "요구 없이 서술, 혼잣말, 감탄, 화제 전환, 가벼운 잡담으로 끝난다."
      }
    },
    force: {
      type: "noul",
      instructions: '마지막 요구가 상대방(유저)이 거절하거나 흘려들을 수 없게 몰아붙이나요? (명령이나 다그침, "둘 중 하나만 말해" 같은 양자택일, "-든가"로 끝나는 말, "지금", "당장" 같은 시한)',
      criteria: {
        true: "거절하거나 흘려들을 여지를 주지 않고 몰아붙인다.",
        false: "요구가 없거나, 권하거나 부탁하거나 가볍게 묻는 정도라 흘려들어도 된다."
      }
    },
    account: {
      type: "noul",
      instructions: "말하는 이가 상대방(유저)의 말이나 행동이 잘못됐다고 전제하고, 받아들일 만한 해명이 없다는 투로 따지나요? (예: 어떻게 그럴 수 있어, 너 나한테 왜 이래, 그게 말이 돼, ~한 거 아니야?)",
      criteria: {
        true: "잘못을 전제하고 해명할 길이 없다는 투로 따진다.",
        false: "따지지 않거나, 정말 이유가 궁금해서 묻는다."
      }
    },
    sanction: {
      type: "noul",
      instructions: "상대방(유저)이 응하지 않으면 생길 불이익이나 자신이 할 행동을 말로 밝혔나요? (예: 안 그러면 내린다, 장난이면 그만둬, 그러면 가만 안 둔다)",
      criteria: {
        true: "응하지 않을 때의 불이익이나 자신의 다음 행동을 조건으로 내걸었다.",
        false: "그런 조건이나 경고는 없다."
      }
    },
    stakes: {
      type: "noul",
      instructions: "상대방(유저)이 여기서 잘못 대응하면 쉽게 되돌리기 어려운 결과가 생기나요? (관계가 끊어짐, 크게 다침, 붙잡힘, 중요한 것을 잃음)",
      criteria: {
        true: "잘못 대응하면 되돌리기 어려운 결과가 생긴다.",
        false: "어떻게 대응해도 쉽게 되돌릴 수 있거나 별일 없다."
      }
    },
    inner: {
      type: "noul",
      instructions: "이 글의 마지막에서 묻거나 요구하는 내용이 상대방(유저)만 답할 수 있는 것, 곧 상대방의 속마음이나 의도, 결정, 지난 행동의 이유에 관한 것인가요?",
      criteria: {
        true: "상대방만 답할 수 있는 속마음, 의도, 결정, 행동의 이유를 묻거나 요구한다.",
        false: "그런 것을 묻지 않는다. 묻는 것이 없거나, 누구나 답할 수 있는 가벼운 것을 묻는다."
      }
    },
    threat: {
      type: "noul",
      instructions: "이 글에서 상대방(유저) 쪽 인물에게 불리한 일이 실제로 새로 벌어졌거나 위협이 한층 가까워졌나요? (새 적이 나타남, 붙잡힘, 길이 막힘, 들킴)",
      criteria: {
        true: "불리한 일이 새로 벌어졌거나 위협이 가까워졌다.",
        false: "그런 일은 벌어지지 않았다."
      }
    },
    danger: {
      type: "noul",
      instructions: "상대방(유저)이 지금 다치거나 붙잡히거나 공격받을 위험에 놓여 있나요?",
      criteria: {
        true: "지금 벗어나거나 막아야 할 신체적 위험이 있다.",
        false: "그런 위험은 없다."
      }
    }
  };

  // src/background/judges/jev.ts
  var JEV_ENDPOINT = "https://api.typesafe.ai/v1/systemone";
  var JEV_MODEL = "jev-1.14.0";
  var JEV_TIMEOUT_MS = 3e3;
  var JEV_MAX_CHARS = 1200;
  var JUDGE_IDS = ["closed", "demand", "force", "account", "sanction", "stakes", "inner", "threat", "danger"];
  var YES_AT = 0.5;
  function clipReply(text2, max = JEV_MAX_CHARS) {
    const trimmed = text2.trim();
    return trimmed.length <= max ? trimmed : trimmed.slice(trimmed.length - max);
  }
  function buildJudgeBody(reply) {
    return JSON.stringify({ model: JEV_MODEL, state: { character_reply: clipReply(reply) }, questions: jev_questions_default });
  }
  function parseJudgeReply(data) {
    const answers = data?.answers;
    if (!answers || typeof answers !== "object") return null;
    const scores = {};
    for (const id of JUDGE_IDS) {
      const value = answers[id]?.noul;
      if (typeof value !== "number" || !(value >= 0 && value <= 1)) return null;
      scores[id] = value;
    }
    return scores;
  }
  function judgeReply(s, yes = YES_AT) {
    const on = (id) => s[id] >= yes;
    if (on("closed")) return null;
    if (on("threat") && on("danger")) return { kind: "crisis", level: "strong" };
    if (!on("demand") || !on("stakes")) return null;
    const kind = on("account") || on("sanction") ? "clash" : "chance";
    if (on("force") || on("account") || on("sanction")) return { kind, level: "strong" };
    if (on("inner")) return { kind, level: "weak" };
    return null;
  }
  async function askJev(key, body) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), JEV_TIMEOUT_MS);
    try {
      const response = await fetch(JEV_ENDPOINT, {
        method: "POST",
        headers: { Authorization: "Bearer " + key, "Content-Type": "application/json" },
        body,
        signal: controller.signal
      });
      if (response.status === 401 || response.status === 403) return { ok: false, reason: "key" };
      if (!response.ok) return { ok: false, reason: "error" };
      return { ok: true, data: await response.json() };
    } catch {
      return { ok: false, reason: controller.signal.aborted ? "timeout" : "error" };
    } finally {
      clearTimeout(timer);
    }
  }
  function jevJudge(key) {
    return {
      async judge(text2) {
        const asked = await askJev(key, buildJudgeBody(text2));
        if (!asked.ok) return asked;
        const scores = parseJudgeReply(asked.data);
        return scores ? { ok: true, judged: judgeReply(scores) } : { ok: false, reason: "error" };
      }
    };
  }

  // src/background/judges/index.ts
  function pickKey(own, demoOn, demoKey = DEMO_JEV_KEY) {
    const mine = typeof own === "string" ? own.trim() : "";
    if (mine !== "") return mine;
    return demoOn === true ? demoKey : "";
  }
  async function judge(text2) {
    const items = await chrome.storage.local.get([ENCOUNTER_ENABLED_KEY, ENCOUNTER_KEY_KEY, ENCOUNTER_DEMO_KEY]);
    if (!onUnlessFalse(items[ENCOUNTER_ENABLED_KEY])) return { ok: false, reason: "off" };
    const key = pickKey(items[ENCOUNTER_KEY_KEY], items[ENCOUNTER_DEMO_KEY]);
    if (key === "") return { ok: false, reason: "nokey" };
    return jevJudge(key).judge(text2);
  }

  // src/core/theme.ts
  var THEME_IDS = ["default", "romance", "academy", "fantasy", "battle", "noir", "east"];

  // src/core/plot-theme.ts
  var PLOT_ID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
  function isPlotId(value) {
    return typeof value === "string" && PLOT_ID.test(value);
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
  function facesMatch(plotFaces, seen) {
    return seen.some((face) => plotFaces.includes(face));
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
  function tagWord(tag) {
    return tag.normalize("NFC").toLowerCase().replace(/[\s#_\-·.,/()[\]]/g, "");
  }
  var SETTING_WORDS = [
    ["east", ["무협", "무림", "사극", "동양풍", "동양", "궁중", "궁중물", "선협", "조선", "조선시대", "중원", "강호", "정파", "사파", "마교", "대한제국", "세자", "왕세자", "사무라이", "도사", "요괴"]],
    ["noir", ["느와르", "누아르", "스릴러", "추리", "미스터리", "미스테리", "범죄", "탐정", "수사", "형사", "경찰", "공포", "호러", "서스펜스", "조폭", "마피아", "조직", "조직물", "조직보스", "뒷세계", "사채업자", "괴담", "살인마", "연쇄살인마", "사이코패스", "감금", "디스토피아"]],
    ["academy", ["학원", "학원물", "학교", "학교물", "아카데미", "마법학교", "마법학원", "고등학교", "고등학생", "고딩", "학생", "대학생", "대학교", "캠퍼스", "교실", "기숙사", "전학", "전학생", "일진", "선생님", "교사", "동아리", "학생회"]],
    ["battle", ["던전", "레이드", "헌터", "용사", "용사파티", "마왕", "전쟁", "전투", "몬스터", "게이트", "탑등반", "히어로", "빌런", "히빌물", "초능력", "초능력자", "이능력", "각성자", "괴수", "아포칼립스", "좀비", "용병", "현대판타지"]],
    ["fantasy", ["판타지", "이세계", "마법", "마법사", "rpg", "trpg", "엘프", "길드", "모험", "드래곤", "용족", "중세", "중세판타지", "다크판타지", "서양풍", "왕국", "제국", "황제", "황태자", "황녀", "성녀", "로판", "로맨스판타지", "사역마"]]
  ];
  var ROMANCE_WORDS = [
    "로맨스",
    "순애",
    "연애",
    "썸",
    "짝사랑",
    "첫사랑",
    "집착",
    "소유욕",
    "혐관",
    "혐관로맨스",
    "연인",
    "결혼",
    "정략결혼",
    "계약결혼",
    "남편",
    "아내",
    "남친",
    "여친",
    "남자친구",
    "여자친구",
    "연하",
    "연상",
    "연하남",
    "연상남",
    "유저바라기",
    "후회",
    "후회남",
    "후회공",
    "오메가버스",
    "비밀연애",
    "장기연애",
    "다공일수",
    "다각관계",
    "삼각관계",
    "하렘",
    "빼앗기",
    "남사친",
    "여사친",
    "소꿉친구",
    "hl",
    "bl",
    "gl",
    "nl",
    "bl가능",
    "hl권장"
  ];
  var SETTING_WEIGHT = 3;
  function localTheme(info) {
    const tags = new Set(info.hashtags.map(tagWord).filter(Boolean));
    let best = null;
    let bestVotes = 0;
    for (const [theme, words] of SETTING_WORDS) {
      const votes = words.filter((word) => tags.has(word)).length;
      if (votes > bestVotes) {
        best = theme;
        bestVotes = votes;
      }
    }
    const romanceVotes = ROMANCE_WORDS.filter((word) => tags.has(word)).length;
    if (best && bestVotes * SETTING_WEIGHT >= romanceVotes) return best;
    return romanceVotes > 0 ? "romance" : "default";
  }

  // src/background/judges/jev-theme-question.json
  var jev_theme_question_default = {
    theme: {
      type: "choice",
      instructions: "이 플롯(캐릭터 채팅의 이야기 설정)에 가장 어울리는 배경 테마는 무엇인가요? 플롯 이름, 해시태그, 소개를 보고 이야기의 무대와 중심 갈등으로 고르세요.",
      criteria: {
        default: "특정 장르의 색이 약하거나 여러 장르가 섞여 하나로 고르기 어렵다. 가벼운 일상, 잡담, 시뮬레이션.",
        romance: "연애와 관계가 중심이다. 로맨스, 순애, 썸, 연인, 짝사랑, 결혼, 집착이나 혐관 같은 감정선.",
        academy: "학교가 무대다. 학원물, 학생, 교실, 동아리, 선후배, 기숙사 학교.",
        fantasy: "판타지 세계의 생활과 모험이 중심이다. 마법, 이세계, 길드, 주점, 왕국, 엘프와 드워프. 싸움이 중심은 아니다.",
        battle: "판타지 세계의 싸움이 중심이다. 던전 공략, 몬스터 사냥, 마왕과 용사, 전쟁, 레이드, 헌터.",
        noir: "현대나 근대의 어두운 도시 이야기다. 범죄, 조직, 스릴러, 추리, 미스터리, 탐정, 공포.",
        east: "동양풍 무대다. 무협, 무림, 사극, 궁중, 조선이나 중원, 도사와 요괴."
      }
    }
  };

  // src/background/judges/jev-theme.ts
  var THEME_DESC_CHARS = 600;
  var THEME_TAGS_MAX = 20;
  function buildThemeBody(info) {
    return JSON.stringify({
      model: JEV_MODEL,
      state: {
        plot_name: info.name.slice(0, 80),
        hashtags: info.hashtags.slice(0, THEME_TAGS_MAX).join(", "),
        description: info.description.slice(0, THEME_DESC_CHARS)
      },
      questions: jev_theme_question_default
    });
  }
  function parseThemeReply(data) {
    const probabilities = data?.answers?.theme?.probabilities;
    if (!probabilities || typeof probabilities !== "object") return null;
    let best = null;
    for (const theme of THEME_IDS) {
      const p = probabilities[theme];
      if (typeof p !== "number" || !(p >= 0 && p <= 1)) continue;
      if (!best || p > best.p) best = { theme, p };
    }
    return best;
  }
  async function jevTheme(key, info) {
    const asked = await askJev(key, buildThemeBody(info));
    if (!asked.ok) return asked;
    const picked = parseThemeReply(asked.data);
    return picked ? { ok: true, ...picked } : { ok: false, reason: "error" };
  }

  // src/background/plot-info.ts
  var PLOT_API = "https://api.zeta-ai.io/v1/plots/";
  var PLOT_TIMEOUT_MS = 4e3;
  var LONG_DESC_CHARS = 400;
  var SEARCH_CHECK_MAX = 5;
  var text = (value) => typeof value === "string" ? value.trim() : "";
  function readPlotInfo(id, data) {
    if (!data || typeof data !== "object") return null;
    const plot = data;
    const name = text(plot.name);
    const hashtags = Array.isArray(plot.hashtags) ? plot.hashtags.map(text).filter(Boolean) : [];
    const short = text(plot.shortDescription);
    const long = text(plot.longDescription).slice(0, LONG_DESC_CHARS);
    const characters = Array.isArray(plot.characters) ? plot.characters : [];
    const faces = [...new Set(characters.map((c) => facePath(c?.imageUrl)).filter((f) => f !== null))];
    if (!name && hashtags.length === 0 && !short && !long && faces.length === 0) return null;
    return { id, name, hashtags, description: [short, long].filter(Boolean).join("\n"), faces };
  }
  async function getPlotApi(path) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), PLOT_TIMEOUT_MS);
    try {
      const response = await fetch(PLOT_API + path, { credentials: "omit", signal: controller.signal });
      if (!response.ok) return null;
      return await response.json();
    } catch {
      return null;
    } finally {
      clearTimeout(timer);
    }
  }
  async function fetchPlotInfo(plotId) {
    if (!isPlotId(plotId)) return null;
    const id = plotId.toLowerCase();
    const data = await getPlotApi(id);
    return data ? readPlotInfo(id, data) : null;
  }
  function readSearchIds(title, data) {
    const plots = data?.plots;
    if (!Array.isArray(plots)) return [];
    const want = title.replace(/\s+/g, " ").trim();
    const rows = plots.map((p) => p).filter((p) => isPlotId(p.id)).map((p) => ({ id: p.id.toLowerCase(), same: text(p.name).replace(/\s+/g, " ") === want }));
    return [...rows.filter((r) => r.same), ...rows.filter((r) => !r.same)].map((r) => r.id).slice(0, SEARCH_CHECK_MAX);
  }
  async function searchPlotIds(title) {
    const keyword = title.replace(/\s+/g, " ").trim().slice(0, 100);
    if (!keyword) return [];
    const data = await getPlotApi("search?" + new URLSearchParams({ keyword, limit: "10" }).toString());
    return readSearchIds(keyword, data);
  }

  // src/background/theme-pick.ts
  var FACES_MAX = 12;
  async function pickTheme(req, tabId) {
    const seen = (Array.isArray(req.faces) ? [...new Set(req.faces.map((f) => facePath(typeof f === "string" ? f : null)))] : []).filter((f) => f !== null).slice(0, FACES_MAX);
    const candidate = isPlotId(req.plotId) ? req.plotId.toLowerCase() : null;
    if (!candidate && seen.length === 0) return { ok: false, reason: "error" };
    const items = await chrome.storage.local.get([ENCOUNTER_KEY_KEY, ENCOUNTER_DEMO_KEY, ...candidate ? [plotThemeKey(candidate)] : []]);
    const key = pickKey(items[ENCOUNTER_KEY_KEY], items[ENCOUNTER_DEMO_KEY]);
    const savedCandidate = candidate ? normalizePicked(items[plotThemeKey(candidate)]) : null;
    if (candidate && savedCandidate && (savedCandidate.by === "model" || key === "")) {
      return { ok: true, theme: savedCandidate.theme, by: savedCandidate.by, plotId: candidate };
    }
    const found = await findPlot(candidate, seen, tabId);
    if (!found.info) {
      return candidate && savedCandidate ? { ok: true, theme: savedCandidate.theme, by: savedCandidate.by, plotId: candidate } : { ok: false, reason: found.reason };
    }
    const { info } = found;
    const saved = info.id === candidate ? savedCandidate : normalizePicked((await chrome.storage.local.get(plotThemeKey(info.id)))[plotThemeKey(info.id)]);
    if (saved && (saved.by === "model" || key === "")) return { ok: true, theme: saved.theme, by: saved.by, plotId: info.id };
    let picked = { theme: localTheme(info), by: "local" };
    if (key !== "") {
      const asked = await jevTheme(key, info);
      if (asked.ok) picked = { theme: asked.theme, by: "model" };
    }
    await chrome.storage.local.set({ [plotThemeKey(info.id)]: { ...picked, at: Date.now() } });
    return { ok: true, ...picked, plotId: info.id };
  }
  async function findPlot(candidate, seen, tabId) {
    if (candidate) {
      const info = await fetchPlotInfo(candidate);
      if (info && (seen.length === 0 || facesMatch(info.faces, seen))) return { info };
    }
    if (seen.length === 0) return { info: null, reason: "error" };
    const known = await roomTitleOf(tabId);
    if (!known || known.missed) return { info: null, reason: "notitle" };
    for (const id of await searchPlotIds(known.title)) {
      if (id === candidate) continue;
      const info = await fetchPlotInfo(id);
      if (info && facesMatch(info.faces, seen)) return { info };
    }
    if (tabId !== void 0) await markMissed(tabId, known.title);
    return { info: null, reason: "notitle" };
  }
  async function roomTitleOf(tabId) {
    if (tabId === void 0) return null;
    const items = await chrome.storage.session.get([tabKey(tabId), tabTitleKey(tabId)]);
    const room = items[tabKey(tabId)];
    const entry = items[tabTitleKey(tabId)];
    if (typeof room !== "string" || !entry || entry.roomId !== room || typeof entry.title !== "string") return null;
    const title = entry.title.trim();
    return title ? { title, missed: entry.missed === entry.title } : null;
  }
  async function markMissed(tabId, title) {
    const key = tabTitleKey(tabId);
    const entry = (await chrome.storage.session.get(key))[key];
    if (!entry || typeof entry.title !== "string" || entry.title.trim() !== title) return;
    await chrome.storage.session.set({ [key]: { roomId: entry.roomId, title: entry.title, missed: entry.title } });
  }

  // src/background/main.ts
  async function roomOfTab(tabId) {
    const items = await chrome.storage.session.get(tabKey(tabId));
    const roomId = items[tabKey(tabId)];
    return typeof roomId === "string" && roomId !== "" ? roomId : null;
  }
  var handlers = {
    "room-changed"(message, tabId) {
      if (tabId === void 0) return;
      void chrome.storage.session.set({ [tabKey(tabId)]: message.roomId });
      const push = { type: "room", roomId: message.roomId };
      chrome.tabs.sendMessage(tabId, push).catch(() => {
      });
    },
    "room-title"(message, tabId) {
      if (tabId === void 0 || typeof message.roomId !== "string" || typeof message.title !== "string") return;
      void chrome.storage.session.set({ [tabTitleKey(tabId)]: { roomId: message.roomId, title: message.title.slice(0, 100) } });
    },
    "get-room"(_message, tabId) {
      if (tabId === void 0) return { roomId: null };
      return chrome.storage.session.get(tabKey(tabId)).then((items) => ({ roomId: items[tabKey(tabId)] ?? null })).catch(() => ({ roomId: null }));
    },
    "get-tab-room"(message) {
      return roomOfTab(message.tabId).then(
        (roomId) => ({ roomId }),
        () => ({ roomId: null })
      );
    },
    "encounter-judge"(message) {
      return judge(message.text).catch(() => ({ ok: false, reason: "error" }));
    },
    "theme-pick"(message, tabId) {
      return pickTheme(message, tabId).catch(() => ({ ok: false, reason: "error" }));
    }
  };
  chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
    const type = message?.type;
    if (!message || !isMessageType(type)) return;
    const route = ROUTES[type];
    if (route.from === "background") return;
    if (route.from === "popup" && sender.id !== chrome.runtime.id) return;
    const tabId = sender.tab?.id;
    if (route.from !== "popup" && tabId === void 0) return;
    if (route.to === "background") {
      const handle = handlers[type];
      return answer(handle(message, tabId), sendResponse);
    }
    if (tabId === void 0) return;
    if (route.to === "page") {
      chrome.tabs.sendMessage(tabId, message, { frameId: 0 }).then(sendResponse, () => sendResponse(void 0));
      return true;
    }
    if (route.to === "frame") {
      chrome.tabs.sendMessage(tabId, message).then(sendResponse, () => sendResponse(void 0));
      return true;
    }
  });
  chrome.tabs.onRemoved.addListener((tabId) => {
    void chrome.storage.session.remove([tabKey(tabId), tabTitleKey(tabId)]);
  });
})();
