import { describe, expect, it } from 'vitest';
import { CAPTION_ROOM, HUD_HEIGHT, MIN_MARGIN, PAD, TABLE_ASPECT, layoutFor } from '../src/page/stage-layout';

describe('주사위 판의 자리', () => {
  it('채팅 칸을 찾지 못하면 판을 두지 않아요', () => {
    expect(layoutFor({ width: 1512, height: 860 }, null)).toBeNull();
  });

  it('여백이 좁거나 창이 낮으면 판을 두지 않아요', () => {
    expect(layoutFor({ width: 760, height: 820 }, 620)).toBeNull();
    expect(layoutFor({ width: 1512, height: 400 }, 996)).toBeNull();
    expect(layoutFor({ width: 996 + MIN_MARGIN - 1, height: 860 }, 996)).toBeNull();
  });

  it('넓은 여백에서는 채팅 칸 오른쪽에 붙고, 굴릴 때 여백의 폭만큼 커져요', () => {
    const layout = layoutFor({ width: 1512, height: 860 }, 996)!;
    expect(layout.left).toBe(996);
    expect(layout.width).toBe(516);
    expect(layout.grown).toBe(516 - PAD * 2);
    expect(layout.rest).toBeLessThan(layout.grown);
  });

  it('여백이 아주 넓어도 판이 끝없이 커지지는 않아요', () => {
    const layout = layoutFor({ width: 2560, height: 1300 }, 1520)!;
    expect(layout.grown).toBeLessThanOrEqual(560);
  });

  it('창이 낮으면 판과 결과 글자, 운 줄이 화면 높이를 넘지 않아요', () => {
    const layout = layoutFor({ width: 1512, height: 500 }, 996)!;
    expect(layout.grown / TABLE_ASPECT + HUD_HEIGHT + CAPTION_ROOM).toBeLessThanOrEqual(500);
    expect(layout.rest).toBeLessThanOrEqual(layout.grown);
  });

  it('여백이 가장 좁을 때도 판이 여백 안에 들어가요', () => {
    const layout = layoutFor({ width: 996 + MIN_MARGIN, height: 860 }, 996)!;
    expect(layout.grown + PAD * 2).toBeLessThanOrEqual(layout.width);
    expect(layout.rest).toBeLessThanOrEqual(layout.grown);
  });
});
