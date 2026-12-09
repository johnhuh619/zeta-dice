import { describe, expect, it } from 'vitest';
import {
  CAPTION_ROOM,
  CARD_MIN,
  CARD_TOP,
  FULL_ASPECT,
  HUD_HEIGHT,
  MIN_MARGIN,
  PAD,
  SAY_GAP,
  TABLE_ASPECT,
  THROW_APEX,
  TRAY_SIDE,
  TRAY_TOP,
  WORD_ABOVE,
  WORD_PLATE,
  fullLayoutFor,
  layoutFor,
  sayFont,
  wordFont,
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
  const SIZES = [[1100, 700], [1280, 800], [1440, 900], [1920, 1080], [1100, 480], [900, 700]];

  it('창 너비 900에서 1920까지 쟁반의 틀이 두 인물 패널과 겹치지 않고 창 안에 들어가요', () => {
    for (const [width, height] of SIZES) {
      const full = fullLayoutFor({ width, height });
      const { table, tray, panel, frame } = full;
      const framed = { left: tray.left - frame, top: tray.top - frame, right: tray.left + tray.width + frame, bottom: tray.top + tray.height + frame };
      const foe = { left: panel.edge, top: panel.inset, right: panel.edge + panel.width, bottom: panel.inset + panel.height };
      const me = { left: width - panel.edge - panel.width, top: height - panel.inset - panel.height, right: width - panel.edge, bottom: height - panel.inset };
      expect(overlaps(framed, foe)).toBe(false);
      expect(overlaps(framed, me)).toBe(false);
      expect(framed.left).toBeGreaterThanOrEqual(0);
      expect(framed.right).toBeLessThanOrEqual(width);
      expect(table.width / table.height).toBeCloseTo(FULL_ASPECT, 1);
      // 쟁반은 판 자리 안의 정해진 곳이고, 판 자리는 창의 가로 가운데입니다.
      expect(tray.left - table.left).toBeCloseTo(table.width * TRAY_SIDE, -1);
      expect(tray.top - table.top).toBeCloseTo(table.height * TRAY_TOP, -1);
      expect(tray.top + tray.height).toBeLessThanOrEqual(table.top + table.height);
      expect(Math.abs(table.left + table.width / 2 - width / 2)).toBeLessThanOrEqual(1);
      // 높이 던진 주사위의 꼭대기가 창 위 끝 안에 남습니다.
      expect(table.top - table.height * THROW_APEX).toBeGreaterThanOrEqual(0);
    }
  });

  it('필름 띠는 창 높이의 8~11%이고, 패널은 띠 안에서 시작해 띠를 뚫고 나와요', () => {
    for (const [width, height] of SIZES) {
      const { bar, panel } = fullLayoutFor({ width, height });
      expect(bar / height).toBeGreaterThanOrEqual(0.08);
      expect(bar / height).toBeLessThanOrEqual(0.11);
      expect(panel.inset).toBeGreaterThan(0);
      expect(panel.inset).toBeLessThan(bar);
      expect(panel.height).toBeGreaterThan(bar * 2);
    }
  });

  it('위 띠 아래의 상대 말풍선(세 줄)과 틀 위로 솟는 결과 명판이 서로 겹치지 않아요', () => {
    for (const [width, height] of SIZES.filter(([, h]) => h >= 700)) {
      const { bar, tray, frame, word } = fullLayoutFor({ width, height });
      const sayBottom = bar + SAY_GAP + sayFont(width) * 1.5 * 3 + 22;
      const plateTop = tray.top - frame - word * WORD_PLATE * WORD_ABOVE;
      expect(sayBottom).toBeLessThanOrEqual(plateTop);
      // 아래 띠 위의 내 말풍선(세 줄)도 틀 아래에 들어갑니다.
      expect(tray.top + tray.height + frame).toBeLessThanOrEqual(height - sayBottom);
      expect(word).toBe(wordFont(height));
    }
  });
});
