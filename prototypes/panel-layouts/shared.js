// 운명의 주사위 시안 공통 데이터, 가짜 제타 채팅, 상태 전환기, 3D 주사위 판 어댑터

export const PRINCIPLE_TEXT =
  '주사위는 결과만 정해요. 어떻게 그렇게 되는지는 캐릭터와 이야기가 만들어요.';

export const LOCKED_STATUS_TEXT = '이 메시지를 보낼 때까지 유지돼요';

export const HISTORY_SAMPLE = [4, 2, 9, 1, 7, 12, 6, 3, 10];

export const OUTCOMES = [
  {
    id: 'no-and',
    tier: 1,
    tierClass: 'tier-1',
    min: 1,
    max: 1,
    range: '1',
    label: '아니, 그리고',
    shortLabel: '아니+',
    desc: '실패하고, 상황이 전보다 나빠져요.',
    baseProb: 8,
    luckProb: 0,
    isYes: false,
  },
  {
    id: 'no',
    tier: 2,
    tierClass: 'tier-2',
    min: 2,
    max: 3,
    range: '2~3',
    label: '아니',
    shortLabel: '아니',
    desc: '이번 시도는 실패해요.',
    baseProb: 17,
    luckProb: 17,
    isYes: false,
  },
  {
    id: 'no-but',
    tier: 3,
    tierClass: 'tier-3',
    min: 4,
    max: 5,
    range: '4~5',
    label: '아니, 하지만',
    shortLabel: '아니-',
    desc: '실패하지만, 작은 수확이 하나 생겨요.',
    baseProb: 17,
    luckProb: 17,
    isYes: false,
  },
  {
    id: 'yes-but',
    tier: 4,
    tierClass: 'tier-4',
    min: 6,
    max: 8,
    range: '6~8',
    label: '예, 하지만',
    shortLabel: '예-',
    desc: '성공하지만, 작은 문제가 하나 따라와요.',
    baseProb: 25,
    luckProb: 25,
    isYes: true,
  },
  {
    id: 'yes',
    tier: 5,
    tierClass: 'tier-5',
    min: 9,
    max: 11,
    range: '9~11',
    label: '예',
    shortLabel: '예',
    desc: '이번 시도는 성공해요.',
    baseProb: 25,
    luckProb: 25,
    isYes: true,
  },
  {
    id: 'yes-and',
    tier: 6,
    tierClass: 'tier-6',
    min: 12,
    max: 12,
    range: '12',
    label: '예, 그리고',
    shortLabel: '예+',
    desc: '성공하고, 뜻밖의 좋은 일이 하나 더 생겨요.',
    baseProb: 8,
    luckProb: 17,
    isYes: true,
  },
];

export const DICE_SKINS = [
  { id: 'obsidian', name: '흑요석', theme: 'obsidian', cssClass: 'is-obsidian', note: '무광 석재' },
  { id: 'velvet', name: '자정 금장', theme: 'velvet', cssClass: 'is-velvet', note: '유광 레진' },
  { id: 'aether', name: '성운 금속', theme: 'aether', cssClass: 'is-aether', note: '브러시드 메탈' },
];

export const BOARD_SKINS = [
  { id: 'altar', name: '제단 석판', cssClass: 'is-altar', note: '보라 룬' },
  { id: 'felt', name: '자정 펠트', cssClass: 'is-felt', note: '금선 매트' },
  { id: 'nebula', name: '성운의 원', cssClass: 'is-nebula', note: '궤도 고리' },
];

export const MOTION_OPTIONS = [
  { id: 'full', label: '전체' },
  { id: 'short', label: '짧게' },
  { id: 'off', label: '끔' },
];

export function getOutcomeForFace(face) {
  const n = Math.max(1, Math.min(12, Math.round(Number(face) || 1)));
  return OUTCOMES.find((o) => n >= o.min && n <= o.max) || OUTCOMES[0];
}

export function getSkinTheme(diceSkinId) {
  const found = DICE_SKINS.find((s) => s.id === diceSkinId);
  return found ? found.theme : 'obsidian';
}

export function d12IconSvg() {
  return `<svg class="d12-mini" viewBox="0 0 24 24" fill="none" aria-hidden="true">
    <polygon points="12,2 21,8.5 17.5,20 6.5,20 3,8.5" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/>
    <polygon points="12,6.2 16.5,9.5 14.8,15.2 9.2,15.2 7.5,9.5" stroke="currentColor" stroke-width="1.2" opacity="0.65"/>
  </svg>`;
}

/**
 * 가운데 480px 가짜 제타 채팅 화면을 구성한다.
 */
export function mountFakeChat(chatEl, { onRollRequest, onSendMessage }) {
  chatEl.innerHTML = `
    <header class="zeta-chat-header">
      <div class="zeta-chat-char">
        <div class="zeta-avatar">세</div>
        <div>
          <div class="zeta-chat-title">세린 · 오래된 시계탑</div>
          <div class="zeta-chat-sub">캐릭터 채팅 · 판정 방</div>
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
          <span class="zeta-roll-chip">눈 10 · 예</span><br />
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
        <span>잠김</span>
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
    if (onRollRequest) onRollRequest();
  });

  function handleSend() {
    const text = inputEl.value.trim() || '조심스럽게 다음 행동을 이어 간다.';
    const sentInfo = onSendMessage ? onSendMessage(text) : null;

    const msg = document.createElement('div');
    msg.className = 'zeta-msg is-user';
    const chipHtml = sentInfo
      ? `<span class="zeta-roll-chip">눈 ${sentInfo.finalFace} · ${sentInfo.outcome.label}${sentInfo.usedLuck ? ' (운 +1)' : ''}</span><br />`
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

  function update({ status, result, extensionEnabled }) {
    if (!extensionEnabled) {
      diceBtn.disabled = true;
      diceLabel.textContent = '꺼짐';
      lockedBanner.classList.remove('is-visible');
      return;
    }

    if (status === 'rolling') {
      diceBtn.disabled = true;
      diceLabel.textContent = '굴리는 중';
      lockedBanner.classList.remove('is-visible');
    } else if (status === 'locked' && result) {
      diceBtn.disabled = true;
      diceLabel.textContent = `눈 ${result.finalFace}`;
      lockedText.innerHTML = `<strong>${result.finalFace} · ${result.outcome.label}</strong> — ${LOCKED_STATUS_TEXT}`;
      lockedBanner.classList.add('is-visible');
    } else {
      diceBtn.disabled = false;
      diceLabel.textContent = '굴리기';
      lockedBanner.classList.remove('is-visible');
    }
  }

  return { update };
}

function escapeHtml(str) {
  return String(str)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;');
}

/**
 * 시안 바깥(왼쪽 아래 구석) 상태 전환기 생성
 */
export function mountStateSwitcher({ currentId, label, onSelectState }) {
  const host = document.createElement('aside');
  host.className = 'proto-switcher';
  host.setAttribute('aria-label', '시안 상태 전환기');

  const states = [
    { id: 'idle', label: '대기' },
    { id: 'rolling', label: '굴리는 중' },
    { id: 'result-normal', label: '결과(평소)' },
    { id: 'result-12', label: '결과(12)' },
    { id: 'result-1', label: '결과(1)' },
    { id: 'settings', label: '설정 열림' },
  ];

  const navItems = [
    { id: 'index', href: './index.html', text: '목록' },
    { id: 'a', href: './a.html', text: 'A' },
    { id: 'b', href: './b.html', text: 'B' },
    { id: 'c', href: './c.html', text: 'C' },
    { id: 'd', href: './d.html', text: 'D' },
  ];

  host.innerHTML = `
    <div class="proto-switcher-head">
      <span class="proto-switcher-title">${escapeHtml(label)}</span>
      <nav class="proto-nav-links" aria-label="시안 이동">
        ${navItems
          .map(
            (n) =>
              `<a class="proto-nav-link ${n.id === currentId ? 'is-current' : ''}" href="${n.href}">${n.text}</a>`
          )
          .join('')}
      </nav>
    </div>
    <div class="proto-state-grid">
      ${states
        .map(
          (s) =>
            `<button type="button" class="proto-state-btn" data-proto-state="${s.id}">${s.label}</button>`
        )
        .join('')}
    </div>
    <div class="proto-switcher-foot">
      <span>시안 밖 테스트 도구</span>
      <span data-proto-width></span>
    </div>
  `;

  document.body.appendChild(host);

  const buttons = Array.from(host.querySelectorAll('[data-proto-state]'));
  const widthEl = host.querySelector('[data-proto-width]');

  buttons.forEach((btn) => {
    btn.addEventListener('click', () => {
      const stateId = btn.dataset.protoState;
      setActive(stateId);
      if (onSelectState) onSelectState(stateId);
    });
  });

  function setActive(stateId) {
    buttons.forEach((b) => {
      b.classList.toggle('is-active', b.dataset.protoState === stateId);
    });
  }

  function updateViewportMeta() {
    const vw = window.innerWidth;
    const rightMargin = Math.max(0, Math.round((vw - 480) / 2));
    widthEl.textContent = `${vw}px · 여백 ${rightMargin}px`;
  }

  window.addEventListener('resize', updateViewportMeta);
  updateViewportMeta();

  return { setActive };
}

/**
 * 3D 주사위 판(stage.js) 어댑터.
 * Three.js 또는 WebGL 로드에 실패해도 오각형 대체 그림으로 동일하게 동작한다.
 */
export function createStageAdapter(mountEl, { initialTheme = 'obsidian', initialBoard = 'altar' } = {}) {
  mountEl.classList.add('dice-stage-mount');
  mountEl.dataset.theme = initialTheme;
  mountEl.dataset.board = initialBoard;
  mountEl.dataset.face = '12';

  mountEl.innerHTML = `
    <div class="dice-stage-board-tint" aria-hidden="true"></div>
    <div class="dice-fallback" aria-hidden="true">
      <div class="dice-fallback-board">
        <div class="dice-fallback-pentagon">
          <span class="dice-fallback-num" data-fallback-num>12</span>
        </div>
      </div>
    </div>
  `;

  const fallbackNumEl = mountEl.querySelector('[data-fallback-num]');

  let stage = null;
  let stageReady = false;
  let currentTheme = initialTheme;
  let currentFace = 12;
  let previewToken = 0;
  let fallbackTimer = null;

  // 초기에는 대체 그림을 보여 두고, 3D 판이 준비되면 부드럽게 전환
  mountEl.classList.add('is-fallback');

  const readyPromise = (async () => {
    try {
      const mod = await import('../dice-stage/stage.js');
      if (typeof mod.createDiceStage !== 'function') {
        throw new Error('createDiceStage not found');
      }
      stage = mod.createDiceStage(mountEl, { theme: currentTheme });
      stageReady = true;
      mountEl.classList.remove('is-fallback');
      stage.roll(currentFace, { instant: true });
      stage.resize();
    } catch (_err) {
      stageReady = false;
      mountEl.classList.add('is-fallback');
    }
  })();

  let resizeRaf = null;
  const ro = new ResizeObserver(() => {
    if (!stageReady || !stage) return;
    if (resizeRaf) cancelAnimationFrame(resizeRaf);
    resizeRaf = requestAnimationFrame(() => {
      resizeRaf = null;
      if (stage && mountEl.clientWidth > 0 && mountEl.clientHeight > 0) {
        stage.resize();
      }
    });
  });
  ro.observe(mountEl);

  function stopPreview() {
    previewToken += 1;
    if (fallbackTimer) {
      clearTimeout(fallbackTimer);
      fallbackTimer = null;
    }
    mountEl.classList.remove('is-rolling');
  }

  function setFallbackFace(face) {
    currentFace = Math.max(1, Math.min(12, Math.round(Number(face) || 12)));
    mountEl.dataset.face = String(currentFace);
    fallbackNumEl.textContent = String(currentFace);
  }

  async function roll(face, { motion = 'full', instant = false } = {}) {
    stopPreview();
    const target = Math.max(1, Math.min(12, Math.round(Number(face) || 1)));
    setFallbackFace(target);

    await readyPromise;

    if (stageReady && stage) {
      if (instant || motion === 'off') {
        return stage.roll(target, { instant: true });
      }
      const duration = motion === 'short' ? 480 : undefined;
      return stage.roll(target, duration ? { duration } : {});
    }

    // 대체 오각형 굴림 연출
    if (instant || motion === 'off') {
      mountEl.classList.remove('is-rolling');
      return { face: target, skipped: true };
    }

    const dur = motion === 'short' ? 450 : 920;
    mountEl.classList.add('is-rolling');
    return new Promise((resolve) => {
      fallbackTimer = setTimeout(() => {
        fallbackTimer = null;
        mountEl.classList.remove('is-rolling');
        setFallbackFace(target);
        resolve({ face: target, skipped: false });
      }, dur);
    });
  }

  async function showStatic(face) {
    stopPreview();
    const target = Math.max(1, Math.min(12, Math.round(Number(face) || 12)));
    setFallbackFace(target);
    await readyPromise;
    if (stageReady && stage) {
      stage.roll(target, { instant: true });
    }
  }

  /**
   * 상태 전환기에서 "굴리는 중"을 눌렀을 때 주사위가 굴러가는 장면을 계속 보여 준다.
   */
  async function startRollingPreview() {
    stopPreview();
    const myToken = previewToken;
    mountEl.classList.add('is-rolling');
    await readyPromise;

    if (myToken !== previewToken) return;

    if (!stageReady || !stage) {
      // 대체 그림은 CSS 회전 애니메이션으로 유지
      fallbackNumEl.textContent = '?';
      return;
    }

    const demoFaces = [8, 5, 11, 4, 9];
    let idx = 0;
    const loop = async () => {
      if (myToken !== previewToken) return;
      const nextFace = demoFaces[idx % demoFaces.length];
      idx += 1;
      await stage.roll(nextFace, { duration: 1350 });
      if (myToken !== previewToken) return;
      fallbackTimer = setTimeout(loop, 220);
    };
    loop();
  }

  function setTheme(theme) {
    currentTheme = theme;
    mountEl.dataset.theme = theme;
    if (stageReady && stage) {
      stage.setTheme(theme);
    }
  }

  function setBoard(boardId) {
    mountEl.dataset.board = boardId;
  }

  function resize() {
    if (stageReady && stage && mountEl.clientWidth > 0 && mountEl.clientHeight > 0) {
      stage.resize();
    }
  }

  return {
    roll,
    showStatic,
    startRollingPreview,
    stopPreview,
    setTheme,
    setBoard,
    resize,
  };
}

/**
 * 네 시안이 공유하는 패널 상태 스토어와 액션
 */
export function createPanelController({
  initialTheme = 'obsidian',
  initialBoard = 'altar',
  stageAdapter,
  chatApi,
  switcherApi,
  onRender,
}) {
  const state = {
    status: 'idle', // 'idle' | 'rolling' | 'locked'
    result: null, // { rawFace, finalFace, usedLuck, outcome }
    luck: 2, // 이 방에 쌓인 운 (0~3)
    betLuck: false, // 이번 굴림에 운 1개 걸기
    history: [...HISTORY_SAMPLE],
    diceSkin: initialTheme,
    boardSkin: initialBoard,
    motion: 'full', // 'full' | 'short' | 'off'
    collapsed: false,
    extensionEnabled: true,
    settingsOpen: false,
    activePreset: 'idle',
  };

  let rollSeq = 0;

  function notify() {
    if (chatApi) {
      chatApi.update({
        status: state.status,
        result: state.result,
        extensionEnabled: state.extensionEnabled,
      });
    }
    if (switcherApi) {
      switcherApi.setActive(state.activePreset);
    }
    if (onRender) onRender(state);
  }

  function makeResult(rawFace, usedLuck) {
    const finalFace = usedLuck ? Math.min(12, rawFace + 1) : rawFace;
    return {
      rawFace,
      finalFace,
      usedLuck,
      outcome: getOutcomeForFace(finalFace),
    };
  }

  async function triggerRoll(forcedRawFace = null) {
    if (!state.extensionEnabled) return;
    if (state.status === 'rolling' || state.status === 'locked') return;

    const mySeq = ++rollSeq;
    const useLuck = state.betLuck && state.luck > 0;
    if (useLuck) {
      state.luck = Math.max(0, state.luck - 1);
    }
    state.betLuck = false;
    state.settingsOpen = false;
    state.collapsed = false;
    state.status = 'rolling';
    state.result = null;
    state.activePreset = 'rolling';
    notify();

    const rawFace =
      forcedRawFace !== null
        ? forcedRawFace
        : Math.floor(Math.random() * 12) + 1;
    const nextResult = makeResult(rawFace, useLuck);

    if (stageAdapter) {
      await stageAdapter.roll(nextResult.finalFace, { motion: state.motion });
    }

    if (mySeq !== rollSeq) return;

    state.status = 'locked';
    state.result = nextResult;
    state.history = [...state.history.slice(-8), nextResult.finalFace];
    state.activePreset =
      nextResult.finalFace === 12
        ? 'result-12'
        : nextResult.finalFace === 1
          ? 'result-1'
          : 'result-normal';
    notify();
  }

  function sendMessage() {
    if (state.status !== 'locked' || !state.result) {
      return null;
    }
    const sent = state.result;
    // "아니" 계열이 나온 메시지를 보내면 운을 하나 얻는다 (최대 3)
    if (!sent.outcome.isYes && state.luck < 3) {
      state.luck += 1;
    }
    state.status = 'idle';
    state.result = null;
    state.activePreset = 'idle';
    notify();
    return sent;
  }

  function toggleBetLuck() {
    if (!state.extensionEnabled || state.status !== 'idle') return;
    if (!state.betLuck && state.luck <= 0) return;
    state.betLuck = !state.betLuck;
    notify();
  }

  function setLuckCount(n) {
    state.luck = Math.max(0, Math.min(3, n));
    if (state.luck === 0) state.betLuck = false;
    notify();
  }

  function setDiceSkin(skinId) {
    state.diceSkin = skinId;
    const theme = getSkinTheme(skinId);
    if (stageAdapter) stageAdapter.setTheme(theme);
    notify();
  }

  function setBoardSkin(boardId) {
    state.boardSkin = boardId;
    if (stageAdapter) stageAdapter.setBoard(boardId);
    notify();
  }

  function setMotion(motionId) {
    state.motion = motionId;
    notify();
  }

  function setCollapsed(flag) {
    state.collapsed = Boolean(flag);
    notify();
    if (!state.collapsed && stageAdapter) {
      requestAnimationFrame(() => stageAdapter.resize());
    }
  }

  function setExtensionEnabled(flag) {
    state.extensionEnabled = Boolean(flag);
    if (!state.extensionEnabled && stageAdapter) {
      stageAdapter.stopPreview();
    }
    notify();
  }

  function setSettingsOpen(flag) {
    state.settingsOpen = Boolean(flag);
    if (state.settingsOpen) {
      state.activePreset = 'settings';
    } else {
      state.activePreset =
        state.status === 'rolling'
          ? 'rolling'
          : state.status === 'locked' && state.result
            ? state.result.finalFace === 12
              ? 'result-12'
              : state.result.finalFace === 1
                ? 'result-1'
                : 'result-normal'
            : 'idle';
    }
    notify();
  }

  /**
   * 외부 상태 전환기 프리셋 적용 (6가지 상태 즉시 전환)
   */
  function applyPreset(presetId) {
    rollSeq += 1;
    if (stageAdapter) stageAdapter.stopPreview();

    state.extensionEnabled = true;
    state.collapsed = false;
    state.activePreset = presetId;

    if (presetId === 'idle') {
      state.settingsOpen = false;
      state.status = 'idle';
      state.result = null;
      state.betLuck = false;
      if (stageAdapter) stageAdapter.showStatic(state.history[state.history.length - 1] || 10);
    } else if (presetId === 'rolling') {
      state.settingsOpen = false;
      state.status = 'rolling';
      state.result = null;
      if (stageAdapter) stageAdapter.startRollingPreview();
    } else if (presetId === 'result-normal') {
      state.settingsOpen = false;
      state.status = 'locked';
      state.result = makeResult(7, false);
      if (stageAdapter) stageAdapter.roll(7, { motion: state.motion === 'off' ? 'off' : 'short' });
    } else if (presetId === 'result-12') {
      state.settingsOpen = false;
      state.status = 'locked';
      state.result = makeResult(12, false);
      if (stageAdapter) stageAdapter.roll(12, { motion: state.motion });
    } else if (presetId === 'result-1') {
      state.settingsOpen = false;
      state.status = 'locked';
      state.result = makeResult(1, false);
      if (stageAdapter) stageAdapter.roll(1, { motion: state.motion });
    } else if (presetId === 'settings') {
      state.settingsOpen = true;
      if (state.status === 'rolling') {
        state.status = 'idle';
        state.result = null;
      }
      if (stageAdapter) stageAdapter.showStatic(state.result ? state.result.finalFace : 10);
    }

    notify();
  }

  return {
    state,
    triggerRoll,
    sendMessage,
    toggleBetLuck,
    setLuckCount,
    setDiceSkin,
    setBoardSkin,
    setMotion,
    setCollapsed,
    setExtensionEnabled,
    setSettingsOpen,
    applyPreset,
    notify,
  };
}
