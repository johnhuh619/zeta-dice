import type { CastMember } from '../contract/stage-dto';
import { closeIcon } from '../ui/icons';
import { curseIcon } from './stage-icons';
import { WIPE_BANDS } from './stage-timing';

/*
 * 판의 DOM 틀입니다. 템플릿 한 덩어리로 요소를 만들고, 부품들이 쓸 요소 참조(StageRefs)를 찾아 둡니다.
 * class 이름과 data-* 속성은 CSS(styles/)와 Playwright 검사가 보므로 바꾸지 않습니다.
 */

/** 그림이 없을 때의 사람 윤곽 */
const SILHOUETTE =
  '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" aria-hidden="true">' +
  '<circle cx="12" cy="8.5" r="3.6"/><path d="M4.5 20c.9-3.6 3.9-5.6 7.5-5.6s6.6 2 7.5 5.6"/></svg>';
export const card = (name: string, alt: string) =>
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

/** .root 안에 넣는 판 전체의 틀 */
export function stageTemplate(): string {
  return (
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
    '<div class="wipe" aria-hidden="true">' + '<i></i>'.repeat(WIPE_BANDS) + '</div>'
  );
}

/** 부품들이 나눠 쓰는 요소 참조 */
export interface StageRefs {
  board: HTMLElement;
  stage: HTMLElement;
  flash: HTMLElement;
  caption: HTMLElement;
  meNum: HTMLElement;
  vs: HTMLElement;
  word: HTMLElement;
  foeNums: HTMLElement[];
  tall: HTMLElement;
  wide: HTMLElement;
  foeCards: HTMLElement[];
  meCard: HTMLElement;
  foeSay: HTMLElement;
  meSay: HTMLElement;
  /** 위 필름 띠 안의 조연 줄들 */
  cues: HTMLElement;
  /** 우측에서 상대 그림 곁에 겹쳐 놓는 조연의 얼굴들 */
  castFaces: HTMLElement;
  hintLine: HTMLElement;
  coachLine: HTMLElement;
  encounterChip: HTMLElement;
  encounterTag: HTMLElement;
  encounterSkip: HTMLElement;
  stamp: HTMLElement;
  pad: HTMLButtonElement;
  luck: HTMLButtonElement;
  curse: HTMLElement;
  soundButton: HTMLButtonElement;
  journey: HTMLElement;
  live: HTMLElement;
}

export function findRefs(root: HTMLElement): StageRefs {
  const find = <T extends HTMLElement>(selector: string) => root.querySelector(selector) as T;
  return {
    board: find('.board'),
    stage: find('.stage'),
    flash: find('.flash'),
    caption: find('.caption'),
    meNum: find('.caption b'),
    vs: find('.caption .vs'),
    word: find('.caption .word > span'),
    foeNums: [find('.foe-num.m'), find('.foe-num.f')],
    tall: find('.backdrop.tall'),
    wide: find('.backdrop.wide'),
    foeCards: [find('.foe-m'), find('.foe-f')],
    meCard: find('.me-f'),
    foeSay: find('.foe-say'),
    meSay: find('.me-say'),
    cues: find('.cues'),
    castFaces: find('.cast-m'),
    hintLine: find('.hint'),
    coachLine: find('.coach'),
    encounterChip: find('.enc'),
    encounterTag: find('.enc .tag'),
    encounterSkip: find('.enc-skip'),
    stamp: find('.enc-stamp'),
    pad: find<HTMLButtonElement>('.pad'),
    luck: find<HTMLButtonElement>('.luck'),
    curse: find('.curse'),
    soundButton: find<HTMLButtonElement>('.sound'),
    journey: find('.journey'),
    live: find('.sr'),
  };
}

/** 조연의 작은 얼굴. 그림이 없거나 읽지 못하면 사람 윤곽입니다. */
export function castFace(doc: Document, member: CastMember): HTMLElement {
  const holder = doc.createElement('div');
  holder.innerHTML = card('face', '');
  const face = holder.firstElementChild as HTMLElement;
  setPortrait(face, member.portrait);
  return face;
}

/**
 * 인물 그림을 넣습니다. 다 읽을 때까지와 읽지 못했을 때는 사람 윤곽을 보여 줍니다.
 * 상대 그림은 채팅 프레임(다른 출처) 안의 그림이라 바깥 페이지에서 읽히지 않을 수 있습니다. 그때도 자리는 비지 않습니다.
 */
/**
 * 인물 카드에 그림을 넣습니다. 그림을 읽지 못하면 fallback이 있으면 그 그림으로, 없으면 사람 윤곽으로 둡니다.
 * fallback은 내 그림에 씁니다. 제타 프로필 그림을 읽지 못하면 익스텐션 안의 기본 그림으로 돌아갑니다.
 */
export function setPortrait(figure: HTMLElement, src: string | null, fallback?: string): void {
  const img = figure.querySelector('img') as HTMLImageElement;
  figure.dataset.empty = 'true';
  img.onload = null;
  img.onerror = null;
  if (!src) {
    if (fallback) setPortrait(figure, fallback);
    else img.removeAttribute('src');
    return;
  }
  img.onload = () => {
    if (img.getAttribute('src') === src) figure.dataset.empty = String(img.naturalWidth === 0);
  };
  img.onerror = () => {
    if (fallback && fallback !== src && img.getAttribute('src') === src) {
      setPortrait(figure, fallback);
      return;
    }
    figure.dataset.empty = 'true';
  };
  img.setAttribute('src', src);
}
