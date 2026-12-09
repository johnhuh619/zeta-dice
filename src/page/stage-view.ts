import { answerById } from '../core/dice';
import { MAX_LUCK } from '../core/dice-table';
import { ENCOUNTER_COPY, type EncounterKind } from '../core/encounter-kinds';
import { CAST_MAX, type CanRoll, type CastMember, type DieSide, type JourneyDot, type StageRoll, type StageScene, type StageState } from '../contract/stage-dto';
import type { ThemeId } from '../core/theme';
import { stripVerdicts } from '../core/verdict';
import { closeIcon, luckPip } from '../frame/icons';
import { createShadowHost } from '../frame/shadow';
import type { DiceSound, TableMark, TableRoll, TableStage } from '../stage3d/main';
import type { StageView } from './stage-controller';
import { fillPlate } from './encounter-plate';
import { curseIcon, journeyDot, soundIcon } from './stage-icons';
import { FULL_HEADROOM, PAD, cueRoom, fullLayoutFor, type StageLayout } from './stage-layout';
import type { StageLib } from './stage-loader';
import { ENC_GLOW_MS, ENC_STAMP_AT_MS, ENC_STAMP_MS, STAGE_CSS, WIPE_BANDS, WIPE_IN_MS, WIPE_OUT_MS } from './stage-styles';
import { lookOf, mePortraitFile } from './stage-themes';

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

/** 익스텐션 안의 테마 그림 주소를 돌려줍니다. 파일 이름만 받습니다(예: bg-east.webp). */
export type AssetUrl = (file: string) => string;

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

/** 그림이 없을 때의 사람 윤곽 */
const SILHOUETTE =
  '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" aria-hidden="true">' +
  '<circle cx="12" cy="8.5" r="3.6"/><path d="M4.5 20c.9-3.6 3.9-5.6 7.5-5.6s6.6 2 7.5 5.6"/></svg>';
const card = (name: string, alt: string) =>
  '<figure class="card ' + name + '" data-empty="true"><img alt="' + alt + '" decoding="async">' + SILHOUETTE + '</figure>';
/** 전체 화면의 인물 패널. 편의 색 테두리(edge) 안에 그림을 비스듬히 잘라 넣습니다. */
const panel = (side: 'foe' | 'me') => '<div class="panel ' + side + '-p"><div class="edge"></div>' + card(side + '-f', '') + '</div>';
/** 판 틀의 모서리 장식. 바깥 꺾쇠, 안쪽 짧은 꺾쇠, 마름모 하나입니다. 왼쪽 위 모양을 뒤집어 네 모서리에 씁니다. */
const CORNER_PATH =
  '<path d="M3 40V13Q3 3 13 3H40"/><path d="M9 34V16Q9 9 16 9H34" opacity="0.55"/>' +
  '<path d="M15 10.5L19.5 15L15 19.5L10.5 15Z" fill="currentColor" stroke="none"/><circle cx="40" cy="3" r="1.6" fill="currentColor" stroke="none"/>' +
  '<circle cx="3" cy="40" r="1.6" fill="currentColor" stroke="none"/>';
const corners = (width: number) =>
  ['tl', 'tr', 'bl', 'br'].map((at) => '<svg class="' + at + '" viewBox="0 0 44 44" fill="none" stroke="currentColor" stroke-width="' + width + '" stroke-linecap="round" aria-hidden="true">' + CORNER_PATH + '</svg>').join('');
const FRAME = '<div class="frame">' + corners(1.4) + '</div>';
/** 여백의 판 네 모서리에 켜지는 인카운터의 장식. 판 틀과 같은 꺾쇠를 작게, 선은 조금 굵게 씁니다. */
const AURA = '<div class="aura" aria-hidden="true">' + corners(2.6) + '</div>';

/** 누르지 않고 키만 누른 것으로 보지 않는 키 */
const MODIFIERS = new Set(['Shift', 'Control', 'Alt', 'Meta', 'CapsLock']);

/*
 * 전체 화면의 도입. 전체 화면이 열리면 사선 띠가 화면을 덮었다 걷히며(0.38초) 필름 띠와 두 인물 패널이 들어오고,
 * 1) 상대의 말풍선이 열려 상대의 말이 한 글자씩 써지고, 2) 내 말풍선이 열려 내 시도가 같은 방식으로 더 빠르게 써지고,
 * 3) 내 말풍선이 보낸 것처럼 한 번 빛나고, 4) 잠깐 쉰 뒤에 주사위를 던집니다.
 * 말이 없으면 그 단계를 건너뜁니다. 둘 다 없으면 도입 없이 바로 던집니다.
 * 다 합쳐 2.2초 안쪽입니다(상대의 말과 내 시도가 모두 길 때 2.18초). 전환이 0.16초 늘어난 만큼 글을 쓰는 시간의 끝을 줄였습니다.
 */
/** 전체 화면이 열린 뒤 상대의 말풍선이 열리기까지. 전환 띠가 위쪽부터 걷히고 상대 패널이 먼저 내려앉습니다. */
export const SAY_OPEN_MS = 360;
/** 말풍선이 열리고 첫 글자가 써지기까지 */
export const TYPE_START_MS = 100;
/** 상대의 말: 한 글자에 드는 시간과 말 전체를 쓰는 시간의 범위. 짧은 말도 0.3초는 걸리고, 긴 말도 0.58초 안에 다 써집니다. */
export const TYPE_STEP_MS = 42;
export const TYPE_MIN_MS = 300;
export const TYPE_MAX_MS = 580;
/** 상대의 말을 다 쓴 뒤 내 말풍선이 열리기까지 */
export const TYPE_BEAT_MS = 100;
/** 상대의 말이 없을 때 내 말풍선이 열리는 때. 전환이 끝나고 내 패널이 다 올라온 뒤입니다. */
export const ME_ALONE_MS = 420;
/** 내 말풍선이 열리고 첫 글자가 써지기까지. 말풍선이 밀려 들어오는 동안 쓰기 시작합니다. */
export const ME_TYPE_START_MS = 80;
/**
 * 내 시도: 한 글자에 드는 시간과 전체 시간의 범위. 내가 방금 쓴 글이라 읽히기보다 보내지는 느낌을 주면 되므로 상대의 말보다 빠릅니다.
 * 시도는 120자까지 오므로, 길면 한 글자 간격을 줄여 0.48초 안에 다 써지게 합니다.
 */
export const ME_TYPE_STEP_MS = 24;
export const ME_TYPE_MIN_MS = 240;
export const ME_TYPE_MAX_MS = 480;
/** 내 시도를 다 쓴 뒤 말풍선이 한 번 빛나는 시간 */
export const ME_FLASH_MS = 280;
/** 빛남이 끝나고 주사위를 던지기까지 쉬는 시간. 주사위는 그동안 떠서 돕니다. */
export const THROW_REST_MS = 200;

/**
 * 인카운터에서 시작한 굴림의 도입. 전환 띠가 걷힐 때 종류 명판이 찍혔다 비켜나므로(stage-styles.ts의 ENC_STAMP_AT_MS, ENC_STAMP_MS)
 * 상대의 말풍선은 명판이 비켜나는 동안 열립니다. 그만큼 늦어진 시간은 글을 쓰는 시간의 끝과 쉬는 시간에서 덜어
 * 가장 길 때도 2.18초로 평소와 같게 둡니다.
 */
export const ENC_SAY_OPEN_MS = 620;
export const ENC_TYPE_MAX_MS = 480;
export const ENC_TYPE_BEAT_MS = 80;
export const ENC_ME_TYPE_MAX_MS = 420;
export const ENC_THROW_REST_MS = 120;

/**
 * 위 필름 띠의 조연 줄이 제타의 광고나 안내 창에 가리지 않게 하는 값(fitCues).
 * 줄은 가린 것보다 CUE_CLEAR만큼 앞에서 끝나고, 남는 폭이 CUE_MIN_WIDTH보다 좁으면 줄을 두지 않습니다
 * (작은 얼굴, 이름표, 말 몇 글자가 드는 폭). 가린 곳은 줄의 높이에서 CUE_PROBE_STEP 간격으로 짚어 찾습니다.
 */
export const CUE_CLEAR = 12;
export const CUE_MIN_WIDTH = 150;
const CUE_PROBE_STEP = 8;

/** 상대의 말을 글자 수에 맞춰 쓰는 시간 */
export function typeMs(count: number, max = TYPE_MAX_MS): number {
  return Math.min(max, Math.max(TYPE_MIN_MS, count * TYPE_STEP_MS));
}

/** 내 시도를 글자 수에 맞춰 쓰는 시간 */
export function meTypeMs(count: number, max = ME_TYPE_MAX_MS): number {
  return Math.min(max, Math.max(ME_TYPE_MIN_MS, count * ME_TYPE_STEP_MS));
}

/**
 * 오른쪽 여백의 주사위 판과 전체 화면을 그립니다. 무엇을 언제 할지는 StageController가 정하고,
 * 이 파일은 판의 자리와 크기, 장면(배경, 인물 그림, 말풍선), 운과 여정 줄, 결과 글자, 소리를 맡습니다.
 * 판 위의 주사위와 굴림은 3D 묶음(src/stage3d/table-stage.ts)이 그립니다.
 *
 * 화면에 넣는 글(상대의 말, 내 시도, 상대 그림의 주소)은 모두 textContent와 속성으로만 넣습니다. HTML로 넣지 않습니다.
 */
export class MarginStageView implements StageView {
  readonly host: HTMLElement;
  private readonly doc: Document;
  private readonly root: HTMLElement;
  private readonly board: HTMLElement;
  private readonly flash: HTMLElement;
  private readonly caption: HTMLElement;
  private readonly meNum: HTMLElement;
  private readonly vs: HTMLElement;
  private readonly word: HTMLElement;
  private readonly foeNums: HTMLElement[];
  private readonly tall: HTMLElement;
  private readonly wide: HTMLElement;
  private readonly foeCards: HTMLElement[];
  private readonly meCard: HTMLElement;
  private readonly foeSay: HTMLElement;
  private readonly meSay: HTMLElement;
  /** 위 필름 띠 안의 조연 줄들과, 우측에서 상대 그림 곁에 겹쳐 놓는 조연의 얼굴들 */
  private readonly cues: HTMLElement;
  private readonly castFaces: HTMLElement;
  /** 지금 위 필름 띠에 놓을 수 있는 조연 줄의 수. 창 높이로 정합니다. */
  private cueRoom = 2;
  private castKey = '';
  /** 화면 낭독기에 줄 상대의 말. 인물이 여럿이면 이름을 붙여 말한 순서대로 잇습니다. */
  private foeSpoken = '';
  private readonly hintLine: HTMLElement;
  private readonly coachLine: HTMLElement;
  private readonly encounterChip: HTMLElement;
  private readonly encounterTag: HTMLElement;
  private readonly stamp: HTMLElement;
  private readonly pad: HTMLButtonElement;
  private readonly luck: HTMLButtonElement;
  private readonly curse: HTMLElement;
  private readonly soundButton: HTMLButtonElement;
  private readonly journey: HTMLElement;
  private readonly live: HTMLElement;
  private readonly sound: DiceSound;
  private readonly table: TableStage;
  private readonly assetUrl: AssetUrl;
  private layout: StageLayout;
  private grown = false;
  private full = false;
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
  /** 지금 판에 입힌 테마와 그림. undefined는 아직 정하지 않음입니다. */
  private theme: ThemeId | undefined;
  private foePortrait: string | null | undefined;
  private mePortrait: string | undefined;
  private readonly handlers: StageHandlers;
  /** 상대의 말과 내 시도를 한 글자씩 감싼 것. 도입에서 차례로 드러냅니다. */
  private typing: HTMLElement[] = [];
  private meTyping: HTMLElement[] = [];
  private introTimers: ReturnType<typeof setTimeout>[] = [];
  private wipeTimer: ReturnType<typeof setTimeout> | undefined;
  /** 이번 굴림을 연 인카운터의 종류. 없으면 null입니다. */
  private rollKind: EncounterKind | null = null;
  private rollKindTimer: ReturnType<typeof setTimeout> | undefined;
  private readonly onKey = (event: KeyboardEvent) => {
    if (event.repeat || MODIFIERS.has(event.key)) return;
    // 판(누르는 자리)에서 누른 스페이스와 엔터는 판이 받습니다.
    if (event.composedPath().includes(this.pad)) return;
    this.handlers.dismiss();
  };

  constructor(doc: Document, lib: StageLib, layout: StageLayout, handlers: StageHandlers, assetUrl: AssetUrl) {
    this.doc = doc;
    this.layout = layout;
    this.handlers = handlers;
    this.assetUrl = assetUrl;
    this.sound = lib.createDiceSound();
    this.host = createShadowHost(doc, STAGE_HOST, STAGE_CSS);
    this.host.dataset.on = 'false';
    this.host.dataset.full = 'false';
    const shadow = this.host.shadowRoot as ShadowRoot;
    this.root = doc.createElement('div');
    this.root.className = 'root';
    this.root.innerHTML =
      '<div class="backdrop tall" aria-hidden="true"></div>' +
      '<div class="scene-m" aria-hidden="true">' + card('foe-m', '') + '<div class="cast-m"></div><p class="foe-num m" hidden></p></div>' +
      '<div class="full" aria-hidden="true"><div class="backdrop wide"></div><div class="light"></div>' + FRAME +
      '<i class="bar top"><span class="cues"></span></i><i class="bar bottom"></i>' +
      panel('foe') + '<div class="say foe-say" hidden><p></p></div>' +
      panel('me') + '<div class="say me-say" hidden><p></p></div>' +
      '<p class="enc-stamp"></p><div class="vfx"></div><p class="foe-num f" hidden></p></div>' +
      '<div class="flash" aria-hidden="true"></div>' +
      AURA +
      '<p class="caption" hidden><b></b><span class="word"><i class="vs"></i><i class="layer" aria-hidden="true"></i><span></span></span></p>' +
      '<p class="hint" hidden></p>' +
      '<p class="coach" hidden>눌러서 굴리기</p>' +
      '<p class="enc" hidden><span class="tag"></span><span class="note" aria-hidden="true">굴려 볼까요?</span>' +
      '<button type="button" class="enc-skip" aria-label="이번 인카운터 넘기기" title="넘기기">' + closeIcon() + '</button></p>' +
      '<div class="board"><div class="stage"></div></div>' +
      '<button type="button" class="pad" aria-label="주사위 굴리기. 누를 때마다 다시 돌고, 멈추면 눈이 나와요"></button>' +
      '<div class="hud"><div class="row">' +
      '<button type="button" class="luck" aria-pressed="false"></button>' +
      '<span class="curse" role="img" hidden>' + curseIcon() + '</span>' +
      '<button type="button" class="sound" aria-pressed="true"></button></div>' +
      '<div class="journey" role="img"></div></div>' +
      '<div class="sr" role="status" aria-live="polite"></div>' +
      '<div class="wipe" aria-hidden="true">' + '<i></i>'.repeat(WIPE_BANDS) + '</div>';
    shadow.append(this.root);
    const find = <T extends HTMLElement>(selector: string) => this.root.querySelector(selector) as T;
    this.board = find('.board');
    this.flash = find('.flash');
    this.caption = find('.caption');
    this.meNum = find('.caption b');
    this.vs = find('.caption .vs');
    this.word = find('.caption .word > span');
    this.foeNums = [find('.foe-num.m'), find('.foe-num.f')];
    this.tall = find('.backdrop.tall');
    this.wide = find('.backdrop.wide');
    this.foeCards = [find('.foe-m'), find('.foe-f')];
    this.meCard = find('.me-f');
    this.foeSay = find('.foe-say');
    this.meSay = find('.me-say');
    this.cues = find('.cues');
    this.castFaces = find('.cast-m');
    this.hintLine = find('.hint');
    this.coachLine = find('.coach');
    this.encounterChip = find('.enc');
    this.encounterTag = find('.enc .tag');
    this.stamp = find('.enc-stamp');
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
    const resized = layout.grown !== this.layout.grown || this.full;
    this.layout = layout;
    this.applySize();
    if (resized) this.table.resize();
    this.fitCues();
  }

  remove(): void {
    clearTimeout(this.hintTimer);
    clearTimeout(this.wipeTimer);
    clearTimeout(this.rollKindTimer);
    this.stopIntro();
    this.listenKeys(false);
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
    this.coach = on;
    this.syncCoach();
  }

  /* ---------- StageController가 부르는 것 ---------- */

  setLineup(sides: DieSide[]): void {
    this.table.setLineup(sides.length > 0 ? sides : ['me']);
  }

  setGrown(grown: boolean): void {
    if (grown === this.grown) return;
    this.grown = grown;
    this.applySize();
    this.syncCoach();
  }

  setFull(full: boolean): void {
    if (full === this.full) return;
    this.full = full;
    this.stopIntro();
    delete this.root.dataset.vfx;
    // 닫히는 전환 띠는 테마의 색입니다. 인카운터의 색은 여는 때에만 씁니다.
    if (!full) this.encounterRoll(null);
    // 사선 띠의 전환: 열릴 때는 띠가 덮었다 걷히고, 닫힐 때는 덮인 채로 시작해 걷히기만 합니다. 장면은 띠가 덮은 동안 바뀝니다.
    clearTimeout(this.wipeTimer);
    retrigger(this.root, 'wipe', full ? 'in' : 'out');
    this.wipeTimer = setTimeout(() => delete this.root.dataset.wipe, (full ? WIPE_IN_MS : WIPE_OUT_MS) + 40);
    if (full) {
      // 말풍선은 띄우는 순간의 글로 채우고, 떠 있는 동안에는 바꾸지 않습니다. 지문이 붙어 글이 바뀌어도 흔들리지 않습니다.
      this.fillSays(this.state?.scene ?? null);
    } else {
      // 닫힐 때는 판이 원래 자리로 미끄러져 돌아가지 않고 바로 놓입니다.
      this.root.dataset.snap = 'true';
    }
    this.root.dataset.full = String(full);
    this.host.dataset.full = String(full);
    this.applySize();
    this.table.setView(full ? 'full' : 'margin', full ? FULL_HEADROOM : 0);
    this.table.resize();
    this.fitCues();
    this.listenKeys(full);
    this.syncCoach();
    this.handlers.fullChanged?.(full);
    if (!full) {
      void this.root.offsetWidth;
      const win = this.doc.defaultView;
      const later = (fn: () => void) => (win?.requestAnimationFrame ? win.requestAnimationFrame(fn) : setTimeout(fn, 16));
      later(() => later(() => !this.full && delete this.root.dataset.snap));
    }
  }

  kick(combo: number): void {
    this.clearHint();
    this.table.kick();
    this.sound.chatter(combo);
  }

  encounterRoll(kind: EncounterKind | null): void {
    clearTimeout(this.rollKindTimer);
    this.rollKind = kind;
    if (!kind) {
      delete this.root.dataset.rollEnc;
      return;
    }
    fillPlate(this.stamp, kind);
    // 와이드에서는 전환 띠와 명판이, 우측에서는 판 모서리의 장식이 이 속성을 보고 한 번 움직입니다. 다 끝나면 걷습니다.
    retrigger(this.root, 'rollEnc', kind);
    this.rollKindTimer = setTimeout(() => delete this.root.dataset.rollEnc, Math.max(ENC_GLOW_MS, ENC_STAMP_AT_MS + ENC_STAMP_MS) + 60);
  }

  intro(): number {
    if (!this.full) return 0;
    // 인카운터에서 시작한 굴림이면 종류 명판이 비켜난 뒤에 말풍선을 열고, 늦어진 만큼 글 쓰는 시간을 줄입니다.
    const enc = this.rollKind !== null;
    const sayOpen = enc ? ENC_SAY_OPEN_MS : SAY_OPEN_MS;
    const later = (ms: number, fn: () => void) => this.introTimers.push(setTimeout(fn, ms));
    /** 글자들을 start부터 total에 걸쳐 앞에서부터 차례로 드러냅니다. */
    const typeOut = (chars: HTMLElement[], start: number, total: number) => {
      const step = total / chars.length;
      chars.forEach((ch, i) => later(start + Math.round(i * step), () => (ch.dataset.on = 'true')));
    };
    const chars = this.typing;
    let at = enc ? ENC_SAY_OPEN_MS : ME_ALONE_MS;
    if (chars.length > 0) {
      // 상대의 말풍선이 열리고 말이 한 글자씩 써집니다. 화면 낭독기에는 다 쓴 말을 한 번에 줍니다.
      later(sayOpen, () => {
        this.foeSay.dataset.stage = 'open';
        this.live.textContent = this.foeSpoken;
      });
      const total = typeMs(chars.length, enc ? ENC_TYPE_MAX_MS : TYPE_MAX_MS);
      typeOut(chars, sayOpen + TYPE_START_MS, total);
      at = sayOpen + TYPE_START_MS + total + (enc ? ENC_TYPE_BEAT_MS : TYPE_BEAT_MS);
    }
    const mine = this.meTyping;
    if (mine.length > 0) {
      // 그다음 내 말풍선이 열리고 내 시도가 같은 방식으로 써진 뒤, 보낸 것처럼 한 번 빛납니다.
      later(at, () => (this.meSay.dataset.stage = 'open'));
      const total = meTypeMs(mine.length, enc ? ENC_ME_TYPE_MAX_MS : ME_TYPE_MAX_MS);
      typeOut(mine, at + ME_TYPE_START_MS, total);
      at += ME_TYPE_START_MS + total;
      later(at, () => retrigger(this.meSay, 'flash', 'true'));
      at += ME_FLASH_MS;
    } else if (chars.length === 0) {
      // 말이 없어도 인카운터의 명판이 다 비켜난 뒤에 던집니다.
      return enc ? ENC_STAMP_AT_MS + ENC_STAMP_MS : 0;
    }
    return at + (enc ? ENC_THROW_REST_MS : THROW_REST_MS);
  }

  endIntro(): void {
    this.stopIntro();
    if (this.typing.length > 0) this.foeSay.dataset.stage = 'open';
    if (this.meTyping.length > 0) this.meSay.dataset.stage = 'open';
    for (const ch of [...this.typing, ...this.meTyping]) ch.dataset.on = 'true';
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
    this.caption.hidden = true;
    for (const num of this.foeNums) num.hidden = true;
    delete this.root.dataset.vfx;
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
    this.renderScene(state.scene);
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
      ? '건 운이 액운을 씻어요. 내 주사위와 상대 주사위를 하나씩만 굴려요.'
      : '액운이 붙었어요. 상대가 주사위를 하나 더 굴려 높은 눈을 써요. 이 굴림의 메시지를 보내면 사라져요.';
    this.curse.setAttribute('aria-label', this.curse.title);

    // 점의 설명은 숫자와 등급 이름뿐이라 HTML로 넣어도 됩니다. 맞굴림이면 "상대 5 : 나 9 성공"처럼 두 눈을 적습니다.
    this.journey.innerHTML = state.journey
      .map((dot) => '<span title="' + dotText(dot) + '">' + journeyDot(dot.answerId) + '</span>')
      .join('');
    this.journey.setAttribute(
      'aria-label',
      state.journey.length ? '이 방의 지난 판정: ' + state.journey.map(dotText).join(', ') : '이 방에서 아직 굴리지 않았어요',
    );
  }

  /* ---------- 안에서 쓰는 것 ---------- */

  /**
   * 테마(배경 그림, 판의 재질, 강조색)와 두 인물 그림을 맞춥니다. 바뀐 것만 고칩니다.
   * 그림은 판을 그리는 동안에만 읽고, 쉬는 동안에는 보이지 않을 뿐 미리 읽어 두어 장면이 바로 떠오르게 합니다.
   */
  private renderScene(scene: StageScene): void {
    const look = lookOf(scene.theme);
    const theme = (look === lookOf('default') ? 'default' : scene.theme) as ThemeId;
    if (theme !== this.theme) {
      this.theme = theme;
      this.root.dataset.theme = theme;
      this.root.dataset.bright = String(look.bright);
      this.root.style.setProperty('--accent', look.accent);
      this.root.style.setProperty('--frame', look.frame);
      this.root.style.setProperty('--fail', look.fail);
      this.tall.style.backgroundImage = look.tall ? cssUrl(this.assetUrl(look.tall)) : '';
      this.wide.style.backgroundImage = look.wide ? cssUrl(this.assetUrl(look.wide)) : '';
      this.table.setTheme(theme, this.assetUrl);
    }
    const foe = safePortrait(scene.foe.portrait);
    if (foe !== this.foePortrait) {
      this.foePortrait = foe;
      for (const each of this.foeCards) setPortrait(each, foe);
    }
    const me = this.assetUrl(mePortraitFile(scene.me.portrait));
    if (me !== this.mePortrait) {
      this.mePortrait = me;
      setPortrait(this.meCard, me);
    }
    // 우측에서는 조연의 얼굴을 상대 그림의 왼쪽 아래에 작게 겹쳐 둡니다. 말한 순서대로 왼쪽부터입니다.
    const { others } = castOf(scene.foe);
    const key = JSON.stringify(others.map((member) => [member.name, member.portrait]));
    if (key !== this.castKey) {
      this.castKey = key;
      this.castFaces.replaceChildren(
        ...others.map((member) => {
          const face = castFace(this.doc, member);
          face.title = member.name ?? '';
          return face;
        }),
      );
    }
  }

  /**
   * 전체 화면의 두 말풍선을 채웁니다. 글이 없으면 말풍선을 두지 않습니다.
   * 두 말 모두 도입에서 한 글자씩 써집니다. 다 쓴 글로 말풍선의 크기와 줄바꿈을 먼저 잡아 두고 말풍선과 글자만 감춰 둡니다.
   *
   * 인물이 여럿이면 말풍선의 말은 주인공의 것이고 맨 앞에 이름표가 붙습니다(이름표는 써지지 않고 말풍선과 함께 보입니다).
   * 조연의 말은 위 필름 띠 안에 한 줄씩 놓입니다(cues). 서술만 있는 턴이면 말풍선의 글을 기울여 서술로 보입니다.
   */
  private fillSays(scene: StageScene | null): void {
    const foeLine = this.foeSay.firstElementChild as HTMLElement;
    const line = scene?.foe.line ?? '';
    this.foeSay.hidden = !fillSay(foeLine, line);
    this.typing = this.foeSay.hidden ? [] : splitChars(foeLine);
    if (this.typing.length > 0) this.foeSay.dataset.stage = 'wait';
    else delete this.foeSay.dataset.stage;
    const { lead, others, narrated } = castOf(scene?.foe);
    const cues = this.foeSay.hidden ? [] : others.slice(-this.cueRoom);
    if (narrated) this.foeSay.dataset.kind = 'narration';
    else delete this.foeSay.dataset.kind;
    const said = (foeLine.textContent ?? '').trim();
    const named = (name: string | null | undefined, text: string) => (name ? name + ': ' : '') + text;
    this.foeSpoken =
      cues.length > 0
        ? '상대의 말. ' + [...cues.map((member) => named(member.name, member.line ?? '')), named(lead?.name, said)].join(' ')
        : '상대의 말: ' + said;
    if (cues.length > 0 && lead?.name) foeLine.prepend(nameTag(this.doc, lead.name));
    this.cues.replaceChildren(...cues.map((member, i) => cueRow(this.doc, member, i)));
    delete this.meSay.dataset.flash;
    // 시도에 이미 지문이 붙어 있으면 걷어 내고 유저가 쓴 글만 보여 줍니다.
    const meLine = this.meSay.firstElementChild as HTMLElement;
    this.meSay.hidden = !fillSay(meLine, stripVerdicts(scene?.me.attempt ?? ''));
    this.meTyping = this.meSay.hidden ? [] : splitChars(meLine);
    if (this.meTyping.length > 0) this.meSay.dataset.stage = 'wait';
    else delete this.meSay.dataset.stage;
  }

  /**
   * 제타의 광고나 안내 창은 판보다 위에 있어서(판의 z-index를 올리지 않습니다) 위 필름 띠의 가운데를 덮을 수 있습니다.
   * 조연 줄이 그 밑으로 들어가 읽히지 않는 일이 없게, 줄마다 그 높이에서 왼쪽부터 짚어 판이 아닌 것이 처음 나오는 자리를 찾고
   * 줄들을 그 앞에서 끝냅니다(넘치는 말은 말줄임표). 전체 화면에서는 판의 누르는 자리가 창 전체를 덮으므로,
   * 짚은 자리의 맨 위가 판이 아니면 무언가 판을 가린 것입니다. 남는 폭이 좁으면 줄을 두지 않고, 주인공 말풍선의 이름표는 그대로 둡니다.
   * 실제 제타에서 맨 위의 광고 띠가 필름 띠 가운데를 덮는 것을 보고 넣었습니다(2026-12-09).
   */
  private fitCues(): void {
    const box = this.cues;
    box.style.removeProperty('right');
    delete box.dataset.cramped;
    const rows = [...box.children] as HTMLElement[];
    if (!this.full || rows.length === 0) return;
    const area = box.getBoundingClientRect();
    // 위 띠는 화면 위에서 내려오며 들어옵니다(bar-top). 열린 순간에는 아직 화면 밖에 있으므로, 띠가 다 내려온 자리에서 짚습니다.
    const bar = box.parentElement as HTMLElement;
    const lift = bar.getBoundingClientRect().top - this.root.getBoundingClientRect().top;
    let limit = area.right;
    for (const row of rows) {
      const rect = row.getBoundingClientRect();
      const y = rect.top - lift + rect.height / 2;
      for (let x = area.left + 1; x < limit; x += CUE_PROBE_STEP) {
        const hit = this.doc.elementFromPoint(x, y);
        if (hit && hit !== this.host) {
          limit = x;
          break;
        }
      }
    }
    if (limit >= area.right) return;
    if (limit - CUE_CLEAR - area.left < CUE_MIN_WIDTH) {
      box.dataset.cramped = 'true';
      return;
    }
    box.style.right = 'calc(var(--px) + ' + Math.ceil(area.right - limit + CUE_CLEAR) + 'px)';
  }

  private stopIntro(): void {
    for (const timer of this.introTimers) clearTimeout(timer);
    this.introTimers = [];
  }

  private listenKeys(on: boolean): void {
    const win = this.doc.defaultView;
    if (!win) return;
    if (on) win.addEventListener('keydown', this.onKey, true);
    else win.removeEventListener('keydown', this.onKey, true);
  }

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
    this.coachLine.hidden = !(this.coach && this.state?.can === 'ok' && !this.grown && !this.full && this.hintLine.hidden && !encounter);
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
    this.encounterChip.dataset.fx = String(encounter.fx);
    fillPlate(this.encounterTag, encounter.kind);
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
    const left = this.grown ? layout.grownLeft : PAD;
    this.host.style.setProperty('--left', layout.left + 'px');
    const style = this.root.style;
    style.setProperty('--full', layout.grown + 'px');
    style.setProperty('--w', width + 'px');
    style.setProperty('--k', String(width / layout.grown));
    style.setProperty('--pad-w', layout.rest + 'px');
    style.setProperty('--bx', left + 'px');
    style.setProperty('--gx', layout.grownLeft + 'px');
    style.setProperty('--card', layout.card + 'px');
    style.setProperty('--cap-x', left + width - 4 + 'px');
    this.root.dataset.grown = String(this.grown);
    // 전체 화면의 자리는 창 전체에서 잽니다. 여백의 왼쪽 끝과 폭을 더하면 창의 폭입니다.
    const full = fullLayoutFor({ width: layout.left + layout.width, height: layout.height });
    style.setProperty('--vw', full.width + 'px');
    style.setProperty('--bar', full.bar + 'px');
    style.setProperty('--pw', full.panel.width + 'px');
    style.setProperty('--ph', full.panel.height + 'px');
    style.setProperty('--ps', full.panel.slant + 'px');
    style.setProperty('--px', full.panel.edge + 'px');
    style.setProperty('--pt', full.panel.inset + 'px');
    style.setProperty('--fm', full.frame + 'px');
    style.setProperty('--word-fs', full.word + 'px');
    style.setProperty('--fx0', full.table.left + 'px');
    this.cueRoom = cueRoom(full.bar);
    style.setProperty('--fy0', full.table.top + 'px');
    style.setProperty('--fw', full.table.width + 'px');
    style.setProperty('--fh', full.table.height + 'px');
    style.setProperty('--tx0', full.tray.left + 'px');
    style.setProperty('--ty0', full.tray.top + 'px');
    style.setProperty('--tw', full.tray.width + 'px');
    style.setProperty('--th', full.tray.height + 'px');
  }

  private showResult(roll: StageRoll, fresh: boolean): void {
    if (this.shownId === roll.id) return;
    this.shownId = roll.id;
    this.clearHint();
    this.applyMark();
    const answer = answerById(roll.answerId);
    const duel = roll.foeFinal !== null;
    // 내 눈을 크게, 등급 이름을 그 아래에 적습니다. 맞굴림이면 상대의 눈은 상대 그림 가까이에 크게 둡니다.
    this.meNum.textContent = String(roll.final);
    this.vs.textContent = duel ? '상대 ' + roll.foeFinal + ' · ' : '';
    // 등급 이름은 한 글자씩 감쌉니다. 전체 화면에서 글자마다 조금씩 기울고 크기를 달리합니다. 띄어쓰기는 그대로 둡니다.
    this.word.replaceChildren(
      ...Array.from(answer.name).map((letter) => {
        if (letter === ' ') return this.doc.createTextNode(' ');
        const span = this.doc.createElement('span');
        span.className = 'lt';
        span.textContent = letter;
        return span;
      }),
    );
    for (const num of this.foeNums) {
      num.textContent = duel ? String(roll.foeFinal) : '';
      num.hidden = !duel;
      if (duel && fresh) retrigger(num, 'fresh', 'true');
    }
    const said = resultText(roll);
    this.caption.title = said;
    this.caption.setAttribute('aria-label', said);
    this.caption.dataset.tier = roll.answerId;
    this.caption.hidden = false;
    if (!fresh) {
      delete this.caption.dataset.fresh;
      return;
    }
    retrigger(this.caption, 'fresh', 'true');
    this.live.textContent = said;
    const kind = roll.answerId === 'yes-and' ? 'crit' : roll.answerId === 'no-and' ? 'fumble' : roll.answerId.startsWith('yes') ? 'good' : 'bad';
    if (this.full) {
      // 전체 화면에서는 성패가 한눈에 느껴지게 화면 전체가 반응합니다. 성공 쪽은 밝게 번쩍이고, 실패 쪽은 어두워지며 흔들립니다.
      retrigger(this.root, 'vfx', kind);
      this.sound.accent(kind === 'crit' || kind === 'good' ? 'good' : 'bad');
    }
    // 대성공과 대실패의 소리와 빛은 눈이 아니라 등급으로 정합니다. 맞굴림에서는 12가 나와도 대성공이 아닐 수 있습니다.
    this.sound.settle(roll.answerId === 'yes-and' ? 12 : roll.answerId === 'no-and' ? 1 : Math.min(11, Math.max(2, roll.final)));
    if (roll.answerId === 'yes-and') retrigger(this.flash, 'kind', 'crit');
    if (roll.answerId === 'no-and') {
      retrigger(this.flash, 'kind', 'fumble');
      if (!this.full) retrigger(this.board, 'nudge', 'true');
    }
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
    ...(withTone ? { tone: roll.answerId.startsWith('yes') ? ('good' as const) : ('bad' as const) } : {}),
  };
}

/**
 * 결과를 한 문장으로 적습니다. 화면 낭독기와 결과 글자의 설명에 씁니다.
 * 맞굴림이면 "상대 5, 나 9, 성공", 상대가 없는 예전 기록이면 "주사위 9, 성공"입니다. 한쪽에 주사위가 둘이면 두 눈을 덧붙입니다.
 */
export function resultText(roll: StageRoll): string {
  const name = answerById(roll.answerId).name;
  const of = (side: 'foe' | 'me') => roll.faces.filter((_, i) => (roll.sides[i] ?? 'me') === side);
  const mine = of('me');
  if (roll.foeFinal === null) {
    const pair = roll.faces.length > 1 ? ' (주사위 둘: ' + roll.faces.join(', ') + ' 가운데 ' + roll.final + ')' : '';
    return '주사위 ' + roll.final + ', ' + name + pair;
  }
  const foes = of('foe');
  const notes: string[] = [];
  if (foes.length > 1) notes.push('상대 주사위 ' + foes.join(', ') + ' 가운데 ' + roll.foeFinal);
  if (mine.length > 1) notes.push('내 주사위 ' + mine.join(', ') + ' 가운데 ' + roll.final);
  return '상대 ' + roll.foeFinal + ', 나 ' + roll.final + ', ' + name + (notes.length ? ' (' + notes.join(', ') + ')' : '');
}

/**
 * 말풍선 하나를 채웁니다. 별표로 감싼 행동 지문은 별표를 떼고 기울여(em) 넣습니다. 글은 모두 textContent로 넣습니다.
 * 넣을 글이 없으면 false를 돌려줍니다.
 */
export function fillSay(el: HTMLElement, text: string): boolean {
  el.replaceChildren();
  const doc = el.ownerDocument;
  const parts = text.trim().split(/\*([^*]+)\*/);
  parts.forEach((part, i) => {
    const clean = part.replace(/\*/g, '');
    if (!clean.trim()) {
      if (clean && el.childNodes.length) el.append(doc.createTextNode(' '));
      return;
    }
    if (i % 2 === 1) {
      const em = doc.createElement('em');
      em.textContent = clean.trim();
      el.append(em);
    } else {
      el.append(doc.createTextNode(clean));
    }
  });
  return (el.textContent ?? '').trim() !== '';
}

/**
 * 채운 말풍선의 글을 한 글자씩 span으로 감싸 돌려줍니다. 기울인 지문(em) 안의 글자도 감쌉니다.
 * 글자는 CSS로 감춰 두었다가 data-on을 붙여 드러냅니다. 자리는 처음부터 다 쓴 글만큼 차지하므로 써지는 동안 줄바꿈이 흔들리지 않습니다.
 */
export function splitChars(el: HTMLElement): HTMLElement[] {
  const doc = el.ownerDocument;
  const out: HTMLElement[] = [];
  const walk = (node: Node) => {
    for (const child of Array.from(node.childNodes)) {
      if (child.nodeType === 3) {
        const pieces = Array.from(child.textContent ?? '').map((letter) => {
          const span = doc.createElement('span');
          span.className = 'ch';
          span.textContent = letter;
          if (letter.trim()) out.push(span);
          return span;
        });
        child.replaceWith(...pieces);
      } else {
        walk(child);
      }
    }
  };
  walk(el);
  return out;
}

/** 상대 그림의 주소는 http, https, 그림 data 주소만 받습니다(프레임이 읽는 규칙과 같음). 그 밖의 것은 그림이 없는 것으로 봅니다. */
export function safePortrait(url: string | null | undefined): string | null {
  if (!url) return null;
  if (/^data:image\//i.test(url)) return url;
  try {
    const parsed = new URL(url);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:' ? parsed.href : null;
  } catch {
    return null;
  }
}

/** 이름표와 조연의 말에 받는 글자 수. 프레임이 이미 줄여 보내지만, 예전 판이나 잘못된 값에 화면이 밀리지 않게 한 번 더 자릅니다. */
const NAME_CHARS = 24;
const CUE_CHARS = 80;
const clip = (value: unknown, max: number): string | null => {
  if (typeof value !== 'string' || value.trim() === '') return null;
  const letters = Array.from(value.trim());
  return letters.length > max ? letters.slice(0, max).join('') + '…' : letters.join('');
};

/**
 * 장면의 인물 목록을 판에서 쓸 모양으로 고릅니다. 마지막이 주인공(lead)이고, 그 앞이 조연(others, 말한 순서)입니다.
 * 인물 목록이 없으면(예전 프레임, 인물마다 나눠 읽지 못한 턴) 주인공도 조연도 없어 예전처럼 그립니다.
 * narrated는 말한 인물이 없는 턴(서술만 있는 턴)이라 말풍선의 글이 서술이라는 뜻입니다.
 */
export function castOf(foe: StageScene['foe'] | undefined): { lead: CastMember | null; others: CastMember[]; narrated: boolean } {
  if (!foe || !Array.isArray(foe.cast)) return { lead: null, others: [], narrated: false };
  const list = foe.cast
    .filter((member): member is CastMember => typeof member === 'object' && member !== null)
    .slice(-CAST_MAX)
    .map((member) => ({ name: clip(member.name, NAME_CHARS), portrait: safePortrait(member.portrait), line: clip(member.line, CUE_CHARS) }));
  return { lead: list[list.length - 1] ?? null, others: list.slice(0, -1), narrated: list.length === 0 && Boolean(foe.line) };
}

/** 이름표. 인물이 여럿일 때 누가 한 말인지 알려 줍니다. 글은 textContent로 넣습니다. */
function nameTag(doc: Document, name: string): HTMLElement {
  const tag = doc.createElement('b');
  tag.className = 'who';
  tag.textContent = name;
  return tag;
}

/** 조연의 작은 얼굴. 그림이 없거나 읽지 못하면 사람 윤곽입니다. */
function castFace(doc: Document, member: CastMember): HTMLElement {
  const holder = doc.createElement('div');
  holder.innerHTML = card('face', '');
  const face = holder.firstElementChild as HTMLElement;
  setPortrait(face, member.portrait);
  return face;
}

/** 위 필름 띠 안의 조연 한 줄: 작은 얼굴, 이름표, 짧은 말. i는 위에서부터의 차례로, 놓이는 때를 조금씩 늦춥니다. */
function cueRow(doc: Document, member: CastMember, i: number): HTMLElement {
  const row = doc.createElement('p');
  row.className = 'cue';
  row.style.setProperty('--i', String(i));
  const said = doc.createElement('span');
  said.className = 'said';
  said.textContent = member.line ?? '';
  row.append(castFace(doc, member), ...(member.name ? [nameTag(doc, member.name)] : []), said);
  return row;
}

/**
 * 인물 그림을 넣습니다. 다 읽을 때까지와 읽지 못했을 때는 사람 윤곽을 보여 줍니다.
 * 상대 그림은 채팅 프레임(다른 출처) 안의 그림이라 바깥 페이지에서 읽히지 않을 수 있습니다. 그때도 자리는 비지 않습니다.
 */
function setPortrait(figure: HTMLElement, src: string | null): void {
  const img = figure.querySelector('img') as HTMLImageElement;
  figure.dataset.empty = 'true';
  img.onload = null;
  img.onerror = null;
  if (!src) {
    img.removeAttribute('src');
    return;
  }
  img.onload = () => {
    if (img.getAttribute('src') === src) figure.dataset.empty = String(img.naturalWidth === 0);
  };
  img.onerror = () => {
    figure.dataset.empty = 'true';
  };
  img.setAttribute('src', src);
}

function cssUrl(url: string): string {
  return 'url("' + url.replace(/["\\\n]/g, '') + '")';
}

/** 여정 점 하나의 설명 */
function dotText(dot: JourneyDot): string {
  const name = answerById(dot.answerId).name;
  return typeof dot.foeFinal === 'number' ? '상대 ' + dot.foeFinal + ' : 나 ' + dot.final + ' ' + name : dot.final + ' ' + name;
}

function luckTip(state: StageState): string {
  if (state.pending) return '이 판정의 메시지를 보내면 다시 걸 수 있어요.';
  if (state.luck < 1) return '운이 없어요. 아까운 실패나 대성공이 나온 메시지를 보내면 하나 얻어요.';
  if (state.cursed) return state.bet ? '운으로 액운을 씻어요. 눌러서 취소해요.' : '운 하나로 액운을 씻어요.';
  return state.bet
    ? '운을 걸었어요. 내 주사위를 하나 더 굴려 높은 눈을 써요. 눌러서 취소해요.'
    : '운 하나를 걸면 내 주사위를 하나 더 굴려 높은 눈을 써요.';
}

/** 같은 애니메이션을 처음부터 다시 틉니다. */
function retrigger(el: HTMLElement, name: string, value: string): void {
  delete el.dataset[name];
  void el.offsetWidth;
  el.dataset[name] = value;
}
