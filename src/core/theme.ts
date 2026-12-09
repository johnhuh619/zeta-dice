/**
 * 여백의 장면 테마. 배경 그림, 판의 재질, 조명, 강조색이 함께 바뀝니다. 판의 모양과 굴림의 길은 모두 같습니다.
 * 테마를 하나 더하려면 여기 목록과 이름에 더하고, 판의 모양(src/page/stage-themes.ts)과 재질(src/stage3d/skins.ts)을 채웁니다.
 * 셋 다 Record<ThemeId, ...>라 빠뜨리면 컴파일러가 알려 줍니다.
 * 처음 값(기본 테마)은 판과 주고받는 장면의 처음 값(contract/stage-dto.ts의 DEFAULT_SCENE)에 있습니다.
 */
export const THEME_IDS = ['default', 'romance', 'academy', 'fantasy', 'battle', 'noir', 'east'] as const;
export type ThemeId = (typeof THEME_IDS)[number];

/** 팝업에 보이는 이름 */
export const THEME_LABELS: Record<ThemeId, string> = {
  default: '기본',
  romance: '로맨스',
  academy: '학원',
  fantasy: '판타지',
  battle: '판타지 전투',
  noir: '느와르',
  east: '동양',
};
