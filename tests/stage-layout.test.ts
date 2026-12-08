import { describe, expect, it } from 'vitest';
import { MIN_MARGIN, PAD, GAP, layoutFor } from '../src/page/stage-layout';

describe('주사위 판의 자리', () => {
  it('채팅 칸을 찾지 못하면 판을 두지 않아요', () => {
    expect(layoutFor({ width: 1512, height: 860 }, null)).toBeNull();
  });

  it('여백이 좁거나 창이 낮으면 판을 두지 않아요', () => {
    expect(layoutFor({ width: 760, height: 820 }, 620)).toBeNull();
    expect(layoutFor({ width: 1512, height: 400 }, 996)).toBeNull();
    expect(layoutFor({ width: 996 + MIN_MARGIN - 1, height: 860 }, 996)).toBeNull();
  });

  it('넓은 여백에서는 채팅 칸 오른쪽에 붙고, 굴릴 때 더 커져요', () => {
    const layout = layoutFor({ width: 1512, height: 860 }, 996)!;
    expect(layout.left).toBe(996);
    expect(layout.width).toBe(516);
    expect(layout.rest[0]).toBeLessThan(layout.grown[0]);
    expect(layout.grown[0]).toBe(layout.side);
    expect(layout.side + PAD * 2).toBeLessThanOrEqual(layout.width);
  });

  it('주사위가 둘이어도 두 판이 여백 안에 들어가요', () => {
    for (const width of [996 + MIN_MARGIN, 1400, 1512, 2200]) {
      const layout = layoutFor({ width, height: 860 }, 996)!;
      expect(layout.grown[1] * 2 + GAP + PAD * 2).toBeLessThanOrEqual(layout.width);
      expect(layout.rest[1]).toBeLessThanOrEqual(layout.grown[1]);
    }
  });

  it('창이 낮으면 판이 화면 높이를 넘지 않아요', () => {
    const layout = layoutFor({ width: 1512, height: 500 }, 996)!;
    expect(layout.side).toBeLessThan(500);
  });
});
