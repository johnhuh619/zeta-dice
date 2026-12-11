import { describe, expect, it } from 'vitest';
import { ROMANCE_WORDS, SETTING_WORDS, commonPlotId, facePath, facesMatch, isPlotId, localTheme, normalizePicked, plotIdOf, tagWord } from '../src/core/plot-theme';
import { THEME_IDS } from '../src/core/theme';

const PLOT = '3b0e84b9-1111-4222-8333-444455556666';
const OTHER = '7687b185-5705-4472-8fb8-7a177312ecb5';
const face = (id: string, file = 'a.webp') => 'https://image.zeta-ai.io/profile-image/' + id + '/' + file + '?w=32';
const pick = (...hashtags: string[]) => localTheme({ hashtags });

describe('프로필 그림 주소에서 플롯 id 읽기', () => {
  it('제타 그림 서버의 profile-image/<플롯 id>/ 꼴에서 id를 꺼내요', () => {
    expect(plotIdOf(face(PLOT))).toBe(PLOT);
    expect(plotIdOf(face(PLOT.toUpperCase()))).toBe(PLOT);
    expect(isPlotId(PLOT)).toBe(true);
  });

  it('제타 주소가 아니거나 모양이 다르면 null이에요', () => {
    expect(plotIdOf(null)).toBeNull();
    expect(plotIdOf('')).toBeNull();
    expect(plotIdOf('data:image/svg+xml,<svg/>')).toBeNull();
    expect(plotIdOf('https://example.com/profile-image/' + PLOT + '/a.webp')).toBeNull();
    expect(plotIdOf('https://image.zeta-ai.io.evil.com/profile-image/' + PLOT + '/a.webp')).toBeNull();
    expect(plotIdOf('http://image.zeta-ai.io/profile-image/' + PLOT + '/a.webp')).toBeNull();
    expect(plotIdOf('https://image.zeta-ai.io/background-image/' + PLOT + '/a.webp')).toBeNull();
    expect(plotIdOf('https://image.zeta-ai.io/profile-image/not-a-uuid/a.webp')).toBeNull();
  });

  it('가장 많이 나온 id를 고르고, 같으면 뒤에 나온 쪽이에요', () => {
    expect(commonPlotId([face(OTHER), face(PLOT), null, face(PLOT, 'b.webp')])).toBe(PLOT);
    expect(commonPlotId([face(OTHER), face(PLOT)])).toBe(PLOT);
    expect(commonPlotId([null, 'https://example.com/a.png'])).toBeNull();
    expect(commonPlotId([])).toBeNull();
  });
});

describe('캐릭터 그림 대조', () => {
  it('제타 그림 서버의 주소에서 쿼리를 떼고, 제타의 그림이 아니면 null이에요', () => {
    expect(facePath(face(PLOT))).toBe('https://image.zeta-ai.io/profile-image/' + PLOT + '/a.webp');
    expect(facePath('https://image.zeta-ai.io/profile-image-generation/x/y.png?w=384#top')).toBe('https://image.zeta-ai.io/profile-image-generation/x/y.png');
    expect(facePath('https://example.com/a.webp')).toBeNull();
    expect(facePath('https://image.zeta-ai.io.evil.com/a.webp')).toBeNull();
    expect(facePath('http://image.zeta-ai.io/a.webp')).toBeNull();
    expect(facePath('not a url')).toBeNull();
    expect(facePath(null)).toBeNull();
  });

  it('플롯의 그림 가운데 하나라도 화면에서 본 그림과 같으면 같은 플롯으로 봐요', () => {
    const mine = facePath(face(PLOT))!;
    const theirs = facePath(face(OTHER))!;
    expect(facesMatch([theirs, mine], [mine])).toBe(true);
    expect(facesMatch([theirs], [mine])).toBe(false);
    expect(facesMatch([], [mine])).toBe(false);
    expect(facesMatch([mine], [])).toBe(false);
  });
});

describe('키가 없을 때의 낱말 규칙', () => {
  it('해시태그는 대소문자, 띄어쓰기, #을 지우고 통째로 견줘요', () => {
    expect(tagWord('#현대 판타지')).toBe('현대판타지');
    expect(tagWord(' BL ')).toBe('bl');
    expect(pick('Hl', ' BL ')).toBe('romance');
    // 인물 이름 "유기사"는 어느 낱말에도 걸리지 않습니다.
    expect(pick('유기사')).toBe('default');
  });

  it('무대 낱말이 걸리면 그 무대 테마예요', () => {
    expect(pick('무협', '무림', 'hl')).toBe('east');
    expect(pick('스릴러', '추리')).toBe('noir');
    expect(pick('마법학교', '현대판타지', '판타지')).toBe('academy');
    expect(pick('던전', '헌터')).toBe('battle');
    expect(pick('이세계', 'rpg')).toBe('fantasy');
  });

  it('무대 테마끼리 표가 같으면 목록의 앞쪽(더 좁은 장르)이에요', () => {
    expect(pick('판타지', '아카데미')).toBe('academy');
    expect(pick('판타지', '무협')).toBe('east');
  });

  it('무대 낱말 하나는 관계 낱말 셋까지 이기고, 넷이면 로맨스예요', () => {
    expect(pick('조직보스', 'hl', 'bl', '집착')).toBe('noir');
    expect(pick('조직보스', 'hl', 'bl', '집착', '소유욕')).toBe('romance');
    expect(pick('대학생', '로맨스', '순애', 'hl', 'bl')).toBe('romance');
  });

  it('관계 낱말만 있으면 로맨스, 아무것도 없으면 기본이에요', () => {
    expect(pick('남친', '후회')).toBe('romance');
    expect(pick('능글', '장난')).toBe('default');
    expect(pick()).toBe('default');
  });

  it('낱말 목록은 고른 꼴(tagWord)로 적혀 있고, 테마는 모두 있는 것이에요', () => {
    for (const [theme, words] of SETTING_WORDS) {
      expect(THEME_IDS).toContain(theme);
      for (const word of words) expect(tagWord(word)).toBe(word);
    }
    for (const word of ROMANCE_WORDS) expect(tagWord(word)).toBe(word);
  });
});

describe('저장된 고른 테마 읽기', () => {
  it('테마와 누가 골랐는지가 맞을 때만 읽어요', () => {
    expect(normalizePicked({ theme: 'east', by: 'model', at: 1 })).toEqual({ theme: 'east', by: 'model' });
    expect(normalizePicked({ theme: 'noir', by: 'local', plotId: PLOT })).toEqual({ theme: 'noir', by: 'local', plotId: PLOT });
    expect(normalizePicked({ theme: 'noir', by: 'local', plotId: 'x' })).toEqual({ theme: 'noir', by: 'local' });
    expect(normalizePicked({ theme: 'noir', by: 'local', plotId: PLOT, from: 'https://image.zeta-ai.io/a.webp' })).toEqual({
      theme: 'noir',
      by: 'local',
      plotId: PLOT,
      from: 'https://image.zeta-ai.io/a.webp',
    });
    expect(normalizePicked({ theme: 'noir', by: 'local', from: '' })).toEqual({ theme: 'noir', by: 'local' });
    expect(normalizePicked({ theme: 'noir', by: 'local', from: 'x'.repeat(301) })).toEqual({ theme: 'noir', by: 'local' });
    expect(normalizePicked({ theme: 'space', by: 'model' })).toBeNull();
    expect(normalizePicked({ theme: 'east' })).toBeNull();
    expect(normalizePicked('east')).toBeNull();
    expect(normalizePicked(null)).toBeNull();
  });
});
