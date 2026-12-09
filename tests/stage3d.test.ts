import { describe, expect, it } from 'vitest';
import { SIDE_TINT, fxOf, haloStrength, litOf } from '../src/stage3d/emphasis';
import { SKINS, SKIN_FILES, DEFAULT_SKIN, skinFiles } from '../src/stage3d/skins';
import { THEME_IDS } from '../src/core/stage-state';

describe('판의 강조', () => {
  it('맞굴림이면 내 쪽과 상대 쪽의 쓰인 주사위를 밝게, 여분만 흐리게 둬요', () => {
    expect(litOf({ chosen: 1, foeChosen: 0 }, 2)).toEqual([true, true]);
    expect(litOf({ chosen: 2, foeChosen: 0 }, 3)).toEqual([true, false, true]);
    expect(litOf({ chosen: 2, foeChosen: 1 }, 3)).toEqual([false, true, true]);
  });

  it('상대가 없는 예전 굴림은 내 쪽에서 쓰인 주사위만 밝아요', () => {
    expect(litOf({ chosen: 0 }, 1)).toEqual([true]);
    expect(litOf({ chosen: 1, foeChosen: null }, 2)).toEqual([false, true]);
  });

  it('등급이 있으면 대성공과 대실패의 연출을 등급으로 정해요', () => {
    expect(fxOf({ faces: [3, 7], chosen: 1, grade: 'yes-and' })).toBe('crit');
    expect(fxOf({ faces: [11, 2], chosen: 1, grade: 'no-and' })).toBe('fumble');
    // 내 눈이 12여도 상대가 더 높게 받쳐 대성공이 아니면 연출하지 않습니다.
    expect(fxOf({ faces: [9, 12], chosen: 1, grade: 'yes' })).toBeNull();
    expect(fxOf({ faces: [12, 1], chosen: 1, grade: 'no' })).toBeNull();
  });

  it('등급이 없는 예전 굴림은 내 눈의 12와 1로 정해요', () => {
    expect(fxOf({ faces: [12], chosen: 0 })).toBe('crit');
    expect(fxOf({ faces: [4, 1], chosen: 1 })).toBe('fumble');
    expect(fxOf({ faces: [12, 5], chosen: 1 })).toBeNull();
  });

  it('편의 빛 고리는 두 편이 다른 색이고, 여분의 주사위와 떠오른 주사위에서는 옅어요', () => {
    expect(SIDE_TINT.me).not.toBe(SIDE_TINT.foe);
    expect(haloStrength(false, 0)).toBe(1);
    expect(haloStrength(true, 0)).toBeCloseTo(0.45);
    expect(haloStrength(false, 1.25)).toBeLessThan(1);
    // 높이 던져도 아주 사라지지는 않아 어느 편의 주사위인지 따라갈 수 있습니다.
    expect(haloStrength(false, 10)).toBeCloseTo(0.2);
  });
});

describe('테마의 판', () => {
  it('모든 테마에 판의 겉모습이 있고, 기본 테마는 지금의 판이에요', () => {
    for (const theme of THEME_IDS) expect(SKINS[theme]).toBeDefined();
    expect(SKINS.default).toBe(DEFAULT_SKIN);
    expect(DEFAULT_SKIN.die).toBe('obsidian');
    expect(DEFAULT_SKIN.lights).toBeUndefined();
    expect(skinFiles(DEFAULT_SKIN)).toEqual([]);
  });

  it('테마가 읽는 그림은 익스텐션에 넣는 다섯 파일 가운데 있어요', () => {
    const used = new Set(THEME_IDS.flatMap((theme) => skinFiles(SKINS[theme])));
    for (const file of used) expect(SKIN_FILES).toContain(file);
    // 다섯 파일 모두 어느 테마에선가 쓰입니다.
    expect([...used].sort()).toEqual([...SKIN_FILES].sort());
  });
});
