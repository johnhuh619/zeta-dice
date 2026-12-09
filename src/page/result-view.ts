import { answerById } from '../core/dice';
import { outcomeFx, tierOf, toneOf } from '../core/outcome';
import type { StageRoll } from '../contract/stage-dto';
import type { DiceSound } from '../stage3d/main';
import { retrigger } from '../ui/motion';

/** 결과를 띄우는 순간의 사정. fresh는 방금 멎은 굴림(반응과 소리를 냄), full은 전체 화면입니다. */
export interface ResultContext {
  fresh: boolean;
  full: boolean;
}

/**
 * 결과 표시를 갈아 끼우는 자리입니다. 겉 클래스(MarginStageView)는 같은 굴림을 두 번 띄우지 않게 거른 뒤 show를 부르고,
 * 결과를 걷을 때 clear를 부릅니다. 글, 화면 반응, 결과 소리는 모두 이 안에서 정합니다.
 * 지금 구현은 CaptionResult 하나이고, 테마별 결과 모양(예: 세로 판정 카드)을 붙일 때 구현을 하나 더 둡니다.
 */
export interface ResultPresenter {
  show(roll: StageRoll, ctx: ResultContext): void;
  clear(): void;
}

/** 결과 표시가 쓰는 판의 요소와 장치 */
export interface ResultParts {
  doc: Document;
  root: HTMLElement;
  board: HTMLElement;
  flash: HTMLElement;
  caption: HTMLElement;
  meNum: HTMLElement;
  vs: HTMLElement;
  word: HTMLElement;
  foeNums: HTMLElement[];
  sound: DiceSound;
  announce(text: string): void;
}

/**
 * 지금의 결과 표시입니다. .caption 요소 하나가 여백에서는 결과 글자, 전체 화면에서는 결과 명판이 됩니다(모양은 CSS가 바꿉니다).
 * 맞굴림이면 상대의 눈을 상대 그림 가까이에 둡니다. 방금 멎은 굴림이면 번쩍임, 흔들기, 결과 소리를 냅니다.
 */
export class CaptionResult implements ResultPresenter {
  constructor(private readonly parts: ResultParts) {}

  show(roll: StageRoll, { fresh, full }: ResultContext): void {
    const { doc, root, board, flash, caption, meNum, vs, word, foeNums, sound } = this.parts;
    const answer = answerById(roll.answerId);
    const duel = roll.foeFinal !== null;
    // 내 눈을 크게, 등급 이름을 그 아래에 적습니다. 맞굴림이면 상대의 눈은 상대 그림 가까이에 크게 둡니다.
    meNum.textContent = String(roll.final);
    vs.textContent = duel ? '상대 ' + roll.foeFinal + ' · ' : '';
    // 등급 이름은 한 글자씩 감쌉니다. 전체 화면에서 글자마다 조금씩 기울고 크기를 달리합니다. 띄어쓰기는 그대로 둡니다.
    word.replaceChildren(
      ...Array.from(answer.name).map((letter) => {
        if (letter === ' ') return doc.createTextNode(' ');
        const span = doc.createElement('span');
        span.className = 'lt';
        span.textContent = letter;
        return span;
      }),
    );
    for (const num of foeNums) {
      num.textContent = duel ? String(roll.foeFinal) : '';
      num.hidden = !duel;
      if (duel && fresh) retrigger(num, 'fresh', 'true');
    }
    const said = resultText(roll);
    caption.title = said;
    caption.setAttribute('aria-label', said);
    caption.dataset.tier = roll.answerId;
    caption.hidden = false;
    if (!fresh) {
      delete caption.dataset.fresh;
      return;
    }
    retrigger(caption, 'fresh', 'true');
    this.parts.announce(said);
    const tier = tierOf(roll.answerId);
    if (full) {
      // 전체 화면에서는 성패가 한눈에 느껴지게 화면 전체가 반응합니다. 성공 쪽은 밝게 번쩍이고, 실패 쪽은 어두워지며 흔들립니다.
      retrigger(root, 'vfx', tier);
      sound.accent(toneOf(tier));
    }
    // 대성공과 대실패의 소리와 빛은 눈이 아니라 등급으로 정합니다. 맞굴림에서는 12가 나와도 대성공이 아닐 수 있습니다.
    const fx = outcomeFx(tier);
    sound.settle(fx);
    if (fx === 'crit') retrigger(flash, 'kind', 'crit');
    if (fx === 'fumble') {
      retrigger(flash, 'kind', 'fumble');
      if (!full) retrigger(board, 'nudge', 'true');
    }
  }

  clear(): void {
    const { root, caption, foeNums } = this.parts;
    caption.hidden = true;
    for (const num of foeNums) num.hidden = true;
    delete root.dataset.vfx;
  }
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
