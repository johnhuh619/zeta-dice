import { answerById } from '../core/dice';
import { MAX_LUCK } from '../core/dice-table';
import type { JourneyDot, StageState } from '../contract/stage-dto';
import { luckPip } from '../ui/icons';
import { journeyDot, soundIcon } from './stage-icons';

export interface HudRefs {
  luck: HTMLButtonElement;
  curse: HTMLElement;
  soundButton: HTMLButtonElement;
  journey: HTMLElement;
}

/** 판 아래의 운 점, 액운 표시, 소리 단추, 여정 줄과 그 설명 글을 그립니다. 바뀐 것이 있을 때만 다시 그립니다. */
export class MarginHud {
  private key = '';

  constructor(private readonly refs: HudRefs) {}

  setSound(on: boolean): void {
    const button = this.refs.soundButton;
    button.setAttribute('aria-pressed', String(on));
    button.innerHTML = soundIcon(on);
    button.title = on ? '주사위 소리 끄기' : '주사위 소리 켜기';
    button.setAttribute('aria-label', button.title);
  }

  render(state: StageState): void {
    const key = JSON.stringify([state.luck, state.bet, state.cursed, state.pending !== null, state.journey]);
    if (key === this.key) return;
    this.key = key;
    const { luck, curse, journey } = this.refs;

    luck.innerHTML = Array.from({ length: MAX_LUCK }, (_, i) => luckPip(i < state.luck)).join('');
    luck.disabled = state.luck < 1 || state.pending !== null;
    luck.setAttribute('aria-pressed', String(state.bet));
    luck.title = luckTip(state);
    luck.setAttribute('aria-label', '운 ' + state.luck + '개. ' + luck.title);

    curse.hidden = !state.cursed;
    curse.title = state.bet
      ? '건 운이 액운을 씻어요. 내 주사위와 상대 주사위를 하나씩만 굴려요.'
      : '액운이 붙었어요. 상대가 주사위를 하나 더 굴려 높은 눈을 써요. 이 굴림의 메시지를 보내면 사라져요.';
    curse.setAttribute('aria-label', curse.title);

    // 점의 설명은 숫자와 등급 이름뿐이라 HTML로 넣어도 됩니다. 맞굴림이면 "상대 5 : 나 9 성공"처럼 두 눈을 적습니다.
    journey.innerHTML = state.journey
      .map((dot) => '<span title="' + dotText(dot) + '">' + journeyDot(dot.answerId) + '</span>')
      .join('');
    journey.setAttribute(
      'aria-label',
      state.journey.length ? '이 방의 지난 판정: ' + state.journey.map(dotText).join(', ') : '이 방에서 아직 굴리지 않았어요',
    );
  }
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
