/** dice-stage.js 의 타입입니다. 구현은 시안(prototypes/dice-click)에서 옮겨 온 자바스크립트입니다. */

export interface RollResult {
  face: number;
  /** 연출 없이 바로 멎었습니다(움직임 줄이기 설정이거나 건너뛰었을 때). */
  skipped?: boolean;
  /** 솟는 동안 다시 눌러 굴림이 취소됐습니다. 익스텐션에서는 멎는 중에 kick을 부르지 않으므로 생기지 않습니다. */
  cancelled?: boolean;
}

export interface RollOptions {
  /** 연출 없이 바로 그 눈을 보여 줍니다. */
  instant?: boolean;
  reducedMotion?: boolean;
  duration?: number;
  /** 멎기 전에 한 번 더 솟는 높이 */
  tossHeight?: number;
  /** 솟는 동안 커지는 비율 */
  tossScale?: number;
  /** 12와 1이 나와도 터뜨리지 않습니다. 주사위 둘 가운데 쓰이지 않는 쪽에 씁니다. */
  plain?: boolean;
}

export interface DiceStage {
  /** 판 밖에서 던져 넣어 그 눈에 멈춥니다. instant면 바로 그 눈을 보여 줍니다. */
  roll(face: number, options?: RollOptions): Promise<RollResult>;
  /** 한 번 누름. 처음이면 떠올라 돌고, 도는 중이면 다시 빨라집니다. 이미 멎는 중이면 false입니다. */
  kick(): boolean;
  /** 떠서 돌던 자리에서 떨어뜨려 그 눈에 멈춥니다. */
  settle(face: number, options?: RollOptions): Promise<RollResult>;
  /** 떨어지는 중이면 남은 굴림을 건너뛰고 결과를 보여 줍니다. */
  skipToResult(): boolean;
  resize(): void;
  dispose(): void;
}

export interface StageCallbacks {
  /** 판에 닿을 때마다 불립니다. index는 몇 번째 튐인지입니다. */
  onBounce?(index: number): void;
  /** 눈이 읽히기 시작하는 순간에 불립니다. */
  onSettle?(face: number): void;
}

export function createDiceStage(
  container: HTMLElement,
  options?: { theme?: 'obsidian' | 'velvet' | 'aether'; callbacks?: StageCallbacks },
): DiceStage;
