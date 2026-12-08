import {
  ENCOUNTERS,
  GENRES,
  GENRE_ORDER,
  createGenreSynthSound,
  formatChatText,
  svgDiceIcon,
  svgGenreMotif,
  svgKindEmblem,
  svgPentagonDot,
} from './shared-d.js';

const PLAY_ALL_GAP_MS = 380;

const $ = (id) => document.getElementById(id);

const shell = $('shell');
const chatAvatar = $('chat-avatar');
const chatTitle = $('chat-title');
const chatSub = $('chat-sub');
const chatBody = $('chat-body');
const zetaSuggestList = $('zeta-suggest-list');
const attemptInput = $('attempt-input');
const chatDiceBtn = $('chat-dice-btn');
const chatDiceIcon = $('chat-dice-icon');
const sendBtn = $('send-btn');

const narrowBar = $('narrow-bar');
const narrowEmblem = $('narrow-emblem');
const narrowLabel = $('narrow-label');

const luckToggle = $('luck-toggle');
const encEmblem = $('enc-emblem');
const encWord = $('enc-word');
const diceDock = $('dice-dock');
const dicePad = $('dice-pad');
const journeyDots = $('journey-dots');

const fxStage = $('fx-stage');
const switcher = $('switcher');
const switcherCollapse = $('switcher-collapse');
const switcherStatus = $('switcher-status');
const toastEl = $('toast');

// 정적 아이콘과 12개 장르 문양 SVG 주입
chatDiceIcon.innerHTML = svgDiceIcon();
for (const el of fxStage.querySelectorAll('[data-fx-motif]')) {
  el.innerHTML = svgGenreMotif(el.dataset.fxMotif);
}

const sound = createGenreSynthSound();

const prefersReduced =
  typeof window !== 'undefined' &&
  window.matchMedia &&
  window.matchMedia('(prefers-reduced-motion: reduce)').matches;

const state = {
  genre: 'vn',
  kind: 'opportunity',
  fxActive: false,
  playAllActive: false,
  playAllIndex: 0,
  reducedMotion: Boolean(prefersReduced),
  soundOn: false,
  narrowSim: false,
  luckArmed: false,
  // 켜면 열두 연출을 정말 구별되는 일곱 가지로 묶어 재생한다.
  grouped: true,
};

/*
 * 일곱 묶음. 장르마다 어느 연출을 쓰는지 정한다. 고칠 때는 이 표만 바꾸면 된다.
 * 스쳐 지나가도 한눈에 구별되는 연출만 남겼다(상태창, 붓획, 봉랍, 두근, 컷인, 조임, 장 전환).
 * 빠진 것: 균열(철벽/혐관. 보기에 좋지 않아 뺐다), 스포트라이트(미스테리), 세 갈래 분할(다각관계),
 * 두 색 스밈(BL), 기본 오각형.
 */
const FX_GROUP = {
  romance: 'romance', // 두근
  bl: 'romance',
  'modern-fantasy': 'modern-fantasy', // 상태창
  mystery: 'modern-fantasy',
  wuxia: 'wuxia', // 붓획
  rofan: 'rofan', // 봉랍
  school: 'school', // 컷인
  obsession: 'obsession', // 조임
  coldwar: 'obsession',
  vn: 'vn', // 장 전환
  polygon: 'vn',
  default: 'vn',
};
const FX_GROUP_NAME = {
  romance: '두근',
  'modern-fantasy': '상태창',
  wuxia: '붓획',
  rofan: '봉랍',
  school: '컷인',
  obsession: '조임',
  vn: '장 전환',
};

/** 아예 뺀 연출. 묶음을 꺼도 재생하지 않고 대신할 연출을 쓴다. */
const FX_REMOVED = { coldwar: 'obsession' };

/** 지금 장르에서 실제로 재생할 연출의 장르 키 */
function fxKeyFor(genreKey) {
  if (state.grouped) return FX_GROUP[genreKey] || 'vn';
  return FX_REMOVED[genreKey] || genreKey;
}

let fxTimer = null;
let playAllTimer = null;
let toastTimer = null;
let fxGuardUntil = 0;
let fxDismissedAt = -Infinity;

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
  }, 2000);
}

function pulseDiceDock() {
  if (state.reducedMotion) return;
  diceDock.dataset.pulse = 'false';
  void diceDock.offsetWidth;
  diceDock.dataset.pulse = 'true';
}

function applyEncounterTheme(kindKey) {
  const enc = ENCOUNTERS[kindKey] || ENCOUNTERS.opportunity;
  const root = document.documentElement;
  root.style.setProperty('--enc-color', enc.color);
  root.style.setProperty('--enc-bg', enc.bgTint);
  root.style.setProperty('--enc-border', enc.borderTint);
  root.style.setProperty('--enc-glow', enc.glow);

  encEmblem.innerHTML = svgKindEmblem(enc.key, 15);
  encWord.textContent = enc.name;
  narrowEmblem.innerHTML = svgKindEmblem(enc.key, 15);
  narrowLabel.textContent = enc.name;
  attemptInput.placeholder = enc.placeholder;
}

function renderChat(genreKey) {
  const genre = GENRES[genreKey] || GENRES.vn;
  chatAvatar.textContent = genre.avatar;
  chatTitle.textContent = genre.roomTitle;
  chatSub.textContent = genre.roomSub;

  chatBody.innerHTML = '';
  genre.messages.forEach((m, idx) => {
    const wrap = document.createElement('div');
    wrap.className = 'msg-wrap ' + m.role;

    if (m.role === 'npc') {
      const sp = document.createElement('div');
      sp.className = 'msg-speaker';
      sp.textContent = m.speaker || genre.speaker;
      wrap.appendChild(sp);
    }

    const bubble = document.createElement('article');
    bubble.className = 'msg ' + m.role;
    bubble.innerHTML = formatChatText(m.text);
    wrap.appendChild(bubble);

    if (m.role === 'npc' && idx === genre.messages.length - 1) {
      const tools = document.createElement('div');
      tools.className = 'msg-zeta-tools';

      const regen = document.createElement('button');
      regen.type = 'button';
      regen.className = 'msg-tool-btn';
      regen.textContent = '다시 받기';
      regen.addEventListener('click', () => {
        if (performance.now() - fxDismissedAt < 250) return;
        stopPlayAll();
        playFx();
      });

      const edit = document.createElement('button');
      edit.type = 'button';
      edit.className = 'msg-tool-btn';
      edit.textContent = '수정';
      edit.addEventListener('click', () => showToast('연출 갤러리 시안이에요'));

      tools.append(regen, edit);
      wrap.appendChild(tools);
    }

    chatBody.appendChild(wrap);
  });
  chatBody.scrollTop = chatBody.scrollHeight;

  // 추천 답변
  zetaSuggestList.innerHTML = '';
  genre.suggestions.forEach((text) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'suggest-btn';
    btn.textContent = text.replace(/\*/g, '');
    btn.addEventListener('click', () => {
      attemptInput.value = text;
      attemptInput.focus();
    });
    zetaSuggestList.appendChild(btn);
  });

  // 여정 오각형 점들 (글자 0자)
  journeyDots.innerHTML = '';
  genre.journey.forEach((item) => {
    const span = document.createElement('span');
    span.className = 'journey-pent';
    span.innerHTML = svgPentagonDot(item.tier);
    span.dataset.tip = `${item.face} ${item.label}`;
    span.setAttribute('aria-label', `${item.face} ${item.label}`);
    journeyDots.appendChild(span);
  });
}

function renderLayout() {
  const narrow = isNarrowLayout();
  shell.dataset.narrow = String(state.narrowSim);
  shell.dataset.reduced = String(state.reducedMotion);
  document.body.dataset.reduced = String(state.reducedMotion);
  narrowBar.hidden = !narrow;
  fxStage.dataset.narrow = String(narrow);
}

function syncSwitcher() {
  const genre = GENRES[state.genre] || GENRES.vn;
  const enc = ENCOUNTERS[state.kind] || ENCOUNTERS.opportunity;

  for (const b of switcher.querySelectorAll('button[data-genre]')) {
    b.setAttribute('aria-pressed', String(b.dataset.genre === state.genre));
  }
  for (const b of switcher.querySelectorAll('button[data-kind]')) {
    b.setAttribute('aria-pressed', String(b.dataset.kind === state.kind));
  }

  const playAllBtn = switcher.querySelector('button[data-action="play-all"]');
  if (playAllBtn) {
    playAllBtn.setAttribute('aria-pressed', String(state.playAllActive));
    playAllBtn.textContent = state.playAllActive ? '차례로 보기 멈춤' : '모두 차례로 보기';
  }

  const reducedBtn = switcher.querySelector('button[data-toggle="reduced-motion"]');
  const soundBtn = switcher.querySelector('button[data-toggle="sound"]');
  const narrowBtn = switcher.querySelector('button[data-toggle="narrow"]');
  const groupedBtn = switcher.querySelector('button[data-toggle="grouped"]');
  if (reducedBtn) reducedBtn.setAttribute('aria-pressed', String(state.reducedMotion));
  if (soundBtn) soundBtn.setAttribute('aria-pressed', String(state.soundOn));
  if (narrowBtn) narrowBtn.setAttribute('aria-pressed', String(state.narrowSim));
  if (groupedBtn) groupedBtn.setAttribute('aria-pressed', String(state.grouped));

  const fxGenre = GENRES[fxKeyFor(genre.key)] || genre;
  const fxName = state.grouped ? ` · ${FX_GROUP_NAME[fxGenre.key] || fxGenre.shortName}` : '';
  if (state.playAllActive) {
    switcherStatus.textContent = `${state.playAllIndex + 1} / ${GENRE_ORDER.length} · ${genre.shortName}${fxName}`;
  } else {
    const sec = (fxGenre.durationMs / 1000).toFixed(2);
    switcherStatus.textContent = `${genre.shortName}${fxName} · ${enc.name} · ${sec}초`;
  }
}

// ── 등장 연출 재생 / 즉시 종료 ──
function stopFx(withDockPulse = true) {
  clearTimeout(fxTimer);
  fxTimer = null;
  if (!state.fxActive) return;
  state.fxActive = false;
  fxStage.dataset.active = 'false';
  fxStage.setAttribute('aria-hidden', 'true');
  if (withDockPulse) {
    pulseDiceDock();
  }
}

function playFx({ onComplete = null } = {}) {
  stopFx(false);
  // 가짜 채팅은 고른 장르의 것을 그대로 두고, 연출만 묶음표에 따라 바꾼다.
  const genre = GENRES[fxKeyFor(state.genre)] || GENRES.vn;
  const enc = ENCOUNTERS[state.kind] || ENCOUNTERS.opportunity;
  applyEncounterTheme(enc.key);

  if (state.reducedMotion) {
    if (onComplete) {
      fxTimer = setTimeout(() => {
        fxTimer = null;
        onComplete();
      }, 650);
    }
    return;
  }

  for (const el of fxStage.querySelectorAll('[data-fx-word]')) {
    el.textContent = enc.name;
  }
  for (const el of fxStage.querySelectorAll('[data-fx-en]')) {
    el.textContent = enc.enTag;
  }

  fxStage.dataset.genre = genre.key;
  fxStage.dataset.kind = enc.key;
  fxStage.dataset.narrow = String(isNarrowLayout());
  fxStage.dataset.active = 'false';
  void fxStage.offsetWidth;
  fxStage.dataset.active = 'true';
  fxStage.setAttribute('aria-hidden', 'false');

  state.fxActive = true;
  fxGuardUntil = performance.now() + 90;
  sound.playGenre(genre.key, enc.key);

  fxTimer = setTimeout(() => {
    stopFx(true);
    if (onComplete) onComplete();
  }, genre.durationMs);
}

function selectGenre(genreKey, { useDefaultKind = true, autoPlay = true } = {}) {
  const genre = GENRES[genreKey];
  if (!genre) return;
  state.genre = genre.key;
  if (useDefaultKind) {
    state.kind = genre.defaultKind;
  }
  renderChat(state.genre);
  applyEncounterTheme(state.kind);
  renderLayout();
  syncSwitcher();
  if (autoPlay) {
    playFx();
  }
}

function selectKind(kindKey, { autoPlay = true } = {}) {
  if (!ENCOUNTERS[kindKey]) return;
  state.kind = kindKey;
  applyEncounterTheme(state.kind);
  syncSwitcher();
  if (autoPlay) {
    playFx();
  }
}

// ── 모두 차례로 보기 (11개 장르 순차 재생) ──
function stopPlayAll() {
  clearTimeout(playAllTimer);
  playAllTimer = null;
  if (!state.playAllActive) return;
  state.playAllActive = false;
  syncSwitcher();
}

function runPlayAllStep(idx) {
  if (!state.playAllActive) return;
  if (idx >= GENRE_ORDER.length) {
    state.playAllActive = false;
    syncSwitcher();
    showToast('열한 개 장르를 모두 재생했어요');
    return;
  }

  state.playAllIndex = idx;
  const genreKey = GENRE_ORDER[idx];
  const genre = GENRES[genreKey];
  state.genre = genre.key;
  state.kind = genre.defaultKind;

  renderChat(state.genre);
  applyEncounterTheme(state.kind);
  renderLayout();
  syncSwitcher();

  playFx({
    onComplete() {
      if (!state.playAllActive) return;
      playAllTimer = setTimeout(() => {
        runPlayAllStep(idx + 1);
      }, PLAY_ALL_GAP_MS);
    },
  });
}

function startPlayAll() {
  stopPlayAll();
  stopFx(false);
  state.playAllActive = true;
  state.playAllIndex = 0;
  runPlayAllStep(0);
}

// ── 이벤트 연결 ──
switcherCollapse.addEventListener('click', () => {
  const collapsed = switcher.dataset.collapsed === 'true';
  switcher.dataset.collapsed = String(!collapsed);
  switcherCollapse.setAttribute('aria-expanded', String(collapsed));
  switcherCollapse.textContent = collapsed ? '접기' : '열기';
});

switcher.addEventListener('click', (e) => {
  const genreBtn = e.target.closest('button[data-genre]');
  if (genreBtn) {
    stopPlayAll();
    selectGenre(genreBtn.dataset.genre, { useDefaultKind: true, autoPlay: true });
    return;
  }

  const kindBtn = e.target.closest('button[data-kind]');
  if (kindBtn) {
    stopPlayAll();
    selectKind(kindBtn.dataset.kind, { autoPlay: true });
    return;
  }

  const actionBtn = e.target.closest('button[data-action]');
  if (actionBtn) {
    const action = actionBtn.dataset.action;
    if (action === 'play') {
      stopPlayAll();
      playFx();
    } else if (action === 'play-all') {
      if (state.playAllActive) {
        stopPlayAll();
        stopFx(true);
      } else {
        startPlayAll();
      }
    }
    return;
  }

  const toggleBtn = e.target.closest('button[data-toggle]');
  if (toggleBtn) {
    const key = toggleBtn.dataset.toggle;
    if (key === 'reduced-motion') {
      state.reducedMotion = !state.reducedMotion;
      if (state.reducedMotion) {
        stopFx(false);
      }
      renderLayout();
      syncSwitcher();
    } else if (key === 'sound') {
      state.soundOn = !state.soundOn;
      sound.setEnabled(state.soundOn);
      syncSwitcher();
      if (state.soundOn) sound.clickTick();
    } else if (key === 'narrow') {
      state.narrowSim = !state.narrowSim;
      renderLayout();
      syncSwitcher();
    } else if (key === 'grouped') {
      state.grouped = !state.grouped;
      stopPlayAll();
      syncSwitcher();
      playFx();
    }
  }
});

// 주사위 판 / 주사위 버튼 눌러도 현재 연출 다시 재생 (연출 즉시 종료 직후 중복 재생 방지)
dicePad.addEventListener('click', () => {
  if (performance.now() - fxDismissedAt < 250) return;
  stopPlayAll();
  playFx();
});

chatDiceBtn.addEventListener('click', () => {
  if (performance.now() - fxDismissedAt < 250) return;
  stopPlayAll();
  playFx();
});

luckToggle.addEventListener('click', () => {
  state.luckArmed = !state.luckArmed;
  luckToggle.setAttribute('aria-pressed', String(state.luckArmed));
  luckToggle.dataset.tip = state.luckArmed ? '운 걸림 · 눌러 취소' : '운 걸기 · 높은 눈';
});

sendBtn.addEventListener('click', () => {
  showToast('연출 갤러리 시안이에요. 왼쪽 아래에서 장르를 바꿔 보세요');
});

// 어디든 누르거나 아무 키나 누르면 즉시 종료
document.addEventListener(
  'pointerdown',
  (e) => {
    if (state.fxActive && performance.now() > fxGuardUntil) {
      fxDismissedAt = performance.now();
      stopFx(true);
      if (!e.target.closest('#switcher')) {
        stopPlayAll();
      }
    }
  },
  true
);

document.addEventListener('keydown', () => {
  if (state.fxActive && performance.now() > fxGuardUntil) {
    stopFx(true);
    stopPlayAll();
  }
});

window.addEventListener('resize', () => {
  renderLayout();
});

// 초기 화면 설정 (비주얼 노벨 · 기회)
selectGenre('vn', { useDefaultKind: true, autoPlay: false });
