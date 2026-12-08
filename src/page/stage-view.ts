import { answerById } from '../core/dice';
import { MAX_LUCK } from '../core/dice-table';
import type { CanRoll, StageRoll, StageState } from '../core/stage-state';
import { luckPip } from '../frame/icons';
import { createShadowHost } from '../frame/shadow';
import type { DiceSound, DiceStage } from '../stage3d/main';
import type { StageView } from './stage-controller';
import { curseIcon, journeyDot, soundIcon } from './stage-icons';
import { GAP, PAD, HUD_HEIGHT, type StageLayout } from './stage-layout';
import type { StageLib } from './stage-loader';
import { STAGE_CSS } from './stage-styles';

/** 바깥 페이지에 붙이는 우리 요소의 이름 */
export const STAGE_HOST = 'zeta-dice-stage';

export interface StageHandlers {
  press(): void;
  toggleBet(): void;
  toggleSound(): void;
}

interface Die {
  slot: HTMLElement;
  stage: DiceStage;
  /** 지금 보이는 눈 */
  face: number;
}

/** 판을 누를 수 없을 때 마우스를 올리면 보이는 설명 */
const PAD_TIPS: Record<CanRoll, string> = {
  ok: '눌러서 굴려요. 여러 번 눌러도 돼요.',
  blank: '입력창에 시도를 먼저 써 주세요.',
  blocked: '지금은 입력할 수 없어요.',
  pending: '이 판정의 메시지를 보내면 다시 굴릴 수 있어요.',
};

/**
 * 오른쪽 여백의 주사위 판을 그립니다. 무엇을 언제 할지는 StageController가 정하고,
 * 이 파일은 3D 주사위, 크기 바꾸기, 운과 여정 줄, 결과 글자를 맡습니다.
 */
export class MarginStageView implements StageView {
  readonly host: HTMLElement;
  private readonly root: HTMLElement;
  private readonly board: HTMLElement;
  private readonly flash: HTMLElement;
  private readonly caption: HTMLElement;
  private readonly pad: HTMLButtonElement;
  private readonly luck: HTMLButtonElement;
  private readonly curse: HTMLElement;
  private readonly soundButton: HTMLButtonElement;
  private readonly journey: HTMLElement;
  private readonly live: HTMLElement;
  private readonly sound: DiceSound;
  private readonly dice: Die[] = [];
  private layout: StageLayout;
  private count: 1 | 2 = 1;
  private grown = false;
  /** 멎는 중인 굴림. 눈이 읽히는 순간에 결과를 띄우려고 기억합니다. */
  private settling: StageRoll | null = null;
  /** 지금 결과를 보여 주고 있는 굴림의 id */
  private shownId: string | null = null;
  private hud = '';
  /** 판정에 쓰인 주사위가 몇 번째 판인지. 결과 글자를 그 아래에 둡니다. */
  private chosenIndex = 0;

  constructor(
    private readonly doc: Document,
    private readonly lib: StageLib,
    layout: StageLayout,
    handlers: StageHandlers,
  ) {
    this.layout = layout;
    this.sound = lib.createDiceSound();
    this.host = createShadowHost(doc, STAGE_HOST, STAGE_CSS);
    this.host.dataset.on = 'false';
    const shadow = this.host.shadowRoot as ShadowRoot;
    this.root = doc.createElement('div');
    this.root.className = 'root';
    this.root.innerHTML =
      '<div class="flash" aria-hidden="true"></div>' +
      '<div class="board"><div class="slot" data-i="0"><div class="stage"></div></div>' +
      '<div class="slot" data-i="1"><div class="stage"></div></div>' +
      '<p class="caption" hidden><b></b><span></span></p></div>' +
      '<button type="button" class="pad" aria-label="주사위 굴리기. 누를 때마다 다시 돌고, 멈추면 눈이 나와요"></button>' +
      '<div class="hud"><div class="row">' +
      '<button type="button" class="luck" aria-pressed="false"></button>' +
      '<span class="curse" role="img" hidden>' + curseIcon() + '</span>' +
      '<button type="button" class="sound" aria-pressed="true"></button></div>' +
      '<div class="journey" role="img"></div></div>' +
      '<div class="sr" role="status" aria-live="polite"></div>';
    shadow.append(this.root);
    const find = <T extends HTMLElement>(selector: string) => this.root.querySelector(selector) as T;
    this.board = find('.board');
    this.flash = find('.flash');
    this.caption = find('.caption');
    this.pad = find<HTMLButtonElement>('.pad');
    this.luck = find<HTMLButtonElement>('.luck');
    this.curse = find('.curse');
    this.soundButton = find<HTMLButtonElement>('.sound');
    this.journey = find('.journey');
    this.live = find('.sr');

    this.pad.addEventListener('pointerdown', (event) => {
      if (event.button !== 0) return;
      this.sound.unlock();
      handlers.press();
    });
    this.pad.addEventListener('keydown', (event) => {
      if ((event.key !== ' ' && event.key !== 'Enter') || event.repeat) return;
      event.preventDefault();
      this.sound.unlock();
      handlers.press();
    });
    this.pad.addEventListener('contextmenu', (event) => event.preventDefault());
    this.luck.addEventListener('click', () => handlers.toggleBet());
    this.soundButton.addEventListener('click', () => handlers.toggleSound());

    // 판을 페이지에 붙인 뒤에 3D 주사위를 만듭니다. 붙기 전에는 크기를 잴 수 없습니다.
    doc.documentElement.append(this.host);
    this.place(layout);
    this.addDie();
    this.setSound(true);
  }

  /** 창 크기가 바뀌었습니다. 여백에 맞춰 자리와 크기를 다시 잡습니다. */
  place(layout: StageLayout): void {
    const resized = layout.side !== this.layout.side;
    this.layout = layout;
    this.host.style.setProperty('--left', layout.left + 'px');
    this.root.style.setProperty('--side', layout.side + 'px');
    this.applySize();
    if (resized) for (const die of this.dice) die.stage.resize();
  }

  remove(): void {
    for (const die of this.dice) die.stage.dispose();
    this.dice.length = 0;
    this.host.remove();
  }

  setSound(on: boolean): void {
    this.sound.setEnabled(on);
    this.soundButton.setAttribute('aria-pressed', String(on));
    this.soundButton.innerHTML = soundIcon(on);
    this.soundButton.title = on ? '주사위 소리 끄기' : '주사위 소리 켜기';
    this.soundButton.setAttribute('aria-label', this.soundButton.title);
  }

  /* ---------- StageController가 부르는 것 ---------- */

  setDice(count: 1 | 2): void {
    // 두 번째 주사위는 처음 필요할 때 만듭니다. 만들지 못하면 하나로 보여 줍니다.
    if (count === 2 && this.dice.length < 2 && !this.addDie()) count = 1;
    if (count === this.count) return;
    this.count = count;
    this.applySize();
  }

  setGrown(grown: boolean): void {
    if (grown === this.grown) return;
    this.grown = grown;
    this.applySize();
  }

  kick(combo: number): void {
    for (const die of this.active()) die.stage.kick();
    this.sound.chatter(combo);
  }

  async settle(roll: StageRoll): Promise<void> {
    this.settling = roll;
    const dice = this.active();
    await Promise.all(
      dice.map((die, i) => {
        const { face, chosen } = this.faceFor(roll, i, dice.length);
        die.face = face;
        const special = chosen && (face === 1 || face === 12);
        return die.stage.settle(face, { duration: special ? 950 : 850, tossHeight: 0.6, tossScale: 0.16, plain: !chosen });
      }),
    );
    // 움직임 줄이기 설정이면 눈이 읽히는 순간의 알림이 오지 않으므로 여기서 결과를 띄웁니다.
    this.showResult(roll, true);
    this.settling = null;
  }

  skip(): void {
    for (const die of this.active()) die.stage.skipToResult();
  }

  show(roll: StageRoll): void {
    if (this.shownId === roll.id) return;
    const dice = this.active();
    dice.forEach((die, i) => {
      const { face, chosen } = this.faceFor(roll, i, dice.length);
      die.face = face;
      void die.stage.roll(face, { instant: true, plain: !chosen });
    });
    this.showResult(roll, false);
  }

  clearResult(): void {
    if (this.shownId === null) return;
    this.shownId = null;
    this.caption.hidden = true;
    for (const die of this.dice) delete die.slot.dataset.dropped;
  }

  putDown(): void {
    this.settling = null;
    for (const die of this.active()) void die.stage.settle(die.face, { duration: 600, tossHeight: 0.12, plain: true });
  }

  nudge(): void {
    retrigger(this.board, 'nudge', 'true');
  }

  render(state: StageState | null): void {
    this.host.dataset.on = String(state !== null);
    if (!state) return;
    this.root.dataset.can = state.can;
    // 운과 액운이 겹치면 서로 지워지므로 아무 표시도 하지 않습니다.
    this.root.dataset.mark = state.bet === state.cursed ? '' : state.bet ? 'bet' : 'curse';
    this.pad.title = PAD_TIPS[state.can];

    const key = JSON.stringify([state.luck, state.bet, state.cursed, state.pending !== null, state.journey]);
    if (key === this.hud) return;
    this.hud = key;

    const pips = Array.from({ length: MAX_LUCK }, (_, i) => luckPip(i < state.luck)).join('');
    this.luck.innerHTML = pips;
    this.luck.disabled = state.luck < 1 || state.pending !== null;
    this.luck.setAttribute('aria-pressed', String(state.bet));
    this.luck.title = luckTip(state);
    this.luck.setAttribute('aria-label', '운 ' + state.luck + '개. ' + this.luck.title);

    this.curse.hidden = !state.cursed;
    this.curse.title = state.bet
      ? '건 운이 액운을 씻어요. 주사위 하나만 굴려요.'
      : '액운이 붙었어요. 주사위 둘 가운데 낮은 눈을 써요. 이 굴림의 메시지를 보내면 사라져요.';
    this.curse.setAttribute('aria-label', this.curse.title);

    this.journey.innerHTML = state.journey.map((dot) => journeyDot(dot.answerId)).join('');
    this.journey.setAttribute(
      'aria-label',
      state.journey.length
        ? '이 방의 지난 판정: ' + state.journey.map((dot) => dot.final + ' ' + answerById(dot.answerId).name).join(', ')
        : '이 방에서 아직 굴리지 않았어요',
    );
  }

  /* ---------- 안에서 쓰는 것 ---------- */

  private active(): Die[] {
    return this.dice.slice(0, this.count);
  }

  /** i번째 주사위가 보여 줄 눈. 주사위를 둘 굴렸는데 판이 하나뿐이면 판정에 쓰인 눈을 보여 줍니다. */
  private faceFor(roll: StageRoll, i: number, shown: number): { face: number; chosen: boolean } {
    if (shown < roll.faces.length) return { face: roll.final, chosen: true };
    return { face: roll.faces[i] ?? roll.final, chosen: i === roll.chosen };
  }

  private addDie(): boolean {
    const i = this.dice.length;
    const slot = this.root.querySelector<HTMLElement>('.slot[data-i="' + i + '"]');
    const stageEl = slot?.querySelector<HTMLElement>('.stage');
    if (!slot || !stageEl) return false;
    try {
      const stage = this.lib.createDiceStage(stageEl, {
        theme: 'obsidian',
        callbacks: {
          // 판에 닿을 때마다 딱. 뒤로 갈수록 작게.
          onBounce: (index) => this.sound.hit(([1, 0.5, 0.22][index] ?? 0.2) * (i === 0 ? 1 : 0.6)),
          // 눈이 읽히기 시작하는 순간에 결과를 띄웁니다.
          onSettle: () => {
            const roll = this.settling;
            if (roll && this.faceFor(roll, i, this.count).chosen) this.showResult(roll, true);
          },
        },
      });
      const die: Die = { slot, stage, face: 12 };
      void stage.roll(die.face, { instant: true, plain: true });
      this.dice.push(die);
      return true;
    } catch {
      // WebGL을 쓸 수 없습니다. 첫 주사위에서 실패하면 판 전체를 쓰지 않습니다(stage-main.ts).
      if (i === 0) throw new Error('WebGL을 쓸 수 없어요');
      return false;
    }
  }

  private applySize(): void {
    const { layout } = this;
    const n = this.count;
    const size = (this.grown ? layout.grown : layout.rest)[n - 1];
    const rest = layout.rest[n - 1];
    const style = this.root.style;
    style.setProperty('--n', String(n));
    style.setProperty('--s', size + 'px');
    style.setProperty('--k', String(size / layout.side));
    style.setProperty('--pad-w', rest * n + GAP * (n - 1) + 'px');
    style.setProperty('--pad-h', rest + 'px');
    this.root.dataset.dice = String(n);
    this.root.dataset.grown = String(this.grown);
    this.placeCaption(size);
  }

  /** 결과 글자와 번지는 빛을 판정에 쓰인 주사위 아래에 둡니다. */
  private placeCaption(size: number): void {
    const center = this.chosenIndex * (size + GAP) + size / 2;
    this.root.style.setProperty('--cx', center + 'px');
    this.root.style.setProperty('--fx', PAD + center + 'px');
    this.root.style.setProperty('--fy', 'calc(100% - ' + (HUD_HEIGHT + size / 2) + 'px)');
  }

  private showResult(roll: StageRoll, fresh: boolean): void {
    if (this.shownId === roll.id) return;
    this.shownId = roll.id;
    const answer = answerById(roll.answerId);
    const dice = this.active();
    this.chosenIndex = dice.length < roll.faces.length ? 0 : roll.chosen;
    dice.forEach((die, i) => {
      if (i === this.chosenIndex) delete die.slot.dataset.dropped;
      else die.slot.dataset.dropped = 'true';
    });
    this.applySize();
    (this.caption.querySelector('b') as HTMLElement).textContent = String(roll.final);
    (this.caption.querySelector('span') as HTMLElement).textContent = answer.name;
    this.caption.dataset.tier = roll.answerId;
    this.caption.hidden = false;
    if (!fresh) {
      delete this.caption.dataset.fresh;
      return;
    }
    retrigger(this.caption, 'fresh', 'true');
    this.live.textContent = '주사위 ' + roll.final + ', ' + answer.name;
    this.sound.settle(roll.final);
    // 12는 금빛이 한 번 번지고, 1은 번지는 대신 판이 짧게 흔들립니다.
    if (roll.final === 12) retrigger(this.flash, 'kind', 'crit');
    if (roll.final === 1) {
      retrigger(this.flash, 'kind', 'fumble');
      retrigger(this.board, 'nudge', 'true');
    }
  }
}

function luckTip(state: StageState): string {
  if (state.pending) return '이 판정의 메시지를 보내면 다시 걸 수 있어요.';
  if (state.luck < 1) return '운이 없어요. 아까운 실패나 대성공이 나온 메시지를 보내면 하나 얻어요.';
  if (state.cursed) return state.bet ? '운으로 액운을 씻어요. 눌러서 취소해요.' : '운 하나로 액운을 씻어요.';
  return state.bet
    ? '운을 걸었어요. 주사위 둘 가운데 높은 눈을 써요. 눌러서 취소해요.'
    : '운 하나를 걸면 주사위를 하나 더 굴려 높은 눈을 써요.';
}

/** 같은 애니메이션을 처음부터 다시 틉니다. */
function retrigger(el: HTMLElement, name: string, value: string): void {
  delete el.dataset[name];
  void el.offsetWidth;
  el.dataset[name] = value;
}
