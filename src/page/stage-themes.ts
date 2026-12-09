import type { ThemeId } from '../core/stage-state';

/**
 * 테마마다 여백과 전체 화면에 까는 배경 그림과 색입니다. 판의 재질과 조명은 3D 판(src/stage3d)이 정합니다.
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
  /** 강조색. 등급 낱말의 색이고, 전체 화면에서는 성공 쪽 결과 명판과 판 위에 고이는 빛의 색입니다. */
  accent: string;
  /** 전체 화면에서 판 둘레의 장식 틀과 전환 띠 가장자리의 선 색. 강조색을 조금 누른 색입니다. */
  frame: string;
  /** 전체 화면에서 실패 쪽 결과 명판의 색. 테마에 맞춘 어두운 붉은색이나 회색입니다. */
  fail: string;
}

export const THEME_LOOKS: Record<ThemeId, ThemeLook> = {
  default: { tall: null, wide: null, bright: false, accent: '#b9a8ff', frame: '#a796f0', fail: '#4b3047' },
  romance: { tall: 'bg-romance.webp', wide: 'bgw-romance.webp', bright: false, accent: '#ffc2cf', frame: '#e8a3b6', fail: '#5a2335' },
  academy: { tall: 'bg-academy.webp', wide: 'bgw-academy.webp', bright: true, accent: '#ffe08a', frame: '#d9b860', fail: '#3d3645' },
  fantasy: { tall: 'bg-fantasy.webp', wide: 'bgw-fantasy.webp', bright: false, accent: '#f0b46a', frame: '#c9934f', fail: '#5a261a' },
  battle: { tall: 'bg-battle.webp', wide: 'bgw-battle.webp', bright: false, accent: '#ff9a5c', frame: '#d97a42', fail: '#5c1a1a' },
  noir: { tall: 'bg-noir.webp', wide: 'bgw-noir.webp', bright: false, accent: '#8fd9cf', frame: '#6fb2a9', fail: '#2c2f35' },
  east: { tall: 'bg-east.webp', wide: 'bgw-east.webp', bright: false, accent: '#e6c98a', frame: '#c4a366', fail: '#4f1e1e' },
};

/** 내 자리의 기본 인물 그림. 유저의 그림을 읽지 못하므로 기본 여자(f)나 기본 남자(m) 가운데 하나를 씁니다. */
export function mePortraitFile(portrait: 'f' | 'm'): string {
  return 'pt-default-' + (portrait === 'm' ? 'm' : 'f') + '.webp';
}

/** 테마를 모르는 값이 오면 기본 테마로 둡니다. */
export function lookOf(theme: string): ThemeLook {
  return (THEME_LOOKS as Record<string, ThemeLook | undefined>)[theme] ?? THEME_LOOKS.default;
}
