// @vitest-environment happy-dom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { VERDICT_CLEAN } from '../src/core/dice-table';
import type { RoomState } from '../src/core/room-state';
import { DiceApp } from '../src/frame/dice-app';
import { ENCOUNTER_ENABLED_KEY, encounterEnabled } from '../src/frame/encounter-watch';
import { encounterKey, readTail } from '../src/frame/encounter-watch';
import { trackComposition } from '../src/frame/insert-verdict';
import { watchRoomId } from '../src/frame/room-link';
import type { StageRequests } from '../src/frame/stage-link';
import { ENABLED_KEY, loadEnabled, loadValue, watchStorage } from '../src/frame/storage';
import { fakeChrome, fakeStage, type FakeChrome, type FakeStage } from './dice-app-fakes';
import { loadSnapshot } from './dom-fixture';

/**
 * DiceApp의 지금 동작을 고정하는 특성 테스트입니다. 3단계에서 DiceApp을 여러 부품으로 나눌 때 이 테스트가 안전망입니다.
 * 단언은 바깥에서 보이는 것에만 겁니다. 입력창의 글, 그림자 DOM 안의 패널과 띠, 가짜 저장소의 room:방id, 가짜 판 통로가 받은 호출입니다.
 * DiceApp을 만들고 잇는 일은 startApp 한 곳에 모았습니다. 구조가 바뀌면 이 함수와 import만 고칩니다.
 */

const ROOM_A = 'room-a';
const ROOM_B = 'room-b';
const ATTEMPT = '문을 연다';

/** 눈을 정해 둡니다. 굴릴 때마다 앞에서부터 하나씩 꺼내 씁니다(check-harness.mjs와 같은 방법). */
let forcedFaces: number[] = [];

/** 지난 테스트의 앱을 끕니다. 같은 문서에 리스너가 남으므로, 끄지 않으면 다음 테스트의 화면을 건드릴 수 있습니다. */
let stopLast: (() => Promise<void>) | null = null;

interface AppEnv {
  chrome: FakeChrome;
  stage: FakeStage;
  /** 판이 프레임에 부탁하는 일. 실제로는 connectStage가 판의 메시지를 받아 이것을 부릅니다. */
  requests: StageRequests;
  /** 화면이 바뀐 뒤의 한 프레임. main.ts는 DOM이 바뀌면 requestAnimationFrame마다 이것을 부릅니다. */
  sync(): void;
}

/**
 * src/frame/main.ts의 boot()와 같은 순서로 앱을 만들고 잇습니다.
 * 저장소와 방 id는 가짜 chrome으로, 판 통로는 가짜 판으로 바꿨습니다. 인카운터는 기본으로 꺼 둡니다(판단 모델을 부르지 않게).
 */
async function startApp(options: { roomId?: string | null; stored?: Record<string, unknown>; stageReady?: boolean } = {}): Promise<AppEnv> {
  const roomId = options.roomId === undefined ? ROOM_A : options.roomId;
  const chrome = fakeChrome({ [ENCOUNTER_ENABLED_KEY]: false, ...options.stored }, roomId);
  vi.stubGlobal('chrome', chrome.api);
  const stage = fakeStage();

  trackComposition(document);
  const app = new DiceApp(document);
  const requests: StageRequests = {
    roll: () => app.rollFromStage(),
    toggleBet: () => app.toggleBet(),
    poke: () => app.pokeFromStage(),
    dismissEncounter: () => app.dismissEncounter(),
  };
  // connectStage(requests, republish, readyChanged)에서 readyChanged 자리입니다.
  stage.onReadyChanged(() => app.syncStrip());
  app.useStage(stage);
  watchStorage((key, value) => {
    if (key === ENABLED_KEY) app.setEnabled(value !== false);
    else if (key === ENCOUNTER_ENABLED_KEY) app.setEncounterEnabled(encounterEnabled(value));
    else app.onStoredRoom(key, value);
  });
  watchRoomId((id) => void app.setRoom(id));
  void loadEnabled().then((on) => app.setEnabled(on));
  void loadValue(ENCOUNTER_ENABLED_KEY).then((on) => app.setEncounterEnabled(encounterEnabled(on)));
  if (options.stageReady) {
    // 판이 stage-hello로 떴다고 알린 것과 같습니다. 통로는 준비를 바꾸고 지금 상태를 다시 보내 달라고 합니다.
    stage.setReady(true);
    app.publish();
  }
  await settle();
  stopLast = () => chrome.write(ENABLED_KEY, false).then(() => settle());
  return { chrome, stage, requests, sync: () => app.sync() };
}

/** 약속에 걸린 뒷일을 모두 돌립니다. */
async function flush(): Promise<void> {
  for (let i = 0; i < 20; i++) await Promise.resolve();
}

/** 시계를 흘려보내는 한 걸음(ms) */
const STEP_MS = 10;

/**
 * 미뤄 둔 일(약속과 타이머)을 ms만큼 흘려보냅니다.
 * 패널의 숫자 연출처럼 약속이 풀린 뒤에 다음 타이머를 거는 일이 있어, 시계를 조금씩 움직이며 걸음마다 약속을 돌립니다.
 */
async function settle(ms = 0): Promise<void> {
  await flush();
  for (let left = ms; left > 0; left -= STEP_MS) {
    await vi.advanceTimersByTimeAsync(Math.min(STEP_MS, left));
    await flush();
  }
  await vi.advanceTimersByTimeAsync(0);
  await flush();
}

const textarea = () => document.querySelector('textarea') as HTMLTextAreaElement;
/** 유저가 입력창에 쓴 것처럼 값을 바꾸고 input 이벤트를 보냅니다. */
function type(text: string): void {
  textarea().value = text;
  textarea().dispatchEvent(new Event('input', { bubbles: true }));
}
const shadowOf = (tag: string) => document.querySelector(tag)?.shadowRoot ?? null;
const panel = () => shadowOf('zeta-dice-panel');
const strip = () => shadowOf('zeta-dice-strip');
const diceButton = () => shadowOf('zeta-dice-button')?.querySelector('button') ?? null;
const panelText = () => panel()?.textContent ?? '';
const stripText = () => strip()?.querySelector('.strip')?.textContent ?? '';
function clickIn(root: ShadowRoot | null, selector: string): void {
  const target = root?.querySelector<HTMLElement>(selector);
  if (!target) throw new Error(selector + '를 찾지 못했어요');
  target.click();
}
const roomOf = (env: AppEnv, roomId = ROOM_A) => env.chrome.read('room:' + roomId) as RoomState | undefined;

/** 내 말풍선 하나를 목록 끝(data-index 25 뒤)에 더합니다. 모양은 encounter-watch.test.ts의 내 메시지와 같습니다. */
function addUserMessage(index: number, key: string, text: string): HTMLElement {
  const html =
    '<div data-index="' + index + '" data-key="' + key + '"><div><div><span>유저</span><div><p>' + text + '</p></div></div>' +
    '<button type="button"><img width="32" height="32" alt="" src=""></button></div></div>';
  document.querySelector('[data-index="25"]')?.insertAdjacentHTML('afterend', html);
  return document.querySelector('[data-index="' + index + '"]') as HTMLElement;
}

/** 판에서 상대 3 대 나 10(성공)을 굴리고 연출을 끝까지 보냅니다. */
async function rollOnStage(env: AppEnv): Promise<string> {
  type(ATTEMPT);
  forcedFaces = [3, 10];
  const reply = await env.requests.roll();
  if (!reply.ok) throw new Error('굴리지 못했어요: ' + reply.reason);
  await settle();
  env.stage.finish(reply.roll.id);
  await settle(500);
  return reply.roll.id;
}

beforeEach(() => {
  // 패널의 숫자 연출은 performance.now로 걸음을 맞추므로 그것도 가짜 시계에 묶습니다.
  vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout', 'setInterval', 'clearInterval', 'Date', 'performance'] });
  vi.setSystemTime(new Date(2026, 11, 9, 12, 0, 0));
  loadSnapshot();
  forcedFaces = [];
  const original = crypto.getRandomValues.bind(crypto) as (array: ArrayBufferView) => ArrayBufferView;
  vi.spyOn(crypto, 'getRandomValues').mockImplementation(((array: ArrayBufferView) => {
    if (array instanceof Uint32Array && array.length === 1 && forcedFaces.length > 0) {
      array[0] = (forcedFaces.shift() as number) - 1;
      return array;
    }
    return original(array);
  }) as typeof crypto.getRandomValues);
});

afterEach(async () => {
  await stopLast?.();
  stopLast = null;
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
  vi.useRealTimers();
});

describe('DiceApp 특성: 판이 없을 때 패널로 굴림', () => {
  it('버튼으로 패널을 열고 굴리면, 결과를 패널에 보이고 지문을 입력창 끝에 붙여요', async () => {
    const env = await startApp();
    type(ATTEMPT);
    diceButton()?.click();
    await settle();
    expect(diceButton()?.getAttribute('aria-expanded')).toBe('true');
    expect(panel()?.querySelector('[data-action="roll"]')?.textContent).toBe('굴리기');

    forcedFaces = [3, 10];
    clickIn(panel(), '[data-action="roll"]');
    await settle(2000);

    // 상대의 눈부터 뽑고 내 눈을 뽑습니다. 정해 둔 눈을 모두 썼습니다.
    expect(forcedFaces).toEqual([]);
    expect(textarea().value).toBe(ATTEMPT + ' ' + VERDICT_CLEAN);
    expect(panelText()).toContain('성공');
    expect(panelText()).toContain('3 대 10 · 차이 +7');
    expect(panelText()).toContain('입력창 끝에 지문을 붙였어요.');
    expect(panel()?.querySelector('[role="status"]')?.textContent).toMatch(/^주사위 결과 상대 3 대 나 10, 차이 \+7, 성공\./);
    // 판이 없으면 띠는 두지 않고 판에 굴림을 넘기지도 않습니다.
    expect(strip()).toBeNull();
    expect(env.stage.plays).toEqual([]);

    const room = roomOf(env);
    expect(room?.luck).toBe(1); // 하루의 첫 굴림 전에 운 하나를 채웁니다.
    expect(room?.pending).toMatchObject({ foe: [3], face: 10, final: 10, foeFinal: 3, answerId: 'yes', luckUsed: false, afterIndex: 25 });
    expect(room?.history).toEqual([]);
    expect(env.stage.last()).toMatchObject({ can: 'pending', pending: { faces: [3, 10], answerId: 'yes' } });
  });

  it('시도가 비어 있으면 안내를 띄우고 잠시 뒤 닫아요', async () => {
    const env = await startApp();
    diceButton()?.click();
    await settle();
    expect(panelText()).toContain('시도를 먼저 써 주세요.');
    await settle(2400);
    expect(panel()).toBeNull();
    // 버튼을 누르는 순간 하루의 운을 채워 저장합니다. 굴리지는 않았으므로 판정은 없습니다.
    expect(roomOf(env)).toMatchObject({ luck: 1, pending: null, history: [] });
  });

  it('패널의 숫자 연출 중에 방이 바뀌면 지문을 붙이지 않아요', async () => {
    const env = await startApp();
    type(ATTEMPT);
    diceButton()?.click();
    await settle();
    forcedFaces = [3, 10];
    clickIn(panel(), '[data-action="roll"]');
    await settle(100);
    expect(panelText()).toContain('굴리는 중이에요');

    env.chrome.pushRoom(ROOM_B);
    await settle(2000);
    expect(textarea().value).toBe(ATTEMPT);
    expect(panel()).toBeNull();
    expect(roomOf(env)?.pending).toMatchObject({ answerId: 'yes' });
    expect(roomOf(env, ROOM_B)).toBeUndefined();
  });

  it('Escape를 누르면 패널을 닫고 초점을 입력창으로 돌려요', async () => {
    await startApp();
    type(ATTEMPT);
    diceButton()?.click();
    await settle();
    expect(panel()).not.toBeNull();
    textarea().blur();
    document.body.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    await settle();
    expect(panel()).toBeNull();
    expect(diceButton()?.getAttribute('aria-expanded')).toBe('false');
    expect(document.activeElement).toBe(textarea());
  });

  it('패널 바깥을 누르면 닫고, 패널 안을 누르면 그대로 둬요', async () => {
    await startApp();
    type(ATTEMPT);
    diceButton()?.click();
    await settle();
    document.querySelector('zeta-dice-panel')?.dispatchEvent(new Event('pointerdown', { bubbles: true, composed: true }));
    await settle();
    expect(panel()).not.toBeNull();
    document.body.dispatchEvent(new Event('pointerdown', { bubbles: true }));
    await settle();
    expect(panel()).toBeNull();
  });

  it('결과가 남아 있을 때 버튼을 누르면 결과 패널을 열고, 한 번 더 누르면 닫아요', async () => {
    await startApp();
    type(ATTEMPT);
    diceButton()?.click();
    await settle();
    forcedFaces = [3, 10];
    clickIn(panel(), '[data-action="roll"]');
    await settle(2000);
    diceButton()?.click();
    await settle();
    expect(panel()).toBeNull();
    diceButton()?.click();
    await settle();
    expect(panelText()).toContain('3 대 10 · 차이 +7');
    // 다시 열 때는 입력창을 보고 지문 상태를 정합니다.
    expect(panelText()).toContain('지문이 입력창에 있어요.');
  });
});

describe('DiceApp 특성: 판에서 굴림', () => {
  it('판에 눈을 돌려주고, 판의 연출이 끝난 뒤에야 지문을 붙이고 띠로 알려요', async () => {
    const env = await startApp({ stageReady: true });
    type(ATTEMPT);
    forcedFaces = [3, 10];
    const reply = await env.requests.roll();
    expect(reply).toEqual({
      ok: true,
      roll: {
        id: expect.any(String),
        faces: [3, 10],
        sides: ['foe', 'me'],
        chosen: 1,
        foeChosen: 0,
        final: 10,
        foeFinal: 3,
        answerId: 'yes',
        mark: 'none',
        big: false,
        encounter: null,
      },
    });
    if (!reply.ok) return;
    const id = reply.roll.id;
    // 결과는 연출 전에 먼저 저장합니다.
    expect(roomOf(env)?.pending?.id).toBe(id);
    expect(env.stage.waits).toEqual([id]);

    // 연출이 끝나기 전에는 지문도 띠도 없습니다.
    await settle(1000);
    expect(textarea().value).toBe(ATTEMPT);
    expect(strip()).toBeNull();
    expect(panel()).toBeNull();

    env.stage.finish(id);
    await settle(500);
    expect(textarea().value).toBe(ATTEMPT + ' ' + VERDICT_CLEAN);
    expect(panel()).toBeNull();
    expect(stripText()).toContain('성공');
    expect(stripText()).toContain('지문을 붙였어요');
    expect(strip()?.querySelector('[data-action="ask-drop"]')?.textContent).toBe('내려놓기');
    expect(strip()?.querySelector('[role="status"]')?.textContent).toMatch(/^주사위 결과 상대 3 대 나 10, 차이 \+7, 성공\./);
  });

  it('시도가 비었거나 보내지 않은 판정이 있으면 굴리지 않고 까닭을 돌려줘요', async () => {
    const env = await startApp({ stageReady: true });
    await expect(env.requests.roll()).resolves.toEqual({ ok: false, reason: 'blank' });
    expect(roomOf(env)).toBeUndefined();
    expect(panel()).toBeNull();

    await rollOnStage(env);
    forcedFaces = [5, 5];
    await expect(env.requests.roll()).resolves.toEqual({ ok: false, reason: 'pending' });
    expect(forcedFaces).toEqual([5, 5]);
  });

  it('패널에서 굴려도 판이 떠 있으면 판에 넘기고 패널은 닫아요', async () => {
    const env = await startApp({ stageReady: true });
    type(ATTEMPT);
    diceButton()?.click();
    await settle();
    forcedFaces = [3, 10];
    clickIn(panel(), '[data-action="roll"]');
    await settle();

    expect(env.stage.plays).toHaveLength(1);
    expect(env.stage.plays[0]).toMatchObject({ faces: [3, 10], answerId: 'yes' });
    expect(panel()).toBeNull();
    expect(textarea().value).toBe(ATTEMPT);

    env.stage.finish(env.stage.plays[0]?.id ?? '');
    await settle(500);
    expect(textarea().value).toBe(ATTEMPT + ' ' + VERDICT_CLEAN);
    expect(panel()).toBeNull();
    expect(stripText()).toContain('지문을 붙였어요');
  });

  it('판이 떠 있어도 연출을 맡지 못하면 패널을 다시 열어 숫자를 굴리고 결과를 보여 줘요', async () => {
    const env = await startApp({ stageReady: true });
    // 판이 play를 받았지만 그사이에 사라져 연출을 맡지 못한 경우입니다.
    env.stage.play = async () => false;
    type(ATTEMPT);
    diceButton()?.click();
    await settle();
    forcedFaces = [3, 10];
    clickIn(panel(), '[data-action="roll"]');
    await settle(100);
    expect(panelText()).toContain('굴리는 중이에요');
    expect(textarea().value).toBe(ATTEMPT);

    await settle(2000);
    expect(textarea().value).toBe(ATTEMPT + ' ' + VERDICT_CLEAN);
    expect(panelText()).toContain('3 대 10 · 차이 +7');
    expect(panel()?.querySelector('[role="status"]')?.textContent).toMatch(/^주사위 결과 상대 3 대 나 10, 차이 \+7, 성공\./);
    expect(strip()).toBeNull();
  });

  it('판의 연출을 기다리는 사이에 방이 바뀌면 지문을 붙이지 않아요', async () => {
    const env = await startApp({ stageReady: true });
    type(ATTEMPT);
    forcedFaces = [3, 10];
    const reply = await env.requests.roll();
    if (!reply.ok) throw new Error('굴리지 못했어요');

    env.chrome.pushRoom(ROOM_B);
    await settle();
    env.stage.finish(reply.roll.id);
    await settle(500);

    expect(textarea().value).toBe(ATTEMPT);
    expect(strip()).toBeNull();
    expect(panel()).toBeNull();
    // 굴린 방에는 판정이 그대로 남고, 새 방에는 아무것도 쓰지 않습니다.
    expect(roomOf(env)?.pending?.id).toBe(reply.roll.id);
    expect(roomOf(env, ROOM_B)).toBeUndefined();
    expect(env.stage.last()).toMatchObject({ pending: null, can: 'ok' });
  });

  it('판 굴림 뒤 지문을 붙이지 못하면 결과 패널을 열어 붙일 문장을 보여 줘요', async () => {
    const env = await startApp({ stageReady: true });
    type(ATTEMPT);
    // 제타가 값을 받아들이지 않는 입력창입니다. 무엇을 넣어도 시도 글로 되돌립니다.
    textarea().addEventListener('input', () => {
      if (textarea().value !== ATTEMPT) textarea().value = ATTEMPT;
    });
    forcedFaces = [3, 10];
    const reply = await env.requests.roll();
    if (!reply.ok) throw new Error('굴리지 못했어요');
    env.stage.finish(reply.roll.id);
    await settle(1000);

    expect(textarea().value).toBe(ATTEMPT);
    expect(panel()?.querySelector('.verdict-copy')?.textContent).toBe(VERDICT_CLEAN);
    // happy-dom은 클립보드를 쓸 수 있어 복사해 둔 상태가 됩니다.
    expect(panel()?.querySelector('.status')?.textContent).toBe('지문을 붙이지 못해 복사해 뒀어요. 입력창 끝에 붙여넣어 주세요.');
    await expect(navigator.clipboard.readText()).resolves.toBe(VERDICT_CLEAN);
    expect(strip()).toBeNull();
  });
});

describe('DiceApp 특성: 전송 확인', () => {
  it('전송 버튼을 누른 뒤 입력창이 비면 보낸 것으로 기록하고, 저장된 말풍선이 나타나면 그 키를 이어요', async () => {
    const env = await startApp({ stageReady: true });
    const id = await rollOnStage(env);

    document.querySelector('[data-testid="chat-send-button"]')?.dispatchEvent(new MouseEvent('click', { bubbles: true }));
    textarea().value = '';
    await settle(200);

    const sent = roomOf(env);
    expect(sent?.pending).toBeNull();
    expect(sent?.luck).toBe(1); // 성공은 운을 주지 않습니다.
    expect(sent?.history).toHaveLength(1);
    expect(sent?.history[0]).toMatchObject({ id, outcome: 'sent', answerId: 'yes', foe: [3], final: 10 });
    expect(sent?.history[0]?.messageKey).toBeUndefined();
    expect(strip()).toBeNull();
    expect(env.stage.last()).toMatchObject({ pending: null, journey: [{ final: 10, foeFinal: 3, answerId: 'yes' }] });

    // 답변을 받는 동안의 내 말풍선(pending-...)에는 잇지 않습니다.
    const item = addUserMessage(26, 'pending-1', ATTEMPT + ' ' + VERDICT_CLEAN);
    env.sync();
    await settle();
    expect(roomOf(env)?.history[0]?.messageKey).toBeUndefined();

    item.setAttribute('data-key', 'message-NEW-1');
    env.sync();
    await settle();
    expect(roomOf(env)?.history[0]?.messageKey).toBe('message-NEW-1');
    const badge = item.querySelector('zeta-dice-badge')?.shadowRoot?.textContent ?? '';
    expect(badge).toContain('성공');
    expect(badge).toContain('3 대 10');
  });

  it('전송 신호가 없어도 굴린 뒤의 새 말풍선에 같은 지문이 저장된 키로 나타나면 보낸 것으로 봐요', async () => {
    const env = await startApp({ stageReady: true });
    const id = await rollOnStage(env);

    addUserMessage(26, 'message-NEW-2', ATTEMPT + ' ' + VERDICT_CLEAN);
    env.sync();
    await settle();

    const room = roomOf(env);
    expect(room?.pending).toBeNull();
    expect(room?.history[0]).toMatchObject({ id, outcome: 'sent', messageKey: 'message-NEW-2' });
    expect(strip()).toBeNull();
  });

  it('전송 버튼을 눌러도 입력창이 비지 않으면 보낸 것으로 보지 않아요', async () => {
    const env = await startApp({ stageReady: true });
    await rollOnStage(env);
    document.querySelector('[data-testid="chat-send-button"]')?.dispatchEvent(new MouseEvent('click', { bubbles: true }));
    await settle(5000);
    expect(roomOf(env)?.pending).not.toBeNull();
    expect(roomOf(env)?.history).toEqual([]);
  });
});

describe('DiceApp 특성: 그 밖의 동작', () => {
  it('판에서 운을 걸면 판에 알리고, 굴리면 내 주사위가 하나 더 올라와 운 하나를 써요', async () => {
    const env = await startApp({ stageReady: true, stored: { ['room:' + ROOM_A]: { luck: 2, pending: null, history: [] } } });
    env.requests.toggleBet();
    expect(env.stage.last()).toMatchObject({ luck: 2, bet: true, lineup: ['foe', 'me', 'me'] });

    type(ATTEMPT);
    forcedFaces = [3, 4, 10];
    const reply = await env.requests.roll();
    expect(forcedFaces).toEqual([]);
    expect(reply).toMatchObject({ ok: true, roll: { faces: [3, 4, 10], sides: ['foe', 'me', 'me'], chosen: 2, final: 10, mark: 'bet', big: true } });
    expect(roomOf(env)).toMatchObject({ luck: 1, pending: { luckUsed: true, face: 4, second: 10, final: 10 } });
    // 굴리면 건 운은 풀립니다.
    expect(env.stage.last()).toMatchObject({ bet: false });
  });

  it('운이 없으면 판에서 운 걸기를 눌러도 걸리지 않아요', async () => {
    const env = await startApp({ stageReady: true });
    env.requests.toggleBet();
    expect(env.stage.last()).toMatchObject({ luck: 0, bet: false, lineup: ['foe', 'me'] });
  });

  it('띠에서 판정을 내려놓으면 패널에서 한 번 더 묻고, 기록에 남긴 뒤 입력창의 지문을 걷어요', async () => {
    const env = await startApp({ stageReady: true });
    const id = await rollOnStage(env);

    clickIn(strip(), '[data-action="ask-drop"]');
    await settle();
    expect(panelText()).toContain('판정을 내려놓으면');
    expect(strip()).toBeNull();

    clickIn(panel(), '[data-action="drop"]');
    await settle(500);
    expect(roomOf(env)?.pending).toBeNull();
    expect(roomOf(env)?.history[0]).toMatchObject({ id, outcome: 'dropped' });
    expect(textarea().value.trim()).toBe(ATTEMPT);
    expect(panel()?.querySelector('[data-action="roll"]')).not.toBeNull();
  });

  it('보내지 않은 판정이 있는데 판을 누르면 띠가 한 번 밝아져요', async () => {
    const env = await startApp({ stageReady: true });
    await rollOnStage(env);
    expect(strip()?.querySelector<HTMLElement>('.strip')?.dataset.flash).toBeUndefined();
    env.requests.poke();
    expect(strip()?.querySelector<HTMLElement>('.strip')?.dataset.flash).toBe('true');
  });

  it('지문을 지우면 띠가 알려 주고, 띠의 다시 붙이기로 지문을 되돌려요', async () => {
    const env = await startApp({ stageReady: true });
    await rollOnStage(env);
    type(ATTEMPT);
    await settle();
    expect(stripText()).not.toContain('지문을 붙였어요');
    clickIn(strip(), '[data-action="reinsert"]');
    await settle(500);
    expect(textarea().value).toBe(ATTEMPT + ' ' + VERDICT_CLEAN);
    expect(stripText()).toContain('지문을 붙였어요');
    expect(panel()).toBeNull();
  });

  it('판이 사라지면 띠를 걷고, 다시 뜨면 띠를 돌려놓아요', async () => {
    const env = await startApp({ stageReady: true });
    await rollOnStage(env);
    env.stage.setReady(false);
    expect(strip()).toBeNull();
    env.stage.setReady(true);
    expect(stripText()).toContain('지문을 붙였어요');
  });

  it('꺼 두면 버튼을 두지 않고 판에 빈 상태를 알리며 굴리지 않아요. 켜면 돌아와요', async () => {
    const env = await startApp({ stageReady: true, stored: { [ENABLED_KEY]: false } });
    expect(diceButton()).toBeNull();
    expect(env.stage.last()).toBeNull();
    type(ATTEMPT);
    await expect(env.requests.roll()).resolves.toEqual({ ok: false, reason: 'off' });

    await env.chrome.write(ENABLED_KEY, true);
    await settle();
    expect(diceButton()).not.toBeNull();
    expect(env.stage.last()).toMatchObject({ can: 'ok', pending: null });
  });
});

/**
 * 인카운터의 등장 연출이 지나가는 동안 채팅 칸을 누르거나 키를 누르면, 프레임이 판(바깥 페이지)에 연출을 끝내 달라고 알립니다.
 * 판단 모델을 부르지 않으려고, 화면의 마지막 캐릭터 턴을 가리키는 인카운터를 저장소의 enc:방id에 직접 넣어 둡니다.
 * lastTurn도 같은 턴으로 두어 그 턴을 다시 판단하지 않게 합니다.
 */
describe('DiceApp 특성: 인카운터 등장 연출 건너뛰기', () => {
  async function startWithEncounter(fx: boolean): Promise<AppEnv> {
    const tail = readTail(document);
    if (tail.kind !== 'character') throw new Error('화면의 마지막 말풍선이 캐릭터의 것이어야 해요');
    const stored = {
      recentFx: [],
      recentLocal: [],
      ignoredFx: 0,
      active: { id: 'enc-1', kind: 'crisis', level: 'strong', fx, turnId: tail.turn.id, tailKey: tail.turn.tailKey, raisedAt: Date.now() },
      lastTurn: { id: tail.turn.id, tailKey: tail.turn.tailKey },
    };
    const env = await startApp({ stageReady: true, stored: { [ENCOUNTER_ENABLED_KEY]: true, [encounterKey(ROOM_A)]: stored } });
    expect(env.stage.last()).toMatchObject({ encounter: { id: 'enc-1', fx } });
    return env;
  }
  const press = () => textarea().dispatchEvent(new Event('pointerdown', { bubbles: true }));
  const key = () => textarea().dispatchEvent(new KeyboardEvent('keydown', { key: 'a', bubbles: true }));

  it('연출이 있는 인카운터가 막 떴을 때 채팅 칸을 누르면 판에 건너뛰기를 한 번 알려요', async () => {
    const env = await startWithEncounter(true);
    expect(env.stage.skips).toBe(0);
    press();
    expect(env.stage.skips).toBe(1);
    // 한 번 알리면 창을 닫습니다. 다시 눌러도 또 알리지 않아요.
    press();
    key();
    expect(env.stage.skips).toBe(1);
  });

  it('창(1.4초)의 끝 무렵에 키를 눌러도 알려요', async () => {
    const env = await startWithEncounter(true);
    await settle(1390);
    key();
    expect(env.stage.skips).toBe(1);
  });

  it('창(1.4초)이 지나면 누르거나 키를 눌러도 알리지 않아요', async () => {
    const env = await startWithEncounter(true);
    await settle(1400);
    press();
    key();
    expect(env.stage.skips).toBe(0);
  });

  it('연출이 없는 인카운터면 눌러도 알리지 않아요', async () => {
    const env = await startWithEncounter(false);
    press();
    key();
    expect(env.stage.skips).toBe(0);
  });
});

