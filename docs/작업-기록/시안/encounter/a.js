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

const shell = $('shell');
const chatAvatar = $('chat-avatar');
const chatTitle = $('chat-title');
const chatSub = $('chat-sub');
const chatBody = $('chat-body');
const zetaSuggestList = $('zeta-suggest-list');
const attemptInput = $('attempt-input');
const composerBox = $('composer-box');
const chatDiceBtn = $('chat-dice-btn');
const chatDiceIcon = $('chat-dice-icon');
const chatDiceLabel = $('chat-dice-label');
const sendBtn = $('send-btn');
const composerNotice = $('composer-notice');
const composerWarn = $('composer-warn');
const lockedBar = $('locked-bar');
const lockedPill = $('locked-pill');
const lockedDesc = $('locked-desc');

const inlineBar = $('inline-bar');
const inlineDot = $('inline-dot');
const inlineTitle = $('inline-title');
const inlineSub = $('inline-sub');
const inlineLuckBtn = $('inline-luck-btn');
const inlineSkipBtn = $('inline-skip-btn');
const inlineChips = $('inline-chips');

const luckToggle = $('luck-toggle');
const luckOrbs = $('luck-orbs');
const luckCta = $('luck-cta');
const curseTag = $('curse-tag');
const jevIndicator = $('jev-indicator');
const jevText = $('jev-text');

const encCard = $('enc-card');
const encKindDot = $('enc-kind-dot');
const encKindName = $('enc-kind-name');
const encDismiss = $('enc-dismiss');
const encTitle = $('enc-title');
const encPrompt = $('enc-prompt');
const modifierBanner = $('modifier-banner');
const encChipsWrap = $('enc-chips-wrap');
const encChips = $('enc-chips');
const encResultBox = $('enc-result-box');
const encResultNum = $('enc-result-num');
const encResultLabel = $('enc-result-label');
const encResultSub = $('enc-result-sub');
const encResultMeta = $('enc-result-meta');
const encSettledBox = $('enc-settled-box');
const encSettledBadge = $('enc-settled-badge');
const encSettledDelta = $('enc-settled-delta');
const encSettledCopy = $('enc-settled-copy');
const encOkBtn = $('enc-ok-btn');

const quietPulse = $('quiet-pulse');
const quietPulseText = $('quiet-pulse-text');

const diceDock = $('dice-dock');
const diceFlash = $('dice-flash');
const diceStageEl = $('dice-stage');
const diceVerdict = $('dice-verdict');
const diceVerdictNum = $('dice-verdict-num');
const diceVerdictLabel = $('dice-verdict-label');
const dicePad = $('dice-pad');
const diceDockState = $('dice-dock-state');
const diceDockHint = $('dice-dock-hint');

const journeyToggle = $('journey-toggle');
const journeyCount = $('journey-count');
const journeyList = $('journey-list');

const switcher = $('switcher');
const switcherCollapse = $('switcher-collapse');
const swLuck = $('sw-luck');
const swCurse = $('sw-curse');
const swJev = $('sw-jev');
const swNarrow = $('sw-narrow');
const swReset = $('sw-reset');
const toastEl = $('toast');

chatDiceIcon.innerHTML = svgDiceIcon();

const sound = createEncounterSound();
let dice = null;

// 앱 상태
const state = {
  sceneId: 'taxi-conflict',
  messages: [],
  journey: [],
  // phase: idle | analyzing | encounter | spinning | settling | locked | waitingReply | settled
  phase: 'encounter',
  encounterKey: 'conflict',
  luck: 2,
  luckArmed: false,
  cursed: false,
  jevEnabled: true,
  narrowSim: false,
  lockedRoll: null, // { face, dice, mode, modifierNote, luckSpent, curseCleared, outcome, attempt }
  settledSummary: null, // { kind, outcome, deltaText, deltaKind }
  presses: 0,
  manualSpinHold: false,
};

let settleTimer = null;
let replyTimer = null;
let analyzeTimer = null;
let toastTimer = null;
let resultAt = -Infinity;
let lastPresetBtn = null;

function isNarrowLayout() {
  return state.narrowSim || window.innerWidth <= 980;
}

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
  composerWarn.hidden = true;

  if (state.jevEnabled && scene.encounterKey) {
    state.encounterKey = scene.encounterKey;
    state.phase = 'encounter';
    setEncounterTheme(scene.encounterKey);
  } else {
    state.encounterKey = null;
    state.phase = 'idle';
  }
  dice?.showFace(9);
  render();
}

function renderMessages() {
  const scene = SCENES[state.sceneId];
  chatAvatar.textContent = scene.roomTitle.slice(0, 1);
  chatTitle.textContent = scene.roomTitle;
  chatSub.textContent = scene.roomSub;

  chatBody.innerHTML = '';
  state.messages.forEach((m, idx) => {
    const wrap = document.createElement('div');
    wrap.className = 'msg-wrap ' + m.role;

    if (m.role === 'npc') {
      const sp = document.createElement('div');
      sp.className = 'msg-speaker';
      sp.textContent = m.speaker || scene.speaker;
      wrap.appendChild(sp);
    }

    const bubble = document.createElement('article');
    bubble.className = 'msg ' + m.role;
    bubble.innerHTML = formatChatText(m.text);

    if (m.badge) {
      const badge = document.createElement('div');
      badge.className = 'msg-badge';
      if (m.tier) badge.dataset.tier = m.tier;
      badge.textContent = m.badge;
      bubble.appendChild(badge);
    }

    wrap.appendChild(bubble);

    if (m.role === 'npc' && idx === state.messages.length - 1 && state.phase !== 'waitingReply') {
      const tools = document.createElement('div');
      tools.className = 'msg-zeta-tools';
      const regen = document.createElement('button');
      regen.type = 'button';
      regen.className = 'msg-tool-btn';
      regen.textContent = '다시 받기';
      regen.addEventListener('click', () => triggerReanalyze());

      const edit = document.createElement('button');
      edit.type = 'button';
      edit.className = 'msg-tool-btn';
      edit.textContent = '수정';
      edit.addEventListener('click', () => showToast('제타의 답변 수정 기능을 그대로 쓸 수 있어요'));

      tools.append(regen, edit);
      wrap.appendChild(tools);
    }

    chatBody.appendChild(wrap);
  });

  if (state.phase === 'waitingReply') {
    const wrap = document.createElement('div');
    wrap.className = 'msg-wrap npc';
    const sp = document.createElement('div');
    sp.className = 'msg-speaker';
    sp.textContent = scene.speaker;
    const tb = document.createElement('div');
    tb.className = 'typing-bubble';
    tb.innerHTML = '<span></span><span></span><span></span>';
    wrap.append(sp, tb);
    chatBody.appendChild(wrap);
  }

  chatBody.scrollTop = chatBody.scrollHeight;
}

function renderSuggestions() {
  const scene = SCENES[state.sceneId];
  zetaSuggestList.innerHTML = '';
  scene.suggestions.forEach((text) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'suggest-btn';
    btn.textContent = text.replace(/\*/g, '');
    btn.addEventListener('click', () => {
      if (state.lockedRoll) {
        showToast('결과가 잠겨 있어요. 지금 내용으로 보내 주세요');
        return;
      }
      attemptInput.value = text;
      composerWarn.hidden = true;
      attemptInput.focus();
      renderComposerAndDock();
    });
    zetaSuggestList.appendChild(btn);
  });
}

function renderResources() {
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
  luckCta.textContent = state.luckArmed ? '걸림' : state.luck > 0 ? '걸기' : '없음';

  curseTag.hidden = !state.cursed;
  diceDock.dataset.cursed = String(state.cursed);

  jevIndicator.dataset.on = String(state.jevEnabled);
  jevText.textContent = state.jevEnabled ? '자동 감지 켜짐' : '수동 모드 (jev 꺼짐)';

  // 상태 전환기 토글 동기화
  swLuck.setAttribute('aria-pressed', String(state.luckArmed));
  swCurse.setAttribute('aria-pressed', String(state.cursed));
  swJev.setAttribute('aria-pressed', String(state.jevEnabled));
  swNarrow.setAttribute('aria-pressed', String(state.narrowSim));
}

function getModifierBannerInfo() {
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

function renderEncounterCard() {
  const enc = state.encounterKey ? ENCOUNTERS[state.encounterKey] : null;
  if (enc) setEncounterTheme(enc.key);

  quietPulse.hidden = true;
  encCard.hidden = true;
  encChipsWrap.hidden = true;
  encResultBox.hidden = true;
  encSettledBox.hidden = true;
  modifierBanner.hidden = true;

  if (state.phase === 'analyzing') {
    quietPulse.hidden = false;
    quietPulseText.textContent = '장면을 살피고 있어요';
    return;
  }

  if (state.phase === 'waitingReply') {
    quietPulse.hidden = false;
    quietPulseText.textContent = '캐릭터의 반응을 지켜보고 있어요';
    return;
  }

  if (state.phase === 'idle') {
    return;
  }

  if (state.phase === 'settled' && state.settledSummary) {
    const s = state.settledSummary;
    const sEnc = ENCOUNTERS[s.kind] || ENCOUNTERS.conflict;
    setEncounterTheme(sEnc.key);
    encCard.hidden = false;
    encKindDot.style.background = sEnc.color;
    encKindName.textContent = sEnc.name + ' 결과';
    encDismiss.hidden = true;
    encTitle.textContent = '결과가 이어졌어요';
    encPrompt.textContent = '이 방의 여정 기록에 남겼어요.';
    encSettledBox.hidden = false;
    encSettledBadge.textContent = `${s.outcome.label} ${s.outcome.face}`;
    if (s.deltaText) {
      encSettledDelta.hidden = false;
      encSettledDelta.textContent = s.deltaText;
      encSettledDelta.dataset.kind = s.deltaKind || 'luck';
    } else {
      encSettledDelta.hidden = true;
    }
    encSettledCopy.textContent = s.outcome.settledCopy;
    return;
  }

  // encounter, spinning, settling, locked
  if (enc) {
    encCard.hidden = false;
    encKindDot.style.background = enc.color;
    encKindName.textContent = enc.name;
    encDismiss.hidden = state.phase === 'locked' || state.phase === 'spinning' || state.phase === 'settling';
    encTitle.textContent = enc.title;
    encPrompt.textContent = enc.prompt;
  } else if (state.phase === 'locked' && state.lockedRoll) {
    // 수동 굴림으로 잠겼을 때도 결과 요약을 보여 준다
    setEncounterTheme('opportunity');
    encCard.hidden = false;
    encKindDot.style.background = '#7C5CFF';
    encKindName.textContent = '직접 굴림';
    encDismiss.hidden = true;
    encTitle.textContent = '주사위 결과가 나왔어요';
    encPrompt.textContent = '결과는 메시지를 보낼 때까지 유지돼요.';
  }

  if (state.phase === 'encounter') {
    const mod = getModifierBannerInfo();
    if (mod) {
      modifierBanner.hidden = false;
      modifierBanner.dataset.kind = mod.kind;
      modifierBanner.textContent = mod.text;
    }
    if (enc) {
      encChipsWrap.hidden = false;
      encChips.innerHTML = '';
      enc.chips.forEach((chip) => {
        const b = document.createElement('button');
        b.type = 'button';
        b.className = 'dir-chip';
        b.textContent = chip.label;
        b.addEventListener('click', () => {
          attemptInput.value = chip.draft;
          composerWarn.hidden = true;
          attemptInput.focus();
          renderComposerAndDock();
        });
        encChips.appendChild(b);
      });
    }
  } else if (state.phase === 'locked' && state.lockedRoll) {
    const r = state.lockedRoll;
    encResultBox.hidden = false;
    encResultBox.dataset.tier = r.outcome.tier;
    encResultNum.textContent = String(r.face);
    encResultLabel.textContent = r.outcome.label;
    encResultSub.textContent = r.outcome.pendingHint;
    if (r.modifierNote) {
      encResultMeta.hidden = false;
      encResultMeta.textContent = r.modifierNote;
    } else {
      encResultMeta.hidden = true;
    }
  }
}

function renderInlineBar() {
  const show = isNarrowLayout() && state.phase !== 'idle' && state.phase !== 'waitingReply';
  inlineBar.hidden = !show;
  if (!show) return;

  const enc = state.encounterKey ? ENCOUNTERS[state.encounterKey] : ENCOUNTERS.opportunity;
  inlineDot.style.background = enc.color;
  inlineChips.innerHTML = '';

  if (state.phase === 'analyzing') {
    inlineTitle.textContent = '장면을 살피고 있어요';
    inlineSub.textContent = '';
    inlineLuckBtn.hidden = true;
    inlineSkipBtn.hidden = true;
    return;
  }

  if (state.phase === 'settled' && state.settledSummary) {
    inlineTitle.textContent = `${state.settledSummary.outcome.label} ${state.settledSummary.outcome.face}`;
    inlineSub.textContent = state.settledSummary.outcome.settledCopy;
    inlineLuckBtn.hidden = true;
    inlineSkipBtn.hidden = false;
    inlineSkipBtn.textContent = '닫기';
    return;
  }

  if (state.phase === 'locked' && state.lockedRoll) {
    inlineTitle.textContent = `${state.lockedRoll.outcome.label} ${state.lockedRoll.face}`;
    inlineSub.textContent = state.lockedRoll.outcome.pendingHint;
    inlineLuckBtn.hidden = true;
    inlineSkipBtn.hidden = true;
    return;
  }

  inlineTitle.textContent = `${enc.name} · ${enc.title}`;
  const mod = getModifierBannerInfo();
  inlineSub.textContent = mod ? mod.text : enc.prompt;
  inlineLuckBtn.hidden = false;
  inlineLuckBtn.setAttribute('aria-pressed', String(state.luckArmed));
  inlineLuckBtn.textContent = state.luckArmed ? `운 걸림 (${state.luck})` : `운 걸기 (${state.luck})`;
  inlineLuckBtn.disabled = state.luck <= 0 && !state.luckArmed;
  inlineSkipBtn.hidden = false;
  inlineSkipBtn.textContent = '넘기기';

  if (state.encounterKey && state.phase === 'encounter') {
    enc.chips.forEach((chip) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'dir-chip';
      b.textContent = chip.label;
      b.addEventListener('click', () => {
        attemptInput.value = chip.draft;
        composerWarn.hidden = true;
        attemptInput.focus();
        renderComposerAndDock();
      });
      inlineChips.appendChild(b);
    });
  }
}

function renderComposerAndDock() {
  const enc = state.encounterKey ? ENCOUNTERS[state.encounterKey] : null;
  const hasAttempt = attemptInput.value.trim().length >= MIN_ATTEMPT_LEN;

  attemptInput.placeholder = enc && state.phase === 'encounter' ? enc.placeholder : '메시지를 입력해 주세요';

  // 입력창 옆 주사위 버튼
  chatDiceBtn.dataset.enc = String(Boolean(enc && state.phase === 'encounter'));
  chatDiceBtn.dataset.locked = String(Boolean(state.lockedRoll));
  if (state.lockedRoll) {
    chatDiceLabel.textContent = `${state.lockedRoll.face} 잠김`;
  } else if (state.phase === 'spinning' || state.phase === 'settling') {
    chatDiceLabel.textContent = '굴리는 중';
  } else {
    chatDiceLabel.textContent = '굴리기';
  }

  // 잠금 미리보기 바
  if (state.lockedRoll) {
    lockedBar.hidden = false;
    lockedBar.dataset.tier = state.lockedRoll.outcome.tier;
    lockedPill.textContent = `${state.lockedRoll.outcome.label} ${state.lockedRoll.face}`;
    lockedDesc.textContent = `${state.lockedRoll.outcome.pendingHint} · 변경할 수 없어요`;
    sendBtn.dataset.ready = 'true';
    sendBtn.textContent = '결과 담아 보내기';
    composerNotice.textContent = '보내면 결과가 이야기에 반영돼요';
  } else {
    lockedBar.hidden = true;
    sendBtn.dataset.ready = 'false';
    sendBtn.textContent = '보내기';
    composerNotice.textContent =
      enc && state.phase === 'encounter'
        ? '굴리지 않고 그냥 보내도 돼요'
        : '메시지는 직접 눌러 보내요';
  }

  // 오른쪽 주사위 판 크기와 안내
  const isActive =
    state.phase === 'encounter' ||
    state.phase === 'spinning' ||
    state.phase === 'settling' ||
    state.phase === 'locked';
  const prevMode = diceDock.dataset.mode;
  const nextMode = isActive ? 'active' : 'compact';
  diceDock.dataset.mode = nextMode;
  if (prevMode !== nextMode && dice) {
    dice.resize();
    setTimeout(() => dice?.resize(), 240);
  }

  if (state.phase === 'spinning') {
    diceVerdict.hidden = true;
    diceDockState.textContent = '굴리는 중';
    diceDockHint.textContent = state.manualSpinHold
      ? '주사위를 한 번 더 누르면 결과가 나와요'
      : '손을 떼면 결과가 나와요';
  } else if (state.phase === 'settling') {
    diceVerdict.hidden = true;
    diceDockState.textContent = '멈추는 중';
    diceDockHint.textContent = '잠시만 기다려 주세요';
  } else if (state.phase === 'locked' && state.lockedRoll) {
    diceVerdict.hidden = false;
    diceVerdict.dataset.tier = state.lockedRoll.outcome.tier;
    diceVerdictNum.textContent = String(state.lockedRoll.face);
    diceVerdictLabel.textContent = state.lockedRoll.outcome.label;
    diceDockState.textContent = `${state.lockedRoll.face} · ${state.lockedRoll.outcome.label}`;
    diceDockHint.textContent = '메시지를 보낼 때까지 유지돼요';
  } else if (state.phase === 'encounter') {
    diceVerdict.hidden = true;
    diceDockState.textContent = hasAttempt ? '주사위를 굴려 볼까요?' : '먼저 시도를 적어 주세요';
    diceDockHint.textContent = hasAttempt
      ? '눌러서 굴려요 · 여러 번 눌러도 돼요'
      : '입력창에 행동을 적거나 추천 답변을 골라 주세요';
  } else {
    diceVerdict.hidden = true;
    diceDockState.textContent = state.cursed ? '액운이 붙어 있어요' : '언제든 굴릴 수 있어요';
    diceDockHint.textContent = state.cursed
      ? '다음 굴림은 둘 중 낮은 눈을 써요'
      : '평소에는 조용히 기다려요';
  }
}

function renderJourney() {
  const count = state.journey.length;
  journeyCount.textContent = count > 0 ? `기록 ${count}건` : '기록 없음';
  journeyList.innerHTML = '';

  if (count === 0) {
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

function render() {
  shell.dataset.narrow = String(state.narrowSim);
  renderMessages();
  renderSuggestions();
  renderResources();
  renderEncounterCard();
  renderInlineBar();
  renderComposerAndDock();
  renderJourney();
}

// ── 굴림 동작 (연타 지원 + 좁은 창 폴백) ──
function commitRoll(forcedFace = null) {
  clearTimeout(settleTimer);
  state.manualSpinHold = false;
  state.phase = 'settling';
  renderComposerAndDock();

  const roll = computeRoll({
    forcedFace,
    luckArmed: state.luckArmed,
    cursed: state.cursed,
  });
  const outcome = outcomeOf(roll.face);
  const lockedPayload = {
    ...roll,
    outcome,
    attempt: attemptInput.value.trim(),
  };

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

  if (isNarrowLayout() || !dice) {
    setTimeout(finalize, 460);
    return;
  }

  dice.settle(roll.face).then((res) => {
    if (res && res.cancelled) return;
    if (state.phase === 'settling') {
      finalize();
    }
  });
}

function pressDice() {
  sound.unlock();
  if (performance.now() - resultAt < AFTER_RESULT_QUIET_MS) return;

  if (state.phase === 'waitingReply' || state.phase === 'analyzing') return;

  if (state.lockedRoll) {
    retrigger(composerBox, 'nudge', 'true');
    showToast('이미 굴린 결과가 잠겨 있어요. 메시지를 보내 주세요');
    return;
  }

  // 상태 전환기의 "굴리는 중"에서 클릭하면 바로 결과를 멈춘다
  if (state.manualSpinHold && state.phase === 'spinning') {
    commitRoll();
    return;
  }

  const text = attemptInput.value.trim();
  if (text.length < MIN_ATTEMPT_LEN) {
    composerWarn.textContent = '먼저 어떻게 할지 한 줄 적어 주세요';
    composerWarn.hidden = false;
    retrigger(composerBox, 'nudge', 'true');
    attemptInput.focus();
    return;
  }

  composerWarn.hidden = true;

  if (state.phase === 'settled') {
    state.settledSummary = null;
  }

  // 좁은 창(오른쪽 3D 숨김)이면 바로 굴려 결과 표시
  if (isNarrowLayout() || !dice) {
    state.phase = 'spinning';
    sound.chatter(1);
    renderComposerAndDock();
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
  renderComposerAndDock();
}

// ── 전송 동작 (유저가 직접 보냄) ──
function handleSend() {
  if (state.phase === 'spinning' || state.phase === 'settling' || state.phase === 'waitingReply') return;
  const text = attemptInput.value.trim();
  if (!text) {
    composerWarn.textContent = '보낼 메시지를 적어 주세요';
    composerWarn.hidden = false;
    attemptInput.focus();
    return;
  }
  composerWarn.hidden = true;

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

    // 보내는 순간 운/액운 규칙 적용
    let deltaText = '';
    let deltaKind = 'luck';
    if (rolled.luckSpent) {
      state.luck = Math.max(0, state.luck - 1);
    }
    if (rolled.curseCleared) {
      state.cursed = false;
    }
    if (o.luckDelta > 0) {
      const before = state.luck;
      state.luck = Math.min(MAX_LUCK, state.luck + o.luckDelta);
      deltaText = state.luck > before ? `운 +1 (${state.luck}/${MAX_LUCK})` : `운 가득 참 (${MAX_LUCK}/${MAX_LUCK})`;
      deltaKind = 'luck';
    }
    if (o.curseGrant) {
      state.cursed = true;
      deltaText = '액운 붙음';
      deltaKind = 'curse';
    }
    state.luckArmed = false;

    const encKind = state.encounterKey || 'opportunity';
    const summaryText = extractAttemptSummary(text);
    state.lockedRoll = null;
    attemptInput.value = '';
    state.phase = 'waitingReply';
    render();

    replyTimer = setTimeout(() => {
      const reply = pickReplyForOutcome(scene, o);
      state.messages.push({
        role: 'npc',
        speaker: scene.speaker,
        text: reply,
      });
      state.journey.push({
        num: state.journey.length + 1,
        kind: encKind,
        summary: summaryText,
        face: o.face,
        label: o.label,
        tier: o.tier,
      });
      state.settledSummary = { kind: encKind, outcome: o, deltaText, deltaKind };
      state.phase = 'settled';
      render();
    }, 850);
  } else {
    // 인카운터를 무시하고 그냥 보내기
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

function dismissEncounter() {
  if (state.lockedRoll) return;
  state.encounterKey = null;
  state.settledSummary = null;
  state.phase = 'idle';
  render();
  showToast('이번 인카운터는 넘겼어요');
}

function triggerReanalyze() {
  if (!state.jevEnabled) {
    showToast('jev 자동 감지가 꺼져 있어 수동 모드로 유지돼요');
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
}

function toggleLuckArm() {
  if (state.luck <= 0 && !state.luckArmed) {
    showToast('남은 운이 없어요');
    return;
  }
  if (state.lockedRoll || state.phase === 'spinning' || state.phase === 'settling') return;
  state.luckArmed = !state.luckArmed;
  render();
}

// ── 이벤트 연결 ──
attemptInput.addEventListener('input', () => {
  if (attemptInput.value.trim().length >= MIN_ATTEMPT_LEN) {
    composerWarn.hidden = true;
  }
  renderComposerAndDock();
});

attemptInput.addEventListener('keydown', (e) => {
  if (e.key === 'Enter' && !e.shiftKey) {
    e.preventDefault();
    handleSend();
  }
});

chatDiceBtn.addEventListener('click', pressDice);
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
luckToggle.addEventListener('click', toggleLuckArm);
inlineLuckBtn.addEventListener('click', toggleLuckArm);
encDismiss.addEventListener('click', dismissEncounter);
inlineSkipBtn.addEventListener('click', dismissEncounter);
encOkBtn.addEventListener('click', () => {
  state.settledSummary = null;
  state.encounterKey = null;
  state.phase = 'idle';
  render();
});

journeyToggle.addEventListener('click', () => {
  const expanded = journeyToggle.getAttribute('aria-expanded') === 'true';
  journeyToggle.setAttribute('aria-expanded', String(!expanded));
  journeyList.hidden = expanded;
});

// ── 시안 바깥 상태 전환기 ──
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
        deltaKind: 'luck',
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
    state.lockedRoll = {
      ...roll,
      outcome,
      attempt: attemptInput.value,
    };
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
  if (!state.narrowSim) {
    setTimeout(() => dice?.resize(), 60);
  }
});

swReset.addEventListener('click', () => {
  state.jevEnabled = true;
  state.narrowSim = false;
  loadScene('taxi-conflict', { keepModifiers: false });
  const conflictBtn = switcher.querySelector('button[data-preset="conflict"]');
  markActivePreset(conflictBtn);
  showToast('장면 1(택시 안)부터 한 턴을 직접 굴려 보세요');
});

window.addEventListener('resize', () => {
  renderInlineBar();
  dice?.resize();
});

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
