// @vitest-environment happy-dom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { emptyEncounter, type EncounterState, type EncounterStatus, type Judgement } from '../src/core/encounter';
import { VERDICT_FAIL } from '../src/core/dice-table';
import { EncounterWatch, SETTLE_MS, judgeTurn, readTail } from '../src/frame/encounter-watch';
import { readTurnLines } from '../src/zeta/chat-read';
import type { JudgeReply } from '../src/contract/messages';
import { isUserMessage } from '../src/zeta/selectors';
import { loadSnapshot } from './dom-fixture';

const AVATAR = '<button type="button"><img width="32" height="32" alt="" src=""></button>';
/** 내 메시지. 실제 제타처럼, 꾸밈이 없는 글은 문단 없이 놓이고 지문이 든 글은 문단에 놓입니다. */
const userItem = (index: number, text: string, key = 'message-u' + index) =>
  '<div data-index="' + index + '" data-key="' + key + '"><div><div><span>유저</span><div>' +
  (text.includes('[') ? '<p>' + text + '</p>' : '<div>' + text + '</div>') +
  '</div></div>' + AVATAR + '</div></div>';
/** 캐릭터의 답변. speech가 없으면 서술만 있는 말풍선이고, 프로필 이미지도 없습니다. */
const replyItem = (index: number, key: string, narration: string, speech = '') =>
  '<div data-index="' + index + '" data-key="' + key + '"><div><div><p><em>' + narration + '</em></p></div>' +
  (speech ? '<div>' + AVATAR + '<div><span>캐릭터</span><div><p>' + speech + '</p></div></div></div>' : '') +
  '</div></div>';
const PAGE = '<div id="list"></div><button type="button" data-testid="chat-send-button"></button>';

const list = () => document.querySelector('#list') as HTMLElement;
const add = (html: string) => list().insertAdjacentHTML('beforeend', html);
const replace = (index: number, html: string) => {
  list().querySelector('[data-index="' + index + '"]')?.remove();
  add(html);
};
/** 실제 제타는 답변을 받는 동안 전송 버튼을 비활성으로 둡니다. */
const setGenerating = (on: boolean) => ((document.querySelector('[data-testid="chat-send-button"]') as HTMLButtonElement).disabled = on);
const tailKey = () => {
  const tail = readTail(document);
  return tail.kind === 'character' ? tail.turn.tailKey : '';
};

/**
 * 따지며 몰아붙이는 답변(강한 대립)과 숨 고르는 답변에 대한 판단 모델의 판단.
 * 백그라운드가 점수를 판단으로 바꿔 보내므로, 예전에 여기서 쓰던 점수가 내던 판단을 그대로 적었습니다.
 *   CLASH: closed 0.05, demand 0.95, force 0.9, account 0.8, sanction 0.2, stakes 0.7, inner 0.9, threat 0.1, danger 0.05
 *   CALM: closed 0.4, demand 0.2, force 0.1, account 0.1, sanction 0.05, stakes 0.3, inner 0.3, threat 0.05, danger 0.03
 */
const CLASH: Judgement = { kind: 'clash', level: 'strong' };
const CALM: Judgement | null = null;

function setup(options: { judged?: Judgement | null; reply?: JudgeReply; stored?: EncounterState } = {}) {
  const store = new Map<string, unknown>();
  if (options.stored) store.set('room-1', options.stored);
  let quiet = true;
  const asked: string[] = [];
  const reports: EncounterStatus[] = [];
  const changed = vi.fn();
  let reply: JudgeReply = options.reply ?? { ok: true, judged: options.judged === undefined ? CLASH : options.judged };
  const watch = new EncounterWatch({
    doc: document,
    judge: async (text) => {
      asked.push(text);
      return reply;
    },
    quiet: () => quiet,
    changed,
    load: async (roomId) => store.get(roomId),
    save: async (roomId, state) => void store.set(roomId, JSON.parse(JSON.stringify(state))),
    report: (status) => void reports.push(status),
    now: () => 5000,
  });
  return {
    watch,
    asked,
    changed,
    reports,
    saved: () => store.get('room-1') as EncounterState | undefined,
    setQuiet: (v: boolean) => (quiet = v),
    setReply: (next: JudgeReply) => (reply = next),
  };
}

/** 켜고 방에 들어갑니다. */
async function enter(watch: EncounterWatch): Promise<void> {
  watch.setEnabled(true);
  await watch.setRoom('room-1');
}

/**
 * 유저가 보낸 뒤 캐릭터의 답변을 받는 흐름을 실제 제타대로 흉내 냅니다.
 * 받는 동안에는 전송 버튼이 비활성이고, 답변의 data-key는 다 받은 뒤에도 local-reply-N으로 남습니다.
 */
async function replyArrives(watch: EncounterWatch, index: number, narration: string, speech: string): Promise<void> {
  setGenerating(true);
  add(replyItem(index, 'local-reply-' + index, narration));
  watch.observe();
  replace(index, replyItem(index, 'local-reply-' + index, narration, speech));
  setGenerating(false);
  watch.observe();
  await vi.advanceTimersByTimeAsync(SETTLE_MS + 10);
}

beforeEach(() => {
  vi.useFakeTimers();
  document.body.innerHTML = PAGE;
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
    expect(tail.turn.id).toBe('25');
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
    expect(readTail(document)).toEqual({ kind: 'user', index: 12, text: '유저\n문을 연다' });
    add(userItem(13, '문을 연다 ' + VERDICT_FAIL));
    expect(readTail(document)).toEqual({ kind: 'user', index: 13, text: '문을 연다 ' + VERDICT_FAIL });
  });

  it('문단이 없는 내 메시지를 캐릭터의 답변으로 읽지 않아요', () => {
    // 실제 제타에서 꾸밈 없는 내 메시지가 캐릭터 쪽으로 읽혀, 앞 답변과 새 답변이 한 턴으로 묶인 적이 있습니다.
    add(userItem(12, '응, 맞아.'));
    add(replyItem(13, 'message-r13', '택시 안이 조용해졌다.', '...너 진짜.'));
    const tail = readTail(document);
    expect(tail.kind === 'character' && tail.turn.id).toBe('13');
    expect(tail.kind === 'character' && tail.turn.text).toBe('택시 안이 조용해졌다.\n...너 진짜.');
  });

  it('답변의 data-key가 바뀌어도 번호와 글이 같으면 같은 답변으로 봐요', () => {
    // 실제 제타에서 방금 받은 답변은 local-reply-N이고, 새로고침하면 message-...가 됩니다.
    add(userItem(12, '문을 연다'));
    add(replyItem(13, 'local-reply-7', '문 너머는 캄캄했다.', '거기 누구야.'));
    const before = tailKey();
    replace(13, replyItem(13, 'message-MESSAGE-99', '문 너머는 캄캄했다.', '거기 누구야.'));
    expect(tailKey()).toBe(before);
    replace(13, replyItem(13, 'message-MESSAGE-99', '문 너머는 환했다.', '거기 누구야.'));
    expect(tailKey()).not.toBe(before);
  });

  it('전송 버튼이 비활성이거나 내 메시지가 아직 저장 전이면 받는 중으로 봐요', () => {
    add(userItem(12, '문을 연다', 'pending-u12'));
    add(replyItem(13, 'local-reply-7', '문 너머는'));
    const generating = () => {
      const tail = readTail(document);
      return tail.kind === 'character' && tail.turn.generating;
    };
    expect(generating()).toBe(true);
    replace(12, userItem(12, '문을 연다'));
    expect(generating()).toBe(false);
    setGenerating(true);
    expect(generating()).toBe(true);
  });

  it('인물이 여럿인 답변도 캐릭터 쪽으로 봐요', () => {
    add(userItem(12, '길을 열라고 한다'));
    add(
      '<div data-index="13" data-key="message-r13"><div><div><p><em>옥상에 바람이 분다.</em></p></div>' +
      '<div>' + AVATAR + '<div><span>이시아</span><div><p>순순히 얘기 좀 할까?</p></div></div></div>' +
      '<div><p><em>급수탑 위의 남자가 일어섰다.</em></p></div>' +
      '<div>' + AVATAR + '<div><span>이든</span><div><p>내려와.</p></div></div></div></div></div>',
    );
    const tail = readTail(document);
    expect(tail.kind === 'character' && tail.turn.text.split('\n')).toEqual(['옥상에 바람이 분다.', '순순히 얘기 좀 할까?', '급수탑 위의 남자가 일어섰다.', '내려와.']);
  });

  it('내 메시지 뒤에 이어진 답변 여러 개를 한 턴으로 묶어요', () => {
    add(userItem(12, '문을 연다'));
    add(replyItem(13, 'message-r13', '문 너머는 캄캄했다.'));
    add(replyItem(14, 'message-r14', '누군가 숨을 죽인다.', '거기 누구야.'));
    const tail = readTail(document);
    expect(tail.kind === 'character' && tail.turn).toMatchObject({ id: '13', generating: false });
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
    expect(watch.current()).toMatchObject({ kind: 'clash', level: 'strong', fx: true, tailKey: tailKey(), raisedAt: 5000 });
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

  it('받는 중에는 묻지 않고, 다 받으면 그때 한 번 물어요', async () => {
    const { watch, asked } = setup();
    await enter(watch);
    add(userItem(12, '문을 연다', 'pending-u12'));
    setGenerating(true);
    add(replyItem(13, 'local-reply-13', '문 너머는'));
    watch.observe();
    await vi.advanceTimersByTimeAsync(SETTLE_MS * 3);
    expect(asked).toEqual([]);
    // 전송 버튼은 풀렸지만 내 메시지가 아직 저장 전입니다.
    setGenerating(false);
    watch.observe();
    await vi.advanceTimersByTimeAsync(SETTLE_MS * 3);
    expect(asked).toEqual([]);
    replace(12, userItem(12, '문을 연다'));
    replace(13, replyItem(13, 'local-reply-13', '문 너머는 캄캄했다.', '거기 누구야.'));
    watch.observe();
    await vi.advanceTimersByTimeAsync(SETTLE_MS + 10);
    expect(asked).toEqual(['문 너머는 캄캄했다.' + '\n' + '거기 누구야.']);
  });

  it('다 받은 뒤에도 글이 바뀌면 멈출 때까지 기다려요', async () => {
    const { watch, asked } = setup();
    await enter(watch);
    add(userItem(12, '문을 연다'));
    setGenerating(true);
    add(replyItem(13, 'local-reply-13', '문 너머는'));
    watch.observe();
    setGenerating(false);
    watch.observe();
    await vi.advanceTimersByTimeAsync(SETTLE_MS - 100);
    replace(13, replyItem(13, 'local-reply-13', '문 너머는 캄캄했다.', '거기 누구야.'));
    await vi.advanceTimersByTimeAsync(200);
    expect(asked).toEqual([]);
    await vi.advanceTimersByTimeAsync(SETTLE_MS);
    expect(asked).toHaveLength(1);
    expect(asked[0]).toContain('거기 누구야.');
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

  it('승부처가 아니거나, 답을 얻지 못해도 기본 규칙에 걸리지 않으면 띄우지 않아요', async () => {
    const replies: JudgeReply[] = [{ ok: true, judged: CALM }, { ok: false, reason: 'error' }];
    for (const reply of replies) {
      document.body.innerHTML = PAGE;
      const { watch, asked } = setup({ reply });
      await enter(watch);
      add(userItem(12, '저녁 뭐 먹을래'));
      await replyArrives(watch, 13, '하품을 한다.', '치킨 어때.');
      expect(asked).toHaveLength(1);
      expect(watch.current()).toBeNull();
    }
  });

  it('답을 기다리는 사이에 유저가 쓰기 시작하면 띄우지 않아요', async () => {
    let release: (reply: JudgeReply) => void = () => {};
    const watch = new EncounterWatch({
      doc: document,
      judge: () => new Promise<JudgeReply>((resolve) => (release = resolve)),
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
    release({ ok: true, judged: CLASH });
    await vi.advanceTimersByTimeAsync(10);
    expect(watch.current()).toBeNull();
  });
});

describe('판단 경로: 키가 없으면 기본 규칙, 있으면 판단 모델', () => {
  const NO_KEY: JudgeReply = { ok: false, reason: 'nokey' };
  /** 시한과 양자택일로 몰아붙이는 대사 */
  const PRESSING = '너 나 가지고 노는 거야, 아니면 진짜 좋아하는 거야? 둘 중 하나만 대답해. 지금.';

  it('키가 없으면 이 기기 안의 기본 규칙으로 판단하고, 몰아붙이는 답변에 작게 알려요', async () => {
    const { watch, asked, reports } = setup({ reply: NO_KEY });
    await enter(watch);
    add(userItem(12, '말을 돌린다'));
    await replyArrives(watch, 13, '다은이 잔을 내려놓는다.', PRESSING);
    expect(asked).toHaveLength(1);
    expect(watch.current()).toMatchObject({ kind: 'chance', level: 'weak', fx: false });
    expect(reports).toEqual([{ at: 5000, by: 'local', verdict: 'chance', level: 'weak' }]);
  });

  it('키가 없어도 가벼운 물음에는 띄우지 않아요', async () => {
    const { watch, reports } = setup({ reply: NO_KEY });
    await enter(watch);
    add(userItem(12, '저녁 뭐 먹을래'));
    await replyArrives(watch, 13, '메뉴판을 집어 든다.', '광어 좋아? 우럭은?');
    expect(watch.current()).toBeNull();
    expect(reports).toEqual([{ at: 5000, by: 'local', verdict: 'none' }]);
  });

  it('기본 규칙은 서술에 든 말은 보지 않아요', async () => {
    const { watch } = setup({ reply: NO_KEY });
    await enter(watch);
    add(userItem(12, '창밖을 본다'));
    // 기울여 쓴 서술(em) 안의 말은 대사가 아닙니다.
    await replyArrives(watch, 13, '"둘 중 하나만 대답해. 지금." 그런 말이 떠올랐지만 다은은 입을 다물었다.', '...바다 보러 가자.');
    expect(watch.current()).toBeNull();
  });

  it('키가 있으면 판단 모델의 답을 따르고, 승부처가 아니라고 하면 기본 규칙으로 다시 보지 않아요', async () => {
    const { watch, reports, setReply } = setup({ judged: CLASH });
    await enter(watch);
    add(userItem(12, '말을 돌린다'));
    await replyArrives(watch, 13, '다은이 잔을 내려놓는다.', PRESSING);
    expect(watch.current()).toMatchObject({ kind: 'clash', level: 'strong', fx: true });
    expect(reports.at(-1)).toEqual({ at: 5000, by: 'model', verdict: 'clash', level: 'strong' });

    setReply({ ok: true, judged: CALM });
    add(userItem(14, '또 말을 돌린다'));
    await replyArrives(watch, 15, '다은이 잔을 내려놓는다.', PRESSING + ' 진짜로.');
    expect(watch.current()).toBeNull();
    expect(reports.at(-1)).toEqual({ at: 5000, by: 'model', verdict: 'none' });
  });

  it('판단 모델이 늦거나 실패하면 그 턴은 기본 규칙이 대신하고, 그 까닭을 적어 둬요', async () => {
    const { watch, reports } = setup({ reply: { ok: false, reason: 'timeout' } });
    await enter(watch);
    add(userItem(12, '모른 척한다'));
    await replyArrives(watch, 13, '다은이 젓가락을 탁 내려놓는다.', '...나 진짜 서운해. 너 나한테 왜 이래?');
    expect(watch.current()).toMatchObject({ kind: 'clash', level: 'weak', fx: false });
    expect(reports).toEqual([{ at: 5000, by: 'local', verdict: 'clash', level: 'weak', modelError: 'timeout' }]);
  });

  it('기본 규칙은 연달아 두 턴 알리지 않고, 굴리면 다시 알려요', async () => {
    const { watch, reports, saved } = setup({ reply: NO_KEY });
    await enter(watch);
    add(userItem(12, '말을 돌린다'));
    await replyArrives(watch, 13, '다은이 잔을 내려놓는다.', PRESSING);
    expect(watch.current()).not.toBeNull();

    add(userItem(14, '또 말을 돌린다'));
    watch.userSent('또 말을 돌린다');
    await replyArrives(watch, 15, '다은이 잔을 내려놓는다.', '빨리 말해. 기다리는 게 더 힘들어.');
    expect(watch.current()).toBeNull();
    expect(reports.at(-1)).toMatchObject({ by: 'local', verdict: 'chance', held: true });
    expect(saved()?.recentLocal).toEqual([true, false]);

    // 그다음 턴은 다시 알립니다.
    add(userItem(16, '대답하지 않는다'));
    await replyArrives(watch, 17, '다은이 잔을 내려놓는다.', PRESSING);
    expect(watch.current()).toMatchObject({ level: 'weak' });

    // 굴리면 기록을 지우므로 바로 다음 턴에도 알립니다.
    watch.rolled();
    expect(saved()?.recentLocal).toEqual([false, false, false]);
    add(userItem(18, '고백한다 ' + VERDICT_FAIL));
    await replyArrives(watch, 19, '다은이 숨을 고른다.', '그래서 할 거야, 말 거야? 지금 정해.');
    expect(watch.current()).toMatchObject({ kind: 'chance', level: 'weak' });
  });

  it('judgeTurn: 판단 모델의 답이 있으면 그것을, 없으면 기본 규칙을 써요', () => {
    const lines = [{ text: '다은이 잔을 내려놓는다.', narration: true }, { text: PRESSING, narration: false }];
    expect(judgeTurn({ ok: true, judged: CALM }, lines)).toEqual({ judged: null, by: 'model' });
    expect(judgeTurn({ ok: false, reason: 'nokey' }, lines)).toEqual({ judged: { kind: 'chance', level: 'weak' }, by: 'local' });
    expect(judgeTurn({ ok: false, reason: 'key' }, lines)).toEqual({ judged: { kind: 'chance', level: 'weak' }, by: 'local', modelError: 'key' });
  });

  it('턴의 문단마다 서술인지 함께 읽어요', () => {
    add(userItem(12, '문을 연다'));
    add(replyItem(13, 'message-r13', '문 너머는 캄캄했다.', '거기 누구야.'));
    expect(readTurnLines(document, '13')).toEqual([
      { text: '문 너머는 캄캄했다.', narration: true },
      { text: '거기 누구야.', narration: false },
    ]);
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

  it('굴린 판정을 담아 보내면 끝나고, 넘긴 횟수를 지워요', async () => {
    const { watch, saved } = await raised();
    watch.userSent('급여 명세서를 내민다 ' + VERDICT_FAIL);
    expect(watch.current()).toBeNull();
    expect(saved()).toMatchObject({ active: null, ignoredFx: 0 });
  });

  it('주사위를 굴리면 보내기 전에 바로 거두고, 연출 기록을 지워요', async () => {
    const { watch, saved, changed } = await raised();
    changed.mockClear();
    watch.rolled();
    expect(watch.current()).toBeNull();
    expect(changed).toHaveBeenCalled();
    expect(saved()).toMatchObject({ active: null, ignoredFx: 0, recentFx: [false] });
    // 굴린 판정을 담아 보내도 이미 끝났으므로 아무것도 바뀌지 않아요.
    watch.userSent('급여 명세서를 내민다 ' + VERDICT_FAIL);
    expect(saved()).toMatchObject({ active: null, ignoredFx: 0, recentFx: [false] });
  });

  it('굴렸으면 바로 다음 답변이 승부처일 때 다시 연출해요', async () => {
    const { watch } = await raised();
    watch.rolled();
    watch.userSent('급여 명세서를 내민다 ' + VERDICT_FAIL);
    add(userItem(14, '급여 명세서를 내민다 ' + VERDICT_FAIL));
    await replyArrives(watch, 15, '다은이 웃음기를 지운다.', '웃지 말고 대답해. 지금.');
    expect(watch.current()).toMatchObject({ kind: 'clash', level: 'strong', fx: true });
  });

  it('꺼져 있으면 굴려도 저장된 상태를 건드리지 않아요', async () => {
    const { watch, saved } = await raised();
    watch.setEnabled(false);
    const before = saved();
    watch.rolled();
    expect(saved()).toEqual(before);
  });

  it('굴리지 않고 그냥 보내면 닫히고, 연출한 인카운터를 넘긴 것으로 세요', async () => {
    const { watch, saved } = await raised();
    watch.userSent('그냥 웃어넘긴다');
    expect(watch.current()).toBeNull();
    expect(saved()).toMatchObject({ active: null, ignoredFx: 1 });
  });

  it('넘기기를 누르면 그냥 보낸 것과 같이 세요', async () => {
    const { watch, saved } = await raised();
    watch.dismiss();
    expect(saved()).toMatchObject({ active: null, ignoredFx: 1 });
  });

  it('보내는 순간을 놓쳐도 내 말풍선이 생기면 끝내요', async () => {
    const { watch, saved } = await raised();
    add(userItem(14, '급여 명세서를 내민다 ' + VERDICT_FAIL));
    watch.observe();
    expect(watch.current()).toBeNull();
    expect(saved()).toMatchObject({ active: null, ignoredFx: 0 });
  });

  it('다음 답변도 묻고, 연달아 승부처면 낱말은 띄우되 연출은 하지 않아요', async () => {
    const { watch, asked } = await raised();
    watch.userSent('그냥 웃어넘긴다');
    add(userItem(14, '그냥 웃어넘긴다'));
    await replyArrives(watch, 15, '다은이 웃음기를 지운다.', '웃지 말고 대답해. 지금.');
    expect(asked).toHaveLength(2);
    expect(watch.current()).toMatchObject({ kind: 'clash', level: 'strong', fx: false });
  });

  it('끄면 거두고, 넘긴 것으로 세지 않아요', async () => {
    const { watch, saved } = await raised();
    watch.setEnabled(false);
    expect(watch.current()).toBeNull();
    expect(saved()).toMatchObject({ active: null, ignoredFx: 0 });
  });
});

describe('새로고침 뒤', () => {
  /** 마지막 답변(11번)에 떠 있던 인카운터가 저장돼 있는 상태 */
  const stored = (key: string): EncounterState => ({
    ...emptyEncounter(),
    recentFx: [true],
    active: { id: 'e1', kind: 'crisis', level: 'strong', fx: true, turnId: '11', tailKey: key, raisedAt: 100 },
    lastTurn: { id: '11', tailKey: key },
  });

  it('같은 답변이 마지막에 있으면 인카운터를 되살려요', async () => {
    const { watch, asked } = setup({ stored: stored(tailKey()) });
    await enter(watch);
    expect(watch.current()).toMatchObject({ id: 'e1', kind: 'crisis' });
    expect(asked).toEqual([]);
  });

  it('마지막 답변이 달라졌으면 조용히 거둬요', async () => {
    const { watch, saved } = setup({ stored: stored('11:old') });
    await enter(watch);
    expect(watch.current()).toBeNull();
    expect(saved()).toMatchObject({ active: null, ignoredFx: 0, recentFx: [true] });
  });
});
