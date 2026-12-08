// 연타 시안용 소리. 주사위 소리는 Kenney 의 Casino Audio (CC0) 녹음을 잘라 쓴다.
// 자르는 자리는 파형의 세기 곡선(10ms 단위)에서 달그락이 시작되는 지점을 찾아 정했다.

const FILES = ['dice-shake-1', 'dice-shake-2', 'dice-shake-3', 'die-throw-1', 'die-throw-3', 'die-throw-4'];

// 클릭 한 번의 "차르륵": 흔드는 녹음에서 달그락이 두세 번 이어지는 0.25~0.3초 구간들
// [파일 번호, 시작(초), 길이(초)]
const SHAKE_SLICES = [
  [2, 0.385, 0.26],
  [2, 0.68, 0.29],
  [2, 0.98, 0.3],
  [2, 1.13, 0.26],
  [1, 0.66, 0.26],
  [1, 0.81, 0.26],
  [1, 0.94, 0.25],
  [0, 1.03, 0.3],
  [0, 0.64, 0.3],
];

// 판에 한 번 "딱" 떨어지는 소리
const HIT_SLICES = [
  [3, 0.15, 0.16],
  [4, 0.06, 0.16],
  [5, 0.11, 0.16],
];

export function createClickSound() {
  const AC = window.AudioContext || window.webkitAudioContext;
  const ctx = AC ? new AC() : null;
  const buffers = [];
  let enabled = true;
  let lastShake = -1;
  let voices = 0; // 지금 겹쳐 나고 있는 소리 수
  let master = null;
  let tone = null;

  if (ctx) {
    master = ctx.createGain();
    master.gain.value = 0.9;
    // 테마에 따라 음색만 살짝 바꾼다 (펠트는 먹먹하게, 성운은 밝게)
    tone = ctx.createBiquadFilter();
    tone.type = 'allpass';
    const limiter = ctx.createDynamicsCompressor();
    tone.connect(master);
    master.connect(limiter);
    limiter.connect(ctx.destination);

    // 페이지를 열 때 미리 받아 풀어 둔다. 첫 클릭부터 소리가 나게.
    FILES.forEach((name, i) => {
      // 이 파일 기준으로 찾는다. 다른 폴더의 시안이 불러 써도 같은 소리가 난다.
      fetch(new URL('./sounds/' + name + '.ogg', import.meta.url))
        .then((r) => r.arrayBuffer())
        .then((data) => ctx.decodeAudioData(data))
        .then((buf) => {
          buffers[i] = buf;
          // 몇 개나 준비됐는지 화면 밖에서도 확인할 수 있게 남긴다
          document.body.dataset.soundsReady = String(buffers.filter(Boolean).length);
        })
        .catch(() => {});
    });
  }

  function playSlice([file, start, dur], { gain = 1, rate = 1 } = {}) {
    if (!enabled || !ctx || ctx.state !== 'running') return;
    const buf = buffers[file];
    if (!buf) return;
    const t = ctx.currentTime;
    const len = dur / rate;
    const src = ctx.createBufferSource();
    src.buffer = buf;
    src.playbackRate.value = rate;
    const env = ctx.createGain();
    // 겹칠수록 작게 내서 연타해도 뭉개지지 않게 한다
    const level = gain / Math.sqrt(1 + voices);
    env.gain.setValueAtTime(0, t);
    env.gain.linearRampToValueAtTime(level, t + 0.004);
    env.gain.setValueAtTime(level, t + Math.max(0.01, len - 0.06));
    env.gain.linearRampToValueAtTime(0, t + len);
    src.connect(env);
    env.connect(tone);
    voices += 1;
    src.onended = () => {
      voices = Math.max(0, voices - 1);
    };
    src.start(t, start, dur);
  }

  function chime(freq, start, duration, gain, type = 'sine') {
    if (!enabled || !ctx || ctx.state !== 'running') return;
    const t = ctx.currentTime + start;
    const osc = ctx.createOscillator();
    osc.type = type;
    osc.frequency.value = freq;
    const env = ctx.createGain();
    env.gain.setValueAtTime(0.0001, t);
    env.gain.exponentialRampToValueAtTime(gain, t + 0.008);
    env.gain.exponentialRampToValueAtTime(0.0001, t + duration);
    osc.connect(env);
    env.connect(master);
    osc.start(t);
    osc.stop(t + duration + 0.02);
  }

  return {
    // 브라우저는 누르기 전에는 소리를 막는다. 첫 클릭에서 풀어 준다.
    unlock() {
      if (!ctx) return;
      if (ctx.state === 'suspended') {
        ctx.resume().then(() => {
          document.body.dataset.audio = ctx.state;
        });
      }
    },
    setEnabled(on) {
      enabled = Boolean(on);
    },
    setTheme(name) {
      if (!tone) return;
      if (name === 'velvet') {
        tone.type = 'lowpass';
        tone.frequency.value = 3800;
        tone.Q.value = 0.5;
      } else if (name === 'aether') {
        tone.type = 'highshelf';
        tone.frequency.value = 4000;
        tone.gain.value = 6;
      } else {
        tone.type = 'allpass';
      }
    },
    // 클릭 한 번의 차르륵. 연타할수록 조금씩 높고 빨라진다.
    chatter(combo) {
      let pick = Math.floor(Math.random() * SHAKE_SLICES.length);
      if (pick === lastShake) pick = (pick + 1) % SHAKE_SLICES.length;
      lastShake = pick;
      const rate = 1 + Math.min(Math.max(combo - 1, 0), 12) * 0.018 + (Math.random() - 0.5) * 0.05;
      playSlice(SHAKE_SLICES[pick], { gain: 0.95, rate });
    },
    // 판에 떨어질 때 딱
    hit(strength) {
      const pick = HIT_SLICES[Math.floor(Math.random() * HIT_SLICES.length)];
      playSlice(pick, { gain: 0.2 + strength * 0.8, rate: 0.95 + Math.random() * 0.15 });
    },
    // 멈춘 순간: 12 와 1 만 따로 소리를 낸다
    settle(face) {
      if (face === 12) {
        chime(784, 0, 0.7, 0.13);
        chime(1175, 0.09, 0.7, 0.11);
        chime(1568, 0.2, 0.9, 0.1);
      } else if (face === 1) {
        chime(92, 0, 0.6, 0.4);
        chime(69, 0.05, 0.75, 0.32, 'triangle');
      }
    },
  };
}
