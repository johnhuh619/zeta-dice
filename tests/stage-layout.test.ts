import { describe, expect, it } from 'vitest';
import {
  CAPTION_ROOM,
  CARD_MIN,
  CARD_TOP,
  FULL_ASPECT,
  HUD_HEIGHT,
  MIN_MARGIN,
  PAD,
  TABLE_ASPECT,
  fullLayoutFor,
  layoutFor,
} from '../src/page/stage-layout';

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

describe('여백의 장면', () => {
  it('상대 그림은 커진 판 위의 한 줄 자리까지 내려오지 않아요', () => {
    for (const [width, height, chat] of [[1100, 700, 780], [1280, 800, 880], [1440, 900, 960], [1920, 1080, 1200], [1512, 480, 996], [1316, 860, 996]]) {
      const layout = layoutFor({ width, height }, chat)!;
      const tableTop = height - HUD_HEIGHT - layout.grown / TABLE_ASPECT;
      expect(layout.card).toBeGreaterThanOrEqual(CARD_MIN);
      expect(CARD_TOP + layout.card).toBeLessThanOrEqual(tableTop - CAPTION_ROOM);
      expect(layout.grownLeft + layout.grown).toBeLessThanOrEqual(layout.width - PAD);
    }
  });

  it('여백이 아주 넓으면 커진 판을 가운데에 둬요', () => {
    const layout = layoutFor({ width: 1920, height: 1080 }, 1200)!;
    expect(layout.grown).toBe(560);
    expect(layout.grownLeft).toBe((720 - 560) / 2);
  });
});

describe('전체 화면의 자리', () => {
  type Box = { left: number; top: number; right: number; bottom: number };
  const overlaps = (a: Box, b: Box) => a.left < b.right && b.left < a.right && a.top < b.bottom && b.top < a.bottom;

  it('창 너비 1100에서 1920까지 판이 두 인물 그림과 겹치지 않고 창 안에 들어가요', () => {
    for (const [width, height] of [[1100, 700], [1280, 800], [1440, 900], [1920, 1080], [1100, 480]]) {
      const full = fullLayoutFor({ width, height });
      const { table } = full;
      const board = { left: table.left, top: table.top, right: table.left + table.width, bottom: table.top + table.height };
      const foe = { left: full.edgeX, top: full.edgeY, right: full.edgeX + full.card, bottom: full.edgeY + full.card };
      const me = { left: width - full.edgeX - full.card, top: height - full.edgeY - full.card, right: width - full.edgeX, bottom: height - full.edgeY };
      expect(overlaps(board, foe)).toBe(false);
      expect(overlaps(board, me)).toBe(false);
      expect(board.left).toBeGreaterThanOrEqual(0);
      expect(board.right).toBeLessThanOrEqual(width);
      expect(table.width / table.height).toBeCloseTo(FULL_ASPECT, 1);
    }
  });

  it('창이 1000보다 좁으면 등급 낱말을 옮기도록 알려요', () => {
    expect(fullLayoutFor({ width: 999, height: 700 }).narrow).toBe(true);
    expect(fullLayoutFor({ width: 1280, height: 800 }).narrow).toBe(false);
  });
});
