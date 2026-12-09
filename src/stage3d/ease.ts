/** 굴림과 연출이 함께 쓰는 늦춰지는 곡선. t는 0~1입니다. */
export const easeOutCubic = (t: number) => 1 - (1 - t) ** 3;
export const easeOutQuad = (t: number) => 1 - (1 - t) ** 2;
