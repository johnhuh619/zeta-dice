import { answerById, diffRange, oddsFor, pickFor, signedDiff, successChance } from '../core/dice';
import { MAX_LUCK } from '../core/dice-table';
import { eyesText, outcomeFx, summarizeRoll, type RollSummary } from '../core/outcome';
import type { PendingRoll, RolledDice } from '../core/room-state';
import { dieFace, luckPip } from '../ui/icons';

/** 패널에 보이는 화면과 문구를 모은 파일입니다. 문구는 제타 말투에 맞춰 "~해요"체로 씁니다. */

export type ResultStatus =
  | 'inserting' // 지문을 붙이는 중
  | 'inserted' // 방금 붙였어요
  | 'copied' // 붙이지 못해 클립보드에 복사했어요
  | 'manual' // 복사도 못 해 직접 복사해야 해요
  | 'present' // 다시 열었더니 지문이 입력창에 있어요
  | 'missing' // 다시 열었더니 지문이 지워졌어요
  | 'blocked'; // 입력창을 쓸 수 없어요

export type PanelView =
  | { kind: 'hint' }
  | { kind: 'blocked' }
  | { kind: 'ready'; luck: number; bet: boolean; cursed: boolean }
  | { kind: 'rolling' }
  | { kind: 'result'; pending: PendingRoll; status: ResultStatus; confirmDrop: boolean; luck: number };

export interface ViewParts {
  /** 패널 머리의 글. 없으면 "운명의 주사위"입니다. 굴리기 전 화면은 여기에 성공과 실패의 확률을 한 줄로 보여 줍니다. */
  title?: string;
  main: string;
  foot: string;
}

export function renderView(view: PanelView): ViewParts {
  switch (view.kind) {
    case 'hint':
      return {
        main: message('시도를 먼저 써 주세요.', '입력창에 하려는 행동을 쓰고 주사위를 눌러 주세요.'),
        foot: '',
      };
    case 'blocked':
      return {
        main: message('지금은 입력할 수 없어요.', '입력창이 다시 열리면 굴릴 수 있어요.'),
        foot: '',
      };
    case 'ready':
      return {
        title: readyTitle(view.bet, view.cursed),
        main: readyMain(view.luck, view.bet, view.cursed),
        foot: '<button type="button" class="roll" data-action="roll">굴리기</button>',
      };
    case 'rolling': {
      // 굴리는 동안에는 상대와 내 주사위를 하나씩 돌립니다. 하나 더 올라간 주사위는 결과에서 보여 줍니다.
      const die = `<div class="die" data-state="rolling">${dieFace()}<b></b></div>`;
      const side = (who: 'foe' | 'me', label: string) =>
        `<div class="side" data-side="${who}"><div class="dice">${die}</div><span class="who">${label}</span></div>`;
      return {
        main:
          `<div class="result"><div class="duel">${side('foe', '상대')}<span class="vs">대</span>${side('me', '나')}</div>` +
          `<div class="result-text"><p class="answer waiting">굴리는 중이에요</p></div></div>`,
        foot: '',
      };
    }
    case 'result':
      return { main: resultMain(view.pending, view.luck), foot: resultFoot(view) };
  }
}

/**
 * 굴리기 전에 가장 먼저 보이는 한 줄: 성공 쪽과 실패 쪽의 확률.
 * 여섯 등급의 확률은 반올림한 값이라 합이 100에서 1쯤 어긋날 수 있어, 성공 쪽은 반올림 전의 합으로 셈하고
 * 실패 쪽은 100에서 성공 쪽을 뺀 값으로 적습니다.
 */
function readyTitle(bet: boolean, cursed: boolean): string {
  const success = Math.round(successChance(pickFor(bet, cursed)) * 100);
  return (
    `<span class="summary"><b>성공 ${success}%</b><span class="fail">실패 ${100 - success}%</span>` +
    `<span class="how">상대와 맞굴림</span></span>`
  );
}

/**
 * 운을 걸었는지, 액운이 붙었는지에 따라 바뀌는 확률. 좋은 답부터 보여 줍니다.
 * 위에는 여섯 등급을 한 줄 막대로, 그 아래에는 등급마다 차이 구간(내 눈 - 상대 눈)과 확률을 석 줄 두 칸으로 적습니다.
 */
function readyMain(luck: number, bet: boolean, cursed: boolean): string {
  const base = new Map(oddsFor('one').map((o) => [o.answer.id, o.percent]));
  const odds = oddsFor(pickFor(bet, cursed)).reverse();
  const split = odds.map(({ answer, percent }) => `<i data-tier="${answer.id}" data-width="${percent}"></i>`).join('');
  const rows = odds
    .map(({ answer, percent }) => {
      const flags = (percent === 0 ? ' data-zero' : '') + (percent !== base.get(answer.id) ? ' data-changed' : '');
      return (
        `<li${flags}><span class="name">${answer.name}</span><span class="range">${diffRange(answer)}</span>` +
        `<span class="pct">${percent}%</span></li>`
      );
    })
    .join('');
  const pips = Array.from({ length: MAX_LUCK }, (_, i) => {
    const owned = i < luck;
    const svg = luckPip(owned);
    return bet && i === luck - 1 ? svg.replace('class="pip"', 'class="pip" data-spent') : svg;
  }).join('');
  const curse = !cursed
    ? ''
    : `<p class="curse" data-lifted="${bet}">` +
      (bet ? '건 운이 액운을 씻어요. 하나씩 굴려요.' : '액운이 붙었어요. 상대 주사위가 하나 더 올라와요.') +
      `</p>`;
  const betLabel = cursed
    ? bet ? '운으로 액운을 씻어요' : '운 하나로 액운 씻기'
    : bet ? '운 하나 걸었어요' : '운 하나 걸기';
  const hint = luckHint(luck, bet, cursed);
  const explain = '내 눈에서 상대 눈을 뺀 차이로 정해요. 같은 눈이면 겨우 성공이에요.';
  return (
    `<div class="split" aria-hidden="true">${split}</div>` +
    `<ol class="odds" aria-label="내 눈에서 상대 눈을 뺀 차이별 확률" title="${explain}">${rows}</ol>${curse}` +
    `<div class="luck"><div class="luck-count"><span class="label">운</span>` +
    `<span class="pips" role="img" aria-label="운 ${luck}개, 최대 ${MAX_LUCK}개">${pips}</span></div>` +
    `<p class="luck-hint" title="${hint.full}">${hint.short}</p>` +
    `<button type="button" class="bet" data-action="toggle-bet" aria-pressed="${bet}"${luck < 1 ? ' disabled' : ''}>` +
    `${betLabel}</button></div>`
  );
}

/** 운 줄의 설명. 버튼 옆에는 짧게 적고, 전체 문장은 마우스를 올리면 보이는 설명에 둡니다. */
function luckHint(luck: number, bet: boolean, cursed: boolean): { short: string; full: string } {
  return cursed
    ? bet
      ? { short: '운과 액운이 서로 지워져요.', full: '운과 액운이 서로 지워져요. 건 운은 굴리는 순간 써요.' }
      : { short: '액운은 보내면 사라져요.', full: '액운은 이 굴림의 메시지를 보내면 사라져요.' }
    : bet
      ? { short: '내 주사위가 하나 더 올라와요.', full: '내 쪽에 주사위를 하나 더 굴려 높은 눈을 써요. 건 운은 굴리는 순간 써요.' }
      : luck < 1
        ? {
            short: '아까운 실패나 대성공을 보내면 얻어요.',
            full: '아까운 실패나 대성공이 나온 메시지를 보내면 운을 하나 얻어요. 날마다 하나는 채워져요.',
          }
        : { short: '걸면 내 주사위가 하나 더 올라와요.', full: '운을 걸면 내 쪽에 주사위를 하나 더 굴려 높은 눈을 써요.' };
}

/** 대성공과 대실패는 눈이 아니라 등급으로 강조합니다. 예전 규칙에서도 12와 1이 곧 그 등급이었습니다. */
function critOf(summary: RollSummary): '' | 'high' | 'low' {
  const fx = outcomeFx(summary.tier);
  return fx === 'crit' ? 'high' : fx === 'fumble' ? 'low' : '';
}

function resultMain(pending: PendingRoll, luck: number): string {
  const answer = answerById(pending.answerId);
  const summary = summarizeRoll(pending);
  const crit = critOf(summary);
  const dice = summary.dice;
  // 답에 따라오는 규칙(표의 luck, curse)을 한 줄로 알려 줍니다. 메시지를 보내야 적용됩니다.
  const gain = answer.curse
    ? `<p class="gain">이 메시지를 보내면 다음 굴림에 액운이 붙어요. 상대 주사위가 하나 더 올라와요.</p>`
    : answer.luck > 0
      ? `<p class="gain">${luck < MAX_LUCK ? '이 메시지를 보내면 운을 하나 얻어요.' : '운은 이미 가득 찼어요.'}</p>`
      : '';
  const picture = dice.foe.length > 0 ? duelMarkup(dice, crit) : soloMarkup(pending, dice, crit);
  return (
    `<div class="result">${picture}` +
    `<div class="result-text"><p class="answer">${answer.name}</p>` +
    `<p class="detail">${rollDetail(pending, summary)}</p><p class="note">${answer.note}</p>${gain}</div></div>`
  );
}

/** 나온 눈을 한 줄로 풀어 씁니다. */
function rollDetail(pending: PendingRoll, summary: RollSummary): string {
  if (summary.diff !== null) {
    const line = `${eyesText(summary, 'short')} · 차이 ${signedDiff(summary.diff)}`;
    if (summary.extra === 'curse') return `${line} · 액운으로 상대 주사위가 둘`;
    if (summary.extra === 'bet') return `${line} · 운으로 내 주사위가 둘`;
    if (summary.extra === 'washed') return `${line} · 운으로 액운을 씻었어요`;
    return line;
  }
  // 아래는 예전 규칙(혼자 굴림)으로 굴린 판정입니다. 저장소에 남아 있을 수 있습니다.
  if (pending.second !== undefined) {
    const which = pending.cursed === true && !pending.luckUsed ? '낮은' : '높은';
    return pending.face === pending.second
      ? `눈 ${pending.face} · ${pending.second}`
      : `눈 ${pending.face} · ${pending.second} 가운데 ${which} ${pending.final}`;
  }
  if (pending.cursed && pending.luckUsed) return `눈 ${pending.final} · 운으로 액운을 씻었어요`;
  // 눈에 1을 더하던 더 예전 규칙의 판정입니다.
  if (pending.luckUsed) return `눈 ${pending.face} + 운 1 = ${pending.final}`;
  return `눈 ${pending.final}`;
}

function dieMarkup(face: number, attrs: string): string {
  return `<div class="die"${attrs}>${dieFace()}<b>${face}</b></div>`;
}

/**
 * 맞굴림의 주사위 그림. 왼쪽이 상대, 오른쪽이 나입니다(판과 같은 자리).
 * 쓰이지 않은 주사위는 흐리게 하고, 대성공과 대실패는 내 주사위로 강조합니다.
 */
function duelMarkup(dice: RolledDice, crit: string): string {
  const side = (who: 'foe' | 'me', faces: number[], chosen: number | null, label: string) => {
    const shown = faces
      .map((face, i) => dieMarkup(face, i !== chosen ? ' data-dropped' : who === 'me' && crit ? ` data-crit="${crit}"` : ''))
      .join('');
    return `<div class="side" data-side="${who}"><div class="dice">${shown}</div><span class="who">${label}</span></div>`;
  };
  return (
    `<div class="duel">${side('foe', dice.foe, dice.foeChosen, '상대')}<span class="vs">대</span>` +
    `${side('me', dice.me, dice.meChosen, '나')}</div>`
  );
}

/** 예전 규칙(혼자 굴림)의 주사위 그림. 둘을 굴린 굴림은 굴린 순서대로 보여 주고, 쓰지 않은 쪽을 흐리게 합니다. */
function soloMarkup(pending: PendingRoll, dice: RolledDice, crit: string): string {
  if (dice.me.length === 1) return dieMarkup(pending.final, ` data-crit="${crit}"`);
  const shown = dice.me.map((face, i) => dieMarkup(face, i === dice.meChosen ? ` data-crit="${crit}"` : ' data-dropped'));
  return `<div class="dice-pair">${shown.join('')}</div>`;
}

const STATUS_TEXT: Record<ResultStatus, string> = {
  inserting: '입력창에 지문을 붙이고 있어요.',
  inserted: '입력창 끝에 지문을 붙였어요. 그대로 보내거나 이어 써 주세요.',
  copied: '지문을 붙이지 못해 복사해 뒀어요. 입력창 끝에 붙여넣어 주세요.',
  manual: '지문을 붙이지 못했어요. 아래 문장을 복사해서 입력창 끝에 붙여넣어 주세요.',
  present: '지문이 입력창에 있어요. 메시지를 보내면 다음 판정을 굴릴 수 있어요.',
  missing: '입력창에서 지문이 지워졌어요. 같은 결과를 다시 붙일 수 있어요.',
  blocked: '지금은 입력할 수 없어요. 입력창이 열리면 지문을 다시 붙일 수 있어요.',
};

function resultFoot(view: Extract<PanelView, { kind: 'result' }>): string {
  const { status, confirmDrop, pending } = view;
  if (status === 'inserting') return `<p class="status">${STATUS_TEXT.inserting}</p>`;
  const verdictBox =
    status === 'copied' || status === 'manual'
      ? `<p class="verdict-copy">${answerById(pending.answerId).verdict}</p>`
      : '';
  const canReinsert = status === 'missing' || status === 'copied' || status === 'manual';
  const actions = confirmDrop
    ? `<div class="confirm"><p>판정을 내려놓으면 건 운은 돌아오지 않고, 이 결과로 얻을 운도 받지 못해요.` +
      `${pending.cursed ? ' 붙어 있던 액운은 그대로 남아요.' : ''}</p>` +
      `<div class="actions"><button type="button" class="secondary" data-action="drop">내려놓기</button>` +
      `<button type="button" class="ghost" data-action="cancel-drop">취소</button></div></div>`
    : `<div class="actions">` +
      (canReinsert ? `<button type="button" class="secondary" data-action="reinsert">지문 다시 붙이기</button>` : '') +
      `<button type="button" class="ghost" data-action="ask-drop">이 판정 내려놓기</button></div>`;
  return `<p class="status">${STATUS_TEXT[status]}</p>${verdictBox}${actions}`;
}

function message(title: string, sub: string): string {
  return `<p class="message">${title}</p><p class="sub">${sub}</p>`;
}

/** 화면 낭독기에 알릴 결과 문장 */
export function announceText(pending: PendingRoll): string {
  const answer = answerById(pending.answerId);
  const summary = summarizeRoll(pending);
  const { dice } = summary;
  if (summary.diff !== null) {
    const pair =
      dice.foe.length > 1
        ? ` (상대 주사위 둘: ${dice.foe.join(', ')})`
        : dice.me.length > 1
          ? ` (내 주사위 둘: ${dice.me.join(', ')})`
          : '';
    return (
      `주사위 결과 ${eyesText(summary, 'spoken')}${pair}, 차이 ${signedDiff(summary.diff)}, ` +
      `${answer.name}. ${answer.note}`
    );
  }
  const pair = pending.second === undefined ? '' : ` (주사위 둘: ${pending.face}, ${pending.second})`;
  return `주사위 결과 ${pending.final}${pair}, ${answer.name}. ${answer.note}`;
}
