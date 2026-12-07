// 시안 E: 평소에는 작게, 굴리는 순간에만 움직임을 크게

const PRINCIPLE_TEXT =
  '주사위는 결과만 정해요. 어떻게 그렇게 되는지는 캐릭터와 이야기가 만들어요.';

const LOCKED_STATUS_TEXT = '이 메시지를 보낼 때까지 유지돼요';

const HISTORY_SAMPLE = [4, 2, 9, 1, 7, 12, 6, 3, 10];

const OUTCOMES = [
  {
    id: 'no-and',
    tierClass: 'tier-1',
    min: 1,
    max: 1,
    range: '1',
    label: '아니, 그리고',
    desc: '실패하고, 상황이 전보다 나빠져요.',
    baseProb: 8,
    luckProb: 0,
    isYes: false,
  },
  {
    id: 'no',
    tierClass: 'tier-2',
    min: 2,
    max: 3,
    range: '2~3',
    label: '아니',
    desc: '이번 시도는 실패해요.',
    baseProb: 17,
    luckProb: 17,
    isYes: false,
  },
  {
    id: 'no-but',
    tierClass: 'tier-3',
    min: 4,
    max: 5,
    range: '4~5',
    label: '아니, 하지만',
    desc: '실패하지만, 작은 수확이 하나 생겨요.',
    baseProb: 17,
    luckProb: 17,
    isYes: false,
  },
  {
    id: 'yes-but',
    tierClass: 'tier-4',
    min: 6,
    max: 8,
    range: '6~8',
    label: '예, 하지만',
    desc: '성공하지만, 작은 문제가 하나 따라와요.',
    baseProb: 25,
    luckProb: 25,
    isYes: true,
  },
  {
    id: 'yes',
    tierClass: 'tier-5',
    min: 9,
    max: 11,
    range: '9~11',
    label: '예',
    desc: '이번 시도는 성공해요.',
    baseProb: 25,
    luckProb: 25,
    isYes: true,
  },
  {
    id: 'yes-and',
    tierClass: 'tier-6',
    min: 12,
    max: 12,
    range: '12',
    label: '예, 그리고',
    desc: '성공하고, 뜻밖의 좋은 일이 하나 더 생겨요.',
    baseProb: 8,
    luckProb: 17,
    isYes: true,
  },
];

// 주사위와 판을 묶은 세트 3종 (미리보기 SVG가 서로 뚜렷이 구분되도록 구성)
const SKIN_SETS = [
  {
    id: 'obsidian',
    name: '흑요석 제단',
    svg: `
      <svg class="e-skin-thumb" viewBox="0 0 56 56" fill="none" aria-hidden="true">
        <circle cx="28" cy="28" r="24" fill="#181524" stroke="#8f6bff" stroke-width="1.6"/>
        <circle cx="28" cy="28" r="19.5" stroke="#8f6bff" stroke-opacity="0.45" stroke-width="1"/>
        <path d="M28 5v4M28 47v4M5 28h4M47 28h4" stroke="#b99dff" stroke-width="1.6" stroke-linecap="round"/>
        <polygon points="28,13 41,23 36,39 20,39 15,23" fill="#231e36" stroke="#b99dff" stroke-width="1.6" stroke-linejoin="round"/>
        <text x="28" y="31.5" text-anchor="middle" fill="#f3eeff" font-size="11.5" font-weight="700" font-family="Georgia, serif">12</text>
      </svg>
    `,
  },
  {
    id: 'velvet',
    name: '자정 펠트',
    svg: `
      <svg class="e-skin-thumb" viewBox="0 0 56 56" fill="none" aria-hidden="true">
        <polygon points="19,5 37,5 51,19 51,37 37,51 19,51 5,37 5,19" fill="#16282f" stroke="#d9ae5f" stroke-width="2.2" stroke-linejoin="round"/>
        <polygon points="21,9 35,9 47,21 47,35 35,47 21,47 9,35 9,21" stroke="#f0cf88" stroke-opacity="0.42" stroke-width="1" stroke-linejoin="round"/>
        <polygon points="28,13 41,23 36,39 20,39 15,23" fill="#1f2536" stroke="#f0c975" stroke-width="1.6" stroke-linejoin="round"/>
        <text x="28" y="31.5" text-anchor="middle" fill="#f6d88f" font-size="11.5" font-weight="700" font-family="Georgia, serif">12</text>
      </svg>
    `,
  },
  {
    id: 'aether',
    name: '성운의 원',
    svg: `
      <svg class="e-skin-thumb" viewBox="0 0 56 56" fill="none" aria-hidden="true">
        <circle cx="28" cy="28" r="24" fill="#101c2e"/>
        <circle cx="28" cy="28" r="22.5" stroke="#5ce1ff" stroke-width="1.3" stroke-dasharray="5 3.5"/>
        <circle cx="28" cy="28" r="18" stroke="#8df0ff" stroke-opacity="0.55" stroke-width="1"/>
        <circle cx="13" cy="15" r="1.3" fill="#b4f4ff"/>
        <circle cx="43" cy="14" r="1.1" fill="#b4f4ff"/>
        <circle cx="44" cy="40" r="1.2" fill="#8fa8ff"/>
        <polygon points="28,13 41,23 36,39 20,39 15,23" fill="#5e708a" stroke="#b8f4ff" stroke-width="1.6" stroke-linejoin="round"/>
        <text x="28" y="31.5" text-anchor="middle" fill="#eefbff" font-size="11.5" font-weight="700" font-family="-apple-system, sans-serif">12</text>
      </svg>
    `,
  },
];

const MOTION_LEVELS = [
  { id: 'full', label: '전체', hint: '평소엔 짧게, 1과 12는 크게 굴러가요.' },
  { id: 'special-only', label: '1과 12만', hint: '평소엔 굴림 없이 바로 보여 주고, 1과 12만 크게 굴러가요.' },
  { id: 'off', label: '끔', hint: '확대나 비행 없이 결과 면만 바로 보여 줘요.' },
];

function getOutcomeForFace(face) {
  const n = Math.max(1, Math.min(12, Math.round(Number(face) || 1)));
  return OUTCOMES.find((o) => n >= o.min && n <= o.max) || OUTCOMES[0];
}

function escapeHtml(str) {
  return String(str)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;');
}

function d12IconSvg() {
  return `<svg class="d12-mini" viewBox="0 0 24 24" fill="none" aria-hidden="true">
    <polygon points="12,2 21,8.5 17.5,20 6.5,20 3,8.5" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/>
    <polygon points="12,6.2 16.5,9.5 14.8,15.2 9.2,15.2 7.5,9.5" stroke="currentColor" stroke-width="1.2" opacity="0.65"/>
  </svg>`;
}

// DOM 요소
const rightSlotEl = document.getElementById('right-slot');
const rootEl = document.getElementById('e-root');
const stageLayerEl = document.getElementById('e-stage-layer');
const specialPulseEl = document.getElementById('e-special-pulse');
const stageTransformEl = document.getElementById('e-stage-transform');
const stageCanvasHost = document.getElementById('e-stage-canvas-host');
const fallbackNumEl = document.getElementById('e-fallback-num');
const boardAnchorEl = document.getElementById('e-board-anchor');

const historyCardEl = document.getElementById('e-history-card');
const settingsCardEl = document.getElementById('e-settings-card');
const offBarEl = document.getElementById('e-off-bar');
const btnToggleHistory = document.getElementById('btn-toggle-history');
const btnToggleSettings = document.getElementById('btn-toggle-settings');
const btnCloseHistory = document.getElementById('btn-close-history');
const btnCloseSettings = document.getElementById('btn-close-settings');
const btnTurnOn = document.getElementById('btn-turn-on');
const btnCollapse = document.getElementById('btn-collapse');
const switchExt = document.getElementById('e-switch-ext');

const resultLineEl = document.getElementById('e-result-line');
const luckLabelEl = document.getElementById('e-luck-label');
const luckPipsEl = document.getElementById('e-luck-pips');
const btnBetLuck = document.getElementById('btn-bet-luck');

const summaryMainEl = document.getElementById('e-summary-main');
const summarySubEl = document.getElementById('e-summary-sub');
const flowStripEl = document.getElementById('e-flow-strip');
const flowDetailEl = document.getElementById('e-flow-detail');
const probModeEl = document.getElementById('e-prob-mode');
const probListEl = document.getElementById('e-prob-list');
const skinGridEl = document.getElementById('e-skin-grid');
const motionSegEl = document.getElementById('e-motion-seg');
const motionHintEl = document.getElementById('e-motion-hint');

const collapsedWrapEl = document.getElementById('e-collapsed-wrap');
const narrowTipEl = document.getElementById('e-narrow-tip');
const btnExpandPill = document.getElementById('btn-expand-pill');
const pillTextEl = document.getElementById('e-pill-text');

document.getElementById('e-principle').textContent = PRINCIPLE_TEXT;

// 패널 상태
const state = {
  status: 'idle', // 'idle' | 'rolling' | 'locked'
  result: null, // { rawFace, finalFace, usedLuck, outcome }
  lastFace: HISTORY_SAMPLE[HISTORY_SAMPLE.length - 1],
  lastUsedLuck: false,
  luck: 2,
  betLuck: false,
  history: [...HISTORY_SAMPLE],
  selectedHistIdx: HISTORY_SAMPLE.length - 1,
  skinSet: 'obsidian',
  motionMode: 'zoom', // 'zoom' | 'flight'
  motionLevel: 'full', // 'full' | 'special-only' | 'off'
  normalMs: 800, // 평소 눈(2~11)의 굴림 길이. 전환기에서 440 / 800 / 1100으로 바꿔 볼 수 있다.
  historyOpen: false,
  settingsOpen: false,
  userCollapsed: false,
  isNarrow: false,
  extensionEnabled: true,
};

let rollSeq = 0;
let pulseOffTimer = null;
let zoomReturnTimer = null;
let fallbackRollTimer = null;
let skipFallbackRoll = null;
let narrowTipTimer = null;

function isCollapsed() {
  return state.userCollapsed || state.isNarrow;
}

// 3D 무대(stage-e.js) 연결 + 실패 시 오각형 대체 그림
let stage = null;
let stageReady = false;
rootEl.classList.add('is-fallback');

const stageReadyPromise = (async () => {
  try {
    const mod = await import('./stage-e.js');
    if (typeof mod.createDiceStageE !== 'function') {
      throw new Error('createDiceStageE not found');
    }
    stage = mod.createDiceStageE(stageCanvasHost, {
      theme: state.skinSet,
      mode: state.motionMode,
    });
    stageReady = true;
    rootEl.classList.remove('is-fallback');
    syncStageLayout();
    stage.roll(state.lastFace, { instant: true, disableFx: true });
  } catch (_err) {
    stageReady = false;
    rootEl.classList.add('is-fallback');
    syncStageLayout();
  }
})();

function getAnchorGeometry() {
  const slotRect = rightSlotEl.getBoundingClientRect();
  const anchorRect = boardAnchorEl.getBoundingClientRect();
  const slotW = slotRect.width || 400;
  const slotH = slotRect.height || 720;
  const sizePx = anchorRect.width || 130;
  const cx = anchorRect.width
    ? anchorRect.left - slotRect.left + anchorRect.width / 2
    : 79;
  const cy = anchorRect.height
    ? anchorRect.top - slotRect.top + anchorRect.height / 2
    : slotH - 75;
  return { slotW, slotH, cx, cy, sizePx };
}

function getZoomMetricsSafe(g) {
  if (stageReady && stage) {
    return stage.getZoomMetrics();
  }
  return {
    boardCenterX: g.slotW / 2,
    boardCenterY: g.slotH / 2,
    boardDiameterPx: Math.min(300, Math.min(g.slotW, g.slotH) * 0.76),
    width: g.slotW,
    height: g.slotH,
  };
}

function computeZoomTransform(targetCx, targetCy, targetDiameterPx) {
  const g = getAnchorGeometry();
  const m = getZoomMetricsSafe(g);
  const scale = targetDiameterPx / Math.max(40, m.boardDiameterPx);
  const tx = targetCx - m.boardCenterX * scale;
  const ty = targetCy - m.boardCenterY * scale;
  return `translate3d(${tx.toFixed(2)}px, ${ty.toFixed(2)}px, 0) scale(${scale.toFixed(4)})`;
}

function applyZoomIdleTransform(animated = false) {
  const g = getAnchorGeometry();
  stageTransformEl.classList.remove('is-animating-expand', 'is-animating-return');
  if (animated) {
    stageTransformEl.classList.add('is-animating-return');
  }
  stageTransformEl.style.transform = computeZoomTransform(g.cx, g.cy, g.sizePx);
}

function applyZoomExpandedTransform(isSpecial) {
  const g = getAnchorGeometry();
  const maxByW = g.slotW * (isSpecial ? 0.9 : 0.8);
  const maxByH = g.slotH * (isSpecial ? 0.64 : 0.52);
  const targetDiam = Math.min(isSpecial ? 430 : 326, maxByW, maxByH);
  const expCx = g.slotW * 0.5;
  const expCy = g.slotH * (isSpecial ? 0.44 : 0.47);

  stageTransformEl.classList.remove('is-animating-expand', 'is-animating-return');
  // 현재 축소 위치에서 바로 출발하도록 리플로우 1회
  void stageTransformEl.offsetWidth;
  stageTransformEl.classList.add('is-animating-expand');
  stageTransformEl.style.transform = computeZoomTransform(expCx, expCy, targetDiam);
}

function syncStageLayout() {
  if (isCollapsed()) return;

  const g = getAnchorGeometry();
  if (stageReady && stage) {
    stage.resize();
    stage.setAnchor({ cx: g.cx, cy: g.cy, sizePx: g.sizePx });
  }

  if (state.motionMode === 'flight' && stageReady) {
    stageTransformEl.classList.remove('is-animating-expand', 'is-animating-return');
    stageTransformEl.style.transform = 'none';
  } else if (!stageLayerEl.classList.contains('is-rolling') && !zoomReturnTimer) {
    applyZoomIdleTransform(false);
  }
}

function clearTransientTimers() {
  if (pulseOffTimer) {
    clearTimeout(pulseOffTimer);
    pulseOffTimer = null;
  }
  if (zoomReturnTimer) {
    clearTimeout(zoomReturnTimer);
    zoomReturnTimer = null;
  }
  if (fallbackRollTimer) {
    clearTimeout(fallbackRollTimer);
    fallbackRollTimer = null;
  }
  skipFallbackRoll = null;
  specialPulseEl.classList.remove('is-crit-12', 'is-crit-1');
}

function triggerSpecialPulse(face, durationMs) {
  specialPulseEl.classList.remove('is-crit-12', 'is-crit-1');
  if (face === 12) specialPulseEl.classList.add('is-crit-12');
  else if (face === 1) specialPulseEl.classList.add('is-crit-1');
  else return;

  if (pulseOffTimer) clearTimeout(pulseOffTimer);
  pulseOffTimer = setTimeout(() => {
    pulseOffTimer = null;
    specialPulseEl.classList.remove('is-crit-12', 'is-crit-1');
  }, durationMs);
}

// 가짜 제타 채팅(가운데 480px)
function mountFakeChat(chatEl) {
  chatEl.innerHTML = `
    <header class="zeta-chat-header">
      <div class="zeta-chat-char">
        <div class="zeta-avatar">세</div>
        <div>
          <div class="zeta-chat-title">세린 · 오래된 시계탑</div>
          <div class="zeta-chat-sub">캐릭터 채팅</div>
        </div>
      </div>
      <span class="zeta-chat-tag">제타 미리보기</span>
    </header>
    <div class="zeta-messages" data-chat-messages>
      <div class="zeta-msg is-char">
        <span class="zeta-msg-sender">세린</span>
        <div class="zeta-bubble">
          <span class="zeta-narration">서재 문고리에 손을 올린 채, 세린이 복도 끝 발소리에 귀를 기울인다.</span>
          "안쪽에서 열쇠로 잠겨 있어요. 경비가 돌아오기 전에 열어야 하는데, 방법이 있을까요?"
        </div>
      </div>
      <div class="zeta-msg is-user">
        <span class="zeta-msg-sender">나</span>
        <div class="zeta-bubble">
          <span class="zeta-roll-chip">10 · 예</span><br />
          복도 촛대의 촛농을 긁어 문틈 경첩에 바르고, 소리가 나지 않게 문틀을 살핀다.
        </div>
      </div>
      <div class="zeta-msg is-char">
        <span class="zeta-msg-sender">세린</span>
        <div class="zeta-bubble">
          <span class="zeta-narration">경첩이 부드럽게 풀리며 삐걱임이 잦아든다. 세린이 고개를 끄덕이며 손전등을 낮춘다.</span>
          "좋아요, 소리는 잡았어요. 이제 자물쇠만 열면 돼요. 조심하세요."
        </div>
      </div>
    </div>
    <div class="zeta-composer">
      <div class="zeta-locked-banner" data-chat-locked-banner>
        <span data-chat-locked-text></span>
        <span>${LOCKED_STATUS_TEXT}</span>
      </div>
      <div class="zeta-input-row">
        <textarea
          class="zeta-input"
          rows="2"
          data-chat-input
          placeholder="시도할 행동을 적고 주사위를 굴려 보세요."
        >주머니에서 꺼낸 얇은 철사로 낡은 자물쇠를 조심스레 돌려 본다.</textarea>
        <button type="button" class="zeta-dice-btn" data-chat-dice-btn>
          ${d12IconSvg()}
          <span data-chat-dice-label>굴리기</span>
        </button>
        <button type="button" class="zeta-send-btn" data-chat-send-btn>보내기</button>
      </div>
    </div>
  `;

  const messagesEl = chatEl.querySelector('[data-chat-messages]');
  const inputEl = chatEl.querySelector('[data-chat-input]');
  const diceBtn = chatEl.querySelector('[data-chat-dice-btn]');
  const diceLabel = chatEl.querySelector('[data-chat-dice-label]');
  const sendBtn = chatEl.querySelector('[data-chat-send-btn]');
  const lockedBanner = chatEl.querySelector('[data-chat-locked-banner]');
  const lockedText = chatEl.querySelector('[data-chat-locked-text]');

  diceBtn.addEventListener('click', () => {
    performRoll({ allowUnlock: false });
  });

  function handleSend() {
    const text = inputEl.value.trim() || '조심스럽게 다음 행동을 이어 간다.';
    const sent = handleSendMessage();

    const msg = document.createElement('div');
    msg.className = 'zeta-msg is-user';
    const chipHtml = sent
      ? `<span class="zeta-roll-chip">${sent.finalFace} · ${sent.outcome.label}${sent.usedLuck ? ' (운 +1)' : ''}</span><br />`
      : '';
    msg.innerHTML = `
      <span class="zeta-msg-sender">나</span>
      <div class="zeta-bubble">${chipHtml}${escapeHtml(text)}</div>
    `;
    messagesEl.appendChild(msg);
    messagesEl.scrollTop = messagesEl.scrollHeight;
    inputEl.value = '';
    inputEl.placeholder = '다음 시도를 적어 보세요.';
  }

  sendBtn.addEventListener('click', handleSend);
  inputEl.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  });

  function update() {
    if (!state.extensionEnabled) {
      diceBtn.disabled = true;
      diceLabel.textContent = '꺼짐';
      lockedBanner.classList.remove('is-visible');
      return;
    }

    if (state.status === 'rolling') {
      diceBtn.disabled = true;
      diceLabel.textContent = '굴리는 중';
      lockedBanner.classList.remove('is-visible');
    } else if (state.status === 'locked' && state.result) {
      diceBtn.disabled = true;
      diceLabel.textContent = `눈 ${state.result.finalFace}`;
      const luckNote = state.result.usedLuck ? ' (운 +1)' : '';
      lockedText.innerHTML = `<strong>${state.result.finalFace} · ${state.result.outcome.label}</strong>${luckNote}`;
      lockedBanner.classList.add('is-visible');
    } else {
      diceBtn.disabled = false;
      diceLabel.textContent = '굴리기';
      lockedBanner.classList.remove('is-visible');
    }
  }

  return { update };
}

const chatApi = mountFakeChat(document.getElementById('zeta-chat'));

// 시안 바깥(화면 왼쪽 아래) 상태 전환기
function mountStateSwitcher() {
  const host = document.createElement('aside');
  host.className = 'proto-switcher e-switcher';
  host.setAttribute('aria-label', '시안 E 상태 전환기');

  const navItems = [
    { id: 'index', href: './index.html', text: '목록' },
    { id: 'a', href: './a.html', text: 'A' },
    { id: 'b', href: './b.html', text: 'B' },
    { id: 'c', href: './c.html', text: 'C' },
    { id: 'd', href: './d.html', text: 'D' },
    { id: 'e', href: './e.html', text: 'E' },
  ];

  host.innerHTML = `
    <div class="proto-switcher-head">
      <span class="proto-switcher-title">시안 E · 움직임만 크게</span>
      <nav class="proto-nav-links" aria-label="시안 이동">
        ${navItems
          .map(
            (n) =>
              `<a class="proto-nav-link ${n.id === 'e' ? 'is-current' : ''}" href="${n.href}">${n.text}</a>`
          )
          .join('')}
      </nav>
    </div>

    <div class="e-state-grid">
      <button type="button" class="proto-state-btn" data-sw-action="idle">대기</button>
      <button type="button" class="proto-state-btn" data-sw-action="roll-normal">굴리기(평소 눈)</button>
      <button type="button" class="proto-state-btn" data-sw-action="roll-12">굴리기(12)</button>
      <button type="button" class="proto-state-btn" data-sw-action="roll-1">굴리기(1)</button>
      <button type="button" class="proto-state-btn" data-sw-toggle="history">기록과 확률 열기</button>
      <button type="button" class="proto-state-btn" data-sw-toggle="settings">설정 열기</button>
      <button type="button" class="proto-state-btn is-span-2" data-sw-toggle="collapse">접기</button>
    </div>

    <div class="e-switcher-section">
      <div class="e-switcher-row">
        <span class="e-switcher-label">연출 방식</span>
        <div class="e-switcher-seg">
          <button type="button" class="proto-state-btn" data-sw-mode="zoom">확대형</button>
          <button type="button" class="proto-state-btn" data-sw-mode="flight">비행형</button>
        </div>
      </div>
      <div class="e-switcher-row">
        <span class="e-switcher-label">연출 세기</span>
        <div class="e-switcher-seg">
          <button type="button" class="proto-state-btn" data-sw-level="full">전체</button>
          <button type="button" class="proto-state-btn" data-sw-level="special-only">1과 12만</button>
          <button type="button" class="proto-state-btn" data-sw-level="off">끔</button>
        </div>
      </div>
      <div class="e-switcher-row">
        <span class="e-switcher-label">평소 눈 길이</span>
        <div class="e-switcher-seg">
          <button type="button" class="proto-state-btn" data-sw-normal="440">짧게</button>
          <button type="button" class="proto-state-btn" data-sw-normal="800">보통</button>
          <button type="button" class="proto-state-btn" data-sw-normal="1100">길게</button>
        </div>
      </div>
    </div>

    <div class="proto-switcher-foot">
      <span>시안 밖 테스트 도구</span>
      <span data-sw-viewport></span>
    </div>
  `;

  document.body.appendChild(host);

  const viewportEl = host.querySelector('[data-sw-viewport]');

  host.addEventListener('click', (e) => {
    const actionBtn = e.target.closest('[data-sw-action]');
    if (actionBtn) {
      const act = actionBtn.dataset.swAction;
      if (act === 'idle') {
        resetToIdle();
      } else if (act === 'roll-normal') {
        const normalFace = Math.floor(Math.random() * 10) + 2; // 2~11
        performRoll({ forcedFinalFace: normalFace, allowUnlock: true });
      } else if (act === 'roll-12') {
        performRoll({ forcedFinalFace: 12, allowUnlock: true });
      } else if (act === 'roll-1') {
        performRoll({ forcedFinalFace: 1, allowUnlock: true });
      }
      return;
    }

    const toggleBtn = e.target.closest('[data-sw-toggle]');
    if (toggleBtn) {
      const kind = toggleBtn.dataset.swToggle;
      if (kind === 'history') {
        if (isCollapsed() && !state.isNarrow) setCollapsed(false);
        setHistoryOpen(!state.historyOpen);
      } else if (kind === 'settings') {
        if (isCollapsed() && !state.isNarrow) setCollapsed(false);
        setSettingsOpen(!state.settingsOpen);
      } else if (kind === 'collapse') {
        if (state.isNarrow) {
          showNarrowTip();
        } else {
          setCollapsed(!state.userCollapsed);
        }
      }
      return;
    }

    const modeBtn = e.target.closest('[data-sw-mode]');
    if (modeBtn) {
      setMotionMode(modeBtn.dataset.swMode);
      return;
    }

    const levelBtn = e.target.closest('[data-sw-level]');
    if (levelBtn) {
      setMotionLevel(levelBtn.dataset.swLevel);
      return;
    }

    const normalBtn = e.target.closest('[data-sw-normal]');
    if (normalBtn) {
      state.normalMs = Number(normalBtn.dataset.swNormal);
      render();
    }
  });

  function updateViewportText() {
    const vw = window.innerWidth;
    const margin = Math.max(0, Math.round((vw - 480) / 2));
    viewportEl.textContent = `${vw}px · 여백 ${margin}px`;
  }
  window.addEventListener('resize', updateViewportText);
  updateViewportText();

  function sync() {
    const idleBtn = host.querySelector('[data-sw-action="idle"]');
    const histBtn = host.querySelector('[data-sw-toggle="history"]');
    const setBtn = host.querySelector('[data-sw-toggle="settings"]');
    const colBtn = host.querySelector('[data-sw-toggle="collapse"]');

    idleBtn.classList.toggle(
      'is-active',
      state.status === 'idle' && !state.historyOpen && !state.settingsOpen && !isCollapsed()
    );
    histBtn.classList.toggle('is-active', state.historyOpen && !isCollapsed());
    setBtn.classList.toggle('is-active', state.settingsOpen && !isCollapsed());
    colBtn.classList.toggle('is-active', isCollapsed());

    host.querySelectorAll('[data-sw-mode]').forEach((b) => {
      b.classList.toggle('is-active', b.dataset.swMode === state.motionMode);
    });
    host.querySelectorAll('[data-sw-level]').forEach((b) => {
      b.classList.toggle('is-active', b.dataset.swLevel === state.motionLevel);
    });
    host.querySelectorAll('[data-sw-normal]').forEach((b) => {
      b.classList.toggle('is-active', Number(b.dataset.swNormal) === state.normalMs);
    });
  }

  return { sync };
}

const switcherApi = mountStateSwitcher();

// 핵심 상태 액션
function makeResult(rawFace, usedLuck) {
  const finalFace = usedLuck ? Math.min(12, rawFace + 1) : rawFace;
  return {
    rawFace,
    finalFace,
    usedLuck,
    outcome: getOutcomeForFace(finalFace),
  };
}

function showNarrowTip() {
  narrowTipEl.hidden = false;
  if (narrowTipTimer) clearTimeout(narrowTipTimer);
  narrowTipTimer = setTimeout(() => {
    narrowTipTimer = null;
    narrowTipEl.hidden = true;
  }, 2000);
}

function resetToIdle() {
  rollSeq += 1;
  clearTransientTimers();
  if (stageReady && stage) stage.skip();

  state.extensionEnabled = true;
  state.status = 'idle';
  state.result = null;
  state.betLuck = false;
  state.historyOpen = false;
  state.settingsOpen = false;
  if (!state.isNarrow) {
    state.userCollapsed = false;
  }

  stageLayerEl.classList.remove('is-rolling');
  render();
  requestAnimationFrame(() => {
    syncStageLayout();
    if (stageReady && stage) {
      stage.roll(state.lastFace, { instant: true, disableFx: true });
    }
  });
}

function setHistoryOpen(flag) {
  state.historyOpen = Boolean(flag);
  if (state.historyOpen) {
    state.settingsOpen = false;
  }
  render();
  if (state.historyOpen) {
    requestAnimationFrame(() => {
      flowStripEl.scrollLeft = flowStripEl.scrollWidth;
    });
  }
}

function setSettingsOpen(flag) {
  state.settingsOpen = Boolean(flag);
  if (state.settingsOpen) {
    state.historyOpen = false;
  }
  render();
}

function setCollapsed(flag) {
  state.userCollapsed = Boolean(flag);
  if (isCollapsed()) {
    clearTransientTimers();
    if (stageReady && stage) stage.skip();
    stageLayerEl.classList.remove('is-rolling');
  }
  render();
  if (!isCollapsed()) {
    requestAnimationFrame(() => {
      syncStageLayout();
      if (stageReady && stage) {
        stage.roll(state.lastFace, { instant: true, disableFx: true });
      }
    });
  }
}

function setSkinSet(skinId) {
  if (!SKIN_SETS.some((s) => s.id === skinId)) return;
  state.skinSet = skinId;
  rootEl.dataset.theme = skinId;
  if (stageReady && stage) {
    stage.setTheme(skinId);
  }
  render();
}

function setMotionMode(mode) {
  const next = mode === 'flight' ? 'flight' : 'zoom';
  if (next === state.motionMode) return;
  rollSeq += 1;
  clearTransientTimers();
  stageLayerEl.classList.remove('is-rolling');
  if (stageReady && stage) {
    stage.skip();
    stage.setMode(next);
  }
  if (state.status === 'rolling') {
    state.status = 'idle';
  }
  state.motionMode = next;
  rootEl.dataset.mode = next;
  render();
  requestAnimationFrame(() => {
    syncStageLayout();
  });
}

function setMotionLevel(level) {
  if (!MOTION_LEVELS.some((m) => m.id === level)) return;
  state.motionLevel = level;
  render();
}

function setExtensionEnabled(flag) {
  state.extensionEnabled = Boolean(flag);
  if (!state.extensionEnabled) {
    clearTransientTimers();
    if (stageReady && stage) stage.skip();
    stageLayerEl.classList.remove('is-rolling');
    if (state.status === 'rolling') state.status = 'idle';
  }
  render();
}

function toggleBetLuck() {
  if (!state.extensionEnabled || state.status !== 'idle') return;
  if (!state.betLuck && state.luck <= 0) return;
  state.betLuck = !state.betLuck;
  render();
}

function handleSendMessage() {
  if (state.status !== 'locked' || !state.result) return null;
  const sent = state.result;
  if (!sent.outcome.isYes && state.luck < 3) {
    state.luck += 1;
  }
  state.status = 'idle';
  state.result = null;
  render();
  return sent;
}

async function performRoll({ forcedFinalFace = null, allowUnlock = false } = {}) {
  if (!state.extensionEnabled) {
    if (!allowUnlock) return;
    state.extensionEnabled = true;
  }

  if (!allowUnlock && (state.status === 'rolling' || state.status === 'locked')) {
    return;
  }

  const mySeq = ++rollSeq;
  clearTransientTimers();
  if (stageReady && stage) stage.skip();

  // 운 걸기는 일반 굴림(입력창 버튼)에서만 소모하고, 전환기 강제 눈(12/1 등)은 요청 눈 그대로 굴림
  let nextResult;
  if (forcedFinalFace !== null) {
    state.betLuck = false;
    nextResult = makeResult(forcedFinalFace, false);
  } else {
    const useLuck = state.betLuck && state.luck > 0;
    if (useLuck) {
      state.luck = Math.max(0, state.luck - 1);
    }
    state.betLuck = false;
    const rawFace = Math.floor(Math.random() * 12) + 1;
    nextResult = makeResult(rawFace, useLuck);
  }

  const targetFace = nextResult.finalFace;
  const isSpecial = targetFace === 12 || targetFace === 1;

  let committed = false;
  function commitResultNow() {
    if (committed || mySeq !== rollSeq) return;
    committed = true;
    state.status = 'locked';
    state.result = nextResult;
    state.lastFace = targetFace;
    state.lastUsedLuck = nextResult.usedLuck;
    state.history = [...state.history, targetFace];
    state.selectedHistIdx = state.history.length - 1;
    fallbackNumEl.textContent = String(targetFace);
    render();
    if (state.historyOpen) {
      requestAnimationFrame(() => {
        flowStripEl.scrollLeft = flowStripEl.scrollWidth;
      });
    }
  }

  // 접힌 상태에서는 절대 패널을 열지 않고 입력창 쪽 결과만 즉시 전달
  if (isCollapsed()) {
    commitResultNow();
    return;
  }

  // 연출 세기 판단: "끔"이거나 "1과 12만"의 평소 눈은 확대/비행/굴림 없이 결과 면만 즉시 표시
  const shouldAnimate =
    state.motionLevel === 'full' ||
    (state.motionLevel === 'special-only' && isSpecial);

  await stageReadyPromise;
  if (mySeq !== rollSeq) return;

  if (!shouldAnimate) {
    stageLayerEl.classList.remove('is-rolling');
    syncStageLayout();
    if (stageReady && stage) {
      stage.roll(targetFace, { instant: true, disableFx: true });
    }
    commitResultNow();
    return;
  }

  // 기록과 확률 / 설정 열림 상태는 굴려도 그대로 유지
  state.status = 'rolling';
  state.result = null;
  stageLayerEl.classList.add('is-rolling');
  render();

  const isZoom = state.motionMode === 'zoom' || !stageReady;
  // 비행형은 날아오는 거리가 있어 같은 설정에서 조금 더 길게 잡는다.
  const rollDuration = isSpecial ? 960 : isZoom ? state.normalMs : state.normalMs + 120;
  const fxDuration = isSpecial ? 920 : 0;

  if (isZoom) {
    applyZoomExpandedTransform(isSpecial);
  } else {
    syncStageLayout();
  }

  if (stageReady && stage) {
    const rollRes = await stage.roll(targetFace, {
      duration: rollDuration,
      fxDuration,
      disableFx: !isSpecial,
      onLand: () => {
        if (mySeq !== rollSeq) return;
        // 주사위가 멈춘 즉시 결과 글자 표시 (연출 끝까지 기다리지 않음)
        commitResultNow();
        if (isSpecial) {
          triggerSpecialPulse(targetFace, Math.max(420, fxDuration - 240));
        }
      },
    });

    if (mySeq !== rollSeq) return;
    stageLayerEl.classList.remove('is-rolling');
    specialPulseEl.classList.remove('is-crit-12', 'is-crit-1');

    if (isZoom) {
      if (rollRes && rollRes.skipped) {
        applyZoomIdleTransform(true);
      } else {
        // 평소 눈은 커진 채로 잠깐 머물러야 숫자를 읽을 수 있다. 굴림 길이에 맞춰 늘린다.
        const holdMs = isSpecial ? 80 : Math.min(420, Math.max(160, Math.round(state.normalMs * 0.4)));
        zoomReturnTimer = setTimeout(() => {
          zoomReturnTimer = null;
          if (mySeq !== rollSeq) return;
          applyZoomIdleTransform(true);
        }, holdMs);
      }
    }
    return;
  }

  // WebGL 대체 오각형 굴림 연출
  fallbackNumEl.textContent = '?';
  skipFallbackRoll = () => {
    clearTransientTimers();
    if (mySeq !== rollSeq) return;
    commitResultNow();
    stageLayerEl.classList.remove('is-rolling');
    applyZoomIdleTransform(true);
  };
  fallbackRollTimer = setTimeout(() => {
    fallbackRollTimer = null;
    if (mySeq !== rollSeq) return;
    commitResultNow();
    if (isSpecial) {
      triggerSpecialPulse(targetFace, 680);
    }
    zoomReturnTimer = setTimeout(() => {
      zoomReturnTimer = null;
      skipFallbackRoll = null;
      if (mySeq !== rollSeq) return;
      stageLayerEl.classList.remove('is-rolling');
      specialPulseEl.classList.remove('is-crit-12', 'is-crit-1');
      applyZoomIdleTransform(true);
    }, isSpecial ? 880 : 150);
  }, rollDuration);
}

// 화면 렌더링
function render() {
  const collapsed = isCollapsed();
  rootEl.classList.toggle('is-collapsed', collapsed);
  rootEl.classList.toggle('is-disabled', !state.extensionEnabled);
  rootEl.dataset.mode = state.motionMode;
  rootEl.dataset.theme = state.skinSet;

  collapsedWrapEl.hidden = !collapsed;
  pillTextEl.textContent = state.extensionEnabled ? `운 ${state.luck}` : '꺼짐';
  if (!state.isNarrow) {
    narrowTipEl.hidden = true;
  }

  offBarEl.hidden = state.extensionEnabled;
  historyCardEl.hidden = !state.historyOpen;
  settingsCardEl.hidden = !state.settingsOpen;
  btnToggleHistory.setAttribute('aria-expanded', String(state.historyOpen));
  btnToggleSettings.setAttribute('aria-expanded', String(state.settingsOpen));
  switchExt.setAttribute('aria-checked', String(state.extensionEnabled));

  // 마지막 결과 한 줄 (굴리는 중에도 직전 결과를 조용히 두었다가 멈춘 순간 새 결과로 교체)
  const shownFace = state.result ? state.result.finalFace : state.lastFace;
  const shownOutcome = getOutcomeForFace(shownFace);
  const showLuckTag = state.result ? state.result.usedLuck : state.lastUsedLuck;

  resultLineEl.className = `e-result-line ${shownOutcome.tierClass}`;
  resultLineEl.innerHTML = `
    <span class="e-result-text">${shownFace} · ${shownOutcome.label}</span>
    ${showLuckTag ? '<span class="e-result-luck-tag">운 +1</span>' : ''}
  `;
  boardAnchorEl.setAttribute('aria-label', `마지막 주사위 결과 ${shownFace}, ${shownOutcome.label}`);
  fallbackNumEl.textContent = state.status === 'rolling' && !stageReady ? '?' : String(shownFace);

  // 이 방의 운(0~3) + 운 걸기 버튼
  luckLabelEl.textContent = `운 ${state.luck}`;
  luckPipsEl.innerHTML = [0, 1, 2]
    .map((i) => `<span class="e-luck-pip ${i < state.luck ? 'is-on' : ''}"></span>`)
    .join('');

  btnBetLuck.disabled =
    !state.extensionEnabled ||
    state.status !== 'idle' ||
    (state.luck === 0 && !state.betLuck);
  btnBetLuck.classList.toggle('is-active', state.betLuck);
  btnBetLuck.textContent = state.betLuck ? '눈에 +1 적용 중' : '운 하나 쓰고 눈에 +1';

  // 기록과 확률 카드
  const totalCount = state.history.length;
  const yesCount = state.history.filter((f) => getOutcomeForFace(f).isYes).length;
  const noCount = totalCount - yesCount;
  const yesPct = totalCount ? Math.round((yesCount / totalCount) * 100) : 0;

  summaryMainEl.textContent = `총 ${totalCount}번 · 성공 ${yesPct}%`;
  summarySubEl.textContent = `성공 ${yesCount} · 실패 ${noCount}`;

  const focusIdx =
    state.selectedHistIdx !== null && state.selectedHistIdx < totalCount
      ? state.selectedHistIdx
      : totalCount - 1;

  const prevFlowScroll = flowStripEl.scrollLeft;
  flowStripEl.innerHTML = state.history
    .map((face, idx) => {
      const out = getOutcomeForFace(face);
      // 성공(6~12)은 중앙선 위, 실패(1~5)는 중앙선 아래로 높이 차등 배치
      const offsetY = out.isYes
        ? -Math.round(14 + ((face - 6) / 6) * 8)
        : Math.round(14 + ((5 - face) / 4) * 8);
      const isSel = idx === focusIdx;
      return `
        <button
          type="button"
          class="e-flow-chip ${out.tierClass} ${isSel ? 'is-selected' : ''}"
          style="transform:translateY(${offsetY}px)"
          data-hist-idx="${idx}"
          title="${idx + 1}번째: ${face} (${out.label})"
        >${face}</button>
      `;
    })
    .join('');
  flowStripEl.scrollLeft = prevFlowScroll;

  if (totalCount > 0) {
    const fFace = state.history[focusIdx];
    const fOut = getOutcomeForFace(fFace);
    flowDetailEl.innerHTML = `
      <span>${focusIdx + 1}번째 · ${fFace} (${fOut.label})</span>
      <span>${fOut.isYes ? '성공' : '실패 · 운 +1'}</span>
    `;
  } else {
    flowDetailEl.textContent = '';
  }

  probModeEl.textContent = state.betLuck ? '운 +1 적용' : '기본 확률';
  const hitId = state.result ? state.result.outcome.id : null;
  probListEl.innerHTML = OUTCOMES.map((o) => {
    const pct = state.betLuck ? o.luckProb : o.baseProb;
    const changed = state.betLuck && o.luckProb !== o.baseProb;
    const isHit = o.id === hitId;
    return `
      <div class="e-prob-row ${o.tierClass} ${isHit ? 'is-hit' : ''}">
        <span class="e-prob-range">${o.range}</span>
        <span class="e-prob-name">${o.label}</span>
        <div class="e-prob-track"><div class="e-prob-fill" style="width:${pct * 3.6}%"></div></div>
        <span class="e-prob-pct ${changed ? 'is-changed' : ''}">${pct}%</span>
      </div>
    `;
  }).join('');

  // 설정 카드: 3개 묶음 스킨 세트 & 연출 세기
  skinGridEl.innerHTML = SKIN_SETS.map(
    (s) => `
      <button
        type="button"
        class="e-skin-card ${state.skinSet === s.id ? 'is-selected' : ''}"
        data-skin-set="${s.id}"
      >
        ${s.svg}
        <span class="e-skin-name">${s.name}</span>
      </button>
    `
  ).join('');

  motionSegEl.innerHTML = MOTION_LEVELS.map(
    (m) => `
      <button
        type="button"
        class="e-seg-btn ${state.motionLevel === m.id ? 'is-selected' : ''}"
        data-motion-level="${m.id}"
      >${m.label}</button>
    `
  ).join('');

  const curMotion = MOTION_LEVELS.find((m) => m.id === state.motionLevel) || MOTION_LEVELS[0];
  motionHintEl.textContent = curMotion.hint;

  chatApi.update();
  switcherApi.sync();
}

// 이벤트 연결
btnToggleHistory.addEventListener('click', () => setHistoryOpen(!state.historyOpen));
btnCloseHistory.addEventListener('click', () => setHistoryOpen(false));
btnToggleSettings.addEventListener('click', () => setSettingsOpen(!state.settingsOpen));
btnCloseSettings.addEventListener('click', () => setSettingsOpen(false));
btnCollapse.addEventListener('click', () => setCollapsed(true));
btnTurnOn.addEventListener('click', () => setExtensionEnabled(true));
switchExt.addEventListener('click', () => setExtensionEnabled(!state.extensionEnabled));
btnBetLuck.addEventListener('click', toggleBetLuck);

btnExpandPill.addEventListener('click', () => {
  if (state.isNarrow) {
    showNarrowTip();
    return;
  }
  setCollapsed(false);
});

// 굴리는 중 무대를 클릭하면 즉시 결과 상태로 건너뛰기
stageLayerEl.addEventListener('click', () => {
  if (!stageLayerEl.classList.contains('is-rolling')) return;
  if (stageReady && stage) {
    stage.skip();
  } else if (typeof skipFallbackRoll === 'function') {
    skipFallbackRoll();
  }
});

flowStripEl.addEventListener('click', (e) => {
  const btn = e.target.closest('[data-hist-idx]');
  if (!btn) return;
  state.selectedHistIdx = Number(btn.dataset.histIdx);
  render();
});

skinGridEl.addEventListener('click', (e) => {
  const btn = e.target.closest('[data-skin-set]');
  if (btn) setSkinSet(btn.dataset.skinSet);
});

motionSegEl.addEventListener('click', (e) => {
  const btn = e.target.closest('[data-motion-level]');
  if (btn) setMotionLevel(btn.dataset.motionLevel);
});

// 여백 너비 감시: 280px 미만이면 자동 접힘, 창 크기가 변하면 3D 앵커 재정렬
let resizeRaf = null;
function syncViewportNarrow() {
  const marginWidth = rightSlotEl.clientWidth || Math.max(0, (window.innerWidth - 480) / 2);
  const nextNarrow = marginWidth < 280;
  if (nextNarrow !== state.isNarrow) {
    state.isNarrow = nextNarrow;
    if (state.isNarrow) {
      clearTransientTimers();
      if (stageReady && stage) stage.skip();
      stageLayerEl.classList.remove('is-rolling');
    }
    render();
  }
  if (!isCollapsed()) {
    syncStageLayout();
  }
}

const slotObserver = new ResizeObserver(() => {
  if (resizeRaf) cancelAnimationFrame(resizeRaf);
  resizeRaf = requestAnimationFrame(() => {
    resizeRaf = null;
    syncViewportNarrow();
  });
});
slotObserver.observe(rightSlotEl);

window.addEventListener('resize', () => {
  if (resizeRaf) cancelAnimationFrame(resizeRaf);
  resizeRaf = requestAnimationFrame(() => {
    resizeRaf = null;
    syncViewportNarrow();
  });
});

// 초기 렌더 및 배치 동기화
syncViewportNarrow();
render();
requestAnimationFrame(() => {
  syncStageLayout();
});
