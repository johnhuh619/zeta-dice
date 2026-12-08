// @vitest-environment happy-dom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { REST_AFTER_IGNORE, emptyEncounter, type EncounterState, type JudgeScores } from '../src/core/encounter';
import { VERDICT_FAIL } from '../src/core/dice-table';
import { EncounterWatch, SETTLE_MS, readTail } from '../src/frame/encounter-watch';
import { isUserMessage } from '../src/zeta/selectors';
import { loadSnapshot } from './dom-fixture';

const AVATAR = '<button type="button"><img width="32" height="32" alt="" src=""></button>';
const userItem = (index: number, text: string) =>
  '<div data-index="' + index + '" data-key="message-u' + index + '"><div><div><span>유저</span><div><p>' + text + '</p></div></div>' + AVATAR + '</div></div>';
/** 캐릭터의 답변. speech가 없으면 서술만 있는 말풍선이고, 프로필 이미지도 없습니다. */
const replyItem = (index: number, key: string, narration: string, speech = '') =>
  '<div data-index="' + index + '" data-key="' + key + '"><div><div><p><em>' + narration + '</em></p></div>' +
  (speech ? '<div>' + AVATAR + '<div><span>캐릭터</span><div><p>' + speech + '</p></div></div></div>' : '') +
  '</div></div>';

const list = () => document.querySelector('#list') as HTMLElement;
const add = (html: string) => list().insertAdjacentHTML('beforeend', html);
const replace = (index: number, html: string) => {
  list().querySelector('[data-index="' + index + '"]')?.remove();
  add(html);
};

const CLASH: JudgeScores = { q1: 0.92, q2: 0.1, q3: 0.8, q4: 0.2 };
const CALM: JudgeScores = { q1: 0.2, q2: 0.05, q3: 0.1, q4: 0.1 };

function setup(options: { scores?: JudgeScores | null; stored?: EncounterState } = {}) {
  const store = new Map<string, unknown>();
  if (options.stored) store.set('room-1', options.stored);
  let quiet = true;
  const asked: string[] = [];
  const changed = vi.fn();
  const watch = new EncounterWatch({
    doc: document,
    judge: async (text) => {
      asked.push(text);
      return options.scores === undefined ? CLASH : options.scores;
    },
    quiet: () => quiet,
    changed,
    load: async (roomId) => store.get(roomId),
    save: async (roomId, state) => void store.set(roomId, JSON.parse(JSON.stringify(state))),
    now: () => 5000,
  });
  return { watch, asked, changed, saved: () => store.get('room-1') as EncounterState | undefined, setQuiet: (v: boolean) => (quiet = v) };
}

/** 켜고 방에 들어갑니다. */
async function enter(watch: EncounterWatch): Promise<void> {
  watch.setEnabled(true);
  await watch.setRoom('room-1');
}

/** 유저가 보낸 뒤 캐릭터의 답변이 생성되다가 저장되는 흐름을 흉내 냅니다. */
async function replyArrives(watch: EncounterWatch, index: number, narration: string, speech: string): Promise<void> {
  add(replyItem(index, 'local-reply-' + index, narration));
  watch.observe();
  replace(index, replyItem(index, 'message-r' + index, narration, speech));
  watch.observe();
  await vi.advanceTimersByTimeAsync(SETTLE_MS + 10);
}

beforeEach(() => {
  vi.useFakeTimers();
  document.body.innerHTML = '<div id="list"></div>';
  add(userItem(10, '오늘 뭐 해?'));
  add(replyItem(11, 'message-r11', '소파에 기대 하품을 한다.', '글쎄. 네가 정해.'));
});
afterEach(() => vi.useRealTimers());

describe('마지막 말풍선 읽기', () => {
  it('스냅샷에서 내 메시지와 캐릭터의 답변을 가려요', () => {
    loadSnapshot();
    const [user, reply] = [...document.querySelectorAll('[data-index]')];
    expect(isUserMessage(user!)).toBe(true);
    expect(isUserMessage(reply!)).toBe(false);
    const tail = readTail(document);
    expect(tail.kind).toBe('character');
    if (tail.kind !== 'character') return;
    expect(tail.turn).toMatchObject({ id: '25', tailKey: 'local-reply-4', live: true });
    expect(tail.turn.text).toContain('냉장고 안은 처참했다');
    expect(tail.turn.text).toContain('이게 냉장고야 쓰레기통이야?');
    expect(tail.turn.text).not.toContain('판정');
  });

  it('서술만 있는 답변도 캐릭터 쪽으로 봐요', () => {
    add(userItem(12, '문을 연다'));
    add(replyItem(13, 'message-r13', '문 너머는 캄캄했다.'));
    const tail = readTail(document);
    expect(tail.kind === 'character' && tail.turn.text).toBe('문 너머는 캄캄했다.');
  });

  it('마지막이 내 메시지면 그 글을 돌려줘요', () => {
    add(userItem(12, '문을 연다'));
    expect(readTail(document)).toEqual({ kind: 'user', index: 12, text: '문을 연다' });
  });

  it('내 메시지 뒤에 이어진 답변 여러 개를 한 턴으로 묶어요', () => {
    add(userItem(12, '문을 연다'));
    add(replyItem(13, 'message-r13', '문 너머는 캄캄했다.'));
    add(replyItem(14, 'message-r14', '누군가 숨을 죽인다.', '거기 누구야.'));
    const tail = readTail(document);
    expect(tail.kind === 'character' && tail.turn).toMatchObject({ id: '13', tailKey: 'message-r14', live: false });
    expect(tail.kind === 'character' && tail.turn.text.split('\n')).toHaveLength(3);
  });
});

describe('답변이 도착했을 때', () => {
  it('생성이 끝나고 잠시 그대로면 그 답변 하나만 보내 묻고, 승부처면 띄워요', async () => {
    const { watch, asked, saved } = setup();
    await enter(watch);
    add(userItem(12, '택시에서 내리자고 한다'));
    await replyArrives(watch, 13, '다은이 눈을 가늘게 뜬다.', '사기꾼 패턴 아니야? 택시 세워달라고 할까?');
    expect(asked).toEqual(['다은이 눈을 가늘게 뜬다.\n사기꾼 패턴 아니야? 택시 세워달라고 할까?']);
    expect(watch.current()).toMatchObject({ kind: 'clash', tailKey: 'message-r13', raisedAt: 5000 });
    expect(saved()?.active?.kind).toBe('clash');
  });

  it('방에 들어왔을 때 이미 있던 답변은 묻지 않아요', async () => {
    const { watch, asked } = setup();
    await enter(watch);
    watch.observe();
    await vi.advanceTimersByTimeAsync(SETTLE_MS * 3);
    expect(asked).toEqual([]);
    expect(watch.current()).toBeNull();
  });

  it('생성 중에는 묻지 않아요', async () => {
    const { watch, asked } = setup();
    await enter(watch);
    add(userItem(12, '문을 연다'));
    add(replyItem(13, 'local-reply-13', '문 너머는'));
    watch.observe();
    await vi.advanceTimersByTimeAsync(SETTLE_MS * 3);
    expect(asked).toEqual([]);
  });

  it('꺼져 있으면 아무것도 보내지 않아요', async () => {
    const { watch, asked } = setup();
    await watch.setRoom('room-1');
    add(userItem(12, '문을 연다'));
    await replyArrives(watch, 13, '문 너머는 캄캄했다.', '거기 누구야.');
    expect(asked).toEqual([]);
    expect(watch.current()).toBeNull();
  });

  it('유저가 이미 쓰기 시작했으면 묻지 않아요', async () => {
    const { watch, asked, setQuiet } = setup();
    await enter(watch);
    setQuiet(false);
    add(userItem(12, '문을 연다'));
    await replyArrives(watch, 13, '문 너머는 캄캄했다.', '거기 누구야.');
    expect(asked).toEqual([]);
  });

  it('승부처가 아니거나 답을 얻지 못하면 띄우지 않아요', async () => {
    for (const scores of [CALM, null]) {
      document.body.innerHTML = '<div id="list"></div>';
      const { watch, asked } = setup({ scores });
      await enter(watch);
      add(userItem(12, '저녁 뭐 먹을래'));
      await replyArrives(watch, 13, '하품을 한다.', '치킨 어때.');
      expect(asked).toHaveLength(1);
      expect(watch.current()).toBeNull();
    }
  });

  it('답을 기다리는 사이에 유저가 쓰기 시작하면 띄우지 않아요', async () => {
    let release: (scores: JudgeScores) => void = () => {};
    const watch = new EncounterWatch({
      doc: document,
      judge: () => new Promise<JudgeScores>((resolve) => (release = resolve)),
      quiet: () => quiet,
      changed: () => {},
      load: async () => undefined,
      save: async () => {},
    });
    let quiet = true;
    await enter(watch);
    add(userItem(12, '문을 연다'));
    await replyArrives(watch, 13, '문 너머는 캄캄했다.', '거기 누구야.');
    quiet = false;
    release(CLASH);
    await vi.advanceTimersByTimeAsync(10);
    expect(watch.current()).toBeNull();
  });
});

describe('인카운터가 떠 있을 때', () => {
  async function raised() {
    const ctx = setup();
    await enter(ctx.watch);
    add(userItem(12, '택시에서 내리자고 한다'));
    await replyArrives(ctx.watch, 13, '다은이 눈을 가늘게 뜬다.', '택시 세워달라고 할까?');
    expect(ctx.watch.current()).not.toBeNull();
    return ctx;
  }

  it('굴린 판정을 담아 보내면 끝나고, 쉬는 턴은 하나뿐이에요', async () => {
    const { watch, saved } = await raised();
    watch.userSent('급여 명세서를 내민다 ' + VERDICT_FAIL);
    expect(watch.current()).toBeNull();
    expect(saved()).toMatchObject({ active: null, ignored: 0, rest: 1 });
  });

  it('굴리지 않고 그냥 보내면 세 턴을 쉬어요', async () => {
    const { watch, saved } = await raised();
    watch.userSent('그냥 웃어넘긴다');
    expect(watch.current()).toBeNull();
    expect(saved()).toMatchObject({ active: null, ignored: 1, rest: REST_AFTER_IGNORE });
  });

  it('넘기기를 누르면 그냥 보낸 것과 같이 세요', async () => {
    const { watch, saved } = await raised();
    watch.dismiss();
    expect(saved()).toMatchObject({ active: null, ignored: 1, rest: REST_AFTER_IGNORE });
  });

  it('보내는 순간을 놓쳐도 내 말풍선이 생기면 끝내요', async () => {
    const { watch, saved } = await raised();
    add(userItem(14, '급여 명세서를 내민다 ' + VERDICT_FAIL));
    watch.observe();
    expect(watch.current()).toBeNull();
    expect(saved()).toMatchObject({ active: null, ignored: 0 });
  });

  it('바로 다음 답변은 묻지 않아요', async () => {
    const { watch, asked } = await raised();
    watch.userSent('급여 명세서를 내민다 ' + VERDICT_FAIL);
    add(userItem(14, '급여 명세서를 내민다'));
    await replyArrives(watch, 15, '다은이 명세서를 훑어본다.', '이게 뭔데.');
    expect(asked).toHaveLength(1);
    add(userItem(16, '설명한다'));
    await replyArrives(watch, 17, '다은이 한숨을 쉰다.', '알았어.');
    expect(asked).toHaveLength(2);
  });

  it('끄면 거두고, 쉬는 턴은 늘리지 않아요', async () => {
    const { watch, saved } = await raised();
    watch.setEnabled(false);
    expect(watch.current()).toBeNull();
    expect(saved()).toMatchObject({ active: null, ignored: 0, rest: 1 });
  });
});

describe('새로고침 뒤', () => {
  const stored = (tailKey: string): EncounterState => ({
    ...emptyEncounter(),
    recent: [true],
    rest: 1,
    active: { id: 'e1', kind: 'crisis', turnId: '11', tailKey, raisedAt: 100 },
    lastTurn: { id: '11', tailKey, rested: false },
  });

  it('같은 답변이 마지막에 있으면 인카운터를 되살려요', async () => {
    const { watch, asked } = setup({ stored: stored('message-r11') });
    await enter(watch);
    expect(watch.current()).toMatchObject({ id: 'e1', kind: 'crisis' });
    expect(asked).toEqual([]);
  });

  it('마지막 답변이 달라졌으면 조용히 거둬요', async () => {
    const { watch, saved } = setup({ stored: stored('message-old') });
    await enter(watch);
    expect(watch.current()).toBeNull();
    expect(saved()).toMatchObject({ active: null, ignored: 0, rest: 1 });
  });
});
