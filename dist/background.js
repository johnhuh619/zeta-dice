"use strict";
(() => {
  // src/core/encounter.ts
  var GATE_AT = 0.8;
  var KIND_AT = 0.5;
  function decideKind(scores, gateAt = GATE_AT, kindAt = KIND_AT) {
    if (!(scores.q1 >= gateAt)) return null;
    if (scores.q2 >= kindAt) return "crisis";
    if (scores.q3 >= kindAt) return "clash";
    if (scores.q4 >= kindAt) return "chance";
    return null;
  }

  // src/core/jev.ts
  var JEV_ENDPOINT = "https://api.typesafe.ai/v1/systemone";
  var JEV_MODEL = "jev-1.14.0";
  var JEV_TIMEOUT_MS = 3e3;
  var JEV_MAX_CHARS = 1200;
  var QUESTIONS = {
    q1: {
      type: "noul",
      instructions: "가벼운 일상 대화가 아니라, 지금 대응에 따라 상황이나 관계가 크게 바뀔 만한 긴장된 순간인가요?",
      criteria: { true: "지금 대응에 따라 상황이나 관계가 크게 바뀔 긴장된 순간이다.", false: "가벼운 일상 대화이거나 긴장이 풀린 장면이다." }
    },
    q2: {
      type: "noul",
      instructions: "누군가가 다치거나, 붙잡히거나, 위협을 받는 등 당장 벗어나거나 막아야 할 위험이 있나요?",
      criteria: { true: "당장 벗어나거나 막아야 할 위험이 있다.", false: "그런 위험은 없다." }
    },
    q3: {
      type: "noul",
      instructions: "상대가 의심하거나, 화를 내거나, 압박하면서 쉽게 물러서지 않으려 하나요?",
      criteria: { true: "상대가 의심하거나 화를 내거나 압박하며 물러서지 않는다.", false: "상대가 맞서지 않는다." }
    },
    q4: {
      type: "noul",
      instructions: "위협이나 다툼은 아니더라도, 지금 한마디나 행동으로 마음을 얻거나 비밀·상황을 크게 뒤집을 수 있는 결정적 기회인가요?",
      criteria: { true: "한마디나 행동으로 상황을 크게 뒤집을 결정적 기회다.", false: "그런 기회는 아니다." }
    }
  };
  function clipReply(text, max = JEV_MAX_CHARS) {
    const trimmed = text.trim();
    return trimmed.length <= max ? trimmed : trimmed.slice(trimmed.length - max);
  }
  function buildJudgeBody(reply) {
    return JSON.stringify({ model: JEV_MODEL, state: { character_reply: clipReply(reply) }, questions: QUESTIONS });
  }
  function parseJudgeReply(data) {
    const answers = data?.answers;
    if (!answers || typeof answers !== "object") return null;
    const read = (id) => {
      const value = answers[id]?.noul;
      return typeof value === "number" && value >= 0 && value <= 1 ? value : null;
    };
    const [q1, q2, q3, q4] = [read("q1"), read("q2"), read("q3"), read("q4")];
    if (q1 === null || q2 === null || q3 === null || q4 === null) return null;
    return { q1, q2, q3, q4 };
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
    const status = reply.ok ? { result: "ok", verdict: decideKind(reply.scores) ?? "none" } : { result: reply.reason };
    void chrome.storage.local.set({ [ENCOUNTER_STATUS_KEY]: { at: Date.now(), ...status } });
    return reply;
  }
  chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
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
