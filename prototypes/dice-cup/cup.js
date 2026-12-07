// 컵 시안: 꾹 누르면 주사위가 컵에 담기고, 누른 채 움직이면 달그락거리고, 놓으면 쏟아진다.
// 흔들기는 손맛일 뿐이고 눈은 놓는 순간에 따로 뽑는다(흔든 정도와 무관).

import { createDiceStage } from './stage-cup.js';
import { createCupSound } from './sound.js';

const TAP_MS = 240; // 이보다 짧게 눌렀다 떼면 "한 번 클릭"으로 보고 알아서 짧게 흔든 뒤 굴린다
const SHAKE_REACH_PX = 64; // 이만큼 움직이면 컵이 끝까지 간다
const CLOSE_DELAY_MS = 1100; // 결과를 본 뒤 작은 판으로 돌아가기까지

const marginEl = document.getElementById('margin');
const stageWrap = document.getElementById('stage-wrap');
const stageEl = document.getElementById('stage');
const pad = document.getElementById('cup-pad');
const holdHint = document.getElementById('hold-hint');
const holdCount = document.getElementById('hold-count');
const verdictEl = document.getElementById('verdict');
const verdictNum = document.getElementById('verdict-num');
const verdictLabel = document.getElementById('verdict-label');
const dockResult = document.getElementById('dock-result');
const flashEl = document.getElementById('flash');
const msgBadge = document.getElementById('msg-badge');
const labStat = document.getElementById('lab-stat');
const liveEl = document.getElementById('live');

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

const sound = createCupSound();
let forcedFace = 'random';
let hold = null; // 쥐고 있는 동안: { t0, x, y, auto, timers }
let closeTimer = null;

const stage = createDiceStage(stageEl, {
  theme: 'obsidian',
  callbacks: {
    onRattle(info) {
      sound.rattle(info);
      marginEl.style.setProperty('--energy', info.energy.toFixed(3));
      holdCount.textContent = '달그락 ' + info.count;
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

function setOpen(open) {
  stageWrap.dataset.open = String(open);
  marginEl.dataset.open = String(open);
}

function showVerdict(face) {
  const o = outcomeOf(face);
  verdictNum.textContent = String(face);
  verdictLabel.textContent = o.label;
  verdictEl.dataset.tier = o.tier;
  verdictEl.hidden = false;
  dockResult.textContent = face + ' · ' + o.label;
  msgBadge.textContent = '판정 ' + face + ' · ' + o.label;
  msgBadge.hidden = false;
  liveEl.textContent = '주사위 ' + face + ', ' + o.label;
  if (face === 12 || face === 1) {
    flashEl.dataset.kind = '';
    void flashEl.offsetWidth;
    flashEl.dataset.kind = face === 12 ? 'crit' : 'fumble';
  }
}

function clearHoldTimers() {
  if (!hold) return;
  for (const id of hold.timers) clearTimeout(id);
  hold.timers = [];
}

function beginHold(x, y) {
  if (hold) return false;
  sound.unlock();
  if (!stage.cupBegin()) return false;
  clearTimeout(closeTimer);
  hold = { t0: performance.now(), x, y, auto: false, timers: [] };
  pad.dataset.holding = 'true';
  verdictEl.hidden = true;
  holdCount.textContent = '';
  holdHint.hidden = false;
  marginEl.style.setProperty('--energy', '0');
  setOpen(true);
  return true;
}

function release() {
  if (!hold) return;
  clearHoldTimers();
  hold = null;
  pad.dataset.holding = 'false';
  holdHint.hidden = true;
  marginEl.style.setProperty('--energy', '0');

  const face = forcedFace === 'random' ? randomFace() : Number(forcedFace);
  const special = face === 1 || face === 12;
  stage.cupRelease(face, { duration: special ? 1120 : 980 }).then((res) => {
    if (!res) return;
    labStat.textContent =
      '쥐고 있던 시간 ' + (res.heldMs / 1000).toFixed(1) + '초 · 달그락 ' + res.rattles + '번 · 눈 ' + res.face;
    if (hold) return; // 벌써 다시 쥐었다
    // 움직임 줄이기 설정이면 굴림 없이 바로 멈추므로 여기서 결과를 띄운다
    if (res.skipped && verdictEl.hidden) showVerdict(res.face);
    clearTimeout(closeTimer);
    closeTimer = setTimeout(() => {
      if (hold) return;
      verdictEl.hidden = true;
      setOpen(false);
    }, CLOSE_DELAY_MS);
  });
}

function endHold() {
  if (!hold || hold.auto) return;
  const heldMs = performance.now() - hold.t0;
  if (heldMs >= TAP_MS) {
    release();
    return;
  }
  // 한 번 클릭: 컵이 알아서 두 번 흔들고 쏟는다 (컵에 담기는 230ms 가 지난 뒤부터)
  hold.auto = true;
  const wait = Math.max(0, 240 - heldMs);
  const moves = [
    [wait, 0.9, -0.4],
    [wait + 140, -0.9, 0.5],
  ];
  for (const [at, nx, nz] of moves) {
    hold.timers.push(setTimeout(() => stage.cupMove(nx, nz), at));
  }
  hold.timers.push(setTimeout(release, wait + 300));
}

function cancelHold() {
  if (!hold) return;
  clearHoldTimers();
  hold = null;
  pad.dataset.holding = 'false';
  holdHint.hidden = true;
  marginEl.style.setProperty('--energy', '0');
  stage.cupCancel();
  clearTimeout(closeTimer);
  closeTimer = setTimeout(() => {
    if (!hold) setOpen(false);
  }, 260);
}

// ── 마우스 · 터치 ──
pad.addEventListener('pointerdown', (e) => {
  if (e.button !== 0) return;
  if (!beginHold(e.clientX, e.clientY)) return;
  pad.setPointerCapture(e.pointerId);
});

pad.addEventListener('pointermove', (e) => {
  if (!hold || hold.auto) return;
  stage.cupMove((e.clientX - hold.x) / SHAKE_REACH_PX, (e.clientY - hold.y) / SHAKE_REACH_PX);
});

pad.addEventListener('pointerup', endHold);
pad.addEventListener('pointercancel', cancelHold);
pad.addEventListener('contextmenu', (e) => e.preventDefault());

// ── 키보드: 스페이스나 엔터를 누르고 있으면 쥐고, 떼면 굴린다. Esc 는 내려놓기 ──
pad.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') {
    cancelHold();
    return;
  }
  if (e.key !== ' ' && e.key !== 'Enter') return;
  e.preventDefault();
  if (e.repeat) return;
  beginHold(0, 0);
});

pad.addEventListener('keyup', (e) => {
  if (e.key !== ' ' && e.key !== 'Enter') return;
  e.preventDefault();
  endHold();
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

// 자동 점검용 (콘솔에서 써 볼 수 있다)
window.__cup = { stage, beginHold, endHold, release, cancelHold };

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
