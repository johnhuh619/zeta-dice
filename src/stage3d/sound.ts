import shake1 from './sounds/dice-shake-1.ogg';
import shake2 from './sounds/dice-shake-2.ogg';
import shake3 from './sounds/dice-shake-3.ogg';
import throw1 from './sounds/die-throw-1.ogg';
import throw3 from './sounds/die-throw-3.ogg';
import throw4 from './sounds/die-throw-4.ogg';
import type { OutcomeFx } from '../core/outcome';

/**
 * 주사위 소리입니다. Kenney의 Casino Audio(CC0) 녹음을 잘라 씁니다(sounds/LICENSE-kenney.txt).
 * 녹음은 묶음 파일 안에 들어 있어서 네트워크 요청이 없습니다.
 * 자르는 자리는 파형의 세기 곡선에서 달그락이 시작되는 지점을 찾아 정했습니다.
 */

const FILES = [shake1, shake2, shake3, throw1, throw3, throw4];

type Slice = readonly [file: number, start: number, length: number];

/** 클릭 한 번의 "차르륵": 흔드는 녹음에서 달그락이 두세 번 이어지는 0.25~0.3초 구간들 */
const SHAKE_SLICES: readonly Slice[] = [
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

/** 판에 한 번 "딱" 떨어지는 소리 */
const HIT_SLICES: readonly Slice[] = [
  [3, 0.15, 0.16],
  [4, 0.06, 0.16],
  [5, 0.11, 0.16],
];

export interface DiceSound {
  /** 브라우저는 누르기 전에는 소리를 막습니다. 누른 순간에 불러 풀어 줍니다. */
  unlock(): void;
  setEnabled(on: boolean): void;
  /** 클릭 한 번의 차르륵. 연타할수록 조금씩 높고 빨라집니다. */
  chatter(combo: number): void;
  /** 판에 떨어질 때 딱. strength는 0~1입니다. */
  hit(strength: number): void;
  /** 멈춘 순간. 대성공과 대실패만 따로 소리를 냅니다(core/outcome.ts의 outcomeFx). */
  settle(fx: OutcomeFx): void;
  /**
   * 전체 화면에서 결과가 나온 순간의 짧은 소리. 성공 쪽은 밝게 올라가는 두 음, 실패 쪽은 낮게 떨어지는 울림입니다.
   * 대성공과 대실패는 settle의 소리에 이것이 겹쳐 한 단계 더 커집니다.
   */
  accent(tone: 'good' | 'bad'): void;
}

export function createDiceSound(): DiceSound {
  let ctx: AudioContext | null = null;
  let master: GainNode | null = null;
  const buffers: (AudioBuffer | undefined)[] = [];
  let enabled = true;
  let lastShake = -1;
  /** 지금 겹쳐 나고 있는 소리 수 */
  let voices = 0;

  // 소리 장치는 처음 누를 때 만듭니다. 누르지 않은 페이지에서는 아무것도 만들지 않습니다.
  function ensure(): AudioContext | null {
    if (ctx) return ctx;
    try {
      ctx = new AudioContext();
    } catch {
      return null;
    }
    master = ctx.createGain();
    master.gain.value = 0.9;
    const limiter = ctx.createDynamicsCompressor();
    master.connect(limiter);
    limiter.connect(ctx.destination);
    FILES.forEach((bytes, i) => {
      // decodeAudioData는 받은 버퍼를 가져가므로 복사본을 넘깁니다.
      const copy = bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength) as ArrayBuffer;
      ctx?.decodeAudioData(copy).then(
        (buffer) => {
          buffers[i] = buffer;
        },
        () => {},
      );
    });
    return ctx;
  }

  function playSlice([file, start, length]: Slice, gain: number, rate: number): void {
    const buffer = buffers[file];
    if (!enabled || !ctx || !master || ctx.state !== 'running' || !buffer) return;
    const t = ctx.currentTime;
    const played = length / rate;
    const source = ctx.createBufferSource();
    source.buffer = buffer;
    source.playbackRate.value = rate;
    const envelope = ctx.createGain();
    // 겹칠수록 작게 내서 연타해도 뭉개지지 않게 합니다.
    const level = gain / Math.sqrt(1 + voices);
    envelope.gain.setValueAtTime(0, t);
    envelope.gain.linearRampToValueAtTime(level, t + 0.004);
    envelope.gain.setValueAtTime(level, t + Math.max(0.01, played - 0.06));
    envelope.gain.linearRampToValueAtTime(0, t + played);
    source.connect(envelope);
    envelope.connect(master);
    voices += 1;
    source.onended = () => {
      voices = Math.max(0, voices - 1);
    };
    source.start(t, start, length);
  }

  function chime(freq: number, start: number, duration: number, gain: number, type: OscillatorType = 'sine'): void {
    if (!enabled || !ctx || !master || ctx.state !== 'running') return;
    const t = ctx.currentTime + start;
    const osc = ctx.createOscillator();
    osc.type = type;
    osc.frequency.value = freq;
    const envelope = ctx.createGain();
    envelope.gain.setValueAtTime(0.0001, t);
    envelope.gain.exponentialRampToValueAtTime(gain, t + 0.008);
    envelope.gain.exponentialRampToValueAtTime(0.0001, t + duration);
    osc.connect(envelope);
    envelope.connect(master);
    osc.start(t);
    osc.stop(t + duration + 0.02);
  }

  const pick = (slices: readonly Slice[], index: number): Slice => slices[index % slices.length] as Slice;

  return {
    unlock() {
      if (!enabled) return;
      const audio = ensure();
      if (audio?.state === 'suspended') void audio.resume().catch(() => {});
    },
    setEnabled(on) {
      enabled = on;
    },
    chatter(combo) {
      let index = Math.floor(Math.random() * SHAKE_SLICES.length);
      if (index === lastShake) index = (index + 1) % SHAKE_SLICES.length;
      lastShake = index;
      const rate = 1 + Math.min(Math.max(combo - 1, 0), 12) * 0.018 + (Math.random() - 0.5) * 0.05;
      playSlice(pick(SHAKE_SLICES, index), 0.95, rate);
    },
    hit(strength) {
      const index = Math.floor(Math.random() * HIT_SLICES.length);
      playSlice(pick(HIT_SLICES, index), 0.2 + strength * 0.8, 0.95 + Math.random() * 0.15);
    },
    settle(fx) {
      if (fx === 'crit') {
        chime(784, 0, 0.7, 0.13);
        chime(1175, 0.09, 0.7, 0.11);
        chime(1568, 0.2, 0.9, 0.1);
      } else if (fx === 'fumble') {
        chime(92, 0, 0.6, 0.4);
        chime(69, 0.05, 0.75, 0.32, 'triangle');
      }
    },
    accent(tone) {
      if (tone === 'good') {
        chime(659, 0, 0.32, 0.07);
        chime(988, 0.07, 0.45, 0.07);
        chime(1976, 0.07, 0.3, 0.025, 'triangle');
      } else {
        chime(147, 0, 0.32, 0.2);
        chime(98, 0.06, 0.5, 0.2, 'triangle');
      }
    },
  };
}

