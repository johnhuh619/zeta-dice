/*
 * 움직임 줄이기 설정의 스타일입니다.
 * 조각은 stage-styles.ts가 정한 차례대로 이어 붙여 STAGE_CSS 하나가 됩니다. 차례를 바꾸면 같은 우선순위의 규칙끼리 이기는 쪽이 달라질 수 있습니다.
 */

/** 움직임 줄이기 설정의 규칙입니다. 모든 부품의 선택자를 한 블록에 모읍니다. */
export const REDUCED_MOTION_CSS = `@media (prefers-reduced-motion: reduce) {
  .board, .stage, .caption, .backdrop.tall, .scene-m, .foe-m { transition: none; }
  .flash[data-kind], .board[data-nudge], .caption[data-fresh], .hint[data-fresh] { animation: none; }
  .aura, .enc { transition: none; }
  .root[data-enc-level="strong"] .aura::before { animation: none; opacity: 0.8; }
  .root[data-roll-enc] .aura { animation: none; }
  .enc[data-fresh] .tag, .enc[data-fresh] .note, .enc[data-fresh] .enc-skip { animation: none !important; }
  .root .wipe { display: none; }
  .full, .full *, .root[data-full="true"] .board, .root[data-full="true"] .caption *, .root[data-full="true"] .caption *::before, .root[data-full="true"] .caption *::after { animation: none; }
}
`;
