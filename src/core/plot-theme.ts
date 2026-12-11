import { THEME_IDS, type ThemeId } from './theme';

/**
 * 방의 플롯에 맞춰 테마를 고를 때 쓰는 순수 함수들입니다. chrome도 네트워크도 모릅니다.
 *
 * 플롯은 채팅에 보이는 캐릭터의 프로필 그림으로 찾습니다. 제타는 캐릭터 그림을 대개
 * image.zeta-ai.io/profile-image/<플롯 id>/... 에 둡니다. AI로 만든 그림(profile-image-generation/...)처럼 꼴이 다른 주소는 세지 않습니다.
 * 인기 플롯 249개에 이 규칙을 돌리면 239개에서 그 플롯의 id가 나왔고, 8개는 읽을 주소가 없었고, 2개는 플롯이 아닌 id였습니다
 * (scripts/plot-face-probe.mjs, docs/검증-기록/09-테마-자동-선택.md). 실제 방에서도 그림 주소의 id가 플롯이 아닌 경우를 봤습니다(2026-12-12).
 * 그래서 백그라운드는 그림 주소의 id로 찾은 플롯을 화면의 그림과 대조하고, 맞지 않으면 방 제목으로 공개 검색해
 * 캐릭터 그림이 화면의 것과 같은 플롯을 고릅니다(background/theme-pick.ts). 대조에 쓰는 것이 facePath입니다.
 * 내 메시지의 프로필 그림은 플롯의 것이 아니므로 세지 않습니다(프레임이 캐릭터 말풍선의 그림만 넘깁니다).
 *
 * 테마를 고르는 길은 둘입니다. 판단 모델(jev)의 키가 있으면 백그라운드가 플롯의 공개 정보를 jev에 물어 고르고,
 * 키가 없거나 jev가 답하지 않으면 아래 localTheme이 해시태그 낱말로 고릅니다.
 */

/** 플롯 id의 모양(UUID) */
export const PLOT_ID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export function isPlotId(value: unknown): value is string {
  return typeof value === 'string' && PLOT_ID.test(value);
}

/** 프로필 그림 주소에서 플롯 id를 꺼냅니다. 제타의 그림 서버 주소가 아니거나 모양이 다르면 null입니다. */
export function plotIdOf(url: string | null | undefined): string | null {
  if (!url) return null;
  let parsed: URL;
  try {
    parsed = new URL(url);
  } catch {
    return null;
  }
  if (parsed.protocol !== 'https:' || !(parsed.hostname === 'zeta-ai.io' || parsed.hostname.endsWith('.zeta-ai.io'))) return null;
  const match = /^\/profile-image\/([^/]+)\//.exec(parsed.pathname);
  const id = match?.[1]?.toLowerCase() ?? null;
  return isPlotId(id) ? id : null;
}

/** 그림 주소들에서 가장 많이 나온 플롯 id. 같은 수면 뒤에 나온 쪽입니다. 하나도 없으면 null입니다. */
export function commonPlotId(urls: readonly (string | null | undefined)[]): string | null {
  const counts = new Map<string, number>();
  let best: string | null = null;
  for (const url of urls) {
    const id = plotIdOf(url);
    if (!id) continue;
    const count = (counts.get(id) ?? 0) + 1;
    counts.set(id, count);
    if (best === null || count >= (counts.get(best) ?? 0)) best = id;
  }
  return best;
}

/**
 * 그림을 견줄 수 있게 제타 그림 서버의 주소에서 쿼리(너비 w 같은 것)를 뗀 주소만 남깁니다. 제타의 그림이 아니면 null입니다.
 * 채팅은 같은 그림을 w=32로, 공개 플롯 API는 쿼리 없이 줍니다.
 */
export function facePath(url: string | null | undefined): string | null {
  if (!url) return null;
  try {
    const parsed = new URL(url);
    if (parsed.protocol !== 'https:' || !(parsed.hostname === 'zeta-ai.io' || parsed.hostname.endsWith('.zeta-ai.io'))) return null;
    return parsed.origin + parsed.pathname;
  } catch {
    return null;
  }
}

/** 플롯의 캐릭터 그림 가운데 하나라도 화면에서 본 그림과 같은지 */
export function facesMatch(plotFaces: readonly string[], seen: readonly string[]): boolean {
  return seen.some((face) => plotFaces.includes(face));
}

/** 테마를 고를 때 쓰는 플롯의 공개 정보. 제타의 공개 플롯 API(로그인 없이 읽힘)에서 받습니다. */
export interface PlotInfo {
  id: string;
  name: string;
  hashtags: string[];
  /** 짧은 소개와 긴 소개의 앞부분 */
  description: string;
  /** 캐릭터들의 그림 주소(facePath). 화면의 그림과 대조해 그 방의 플롯이 맞는지 봅니다. */
  faces: string[];
}

/** 누가 골랐는지. model: 판단 모델(jev) · local: 이 기기 안의 낱말 규칙 */
export type ThemePicker = 'model' | 'local';

/** 고른 테마 하나. 백그라운드가 플롯마다 저장하고, 프레임이 방마다 적어 팝업이 읽습니다. */
export interface PickedTheme {
  theme: ThemeId;
  by: ThemePicker;
}

/**
 * 저장소에서 읽은 값을 고른 테마로 바꿉니다. 모양이 다르면 null입니다.
 * plotId는 찾아낸 플롯, from은 프레임이 무엇을 보고 물었는지(그림 주소의 id나 첫 캐릭터 그림)입니다. 방마다 적는 값에만 있습니다.
 */
export function normalizePicked(value: unknown): (PickedTheme & { plotId?: string; from?: string }) | null {
  if (!value || typeof value !== 'object') return null;
  const { theme, by, plotId, from } = value as Record<string, unknown>;
  if (!(THEME_IDS as readonly unknown[]).includes(theme)) return null;
  if (by !== 'model' && by !== 'local') return null;
  return {
    theme: theme as ThemeId,
    by,
    ...(isPlotId(plotId) ? { plotId } : {}),
    ...(typeof from === 'string' && from !== '' && from.length <= 300 ? { from } : {}),
  };
}

/** 해시태그를 견줄 수 있게 고릅니다. 대소문자, 띄어쓰기, #, 가운뎃점 같은 것을 지웁니다. */
export function tagWord(tag: string): string {
  return tag.normalize('NFC').toLowerCase().replace(/[\s#_\-·.,/()[\]]/g, '');
}

/**
 * 키가 없을 때 쓰는 낱말 규칙. 해시태그를 낱말과 통째로 견줍니다(인물 이름 "유기사"가 "기사"에 걸리지 않게).
 *   1. 무대를 알려 주는 낱말(SETTING_WORDS) 가운데 표가 가장 많은 무대 테마를 찾습니다. 같으면 목록의 앞쪽입니다.
 *   2. 관계를 알려 주는 낱말(ROMANCE_WORDS)의 표와 견줍니다. 무대 낱말 하나가 관계 낱말 셋까지 이깁니다(SETTING_WEIGHT).
 *      무대가 지면 로맨스, 둘 다 없으면 기본입니다.
 * 제타의 플롯은 대부분 관계가 중심이라 관계 태그(hl, bl, 집착 같은)를 많이 답니다. 표를 같은 무게로 세면 조직, 학교, 히어로 같은 무대가
 * 관계 태그에 묻히고, 무대를 늘 앞세우면 대학생 연애나 로판처럼 관계가 중심인 플롯까지 무대로 갑니다. 그 사이의 무게를 골랐습니다.
 * 인기 플롯 249개에서 jev와 견준 결과는 docs/검증-기록/09-테마-자동-선택.md에 있습니다(scripts/theme-rule-probe.mjs).
 */
export const SETTING_WORDS: readonly (readonly [ThemeId, readonly string[]])[] = [
  ['east', ['무협', '무림', '사극', '동양풍', '동양', '궁중', '궁중물', '선협', '조선', '조선시대', '중원', '강호', '정파', '사파', '마교', '대한제국', '세자', '왕세자', '사무라이', '도사', '요괴']],
  ['noir', ['느와르', '누아르', '스릴러', '추리', '미스터리', '미스테리', '범죄', '탐정', '수사', '형사', '경찰', '공포', '호러', '서스펜스', '조폭', '마피아', '조직', '조직물', '조직보스', '뒷세계', '사채업자', '괴담', '살인마', '연쇄살인마', '사이코패스', '감금', '디스토피아']],
  ['academy', ['학원', '학원물', '학교', '학교물', '아카데미', '마법학교', '마법학원', '고등학교', '고등학생', '고딩', '학생', '대학생', '대학교', '캠퍼스', '교실', '기숙사', '전학', '전학생', '일진', '선생님', '교사', '동아리', '학생회']],
  ['battle', ['던전', '레이드', '헌터', '용사', '용사파티', '마왕', '전쟁', '전투', '몬스터', '게이트', '탑등반', '히어로', '빌런', '히빌물', '초능력', '초능력자', '이능력', '각성자', '괴수', '아포칼립스', '좀비', '용병', '현대판타지']],
  ['fantasy', ['판타지', '이세계', '마법', '마법사', 'rpg', 'trpg', '엘프', '길드', '모험', '드래곤', '용족', '중세', '중세판타지', '다크판타지', '서양풍', '왕국', '제국', '황제', '황태자', '황녀', '성녀', '로판', '로맨스판타지', '사역마']],
];

/** 관계가 중심임을 알려 주는 낱말. 무대 낱말이 하나도 없을 때만 봅니다. */
export const ROMANCE_WORDS: readonly string[] = [
  '로맨스', '순애', '연애', '썸', '짝사랑', '첫사랑', '집착', '소유욕', '혐관', '혐관로맨스', '연인', '결혼', '정략결혼', '계약결혼',
  '남편', '아내', '남친', '여친', '남자친구', '여자친구', '연하', '연상', '연하남', '연상남', '유저바라기', '후회', '후회남', '후회공',
  '오메가버스', '비밀연애', '장기연애', '다공일수', '다각관계', '삼각관계', '하렘', '빼앗기', '남사친', '여사친', '소꿉친구',
  'hl', 'bl', 'gl', 'nl', 'bl가능', 'hl권장',
];

/** 무대 낱말 한 표가 관계 낱말 몇 표만큼인지 */
export const SETTING_WEIGHT = 3;

/** 플롯의 해시태그로 테마를 고릅니다. 바깥으로 아무것도 보내지 않습니다. */
export function localTheme(info: Pick<PlotInfo, 'hashtags'>): ThemeId {
  const tags = new Set(info.hashtags.map(tagWord).filter(Boolean));
  let best: ThemeId | null = null;
  let bestVotes = 0;
  for (const [theme, words] of SETTING_WORDS) {
    const votes = words.filter((word) => tags.has(word)).length;
    if (votes > bestVotes) {
      best = theme;
      bestVotes = votes;
    }
  }
  const romanceVotes = ROMANCE_WORDS.filter((word) => tags.has(word)).length;
  if (best && bestVotes * SETTING_WEIGHT >= romanceVotes) return best;
  return romanceVotes > 0 ? 'romance' : 'default';
}
