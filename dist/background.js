"use strict";
(() => {
  // src/core/encounter.ts
  var JUDGE_IDS = ["closed", "demand", "force", "account", "sanction", "stakes", "inner", "threat", "danger"];
  var YES_AT = 0.5;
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

  // src/core/jev-questions.json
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

  // src/core/jev.ts
  var JEV_ENDPOINT = "https://api.typesafe.ai/v1/systemone";
  var JEV_MODEL = "jev-1.14.0";
  var JEV_TIMEOUT_MS = 3e3;
  var JEV_MAX_CHARS = 1200;
  function clipReply(text, max = JEV_MAX_CHARS) {
    const trimmed = text.trim();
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

  // src/background.ts
  var tabKey = (tabId) => `tab:${tabId}`;
  var ENCOUNTER_ENABLED_KEY = "encounter-enabled";
  var ENCOUNTER_KEY_KEY = "encounter-key";
  var ENCOUNTER_STATUS_KEY = "encounter-status";
  async function judge(text) {
    const items = await chrome.storage.local.get([ENCOUNTER_ENABLED_KEY, ENCOUNTER_KEY_KEY]);
    const key = typeof items[ENCOUNTER_KEY_KEY] === "string" ? items[ENCOUNTER_KEY_KEY].trim() : "";
    if (items[ENCOUNTER_ENABLED_KEY] !== true || key === "") return { ok: false, reason: "off" };
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), JEV_TIMEOUT_MS);
    let reply;
    try {
      const response = await fetch(JEV_ENDPOINT, {
        method: "POST",
        headers: { Authorization: "Bearer " + key, "Content-Type": "application/json" },
        body: buildJudgeBody(text),
        signal: controller.signal
      });
      if (response.status === 401 || response.status === 403) reply = { ok: false, reason: "key" };
      else if (!response.ok) reply = { ok: false, reason: "error" };
      else {
        const scores = parseJudgeReply(await response.json());
        reply = scores ? { ok: true, scores } : { ok: false, reason: "error" };
      }
    } catch {
      reply = { ok: false, reason: controller.signal.aborted ? "timeout" : "error" };
    } finally {
      clearTimeout(timer);
    }
    const judged = reply.ok ? judgeReply(reply.scores) : null;
    const status = reply.ok ? { result: "ok", verdict: judged?.kind ?? "none", level: judged?.level } : { result: reply.reason };
    void chrome.storage.local.set({ [ENCOUNTER_STATUS_KEY]: { at: Date.now(), ...status } });
    return reply;
  }
  async function roomOfTab(tabId) {
    const items = await chrome.storage.session.get(tabKey(tabId));
    const roomId = items[tabKey(tabId)];
    return typeof roomId === "string" && roomId !== "" ? roomId : null;
  }
  chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
    if (message.type === "get-tab-room") {
      if (sender.id !== chrome.runtime.id) return;
      roomOfTab(message.tabId).then(
        (roomId) => sendResponse({ roomId }),
        () => sendResponse({ roomId: null })
      );
      return true;
    }
    const tabId = sender.tab?.id;
    if (tabId === void 0) return;
    if (message.type === "encounter-judge") {
      judge(message.text).then(sendResponse, () => sendResponse({ ok: false, reason: "error" }));
      return true;
    }
    if (message.type === "room-changed") {
      void chrome.storage.session.set({ [tabKey(tabId)]: message.roomId });
      const push = { type: "room", roomId: message.roomId };
      chrome.tabs.sendMessage(tabId, push).catch(() => {
      });
      return;
    }
    if (message.type === "get-room") {
      chrome.storage.session.get(tabKey(tabId)).then((items) => {
        const reply = { roomId: items[tabKey(tabId)] ?? null };
        sendResponse(reply);
      }).catch(() => sendResponse({ roomId: null }));
      return true;
    }
    if (message.type.startsWith("dice-")) {
      chrome.tabs.sendMessage(tabId, message, { frameId: 0 }).then(sendResponse, () => sendResponse(void 0));
      return true;
    }
    if (message.type.startsWith("stage-")) {
      chrome.tabs.sendMessage(tabId, message).then(sendResponse, () => sendResponse(void 0));
      return true;
    }
  });
  chrome.tabs.onRemoved.addListener((tabId) => {
    void chrome.storage.session.remove(tabKey(tabId));
  });
})();
