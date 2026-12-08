"use strict";
(() => {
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

  // src/popup/popup.ts
  var ENABLED_KEY = "enabled";
  var STAGE_KEY = "stage-enabled";
  var ENCOUNTER_KEY = "encounter-enabled";
  var ENCOUNTER_KEY_KEY = "encounter-key";
  var ENCOUNTER_STATUS_KEY = "encounter-status";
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
  var rules = document.querySelector("#rules");
  var luck = document.querySelector("#luck");
  function renderRules() {
    if (!rules) return;
    rules.innerHTML = [...ANSWERS].reverse().map((a) => {
      const faces = a.from === a.to ? `${a.from}` : `${a.from}~${a.to}`;
      return `<li><span class="faces">${faces}</span><span class="name">${a.name}</span><span class="note">${a.note}</span></li>`;
    }).join("");
    if (luck) {
      luck.textContent = `운은 날마다 하나 채워지고, 아까운 실패나 대성공이 나온 메시지를 보내면 하나 더 얻어요(최대 ${MAX_LUCK}개). 굴리기 전에 운을 걸면 주사위를 하나 더 굴려 높은 눈을 써요. 대실패가 나온 메시지를 보내면 다음 굴림에 액운이 붙어, 주사위 둘 가운데 낮은 눈을 써요. 운을 걸면 액운을 씻을 수 있어요.`;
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
  function withRo(word) {
    const last = word.charCodeAt(word.length - 1) - 44032;
    const final = last >= 0 && last < 11172 ? last % 28 : 0;
    return word + (final === 0 || final === 8 ? "로" : "으로");
  }
  function lastVerdictLine(on, status) {
    if (!on || status?.result !== "ok" || !status.verdict) return "";
    const minutes = Math.floor((Date.now() - status.at) / 6e4);
    const when = minutes < 1 ? "방금" : minutes < 60 ? minutes + "분 전" : Math.floor(minutes / 60) + "시간 전";
    const what = status.verdict === "none" ? "승부처가 아니라고 봤어요" : withRo(ENCOUNTER_COPY[status.verdict].word) + " 봤어요" + (status.level === "weak" ? "(작게 알림)" : "");
    return "마지막 판단: " + when + " 답변을 " + what + ".";
  }
  function encounterLine(on, hasKey, status) {
    if (!on) return "꺼져 있어요. 켜면 캐릭터의 답변이 승부처일 때 굴려 보라고 알려 줘요.";
    if (!hasKey) return "판단 모델(jev)의 키를 넣으면 동작해요. 키가 없어도 굴림은 그대로 돼요.";
    const fresh = status !== void 0 && Date.now() - status.at < STATUS_FRESH_MS;
    if (fresh && status.result === "key") return "키가 거절됐어요. 키를 다시 확인해 주세요.";
    if (fresh && (status.result === "timeout" || status.result === "error")) {
      return "방금은 판단 모델이 답하지 않았어요. 굴림은 그대로 돼요.";
    }
    return "켜져 있어요. 캐릭터의 마지막 답변 하나를 판단 모델(jev)에 보내 승부처인지 물어요.";
  }
  function renderEncounter(on, hasKey, status) {
    encounterToggle?.setAttribute("aria-checked", String(on));
    if (encounterState) encounterState.textContent = encounterLine(on, hasKey, status);
    if (encounterKeyRow) encounterKeyRow.hidden = !on;
    const last = lastVerdictLine(on && hasKey, status);
    if (encounterLast) {
      encounterLast.textContent = last;
      encounterLast.hidden = last === "";
    }
  }
  async function main() {
    renderRules();
    const items = await chrome.storage.local.get([ENABLED_KEY, STAGE_KEY, ENCOUNTER_KEY, ENCOUNTER_KEY_KEY, ENCOUNTER_STATUS_KEY]);
    let on = items[ENABLED_KEY] !== false;
    renderToggle(on);
    toggle?.addEventListener("click", async () => {
      on = !on;
      renderToggle(on);
      await chrome.storage.local.set({ [ENABLED_KEY]: on });
    });
    let stageOn = items[STAGE_KEY] !== false;
    renderStageToggle(stageOn);
    stageToggle?.addEventListener("click", async () => {
      stageOn = !stageOn;
      renderStageToggle(stageOn);
      await chrome.storage.local.set({ [STAGE_KEY]: stageOn });
    });
    let encounterOn = items[ENCOUNTER_KEY] === true;
    let key = typeof items[ENCOUNTER_KEY_KEY] === "string" ? items[ENCOUNTER_KEY_KEY] : "";
    let status = items[ENCOUNTER_STATUS_KEY];
    const paint = () => renderEncounter(encounterOn, key.trim() !== "", status);
    if (encounterKey) encounterKey.value = key;
    paint();
    encounterToggle?.addEventListener("click", async () => {
      encounterOn = !encounterOn;
      paint();
      await chrome.storage.local.set({ [ENCOUNTER_KEY]: encounterOn });
      if (encounterOn && key.trim() === "") encounterKey?.focus();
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
      status = changes[ENCOUNTER_STATUS_KEY]?.newValue;
      paint();
    });
  }
  void main();
})();
