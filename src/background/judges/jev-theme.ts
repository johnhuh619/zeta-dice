import QUESTION from './jev-theme-question.json';
import { THEME_IDS, type ThemeId } from '../../core/theme';
import type { PlotInfo } from '../../core/plot-theme';
import { JEV_MODEL, askJev, type JevFailure } from './jev';

/**
 * 플롯의 공개 정보(이름, 해시태그, 소개)를 jev에 보내 일곱 테마 가운데 하나를 고르게 합니다.
 * 질문은 jev-theme-question.json 하나이고, 선택지(criteria)의 이름이 테마 id입니다. jev는 선택지마다 확률을 돌려줍니다.
 * 대화 내용은 보내지 않습니다. scripts/theme-probe.mjs가 같은 질문으로 인기 플롯을 재 봅니다.
 */

/** 보내는 소개의 길이 한도. 앞부분만 보냅니다. */
export const THEME_DESC_CHARS = 600;
/** 보내는 해시태그 수의 한도 */
export const THEME_TAGS_MAX = 20;

export function buildThemeBody(info: PlotInfo): string {
  return JSON.stringify({
    model: JEV_MODEL,
    state: {
      plot_name: info.name.slice(0, 80),
      hashtags: info.hashtags.slice(0, THEME_TAGS_MAX).join(', '),
      description: info.description.slice(0, THEME_DESC_CHARS),
    },
    questions: QUESTION,
  });
}

/** jev의 답에서 확률이 가장 높은 테마를 꺼냅니다. 테마의 확률을 하나도 읽지 못하면 null입니다. */
export function parseThemeReply(data: unknown): { theme: ThemeId; p: number } | null {
  const probabilities = (data as { answers?: { theme?: { probabilities?: Record<string, unknown> } } } | null)?.answers?.theme?.probabilities;
  if (!probabilities || typeof probabilities !== 'object') return null;
  let best: { theme: ThemeId; p: number } | null = null;
  for (const theme of THEME_IDS) {
    const p = probabilities[theme];
    if (typeof p !== 'number' || !(p >= 0 && p <= 1)) continue;
    if (!best || p > best.p) best = { theme, p };
  }
  return best;
}

/** 이 키로 jev에 플롯의 테마를 묻습니다. */
export async function jevTheme(key: string, info: PlotInfo): Promise<{ ok: true; theme: ThemeId; p: number } | { ok: false; reason: JevFailure }> {
  const asked = await askJev(key, buildThemeBody(info));
  if (!asked.ok) return asked;
  const picked = parseThemeReply(asked.data);
  return picked ? { ok: true, ...picked } : { ok: false, reason: 'error' };
}
