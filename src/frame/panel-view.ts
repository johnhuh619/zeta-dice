import { answerById, oddsFor, pickFor } from '../core/dice';
import { MAX_LUCK } from '../core/dice-table';
import type { PendingRoll } from '../core/room-state';
import { dieFace, luckPip } from './icons';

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
  | { kind: 'rolling'; dice: 1 | 2 }
  | { kind: 'result'; pending: PendingRoll; status: ResultStatus; confirmDrop: boolean; luck: number };

export interface ViewParts {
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
        main: readyMain(view.luck, view.bet, view.cursed),
        foot: readyFoot(view.luck, view.bet, view.cursed),
      };
    case 'rolling': {
      const die = `<div class="die" data-state="rolling">${dieFace()}<b></b></div>`;
      return {
        main:
          `<div class="result">${view.dice === 2 ? `<div class="dice-pair">${die}${die}</div>` : die}` +
          `<div class="result-text"><p class="answer waiting">굴리는 중이에요</p></div></div>`,
        foot: '',
      };
    }
    case 'result':
      return { main: resultMain(view.pending, view.luck), foot: resultFoot(view) };
  }
}

/** 운을 걸었는지, 액운이 붙었는지에 따라 바뀌는 확률 표. 좋은 답부터 보여 줍니다. */
function readyMain(luck: number, bet: boolean, cursed: boolean): string {
  const base = new Map(oddsFor('one').map((o) => [o.answer.id, o.percent]));
  const rows = oddsFor(pickFor(bet, cursed))
    .reverse()
    .map(({ answer, percent }) => {
      const faces = answer.from === answer.to ? `${answer.from}` : `${answer.from}~${answer.to}`;
      const flags = (percent === 0 ? ' data-zero' : '') + (percent !== base.get(answer.id) ? ' data-changed' : '');
      return (
        `<li${flags}><span class="name">${answer.name}</span><span class="faces">${faces}</span>` +
        `<span class="bar"><i data-width="${percent}"></i></span><span class="pct">${percent}%</span></li>`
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
      (bet ? '건 운이 액운을 씻어요. 주사위 하나만 굴려요.' : '액운이 붙었어요. 주사위 둘 가운데 낮은 눈을 써요.') +
      `</p>`;
  const betLabel = cursed
    ? bet ? '운으로 액운을 씻어요' : '운 하나로 액운 씻기'
    : bet ? '운 하나 걸었어요' : '운 하나 걸기';
  return (
    `<ol class="odds" aria-label="결과별 확률">${rows}</ol>${curse}` +
    `<div class="luck"><div class="luck-count"><span class="label">운</span>` +
    `<span class="pips" role="img" aria-label="운 ${luck}개, 최대 ${MAX_LUCK}개">${pips}</span></div>` +
    `<button type="button" class="bet" data-action="toggle-bet" aria-pressed="${bet}"${luck < 1 ? ' disabled' : ''}>` +
    `${betLabel}</button></div>`
  );
}

function readyFoot(luck: number, bet: boolean, cursed: boolean): string {
  const hint = cursed
    ? bet
      ? '운과 액운이 서로 지워져요. 건 운은 굴리는 순간 써요.'
      : '액운은 이 굴림의 메시지를 보내면 사라져요.'
    : bet
      ? '주사위를 하나 더 굴려 높은 눈을 써요. 건 운은 굴리는 순간 써요.'
      : luck < 1
        ? '아까운 실패나 대성공이 나온 메시지를 보내면 운을 하나 얻어요. 날마다 하나는 채워져요.'
        : '운을 걸면 주사위를 하나 더 굴려 높은 눈을 써요.';
  return `<button type="button" class="roll" data-action="roll">굴리기</button><p class="hint">${hint}</p>`;
}

function resultMain(pending: PendingRoll, luck: number): string {
  const answer = answerById(pending.answerId);
  const crit = pending.final === 12 ? 'high' : pending.final === 1 ? 'low' : '';
  const detail = rollDetail(pending);
  const critLabel = crit === 'high' ? ' · 가장 좋은 눈' : crit === 'low' ? ' · 가장 나쁜 눈' : '';
  // 답에 따라오는 규칙(표의 luck, curse)을 한 줄로 알려 줍니다. 메시지를 보내야 적용됩니다.
  const gain = answer.curse
    ? `<p class="gain">이 메시지를 보내면 다음 굴림에 액운이 붙어요. 주사위 둘 가운데 낮은 눈을 쓰게 돼요.</p>`
    : answer.luck > 0
      ? `<p class="gain">${luck < MAX_LUCK ? '이 메시지를 보내면 운을 하나 얻어요.' : '운은 이미 가득 찼어요.'}</p>`
      : '';
  return (
    `<div class="result">${diceMarkup(pending, crit)}` +
    `<div class="result-text"><p class="answer">${answer.name}</p>` +
    `<p class="detail">${detail}${critLabel}</p><p class="note">${answer.note}</p>${gain}</div></div>`
  );
}

/** 나온 눈을 한 줄로 풀어 씁니다. */
function rollDetail(pending: PendingRoll): string {
  if (pending.second !== undefined) {
    const which = pickedLow(pending) ? '낮은' : '높은';
    return pending.face === pending.second
      ? `눈 ${pending.face} · ${pending.second}`
      : `눈 ${pending.face} · ${pending.second} 가운데 ${which} ${pending.final}`;
  }
  if (pending.cursed && pending.luckUsed) return `눈 ${pending.final} · 운으로 액운을 씻었어요`;
  // 눈에 1을 더하던 예전 규칙으로 굴린 판정이 저장소에 남아 있을 수 있습니다.
  if (pending.luckUsed) return `눈 ${pending.face} + 운 1 = ${pending.final}`;
  return `눈 ${pending.final}`;
}

/** 액운이 붙은 굴림(운을 걸지 않음)은 두 눈 가운데 낮은 쪽을 씁니다. */
function pickedLow(pending: PendingRoll): boolean {
  return pending.cursed === true && !pending.luckUsed;
}

/** 주사위 그림. 둘을 굴린 굴림은 굴린 순서대로 보여 주고, 쓰지 않은 쪽을 흐리게 합니다. */
function diceMarkup(pending: PendingRoll, crit: string): string {
  if (pending.second === undefined) {
    return `<div class="die" data-crit="${crit}">${dieFace()}<b>${pending.final}</b></div>`;
  }
  const firstWins = pickedLow(pending) ? pending.face <= pending.second : pending.face >= pending.second;
  const die = (face: number, chosen: boolean) =>
    `<div class="die" ${chosen ? `data-crit="${crit}"` : 'data-dropped'}>${dieFace()}<b>${face}</b></div>`;
  return `<div class="dice-pair">${die(pending.face, firstWins)}${die(pending.second, !firstWins)}</div>`;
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
  const pair = pending.second === undefined ? '' : ` (주사위 둘: ${pending.face}, ${pending.second})`;
  return `주사위 결과 ${pending.final}${pair}, ${answer.name}. ${answer.note}`;
}
