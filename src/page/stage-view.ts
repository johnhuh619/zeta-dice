import { ENCOUNTER_COPY, type EncounterKind } from '../core/encounter-kinds';
import { tierOf, toneOf } from '../core/outcome';
import type { CanRoll, DieSide, StageRoll, StageScene, StageState } from '../contract/stage-dto';
import { retrigger } from '../ui/motion';
import { createShadowHost } from '../ui/shadow';
import type { DiceSound, TableMark, TableRoll, TableStage } from '../stage3d/main';
import { BoardNotice } from './board-notice';
import { MarginHud } from './margin-hud';
import { CaptionResult, type ResultParts, type ResultPresenter } from './result-view';
import { SayLayer } from './say-layer';
import { SceneLook, type AssetUrl } from './scene-look';
import type { StageView } from './stage-controller';
import { findRefs, stageTemplate, type StageRefs } from './stage-dom';
import { FULL_HEADROOM, type StageLayout } from './stage-layout';
import type { StageLib } from './stage-loader';
import { STAGE_CSS } from './stage-styles';
import { ENCOUNTER_INTRO, NORMAL_INTRO, WIPE_CLEAR_GRACE_MS, WIPE_IN_MS, WIPE_OUT_MS } from './stage-timing';
import { stageVars } from './stage-vars';

export type { AssetUrl } from './scene-look';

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
  /** 전체 화면이 떠 있는 동안 키를 눌렀습니다. 남은 연출을 건너뛰고 닫습니다. */
  dismiss(): void;
  /** 전체 화면을 띄웠거나 닫았습니다. 채팅 프레임에 알려, 입력창에서 누른 키로도 닫히게 합니다. */
  fullChanged?(on: boolean): void;
}

/** 판을 만들 때 고를 수 있는 것. 넘기지 않으면 지금의 모습을 씁니다. */
export interface StageViewOptions {
  /** 결과 표시. 넘기지 않으면 .caption 하나로 여백과 전체 화면의 결과를 함께 보여 주는 CaptionResult입니다. */
  result?: (parts: ResultParts) => ResultPresenter;
}

/** 판에 마우스를 올리면 보이는 설명 */
const PAD_TIPS: Record<CanRoll, string> = {
  ok: '눌러서 굴려요. 여러 번 눌러도 돼요.',
  blank: '입력창에 시도를 먼저 써 주세요.',
  blocked: '지금은 입력할 수 없어요.',
  pending: '이 판정의 메시지를 보내면 다시 굴릴 수 있어요.',
};

/** 누르지 않고 키만 누른 것으로 보지 않는 키 */
const MODIFIERS = new Set(['Shift', 'Control', 'Alt', 'Meta', 'CapsLock']);

/**
 * 오른쪽 여백의 주사위 판과 전체 화면을 그립니다. 무엇을 언제 할지는 StageController가 정합니다.
 * 이 클래스는 부품을 조립하는 겉 클래스입니다. 직접 맡는 일은 판의 DOM과 입력, 3D 판과 소리, 자리와 크기 쓰기,
 * 전체 화면을 열고 닫는 전환입니다. 나머지는 부품이 맡습니다.
 *   SayLayer(say-layer.ts): 전체 화면의 말풍선과 조연 줄, 도입에서 한 글자씩 써 보이기
 *   BoardNotice(board-notice.ts): 판 위의 한 줄 안내, "눌러서 굴리기", 인카운터 명판과 장식
 *   MarginHud(margin-hud.ts): 운, 액운, 소리 단추, 여정 줄
 *   SceneLook(scene-look.ts): 테마와 인물 그림
 *   ResultPresenter(result-view.ts): 결과 글과 그 순간의 반응, 결과 소리
 *   stageVars(stage-vars.ts): 자리와 크기의 CSS 변수 계산
 * 판 위의 주사위와 굴림은 3D 묶음(src/stage3d/table-stage.ts)이 그립니다.
 *
 * 화면에 넣는 글(상대의 말, 내 시도, 상대 그림의 주소)은 모두 textContent와 속성으로만 넣습니다. HTML로 넣지 않습니다.
 */
export class MarginStageView implements StageView {
  readonly host: HTMLElement;
  private readonly doc: Document;
  private readonly root: HTMLElement;
  private readonly refs: StageRefs;
  private readonly sound: DiceSound;
  private readonly table: TableStage;
  private readonly say: SayLayer;
  private readonly notice: BoardNotice;
  private readonly hud: MarginHud;
  private readonly look: SceneLook;
  private readonly result: ResultPresenter;
  private layout: StageLayout;
  private grown = false;
  private full = false;
  /** 멎는 중인 굴림. 눈이 읽히는 순간에 결과를 띄우려고 기억합니다. */
  private settling: StageRoll | null = null;
  /** 지금 결과를 보여 주고 있는 굴림의 id */
  private shownId: string | null = null;
  private state: StageState | null = null;
  private mark: TableMark = 'none';
  private wipeTimer: ReturnType<typeof setTimeout> | undefined;
  private readonly handlers: StageHandlers;
  private readonly onKey = (event: KeyboardEvent) => {
    if (event.repeat || MODIFIERS.has(event.key)) return;
    // 판(누르는 자리)에서 누른 스페이스와 엔터는 판이 받습니다.
    if (event.composedPath().includes(this.refs.pad)) return;
    this.handlers.dismiss();
  };

  constructor(doc: Document, lib: StageLib, layout: StageLayout, handlers: StageHandlers, assetUrl: AssetUrl, options: StageViewOptions = {}) {
    this.doc = doc;
    this.layout = layout;
    this.handlers = handlers;
    this.sound = lib.createDiceSound();
    this.host = createShadowHost(doc, STAGE_HOST, STAGE_CSS);
    this.host.dataset.on = 'false';
    this.host.dataset.full = 'false';
    const shadow = this.host.shadowRoot as ShadowRoot;
    this.root = doc.createElement('div');
    this.root.className = 'root';
    this.root.innerHTML = stageTemplate();
    shadow.append(this.root);
    const refs = findRefs(this.root);
    this.refs = refs;
    const announce = (text: string) => {
      refs.live.textContent = text;
    };
    this.say = new SayLayer(doc, this.host, this.root, refs, announce);
    this.notice = new BoardNotice(this.root, refs, () => ({ state: this.state, grown: this.grown, full: this.full }), announce);
    this.hud = new MarginHud(refs);
    const parts: ResultParts = { ...refs, doc, root: this.root, sound: this.sound, announce };
    this.result = options.result ? options.result(parts) : new CaptionResult(parts);

    const press = () => {
      this.sound.unlock();
      handlers.press();
    };
    refs.pad.addEventListener('pointerdown', (event) => {
      if (event.button !== 0) return;
      press();
    });
    refs.pad.addEventListener('keydown', (event) => {
      if ((event.key !== ' ' && event.key !== 'Enter') || event.repeat) return;
      event.preventDefault();
      press();
    });
    // 화면 낭독기나 음성 제어는 누르는 동작 없이 click만 보냅니다(detail이 0). 그때도 굴릴 수 있어야 합니다.
    refs.pad.addEventListener('click', (event) => {
      if (event.detail !== 0) return;
      press();
    });
    refs.pad.addEventListener('contextmenu', (event) => event.preventDefault());
    refs.luck.addEventListener('click', () => handlers.toggleBet());
    refs.soundButton.addEventListener('click', () => handlers.toggleSound());
    refs.encounterSkip.addEventListener('click', () => handlers.dismissEncounter());

    // 판을 페이지에 붙이고 크기를 정한 뒤에 3D 판을 만듭니다. 그래야 그릴 크기를 잴 수 있습니다.
    doc.documentElement.append(this.host);
    this.applySize();
    try {
      this.table = lib.createTableStage(refs.stage, {
        onBounce: (strength) => this.sound.hit(strength),
        // 판정에 쓰이는 주사위의 눈이 읽히기 시작하는 순간에 결과를 띄웁니다.
        onSettle: () => this.settling && this.showResult(this.settling, true),
      });
    } catch (error) {
      // WebGL을 쓸 수 없습니다. 판 없이 패널 안에서 굴립니다(stage-main.ts).
      this.host.remove();
      throw error;
    }
    this.look = new SceneLook(doc, this.root, refs, this.table, assetUrl);
    this.setSound(true);
  }

  /** 창 크기가 바뀌었습니다. 여백에 맞춰 자리와 크기를 다시 잡습니다. */
  place(layout: StageLayout): void {
    const resized = layout.grown !== this.layout.grown || this.full;
    this.layout = layout;
    this.applySize();
    if (resized) this.table.resize();
    this.say.fitCues(this.full);
  }

  remove(): void {
    this.notice.dispose();
    clearTimeout(this.wipeTimer);
    this.say.stopIntro();
    this.listenKeys(false);
    this.table.dispose();
    this.host.remove();
  }

  setSound(on: boolean): void {
    this.sound.setEnabled(on);
    this.hud.setSound(on);
  }

  /**
   * 소리 장치를 깨웁니다. 판을 누를 때는 판이 스스로 깨우지만, 입력창 옆 주사위 버튼(패널의 굴리기)으로 굴리면
   * 판은 눌리지 않으므로 여기서 깨웁니다. 채팅 프레임 안을 누른 것도 바깥 페이지의 사용자 활성화로 쳐 주므로 소리가 납니다.
   * 처음에는 판을 누를 때만 깨워서, 패널로 굴린 굴림은 소리가 하나도 나지 않았습니다(2026-12-09).
   */
  unlockSound(): void {
    this.sound.unlock();
  }

  /** 처음 굴리기 전까지 "눌러서 굴리기"를 보여 줄지 */
  setCoach(on: boolean): void {
    this.notice.setCoach(on);
  }

  /* ---------- StageController가 부르는 것 ---------- */

  setLineup(sides: DieSide[]): void {
    this.table.setLineup(sides.length > 0 ? sides : ['me']);
  }

  setGrown(grown: boolean): void {
    if (grown === this.grown) return;
    this.grown = grown;
    this.applySize();
    this.notice.sync();
  }

  /**
   * 전체 화면을 열거나 닫습니다. 열 때 말풍선은 scene으로 채우고, scene을 넘기지 않으면 마지막 render로 받은 장면을 씁니다.
   * 지난 굴림을 다시 보여 주거나 각본의 장면을 띄울 때는 그 장면을 넘기면 됩니다.
   */
  setFull(full: boolean, scene?: StageScene | null): void {
    if (full === this.full) return;
    this.full = full;
    this.say.stopIntro();
    delete this.root.dataset.vfx;
    // 닫히는 전환 띠는 테마의 색입니다. 인카운터의 색은 여는 때에만 씁니다.
    if (!full) this.notice.encounterRoll(null);
    // 사선 띠의 전환: 열릴 때는 띠가 덮었다 걷히고, 닫힐 때는 덮인 채로 시작해 걷히기만 합니다. 장면은 띠가 덮은 동안 바뀝니다.
    clearTimeout(this.wipeTimer);
    retrigger(this.root, 'wipe', full ? 'in' : 'out');
    this.wipeTimer = setTimeout(() => delete this.root.dataset.wipe, (full ? WIPE_IN_MS : WIPE_OUT_MS) + WIPE_CLEAR_GRACE_MS);
    if (full) {
      // 말풍선은 띄우는 순간의 글로 채우고, 떠 있는 동안에는 바꾸지 않습니다. 지문이 붙어 글이 바뀌어도 흔들리지 않습니다.
      this.say.fill(scene !== undefined ? scene : (this.state?.scene ?? null));
    } else {
      // 닫힐 때는 판이 원래 자리로 미끄러져 돌아가지 않고 바로 놓입니다.
      this.root.dataset.snap = 'true';
    }
    this.root.dataset.full = String(full);
    this.host.dataset.full = String(full);
    this.applySize();
    this.table.setView(full ? 'full' : 'margin', full ? FULL_HEADROOM : 0);
    this.table.resize();
    this.say.fitCues(full);
    this.listenKeys(full);
    this.notice.sync();
    this.handlers.fullChanged?.(full);
    if (!full) {
      void this.root.offsetWidth;
      const win = this.doc.defaultView;
      const later = (fn: () => void) => (win?.requestAnimationFrame ? win.requestAnimationFrame(fn) : setTimeout(fn, 16));
      later(() => later(() => !this.full && delete this.root.dataset.snap));
    }
  }

  kick(combo: number): void {
    this.notice.clearHint();
    this.table.kick();
    this.sound.chatter(combo);
  }

  encounterRoll(kind: EncounterKind | null): void {
    this.notice.encounterRoll(kind);
  }

  intro(): number {
    if (!this.full) return 0;
    // 인카운터에서 시작한 굴림이면 종류 명판이 비켜난 뒤에 말풍선을 열고, 늦어진 만큼 글 쓰는 시간을 줄입니다.
    return this.say.intro(this.notice.rollKind !== null ? ENCOUNTER_INTRO : NORMAL_INTRO);
  }

  endIntro(): void {
    this.say.endIntro();
  }

  async settle(roll: StageRoll): Promise<void> {
    this.settling = roll;
    await this.table.settle(tableRoll(roll, true));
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
    this.table.show(tableRoll(roll, false));
    this.showResult(roll, false);
  }

  clearResult(): void {
    if (this.shownId === null) return;
    this.shownId = null;
    this.result.clear();
    this.table.clear();
    this.applyMark();
  }

  putDown(): void {
    this.settling = null;
    this.table.putDown();
  }

  nudge(): void {
    retrigger(this.refs.board, 'nudge', 'true');
  }

  hint(reason: Exclude<CanRoll, 'ok' | 'pending'>): void {
    this.notice.hint(reason);
  }

  beckon(): void {
    this.table.beckon();
  }

  render(state: StageState | null): void {
    this.host.dataset.on = String(state !== null);
    this.state = state;
    this.notice.renderEncounter(state);
    if (!state) return this.notice.clearHint();
    this.look.apply(state.scene);
    this.root.dataset.can = state.can;
    this.refs.pad.title =
      state.can === 'blank' && state.encounter ? ENCOUNTER_COPY[state.encounter.kind].prompt + '.' : PAD_TIPS[state.can];
    // 굴릴 수 있게 됐으면 안내를 바로 걷습니다.
    if (state.can === 'ok' || state.can === 'pending') this.notice.clearHint();
    this.applyMark();
    this.notice.sync();
    this.hud.render(state);
  }

  /* ---------- 안에서 쓰는 것 ---------- */

  private listenKeys(on: boolean): void {
    const win = this.doc.defaultView;
    if (!win) return;
    if (on) win.addEventListener('keydown', this.onKey, true);
    else win.removeEventListener('keydown', this.onKey, true);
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

  /** 자리와 크기의 CSS 변수를 씁니다. 계산은 stageVars가 합니다. */
  private applySize(): void {
    const vars = stageVars(this.layout, this.grown);
    for (const [name, value] of Object.entries(vars.host)) this.host.style.setProperty(name, value);
    for (const [name, value] of Object.entries(vars.root)) this.root.style.setProperty(name, value);
    this.root.dataset.grown = String(this.grown);
    this.say.cueRoom = vars.cueRoom;
  }

  /** 같은 굴림을 두 번 띄우지 않게 거르고, 안내를 걷고 판 테두리를 맞춘 뒤 결과 표시에 넘깁니다. */
  private showResult(roll: StageRoll, fresh: boolean): void {
    if (this.shownId === roll.id) return;
    this.shownId = roll.id;
    this.notice.clearHint();
    this.applyMark();
    this.result.show(roll, { fresh, full: this.full });
  }
}

/** 판에 넘기는 굴림. 성공 쪽이면 테두리 선이, 실패 쪽이면 천이 짧게 반응합니다. 대성공과 대실패는 등급으로 따로 큰 연출이 있습니다. */
function tableRoll(roll: StageRoll, withTone: boolean): TableRoll {
  return {
    faces: roll.faces,
    chosen: roll.chosen,
    sides: roll.sides,
    foeChosen: roll.foeChosen,
    grade: roll.answerId,
    ...(withTone ? { tone: toneOf(tierOf(roll.answerId)) } : {}),
  };
}
