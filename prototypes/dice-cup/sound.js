// 컵 시안용 소리. 녹음 파일 없이 Web Audio 로 만든 임시 음색이다.
// 실제 제품에서는 CC0 녹음으로 바꿀 자리이고, 여기서는 "언제 어떤 세기로 나야 하는지"만 확인한다.

const TIMBRE = {
  // 돌 컵: 단단하고 짧게
  obsidian: { wall: 3100, floor: 1700, q: 2.6, decay: 0.05, body: 210, bodyGain: 0.26, table: 2300, tableBody: 150 },
  // 가죽 컵과 펠트 판: 낮고 먹먹하게
  velvet: { wall: 1500, floor: 950, q: 1.1, decay: 0.045, body: 150, bodyGain: 0.4, table: 800, tableBody: 110 },
  // 금속 컵: 높고 길게 울리게
  aether: { wall: 4300, floor: 2600, q: 7, decay: 0.11, body: 320, bodyGain: 0.16, table: 3400, tableBody: 240 },
};

export function createCupSound() {
  let ctx = null;
  let master = null;
  let noise = null;
  let enabled = true;
  let theme = 'obsidian';

  function ensure() {
    if (ctx) return ctx;
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
    master = ctx.createGain();
    master.gain.value = 0.55;
    const limiter = ctx.createDynamicsCompressor();
    master.connect(limiter);
    limiter.connect(ctx.destination);
    noise = ctx.createBuffer(1, Math.floor(ctx.sampleRate * 0.5), ctx.sampleRate);
    const data = noise.getChannelData(0);
    for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
    return ctx;
  }

  function ready() {
    if (!enabled) return null;
    const c = ensure();
    return c && c.state === 'running' ? c : null;
  }

  // 짧은 잡음 한 조각(딱) + 낮은 울림(통)
  function click({ freq, q, decay, gain, bodyFreq, bodyGain }) {
    const c = ready();
    if (!c) return;
    const t = c.currentTime;
    const src = c.createBufferSource();
    src.buffer = noise;
    src.playbackRate.value = 0.8 + Math.random() * 0.5;
    const band = c.createBiquadFilter();
    band.type = 'bandpass';
    band.frequency.value = freq;
    band.Q.value = q;
    const env = c.createGain();
    env.gain.setValueAtTime(0.0001, t);
    env.gain.exponentialRampToValueAtTime(Math.max(0.001, gain), t + 0.002);
    env.gain.exponentialRampToValueAtTime(0.0001, t + decay);
    src.connect(band);
    band.connect(env);
    env.connect(master);
    src.start(t, Math.random() * 0.3, decay + 0.03);

    if (bodyGain > 0.001) {
      const osc = c.createOscillator();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(bodyFreq * 1.25, t);
      osc.frequency.exponentialRampToValueAtTime(bodyFreq, t + 0.05);
      const bodyEnv = c.createGain();
      bodyEnv.gain.setValueAtTime(0.0001, t);
      bodyEnv.gain.exponentialRampToValueAtTime(bodyGain, t + 0.003);
      bodyEnv.gain.exponentialRampToValueAtTime(0.0001, t + 0.085);
      osc.connect(bodyEnv);
      bodyEnv.connect(master);
      osc.start(t);
      osc.stop(t + 0.1);
    }
  }

  function tone(freq, start, duration, gain, type = 'sine') {
    const c = ready();
    if (!c) return;
    const t = c.currentTime + start;
    const osc = c.createOscillator();
    osc.type = type;
    osc.frequency.value = freq;
    const env = c.createGain();
    env.gain.setValueAtTime(0.0001, t);
    env.gain.exponentialRampToValueAtTime(gain, t + 0.008);
    env.gain.exponentialRampToValueAtTime(0.0001, t + duration);
    osc.connect(env);
    env.connect(master);
    osc.start(t);
    osc.stop(t + duration + 0.02);
  }

  return {
    // 브라우저는 누르기 전에는 소리를 막는다. 컵을 누르는 순간 풀어 준다.
    unlock() {
      const c = ensure();
      if (c && c.state === 'suspended') c.resume();
    },
    setEnabled(on) {
      enabled = Boolean(on);
    },
    setTheme(name) {
      if (TIMBRE[name]) theme = name;
    },
    // 컵 안에서 달그락
    rattle({ strength, kind }) {
      const tm = TIMBRE[theme];
      click({
        freq: (kind === 'wall' ? tm.wall : tm.floor) * (0.85 + Math.random() * 0.3),
        q: tm.q,
        decay: tm.decay * (0.8 + strength * 0.5),
        gain: 0.1 + strength * 0.5,
        bodyFreq: tm.body * (0.92 + Math.random() * 0.16),
        bodyGain: tm.bodyGain * (0.35 + strength * 0.65),
      });
    },
    // 컵을 기울일 때 스윽
    pour() {
      const c = ready();
      if (!c) return;
      const t = c.currentTime;
      const src = c.createBufferSource();
      src.buffer = noise;
      const band = c.createBiquadFilter();
      band.type = 'bandpass';
      band.Q.value = 0.8;
      band.frequency.setValueAtTime(500, t);
      band.frequency.exponentialRampToValueAtTime(2200, t + 0.24);
      const env = c.createGain();
      env.gain.setValueAtTime(0.0001, t);
      env.gain.exponentialRampToValueAtTime(0.11, t + 0.09);
      env.gain.exponentialRampToValueAtTime(0.0001, t + 0.3);
      src.connect(band);
      band.connect(env);
      env.connect(master);
      src.start(t, 0, 0.34);
    },
    // 판에 떨어져 튈 때 (0, 1, 2번째로 갈수록 작게)
    bounce(index) {
      const tm = TIMBRE[theme];
      const level = [0.75, 0.42, 0.2][index] ?? 0.15;
      click({
        freq: tm.table * (0.9 + Math.random() * 0.2),
        q: tm.q,
        decay: tm.decay * 1.4,
        gain: level,
        bodyFreq: tm.tableBody,
        bodyGain: level * 0.6,
      });
    },
    // 멈춘 순간: 12 와 1 만 따로 소리를 낸다
    settle(face) {
      if (face === 12) {
        tone(784, 0, 0.7, 0.13);
        tone(1175, 0.09, 0.7, 0.11);
        tone(1568, 0.2, 0.9, 0.1);
      } else if (face === 1) {
        tone(92, 0, 0.6, 0.4);
        tone(69, 0.05, 0.75, 0.32, 'triangle');
      }
    },
  };
}
