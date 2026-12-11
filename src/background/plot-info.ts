import { facePath, isPlotId, type PlotInfo } from '../core/plot-theme';

/**
 * 제타의 공개 플롯 API에서 테마를 고를 때 쓸 정보(이름, 해시태그, 소개, 캐릭터 그림)를 읽습니다. 로그인 없이 읽히는 공개 정보이고,
 * 쿠키를 싣지 않습니다(credentials: omit). 요청에는 플롯 id나 방 제목(플롯 이름) 하나만 들어가고 대화 내용은 들어가지 않습니다.
 * 바깥으로 나가는 요청은 아래 getPlotApi 한 곳을 지납니다.
 */

export const PLOT_API = 'https://api.zeta-ai.io/v1/plots/';
export const PLOT_TIMEOUT_MS = 4000;
/** 긴 소개는 앞부분만 씁니다. */
export const LONG_DESC_CHARS = 400;
/** 방 제목으로 검색했을 때 캐릭터 그림을 대조해 볼 플롯 수 */
export const SEARCH_CHECK_MAX = 5;

const text = (value: unknown) => (typeof value === 'string' ? value.trim() : '');

/** API의 답을 플롯 정보로 바꿉니다. 이름도 해시태그도 소개도 캐릭터 그림도 없으면 null입니다. */
export function readPlotInfo(id: string, data: unknown): PlotInfo | null {
  if (!data || typeof data !== 'object') return null;
  const plot = data as Record<string, unknown>;
  const name = text(plot.name);
  const hashtags = Array.isArray(plot.hashtags) ? plot.hashtags.map(text).filter(Boolean) : [];
  const short = text(plot.shortDescription);
  const long = text(plot.longDescription).slice(0, LONG_DESC_CHARS);
  const characters = Array.isArray(plot.characters) ? plot.characters : [];
  const faces = [...new Set(characters.map((c) => facePath((c as { imageUrl?: unknown } | null)?.imageUrl as string | undefined)).filter((f): f is string => f !== null))];
  if (!name && hashtags.length === 0 && !short && !long && faces.length === 0) return null;
  return { id, name, hashtags, description: [short, long].filter(Boolean).join('\n'), faces };
}

/** 공개 플롯 API의 한 주소(PLOT_API 뒤의 경로)를 부릅니다. 늦거나 실패하면 null입니다. 던지지 않습니다. */
async function getPlotApi(path: string): Promise<unknown> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), PLOT_TIMEOUT_MS);
  try {
    const response = await fetch(PLOT_API + path, { credentials: 'omit', signal: controller.signal });
    if (!response.ok) return null;
    return await response.json();
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
  }
}

/** 플롯 하나의 공개 정보를 읽습니다. 플롯이 없거나(404) 실패하면 null입니다. */
export async function fetchPlotInfo(plotId: string): Promise<PlotInfo | null> {
  if (!isPlotId(plotId)) return null;
  const id = plotId.toLowerCase();
  const data = await getPlotApi(id);
  return data ? readPlotInfo(id, data) : null;
}

/** 검색 결과에서 플롯 id들을 꺼냅니다. 이름이 제목과 똑같은 플롯을 앞에 둡니다. */
export function readSearchIds(title: string, data: unknown): string[] {
  const plots = (data as { plots?: unknown } | null)?.plots;
  if (!Array.isArray(plots)) return [];
  const want = title.replace(/\s+/g, ' ').trim();
  const rows = plots
    .map((p) => p as { id?: unknown; name?: unknown })
    .filter((p) => isPlotId(p.id))
    .map((p) => ({ id: (p.id as string).toLowerCase(), same: text(p.name).replace(/\s+/g, ' ') === want }));
  return [...rows.filter((r) => r.same), ...rows.filter((r) => !r.same)].map((r) => r.id).slice(0, SEARCH_CHECK_MAX);
}

/** 방 제목(플롯 이름)으로 공개 검색을 해 플롯 id들을 돌려줍니다. 실패하면 빈 배열입니다. */
export async function searchPlotIds(title: string): Promise<string[]> {
  const keyword = title.replace(/\s+/g, ' ').trim().slice(0, 100);
  if (!keyword) return [];
  const data = await getPlotApi('search?' + new URLSearchParams({ keyword, limit: '10' }).toString());
  return readSearchIds(keyword, data);
}
