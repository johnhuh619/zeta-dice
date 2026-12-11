import { afterEach, describe, expect, it, vi } from 'vitest';
import { JEV_ENDPOINT, JEV_MODEL } from '../src/background/judges/jev';
import { THEME_DESC_CHARS, THEME_TAGS_MAX, buildThemeBody, jevTheme, parseThemeReply } from '../src/background/judges/jev-theme';
import { LONG_DESC_CHARS, PLOT_API, SEARCH_CHECK_MAX, fetchPlotInfo, readPlotInfo, readSearchIds, searchPlotIds } from '../src/background/plot-info';
import { THEME_IDS } from '../src/core/theme';

const PLOT = '3b0e84b9-1111-4222-8333-444455556666';
const info = { id: PLOT, name: '강호십존', hashtags: ['무협', '무림'], description: '강호의 열 고수', faces: [] as string[] };
const reply = (probabilities: Record<string, unknown>) => ({ answers: { theme: { probabilities } } });
/** fetch가 돌려주는 답. 테스트마다 몸통의 모양이 달라 unknown으로 둡니다. */
type FakeResponse = { ok: boolean; status: number; json: () => Promise<unknown> };

afterEach(() => vi.unstubAllGlobals());

describe('테마를 묻는 요청', () => {
  it('플롯의 이름, 해시태그, 소개만 담고, 선택지는 일곱 테마예요', () => {
    const body = JSON.parse(buildThemeBody(info));
    expect(Object.keys(body)).toEqual(['model', 'state', 'questions']);
    expect(body.model).toBe(JEV_MODEL);
    expect(body.state).toEqual({ plot_name: '강호십존', hashtags: '무협, 무림', description: '강호의 열 고수' });
    expect(body.questions.theme.type).toBe('choice');
    expect(Object.keys(body.questions.theme.criteria).sort()).toEqual([...THEME_IDS].sort());
  });

  it('긴 소개와 많은 해시태그는 앞부분만 보내요', () => {
    const many = Array.from({ length: THEME_TAGS_MAX + 5 }, (_, i) => '태그' + i);
    const body = JSON.parse(buildThemeBody({ ...info, hashtags: many, description: '가'.repeat(THEME_DESC_CHARS + 50) }));
    expect(body.state.description).toHaveLength(THEME_DESC_CHARS);
    expect(body.state.hashtags.split(', ')).toHaveLength(THEME_TAGS_MAX);
  });
});

describe('테마의 답', () => {
  it('확률이 가장 높은 테마를 골라요', () => {
    expect(parseThemeReply(reply({ east: 0.9, battle: 0.08, default: 0.02 }))).toEqual({ theme: 'east', p: 0.9 });
  });

  it('테마가 아닌 선택지나 0~1의 수가 아닌 값은 건너뛰고, 하나도 없으면 null이에요', () => {
    expect(parseThemeReply(reply({ space: 0.99, noir: 0.4, romance: '0.9' }))).toEqual({ theme: 'noir', p: 0.4 });
    expect(parseThemeReply(reply({ noir: 1.5 }))).toBeNull();
    expect(parseThemeReply({})).toBeNull();
    expect(parseThemeReply(null)).toBeNull();
  });

  it('jev에 묻고 고른 테마를 돌려줘요. 키가 거절되면 key예요', async () => {
    const fetchMock = vi.fn(async (): Promise<FakeResponse> => ({ ok: true, status: 200, json: async () => reply({ east: 0.97, battle: 0.03 }) }));
    vi.stubGlobal('fetch', fetchMock);
    expect(await jevTheme('k', info)).toEqual({ ok: true, theme: 'east', p: 0.97 });
    expect(fetchMock).toHaveBeenCalledWith(JEV_ENDPOINT, expect.objectContaining({ method: 'POST', body: buildThemeBody(info) }));
    fetchMock.mockImplementation(async () => ({ ok: false, status: 401, json: async () => ({}) }));
    expect(await jevTheme('k', info)).toEqual({ ok: false, reason: 'key' });
  });
});

describe('공개 플롯 정보', () => {
  it('이름, 해시태그, 짧은 소개와 긴 소개의 앞부분을 읽어요', () => {
    const read = readPlotInfo(PLOT, { name: ' 강호십존 ', hashtags: ['무협', ' ', 3, '무림'], shortDescription: '짧은 소개', longDescription: '긴'.repeat(LONG_DESC_CHARS + 10) });
    expect(read?.name).toBe('강호십존');
    expect(read?.hashtags).toEqual(['무협', '무림']);
    expect(read?.description).toBe('짧은 소개\n' + '긴'.repeat(LONG_DESC_CHARS));
    expect(readPlotInfo(PLOT, {})).toBeNull();
    expect(readPlotInfo(PLOT, null)).toBeNull();
  });

  it('캐릭터 그림 주소를 쿼리를 떼고 겹치지 않게 읽어요. 제타의 그림이 아니면 버려요', () => {
    const face = 'https://image.zeta-ai.io/profile-image/' + PLOT + '/a.webp';
    const read = readPlotInfo(PLOT, {
      name: '강호십존',
      characters: [{ imageUrl: face + '?w=384' }, { imageUrl: face }, { imageUrl: 'https://example.com/b.webp' }, { name: '그림 없음' }, null],
    });
    expect(read?.faces).toEqual([face]);
    // 그림만 있어도 플롯을 찾았는지 대조할 수 있으니 읽어요.
    expect(readPlotInfo(PLOT, { characters: [{ imageUrl: face }] })).toEqual({ id: PLOT, name: '', hashtags: [], description: '', faces: [face] });
  });

  it('플롯 id로 공개 API를 쿠키 없이 부르고, 실패하면 null이에요', async () => {
    const fetchMock = vi.fn(async (): Promise<FakeResponse> => ({ ok: true, status: 200, json: async () => ({ name: '강호십존', hashtags: ['무협'] }) }));
    vi.stubGlobal('fetch', fetchMock);
    expect(await fetchPlotInfo(PLOT.toUpperCase())).toEqual({ id: PLOT, name: '강호십존', hashtags: ['무협'], description: '', faces: [] });
    expect(fetchMock).toHaveBeenCalledWith(PLOT_API + PLOT, expect.objectContaining({ credentials: 'omit' }));
    fetchMock.mockImplementation(async () => ({ ok: false, status: 404, json: async () => ({}) }));
    expect(await fetchPlotInfo(PLOT)).toBeNull();
    fetchMock.mockImplementation(async () => {
      throw new Error('network');
    });
    expect(await fetchPlotInfo(PLOT)).toBeNull();
  });

  it('플롯 id 모양이 아니면 부르지 않아요', async () => {
    const fetchMock = vi.fn();
    vi.stubGlobal('fetch', fetchMock);
    expect(await fetchPlotInfo('../rooms/abc')).toBeNull();
    expect(fetchMock).not.toHaveBeenCalled();
  });
});

describe('방 제목으로 플롯 찾기', () => {
  const OTHER = '7687b185-5705-4472-8fb8-7a177312ecb5';
  const ids = (n: number) => Array.from({ length: n }, (_, i) => '3b0e84b9-1111-4222-8333-' + String(i).padStart(12, '0'));

  it('검색 결과에서 이름이 제목과 똑같은 플롯을 앞에 두고, 정해 둔 수까지만 돌려줘요', () => {
    const plots = [{ id: OTHER, name: '자고 일어나니 모습이 바뀌어 있었다 2' }, { id: PLOT.toUpperCase(), name: ' 자고 일어나니  모습이 바뀌어 있었다 ' }, { id: 'x', name: '자고 일어나니 모습이 바뀌어 있었다' }];
    expect(readSearchIds('자고 일어나니 모습이 바뀌어 있었다', { plots, nextCursor: null })).toEqual([PLOT, OTHER]);
    expect(readSearchIds('제목', { plots: ids(9).map((id) => ({ id, name: '다른 것' })) })).toEqual(ids(SEARCH_CHECK_MAX));
    expect(readSearchIds('제목', { plots: 'none' })).toEqual([]);
    expect(readSearchIds('제목', null)).toEqual([]);
  });

  it('공개 검색을 쿠키 없이 부르고, 제목이 비었거나 실패하면 빈 배열이에요', async () => {
    const fetchMock = vi.fn(async (): Promise<FakeResponse> => ({ ok: true, status: 200, json: async () => ({ plots: [{ id: PLOT, name: '강호십존' }] }) }));
    vi.stubGlobal('fetch', fetchMock);
    expect(await searchPlotIds('  강호십존 ')).toEqual([PLOT]);
    expect(fetchMock).toHaveBeenCalledWith(PLOT_API + 'search?keyword=%EA%B0%95%ED%98%B8%EC%8B%AD%EC%A1%B4&limit=10', expect.objectContaining({ credentials: 'omit' }));
    fetchMock.mockClear();
    expect(await searchPlotIds('   ')).toEqual([]);
    expect(fetchMock).not.toHaveBeenCalled();
    fetchMock.mockImplementation(async () => ({ ok: false, status: 500, json: async () => ({}) }));
    expect(await searchPlotIds('강호십존')).toEqual([]);
  });
});
