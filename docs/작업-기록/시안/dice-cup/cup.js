// 컵 시안: 꾹 누르면 주사위가 컵에 담기고, 누른 채 움직이면 달그락거리고, 놓으면 쏟아진다.
// 흔들기는 손맛일 뿐이고 눈은 놓는 순간에 따로 뽑는다(흔든 정도와 무관).

import { createDiceStage } from './stage-cup.js';
import { createCupSound } from './sound.js';

const HOLD_MS = 150; // 이보다 오래 눌러야 "쥐기"다. 그 전에 떼면 클릭 한 번으로 본다
const SHAKE_REACH_PX = 64; // 이만큼 움직이면 컵이 끝까지 간다
const CLOSE_DELAY_MS = 1100; // 결과를 본 뒤 작은 판으로 돌아가기까지
const MINI = 0.3; // 평소 작은 판의 크기 (여백 전체가 1)

// 쥐었을 때 판이 얼마나 커지는지, 흔들 때 여백이 얼마나 달아오르는지
const SIZES = {
  small: { scale: MINI, glow: 0 },
  medium: { scale: 0.58, glow: 0.5 },
  large: { scale: 1, glow: 0.9 },
};

const marginEl = document.getElementById('margin');
const stageEl = document.getElementById('stage');
const pad = document.getElementById('cup-pad');
const holdHint = document.getElementById('hold-hint');
const holdCount = document.getElementById('hold-count');
const verdictEl = document.getElementById('verdict');
const verdictNum = document.getElementById('verdict-num');
const verdictLabel = document.getElementById('verdict-label');
const dockResult = document.getElementById('dock-result');
const dockHint = document.getElementById('dock-hint');
const flashEl = document.getElementById('flash');
const msgBadge = document.getElementById('msg-badge');
const labStat = document.getElementById('lab-stat');
const liveEl = document.getElementById('live');

const IDLE_HINT = dockHint.textContent;

function outcomeOf(face) {
  if (face === 1) return { label: '대실패', tier: 'fumble' };
  if (face <= 3) return { label: '실패', tier: 'fail' };
  if (face <= 5) return { label: '아까운 실패', tier: 'fail' };
  if (face <= 8) return { label: '겨우 성공', tier: 'success' };
  if (face <= 11) return { label: '성공', tier: 'success' };
  return { label: '대성공', tier: 'crit' };
}

// 1~12 를 치우침 없이 뽑는다
function randomFace() {
  const buf = new Uint8Array(1);
  do {
    crypto.getRandomValues(buf);
  } while (buf[0] >= 252);
  return (buf[0] % 12) + 1;
}

function nextFace() {
  return forcedFace === 'random' ? randomFace() : Number(forcedFace);
}

const sound = createCupSound();
let forcedFace = 'random';
let sizeMode = 'medium';
let tapMode = 'direct';
let scale = MINI;
let pressTimer = null; // 누른 뒤 HOLD_MS 를 기다리는 중
let hold = null; // 쥐고 있는 동안: { t0, x, y, auto, timers }
let closeTimer = null;

const stage = createDiceStage(stageEl, {
  theme: 'obsidian',
  callbacks: {
    onRattle(info) {
      sound.rattle(info);
      marginEl.style.setProperty('--energy', info.energy.toFixed(3));
      holdCount.textContent = '달그락 ' + info.count;
      if (scale <= MINI) dockHint.textContent = '놓으면 굴러요 · 달그락 ' + info.count;
    },
    onPour() {
      sound.pour();
    },
    onBounce(index) {
      sound.bounce(index);
    },
    // 주사위가 멈춘 그 순간에 결과 글자를 띄운다 (1 과 12 의 여운 연출을 기다리지 않는다)
    onSettle(face) {
      showVerdict(face);
      sound.settle(face);
    },
  },
});

// 판의 크기를 바꾼다. 작은 판일 때는 옆의 한 줄 정보가 결과와 안내를 맡는다.
function setScale(next) {
  scale = next;
  marginEl.style.setProperty('--cur', String(next));
  marginEl.dataset.compact = String(next <= MINI);
}

function showVerdict(face) {
  const o = outcomeOf(face);
  const special = face === 12 || face === 1;
  // 1 과 12 는 멈추는 순간에 여백 전체로 터진다. 멈춘 뒤에 커지므로 결과를 미리 흘리지 않는다.
  if (special) setScale(1);
  verdictNum.textContent = String(face);
  verdictLabel.textContent = o.label;
  verdictEl.dataset.tier = o.tier;
  verdictEl.hidden = scale <= MINI;
  dockResult.textContent = face + ' · ' + o.label;
  dockHint.textContent = IDLE_HINT;
  msgBadge.textContent = '판정 ' + face + ' · ' + o.label;
  msgBadge.hidden = false;
  liveEl.textContent = '주사위 ' + face + ', ' + o.label;
  if (special) {
    flashEl.dataset.kind = '';
    void flashEl.offsetWidth;
    flashEl.dataset.kind = face === 12 ? 'crit' : 'fumble';
  }
}

function scheduleClose() {
  clearTimeout(closeTimer);
  closeTimer = setTimeout(() => {
    if (hold) return;
    verdictEl.hidden = true;
    setScale(MINI);
  }, CLOSE_DELAY_MS);
}

function clearHoldTimers() {
  if (!hold) return;
  for (const id of hold.timers) clearTimeout(id);
  hold.timers = [];
}

function resetHoldUi() {
  pad.dataset.holding = 'false';
  holdHint.hidden = true;
  marginEl.style.setProperty('--energy', '0');
}

function beginHold(x, y) {
  if (hold) return false;
  if (!stage.cupBegin()) return false;
  clearTimeout(closeTimer);
  hold = { t0: performance.now(), x, y, auto: false, timers: [] };
  const size = SIZES[sizeMode];
  setScale(size.scale);
  marginEl.style.setProperty('--glow', String(size.glow));
  marginEl.style.setProperty('--energy', '0');
  pad.dataset.holding = 'true';
  verdictEl.hidden = true;
  holdCount.textContent = '';
  holdHint.hidden = scale <= MINI;
  if (scale <= MINI) dockHint.textContent = '놓으면 굴러요';
  return true;
}

// 컵을 기울여 쏟는다
function release() {
  if (!hold) return;
  clearHoldTimers();
  hold = null;
  resetHoldUi();

  const face = nextFace();
  const special = face === 1 || face === 12;
  stage.cupRelease(face, { duration: special ? 1120 : 980 }).then((res) => {
    if (!res) return;
    labStat.textContent =
      '쥐고 있던 시간 ' + (res.heldMs / 1000).toFixed(1) + '초 · 달그락 ' + res.rattles + '번 · 눈 ' + res.face;
    if (hold) return; // 벌써 다시 쥐었다
    // 움직임 줄이기 설정이면 굴림 없이 바로 멈추므로 여기서 결과를 띄운다
    if (res.skipped) showVerdict(res.face);
    scheduleClose();
  });
}

function cancelHold() {
  clearTimeout(pressTimer);
  pressTimer = null;
  if (!hold) return;
  clearHoldTimers();
  hold = null;
  resetHoldUi();
  dockHint.textContent = IDLE_HINT;
  stage.cupCancel();
  clearTimeout(closeTimer);
  closeTimer = setTimeout(() => {
    if (!hold) setScale(MINI);
  }, 260);
}

// 짧게 클릭했을 때: 컵 없이 작은 판 그대로 바로 굴리거나, 컵이 알아서 두 번 흔들고 쏟는다
function tapRoll() {
  if (hold) return;
  if (tapMode === 'cup') {
    if (!beginHold(0, 0)) return;
    hold.auto = true;
    hold.timers.push(setTimeout(() => stage.cupMove(0.9, -0.4), 240));
    hold.timers.push(setTimeout(() => stage.cupMove(-0.9, 0.5), 380));
    hold.timers.push(setTimeout(release, 540));
    return;
  }
  clearTimeout(closeTimer);
  verdictEl.hidden = true;
  const face = nextFace();
  const special = face === 1 || face === 12;
  stage.roll(face, { duration: special ? 1120 : 800 }).then((res) => {
    labStat.textContent = '컵 없이 바로 굴림 · 눈 ' + res.face;
    if (hold) return;
    if (res.skipped) showVerdict(res.face);
    scheduleClose();
  });
}

function pressDown(x, y) {
  if (hold || pressTimer !== null) return;
  sound.unlock();
  pressTimer = setTimeout(() => {
    pressTimer = null;
    beginHold(x, y);
  }, HOLD_MS);
}

function pressUp() {
  if (pressTimer !== null) {
    clearTimeout(pressTimer);
    pressTimer = null;
    tapRoll();
    return;
  }
  if (hold && !hold.auto) release();
}

// ── 마우스 · 터치 ──
pad.addEventListener('pointerdown', (e) => {
  if (e.button !== 0) return;
  pad.setPointerCapture(e.pointerId);
  pressDown(e.clientX, e.clientY);
});

pad.addEventListener('pointermove', (e) => {
  if (!hold || hold.auto) return;
  stage.cupMove((e.clientX - hold.x) / SHAKE_REACH_PX, (e.clientY - hold.y) / SHAKE_REACH_PX);
});

pad.addEventListener('pointerup', pressUp);
pad.addEventListener('pointercancel', cancelHold);
pad.addEventListener('contextmenu', (e) => e.preventDefault());

// ── 키보드: 스페이스나 엔터를 누르고 있으면 쥐고, 떼면 굴린다. Esc 는 내려놓기 ──
pad.addEventListener('keydown', (e) => {
  if (e.key !== ' ' && e.key !== 'Enter') return;
  e.preventDefault();
  if (e.repeat) return;
  pressDown(0, 0);
});

pad.addEventListener('keyup', (e) => {
  if (e.key !== ' ' && e.key !== 'Enter') return;
  e.preventDefault();
  pressUp();
});

pad.addEventListener('click', (e) => e.preventDefault());
window.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') cancelHold();
});
window.addEventListener('blur', cancelHold);

// ── 시험용 조작부 ──
function bindSeg(id, attr, onPick) {
  const seg = document.getElementById(id);
  seg.addEventListener('click', (e) => {
    const btn = e.target.closest('button[' + attr + ']');
    if (!btn) return;
    for (const b of seg.querySelectorAll('button')) b.setAttribute('aria-pressed', String(b === btn));
    onPick(btn.getAttribute(attr));
  });
}

bindSeg('face-seg', 'data-face', (v) => {
  forcedFace = v;
});

bindSeg('size-seg', 'data-size', (v) => {
  sizeMode = v;
});

bindSeg('tap-seg', 'data-tap', (v) => {
  tapMode = v;
});

bindSeg('theme-seg', 'data-theme', (v) => {
  stage.setTheme(v);
  sound.setTheme(v);
});

const soundToggle = document.getElementById('sound-toggle');
soundToggle.addEventListener('click', () => {
  const on = soundToggle.getAttribute('aria-pressed') !== 'true';
  soundToggle.setAttribute('aria-pressed', String(on));
  soundToggle.textContent = on ? '켜짐' : '꺼짐';
  sound.setEnabled(on);
});

window.addEventListener('resize', () => stage.resize());

// 처음에는 마지막 결과(예시로 10)가 작은 판에 놓여 있다
stage.roll(10, { instant: true });
dockResult.textContent = '10 · 성공';

// 주소 끝에 #selftest 를 붙이면 손 대신 정해진 순서로 흔들고 굴린다 (마우스 없이 손맛 수치를 확인하려고)
if (location.hash.includes('selftest')) {
  setTimeout(() => {
    beginHold(0, 0);
    let i = 0;
    const shaker = setInterval(() => {
      i += 1;
      stage.cupMove(i % 2 ? 1 : -1, i % 3 ? 0.5 : -0.6);
    }, 130);
    setTimeout(() => {
      clearInterval(shaker);
      release();
    }, 1900);
  }, 900);
}
