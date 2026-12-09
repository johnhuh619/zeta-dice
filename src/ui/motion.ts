/**
 * 움직임에 관한 작은 화면 도구입니다. 프레임, 판, 입체 판이 함께 씁니다. DOM만 알고 규칙과 chrome은 모릅니다.
 */

/** 사용자가 운영체제에서 움직임 줄이기를 켰는지. 창이 없거나 matchMedia를 모르는 환경에서는 거짓입니다. */
export function prefersReducedMotion(win: Window | null | undefined = typeof window === 'undefined' ? undefined : window): boolean {
  return win?.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
}

/** 같은 애니메이션을 처음부터 다시 틉니다. data 속성을 지우고 배치를 한 번 다시 잰 뒤 다시 붙입니다. */
export function retrigger(el: HTMLElement, name: string, value: string): void {
  delete el.dataset[name];
  void el.offsetWidth;
  el.dataset[name] = value;
}
