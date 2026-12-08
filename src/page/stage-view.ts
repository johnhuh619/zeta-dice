import { answerById } from '../core/dice';
import { MAX_LUCK } from '../core/dice-table';
import { ENCOUNTER_COPY } from '../core/encounter';
import type { CanRoll, StageRoll, StageState } from '../core/stage-state';
import { closeIcon, luckPip } from '../frame/icons';
import { createShadowHost } from '../frame/shadow';
import type { DiceSound, TableMark, TableStage } from '../stage3d/main';
import type { StageView } from './stage-controller';
import { curseIcon, journeyDot, soundIcon } from './stage-icons';
import type { StageLayout } from './stage-layout';
import type { StageLib } from './stage-loader';
import { STAGE_CSS } from './stage-styles';

/** 바깥 페이지에 붙이는 우리 요소의 이름 */
export const STAGE_HOST = 'zeta-dice-stage';

export interface StageHandlers {
  press(): void;
  toggleBet(): void;
  toggleSound(): void;
  /** 판에서 굴림이 한 번 끝났습니다. 처음 보는 사람에게 보여 주던 안내를 걷을 때 씁니다. */
  rolled(): void;
  /** 인카운터의 넘기기를 눌렀습니다. */
  dismissEncounter(): void;
}

/** 판에 마우스를 올리면 보이는 설명 */
const PAD_TIPS: Record<CanRoll, string> = {
  ok: '눌러서 굴려요. 여러 번 눌러도 돼요.',
  blank: '입력창에 시도를 먼저 써 주세요.',
  blocked: '지금은 입력할 수 없어요.',
  pending: '이 판정의 메시지를 보내면 다시 굴릴 수 있어요.',
};

/** 굴릴 수 없을 때 판을 누르면 판 위에 잠깐 보이는 한 줄 */
const HINTS: Record<Exclude<CanRoll, 'ok' | 'pending'>, string> = {
  blank: '시도를 먼저 써 주세요',
  blocked: '지금은 입력할 수 없어요',
};
const HINT_MS = 2400;
/** 인카운터가 뜬 지 이만큼 안이면 방금 뜬 것으로 보고 낭독과 등장 움직임을 줍니다. 새로고침 뒤에 되살린 것은 조용히 둡니다. */
export const ENCOUNTER_FRESH_MS = 3000;

/**
 * 오른쪽 여백의 주사위 판을 그립니다. 무엇을 언제 할지는 StageController가 정하고,
 * 이 파일은 판의 자리와 크기, 운과 여정 줄, 결과 글자, 소리를 맡습니다.
 * 판 위의 주사위와 굴림은 3D 묶음(src/stage3d/table-stage.ts)이 그립니다.
 */
export class MarginStageView implements StageView {
  readonly host: HTMLElement;
  private readonly root: HTMLElement;
  private readonly board: HTMLElement;
  private readonly flash: HTMLElement;
  private readonly caption: HTMLElement;
  private readonly hintLine: HTMLElement;
  private readonly coachLine: HTMLElement;
  private readonly encounterChip: HTMLElement;
  private readonly pad: HTMLButtonElement;
  private readonly luck: HTMLButtonElement;
  private readonly curse: HTMLElement;
  private readonly soundButton: HTMLButtonElement;
  private readonly journey: HTMLElement;
  private readonly live: HTMLElement;
  private readonly sound: DiceSound;
  private readonly table: TableStage;
  private layout: StageLayout;
  private grown = false;
  /** 멎는 중인 굴림. 눈이 읽히는 순간에 결과를 띄우려고 기억합니다. */
  private settling: StageRoll | null = null;
  /** 지금 결과를 보여 주고 있는 굴림의 id */
  private shownId: string | null = null;
  private hud = '';
  private state: StageState | null = null;
  private mark: TableMark = 'none';
  private hintTimer: ReturnType<typeof setTimeout> | undefined;
  /** 이 브라우저에서 아직 판으로 굴려 본 적이 없으면 "눌러서 굴리기"를 보여 줍니다. */
  private coach = false;
  /** 지금 판에 보여 주고 있는 인카운터의 id */
  private encounterId: string | null = null;
  private readonly handlers: StageHandlers;

  constructor(doc: Document, lib: StageLib, layout: StageLayout, handlers: StageHandlers) {
    this.layout = layout;
    this.handlers = handlers;
    this.sound = lib.createDiceSound();
    this.host = createShadowHost(doc, STAGE_HOST, STAGE_CSS);
    this.host.dataset.on = 'false';
    const shadow = this.host.shadowRoot as ShadowRoot;
    this.root = doc.createElement('div');
    this.root.className = 'root';
    this.root.innerHTML =
      '<div class="flash" aria-hidden="true"></div>' +
      '<div class="aura" aria-hidden="true"></div>' +
      '<p class="caption" hidden><b></b><span></span></p>' +
      '<p class="hint" hidden></p>' +
      '<p class="coach" hidden>눌러서 굴리기</p>' +
      '<p class="enc" hidden><i aria-hidden="true"></i><span></span>' +
      '<button type="button" class="enc-skip" aria-label="이번 인카운터 넘기기" title="넘기기">' + closeIcon() + '</button></p>' +
      '<div class="board"><div class="stage"></div></div>' +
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
    this.hintLine = find('.hint');
    this.coachLine = find('.coach');
    this.encounterChip = find('.enc');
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
    // 화면 낭독기나 음성 제어는 누르는 동작 없이 click만 보냅니다(detail이 0). 그때도 굴릴 수 있어야 합니다.
    this.pad.addEventListener('click', (event) => {
      if (event.detail !== 0) return;
      this.sound.unlock();
      handlers.press();
    });
    this.pad.addEventListener('contextmenu', (event) => event.preventDefault());
    this.luck.addEventListener('click', () => handlers.toggleBet());
    this.soundButton.addEventListener('click', () => handlers.toggleSound());
    find('.enc-skip').addEventListener('click', () => handlers.dismissEncounter());

    // 판을 페이지에 붙이고 크기를 정한 뒤에 3D 판을 만듭니다. 그래야 그릴 크기를 잴 수 있습니다.
    doc.documentElement.append(this.host);
    this.applySize();
    try {
      this.table = lib.createTableStage(find('.stage'), {
        onBounce: (strength) => this.sound.hit(strength),
        // 판정에 쓰이는 주사위의 눈이 읽히기 시작하는 순간에 결과를 띄웁니다.
        onSettle: () => this.settling && this.showResult(this.settling, true),
      });
    } catch (error) {
      // WebGL을 쓸 수 없습니다. 판 없이 패널 안에서 굴립니다(stage-main.ts).
      this.host.remove();
      throw error;
    }
    this.setSound(true);
  }

  /** 창 크기가 바뀌었습니다. 여백에 맞춰 자리와 크기를 다시 잡습니다. */
  place(layout: StageLayout): void {
    const resized = layout.grown !== this.layout.grown;
    this.layout = layout;
    this.applySize();
    if (resized) this.table.resize();
  }

  remove(): void {
    clearTimeout(this.hintTimer);
    this.table.dispose();
    this.host.remove();
  }

  setSound(on: boolean): void {
    this.sound.setEnabled(on);
    this.soundButton.setAttribute('aria-pressed', String(on));
    this.soundButton.innerHTML = soundIcon(on);
    this.soundButton.title = on ? '주사위 소리 끄기' : '주사위 소리 켜기';
    this.soundButton.setAttribute('aria-label', this.soundButton.title);
  }

  /** 처음 굴리기 전까지 "눌러서 굴리기"를 보여 줄지 */
  setCoach(on: boolean): void {
    this.coach = on;
    this.syncCoach();
  }

  /* ---------- StageController가 부르는 것 ---------- */

  setDice(count: 1 | 2): void {
    this.table.setDice(count);
  }

  setGrown(grown: boolean): void {
    if (grown === this.grown) return;
    this.grown = grown;
    this.applySize();
    this.syncCoach();
  }

  kick(combo: number): void {
    this.clearHint();
    this.table.kick();
    this.sound.chatter(combo);
  }

  async settle(roll: StageRoll): Promise<void> {
    this.settling = roll;
    // 성공 쪽이면 테두리 선이, 실패 쪽이면 천이 짧게 반응합니다. 1과 12는 따로 큰 연출이 있습니다.
    const tone = roll.answerId.startsWith('yes') ? 'good' : 'bad';
    await this.table.settle({ faces: roll.faces, chosen: roll.chosen, tone });
    // 굴림을 건너뛰었거나 움직임 줄이기 설정이어도 결과는 반드시 띄웁니다.
    this.showResult(roll, true);
    this.settling = null;
    this.handlers.rolled();
  }

  skip(): void {
    this.table.skip();
  }

  show(roll: StageRoll): void {
    if (this.shownId === roll.id) return;
    this.table.show({ faces: roll.faces, chosen: roll.chosen });
    this.showResult(roll, false);
  }

  clearResult(): void {
    if (this.shownId === null) return;
    this.shownId = null;
    this.caption.hidden = true;
    this.table.clear();
    this.applyMark();
  }

  putDown(): void {
    this.settling = null;
    this.table.putDown();
  }

  nudge(): void {
    retrigger(this.board, 'nudge', 'true');
  }

  hint(reason: Exclude<CanRoll, 'ok' | 'pending'>): void {
    clearTimeout(this.hintTimer);
    // 인카운터가 떠 있으면 무엇을 쓰면 좋을지를 그 종류에 맞춰 알려 줍니다.
    const encounter = this.state?.encounter;
    const text = reason === 'blank' && encounter ? ENCOUNTER_COPY[encounter.kind].prompt : HINTS[reason];
    this.hintLine.textContent = text;
    this.hintLine.hidden = false;
    retrigger(this.hintLine, 'fresh', 'true');
    this.live.textContent = text;
    this.hintTimer = setTimeout(() => this.clearHint(), HINT_MS);
    this.syncCoach();
  }

  beckon(): void {
    this.table.beckon();
  }

  render(state: StageState | null): void {
    this.host.dataset.on = String(state !== null);
    this.state = state;
    this.renderEncounter(state);
    if (!state) return this.clearHint();
    this.root.dataset.can = state.can;
    this.pad.title =
      state.can === 'blank' && state.encounter ? ENCOUNTER_COPY[state.encounter.kind].prompt + '.' : PAD_TIPS[state.can];
    // 굴릴 수 있게 됐으면 안내를 바로 걷습니다.
    if (state.can === 'ok' || state.can === 'pending') this.clearHint();
    this.applyMark();
    this.syncCoach();

    const key = JSON.stringify([state.luck, state.bet, state.cursed, state.pending !== null, state.journey]);
    if (key === this.hud) return;
    this.hud = key;

    this.luck.innerHTML = Array.from({ length: MAX_LUCK }, (_, i) => luckPip(i < state.luck)).join('');
    this.luck.disabled = state.luck < 1 || state.pending !== null;
    this.luck.setAttribute('aria-pressed', String(state.bet));
    this.luck.title = luckTip(state);
    this.luck.setAttribute('aria-label', '운 ' + state.luck + '개. ' + this.luck.title);

    this.curse.hidden = !state.cursed;
    this.curse.title = state.bet
      ? '건 운이 액운을 씻어요. 주사위 하나만 굴려요.'
      : '액운이 붙었어요. 주사위 둘 가운데 낮은 눈을 써요. 이 굴림의 메시지를 보내면 사라져요.';
    this.curse.setAttribute('aria-label', this.curse.title);

    this.journey.innerHTML = state.journey
      .map((dot) => '<span title="' + dot.final + ' ' + answerById(dot.answerId).name + '">' + journeyDot(dot.answerId) + '</span>')
      .join('');
    this.journey.setAttribute(
      'aria-label',
      state.journey.length
        ? '이 방의 지난 판정: ' + state.journey.map((dot) => dot.final + ' ' + answerById(dot.answerId).name).join(', ')
        : '이 방에서 아직 굴리지 않았어요',
    );
  }

  /* ---------- 안에서 쓰는 것 ---------- */

  private clearHint(): void {
    clearTimeout(this.hintTimer);
    this.hintLine.hidden = true;
    this.syncCoach();
  }

  /**
   * 판 위의 한 줄 자리에는 한 번에 하나만 둡니다. 누른 자리의 안내가 가장 먼저이고, 그다음이 인카운터의 낱말,
   * 마지막이 "눌러서 굴리기"입니다. "눌러서 굴리기"는 굴릴 수 있고 판이 평소 크기일 때만 보입니다.
   */
  private syncCoach(): void {
    const encounter = this.state?.encounter != null;
    this.encounterChip.hidden = !(encounter && this.hintLine.hidden);
    this.coachLine.hidden = !(this.coach && this.state?.can === 'ok' && !this.grown && this.hintLine.hidden && !encounter);
  }

  /**
   * 인카운터가 떠 있는 동안 판 위에 낱말 하나가 놓입니다. 강한 인카운터면 판 둘레에 그 종류의 색이 은은하게 남고,
   * 약한 인카운터면 낱말만 옅게 놓입니다.
   * 여백의 글자는 이 낱말 하나뿐이고, 풀어 쓴 설명은 마우스를 올렸을 때와 화면 낭독기에만 줍니다.
   */
  private renderEncounter(state: StageState | null): void {
    const encounter = state?.encounter ?? null;
    if ((encounter?.id ?? null) === this.encounterId) return;
    this.encounterId = encounter?.id ?? null;
    if (!encounter) {
      delete this.root.dataset.enc;
      delete this.root.dataset.encLevel;
      this.syncCoach();
      return;
    }
    const copy = ENCOUNTER_COPY[encounter.kind];
    this.root.dataset.enc = encounter.kind;
    this.root.dataset.encLevel = encounter.level;
    (this.encounterChip.querySelector('span') as HTMLElement).textContent = copy.word;
    this.encounterChip.title = copy.title + ' ' + copy.invite;
    this.syncCoach();
    if (Date.now() - encounter.raisedAt > ENCOUNTER_FRESH_MS) return;
    retrigger(this.encounterChip, 'fresh', 'true');
    this.live.textContent = copy.word + '. ' + copy.title + ' ' + copy.invite;
  }

  /**
   * 판 테두리 선의 색을 정합니다.
   * 굴리기 전에는 운을 걸면 금빛, 액운이 붙으면 붉은빛입니다. 둘이 겹치면 서로 지워지므로 평소 색입니다.
   * 굴린 뒤에는 결과가 나올 때까지 그 굴림의 색을 그대로 두고, 결과를 보여 주는 동안(보내지 않은 판정)에는 선을 끕니다.
   */
  private applyMark(): void {
    const state = this.state;
    if (!state) return;
    const pending = state.pending;
    let mark: TableMark;
    if (pending) mark = this.shownId === pending.id ? 'off' : (pending.mark ?? 'none');
    else mark = state.bet === state.cursed ? 'none' : state.bet ? 'bet' : 'curse';
    if (mark === this.mark) return;
    this.mark = mark;
    this.table.setMark(mark);
  }

  private applySize(): void {
    const { layout } = this;
    const width = this.grown ? layout.grown : layout.rest;
    this.host.style.setProperty('--left', layout.left + 'px');
    const style = this.root.style;
    style.setProperty('--full', layout.grown + 'px');
    style.setProperty('--w', width + 'px');
    style.setProperty('--k', String(width / layout.grown));
    style.setProperty('--pad-w', layout.rest + 'px');
    this.root.dataset.grown = String(this.grown);
  }

  private showResult(roll: StageRoll, fresh: boolean): void {
    if (this.shownId === roll.id) return;
    this.shownId = roll.id;
    this.clearHint();
    this.applyMark();
    const answer = answerById(roll.answerId);
    // 판정에 쓰인 눈을 크게, 등급 이름을 그 아래에 적습니다. 주사위가 둘이면 두 눈은 설명(title)과 낭독에 남깁니다.
    const pair = roll.faces.length > 1 ? '주사위 둘: ' + roll.faces.join(', ') + ' 가운데 ' + roll.final : '';
    (this.caption.querySelector('b') as HTMLElement).textContent = String(roll.final);
    (this.caption.querySelector('span') as HTMLElement).textContent = answer.name;
    this.caption.title = pair;
    this.caption.dataset.tier = roll.answerId;
    this.caption.hidden = false;
    if (!fresh) {
      delete this.caption.dataset.fresh;
      return;
    }
    retrigger(this.caption, 'fresh', 'true');
    this.live.textContent = '주사위 ' + roll.final + ', ' + answer.name + (pair ? ' (' + pair + ')' : '');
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
