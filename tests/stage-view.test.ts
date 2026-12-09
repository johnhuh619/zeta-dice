// @vitest-environment happy-dom
import { describe, expect, it, vi } from 'vitest';
import { DEFAULT_SCENE, type DieSide, type StageRoll, type StageState } from '../src/contract/stage-dto';
import type { TableRoll, TableStage } from '../src/stage3d/main';
import { layoutFor } from '../src/page/stage-layout';
import type { StageLib } from '../src/page/stage-loader';
import { WIPE_BANDS, WIPE_IN_MS, WIPE_OUT_MS } from '../src/page/stage-timing';
import {
  ENC_ME_TYPE_MAX_MS,
  ENC_SAY_OPEN_MS,
  ENC_TYPE_MAX_MS,
  ME_ALONE_MS,
  ME_FLASH_MS,
  ME_TYPE_MAX_MS,
  ME_TYPE_START_MS,
  SAY_OPEN_MS,
  THROW_REST_MS,
  TYPE_BEAT_MS,
  TYPE_MAX_MS,
  TYPE_START_MS,
} from '../src/page/stage-timing';
import { meTypeMs, typeMs } from '../src/page/intro-plan';
import { MarginStageView } from '../src/page/stage-view';
import { castOf, fillSay, safePortrait } from '../src/page/say-layer';
import { resultText } from '../src/page/result-view';
import { ENC_STAMP_AT_MS, ENC_STAMP_MS } from '../src/page/stage-timing';

const DUEL: StageRoll = {
  id: 'r1',
  faces: [5, 9],
  sides: ['foe', 'me'],
  chosen: 1,
  foeChosen: 0,
  final: 9,
  foeFinal: 5,
  answerId: 'yes',
  mark: 'none',
  big: false,
};
const STATE: StageState = {
  luck: 1,
  bet: false,
  cursed: false,
  lineup: ['foe', 'me'],
  can: 'ok',
  pending: null,
  journey: [],
  encounter: null,
  scene: DEFAULT_SCENE,
};

/** 부른 것을 적어 두는 가짜 3D 판 */
function fakeLib() {
  const calls: string[] = [];
  const rolls: TableRoll[] = [];
  const table: TableStage = {
    setLineup: (sides: DieSide[]) => void calls.push('lineup:' + sides.join(',')),
    setTheme: (theme, assetUrl) => void calls.push('theme:' + theme + ':' + assetUrl('tx-oak.webp')),
    setView: (view) => void calls.push('view:' + view),
    setMark: () => {},
    kick: () => {},
    beckon: () => {},
    settle: async (roll) => void rolls.push(roll),
    skip: () => false,
    show: (roll) => void rolls.push(roll),
    clear: () => {},
    putDown: () => {},
    resize: () => void calls.push('resize'),
    dispose: () => {},
  };
  const lib: StageLib = {
    createTableStage: () => table,
    createDiceSound: () => ({ unlock() {}, setEnabled() {}, chatter() {}, hit() {}, settle() {}, accent() {} }) as never,
  };
  return { lib, calls, rolls };
}

function makeView() {
  const fake = fakeLib();
  const dismissed: string[] = [];
  const layout = layoutFor({ width: 1440, height: 900 }, 960)!;
  const view = new MarginStageView(
    document,
    fake.lib,
    layout,
    { press() {}, toggleBet() {}, toggleSound() {}, rolled() {}, dismissEncounter() {}, dismiss: () => void dismissed.push('key') },
    (file) => 'chrome-extension://test/themes/' + file,
  );
  const shadow = view.host.shadowRoot as ShadowRoot;
  const $ = (selector: string) => shadow.querySelector(selector) as HTMLElement;
  return { ...fake, view, $, dismissed };
}

describe('결과 글', () => {
  it('맞굴림이면 두 눈과 등급을, 예전 기록이면 내 눈과 등급을 적어요', () => {
    expect(resultText(DUEL)).toBe('상대 5, 나 9, 성공');
    expect(resultText({ ...DUEL, faces: [5, 3, 9], sides: ['foe', 'me', 'me'], chosen: 2 })).toBe(
      '상대 5, 나 9, 성공 (내 주사위 3, 9 가운데 9)',
    );
    expect(resultText({ ...DUEL, faces: [9], sides: ['me'], chosen: 0, foeChosen: null, foeFinal: null })).toBe('주사위 9, 성공');
  });

  it('판 아래에 내 눈을 크게, 그 옆에 상대의 눈과 등급을 적고, 판에는 주인과 등급을 넘겨요', () => {
    const { view, $, rolls } = makeView();
    view.render({ ...STATE, can: 'pending', pending: DUEL });
    view.show(DUEL);
    expect($('.caption b').textContent).toBe('9');
    expect($('.caption .word').textContent).toBe('상대 5 · 성공');
    expect($('.foe-num.m').textContent).toBe('5');
    expect(rolls.at(-1)).toMatchObject({ sides: ['foe', 'me'], foeChosen: 0, grade: 'yes' });
  });
});

describe('말풍선', () => {
  it('별표로 감싼 행동은 별표를 떼고 기울이고, 글은 HTML로 넣지 않아요', () => {
    const p = document.createElement('p');
    expect(fillSay(p, '*문을 연다* "<b>안녕</b>"')).toBe(true);
    expect(p.querySelector('em')?.textContent).toBe('문을 연다');
    expect(p.querySelector('b')).toBeNull();
    expect(p.textContent).toBe('문을 연다 "<b>안녕</b>"');
    expect(fillSay(p, '  ')).toBe(false);
    expect(fillSay(p, '*')).toBe(false);
  });

  it('전체 화면을 띄우는 순간의 상대 말과 내 시도로 채우고, 시도가 없으면 내 말풍선을 두지 않아요', () => {
    const { view, $ } = makeView();
    view.render({ ...STATE, scene: { ...DEFAULT_SCENE, foe: { portrait: null, line: '… 세 번은 안 묻는다.' }, me: { portrait: 'm', attempt: '*잡아뗀다* [판정: 이 시도는 성공한다.]' } } });
    view.setFull(true);
    expect($('.foe-say').hidden).toBe(false);
    expect($('.foe-say p').textContent).toBe('… 세 번은 안 묻는다.');
    expect($('.me-say p').textContent).toContain('잡아뗀다');
    expect($('.me-say p').textContent).not.toContain('*');
    view.setFull(false);
    view.render({ ...STATE, scene: { ...DEFAULT_SCENE, me: { portrait: 'f', attempt: null } } });
    view.setFull(true);
    expect($('.me-say').hidden).toBe(true);
    expect($('.foe-say').hidden).toBe(true);
  });
});

describe('장면', () => {
  it('테마를 판에 넘기고 배경 그림을 깔아요. 기본 테마는 그림이 없어요', () => {
    const { view, $, calls } = makeView();
    view.render({ ...STATE, scene: { ...DEFAULT_SCENE, theme: 'academy' } });
    expect(calls).toContain('theme:academy:chrome-extension://test/themes/tx-oak.webp');
    expect($('.backdrop.tall').style.backgroundImage).toContain('themes/bg-academy.webp');
    expect($('.backdrop.wide').style.backgroundImage).toContain('themes/bgw-academy.webp');
    expect($('.root').dataset.bright).toBe('true');
    view.render(STATE);
    expect($('.backdrop.tall').style.backgroundImage).toBe('');
    expect($('.root').dataset.theme).toBe('default');
  });

  it('상대 그림이 없거나 읽지 못하면 사람 윤곽으로 둬요', () => {
    const { view, $ } = makeView();
    view.render(STATE);
    expect($('.foe-m').dataset.empty).toBe('true');
    view.render({ ...STATE, scene: { ...DEFAULT_SCENE, foe: { portrait: 'https://example.test/a.png', line: null } } });
    const img = $('.foe-m img') as HTMLImageElement;
    expect(img.getAttribute('src')).toBe('https://example.test/a.png');
    img.dispatchEvent(new Event('error'));
    expect($('.foe-m').dataset.empty).toBe('true');
    expect(safePortrait('javascript:alert(1)')).toBeNull();
    expect(safePortrait('data:image/png;base64,AAAA')).toBe('data:image/png;base64,AAAA');
  });

  it('내 자리에는 고른 기본 인물 그림을 넣어요', () => {
    const { view, $ } = makeView();
    view.render({ ...STATE, scene: { ...DEFAULT_SCENE, me: { portrait: 'm', attempt: null } } });
    expect(($('.me-f img') as HTMLImageElement).getAttribute('src')).toBe('chrome-extension://test/themes/pt-default-m.webp');
  });

  it('전체 화면에서는 판의 시점을 바꿔 다시 그리고, 바깥에서 누른 키는 닫기로 넘겨요', () => {
    const { view, $, calls, dismissed } = makeView();
    view.render(STATE);
    view.setFull(true);
    expect(view.host.dataset.full).toBe('true');
    expect(calls.slice(-2)).toEqual(['view:full', 'resize']);
    window.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }));
    window.dispatchEvent(new KeyboardEvent('keydown', { key: 'Shift' }));
    expect(dismissed).toEqual(['key']);
    view.setFull(false);
    expect(calls.slice(-2)).toEqual(['view:margin', 'resize']);
    window.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }));
    expect(dismissed).toEqual(['key']);
    expect($('.root').dataset.full).toBe('false');
  });
});

describe('전체 화면의 도입', () => {
  const LINE = '*잔을 내려놓는다* 세 번은 안 묻는다.';
  const scene = (line: string | null, attempt: string | null) => ({
    ...STATE,
    scene: { ...DEFAULT_SCENE, foe: { portrait: null, line }, me: { portrait: 'f' as const, attempt } },
  });

  it('상대의 말은 다 쓴 글로 자리를 잡고 숨겨 두었다가 한 글자씩 드러내고, 그다음 내 시도가 써진 뒤 한 번 빛나요', () => {
    vi.useFakeTimers();
    try {
      const { view, $ } = makeView();
      view.render(scene(LINE, '문을 연다'));
      view.setFull(true);
      const say = $('.foe-say');
      const mine = $('.me-say');
      // 다 쓴 글이 처음부터 들어 있어 말풍선의 크기와 줄바꿈이 바뀌지 않습니다. 글자만 감춰 둡니다.
      expect(say.textContent).toBe('잔을 내려놓는다 세 번은 안 묻는다.');
      expect(say.dataset.stage).toBe('wait');
      expect(mine.textContent).toBe('문을 연다');
      expect(mine.dataset.stage).toBe('wait');
      const chars = Array.from(say.querySelectorAll<HTMLElement>('.ch')).filter((ch) => ch.textContent?.trim());
      const myChars = Array.from(mine.querySelectorAll<HTMLElement>('.ch')).filter((ch) => ch.textContent?.trim());
      expect(chars.length).toBe(15);
      expect(myChars.length).toBe(4);
      expect(chars.some((ch) => ch.dataset.on)).toBe(false);
      expect(say.querySelector('em .ch')).not.toBeNull();

      const total = view.intro();
      const typing = typeMs(chars.length);
      const meOpenAt = SAY_OPEN_MS + TYPE_START_MS + typing + TYPE_BEAT_MS;
      const meTyping = meTypeMs(myChars.length);
      const flashAt = meOpenAt + ME_TYPE_START_MS + meTyping;
      expect(total).toBe(flashAt + ME_FLASH_MS + THROW_REST_MS);
      // 15자는 한 글자 간격으로 셈하면 0.63초라 가장 긴 시간(0.58초)에 걸립니다.
      expect(typing).toBe(TYPE_MAX_MS);

      vi.advanceTimersByTime(SAY_OPEN_MS);
      expect(say.dataset.stage).toBe('open');
      // 화면 낭독기에는 다 쓴 말을 한 번에 줍니다.
      expect($('.sr').textContent).toBe('상대의 말: 잔을 내려놓는다 세 번은 안 묻는다.');
      expect(chars.filter((ch) => ch.dataset.on)).toHaveLength(0);
      vi.advanceTimersByTime(TYPE_START_MS + typing / 2);
      const half = chars.filter((ch) => ch.dataset.on).length;
      expect(half).toBeGreaterThan(5);
      expect(half).toBeLessThan(chars.length);
      // 앞 글자부터 차례로 드러납니다.
      expect(chars.slice(0, half).every((ch) => ch.dataset.on)).toBe(true);
      vi.advanceTimersByTime(typing / 2);
      expect(chars.every((ch) => ch.dataset.on)).toBe(true);
      // 상대의 말을 다 쓰기 전에는 내 말풍선이 열리지 않습니다.
      expect(mine.dataset.stage).toBe('wait');
      vi.advanceTimersByTime(TYPE_BEAT_MS);
      expect(mine.dataset.stage).toBe('open');
      expect(myChars.some((ch) => ch.dataset.on)).toBe(false);
      vi.advanceTimersByTime(ME_TYPE_START_MS + meTyping / 2);
      const myHalf = myChars.filter((ch) => ch.dataset.on).length;
      expect(myHalf).toBeGreaterThan(0);
      expect(myHalf).toBeLessThan(myChars.length);
      expect(mine.dataset.flash).toBeUndefined();
      vi.advanceTimersByTime(meTyping / 2);
      expect(myChars.every((ch) => ch.dataset.on)).toBe(true);
      expect(mine.dataset.flash).toBe('true');
      // 화면 낭독기에는 상대의 말만 읽어 줍니다. 내 시도는 내가 방금 쓴 글입니다.
      expect($('.sr').textContent).toBe('상대의 말: 잔을 내려놓는다 세 번은 안 묻는다.');
    } finally {
      vi.useRealTimers();
    }
  });

  it('짧은 말도 너무 빨리 끝나지 않고, 말이 없으면 그 단계를 건너뛰고, 둘 다 길어도 2.2초 안에 던져요', () => {
    expect(typeMs(3)).toBe(300);
    expect(typeMs(12)).toBe(504);
    expect(typeMs(64)).toBe(TYPE_MAX_MS);
    expect(meTypeMs(3)).toBe(240);
    expect(meTypeMs(120)).toBe(ME_TYPE_MAX_MS);
    const alone = makeView();
    alone.view.render(scene(null, '문을 연다'));
    alone.view.setFull(true);
    expect(alone.view.intro()).toBe(ME_ALONE_MS + ME_TYPE_START_MS + meTypeMs(4) + ME_FLASH_MS + THROW_REST_MS);
    const quiet = makeView();
    quiet.view.render(scene('그래.', null));
    quiet.view.setFull(true);
    expect(quiet.view.intro()).toBe(SAY_OPEN_MS + TYPE_START_MS + typeMs(3) + TYPE_BEAT_MS + THROW_REST_MS);
    const long = makeView();
    long.view.render(scene('가'.repeat(64), '나'.repeat(120)));
    long.view.setFull(true);
    expect(long.view.intro()).toBeLessThanOrEqual(2200);
    const none = makeView();
    none.view.render(scene(null, null));
    none.view.setFull(true);
    expect(none.view.intro()).toBe(0);
    none.view.setFull(false);
    expect(none.view.intro()).toBe(0);
  });

  it('인카운터에서 시작한 굴림은 띠를 그 종류의 색으로 칠하고 명판을 찍은 뒤 말풍선을 열어요. 그래도 2.2초 안에 던져요', () => {
    vi.useFakeTimers();
    try {
      const { view, $ } = makeView();
      view.render(scene(LINE, '문을 연다'));
      view.encounterRoll('crisis');
      view.setFull(true);
      expect($('.root').dataset.rollEnc).toBe('crisis');
      expect($('.enc-stamp').textContent).toBe('위기');
      view.intro();
      vi.advanceTimersByTime(ENC_SAY_OPEN_MS - 1);
      // 명판이 비켜나기 전에는 상대의 말풍선을 열지 않습니다.
      expect($('.foe-say').dataset.stage).toBe('wait');
      vi.advanceTimersByTime(1);
      expect($('.foe-say').dataset.stage).toBe('open');
      // 닫히는 띠는 테마의 색입니다.
      view.setFull(false);
      expect($('.root').dataset.rollEnc).toBeUndefined();
    } finally {
      vi.useRealTimers();
    }
    expect(typeMs(64, ENC_TYPE_MAX_MS)).toBe(ENC_TYPE_MAX_MS);
    expect(meTypeMs(120, ENC_ME_TYPE_MAX_MS)).toBe(ENC_ME_TYPE_MAX_MS);
    const long = makeView();
    long.view.render(scene('가'.repeat(64), '나'.repeat(120)));
    long.view.encounterRoll('clash');
    long.view.setFull(true);
    expect(long.view.intro()).toBeLessThanOrEqual(2200);
    // 말이 없어도 명판이 다 비켜난 뒤에 던집니다.
    const none = makeView();
    none.view.render(scene(null, null));
    none.view.encounterRoll('chance');
    none.view.setFull(true);
    expect(none.view.intro()).toBe(ENC_STAMP_AT_MS + ENC_STAMP_MS);
    // 인카운터 없이 다시 굴리면 평소의 도입입니다.
    none.view.setFull(false);
    none.view.encounterRoll(null);
    none.view.setFull(true);
    expect(none.view.intro()).toBe(0);
  });

  it('도입을 끊으면 남은 글자를 한 번에 보여 주고, 닫으면 남은 타이머가 돌지 않아요', () => {
    vi.useFakeTimers();
    try {
      const { view, $ } = makeView();
      view.render(scene(LINE, '문을 연다'));
      view.setFull(true);
      view.intro();
      view.endIntro();
      expect($('.foe-say').dataset.stage).toBe('open');
      expect($('.me-say').dataset.stage).toBe('open');
      expect(Array.from($('.foe-say').querySelectorAll<HTMLElement>('.ch')).filter((ch) => ch.textContent?.trim()).every((ch) => ch.dataset.on)).toBe(true);
      expect(Array.from($('.me-say').querySelectorAll<HTMLElement>('.ch')).filter((ch) => ch.textContent?.trim()).every((ch) => ch.dataset.on)).toBe(true);
      vi.advanceTimersByTime(3000);
      expect($('.me-say').dataset.flash).toBeUndefined();
    } finally {
      vi.useRealTimers();
    }
  });

  it('전체 화면이 열릴 때는 사선 띠가 덮었다 걷히고, 닫힐 때는 덮인 채로 시작해 더 빨리 걷혀요', () => {
    vi.useFakeTimers();
    try {
      const { view, $ } = makeView();
      view.render(STATE);
      view.setFull(true);
      expect($('.root').dataset.wipe).toBe('in');
      expect($('.wipe').querySelectorAll('i')).toHaveLength(WIPE_BANDS);
      vi.advanceTimersByTime(WIPE_IN_MS + 60);
      expect($('.root').dataset.wipe).toBeUndefined();
      view.setFull(false);
      // 장면은 바로 여백으로 돌아가고, 띠만 남아 걷힙니다.
      expect($('.root').dataset.full).toBe('false');
      expect($('.root').dataset.wipe).toBe('out');
      expect(WIPE_OUT_MS).toBeLessThan(WIPE_IN_MS);
      vi.advanceTimersByTime(WIPE_OUT_MS + 60);
      expect($('.root').dataset.wipe).toBeUndefined();
    } finally {
      vi.useRealTimers();
    }
  });

  it('전체 화면에서 결과가 나오면 성패에 맞춰 화면이 반응하고, 다음 굴림 전에 걷어요', async () => {
    const { view, $ } = makeView();
    view.render(STATE);
    view.setFull(true);
    await view.settle(DUEL);
    expect($('.root').dataset.vfx).toBe('good');
    expect($('.foe-num.f').dataset.fresh).toBe('true');
    view.clearResult();
    expect($('.root').dataset.vfx).toBeUndefined();
    await view.settle({ ...DUEL, id: 'r2', answerId: 'no-and' });
    expect($('.root').dataset.vfx).toBe('fumble');
    view.setFull(false);
    expect($('.root').dataset.vfx).toBeUndefined();
  });
});


describe('여러 인물', () => {
  const A = 'https://example.test/sia.png';
  const B = 'https://example.test/eden.png';
  const C = 'https://example.test/rowan.png';
  const CAST = [
    { name: '이시아', portrait: A, line: '순순히 얘기 좀 할까?' },
    { name: '로완', portrait: C, line: '둘 다 비켜.' },
    { name: '이든', portrait: B, line: '내려와.' },
  ];
  const withCast = (cast: unknown, line: string | null = '내려와.', portrait: string | null = B) => ({
    ...STATE,
    scene: { ...DEFAULT_SCENE, foe: { portrait, line, cast } as never, me: { portrait: 'f' as const, attempt: '문을 연다' } },
  });

  it('주인공의 말풍선 앞에 이름표를 붙이고, 조연의 말은 위 필름 띠에 말한 순서대로 한 줄씩 놓아요', () => {
    const { view, $ } = makeView();
    view.render(withCast(CAST));
    view.setFull(true);
    const rows = Array.from($('.cues').querySelectorAll('.cue'));
    expect(rows.map((row) => row.querySelector('.who')?.textContent)).toEqual(['이시아', '로완']);
    expect(rows.map((row) => row.querySelector('.said')?.textContent)).toEqual(['순순히 얘기 좀 할까?', '둘 다 비켜.']);
    expect(rows[0]!.querySelector('img')?.getAttribute('src')).toBe(A);
    expect($('.foe-say .who').textContent).toBe('이든');
    // 이름표는 써지지 않습니다. 한 글자씩 써지는 것은 주인공의 말뿐입니다.
    const letters = Array.from($('.foe-say').querySelectorAll('.ch')).map((ch) => ch.textContent).join('');
    expect(letters).toBe('내려와.');
    expect($('.foe-say .who .ch')).toBeNull();
    vi.useFakeTimers();
    try {
      view.intro();
      vi.advanceTimersByTime(SAY_OPEN_MS);
      expect($('.sr').textContent).toBe('상대의 말. 이시아: 순순히 얘기 좀 할까? 로완: 둘 다 비켜. 이든: 내려와.');
    } finally {
      vi.useRealTimers();
    }
  });

  it('인물이 하나면 예전과 같아요(이름표와 띠의 줄이 없음)', () => {
    const { view, $ } = makeView();
    view.render(withCast([CAST[2]]));
    view.setFull(true);
    expect($('.cues').childElementCount).toBe(0);
    expect($('.foe-say .who')).toBeNull();
    expect($('.foe-say p').textContent).toBe('내려와.');
  });

  it('서술만 있는 턴이면 말풍선의 글을 서술로 보이고, 인물 목록이 없으면(예전 프레임) 예전처럼 그려요', () => {
    const { view, $ } = makeView();
    view.render(withCast([], '문 너머는 캄캄했다.', null));
    view.setFull(true);
    expect($('.foe-say').dataset.kind).toBe('narration');
    expect($('.foe-say p').textContent).toBe('문 너머는 캄캄했다.');
    view.setFull(false);
    view.render(withCast(undefined));
    view.setFull(true);
    expect($('.foe-say').dataset.kind).toBeUndefined();
    expect($('.cues').childElementCount).toBe(0);
    expect($('.foe-say p').textContent).toBe('내려와.');
  });

  it('창이 낮아 필름 띠가 얇으면 조연의 줄은 가장 최근의 하나만 놓아요', () => {
    const fake = fakeLib();
    const layout = layoutFor({ width: 1100, height: 500 }, 700)!;
    const view = new MarginStageView(document, fake.lib, layout, { press() {}, toggleBet() {}, toggleSound() {}, rolled() {}, dismissEncounter() {}, dismiss() {} }, (file) => file);
    const shadow = view.host.shadowRoot as ShadowRoot;
    view.render(withCast(CAST));
    view.setFull(true);
    expect(Array.from(shadow.querySelectorAll('.cue .who')).map((who) => who.textContent)).toEqual(['로완']);
    view.remove();
  });

  it('우측에서는 조연의 얼굴을 상대 그림 곁에 작게 겹쳐 둬요', () => {
    const { view, $ } = makeView();
    view.render(withCast(CAST.map((member) => ({ ...member, line: null })), null));
    const faces = Array.from($('.cast-m').querySelectorAll<HTMLElement>('.card'));
    expect(faces.map((face) => face.title)).toEqual(['이시아', '로완']);
    expect(faces[1]!.querySelector('img')?.getAttribute('src')).toBe(C);
    view.render(withCast([CAST[2]], null));
    expect($('.cast-m').childElementCount).toBe(0);
  });

  it('잘못된 인물 목록은 걸러 내고, 그림 주소는 http(s)와 그림 data 주소만 받아요', () => {
    const picked = castOf({
      portrait: null,
      line: 'x',
      cast: [null, { name: 'ㄱ'.repeat(40), portrait: 'javascript:alert(1)', line: 7 }, { name: '이든', portrait: B, line: '내려와.' }] as never,
    });
    expect(picked.others).toEqual([{ name: 'ㄱ'.repeat(24) + '…', portrait: null, line: null }]);
    expect(picked.lead).toEqual({ name: '이든', portrait: B, line: '내려와.' });
    expect(castOf({ portrait: null, line: 'x', cast: 'nope' as never })).toEqual({ lead: null, others: [], narrated: false });
  });
});

