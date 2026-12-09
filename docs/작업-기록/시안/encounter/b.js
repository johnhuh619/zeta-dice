import {
  ENCOUNTERS,
  MAX_LUCK,
  MIN_ATTEMPT_LEN,
  SCENES,
  computeRoll,
  createEncounterSound,
  escapeHtml,
  extractAttemptSummary,
  formatChatText,
  mountDiceStage,
  outcomeOf,
  pickReplyForOutcome,
  svgDiceIcon,
} from './shared.js';

const SETTLE_AFTER_MS = 320;
const AFTER_RESULT_QUIET_MS = 400;

const $ = (id) => document.getElementById(id);

const stageRoot = $('stage-root');
const hudRoom = $('hud-room');
const hudSub = $('hud-sub');
const hudStatePill = $('hud-state-pill');
const hudDot = $('hud-dot');
const hudStateText = $('hud-state-text');
const luckToggle = $('luck-toggle');
const luckOrbs = $('luck-orbs');
const curseTag = $('curse-tag');
const journeyBtn = $('journey-btn');
const journeyCount = $('journey-count');
const rawChatBtn = $('raw-chat-btn');
const journeyDrawer = $('journey-drawer');
const jevBadge = $('jev-badge');
const journeyList = $('journey-list');

const storyViewport = $('story-viewport');
const storyHistory = $('story-history');
const settledRibbon = $('settled-ribbon');
const settledTag = $('settled-tag');
const settledBadge = $('settled-badge');
const settledDelta = $('settled-delta');
const settledCopy = $('settled-copy');
const ribbonClose = $('ribbon-close');

const sceneSpeaker = $('scene-speaker');
const sceneProse = $('scene-prose');
const regenBtn = $('regen-btn');
const editBtn = $('edit-btn');
const sceneEncounterCue = $('scene-encounter-cue');
const cueDot = $('cue-dot');
const cueTitle = $('cue-title');
const cuePrompt = $('cue-prompt');
const cueSkip = $('cue-skip');
const sceneWait = $('scene-wait');
const sceneWaitText = $('scene-wait-text');

const modLine = $('mod-line');
const helperRow = $('helper-row');
const tabDir = $('tab-dir');
const tabSuggest = $('tab-suggest');
const helperChips = $('helper-chips');
const lockedStrip = $('locked-strip');
const lockedPill = $('locked-pill');
const lockedHint = $('locked-hint');
const inputWrap = $('input-wrap');
const attemptInput = $('attempt-input');
const inputNote = $('input-note');
const miniDiceBtn = $('mini-dice-btn');
const miniDiceIcon = $('mini-dice-icon');
const miniDiceLabel = $('mini-dice-label');
const sendBtn = $('send-btn');
const inputWarn = $('input-warn');

const deckDice = $('deck-dice');
const diceFlash = $('dice-flash');
const diceStageEl = $('dice-stage');
const diceVerdict = $('dice-verdict');
const diceVerdictNum = $('dice-verdict-num');
const diceVerdictLabel = $('dice-verdict-label');
const dicePad = $('dice-pad');
const diceCapMain = $('dice-cap-main');
const diceCapSub = $('dice-cap-sub');

const switcher = $('switcher');
const switcherCollapse = $('switcher-collapse');
const swLuck = $('sw-luck');
const swCurse = $('sw-curse');
const swJev = $('sw-jev');
const swNarrow = $('sw-narrow');
const swReset = $('sw-reset');
const toastEl = $('toast');

miniDiceIcon.innerHTML = svgDiceIcon();

const sound = createEncounterSound();
let dice = null;

const state = {
  sceneId: 'taxi-conflict',
  messages: [],
  journey: [],
  phase: 'encounter', // idle | analyzing | encounter | spinning | settling | locked | waitingReply | settled
  encounterKey: 'conflict',
  helperTab: 'dir', // dir | suggest
  luck: 2,
  luckArmed: false,
  cursed: false,
  jevEnabled: true,
  narrowSim: false,
  lockedRoll: null,
  settledSummary: null,
  presses: 0,
  manualSpinHold: false,
};

let settleTimer = null;
let replyTimer = null;
let analyzeTimer = null;
let toastTimer = null;
let resultAt = -Infinity;
let lastPresetBtn = null;

function showToast(msg) {
  toastEl.textContent = msg;
  toastEl.hidden = false;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    toastEl.hidden = true;
  }, 2400);
}

function retrigger(el, attr, value) {
  el.dataset[attr] = '';
  void el.offsetWidth;
  el.dataset[attr] = value;
}

function setEncounterTheme(key) {
  const enc = ENCOUNTERS[key] || ENCOUNTERS.conflict;
  const root = document.documentElement;
  root.style.setProperty('--enc-color', enc.color);
  root.style.setProperty('--enc-bg', enc.bgTint);
  root.style.setProperty('--enc-border', enc.borderTint);
}

function clearTimers() {
  clearTimeout(settleTimer);
  clearTimeout(replyTimer);
  clearTimeout(analyzeTimer);
}

function loadScene(sceneId, { keepModifiers = false } = {}) {
  clearTimers();
  const scene = SCENES[sceneId] || SCENES['taxi-conflict'];
  state.sceneId = scene.id;
  state.messages = scene.messages.map((m) => ({ ...m }));
  state.journey = scene.initialLog.map((item) => ({ ...item }));
  state.lockedRoll = null;
  state.settledSummary = null;
  state.presses = 0;
  state.manualSpinHold = false;
  if (!keepModifiers) {
    state.luck = 2;
    state.luckArmed = false;
    state.cursed = false;
  }
  attemptInput.value = '';
  inputWarn.hidden = true;

  if (state.jevEnabled && scene.encounterKey) {
    state.encounterKey = scene.encounterKey;
    state.phase = 'encounter';
    state.helperTab = 'dir';
    setEncounterTheme(scene.encounterKey);
  } else {
    state.encounterKey = null;
    state.phase = 'idle';
    state.helperTab = 'suggest';
  }
  dice?.showFace(9);
  render();
}

function getModifierInfo() {
  if (state.luckArmed && state.cursed) {
    return { kind: 'cancel', text: '운과 액운이 서로 지워져 보통대로 하나만 굴려요' };
  }
  if (state.luckArmed) {
    return { kind: 'luck', text: '운을 걸었어요 · 주사위 둘 중 높은 눈을 써요' };
  }
  if (state.cursed) {
    return { kind: 'curse', text: '액운이 붙어 있어요 · 주사위 둘 중 낮은 눈을 써요' };
  }
  return null;
}

function renderHud() {
  const scene = SCENES[state.sceneId];
  hudRoom.textContent = scene.roomTitle;
  hudSub.textContent = scene.roomSub;

  const enc = state.encounterKey ? ENCOUNTERS[state.encounterKey] : null;
  if (enc && state.phase !== 'idle') {
    setEncounterTheme(enc.key);
    stageRoot.dataset.enc = enc.key;
    hudStatePill.dataset.active = 'true';
    hudDot.style.background = enc.color;
    hudStateText.textContent = `${enc.name} · ${enc.title}`;
  } else {
    stageRoot.dataset.enc = 'none';
    hudStatePill.dataset.active = 'false';
    hudDot.style.background = '';
    hudStateText.textContent = state.jevEnabled ? '평소 대화' : '수동 모드 (jev 꺼짐)';
  }

  const orbs = luckOrbs.querySelectorAll('.orb');
  orbs.forEach((orb, idx) => {
    orb.classList.toggle('filled', idx < state.luck);
    orb.classList.toggle('armed', state.luckArmed && idx === state.luck - 1);
  });

  const canArm =
    state.luck > 0 &&
    !state.lockedRoll &&
    state.phase !== 'spinning' &&
    state.phase !== 'settling' &&
    state.phase !== 'waitingReply';
  luckToggle.disabled = !canArm && !state.luckArmed;
  luckToggle.setAttribute('aria-pressed', String(state.luckArmed));

  curseTag.hidden = !state.cursed;
  deckDice.dataset.cursed = String(state.cursed);
  journeyCount.textContent = String(state.journey.length);
  jevBadge.dataset.on = String(state.jevEnabled);
  jevBadge.textContent = state.jevEnabled ? '자동 감지 켜짐' : 'jev 꺼짐 · 수동 모드';

  swLuck.setAttribute('aria-pressed', String(state.luckArmed));
  swCurse.setAttribute('aria-pressed', String(state.cursed));
  swJev.setAttribute('aria-pressed', String(state.jevEnabled));
  swNarrow.setAttribute('aria-pressed', String(state.narrowSim));
}

function renderJourney() {
  journeyList.innerHTML = '';
  if (state.journey.length === 0) {
    const li = document.createElement('li');
    li.className = 'journey-empty';
    li.textContent = '아직 지나온 인카운터가 없어요';
    journeyList.appendChild(li);
    return;
  }
  state.journey.forEach((item) => {
    const li = document.createElement('li');
    li.className = 'journey-item';
    li.innerHTML = `
      <span class="journey-dot" data-kind="${escapeHtml(item.kind)}"></span>
      <span class="journey-summary">#${item.num} ${escapeHtml(item.summary)}</span>
      <span class="journey-outcome">${escapeHtml(item.label)} ${item.face}</span>
    `;
    journeyList.appendChild(li);
  });
}

function renderStoryStage() {
  const scene = SCENES[state.sceneId];
  // 마지막 NPC 대사를 현재 장면 카드로 집중 표시, 그 이전 대화는 히스토리로 표시
  let lastNpcIdx = -1;
  for (let i = state.messages.length - 1; i >= 0; i -= 1) {
    if (state.messages[i].role === 'npc') {
      lastNpcIdx = i;
      break;
    }
  }

  storyHistory.innerHTML = '';
  state.messages.forEach((m, idx) => {
    if (idx === lastNpcIdx) return;
    const entry = document.createElement('div');
    entry.className = 'hist-entry ' + m.role;

    const head = document.createElement('div');
    head.className = 'hist-head';
    const who = document.createElement('span');
    who.textContent = m.role === 'user' ? '나' : m.speaker || scene.speaker;
    head.appendChild(who);
    if (m.badge) {
      const b = document.createElement('span');
      b.className = 'hist-badge';
      if (m.tier) b.dataset.tier = m.tier;
      b.textContent = m.badge;
      head.appendChild(b);
    }

    const body = document.createElement('div');
    body.innerHTML = formatChatText(m.text);

    entry.append(head, body);
    storyHistory.appendChild(entry);
  });

  // 결산 리본
  if (state.phase === 'settled' && state.settledSummary) {
    const s = state.settledSummary;
    const sEnc = ENCOUNTERS[s.kind] || ENCOUNTERS.conflict;
    settledRibbon.hidden = false;
    settledRibbon.dataset.tier = s.outcome.tier;
    settledTag.textContent = sEnc.name + ' 결과';
    settledBadge.textContent = `${s.outcome.label} ${s.outcome.face}`;
    if (s.deltaText) {
      settledDelta.hidden = false;
      settledDelta.textContent = s.deltaText;
    } else {
      settledDelta.hidden = true;
    }
    settledCopy.textContent = s.outcome.settledCopy;
  } else {
    settledRibbon.hidden = true;
  }

  // 현재 장면 카드
  const focal = lastNpcIdx >= 0 ? state.messages[lastNpcIdx] : state.messages[0];
  sceneSpeaker.textContent = (focal && focal.speaker) || scene.speaker;
  sceneProse.innerHTML = focal ? formatChatText(focal.text) : '';

  const enc = state.encounterKey ? ENCOUNTERS[state.encounterKey] : null;
  if (enc && state.phase === 'encounter') {
    sceneEncounterCue.hidden = false;
    cueDot.style.background = enc.color;
    cueTitle.textContent = enc.title;
    cuePrompt.textContent = enc.prompt;
  } else {
    sceneEncounterCue.hidden = true;
  }

  if (state.phase === 'analyzing') {
    sceneWait.hidden = false;
    sceneWaitText.textContent = '장면을 살피고 있어요';
  } else if (state.phase === 'waitingReply') {
    sceneWait.hidden = false;
    sceneWaitText.textContent = '캐릭터의 반응을 기다리고 있어요';
  } else {
    sceneWait.hidden = true;
  }

  storyViewport.scrollTop = storyViewport.scrollHeight;
}

function renderDeck() {
  const scene = SCENES[state.sceneId];
  const enc = state.encounterKey ? ENCOUNTERS[state.encounterKey] : null;
  const hasAttempt = attemptInput.value.trim().length >= MIN_ATTEMPT_LEN;

  // 운/액운 예고 줄
  const mod = getModifierInfo();
  if (mod && !state.lockedRoll) {
    modLine.hidden = false;
    modLine.dataset.kind = mod.kind;
    modLine.textContent = mod.text;
  } else {
    modLine.hidden = true;
  }

  // 방향 힌트 / 추천 답변 탭
  const showDirTab = Boolean(enc && state.phase === 'encounter');
  tabDir.hidden = !showDirTab;
  if (!showDirTab && state.helperTab === 'dir') {
    state.helperTab = 'suggest';
  }
  tabDir.setAttribute('aria-selected', String(state.helperTab === 'dir'));
  tabSuggest.setAttribute('aria-selected', String(state.helperTab === 'suggest'));

  helperRow.hidden = Boolean(state.lockedRoll);
  helperChips.innerHTML = '';
  if (!state.lockedRoll) {
    if (state.helperTab === 'dir' && enc) {
      enc.chips.forEach((chip) => {
        const b = document.createElement('button');
        b.type = 'button';
        b.className = 'dir-chip';
        b.textContent = chip.label;
        b.addEventListener('click', () => {
          attemptInput.value = chip.draft;
          inputWarn.hidden = true;
          attemptInput.focus();
          renderDeck();
        });
        helperChips.appendChild(b);
      });
    } else {
      scene.suggestions.forEach((s) => {
        const b = document.createElement('button');
        b.type = 'button';
        b.className = 'dir-chip';
        b.textContent = s.replace(/\*/g, '');
        b.addEventListener('click', () => {
          attemptInput.value = s;
          inputWarn.hidden = true;
          attemptInput.focus();
          renderDeck();
        });
        helperChips.appendChild(b);
      });
    }
  }

  attemptInput.placeholder = enc && state.phase === 'encounter' ? enc.placeholder : '행동이나 말을 적어 주세요';

  if (state.lockedRoll) {
    const r = state.lockedRoll;
    lockedStrip.hidden = false;
    lockedStrip.dataset.tier = r.outcome.tier;
    lockedPill.textContent = `${r.outcome.label} ${r.face}`;
    lockedHint.textContent = r.modifierNote ? `${r.modifierNote} · ${r.outcome.pendingHint}` : r.outcome.pendingHint;
    miniDiceLabel.textContent = `${r.face} 잠김`;
    miniDiceBtn.dataset.enc = 'false';
    sendBtn.dataset.ready = 'true';
    sendBtn.textContent = '결과 담아 보내기';
    inputNote.textContent = '결과가 잠겼어요 · 직접 눌러 보내 주세요';
  } else {
    lockedStrip.hidden = true;
    miniDiceLabel.textContent = state.phase === 'spinning' || state.phase === 'settling' ? '굴리는 중' : '굴리기';
    miniDiceBtn.dataset.enc = String(Boolean(enc && state.phase === 'encounter'));
    sendBtn.dataset.ready = 'false';
    sendBtn.textContent = '보내기';
    inputNote.textContent =
      enc && state.phase === 'encounter' ? '굴리지 않고 그냥 보내도 돼요' : '메시지는 직접 눌러 보내요';
  }

  // 주사위 트레이 안내
  if (state.phase === 'spinning') {
    diceVerdict.hidden = true;
    diceCapMain.textContent = '굴리는 중';
    diceCapSub.textContent = state.manualSpinHold
      ? '한 번 더 누르면 결과가 나와요'
      : '손을 떼면 결과가 나와요';
  } else if (state.phase === 'settling') {
    diceVerdict.hidden = true;
    diceCapMain.textContent = '멈추는 중';
    diceCapSub.textContent = '잠시만 기다려 주세요';
  } else if (state.phase === 'locked' && state.lockedRoll) {
    diceVerdict.hidden = false;
    diceVerdict.dataset.tier = state.lockedRoll.outcome.tier;
    diceVerdictNum.textContent = String(state.lockedRoll.face);
    diceVerdictLabel.textContent = state.lockedRoll.outcome.label;
    diceCapMain.textContent = `${state.lockedRoll.face} · ${state.lockedRoll.outcome.label}`;
    diceCapSub.textContent = '보낼 때까지 결과가 유지돼요';
  } else if (state.phase === 'encounter') {
    diceVerdict.hidden = true;
    diceCapMain.textContent = hasAttempt ? '주사위를 굴려 볼까요?' : '먼저 행동을 적어 주세요';
    diceCapSub.textContent = hasAttempt
      ? '눌러서 굴려요 · 여러 번 눌러도 돼요'
      : '방향 힌트나 추천 답변을 써도 돼요';
  } else {
    diceVerdict.hidden = true;
    diceCapMain.textContent = state.cursed ? '액운이 붙어 있어요' : '언제든 굴릴 수 있어요';
    diceCapSub.textContent = state.cursed ? '다음엔 둘 중 낮은 눈을 써요' : '평소엔 조용히 기다려요';
  }
}

function render() {
  stageRoot.dataset.narrow = String(state.narrowSim);
  renderHud();
  renderJourney();
  renderStoryStage();
  renderDeck();
}

// ── 굴림 동작 ──
function commitRoll(forcedFace = null) {
  clearTimeout(settleTimer);
  state.manualSpinHold = false;
  state.phase = 'settling';
  renderDeck();

  const roll = computeRoll({
    forcedFace,
    luckArmed: state.luckArmed,
    cursed: state.cursed,
  });
  const outcome = outcomeOf(roll.face);
  const lockedPayload = { ...roll, outcome, attempt: attemptInput.value.trim() };

  const finalize = () => {
    resultAt = performance.now();
    state.lockedRoll = lockedPayload;
    state.phase = 'locked';
    state.presses = 0;
    sound.settle(roll.face);
    if (roll.face === 12) retrigger(diceFlash, 'kind', 'crit');
    if (roll.face === 1) {
      retrigger(diceFlash, 'kind', 'fumble');
      retrigger(diceStageEl, 'shake', 'true');
    }
    render();
  };

  if (!dice) {
    setTimeout(finalize, 460);
    return;
  }

  dice.settle(roll.face).then((res) => {
    if (res && res.cancelled) return;
    if (state.phase === 'settling') finalize();
  });
}

function pressDice() {
  sound.unlock();
  if (performance.now() - resultAt < AFTER_RESULT_QUIET_MS) return;
  if (state.phase === 'waitingReply' || state.phase === 'analyzing') return;

  if (state.lockedRoll) {
    retrigger(inputWrap, 'nudge', 'true');
    showToast('결과가 잠겨 있어요. 지금 내용으로 보내 주세요');
    return;
  }

  if (state.manualSpinHold && state.phase === 'spinning') {
    commitRoll();
    return;
  }

  const text = attemptInput.value.trim();
  if (text.length < MIN_ATTEMPT_LEN) {
    inputWarn.textContent = '먼저 어떻게 할지 한 줄 적어 주세요';
    inputWarn.hidden = false;
    retrigger(inputWrap, 'nudge', 'true');
    attemptInput.focus();
    return;
  }

  inputWarn.hidden = true;
  if (state.phase === 'settled') state.settledSummary = null;

  if (!dice) {
    state.phase = 'spinning';
    sound.chatter(1);
    renderDeck();
    clearTimeout(settleTimer);
    settleTimer = setTimeout(() => commitRoll(), 280);
    return;
  }

  if (!dice.kick()) {
    dice.skipToResult();
    return;
  }

  state.phase = 'spinning';
  state.presses += 1;
  sound.chatter(state.presses);
  clearTimeout(settleTimer);
  settleTimer = setTimeout(() => commitRoll(), SETTLE_AFTER_MS);
  renderDeck();
}

// ── 전송 동작 ──
function handleSend() {
  if (state.phase === 'spinning' || state.phase === 'settling' || state.phase === 'waitingReply') return;
  const text = attemptInput.value.trim();
  if (!text) {
    inputWarn.textContent = '보낼 내용을 적어 주세요';
    inputWarn.hidden = false;
    attemptInput.focus();
    return;
  }
  inputWarn.hidden = true;

  const scene = SCENES[state.sceneId];
  const rolled = state.lockedRoll;

  if (rolled) {
    const o = rolled.outcome;
    const badgeParts = [`${o.label} ${o.face}`];
    if (rolled.mode === 'advantage') badgeParts.push('운 사용');
    else if (rolled.mode === 'cancelled') badgeParts.push('운·액운 상쇄');
    else if (rolled.mode === 'disadvantage') badgeParts.push('액운');
    if (o.badgeSuffix) badgeParts.push(o.badgeSuffix.replace(/^ · /, ''));

    state.messages.push({
      role: 'user',
      text,
      badge: badgeParts.join(' · '),
      tier: o.tier,
    });

    let deltaText = '';
    if (rolled.luckSpent) state.luck = Math.max(0, state.luck - 1);
    if (rolled.curseCleared) state.cursed = false;
    if (o.luckDelta > 0) {
      const before = state.luck;
      state.luck = Math.min(MAX_LUCK, state.luck + o.luckDelta);
      deltaText = state.luck > before ? `운 +1 (${state.luck}/${MAX_LUCK})` : `운 가득 참`;
    }
    if (o.curseGrant) {
      state.cursed = true;
      deltaText = '액운 붙음';
    }
    state.luckArmed = false;

    const encKind = state.encounterKey || 'opportunity';
    const summaryText = extractAttemptSummary(text);
    state.lockedRoll = null;
    attemptInput.value = '';
    state.phase = 'waitingReply';
    render();

    replyTimer = setTimeout(() => {
      state.messages.push({
        role: 'npc',
        speaker: scene.speaker,
        text: pickReplyForOutcome(scene, o),
      });
      state.journey.push({
        num: state.journey.length + 1,
        kind: encKind,
        summary: summaryText,
        face: o.face,
        label: o.label,
        tier: o.tier,
      });
      state.settledSummary = { kind: encKind, outcome: o, deltaText };
      state.phase = 'settled';
      render();
    }, 850);
  } else {
    const ignored = state.phase === 'encounter' && Boolean(state.encounterKey);
    state.messages.push({ role: 'user', text });
    attemptInput.value = '';
    state.encounterKey = null;
    state.phase = 'waitingReply';
    if (ignored) showToast('인카운터를 넘기고 그대로 보냈어요');
    render();

    replyTimer = setTimeout(() => {
      state.messages.push({
        role: 'npc',
        speaker: scene.speaker,
        text: scene.replyByOutcome.success,
      });
      state.phase = 'idle';
      render();
    }, 750);
  }
}

// ── 이벤트 ──
attemptInput.addEventListener('input', () => {
  if (attemptInput.value.trim().length >= MIN_ATTEMPT_LEN) inputWarn.hidden = true;
  renderDeck();
});

attemptInput.addEventListener('keydown', (e) => {
  if (e.key === 'Enter' && !e.shiftKey) {
    e.preventDefault();
    handleSend();
  }
});

miniDiceBtn.addEventListener('click', pressDice);
dicePad.addEventListener('pointerdown', (e) => {
  if (e.button !== 0) return;
  pressDice();
});
dicePad.addEventListener('keydown', (e) => {
  if (e.key !== ' ' && e.key !== 'Enter') return;
  e.preventDefault();
  if (e.repeat) return;
  pressDice();
});
dicePad.addEventListener('click', (e) => e.preventDefault());

sendBtn.addEventListener('click', handleSend);

luckToggle.addEventListener('click', () => {
  if (state.luck <= 0 && !state.luckArmed) {
    showToast('남은 운이 없어요');
    return;
  }
  if (state.lockedRoll || state.phase === 'spinning' || state.phase === 'settling') return;
  state.luckArmed = !state.luckArmed;
  render();
});

journeyBtn.addEventListener('click', () => {
  const expanded = journeyBtn.getAttribute('aria-expanded') === 'true';
  journeyBtn.setAttribute('aria-expanded', String(!expanded));
  journeyDrawer.hidden = expanded;
});

rawChatBtn.addEventListener('click', () => {
  showToast('원래 제타 채팅 화면으로 돌아가는 토글이에요 (결제·모델 선택 등에 필요해요)');
});

regenBtn.addEventListener('click', () => {
  if (!state.jevEnabled) {
    showToast('jev가 꺼져 있어 수동 모드로 유지돼요');
    return;
  }
  clearTimers();
  state.lockedRoll = null;
  state.settledSummary = null;
  state.phase = 'analyzing';
  render();
  analyzeTimer = setTimeout(() => {
    const scene = SCENES[state.sceneId];
    if (scene.encounterKey) {
      state.encounterKey = scene.encounterKey;
      state.phase = 'encounter';
    } else {
      state.encounterKey = null;
      state.phase = 'idle';
    }
    render();
  }, 550);
});

editBtn.addEventListener('click', () => {
  showToast('제타 답변 수정 기능과 연결되는 자리예요');
});

cueSkip.addEventListener('click', () => {
  state.encounterKey = null;
  state.phase = 'idle';
  render();
  showToast('이번 인카운터는 넘겼어요');
});

ribbonClose.addEventListener('click', () => {
  state.settledSummary = null;
  state.encounterKey = null;
  state.phase = 'idle';
  render();
});

tabDir.addEventListener('click', () => {
  state.helperTab = 'dir';
  renderDeck();
});

tabSuggest.addEventListener('click', () => {
  state.helperTab = 'suggest';
  renderDeck();
});

// ── 상태 전환기 ──
function markActivePreset(btn) {
  if (lastPresetBtn) lastPresetBtn.setAttribute('aria-pressed', 'false');
  for (const b of switcher.querySelectorAll('[data-preset], [data-face-preset]')) {
    b.setAttribute('aria-pressed', 'false');
  }
  if (btn) {
    btn.setAttribute('aria-pressed', 'true');
    lastPresetBtn = btn;
  }
}

switcherCollapse.addEventListener('click', () => {
  const collapsed = switcher.dataset.collapsed === 'true';
  switcher.dataset.collapsed = String(!collapsed);
  switcherCollapse.setAttribute('aria-expanded', String(collapsed));
  switcherCollapse.textContent = collapsed ? '접기' : '열기';
});

switcher.addEventListener('click', (e) => {
  const presetBtn = e.target.closest('button[data-preset]');
  if (presetBtn) {
    const preset = presetBtn.dataset.preset;
    markActivePreset(presetBtn);
    clearTimers();
    state.manualSpinHold = false;

    if (preset === 'idle') {
      state.jevEnabled = true;
      loadScene('casual-normal', { keepModifiers: true });
    } else if (preset === 'crisis') {
      state.jevEnabled = true;
      loadScene('alley-crisis', { keepModifiers: true });
    } else if (preset === 'conflict') {
      state.jevEnabled = true;
      loadScene('taxi-conflict', { keepModifiers: true });
    } else if (preset === 'opportunity') {
      state.jevEnabled = true;
      loadScene('taxi-opportunity', { keepModifiers: true });
    } else if (preset === 'drafting') {
      state.jevEnabled = true;
      loadScene('taxi-conflict', { keepModifiers: true });
      attemptInput.value = SCENES['taxi-conflict'].defaultAttempt;
      render();
      attemptInput.focus();
    } else if (preset === 'rolling') {
      state.jevEnabled = true;
      loadScene('taxi-conflict', { keepModifiers: true });
      attemptInput.value = SCENES['taxi-conflict'].defaultAttempt;
      state.phase = 'spinning';
      state.manualSpinHold = true;
      render();
      dice?.kick();
    } else if (preset === 'settled') {
      state.jevEnabled = true;
      loadScene('taxi-conflict', { keepModifiers: true });
      const o = outcomeOf(5);
      state.messages.push({
        role: 'user',
        text: SCENES['taxi-conflict'].defaultAttempt,
        badge: '한 끗 실패 5 · 운 +1',
        tier: 'near',
      });
      state.messages.push({
        role: 'npc',
        speaker: '다은',
        text: SCENES['taxi-conflict'].replyByOutcome.fail,
      });
      state.journey.push({
        num: 1,
        kind: 'conflict',
        summary: '급여 명세서를 내민다',
        face: 5,
        label: '한 끗 실패',
        tier: 'near',
      });
      state.luck = Math.min(MAX_LUCK, Math.max(2, state.luck));
      state.settledSummary = {
        kind: 'conflict',
        outcome: o,
        deltaText: `운 +1 (${state.luck}/${MAX_LUCK})`,
      };
      state.phase = 'settled';
      dice?.showFace(5);
      render();
    }
    return;
  }

  const faceBtn = e.target.closest('button[data-face-preset]');
  if (faceBtn) {
    const face = Number(faceBtn.dataset.facePreset);
    markActivePreset(faceBtn);
    clearTimers();
    state.manualSpinHold = false;
    state.jevEnabled = true;
    const sceneId = face === 1 ? 'alley-crisis' : 'taxi-conflict';
    loadScene(sceneId, { keepModifiers: true });
    attemptInput.value = SCENES[sceneId].defaultAttempt;

    const roll = computeRoll({
      forcedFace: face,
      luckArmed: state.luckArmed,
      cursed: state.cursed,
    });
    const outcome = outcomeOf(roll.face);
    state.lockedRoll = { ...roll, outcome, attempt: attemptInput.value };
    state.phase = 'locked';
    dice?.showFace(roll.face);
    if (roll.face === 12) retrigger(diceFlash, 'kind', 'crit');
    if (roll.face === 1) {
      retrigger(diceFlash, 'kind', 'fumble');
      retrigger(diceStageEl, 'shake', 'true');
    }
    render();
  }
});

swLuck.addEventListener('click', () => {
  if (state.luck === 0) state.luck = 2;
  state.luckArmed = !state.luckArmed;
  if (state.phase === 'idle') {
    loadScene('taxi-conflict', { keepModifiers: true });
  } else {
    render();
  }
});

swCurse.addEventListener('click', () => {
  state.cursed = !state.cursed;
  render();
});

swJev.addEventListener('click', () => {
  state.jevEnabled = !state.jevEnabled;
  if (!state.jevEnabled) {
    state.encounterKey = null;
    state.settledSummary = null;
    if (!state.lockedRoll) state.phase = 'idle';
    showToast('jev 꺼짐 · 인카운터 없이 수동 굴림만 동작해요');
  } else {
    const scene = SCENES[state.sceneId];
    if (scene.encounterKey && state.phase === 'idle') {
      state.encounterKey = scene.encounterKey;
      state.phase = 'encounter';
    }
  }
  render();
});

swNarrow.addEventListener('click', () => {
  state.narrowSim = !state.narrowSim;
  render();
  setTimeout(() => dice?.resize(), 60);
});

swReset.addEventListener('click', () => {
  state.jevEnabled = true;
  state.narrowSim = false;
  loadScene('taxi-conflict', { keepModifiers: false });
  markActivePreset(switcher.querySelector('button[data-preset="conflict"]'));
  showToast('장면 1(택시 안)부터 한 턴을 직접 굴려 보세요');
});

window.addEventListener('resize', () => dice?.resize());

// 초기 구동
loadScene('taxi-conflict');
mountDiceStage(diceStageEl, {
  theme: 'obsidian',
  initialFace: 9,
  callbacks: {
    onBounce(idx) {
      sound.hit([1, 0.5, 0.22][idx] ?? 0.2);
    },
    onSettle(face) {
      if (state.phase === 'settling') {
        diceVerdict.hidden = false;
        const o = outcomeOf(face);
        diceVerdict.dataset.tier = o.tier;
        diceVerdictNum.textContent = String(face);
        diceVerdictLabel.textContent = o.label;
      }
    },
  },
}).then((adapter) => {
  dice = adapter;
  dice.resize();
});
