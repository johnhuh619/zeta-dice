// @vitest-environment happy-dom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { VERDICT_FAIL } from '../src/core/dice-table';
import { ATTEMPT_DELAY_MS, SceneWatch, readFoe, readRoomFaces } from '../src/frame/scene-watch';
import type { ThemePickReply } from '../src/contract/messages';
import { loadSnapshot } from './dom-fixture';

const FACE = 'https://image.zeta-ai.io/profile/dana.webp';
const OTHER = 'https://image.zeta-ai.io/profile/eden.webp';
const THIRD = 'https://image.zeta-ai.io/profile/rowan.webp';
const avatar = (src: string) => '<button type="button"><img width="32" height="32" alt="" src="' + src + '"></button>';
/** 인물이 여럿인 말풍선에서 인물 하나의 덩어리: 프로필 그림 버튼, 이름, 대사 문단 */
const speaker = (src: string, name: string, ...lines: string[]) =>
  '<div>' + avatar(src) + '<div><span>' + name + '</span><div>' + lines.map((line) => '<p>' + line + '</p>').join('') + '</div></div></div>';
const castItem = (index: number, ...blocks: string[]) =>
  '<div data-index="' + index + '" data-key="message-r' + index + '"><div>' + blocks.join('') + '</div></div>';
const narrationBlock = (text: string) => '<div><p><em>' + text + '</em></p></div>';
/** 한 명이 말한 답변(replyItem)을 읽었을 때의 인물 목록 */
const solo = (line: string, portrait = FACE) => [{ name: '캐릭터', portrait, line }];
const userItem = (index: number, text: string, key = 'message-u' + index) =>
  '<div data-index="' + index + '" data-key="' + key + '"><div><div><span>유저</span><div><div>' + text + '</div></div></div>' +
  avatar('') + '</div></div>';
/** 캐릭터의 답변. speech가 없으면 서술만 있는 말풍선이고, 프로필 그림도 없습니다. */
const replyItem = (index: number, narration: string, speech = '', src = FACE) =>
  '<div data-index="' + index + '" data-key="message-r' + index + '"><div><div><p><em>' + narration + '</em></p></div>' +
  (speech ? '<div>' + avatar(src) + '<div><span>캐릭터</span><div><p>' + speech + '</p></div></div></div>' : '') +
  '</div></div>';
const PAGE =
  '<div id="list"></div>' +
  '<div data-testid="composer-input-box"><textarea name="message"></textarea></div>' +
  '<button type="button" data-testid="chat-send-button"></button>';

const add = (html: string) => document.querySelector('#list')!.insertAdjacentHTML('beforeend', html);
const textarea = () => document.querySelector('textarea') as HTMLTextAreaElement;
const type = (value: string) => {
  textarea().value = value;
};
const setGenerating = (on: boolean) => ((document.querySelector('[data-testid="chat-send-button"]') as HTMLButtonElement).disabled = on);

function setup(stored: Record<string, unknown> = {}) {
  const changed = vi.fn();
  const loaded: string[][] = [];
  const watch = new SceneWatch({
    doc: document,
    load: async (keys) => {
      loaded.push(keys);
      return Object.fromEntries(keys.filter((key) => key in stored).map((key) => [key, stored[key]]));
    },
    changed,
  });
  return { watch, changed, loaded };
}

beforeEach(() => {
  document.body.innerHTML = PAGE;
  add(userItem(10, '오늘 뭐 해?'));
  add(replyItem(11, '소파에 기대 하품을 한다.', '글쎄. 네가 정해.'));
});
afterEach(() => vi.useRealTimers());

describe('화면에서 상대 읽기', () => {
  it('스냅샷의 마지막 답변에서 프로필 그림 주소와 끝 문장을 읽어요', () => {
    loadSnapshot();
    const images = document.querySelectorAll('img');
    images[images.length - 1]!.setAttribute('src', FACE);
    const foe = readFoe(document);
    expect(foe?.portrait).toBe(FACE);
    expect(foe?.line).toBe('...야. 이게 냉장고야 쓰레기통이야?');
    // 내 말풍선의 지문은 읽지 않습니다.
    expect(foe?.line).not.toContain('판정');
  });

  it('그림의 주소가 비었으면(스냅샷 그대로) null이에요', () => {
    loadSnapshot();
    expect(readFoe(document)?.portrait).toBeNull();
  });

  it('서술만 있는 답변이면 그림은 null이고 글은 읽어요', () => {
    add(userItem(12, '문을 연다'));
    add(replyItem(13, '문 너머는 캄캄했다.'));
    // 말한 인물이 없으므로 인물 목록은 비어 있습니다.
    expect(readFoe(document)).toEqual({ portrait: null, line: '문 너머는 캄캄했다.', cast: [], generating: false });
  });

  it('인물이 여럿이면 마지막에 말한 인물의 그림이에요', () => {
    add(userItem(12, '길을 열라고 한다'));
    add(
      '<div data-index="13" data-key="message-r13"><div><div><p><em>옥상에 바람이 분다.</em></p></div>' +
      '<div>' + avatar(FACE) + '<div><span>이시아</span><div><p>순순히 얘기 좀 할까?</p></div></div></div>' +
      '<div>' + avatar(OTHER) + '<div><span>이든</span><div><p>내려와.</p></div></div></div></div></div>',
    );
    add(replyItem(14, '급수탑 위의 남자가 일어섰다.'));
    expect(readFoe(document)?.portrait).toBe(OTHER);
  });

  it('마지막이 내 메시지면(답변을 기다리는 중) 그 앞의 답변을 읽어요', () => {
    add(userItem(12, '문을 연다', 'pending-u12'));
    setGenerating(true);
    expect(readFoe(document)).toEqual({ portrait: FACE, line: '글쎄. 네가 정해.', cast: solo('글쎄. 네가 정해.'), generating: false });
  });

  it('말풍선에는 대사만 담고, 기울여 쓴 서술은 빼요(실제 제타의 턴 모양)', () => {
    add(userItem(12, '사귀는 거냐고 묻는다'));
    add(
      '<div data-index="13" data-key="message-r13"><div><div>' + avatar(FACE) + '<div><span>심다은</span><div>' +
        '<p><em>얼굴에서 손을 떼며 조용히 바라본다</em></p><p>재원아.</p>' +
        '<p><em>너무 차분해서 오히려 무서운 목소리</em></p><p>너 지금 나랑 사귀는 거야, 아닌 거야?</p>' +
        '</div></div></div></div></div>',
    );
    expect(readFoe(document)?.line).toBe('재원아. 너 지금 나랑 사귀는 거야, 아닌 거야?');
  });

  it('제타 그림 서버의 작은 그림 주소는 크게 받아요', () => {
    add(userItem(12, '문을 연다'));
    add(replyItem(13, '문이 열렸다.', '들어와.', 'https://image.zeta-ai.io/profile-image/p1/a.jpeg?w=64&q=75&f=webp'));
    expect(readFoe(document)?.portrait).toBe('https://image.zeta-ai.io/profile-image/p1/a.jpeg?w=384&q=75&f=webp');
  });

  it('http(s)와 data:image가 아닌 주소는 넘기지 않아요', () => {
    add(userItem(12, '문을 연다'));
    add(replyItem(13, '문이 열렸다.', '들어와.', 'javascript:alert(1)'));
    expect(readFoe(document)?.portrait).toBeNull();
  });

  it('캐릭터의 답변이 없으면 null이에요', () => {
    document.body.innerHTML = PAGE;
    expect(readFoe(document)).toBeNull();
    add(userItem(1, '안녕'));
    expect(readFoe(document)).toBeNull();
  });
});

describe('인물 단위로 읽기', () => {
  it('인물마다 이름, 그림, 그 인물의 대사를 말한 순서대로 읽고, 마지막에 말한 인물이 주인공이에요', () => {
    add(userItem(12, '길을 열라고 한다'));
    add(
      castItem(
        13,
        narrationBlock('옥상에 바람이 분다.'),
        speaker(FACE, '이시아', '<em>난간에 기대며</em>', '순순히 얘기 좀 할까?'),
        speaker(OTHER, '이든', '내려와.'),
      ),
    );
    expect(readFoe(document)).toEqual({
      portrait: OTHER,
      // 주인공의 말에는 그 인물의 대사만 담고, 다른 인물의 대사와 서술은 섞지 않습니다.
      line: '내려와.',
      cast: [
        { name: '이시아', portrait: FACE, line: '순순히 얘기 좀 할까?' },
        { name: '이든', portrait: OTHER, line: '내려와.' },
      ],
      generating: false,
    });
  });

  it('턴이 말풍선 여럿으로 나뉘어도 한 턴으로 읽고, 같은 인물이 다시 말하면 하나로 묶어 마지막 자리로 옮겨요', () => {
    add(userItem(12, '칼을 뽑는다'));
    add(castItem(13, speaker(FACE, '이시아', '물러서.'), speaker(OTHER, '이든', '늦었어.')));
    add(castItem(14, narrationBlock('급수탑 위의 남자가 일어섰다.'), speaker(THIRD, '로완', '둘 다 비켜.')));
    add(castItem(15, speaker(FACE, '이시아', '지금이야!')));
    const foe = readFoe(document);
    expect(foe?.cast?.map((member) => member.name)).toEqual(['이든', '로완', '이시아']);
    expect(foe?.portrait).toBe(FACE);
    // 같은 인물의 말은 이어 담고, 끝에서부터 문장 단위로 줄입니다.
    expect(foe?.line).toBe('물러서. 지금이야!');
    expect(foe?.cast?.at(-1)?.line).toBe('물러서. 지금이야!');
  });

  it('인물은 주인공과 최근의 둘까지만 넘기고, 조연의 말은 더 짧게 줄여요', () => {
    add(userItem(12, '둘러본다'));
    add(
      castItem(
        13,
        speaker('https://image.zeta-ai.io/profile/a.webp', '하나', '첫째.'),
        speaker(THIRD, '로완', '이 성벽은 내일 아침이면 무너진다. 그 전에 모두 빠져나가야 한다. 알겠나?'),
        speaker(FACE, '이시아', '알았어.'),
        speaker(OTHER, '이든', '가자.'),
      ),
    );
    const cast = readFoe(document)?.cast ?? [];
    expect(cast.map((member) => member.name)).toEqual(['로완', '이시아', '이든']);
    expect(cast[0]?.line).toBe('… 그 전에 모두 빠져나가야 한다. 알겠나?');
  });

  it('이름이 없으면 그림의 alt를 이름으로 쓰고, 그것도 없으면 이름은 null이에요', () => {
    add(userItem(12, '부른다'));
    add(
      castItem(
        13,
        '<div><button type="button"><img alt="도윤" src="' + FACE + '"></button><div><p>응.</p></div></div>',
        '<div><button type="button"><img alt="" src="' + OTHER + '"></button><div><p>왜.</p></div></div>',
      ),
    );
    expect(readFoe(document)?.cast).toEqual([
      { name: '도윤', portrait: FACE, line: '응.' },
      { name: null, portrait: OTHER, line: '왜.' },
    ]);
  });

  it('인물마다 나눌 수 없는 구조면 예전처럼 턴 전체를 읽고 인물 목록은 넘기지 않아요', () => {
    add(userItem(12, '길을 열라고 한다'));
    // 그림 둘이 한 줄에 모여 있고 대사는 그 아래 한곳에 있어, 어느 대사가 누구의 것인지 알 수 없습니다.
    add(
      '<div data-index="13" data-key="message-r13"><div><div>' + avatar(FACE) + avatar(OTHER) + '</div>' +
        '<div><p>순순히 얘기 좀 할까?</p><p>내려와.</p></div></div></div>',
    );
    const foe = readFoe(document);
    expect(foe).toEqual({ portrait: OTHER, line: '순순히 얘기 좀 할까? 내려와.', generating: false });
    expect(foe).not.toHaveProperty('cast');
  });
});

describe('장면 들고 있기', () => {
  it('설정이 없으면 처음 값으로 장면을 만들고, 이 방의 테마 키를 읽어요', async () => {
    const { watch, loaded } = setup();
    type('*넌지시 영화를 보러 가자고 한다.*');
    await watch.setRoom('room-1');
    expect(loaded).toEqual([['me-portrait', 'stage-full', 'theme:room-1', 'theme-auto:room-1']]);
    expect(watch.current()).toEqual({
      theme: 'default',
      full: 'always',
      foe: { portrait: FACE, line: '글쎄. 네가 정해.', cast: solo('글쎄. 네가 정해.') },
      me: { portrait: 'f', attempt: '*넌지시 영화를 보러 가자고 한다.*' },
    });
  });

  it('저장된 설정을 읽고, 팝업에서 바꾸면 판에 다시 보내요', async () => {
    const { watch, changed } = setup({ 'theme:room-1': 'noir', 'me-portrait': 'm', 'stage-full': 'off' });
    await watch.setRoom('room-1');
    expect(watch.current()).toMatchObject({ theme: 'noir', full: 'off', me: { portrait: 'm' } });
    watch.onStored('theme:room-1', 'east');
    expect(watch.current().theme).toBe('east');
    expect(changed).toHaveBeenCalledTimes(1);
    // 다른 방의 테마나 다른 키는 무시합니다.
    watch.onStored('theme:room-2', 'romance');
    watch.onStored('room:room-1', {});
    expect(changed).toHaveBeenCalledTimes(1);
    expect(watch.current().theme).toBe('east');
    watch.onStored('me-portrait', undefined);
    expect(watch.current().me.portrait).toBe('f');
    // 예전에 저장된 "큰 승부만"은 와이드로 읽습니다.
    watch.onStored('stage-full', 'big');
    expect(watch.current().full).toBe('always');
  });

  it('방을 옮기면 그 방의 테마를 써요', async () => {
    const { watch } = setup({ 'theme:room-1': 'noir', 'theme:room-2': 'academy' });
    await watch.setRoom('room-1');
    await watch.setRoom('room-2');
    expect(watch.current().theme).toBe('academy');
    await watch.setRoom('room-3');
    expect(watch.current().theme).toBe('default');
  });

  it('입력창에 쓰는 동안은 기다렸다가 한 번만 알리고, 손을 떼면 바로 알려요', async () => {
    vi.useFakeTimers();
    const { watch, changed } = setup();
    await watch.setRoom('room-1');
    for (const value of ['문', '문을', '문을 연다']) {
      type(value);
      watch.typed();
      // 쓰는 사이에 화면이 바뀌어도 입력창은 나중에 읽습니다.
      watch.observe();
    }
    expect(watch.current().me.attempt).toBeNull();
    await vi.advanceTimersByTimeAsync(ATTEMPT_DELAY_MS + 10);
    expect(watch.current().me.attempt).toBe('문을 연다');
    expect(changed).toHaveBeenCalledTimes(1);

    type('문을 연다 ' + VERDICT_FAIL);
    watch.typed();
    await vi.advanceTimersByTimeAsync(ATTEMPT_DELAY_MS + 10);
    // 지문을 붙여도 시도는 같으므로 다시 보내지 않습니다.
    expect(changed).toHaveBeenCalledTimes(1);

    type('창문을 연다');
    watch.typed();
    watch.flush();
    expect(watch.current().me.attempt).toBe('창문을 연다');
    expect(changed).toHaveBeenCalledTimes(2);
  });

  it('답변을 받는 동안에는 덜 나온 글을 넘기지 않고, 다 받으면 바꿔요', async () => {
    const { watch } = setup();
    await watch.setRoom('room-1');
    add(userItem(12, '문을 연다'));
    setGenerating(true);
    add(replyItem(13, '문 너머는'));
    watch.observe();
    expect(watch.current().foe).toEqual({ portrait: FACE, line: '글쎄. 네가 정해.', cast: solo('글쎄. 네가 정해.') });
    document.querySelector('[data-index="13"]')!.remove();
    add(replyItem(13, '문 너머는 캄캄했다.', '거기 누구야.', OTHER));
    setGenerating(false);
    watch.observe();
    expect(watch.current().foe).toEqual({ portrait: OTHER, line: '거기 누구야.', cast: solo('거기 누구야.', OTHER) });
  });

  it('굴림 화면이 우측이면 상대의 말과 내 시도를 넘기지 않고, 인물은 이름과 그림만 넘겨요', async () => {
    const { watch } = setup({ 'stage-full': 'off' });
    type('문을 연다');
    await watch.setRoom('room-1');
    expect(watch.current()).toEqual({
      theme: 'default',
      full: 'off',
      foe: { portrait: FACE, line: null, cast: [{ name: '캐릭터', portrait: FACE, line: null }] },
      me: { portrait: 'f', attempt: null },
    });
  });
});

describe('플롯에 맞춘 테마와 내 프로필 그림', () => {
  const PLOT = '3b0e84b9-1111-4222-8333-444455556666';
  const OTHER_PLOT = '7687b185-5705-4472-8fb8-7a177312ecb5';
  /** 제타의 캐릭터 그림 주소. 채팅에서는 w=32로 받고, 판에 넘길 때는 w=384로 키웁니다. */
  const plotFace = (id: string, n = 1) => 'https://image.zeta-ai.io/profile-image/' + id + '/face-' + n + '.webp?w=32';
  /** 대조에 쓰는 그림 주소(쿼리를 뗀 것) */
  const path = (url: string) => url.replace(/\?.*$/, '');
  const big = (url: string) => url.replace('w=32', 'w=384');
  /** 내 프로필 그림. 다른 id 아래에 있어도 플롯 id로 세지 않아야 합니다. */
  const MINE = 'https://image.zeta-ai.io/profile-image/' + OTHER_PLOT + '/me.webp?w=32';
  const myItem = (index: number, text: string, src: string) =>
    '<div data-index="' + index + '" data-key="message-u' + index + '"><div><div><span>유저</span><div><div>' + text + '</div></div></div>' +
    avatar(src) + '</div></div>';
  const flush = async () => {
    for (let i = 0; i < 10; i += 1) await Promise.resolve();
  };

  function setupAuto(stored: Record<string, unknown> = {}, answer: ThemePickReply | null = { ok: true, theme: 'east', by: 'model', plotId: PLOT }) {
    const changed = vi.fn();
    const saved: [string, unknown][] = [];
    const pickTheme = vi.fn(async () => answer);
    const watch = new SceneWatch({
      doc: document,
      load: async (keys) => Object.fromEntries(keys.filter((key) => key in stored).map((key) => [key, stored[key]])),
      save: (key, value) => saved.push([key, value]),
      pickTheme,
      changed,
    });
    return { watch, changed, saved, pickTheme };
  }

  beforeEach(() => {
    document.body.innerHTML = PAGE;
    add(myItem(10, '오늘 뭐 해?', MINE));
    add(replyItem(11, '소파에 기대 하품을 한다.', '글쎄. 네가 정해.', plotFace(PLOT, 1)));
    add(myItem(12, '문을 연다', MINE));
    add(replyItem(13, '문 너머는 캄캄했다.', '거기 누구야.', plotFace(PLOT, 2)));
  });

  it('캐릭터 그림에서 플롯 id를, 내 메시지에서 내 그림을 읽어요. 내 그림의 id는 세지 않아요', () => {
    expect(readRoomFaces(document)).toEqual({ plotId: PLOT, faces: [path(plotFace(PLOT, 2)), path(plotFace(PLOT, 1))], mine: big(MINE) });
  });

  it('캐릭터 그림에 플롯 id가 없으면 그림만 보내 묻고, 찾지 못하면 기본 테마로 둬요', async () => {
    document.body.innerHTML = PAGE;
    add(userItem(10, '오늘 뭐 해?'));
    add(replyItem(11, '소파에 기대 하품을 한다.', '글쎄. 네가 정해.'));
    expect(readRoomFaces(document)).toEqual({ plotId: null, faces: [FACE], mine: null });
    const { watch, saved, pickTheme } = setupAuto({}, { ok: false, reason: 'error' });
    await watch.setRoom('room-1');
    await flush();
    expect(pickTheme).toHaveBeenCalledWith(null, [FACE]);
    expect(saved).toEqual([]);
    expect(watch.current().theme).toBe('default');
  });

  it('캐릭터 그림이 제타의 그림 서버에 없으면 플롯을 찾을 길이 없어 묻지 않아요', async () => {
    document.body.innerHTML = PAGE;
    add(userItem(10, '오늘 뭐 해?'));
    add(replyItem(11, '소파에 기대 하품을 한다.', '글쎄. 네가 정해.', 'https://example.com/dana.webp'));
    expect(readRoomFaces(document)).toEqual({ plotId: null, faces: [], mine: null });
    const { watch, pickTheme } = setupAuto();
    await watch.setRoom('room-1');
    await flush();
    expect(pickTheme).not.toHaveBeenCalled();
    expect(watch.current().theme).toBe('default');
  });

  it('자동 테마면 그 플롯의 테마를 한 번만 묻고, 방마다 적어 두고 판에 다시 보내요', async () => {
    const { watch, changed, saved, pickTheme } = setupAuto();
    await watch.setRoom('room-1');
    // 고르는 동안은 기본 테마입니다.
    expect(watch.current().theme).toBe('default');
    await flush();
    expect(pickTheme).toHaveBeenCalledWith(PLOT, [path(plotFace(PLOT, 2)), path(plotFace(PLOT, 1))]);
    expect(watch.current().theme).toBe('east');
    expect(saved).toEqual([['theme-auto:room-1', { theme: 'east', by: 'model', plotId: PLOT, from: PLOT }]]);
    expect(changed).toHaveBeenCalledTimes(1);
    watch.observe();
    watch.observe();
    await flush();
    expect(pickTheme).toHaveBeenCalledTimes(1);
  });

  it('이 방에 적어 둔 테마가 같은 플롯의 것이면 들어오자마자 쓰고 다시 묻지 않아요', async () => {
    const { watch, pickTheme } = setupAuto({ 'theme-auto:room-1': { theme: 'noir', by: 'local', plotId: PLOT } });
    await watch.setRoom('room-1');
    await flush();
    expect(watch.current().theme).toBe('noir');
    expect(pickTheme).not.toHaveBeenCalled();
  });

  it('적어 둔 플롯과 화면의 플롯이 다르면 다시 물어요', async () => {
    const { watch, pickTheme } = setupAuto({ 'theme-auto:room-1': { theme: 'noir', by: 'local', plotId: OTHER_PLOT } });
    await watch.setRoom('room-1');
    // 묻는 동안은 적어 둔 테마를 씁니다.
    expect(watch.current().theme).toBe('noir');
    await flush();
    expect(pickTheme).toHaveBeenCalledWith(PLOT, expect.any(Array));
    expect(watch.current().theme).toBe('east');
  });

  it('직접 고른 테마면 묻지 않고, 자동으로 바꾸면 그때 물어요', async () => {
    const { watch, pickTheme } = setupAuto({ 'theme:room-1': 'romance' });
    await watch.setRoom('room-1');
    await flush();
    expect(pickTheme).not.toHaveBeenCalled();
    expect(watch.current().theme).toBe('romance');
    watch.onStored('theme:room-1', 'auto');
    await flush();
    expect(pickTheme).toHaveBeenCalledWith(PLOT, expect.any(Array));
    expect(watch.current().theme).toBe('east');
  });

  it('고르지 못하면 기본 테마로 두고, 같은 플롯을 다시 묻지 않아요', async () => {
    const { watch, saved, pickTheme } = setupAuto({}, null);
    await watch.setRoom('room-1');
    await flush();
    watch.observe();
    await flush();
    expect(pickTheme).toHaveBeenCalledTimes(1);
    expect(watch.current().theme).toBe('default');
    expect(saved).toEqual([]);
  });

  it('그림 주소에 플롯 id가 없어도 캐릭터 그림을 보내 묻고, 찾아낸 플롯과 물은 것을 함께 적어요', async () => {
    const UPLOAD = 'https://image.zeta-ai.io/profile-image-generation/47cdc800-264c-4a4c-8633-d4b0ba6a0571/face.png?w=32';
    document.body.innerHTML = PAGE;
    add(myItem(10, '문을 연다', MINE));
    add(replyItem(11, '교실 문이 열렸다.', '누구야, 당신……', UPLOAD));
    const { watch, saved, pickTheme } = setupAuto({}, { ok: true, theme: 'academy', by: 'local', plotId: PLOT });
    await watch.setRoom('room-1');
    await flush();
    expect(pickTheme).toHaveBeenCalledWith(null, [path(UPLOAD)]);
    expect(saved).toEqual([['theme-auto:room-1', { theme: 'academy', by: 'local', plotId: PLOT, from: path(UPLOAD) }]]);
    watch.observe();
    await flush();
    expect(pickTheme).toHaveBeenCalledTimes(1);
  });

  it('방 제목을 아직 몰라 못 고르면 잠시 뒤 다시 묻고, 다섯 번에서 멈춰요', async () => {
    vi.useFakeTimers();
    const { watch, pickTheme } = setupAuto({}, { ok: false, reason: 'notitle' });
    await watch.setRoom('room-1');
    await flush();
    watch.observe();
    await flush();
    expect(pickTheme).toHaveBeenCalledTimes(1);
    for (let i = 0; i < 6; i += 1) {
      vi.advanceTimersByTime(3100);
      watch.observe();
      await flush();
    }
    expect(pickTheme).toHaveBeenCalledTimes(5);
    expect(watch.current().theme).toBe('default');
  });

  it('방이 조용해 화면이 바뀌지 않아도, 방 제목을 알게 되면 다시 물어 골라요', async () => {
    vi.useFakeTimers();
    const { watch, pickTheme } = setupAuto();
    pickTheme.mockResolvedValueOnce({ ok: false, reason: 'notitle' });
    await watch.setRoom('room-1');
    await flush();
    expect(pickTheme).toHaveBeenCalledTimes(1);
    expect(watch.current().theme).toBe('default');
    vi.advanceTimersByTime(3100);
    await flush();
    expect(pickTheme).toHaveBeenCalledTimes(2);
    expect(watch.current().theme).toBe('east');
  });

  it('고르는 사이에 방을 옮기면 앞 방의 답은 버려요', async () => {
    const { watch, saved } = setupAuto({ 'theme:room-2': 'academy' });
    await watch.setRoom('room-1');
    await watch.setRoom('room-2');
    await flush();
    expect(saved).toEqual([]);
    expect(watch.current().theme).toBe('academy');
  });

  it('제타 프로필을 고르면 내 그림 주소를 넘기고, 기본 그림을 고르면 넘기지 않아요', async () => {
    const { watch } = setupAuto();
    await watch.setRoom('room-1');
    expect(watch.current().me).toMatchObject({ portrait: 'f', photo: big(MINE) });
    watch.onStored('me-portrait', 'm');
    expect(watch.current().me.portrait).toBe('m');
    expect(watch.current().me.photo).toBeUndefined();
    watch.onStored('me-portrait', 'zeta');
    expect(watch.current().me.photo).toBe(big(MINE));
  });

  it('내 메시지가 화면에서 사라져도 이 방에 있는 동안은 내 그림을 기억하고, 방을 옮기면 잊어요', async () => {
    const { watch } = setupAuto();
    await watch.setRoom('room-1');
    for (const index of [10, 12]) document.querySelector('[data-index="' + index + '"]')!.remove();
    watch.observe();
    expect(watch.current().me.photo).toBe(big(MINE));
    await watch.setRoom('room-2');
    expect(watch.current().me.photo).toBeUndefined();
  });
});
