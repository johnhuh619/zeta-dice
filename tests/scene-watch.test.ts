// @vitest-environment happy-dom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { VERDICT_FAIL } from '../src/core/dice-table';
import { ATTEMPT_DELAY_MS, SceneWatch, readFoe } from '../src/frame/scene-watch';
import { loadSnapshot } from './dom-fixture';

const FACE = 'https://image.zeta-ai.io/profile/dana.webp';
const OTHER = 'https://image.zeta-ai.io/profile/eden.webp';
const avatar = (src: string) => '<button type="button"><img width="32" height="32" alt="" src="' + src + '"></button>';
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
    expect(readFoe(document)).toEqual({ portrait: null, line: '문 너머는 캄캄했다.', generating: false });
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
    expect(readFoe(document)).toEqual({ portrait: FACE, line: '글쎄. 네가 정해.', generating: false });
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

describe('장면 들고 있기', () => {
  it('설정이 없으면 처음 값으로 장면을 만들고, 이 방의 테마 키를 읽어요', async () => {
    const { watch, loaded } = setup();
    type('*넌지시 영화를 보러 가자고 한다.*');
    await watch.setRoom('room-1');
    expect(loaded).toEqual([['me-portrait', 'stage-full', 'theme:room-1']]);
    expect(watch.current()).toEqual({
      theme: 'default',
      full: 'always',
      foe: { portrait: FACE, line: '글쎄. 네가 정해.' },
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
    expect(watch.current().foe).toEqual({ portrait: FACE, line: '글쎄. 네가 정해.' });
    document.querySelector('[data-index="13"]')!.remove();
    add(replyItem(13, '문 너머는 캄캄했다.', '거기 누구야.', OTHER));
    setGenerating(false);
    watch.observe();
    expect(watch.current().foe).toEqual({ portrait: OTHER, line: '거기 누구야.' });
  });

  it('굴림 화면이 우측이면 상대의 말과 내 시도를 넘기지 않아요', async () => {
    const { watch } = setup({ 'stage-full': 'off' });
    type('문을 연다');
    await watch.setRoom('room-1');
    expect(watch.current()).toEqual({
      theme: 'default',
      full: 'off',
      foe: { portrait: FACE, line: null },
      me: { portrait: 'f', attempt: null },
    });
  });
});
