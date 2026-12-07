// 연타 시안: 첫 클릭에 주사위가 정해진 높이로 떠올라 제자리에서 돈다. 누를 때마다 차르륵 소리와 함께 다시 빨라진다.
// 클릭을 멈추면 그때 눈이 정해져 떨어져 멎는다.
// 도는 동안에는 결과가 보이지 않으므로, 연타는 "다시 굴리는 느낌"만 주고 눈을 골라 받는 수단이 되지 않는다.

import { createDiceStage } from './stage-click.js';
import { createClickSound } from './sound.js';

const SETTLE_AFTER_ONE_MS = 300; // 한 번만 눌렀을 때: 이만큼 지나면 멎기 시작한다
const SETTLE_AFTER_MANY_MS = 450; // 연타 중일 때: 마지막 클릭 뒤 이만큼 쉬면 멎기 시작한다

// 멎을 때의 마지막 한 번: 높이 튀어 올랐다 떨어지거나(toss), 떠 있던 자리에서 그대로 떨어진다(drop)
const ENDINGS = {
  toss: { tossHeight: 1.7, duration: 1150, specialDuration: 1250 },
  drop: { tossHeight: 0.25, duration: 760, specialDuration: 1000 },
};
const CLOSE_DELAY_MS = 1100; // 결과를 본 뒤 작은 판으로 돌아가기까지
const MINI = 0.3; // 평소 작은 판의 크기 (여백 전체가 1)

const SIZES = {
  small: { scale: MINI, glow: 0 },
  medium: { scale: 0.58, glow: 0.5 },
  large: { scale: 1, glow: 0.9 },
};

const marginEl = document.getElementById('margin');
const stageEl = document.getElementById('stage');
const pad = document.getElementById('roll-pad');
const comboEl = document.getElementById('combo');
const comboNum = document.getElementById('combo-num');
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
let lockAfterRoll = false; // 제품처럼 한 메시지에 한 번만 굴리게 할지
let locked = false;
let scale = MINI;
let combo = 0; // 이번 굴림에서 누른 횟수
let settleTimer = null;
let closeTimer = null;

const stage = createDiceStage(stageEl, {
  theme: 'obsidian',
  callbacks: {
    onBounce(index) {
      sound.hit([1, 0.6, 0.3][index] ?? 0.2);
    },
    // 주사위가 멈춘 그 순간에 결과 글자를 띄운다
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
  // 1 과 12 는 멈춘 뒤에 여백 전체로 터진다. 멈추기 전에 커지면 결과를 미리 흘리게 된다.
  if (special) setScale(1);
  verdictNum.textContent = String(face);
  verdictLabel.textContent = o.label;
  verdictEl.dataset.tier = o.tier;
  verdictEl.hidden = scale <= MINI;
  comboEl.hidden = true;
  dockResult.textContent = face + ' · ' + o.label;
  dockHint.textContent = lockAfterRoll ? LOCKED_HINT : IDLE_HINT;
  msgBadge.textContent = '판정 ' + face + ' · ' + o.label;
  msgBadge.hidden = false;
  liveEl.textContent = '주사위 ' + face + ', ' + o.label;
  marginEl.style.setProperty('--energy', '0');
  if (lockAfterRoll) locked = true;
  if (special) {
    flashEl.dataset.kind = '';
    void flashEl.offsetWidth;
    flashEl.dataset.kind = face === 12 ? 'crit' : 'fumble';
  }
}

function scheduleClose() {
  clearTimeout(closeTimer);
  closeTimer = setTimeout(() => {
    if (combo > 0) return;
    verdictEl.hidden = true;
    setScale(MINI);
  }, CLOSE_DELAY_MS);
}

// 클릭을 멈췄다: 이제 눈을 정하고 굴려 멈춘다
function commit() {
  const presses = combo;
  combo = 0;
  const face = forcedFace === 'random' ? randomFace() : Number(forcedFace);
  const special = face === 1 || face === 12;
  const ending = ENDINGS[endingMode];
  stage
    .settle(face, { duration: special ? ending.specialDuration : ending.duration, tossHeight: ending.tossHeight })
    .then((res) => {
    labStat.textContent = '누른 횟수 ' + presses + '번 · 눈 ' + res.face;
    if (combo > 0) return; // 벌써 다시 누르기 시작했다
    // 움직임 줄이기 설정이면 굴림 없이 바로 멈추므로 여기서 결과를 띄운다
    if (res.skipped) showVerdict(res.face);
    scheduleClose();
    });
}

function press() {
  sound.unlock();
  if (locked) {
    dockHint.textContent = LOCKED_HINT;
    pad.dataset.nudge = '';
    void pad.offsetWidth;
    pad.dataset.nudge = 'true';
    return;
  }
  // 이미 눈이 정해져 멎는 중이면 받지 않는다 (멎는 도중에 다시 튕기면 눈을 골라 받을 수 있다)
  if (!stage.kick()) return;

  combo += 1;
  sound.chatter(combo);
  clearTimeout(closeTimer);
  clearTimeout(settleTimer);
  settleTimer = setTimeout(commit, combo === 1 ? SETTLE_AFTER_ONE_MS : SETTLE_AFTER_MANY_MS);

  const size = SIZES[sizeMode];
  setScale(size.scale);
  marginEl.style.setProperty('--glow', String(size.glow));
  marginEl.style.setProperty('--energy', Math.min(1, combo / 10).toFixed(2));
  verdictEl.hidden = true;

  comboNum.textContent = '×' + combo;
  comboEl.hidden = scale <= MINI || combo < 2;
  comboEl.dataset.pop = '';
  void comboEl.offsetWidth;
  comboEl.dataset.pop = 'true';
  dockHint.textContent = combo < 2 ? '멈추면 결과가 나와요' : '×' + combo + ' · 멈추면 결과가 나와요';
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
