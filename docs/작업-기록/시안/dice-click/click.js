// 연타 시안: 첫 클릭에 주사위가 정해진 높이로 떠올라 제자리에서 돈다. 누를 때마다 차르륵 소리와 함께 다시 빨라진다.
// 클릭을 멈추면 눈이 정해지고, 한 번 솟았다가 떨어져 멎는다.
// 도는 동안에는 결과가 보이지 않으므로, 연타는 "다시 굴리는 느낌"만 주고 눈을 골라 받는 수단이 되지 않는다.

import { createDiceStage } from './stage-click.js';
import { createClickSound } from './sound.js';

// 마지막 클릭 뒤 이만큼 쉬면 멎기 시작한다. 한 번 눌렀든 여러 번 눌렀든 같다.
// 솟는 동안(약 0.36초) 다시 누르면 되돌아가므로, 실제로는 0.66초까지 늦게 눌러도 받아진다.
const SETTLE_AFTER_MS = 300;
const CLOSE_DELAY_MS = 1100; // 결과를 본 뒤 작은 판으로 돌아가기까지
const AFTER_RESULT_QUIET_MS = 450; // 결과가 뜬 직후의 클릭은 받지 않는다 (연타하던 손이 결과를 보기도 전에 다시 굴리지 않게)
const MINI = 0.3; // 평소 작은 판의 크기 (여백 전체가 1)

// 굴릴 때 판이 얼마나 커지는지
const SIZES = { small: MINI, medium: 0.58, large: 1 };

// 멎을 때의 마지막 한 번: 솟았다 떨어지거나(toss), 떠 있던 자리에서 그대로 떨어진다(drop).
// tossHeight 는 더 올라가는 높이, tossScale 은 꼭대기에서 더 커지는 비율이다.
// 위에서 내려다보는 화면이라 높이를 올리면 판 밖으로 밀려나 보인다. 그래서 높이는 낮게, 크기는 크게 잡았다.
const ENDINGS = {
  toss: { tossHeight: 0.6, tossScale: 0.16, duration: 850, specialDuration: 950 },
  drop: { tossHeight: 0.2, tossScale: 0, duration: 700, specialDuration: 800 },
};

const marginEl = document.getElementById('margin');
const stageEl = document.getElementById('stage');
const pad = document.getElementById('roll-pad');
const hintEl = document.getElementById('spin-hint');
const verdictEl = document.getElementById('verdict');
const verdictNum = document.getElementById('verdict-num');
const verdictLabel = document.getElementById('verdict-label');
const dockResult = document.getElementById('dock-result');
const dockHint = document.getElementById('dock-hint');
const flashEl = document.getElementById('flash');
const msgBadge = document.getElementById('msg-badge');
const labStat = document.getElementById('lab-stat');
const liveEl = document.getElementById('live');
const fakeInput = document.getElementById('fake-input');

const IDLE_HINT = dockHint.textContent;
const SPIN_HINT = '멈추면 결과가 나와요';
const LOCKED_HINT = '이 메시지를 보낼 때까지 유지돼요';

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

const sound = createClickSound();
let forcedFace = 'random';
let sizeMode = 'medium';
let endingMode = 'toss';
let critMode = 'inplace'; // 1 과 12 가 나왔을 때: 제자리에서 터지거나(inplace) 여백 전체로 커진다(full)
let lockAfterRoll = false; // 제품처럼 한 메시지에 한 번만 굴리게 할지
let locked = false;
let scale = MINI;
// idle: 놓여 있음 · spinning: 떠서 도는 중 · settling: 눈이 정해져 멎는 중
let phase = 'idle';
let presses = 0; // 이번 굴림에서 누른 횟수
let settleTimer = null;
let closeTimer = null;
let resultAt = -Infinity;

const stage = createDiceStage(stageEl, {
  theme: 'obsidian',
  callbacks: {
    // 판에 닿을 때마다 딱. 뒤로 갈수록 작게.
    onBounce(index) {
      sound.hit([1, 0.5, 0.22][index] ?? 0.2);
    },
    // 눈이 읽히기 시작하는 순간에 결과 글자를 같이 띄운다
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

function retrigger(el, attr, value) {
  el.dataset[attr] = '';
  void el.offsetWidth;
  el.dataset[attr] = value;
}

function showVerdict(face) {
  const o = outcomeOf(face);
  const special = face === 12 || face === 1;
  resultAt = performance.now();
  if (special && critMode === 'full') setScale(1);
  verdictNum.textContent = String(face);
  verdictLabel.textContent = o.label;
  verdictEl.dataset.tier = o.tier;
  verdictEl.hidden = scale <= MINI;
  hintEl.hidden = true;
  dockResult.textContent = face + ' · ' + o.label;
  dockResult.dataset.rolling = 'false';
  dockHint.textContent = lockAfterRoll ? LOCKED_HINT : IDLE_HINT;
  msgBadge.textContent = '판정 ' + face + ' · ' + o.label;
  msgBadge.hidden = false;
  liveEl.textContent = '주사위 ' + face + ', ' + o.label;
  if (lockAfterRoll) locked = true;
  // 12 는 금빛이 한 번 번지고, 1 은 번지지 않고 판이 짧게 흔들린다
  if (face === 12) retrigger(flashEl, 'kind', 'crit');
  if (face === 1) {
    retrigger(flashEl, 'kind', 'fumble');
    retrigger(stageEl, 'shake', 'true');
  }
}

function scheduleClose() {
  clearTimeout(closeTimer);
  closeTimer = setTimeout(() => {
    if (phase !== 'idle') return;
    verdictEl.hidden = true;
    setScale(MINI);
  }, CLOSE_DELAY_MS);
}

// 클릭을 멈췄다: 눈을 정하고 굴려 멈춘다
function commit() {
  phase = 'settling';
  hintEl.hidden = true;
  if (scale <= MINI) dockHint.textContent = '';
  const face = forcedFace === 'random' ? randomFace() : Number(forcedFace);
  const special = face === 1 || face === 12;
  const ending = ENDINGS[endingMode];
  stage
    .settle(face, {
      duration: special ? ending.specialDuration : ending.duration,
      tossHeight: ending.tossHeight,
      tossScale: ending.tossScale,
    })
    .then((res) => {
      // 솟는 동안 다시 눌러서 도는 상태로 되돌아갔다. 이 눈은 버려졌다.
      if (res.cancelled) return;
      labStat.textContent = '누른 횟수 ' + presses + '번 · 눈 ' + res.face;
      presses = 0;
      phase = 'idle';
      // 움직임 줄이기 설정이면 굴림 없이 바로 멈추므로 여기서 결과를 띄운다
      if (res.skipped && dockResult.dataset.rolling === 'true') showVerdict(res.face);
      scheduleClose();
    });
}

function press() {
  sound.unlock();
  if (performance.now() - resultAt < AFTER_RESULT_QUIET_MS) return;
  if (locked) {
    dockHint.textContent = LOCKED_HINT;
    retrigger(pad, 'nudge', 'true');
    return;
  }
  // 멎는 중: 솟는 동안이면 다시 돌던 상태로 되돌아가고(kick 이 받아 준다), 떨어지는 중이면 바로 결과를 보여 준다.
  if (!stage.kick()) {
    stage.skipToResult();
    return;
  }

  phase = 'spinning';
  presses += 1;
  sound.chatter(presses);
  clearTimeout(closeTimer);
  clearTimeout(settleTimer);
  settleTimer = setTimeout(commit, SETTLE_AFTER_MS);

  setScale(SIZES[sizeMode]);
  // 굴리기 시작하면 지난 결과를 지운다 (굴리는 내내 이전 판정이 남아 있으면 지금 결과로 읽힌다)
  verdictEl.hidden = true;
  msgBadge.hidden = true;
  dockResult.textContent = '굴리는 중';
  dockResult.dataset.rolling = 'true';
  hintEl.hidden = scale <= MINI;
  dockHint.textContent = SPIN_HINT;
}

// ── 마우스 · 터치 · 키보드 ──
pad.addEventListener('pointerdown', (e) => {
  if (e.button !== 0) return;
  press();
});

pad.addEventListener('keydown', (e) => {
  if (e.key !== ' ' && e.key !== 'Enter') return;
  e.preventDefault();
  if (e.repeat) return;
  press();
});

pad.addEventListener('keyup', (e) => {
  if (e.key === ' ' || e.key === 'Enter') e.preventDefault();
});
pad.addEventListener('click', (e) => e.preventDefault());
pad.addEventListener('contextmenu', (e) => e.preventDefault());

// 가짜 입력창을 누르면 "메시지를 보낸 것"으로 치고 잠금을 푼다
fakeInput.addEventListener('click', () => {
  if (!locked) return;
  locked = false;
  dockHint.textContent = IDLE_HINT;
});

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

function bindToggle(id, onChange) {
  const btn = document.getElementById(id);
  btn.addEventListener('click', () => {
    const on = btn.getAttribute('aria-pressed') !== 'true';
    btn.setAttribute('aria-pressed', String(on));
    btn.textContent = on ? '켜짐' : '꺼짐';
    onChange(on);
  });
}

bindSeg('face-seg', 'data-face', (v) => {
  forcedFace = v;
});

bindSeg('size-seg', 'data-size', (v) => {
  sizeMode = v;
});

bindSeg('ending-seg', 'data-ending', (v) => {
  endingMode = v;
});

bindSeg('crit-seg', 'data-crit', (v) => {
  critMode = v;
});

bindSeg('theme-seg', 'data-theme', (v) => {
  stage.setTheme(v);
  sound.setTheme(v);
});

bindToggle('sound-toggle', (on) => sound.setEnabled(on));

bindToggle('lock-toggle', (on) => {
  lockAfterRoll = on;
  locked = false;
  dockHint.textContent = IDLE_HINT;
});

window.addEventListener('resize', () => stage.resize());

// 처음에는 마지막 결과(예시로 10)가 작은 판에 놓여 있다
stage.roll(10, { instant: true });
dockResult.textContent = '10 · 성공';

// 검토용: 주소 끝에 #probe 를 붙이면 프레임마다 주사위의 화면 위치와 크기를 기록해 둔다.
// (기록은 body 의 data-probe 에 남는다. 화면 배율 --cur 를 곱한 값이 실제로 보이는 크기다)
if (location.hash.includes('probe')) {
  const samples = [];
  const t0 = performance.now();
  const loop = (now) => {
    const p = stage.probe();
    samples.push([Math.round(now - t0), p.worldY, p.cx, p.cy, p.r, scale, phase]);
    if (samples.length > 900) samples.shift();
    document.body.dataset.probe = JSON.stringify(samples);
    requestAnimationFrame(loop);
  };
  requestAnimationFrame(loop);
}

// 검토용: 주소 끝에 #auto=250x4 를 붙이면 250ms 간격으로 4번 누른다 (사람 손의 클릭 간격을 흉내 내려고)
const auto = location.hash.match(/auto=(\d+)x(\d+)/);
if (auto) {
  const gap = Number(auto[1]);
  const count = Number(auto[2]);
  for (let i = 0; i < count; i++) setTimeout(press, 1200 + i * gap);
}
