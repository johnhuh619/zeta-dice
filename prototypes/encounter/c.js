import {
  ENCOUNTERS,
  MAX_LUCK,
  MIN_ATTEMPT_LEN,
  SCENES,
  computeRoll,
  createSynthSound,
  escapeHtml,
  formatChatText,
  mountDiceStage,
  outcomeOf,
  parseStoryBlocks,
  pickReplyForOutcome,
  svgBadgeSymbols,
  svgCloseIcon,
  svgDiceIcon,
  svgKindEmblem,
  svgPentagonDot,
  svgSkipIcon,
} from './shared-c.js';

const SETTLE_AFTER_MS = 320;
const AFTER_RESULT_QUIET_MS = 400;

const FX_DURATIONS = {
  tactical: 1150,
  cutin: 1050,
  novel: 1250,
};

const $ = (id) => document.getElementById(id);

const shell = $('shell');
const chatAvatar = $('chat-avatar');
const chatTitle = $('chat-title');
const chatSub = $('chat-sub');
const chatBody = $('chat-body');
const zetaSuggestList = $('zeta-suggest-list');
const dirChipsRow = $('dir-chips-row');
const lockedBar = $('locked-bar');
const lockedNum = $('locked-num');
const lockedGrade = $('locked-grade');
const lockedSyms = $('locked-syms');
const attemptInput = $('attempt-input');
const composerBox = $('composer-box');
const chatDiceBtn = $('chat-dice-btn');
const chatDiceIcon = $('chat-dice-icon');
const chatDiceNum = $('chat-dice-num');
const sendBtn = $('send-btn');
const composerWarn = $('composer-warn');

const narrowBar = $('narrow-bar');
const narrowEmblem = $('narrow-emblem');
const narrowLabel = $('narrow-label');
const narrowNum = $('narrow-num');
const narrowLuckBtn = $('narrow-luck-btn');
const narrowDismissBtn = $('narrow-dismiss-btn');

const luckToggle = $('luck-toggle');
const curseSigil = $('curse-sigil');
const cancelSigil = $('cancel-sigil');
const autoDot = $('auto-dot');

const encWordPill = $('enc-word-pill');
const encEmblem = $('enc-emblem');
const encWord = $('enc-word');
const encDismiss = $('enc-dismiss');

const rollReadout = $('roll-readout');
const rollNum = $('roll-num');
const rollGrade = $('roll-grade');
const rollPair = $('roll-pair');
const rollEmber = $('roll-ember');

const diceDock = $('dice-dock');
const diceFlash = $('dice-flash');
const diceStageEl = $('dice-stage');
const dicePad = $('dice-pad');
const firstTip = $('first-tip');
const journeyDots = $('journey-dots');

const fxStage = $('fx-stage');
const vnOverlay = $('vn-overlay');
const vnBackdrop = $('vn-backdrop');
const vnBox = $('vn-box');
const vnStampBadge = $('vn-stamp-badge');
const vnStampNum = $('vn-stamp-num');
const vnStampGrade = $('vn-stamp-grade');
const vnStampSyms = $('vn-stamp-syms');
const vnPips = $('vn-pips');
const vnSkipBtn = $('vn-skip-btn');
const vnCutStamp = $('vn-cut-stamp');
const vnBigSeal = $('vn-big-seal');
const vnBigNum = $('vn-big-num');
const vnBigGrade = $('vn-big-grade');
const vnCutBlock = $('vn-cut-block');
const vnSpeaker = $('vn-speaker');
const vnText = $('vn-text');
const vnNextArrow = $('vn-next-arrow');

const switcher = $('switcher');
const switcherCollapse = $('switcher-collapse');
const swLuck = $('sw-luck');
const swCurse = $('sw-curse');
const swAutoOff = $('sw-auto-off');
const swNarrow = $('sw-narrow');
const swReduced = $('sw-reduced');
const swSound = $('sw-sound');
const swFullTurn = $('sw-full-turn');
const toastEl = $('toast');

// 정적 아이콘 주입
chatDiceIcon.innerHTML = svgDiceIcon();
encDismiss.innerHTML = svgCloseIcon();
narrowDismissBtn.innerHTML = svgCloseIcon();
vnSkipBtn.innerHTML = svgSkipIcon();

const sound = createSynthSound();
let dice = null;

const prefersReduced =
  typeof window !== 'undefined' &&
  window.matchMedia &&
  window.matchMedia('(prefers-reduced-motion: reduce)').matches;

const state = {
  sceneId: 'taxi-conflict',
  messages: [],
  journey: [],
  // phase: idle | analyzing | encounter | spinning | settling | locked | waitingReply | replaying | settled
  phase: 'encounter',
  encounterKey: 'conflict',
  fxStyle: 'novel', // tactical | cutin | novel | none
  replayMode: 'inline', // inline | vn | none
  fxActive: false,
  luck: 2,
  luckArmed: false,
  cursed: false,
  autoDetect: true,
  narrowSim: false,
  reducedMotion: Boolean(prefersReduced),
  soundOn: false,
  firstTipDismissed: false,
  lockedRoll: null, // { face, dice, mode, luckSpent, curseCleared, outcome, attempt }
  settledInfo: null, // { kind, outcome, rollMeta, gainedLuckIdx, woundCurse, addedJourneyIdx }
  replay: null, // { speaker, rawText, blocks, step, outcome, rollMeta, encKind, pendingSettlement }
  presses: 0,
  manualSpinHold: false,
};

let settleTimer = null;
let replyTimer = null;
let analyzeTimer = null;
let fxTimer = null;
let replayTimer = null;
let toastTimer = null;
let fxGuardUntil = 0;
let resultAt = -Infinity;
let lastPresetBtn = switcher.querySelector('button[data-preset="conflict"]');

function isNarrowLayout() {
  // 여백 260px 미만 = 480 + 260*2 = 1000px 미만
  return state.narrowSim || window.innerWidth < 1000;
}

function showToast(msg) {
  toastEl.textContent = msg;
  toastEl.hidden = false;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    toastEl.hidden = true;
  }, 2200);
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
  root.style.setProperty('--enc-glow', enc.glow);
}

function clearTimers() {
  clearTimeout(settleTimer);
  clearTimeout(replyTimer);
  clearTimeout(analyzeTimer);
  clearTimeout(replayTimer);
}

// ── 인카운터 등장 연출 ──
function stopEntranceFx() {
  clearTimeout(fxTimer);
  fxTimer = null;
  if (!state.fxActive) return;
  state.fxActive = false;
  fxStage.dataset.active = 'false';
  fxStage.setAttribute('aria-hidden', 'true');
}

function playEntranceFx(kind) {
  stopEntranceFx();
  const enc = ENCOUNTERS[kind];
  if (!enc) return;
  setEncounterTheme(enc.key);

  if (state.reducedMotion || state.fxStyle === 'none') {
    return;
  }

  // 연출 문양과 낱말 채우기
  for (const el of fxStage.querySelectorAll('[data-fx-emblem]')) {
    el.innerHTML = svgKindEmblem(enc.key, 22);
  }
  for (const el of fxStage.querySelectorAll('[data-fx-word]')) {
    el.textContent = enc.name;
  }
  for (const el of fxStage.querySelectorAll('[data-fx-en]')) {
    el.textContent = enc.enTag;
  }

  fxStage.dataset.style = state.fxStyle;
  fxStage.dataset.kind = enc.key;
  fxStage.dataset.narrow = String(isNarrowLayout());
  fxStage.dataset.active = 'false';
  void fxStage.offsetWidth;
  fxStage.dataset.active = 'true';
  fxStage.setAttribute('aria-hidden', 'false');

  state.fxActive = true;
  fxGuardUntil = performance.now() + 90;
  sound.encounter(state.fxStyle, enc.key);

  const dur = FX_DURATIONS[state.fxStyle] || 1150;
  fxTimer = setTimeout(() => {
    stopEntranceFx();
  }, dur);
}

// ── 장면 로드 ──
function loadScene(sceneId, { keepModifiers = false, playFx = false } = {}) {
  clearTimers();
  stopEntranceFx();
  const scene = SCENES[sceneId] || SCENES['taxi-conflict'];
  state.sceneId = scene.id;
  state.messages = scene.messages.map((m) => ({ ...m }));
  state.journey = scene.initialLog.map((item) => ({ ...item }));
  state.lockedRoll = null;
  state.settledInfo = null;
  state.replay = null;
  state.presses = 0;
  state.manualSpinHold = false;

  if (!keepModifiers) {
    state.luck = 2;
    state.luckArmed = false;
    state.cursed = false;
  }

  attemptInput.value = '';
  composerWarn.hidden = true;
  vnOverlay.hidden = true;
  diceDock.dataset.curseWind = 'false';

  if (state.autoDetect && scene.encounterKey) {
    state.encounterKey = scene.encounterKey;
    state.phase = 'encounter';
    setEncounterTheme(scene.encounterKey);
  } else {
    state.encounterKey = null;
    state.phase = 'idle';
  }

  dice?.showFace(9);
  render();

  if (playFx && state.encounterKey) {
    playEntranceFx(state.encounterKey);
  }
}

// ── 채팅 렌더링 ──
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

    if (m.rollMeta) {
      const badge = document.createElement('div');
      badge.className = 'msg-badge';
      badge.dataset.tier = m.rollMeta.tier;
      const syms = svgBadgeSymbols(m.rollMeta);
      badge.innerHTML = `<span>${m.rollMeta.face} ${escapeHtml(m.rollMeta.label)}</span>${
        syms ? `<span class="msg-badge-syms">${syms}</span>` : ''
      }`;
      bubble.appendChild(badge);
    }

    wrap.appendChild(bubble);

    const isLastNpc =
      m.role === 'npc' &&
      idx === state.messages.length - 1 &&
      state.phase !== 'waitingReply' &&
      state.phase !== 'replaying';

    if (isLastNpc) {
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

  // 제자리 재생 중: 채팅 칸 안에 블록 하나씩 나타나는 말풍선
  if (state.phase === 'replaying' && state.replay && state.replayMode === 'inline') {
    chatBody.appendChild(buildInlineReplayElement(state.replay));
  }

  chatBody.scrollTop = chatBody.scrollHeight;
}

function buildInlineReplayElement(rep) {
  const wrap = document.createElement('div');
  wrap.className = 'msg-wrap npc';

  const sp = document.createElement('div');
  sp.className = 'msg-speaker';
  sp.textContent = rep.speaker;
  wrap.appendChild(sp);

  const card = document.createElement('article');
  card.className = 'replay-bubble';
  card.dataset.tier = rep.outcome.tier;
  card.setAttribute('role', 'button');
  card.setAttribute('tabindex', '0');
  card.setAttribute('aria-label', '다음 블록 보기');

  // 헤더: 결과 도장 + 진행 점 + 건너뛰기 기호
  const head = document.createElement('div');
  head.className = 'replay-bubble-head';

  const syms = svgBadgeSymbols(rep.rollMeta);
  const stampPill = document.createElement('div');
  stampPill.className = 'replay-stamp-pill';
  stampPill.innerHTML = `<span class="replay-stamp-num">${rep.outcome.face}</span><span class="replay-stamp-grade">${escapeHtml(
    rep.outcome.label
  )}</span>${syms ? `<span class="msg-badge-syms">${syms}</span>` : ''}`;

  const controls = document.createElement('div');
  controls.className = 'replay-controls';

  const pips = document.createElement('div');
  pips.className = 'replay-pips';
  const totalSteps = rep.blocks.length;
  for (let i = 1; i <= totalSteps; i++) {
    const pip = document.createElement('span');
    pip.className = 'replay-pip';
    if (i < rep.step) pip.classList.add('done');
    else if (i === rep.step) pip.classList.add('current');
    pips.appendChild(pip);
  }

  const skipBtn = document.createElement('button');
  skipBtn.type = 'button';
  skipBtn.className = 'replay-skip-btn';
  skipBtn.setAttribute('aria-label', '건너뛰기');
  skipBtn.dataset.tip = '한 번에 보기';
  skipBtn.innerHTML = svgSkipIcon();
  skipBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    finishReplay();
  });

  controls.append(pips, skipBtn);
  head.append(stampPill, controls);
  card.appendChild(head);

  if (rep.step === 0) {
    // 첫 컷: 큰 눈 숫자와 등급 이름이 도장처럼 찍힘
    const hero = document.createElement('div');
    hero.className = 'replay-stamp-hero';
    hero.innerHTML = `<span class="replay-stamp-hero-num">${rep.outcome.face}</span><span class="replay-stamp-hero-grade">${escapeHtml(
      rep.outcome.label
    )}</span>`;
    card.appendChild(hero);
  } else {
    const blocksWrap = document.createElement('div');
    blocksWrap.className = 'replay-blocks';
    const visibleBlocks = rep.blocks.slice(0, rep.step);
    visibleBlocks.forEach((blk) => {
      const p = document.createElement('div');
      p.className = `replay-block-item ${blk.type}`;
      if (blk.type === 'dialogue' && blk.speaker && blk.speaker !== rep.speaker) {
        p.innerHTML = `<span class="inline-speaker">${escapeHtml(blk.speaker)}</span>${escapeHtml(blk.text)}`;
      } else {
        p.textContent = blk.text;
      }
      blocksWrap.appendChild(p);
    });
    card.appendChild(blocksWrap);

    const cue = document.createElement('div');
    cue.className = 'replay-next-cue';
    cue.textContent = '▾';
    card.appendChild(cue);
  }

  if (!state.reducedMotion && rep.autoMs > 0) {
    const line = document.createElement('div');
    line.className = 'replay-progress-line';
    line.style.setProperty('--step-ms', `${rep.autoMs}ms`);
    card.appendChild(line);
  }

  card.addEventListener('click', () => advanceReplay());
  wrap.appendChild(card);
  return wrap;
}

// ── 대화창(VN) 오버레이 렌더링 ──
function renderVnOverlay() {
  const show = state.phase === 'replaying' && state.replay && state.replayMode === 'vn';
  vnOverlay.hidden = !show;
  if (!show) return;

  const rep = state.replay;
  vnStampBadge.dataset.tier = rep.outcome.tier;
  vnStampNum.textContent = String(rep.outcome.face);
  vnStampGrade.textContent = rep.outcome.label;
  vnStampSyms.innerHTML = svgBadgeSymbols(rep.rollMeta);

  vnPips.innerHTML = '';
  for (let i = 1; i <= rep.blocks.length; i++) {
    const pip = document.createElement('span');
    pip.className = 'replay-pip';
    if (i < rep.step) pip.classList.add('done');
    else if (i === rep.step) pip.classList.add('current');
    vnPips.appendChild(pip);
  }

  if (rep.step === 0) {
    vnCutStamp.hidden = false;
    vnCutBlock.hidden = true;
    vnBigSeal.dataset.tier = rep.outcome.tier;
    vnBigNum.textContent = String(rep.outcome.face);
    vnBigGrade.textContent = rep.outcome.label;
  } else {
    vnCutStamp.hidden = true;
    vnCutBlock.hidden = false;
    const blk = rep.blocks[Math.min(rep.step - 1, rep.blocks.length - 1)];
    if (blk.type === 'dialogue') {
      vnSpeaker.textContent = blk.speaker || rep.speaker;
      vnSpeaker.style.opacity = '1';
    } else {
      vnSpeaker.textContent = '';
      vnSpeaker.style.opacity = '0';
    }
    vnText.dataset.type = blk.type;
    vnText.textContent = blk.text;
    // 블록 전환 애니메이션 재트리거
    vnText.style.animation = 'none';
    void vnText.offsetWidth;
    vnText.style.animation = '';
  }

  vnNextArrow.textContent = rep.step >= rep.blocks.length ? '■' : '▾';
}

// ── 추천 답변 & 방향 칩 ──
function renderSuggestionsAndChips() {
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

  // 방향 칩: 여백이 아닌 입력창 바로 위 한 줄(최대 3개), 인카운터 대기 중에만 표시
  const enc = state.encounterKey ? ENCOUNTERS[state.encounterKey] : null;
  const showChips = Boolean(enc && state.phase === 'encounter' && !state.lockedRoll);
  dirChipsRow.hidden = !showChips;
  dirChipsRow.innerHTML = '';
  if (showChips) {
    enc.chips.slice(0, 3).forEach((chip) => {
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
      dirChipsRow.appendChild(b);
    });
  }
}

// ── 오른쪽 여백 자원 (운 구슬, 액운 기호, 자동 감지 점) ──
function renderResources() {
  const previewGain = Boolean(state.phase === 'locked' && state.lockedRoll && state.lockedRoll.outcome.luckDelta > 0);
  const effectiveAfterSpend =
    state.phase === 'locked' && state.lockedRoll && state.lockedRoll.luckSpent
      ? Math.max(0, state.luck - 1)
      : state.luck;
  const previewSlotIdx = previewGain ? Math.min(MAX_LUCK - 1, effectiveAfterSpend) : -1;
  const justGainedIdx =
    state.phase === 'settled' && state.settledInfo ? state.settledInfo.gainedLuckIdx : -1;

  const updateOrbs = (container) => {
    const orbs = container.querySelectorAll('.orb');
    orbs.forEach((orb, idx) => {
      orb.classList.toggle('filled', idx < state.luck);
      orb.classList.toggle('armed', state.luckArmed && idx === state.luck - 1);
      orb.classList.toggle('preview-gain', previewGain && idx === previewSlotIdx);
      orb.classList.toggle('just-gained', justGainedIdx === idx);
    });
  };

  updateOrbs(luckToggle);
  updateOrbs(narrowLuckBtn);

  const canArm =
    state.luck > 0 &&
    !state.lockedRoll &&
    state.phase !== 'spinning' &&
    state.phase !== 'settling' &&
    state.phase !== 'waitingReply' &&
    state.phase !== 'replaying';

  const luckTip = state.luckArmed
    ? '운 걸림 · 눌러 취소'
    : state.luck > 0
      ? '운 걸기 · 높은 눈'
      : '남은 운 없음';

  luckToggle.disabled = !canArm && !state.luckArmed;
  luckToggle.setAttribute('aria-pressed', String(state.luckArmed));
  luckToggle.dataset.tip = luckTip;

  narrowLuckBtn.disabled = luckToggle.disabled;
  narrowLuckBtn.setAttribute('aria-pressed', String(state.luckArmed));
  narrowLuckBtn.dataset.tip = luckTip;

  const cancelled = state.luckArmed && state.cursed;
  curseSigil.hidden = !state.cursed || cancelled;
  cancelSigil.hidden = !cancelled;

  autoDot.dataset.on = String(state.autoDetect);
  const autoTip = state.autoDetect ? '자동 감지 켜짐' : '자동 감지 꺼짐';
  autoDot.dataset.tip = autoTip;
  autoDot.setAttribute('aria-label', autoTip);

  // 전환기 토글 동기화
  swLuck.setAttribute('aria-pressed', String(state.luckArmed));
  swCurse.setAttribute('aria-pressed', String(state.cursed));
  swAutoOff.setAttribute('aria-pressed', String(!state.autoDetect));
  swNarrow.setAttribute('aria-pressed', String(state.narrowSim));
  swReduced.setAttribute('aria-pressed', String(state.reducedMotion));
  swSound.setAttribute('aria-pressed', String(state.soundOn));
}

// ── 오른쪽 여백 낱말 슬롯 + 주사위 판 + 입력창 + 좁은 창 띠 ──
function renderComposerAndDock() {
  const enc = state.encounterKey ? ENCOUNTERS[state.encounterKey] : null;
  if (enc) setEncounterTheme(enc.key);
  const hasAttempt = attemptInput.value.trim().length >= MIN_ATTEMPT_LEN;

  attemptInput.placeholder = enc && state.phase === 'encounter' ? enc.placeholder : '메시지를 입력해 주세요';

  // 입력창 옆 주사위 버튼 (글자 최소화: 아이콘 + 잠금 시 눈 숫자만)
  chatDiceBtn.dataset.enc = String(Boolean(enc && state.phase === 'encounter'));
  chatDiceBtn.dataset.locked = String(Boolean(state.lockedRoll));
  if (state.lockedRoll) {
    chatDiceNum.hidden = false;
    chatDiceNum.textContent = String(state.lockedRoll.face);
    chatDiceBtn.dataset.tip = `${state.lockedRoll.face} ${state.lockedRoll.outcome.label}`;
  } else {
    chatDiceNum.hidden = true;
    chatDiceBtn.dataset.tip = '주사위 굴리기';
  }

  // 잠금 미니 띠 (눈 + 등급 + 기호만)
  if (state.lockedRoll) {
    const r = state.lockedRoll;
    lockedBar.hidden = false;
    lockedBar.dataset.tier = r.outcome.tier;
    lockedNum.textContent = String(r.face);
    lockedGrade.textContent = r.outcome.label;
    lockedSyms.innerHTML = svgBadgeSymbols({
      mode: r.mode,
      luckDelta: r.outcome.luckDelta,
      curseGrant: r.outcome.curseGrant,
    });
    sendBtn.dataset.ready = 'true';
  } else {
    lockedBar.hidden = true;
    sendBtn.dataset.ready = 'false';
  }

  // 오른쪽 여백 낱말 슬롯 (엄격한 글자 예산)
  encWordPill.hidden = true;
  rollReadout.hidden = true;
  rollPair.hidden = true;
  rollEmber.hidden = true;

  if (state.phase === 'locked' && state.lockedRoll) {
    const r = state.lockedRoll;
    rollReadout.hidden = false;
    rollReadout.dataset.tier = r.outcome.tier;
    rollNum.textContent = String(r.face);
    rollGrade.textContent = r.outcome.label;
    if (r.dice && r.dice.length === 2) {
      rollPair.hidden = false;
      rollPair.textContent = `${r.dice[0]}·${r.dice[1]}`;
    }
    if (r.outcome.tier === 'partial') {
      rollEmber.hidden = false;
    }
  } else if (state.phase === 'replaying' && state.replay) {
    rollReadout.hidden = false;
    rollReadout.dataset.tier = state.replay.outcome.tier;
    rollNum.textContent = String(state.replay.outcome.face);
    rollGrade.textContent = state.replay.outcome.label;
  } else if (state.phase === 'settled' && state.settledInfo) {
    const o = state.settledInfo.outcome;
    rollReadout.hidden = false;
    rollReadout.dataset.tier = o.tier;
    rollNum.textContent = String(o.face);
    rollGrade.textContent = o.label;
    if (o.tier === 'partial') {
      rollEmber.hidden = false;
    }
  } else if (
    enc &&
    (state.phase === 'encounter' || state.phase === 'spinning' || state.phase === 'settling')
  ) {
    encWordPill.hidden = false;
    encEmblem.innerHTML = svgKindEmblem(enc.key, 15);
    encWord.textContent = enc.name;
    encDismiss.hidden = state.phase !== 'encounter';
  }

  // 주사위 판 크기, 깨어남 호흡, 액운 예고/확정 고리
  const isActive =
    state.phase === 'encounter' ||
    state.phase === 'spinning' ||
    state.phase === 'settling' ||
    state.phase === 'locked';
  const prevMode = diceDock.dataset.mode;
  const nextMode = isActive ? 'active' : 'compact';
  diceDock.dataset.mode = nextMode;
  diceDock.dataset.awake = String(Boolean(enc && state.phase === 'encounter'));

  const cursePreview = Boolean(state.phase === 'locked' && state.lockedRoll && state.lockedRoll.outcome.curseGrant);
  diceDock.dataset.cursePreview = String(cursePreview);
  diceDock.dataset.cursed = String(state.cursed);

  if (state.phase === 'encounter' && !hasAttempt) {
    dicePad.dataset.tip = '시도 적고 굴리기';
  } else if (state.lockedRoll) {
    dicePad.dataset.tip = '전송하면 반영돼요';
  } else {
    dicePad.dataset.tip = '눌러서 굴리기';
  }

  if (prevMode !== nextMode && dice) {
    dice.resize();
    setTimeout(() => dice?.resize(), 250);
  }

  // 맨 처음 한 번만 뜨는 짧은 안내 (평소 0자 유지를 위해 인카운터에서만)
  firstTip.hidden = state.firstTipDismissed || state.phase !== 'encounter' || !enc;

  // 좁은 창 초간단 띠
  const showNarrow =
    isNarrowLayout() &&
    (state.phase === 'encounter' || state.phase === 'locked' || state.phase === 'settled');
  narrowBar.hidden = !showNarrow;
  if (showNarrow) {
    const activeEnc = enc || ENCOUNTERS.opportunity;
    narrowEmblem.innerHTML = svgKindEmblem(activeEnc.key, 15);
    if (state.phase === 'locked' && state.lockedRoll) {
      narrowLabel.textContent = state.lockedRoll.outcome.label;
      narrowNum.hidden = false;
      narrowNum.textContent = String(state.lockedRoll.face);
      narrowDismissBtn.hidden = true;
    } else if (state.phase === 'settled' && state.settledInfo) {
      narrowLabel.textContent = state.settledInfo.outcome.label;
      narrowNum.hidden = false;
      narrowNum.textContent = String(state.settledInfo.outcome.face);
      narrowDismissBtn.hidden = false;
    } else {
      narrowLabel.textContent = activeEnc.name;
      narrowNum.hidden = true;
      narrowDismissBtn.hidden = false;
    }
  }
}

// ── 여정 기록: 오각형 점들의 줄 (글자 0자) ──
function renderJourney() {
  journeyDots.innerHTML = '';
  const addedIdx =
    state.phase === 'settled' && state.settledInfo ? state.settledInfo.addedJourneyIdx : -1;

  if (state.journey.length === 0) {
    // 비어 있을 때도 글자 없이 희미한 빈 오각형 자리 3개만 조용히 표시
    for (let i = 0; i < 3; i++) {
      const span = document.createElement('span');
      span.className = 'journey-pent journey-placeholder';
      span.innerHTML = svgPentagonDot('fail');
      journeyDots.appendChild(span);
    }
    return;
  }

  state.journey.forEach((item, idx) => {
    const span = document.createElement('span');
    span.className = 'journey-pent';
    if (idx === addedIdx) span.classList.add('just-added');
    span.innerHTML = svgPentagonDot(item.tier);
    span.dataset.tip = `${item.face} ${item.label}`;
    span.setAttribute('aria-label', `${item.face} ${item.label}`);
    journeyDots.appendChild(span);
  });
}

function render() {
  shell.dataset.narrow = String(state.narrowSim);
  shell.dataset.reduced = String(state.reducedMotion);
  document.body.dataset.reduced = String(state.reducedMotion);
  renderMessages();
  renderSuggestionsAndChips();
  renderResources();
  renderComposerAndDock();
  renderJourney();
  renderVnOverlay();
}

// ── 주사위 굴림 (연타 지원 + 좁은 창 폴백) ──
function dismissFirstTip() {
  if (!state.firstTipDismissed) {
    state.firstTipDismissed = true;
    firstTip.hidden = true;
  }
}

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
      if (!state.reducedMotion) retrigger(diceStageEl, 'shake', 'true');
    }
    render();
  };

  if (isNarrowLayout() || !dice) {
    setTimeout(finalize, 420);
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
  dismissFirstTip();
  if (state.fxActive) stopEntranceFx();
  if (performance.now() - resultAt < AFTER_RESULT_QUIET_MS) return;
  if (state.phase === 'waitingReply' || state.phase === 'analyzing' || state.phase === 'replaying') return;

  if (state.lockedRoll) {
    retrigger(composerBox, 'nudge', 'true');
    showToast('결과가 잠겨 있어요. 메시지를 보내 주세요');
    return;
  }

  if (state.manualSpinHold && state.phase === 'spinning') {
    commitRoll();
    return;
  }

  const text = attemptInput.value.trim();
  if (text.length < MIN_ATTEMPT_LEN) {
    composerWarn.textContent = '시도를 먼저 한 줄 적어 주세요';
    composerWarn.hidden = false;
    retrigger(composerBox, 'nudge', 'true');
    attemptInput.focus();
    return;
  }

  composerWarn.hidden = true;
  if (state.phase === 'settled') {
    state.settledInfo = null;
  }

  if (isNarrowLayout() || !dice) {
    state.phase = 'spinning';
    sound.chatter(1);
    renderComposerAndDock();
    clearTimeout(settleTimer);
    settleTimer = setTimeout(() => commitRoll(), 260);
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

// ── 장면 재생 (제자리 / 대화창 / 없음) ──
function scheduleReplayStep() {
  clearTimeout(replayTimer);
  const rep = state.replay;
  if (!rep || state.phase !== 'replaying') return;

  if (state.replayMode === 'none') {
    finishReplay();
    return;
  }

  if (rep.step === 0) {
    // 첫 컷: 굴린 결과 도장 → 잠깐 뒤 1번 블록으로
    rep.autoMs = 880;
    replayTimer = setTimeout(() => advanceReplay(), rep.autoMs);
    return;
  }

  if (state.replayMode === 'inline') {
    // 제자리 재생: 읽기 속도에 맞춘 자동 넘김 (클릭/스페이스로 즉시 넘김 가능)
    const curBlock = rep.blocks[rep.step - 1];
    const len = curBlock ? curBlock.text.length : 24;
    rep.autoMs = Math.max(1350, Math.min(2400, 750 + len * 36));
    replayTimer = setTimeout(() => advanceReplay(), rep.autoMs);
  } else {
    // 대화창(VN) 재생: 유저가 눌러 넘기는 맛 (클릭/스페이스)
    rep.autoMs = 0;
  }
}

function startReplay({
  speaker,
  rawText,
  outcome,
  rollMeta,
  encKind,
  pendingSettlement,
  startAtBlock1 = false,
}) {
  clearTimeout(replayTimer);
  const blocks = parseStoryBlocks(rawText, speaker);

  if (state.replayMode === 'none' || blocks.length === 0) {
    state.messages.push({ role: 'npc', speaker, text: rawText });
    applySettlement(encKind, outcome, rollMeta, pendingSettlement);
    return;
  }

  state.replay = {
    speaker,
    rawText,
    blocks,
    step: startAtBlock1 ? 1 : 0,
    outcome,
    rollMeta,
    encKind,
    pendingSettlement,
    autoMs: 0,
  };
  state.phase = 'replaying';
  sound.blockTick();
  scheduleReplayStep();
  render();

  if (state.replayMode === 'vn') {
    vnBox.focus({ preventScroll: true });
  }
}

function advanceReplay() {
  const rep = state.replay;
  if (!rep || state.phase !== 'replaying') return;
  clearTimeout(replayTimer);

  if (rep.step < rep.blocks.length) {
    rep.step += 1;
    sound.blockTick();
    scheduleReplayStep();
    render();
  } else {
    finishReplay();
  }
}

function finishReplay() {
  clearTimeout(replayTimer);
  const rep = state.replay;
  if (!rep) return;

  state.replay = null;
  vnOverlay.hidden = true;
  state.messages.push({
    role: 'npc',
    speaker: rep.speaker,
    text: rep.rawText,
  });

  applySettlement(rep.encKind, rep.outcome, rep.rollMeta, rep.pendingSettlement);
}

// ── 결산: 운 구슬 채움 / 액운 고리 감김 / 여정 오각형 점 추가 ──
function applySettlement(encKind, outcome, rollMeta, pendingSettlement = {}) {
  let gainedLuckIdx = -1;
  let woundCurse = false;

  if (pendingSettlement.luckDelta > 0) {
    const before = state.luck;
    state.luck = Math.min(MAX_LUCK, state.luck + pendingSettlement.luckDelta);
    if (state.luck > before) {
      gainedLuckIdx = state.luck - 1;
      sound.settleReward('luck');
    }
  }

  if (pendingSettlement.curseGrant) {
    state.cursed = true;
    woundCurse = true;
    sound.settleReward('curse');
  }

  state.journey.push({
    num: state.journey.length + 1,
    kind: encKind,
    face: outcome.face,
    label: outcome.label,
    tier: outcome.tier,
  });

  state.settledInfo = {
    kind: encKind,
    outcome,
    rollMeta,
    gainedLuckIdx,
    woundCurse,
    addedJourneyIdx: state.journey.length - 1,
  };
  state.phase = 'settled';
  dice?.showFace(outcome.face);
  render();

  if (woundCurse && !state.reducedMotion) {
    retrigger(diceDock, 'curseWind', 'true');
  }
}

// ── 전송 동작 (유저가 직접 보냄) ──
function handleSend() {
  if (
    state.phase === 'spinning' ||
    state.phase === 'settling' ||
    state.phase === 'waitingReply' ||
    state.phase === 'replaying'
  ) {
    return;
  }
  const text = attemptInput.value.trim();
  if (!text) {
    composerWarn.textContent = '보낼 메시지를 적어 주세요';
    composerWarn.hidden = false;
    attemptInput.focus();
    return;
  }
  composerWarn.hidden = true;
  dismissFirstTip();

  const scene = SCENES[state.sceneId];
  const rolled = state.lockedRoll;

  if (rolled) {
    const o = rolled.outcome;
    const rollMeta = {
      face: o.face,
      label: o.label,
      tier: o.tier,
      mode: rolled.mode,
      luckDelta: o.luckDelta,
      curseGrant: o.curseGrant,
    };

    state.messages.push({
      role: 'user',
      text,
      rollMeta,
    });

    // 보내는 순간 운 소비 및 기존 액운 해소 (획득 보상은 결산에서 시각적으로 반영)
    if (rolled.luckSpent) {
      state.luck = Math.max(0, state.luck - 1);
    }
    if (rolled.curseCleared) {
      state.cursed = false;
    }
    state.luckArmed = false;

    const encKind = state.encounterKey || 'opportunity';
    state.lockedRoll = null;
    attemptInput.value = '';
    state.phase = 'waitingReply';
    render();

    replyTimer = setTimeout(() => {
      const reply = pickReplyForOutcome(scene, o);
      startReplay({
        speaker: scene.speaker,
        rawText: reply,
        outcome: o,
        rollMeta,
        encKind,
        pendingSettlement: {
          luckDelta: o.luckDelta,
          curseGrant: o.curseGrant,
        },
        startAtBlock1: false,
      });
    }, 620);
  } else {
    // 굴리지 않은 평소 턴: 장면 재생 없이 평소처럼 답변 표시
    const ignored = state.phase === 'encounter' && Boolean(state.encounterKey);
    state.messages.push({ role: 'user', text });
    attemptInput.value = '';
    state.encounterKey = null;
    state.settledInfo = null;
    state.phase = 'waitingReply';
    if (ignored) showToast('굴리지 않고 그대로 보냈어요');
    render();

    replyTimer = setTimeout(() => {
      state.messages.push({
        role: 'npc',
        speaker: scene.speaker,
        text: scene.replyByOutcome.success,
      });
      state.phase = 'idle';
      render();
    }, 620);
  }
}

function dismissEncounter() {
  if (state.lockedRoll) return;
  stopEntranceFx();
  state.encounterKey = null;
  state.settledInfo = null;
  state.phase = 'idle';
  render();
}

function triggerReanalyze() {
  if (!state.autoDetect) {
    showToast('자동 감지가 꺼져 있어요');
    return;
  }
  clearTimers();
  stopEntranceFx();
  state.lockedRoll = null;
  state.settledInfo = null;
  state.replay = null;
  state.phase = 'analyzing';
  render();

  analyzeTimer = setTimeout(() => {
    const scene = SCENES[state.sceneId];
    if (scene.encounterKey) {
      state.encounterKey = scene.encounterKey;
      state.phase = 'encounter';
      render();
      playEntranceFx(scene.encounterKey);
    } else {
      state.encounterKey = null;
      state.phase = 'idle';
      render();
    }
  }, 480);
}

function toggleLuckArm() {
  if (state.luck <= 0 && !state.luckArmed) {
    showToast('남은 운이 없어요');
    return;
  }
  if (
    state.lockedRoll ||
    state.phase === 'spinning' ||
    state.phase === 'settling' ||
    state.phase === 'replaying'
  ) {
    return;
  }
  state.luckArmed = !state.luckArmed;
  render();
}

// ── 이벤트 연결 ──
attemptInput.addEventListener('input', () => {
  if (attemptInput.value.trim().length >= MIN_ATTEMPT_LEN) {
    composerWarn.hidden = true;
  }
  if (state.phase === 'settled') {
    state.settledInfo = null;
    state.encounterKey = null;
    state.phase = 'idle';
    renderResources();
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
narrowLuckBtn.addEventListener('click', toggleLuckArm);
encDismiss.addEventListener('click', dismissEncounter);
narrowDismissBtn.addEventListener('click', dismissEncounter);
firstTip.addEventListener('click', dismissFirstTip);

vnBox.addEventListener('click', () => advanceReplay());
vnBackdrop.addEventListener('click', () => advanceReplay());
vnSkipBtn.addEventListener('click', (e) => {
  e.stopPropagation();
  finishReplay();
});

// 등장 연출 즉시 건너뛰기 (어디든 누르거나 아무 키나 누르면 종료)
document.addEventListener(
  'pointerdown',
  () => {
    if (state.fxActive && performance.now() > fxGuardUntil) {
      stopEntranceFx();
    }
  },
  true
);

document.addEventListener('keydown', (e) => {
  if (state.fxActive && performance.now() > fxGuardUntil) {
    stopEntranceFx();
    return;
  }
  if (state.phase === 'replaying') {
    if (e.key === 'Escape') {
      e.preventDefault();
      finishReplay();
      return;
    }
    const tag = document.activeElement?.tagName;
    if ((e.key === ' ' || e.key === 'Enter') && tag !== 'TEXTAREA' && tag !== 'INPUT') {
      e.preventDefault();
      advanceReplay();
    }
  }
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

function syncFxButtons() {
  for (const b of switcher.querySelectorAll('[data-fx]')) {
    b.setAttribute('aria-pressed', String(b.dataset.fx === state.fxStyle));
  }
}

function syncReplayButtons() {
  for (const b of switcher.querySelectorAll('[data-replay]')) {
    b.setAttribute('aria-pressed', String(b.dataset.replay === state.replayMode));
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
    stopEntranceFx();
    state.manualSpinHold = false;

    if (preset === 'idle') {
      state.autoDetect = true;
      loadScene('casual-normal', { keepModifiers: true, playFx: false });
    } else if (preset === 'crisis') {
      state.autoDetect = true;
      loadScene('alley-crisis', { keepModifiers: true, playFx: true });
    } else if (preset === 'conflict') {
      state.autoDetect = true;
      loadScene('taxi-conflict', { keepModifiers: true, playFx: true });
    } else if (preset === 'opportunity') {
      state.autoDetect = true;
      loadScene('taxi-opportunity', { keepModifiers: true, playFx: true });
    } else if (preset === 'drafting') {
      state.autoDetect = true;
      loadScene('taxi-conflict', { keepModifiers: true, playFx: false });
      attemptInput.value = SCENES['taxi-conflict'].defaultAttempt;
      render();
      attemptInput.focus();
    } else if (preset === 'rolling') {
      state.autoDetect = true;
      loadScene('taxi-conflict', { keepModifiers: true, playFx: false });
      attemptInput.value = SCENES['taxi-conflict'].defaultAttempt;
      state.phase = 'spinning';
      state.manualSpinHold = true;
      render();
      dice?.kick();
    } else if (preset === 'replay') {
      state.autoDetect = true;
      if (state.replayMode === 'none') {
        state.replayMode = 'inline';
        syncReplayButtons();
      }
      loadScene('taxi-conflict', { keepModifiers: true, playFx: false });
      const o = outcomeOf(5);
      const rollMeta = {
        face: 5,
        label: o.label,
        tier: o.tier,
        mode: state.luckArmed ? 'advantage' : 'normal',
        luckDelta: 1,
        curseGrant: false,
      };
      state.messages.push({
        role: 'user',
        text: SCENES['taxi-conflict'].defaultAttempt,
        rollMeta,
      });
      dice?.showFace(5);
      startReplay({
        speaker: '다은',
        rawText: SCENES['taxi-conflict'].replyByOutcome.fail,
        outcome: o,
        rollMeta,
        encKind: 'conflict',
        pendingSettlement: { luckDelta: 1, curseGrant: false },
        startAtBlock1: true,
      });
    } else if (preset === 'settled') {
      state.autoDetect = true;
      loadScene('taxi-conflict', { keepModifiers: true, playFx: false });
      const o = outcomeOf(5);
      const rollMeta = {
        face: 5,
        label: o.label,
        tier: o.tier,
        mode: 'normal',
        luckDelta: 1,
        curseGrant: false,
      };
      state.messages.push({
        role: 'user',
        text: SCENES['taxi-conflict'].defaultAttempt,
        rollMeta,
      });
      state.messages.push({
        role: 'npc',
        speaker: '다은',
        text: SCENES['taxi-conflict'].replyByOutcome.fail,
      });
      // 결산 움직임을 보여 주기 위해 운이 3이면 2에서 3으로 차오르게 설정
      if (state.luck >= MAX_LUCK) state.luck = MAX_LUCK - 1;
      applySettlement('conflict', o, rollMeta, { luckDelta: 1, curseGrant: false });
    }
    return;
  }

  const faceBtn = e.target.closest('button[data-face-preset]');
  if (faceBtn) {
    const face = Number(faceBtn.dataset.facePreset);
    markActivePreset(faceBtn);
    clearTimers();
    stopEntranceFx();
    state.manualSpinHold = false;
    state.autoDetect = true;
    const sceneId = face === 1 ? 'alley-crisis' : 'taxi-conflict';
    loadScene(sceneId, { keepModifiers: true, playFx: false });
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
      if (!state.reducedMotion) retrigger(diceStageEl, 'shake', 'true');
    }
    render();
    return;
  }

  const fxBtn = e.target.closest('button[data-fx]');
  if (fxBtn) {
    state.fxStyle = fxBtn.dataset.fx;
    syncFxButtons();
    if (state.fxStyle !== 'none') {
      const kind = state.encounterKey || SCENES[state.sceneId]?.encounterKey || 'conflict';
      playEntranceFx(kind);
    } else {
      stopEntranceFx();
    }
    return;
  }

  const replayBtn = e.target.closest('button[data-replay]');
  if (replayBtn) {
    state.replayMode = replayBtn.dataset.replay;
    syncReplayButtons();
    if (state.phase === 'replaying' && state.replay) {
      if (state.replayMode === 'none') {
        finishReplay();
      } else {
        scheduleReplayStep();
        render();
        if (state.replayMode === 'vn') vnBox.focus({ preventScroll: true });
      }
    }
  }
});

swLuck.addEventListener('click', () => {
  if (state.luck === 0) state.luck = 2;
  state.luckArmed = !state.luckArmed;
  if (state.phase === 'idle') {
    loadScene('taxi-conflict', { keepModifiers: true, playFx: false });
  } else {
    render();
  }
});

swCurse.addEventListener('click', () => {
  state.cursed = !state.cursed;
  if (!state.cursed) diceDock.dataset.curseWind = 'false';
  render();
  if (state.cursed && !state.reducedMotion) {
    retrigger(diceDock, 'curseWind', 'true');
  }
});

swAutoOff.addEventListener('click', () => {
  state.autoDetect = !state.autoDetect;
  if (!state.autoDetect) {
    stopEntranceFx();
    state.encounterKey = null;
    state.settledInfo = null;
    if (!state.lockedRoll && state.phase !== 'replaying') state.phase = 'idle';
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

swReduced.addEventListener('click', () => {
  state.reducedMotion = !state.reducedMotion;
  if (state.reducedMotion) stopEntranceFx();
  render();
});

swSound.addEventListener('click', () => {
  state.soundOn = !state.soundOn;
  sound.setEnabled(state.soundOn);
  renderResources();
  if (state.soundOn) sound.blockTick();
});

swFullTurn.addEventListener('click', () => {
  state.autoDetect = true;
  state.narrowSim = false;
  const conflictBtn = switcher.querySelector('button[data-preset="conflict"]');
  markActivePreset(conflictBtn);
  loadScene('taxi-conflict', { keepModifiers: false, playFx: true });
  showToast('시도를 적고 굴려 보내 보세요');
});

window.addEventListener('resize', () => {
  renderComposerAndDock();
  dice?.resize();
});

// 초기 구동
syncFxButtons();
syncReplayButtons();
loadScene('taxi-conflict', { playFx: false });

mountDiceStage(diceStageEl, {
  theme: 'obsidian',
  initialFace: 9,
  callbacks: {
    onBounce(idx) {
      sound.hit([1, 0.5, 0.22][idx] ?? 0.2);
    },
    onSettle() {},
  },
}).then((adapter) => {
  dice = adapter;
  dice.resize();
});
