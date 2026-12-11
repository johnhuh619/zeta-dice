import type { MessageOf, ThemePickReply } from '../contract/messages';
import { ENCOUNTER_DEMO_KEY, ENCOUNTER_KEY_KEY, plotThemeKey, tabKey, tabTitleKey } from '../contract/storage-keys';
import { facePath, facesMatch, isPlotId, localTheme, normalizePicked, type PickedTheme, type PlotInfo } from '../core/plot-theme';
import { pickKey } from './judges';
import { jevTheme } from './judges/jev-theme';
import { fetchPlotInfo, searchPlotIds } from './plot-info';

/**
 * 채팅 프레임이 부탁한 방의 테마를 고릅니다. 프레임은 캐릭터 그림 주소에서 읽은 id(없을 수 있음)와 화면의 캐릭터 그림 주소들을 보냅니다.
 *   1. 그 id의 플롯을 판단 모델이 이미 골랐으면 그것을 씁니다. 키가 없으면 낱말 규칙이 고른 것도 그대로 씁니다.
 *   2. 플롯을 찾습니다(findPlot). 그 id로 공개 플롯 API를 읽어 캐릭터 그림이 화면의 것과 같으면 그 플롯이고,
 *      아니면 바깥 페이지가 알려 준 방 제목으로 공개 검색을 해 캐릭터 그림이 같은 플롯을 고릅니다.
 *      그 제목으로 찾지 못하면 적어 두고, 제목이 바뀔 때까지 같은 제목으로 다시 검색하지 않습니다.
 *   3. 판단 모델의 키(유저의 키, 없으면 켜 둔 체험용 키)가 있으면 jev가 고르고, 없거나 jev가 답하지 않으면 해시태그 낱말 규칙이 고릅니다.
 * 고른 것은 플롯마다 저장해 두어 같은 플롯을 다시 묻지 않습니다. 대화 내용은 어디로도 보내지 않습니다.
 * 키는 인카운터 칸의 것을 함께 씁니다. 인카운터를 꺼 두어도 키가 있으면 테마는 jev가 고릅니다.
 */

/** 대조에 쓸 화면의 캐릭터 그림 수의 한도 */
export const FACES_MAX = 12;

type Found = { info: PlotInfo } | { info: null; reason: 'error' | 'notitle' };

export async function pickTheme(req: Partial<MessageOf<'theme-pick'>>, tabId: number | undefined): Promise<ThemePickReply> {
  const seen = (Array.isArray(req.faces) ? [...new Set(req.faces.map((f) => facePath(typeof f === 'string' ? f : null)))] : [])
    .filter((f): f is string => f !== null)
    .slice(0, FACES_MAX);
  const candidate = isPlotId(req.plotId) ? req.plotId.toLowerCase() : null;
  if (!candidate && seen.length === 0) return { ok: false, reason: 'error' };

  const items = await chrome.storage.local.get([ENCOUNTER_KEY_KEY, ENCOUNTER_DEMO_KEY, ...(candidate ? [plotThemeKey(candidate)] : [])]);
  const key = pickKey(items[ENCOUNTER_KEY_KEY], items[ENCOUNTER_DEMO_KEY]);
  // 저장된 테마는 확인을 거쳐 찾아낸 플롯에만 있으므로, 그림 주소의 id가 그 플롯이면 다시 찾지 않습니다.
  const savedCandidate = candidate ? normalizePicked(items[plotThemeKey(candidate)]) : null;
  if (candidate && savedCandidate && (savedCandidate.by === 'model' || key === '')) {
    return { ok: true, theme: savedCandidate.theme, by: savedCandidate.by, plotId: candidate };
  }

  const found = await findPlot(candidate, seen, tabId);
  if (!found.info) {
    return candidate && savedCandidate ? { ok: true, theme: savedCandidate.theme, by: savedCandidate.by, plotId: candidate } : { ok: false, reason: found.reason };
  }
  const { info } = found;
  const saved = info.id === candidate ? savedCandidate : normalizePicked((await chrome.storage.local.get(plotThemeKey(info.id)))[plotThemeKey(info.id)]);
  if (saved && (saved.by === 'model' || key === '')) return { ok: true, theme: saved.theme, by: saved.by, plotId: info.id };

  let picked: PickedTheme = { theme: localTheme(info), by: 'local' };
  if (key !== '') {
    const asked = await jevTheme(key, info);
    if (asked.ok) picked = { theme: asked.theme, by: 'model' };
  }
  await chrome.storage.local.set({ [plotThemeKey(info.id)]: { ...picked, at: Date.now() } });
  return { ok: true, ...picked, plotId: info.id };
}

/**
 * 이 방의 플롯을 찾습니다. 화면에서 본 캐릭터 그림과 같은 그림을 가진 플롯만 찾아낸 것으로 칩니다(그림을 하나도 못 봤으면 그 id를 믿음).
 * 인기 플롯 249개에서 그림 주소의 id가 그 플롯인 경우는 239개였고, 실제 방에서도 그림 주소의 id가 플롯이 아닌 경우를 봤습니다.
 */
async function findPlot(candidate: string | null, seen: string[], tabId: number | undefined): Promise<Found> {
  if (candidate) {
    const info = await fetchPlotInfo(candidate);
    if (info && (seen.length === 0 || facesMatch(info.faces, seen))) return { info };
  }
  if (seen.length === 0) return { info: null, reason: 'error' };
  const known = await roomTitleOf(tabId);
  // 제목을 아직 모르거나, 이 제목으로 이미 찾아보고 못 찾았으면 제목이 바뀔 때까지 기다리라고 답합니다.
  // 방을 옮긴 직후에는 바깥 페이지에 앞 방의 제목이 잠시 남아 있을 수 있어서입니다. 프레임은 잠시 뒤 다시 묻습니다(다섯 번까지).
  if (!known || known.missed) return { info: null, reason: 'notitle' };
  for (const id of await searchPlotIds(known.title)) {
    if (id === candidate) continue;
    const info = await fetchPlotInfo(id);
    if (info && facesMatch(info.faces, seen)) return { info };
  }
  if (tabId !== undefined) await markMissed(tabId, known.title);
  return { info: null, reason: 'notitle' };
}

/** 바깥 페이지가 알려 준 이 탭의 방 제목. 지금 탭의 방과 같은 방의 것일 때만 씁니다. missed는 이 제목으로 이미 찾아보고 못 찾았는지입니다. */
async function roomTitleOf(tabId: number | undefined): Promise<{ title: string; missed: boolean } | null> {
  if (tabId === undefined) return null;
  const items = await chrome.storage.session.get([tabKey(tabId), tabTitleKey(tabId)]);
  const room = items[tabKey(tabId)];
  const entry = items[tabTitleKey(tabId)] as { roomId?: unknown; title?: unknown; missed?: unknown } | undefined;
  if (typeof room !== 'string' || !entry || entry.roomId !== room || typeof entry.title !== 'string') return null;
  const title = entry.title.trim();
  return title ? { title, missed: entry.missed === entry.title } : null;
}

/** 이 제목으로 찾지 못했다고 적어 둡니다. 그사이 바깥 페이지가 새 제목을 알려 왔으면 적지 않습니다. */
async function markMissed(tabId: number, title: string): Promise<void> {
  const key = tabTitleKey(tabId);
  const entry = (await chrome.storage.session.get(key))[key] as { roomId?: unknown; title?: unknown } | undefined;
  if (!entry || typeof entry.title !== 'string' || entry.title.trim() !== title) return;
  await chrome.storage.session.set({ [key]: { roomId: entry.roomId, title: entry.title, missed: entry.title } });
}
