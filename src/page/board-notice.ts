import { ENCOUNTER_COPY, type EncounterKind } from '../core/encounter-kinds';
import type { CanRoll, StageState } from '../contract/stage-dto';
import { retrigger } from '../ui/motion';
import { fillPlate } from './encounter-plate';
import { ROLL_ENC_CLEAR_MS, isFreshEncounter } from './stage-timing';

/** 굴릴 수 없을 때 판을 누르면 판 위에 잠깐 보이는 한 줄 */
const HINTS: Record<Exclude<CanRoll, 'ok' | 'pending'>, string> = {
  blank: '시도를 먼저 써 주세요',
  blocked: '지금은 입력할 수 없어요',
};
const HINT_MS = 2400;

export interface NoticeRefs {
  hintLine: HTMLElement;
  coachLine: HTMLElement;
  encounterChip: HTMLElement;
  encounterTag: HTMLElement;
  stamp: HTMLElement;
}

/** 판 위 한 줄 자리를 정할 때 보는 겉 클래스의 상태 */
export interface NoticeContext {
  state: StageState | null;
  grown: boolean;
  full: boolean;
}

/**
 * 판 위의 한 줄 자리(누른 자리의 안내, 인카운터 명판, "눌러서 굴리기")와 인카운터의 표시를 맡습니다.
 * 인카운터에서 시작한 굴림의 표시(와이드의 도입 명판과 전환 띠 색, 우측의 모서리 장식)도 여기서 켜고 걷습니다.
 * 화면 낭독기에 줄 말은 announce로 넘깁니다.
 */
export class BoardNotice {
  private hintTimer: ReturnType<typeof setTimeout> | undefined;
  /** 이 브라우저에서 아직 판으로 굴려 본 적이 없으면 "눌러서 굴리기"를 보여 줍니다. */
  private coach = false;
  /** 지금 판에 보여 주고 있는 인카운터의 id */
  private encounterId: string | null = null;
  /** 이번 굴림을 연 인카운터의 종류. 없으면 null입니다. */
  private kind: EncounterKind | null = null;
  private kindTimer: ReturnType<typeof setTimeout> | undefined;

  constructor(
    private readonly root: HTMLElement,
    private readonly refs: NoticeRefs,
    private readonly context: () => NoticeContext,
    private readonly announce: (text: string) => void,
  ) {}

  /** 이번 굴림을 연 인카운터의 종류. 도입의 시간표를 고를 때 씁니다. */
  get rollKind(): EncounterKind | null {
    return this.kind;
  }

  setCoach(on: boolean): void {
    this.coach = on;
    this.sync();
  }

  hint(reason: Exclude<CanRoll, 'ok' | 'pending'>): void {
    clearTimeout(this.hintTimer);
    // 인카운터가 떠 있으면 무엇을 쓰면 좋을지를 그 종류에 맞춰 알려 줍니다.
    const encounter = this.context().state?.encounter;
    const text = reason === 'blank' && encounter ? ENCOUNTER_COPY[encounter.kind].prompt : HINTS[reason];
    const line = this.refs.hintLine;
    line.textContent = text;
    line.hidden = false;
    retrigger(line, 'fresh', 'true');
    this.announce(text);
    this.hintTimer = setTimeout(() => this.clearHint(), HINT_MS);
    this.sync();
  }

  clearHint(): void {
    clearTimeout(this.hintTimer);
    this.refs.hintLine.hidden = true;
    this.sync();
  }

  /**
   * 판 위의 한 줄 자리에는 한 번에 하나만 둡니다. 누른 자리의 안내가 가장 먼저이고, 그다음이 인카운터의 낱말,
   * 마지막이 "눌러서 굴리기"입니다. "눌러서 굴리기"는 굴릴 수 있고 판이 평소 크기일 때만 보입니다.
   */
  sync(): void {
    const { state, grown, full } = this.context();
    const { hintLine, encounterChip, coachLine } = this.refs;
    const encounter = state?.encounter != null;
    encounterChip.hidden = !(encounter && hintLine.hidden);
    coachLine.hidden = !(this.coach && state?.can === 'ok' && !grown && !full && hintLine.hidden && !encounter);
  }

  /**
   * 인카운터가 떠 있는 동안 판 위에 낱말 하나가 놓입니다. 강한 인카운터면 판 둘레에 그 종류의 색이 은은하게 남고,
   * 약한 인카운터면 낱말만 옅게 놓입니다.
   * 여백의 글자는 이 낱말 하나뿐이고, 풀어 쓴 설명은 마우스를 올렸을 때와 화면 낭독기에만 줍니다.
   */
  renderEncounter(state: StageState | null): void {
    const encounter = state?.encounter ?? null;
    if ((encounter?.id ?? null) === this.encounterId) return;
    this.encounterId = encounter?.id ?? null;
    if (!encounter) {
      delete this.root.dataset.enc;
      delete this.root.dataset.encLevel;
      this.sync();
      return;
    }
    const chip = this.refs.encounterChip;
    const copy = ENCOUNTER_COPY[encounter.kind];
    this.root.dataset.enc = encounter.kind;
    this.root.dataset.encLevel = encounter.level;
    chip.dataset.fx = String(encounter.fx);
    fillPlate(this.refs.encounterTag, encounter.kind);
    chip.title = copy.title + ' ' + copy.invite;
    this.sync();
    if (!isFreshEncounter(encounter, Date.now())) return;
    retrigger(chip, 'fresh', 'true');
    this.announce(copy.word + '. ' + copy.title + ' ' + copy.invite);
  }

  /** 이번 굴림을 연 인카운터의 종류를 표시합니다. null이면 걷습니다. */
  encounterRoll(kind: EncounterKind | null): void {
    clearTimeout(this.kindTimer);
    this.kind = kind;
    if (!kind) {
      delete this.root.dataset.rollEnc;
      return;
    }
    fillPlate(this.refs.stamp, kind);
    // 와이드에서는 전환 띠와 명판이, 우측에서는 판 모서리의 장식이 이 속성을 보고 한 번 움직입니다. 다 끝나면 걷습니다.
    retrigger(this.root, 'rollEnc', kind);
    this.kindTimer = setTimeout(() => delete this.root.dataset.rollEnc, ROLL_ENC_CLEAR_MS);
  }

  dispose(): void {
    clearTimeout(this.hintTimer);
    clearTimeout(this.kindTimer);
  }
}
