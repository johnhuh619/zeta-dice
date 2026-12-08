import type { ThemeId } from '../core/stage-state';

/**
 * 테마마다 여백과 전체 화면에 까는 배경 그림과 강조색입니다. 판의 재질과 조명은 3D 판(src/stage3d)이 정합니다.
 * 그림은 익스텐션 안의 public/themes/에 있고(빌드하면 dist/themes/), 판을 그릴 때만 읽습니다.
 * 기본 테마는 그림이 없고 옅은 보랏빛만 깝니다.
 */
export interface ThemeLook {
  /** 여백에 까는 세로 그림(2:3) */
  tall: string | null;
  /** 전체 화면에 까는 가로 그림(16:9) */
  wide: string | null;
  /** 배경이 밝아 글자 뒤를 더 어둡게 눌러야 하는지 */
  bright: boolean;
  /** 등급 낱말의 색 */
  accent: string;
}

export const THEME_LOOKS: Record<ThemeId, ThemeLook> = {
  default: { tall: null, wide: null, bright: false, accent: '#b9a8ff' },
  romance: { tall: 'bg-romance.webp', wide: 'bgw-romance.webp', bright: false, accent: '#ffc2cf' },
  academy: { tall: 'bg-academy.webp', wide: 'bgw-academy.webp', bright: true, accent: '#ffe08a' },
  fantasy: { tall: 'bg-fantasy.webp', wide: 'bgw-fantasy.webp', bright: false, accent: '#f0b46a' },
  battle: { tall: 'bg-battle.webp', wide: 'bgw-battle.webp', bright: false, accent: '#ff9a5c' },
  noir: { tall: 'bg-noir.webp', wide: 'bgw-noir.webp', bright: false, accent: '#8fd9cf' },
  east: { tall: 'bg-east.webp', wide: 'bgw-east.webp', bright: false, accent: '#e6c98a' },
};

/** 내 자리의 기본 인물 그림. 유저의 그림을 읽지 못하므로 기본 여자(f)나 기본 남자(m) 가운데 하나를 씁니다. */
export function mePortraitFile(portrait: 'f' | 'm'): string {
  return 'pt-default-' + (portrait === 'm' ? 'm' : 'f') + '.webp';
}

/** 테마를 모르는 값이 오면 기본 테마로 둡니다. */
export function lookOf(theme: string): ThemeLook {
  return (THEME_LOOKS as Record<string, ThemeLook | undefined>)[theme] ?? THEME_LOOKS.default;
}
