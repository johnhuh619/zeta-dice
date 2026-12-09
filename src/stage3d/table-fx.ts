import * as THREE from 'three';
import { CRIT_GLOW } from './die-body';
import { easeOutCubic } from './ease';
import type { CameraRig } from './camera-rig';
import type { TableMesh } from './table-mesh';

/**
 * 굴림이 멈춘 뒤 판이 하는 결과 연출입니다.
 * 대성공과 대실패(1과 12의 연출)는 주사위 밑에서 고리가 퍼지고 테두리 선이 물들며, 대실패는 판이 짧게 흔들립니다.
 * 2~11의 성공과 실패에는 짧게만 반응합니다. 성공은 테두리 선이 잠깐 밝아지고, 실패는 천이 잠깐 어두워집니다.
 *
 * 테두리 선(inlay)의 평소 색(운, 액운, 꺼 둔 색)도 여기서 칠합니다. 연출이 선을 물들였다가 평소 색으로 되돌려야 하기 때문입니다.
 * 판은 연출을 play로 맡기고, 연출이 끝났다는 알림(done)을 받아 굴림을 끝냅니다. 결과 연출을 끄거나 바꾸는 옵션이 생기면 이 파일에 둡니다.
 */

const CRIT_COLOR = 0xf0c975;
const FUMBLE_COLOR = 0xe05268;
const FX_MS = { crit: 850, fumble: 560 };
/** 2~11의 성공과 실패에 주는 짧은 반응. 1과 12의 연출보다 작아야 합니다. */
const REACT_MS = 400;
const GOOD_COLOR = 0xd4c8ff;

/** 연출이 따라가는 주사위. 자리와 크기, 위를 보는 눈만 읽습니다. */
export interface FxDie {
  mesh: THREE.Object3D;
  size: number;
  face: number;
}

export type BurstKind = 'crit' | 'fumble';

export interface TableEffects<D extends FxDie> {
  /** 대성공이나 대실패의 연출 중인지 */
  readonly bursting: boolean;
  /** 진행 중인 연출(큰 연출이나 짧은 반응)이 있는지. 있으면 프레임 루프가 계속 그립니다. */
  busy(): boolean;
  /**
   * 그 주사위에서 대성공이나 대실패의 연출을 시작합니다. 연출이 끝나면 done을 부릅니다.
   * 판이 연출을 맡았으면 true를 돌려줍니다. 지금은 늘 맡습니다. 연출을 끄는 옵션이 생기면 false를 돌려주고, 그러면 판은 기다리지 않고 굴림을 끝냅니다.
   */
  play(kind: BurstKind, die: D, done: () => void): boolean;
  /** 2~11의 성공(good)과 실패(bad)에 짧게 반응합니다. */
  react(tone: 'good' | 'bad'): void;
  /** 한 프레임 나아갑니다. 큰 연출이 먼저, 짧은 반응이 뒤입니다. */
  step(now: number): void;
  /** 큰 연출을 마저 끝내고(done을 부름) 짧은 반응도 거둡니다. */
  stop(): void;
  /**
   * 테두리 선의 평소 색을 바꿉니다. 큰 연출 중이면 연출이 끝날 때 그 색으로 돌아옵니다.
   * keepDuringReact가 참이면 짧은 반응 중에도 지금 색을 그대로 두고, 반응이 끝날 때 바꿉니다.
   */
  setMarkColor(color: number, keepDuringReact?: boolean): void;
}

export function createTableEffects<D extends FxDie>(context: {
  scene: THREE.Scene;
  own: <T extends { dispose(): void }>(thing: T) => T;
  table: Pick<TableMesh, 'inlay' | 'felt'>;
  rig: Pick<CameraRig, 'shake' | 'steady'>;
  /** 연출 중인 주사위의 결과 면을 그 세기로 채웁니다(주사위 재질의 대성공, 대실패 색). */
  glow(die: D, strength: number, kind: BurstKind): void;
  /** 테두리 선의 처음 색 */
  markColor: number;
}): TableEffects<D> {
  const { scene, own, rig, glow } = context;
  const { inlay, felt } = context.table;

  const ring = new THREE.Mesh(
    own(new THREE.RingGeometry(0.86, 1.0, 64)),
    own(
      new THREE.MeshBasicMaterial({
        color: 0xffffff,
        transparent: true,
        opacity: 0,
        side: THREE.DoubleSide,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      }),
    ),
  );
  ring.rotation.x = -Math.PI / 2;
  ring.position.y = 0.02;
  ring.visible = false;
  scene.add(ring);
  const ringMaterial = ring.material as THREE.MeshBasicMaterial;

  let fx: { kind: BurstKind; die: D; startedAt: number } | null = null;
  /** 1과 12의 연출이 끝나면 부를 것(굴림이 끝났다고 알림) */
  let fxDone: (() => void) | null = null;
  const markColor = new THREE.Color(context.markColor);
  const fxColor = new THREE.Color();

  function stepFx(now: number): void {
    if (!fx) return;
    const p = Math.min(1, (now - fx.startedAt) / FX_MS[fx.kind]);
    const pulse = Math.sin(p * Math.PI);
    const crit = fx.kind === 'crit';
    fxColor.setHex(crit ? CRIT_COLOR : FUMBLE_COLOR);
    inlay.color.copy(markColor).lerp(fxColor, pulse);
    inlay.opacity = 0.6 + pulse * 0.4;
    glow(fx.die, CRIT_GLOW + pulse * (crit ? 0.9 : 0.6), fx.kind);
    ring.visible = true;
    ring.position.set(fx.die.mesh.position.x, 0.02, fx.die.mesh.position.z);
    ring.scale.setScalar((1 + easeOutCubic(p) * (crit ? 2.4 : 0.9)) * fx.die.size);
    ringMaterial.color.copy(fxColor);
    ringMaterial.opacity = (1 - p) * (crit ? 0.85 : 0.6);
    // 대실패는 판이 짧게 흔들립니다.
    rig.shake(crit ? 0 : Math.sin(p * 38) * 0.07 * (1 - p));
    if (p >= 1) endFx();
  }

  function endFx(): void {
    if (fx) {
      glow(fx.die, CRIT_GLOW, fx.kind);
      fx = null;
      ring.visible = false;
      inlay.color.copy(markColor);
      inlay.opacity = 0.6;
      rig.steady();
    }
    const done = fxDone;
    fxDone = null;
    done?.();
  }

  let react: { tone: 'good' | 'bad'; startedAt: number } | null = null;
  const goodColor = new THREE.Color(GOOD_COLOR);

  function stepReact(now: number): void {
    if (!react) return;
    const p = Math.min(1, (now - react.startedAt) / REACT_MS);
    const pulse = Math.sin(p * Math.PI);
    if (react.tone === 'bad') felt.color.setScalar(1 - pulse * 0.45);
    else if (!fx) {
      inlay.color.copy(markColor).lerp(goodColor, pulse);
      inlay.opacity = 0.6 + pulse * 0.4;
    }
    if (p >= 1) endReact();
  }

  function endReact(): void {
    if (!react) return;
    react = null;
    felt.color.setScalar(1);
    if (!fx) {
      inlay.color.copy(markColor);
      inlay.opacity = 0.6;
    }
  }

  return {
    get bursting() {
      return fx !== null;
    },

    busy: () => fx !== null || react !== null,

    play(kind, die, done) {
      fx = { kind, die, startedAt: performance.now() };
      fxDone = done;
      return true;
    },

    react(tone) {
      react = { tone, startedAt: performance.now() };
    },

    step(now) {
      stepFx(now);
      stepReact(now);
    },

    stop() {
      endFx();
      endReact();
    },

    setMarkColor(color, keepDuringReact = false) {
      markColor.setHex(color);
      if (!fx && !(keepDuringReact && react)) inlay.color.copy(markColor);
    },
  };
}
