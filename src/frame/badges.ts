import { answerById } from '../core/dice';
import type { AnswerId } from '../core/dice-table';
import type { RollRecord } from '../core/room-state';
import { findVerdicts } from '../core/verdict';
import { diceIcon } from '../ui/icons';
import { createShadowHost } from '../ui/shadow';
import {
  OURS,
  isCharacterMessage,
  listMessageItems,
  messageIndex,
  messageKey,
} from '../zeta/selectors';

/**
 * 내 말풍선의 지문을 주사위 배지로 보여 줍니다.
 *
 * 제타(React)가 관리하는 글 노드를 옮기거나 지우면 제타가 다시 그릴 때 화면이 깨질 수 있습니다.
 * 그래서 원래 글 노드는 제자리에 두고 글자만 지문 앞부분으로 줄인 뒤, 그 뒤에
 * [배지][숨긴 지문][지문 뒷부분]을 새 노드로 붙입니다. 숨긴 지문은 화면에서만 감추므로
 * 복사와 화면 낭독기에서는 그대로 읽힙니다. 끄면 글자를 원래 노드로 되돌립니다.
 *
 * 이미 감싼 지문은 다시 감싸지 않으므로 여러 번 불러도 배지는 하나입니다.
 * 가상 목록이 말풍선을 새로 만들면 새 노드에는 배지가 없으므로 다시 붙습니다.
 */

export interface FoundVerdict {
  key: string;
  index: number;
  /** 글만 보고 알 수 있는 답. 지금 지문은 여러 답이 함께 쓰므로 성공, 겨우 성공, 실패 가운데 하나입니다. */
  answerId: AnswerId;
  /** 말풍선에 든 지문 글자. 대기 중인 판정의 지문과 같은지 볼 때 씁니다. */
  verdict: string;
}

const VISUALLY_HIDDEN =
  'position:absolute;width:1px;height:1px;margin:-1px;padding:0;overflow:hidden;' +
  'clip:rect(0 0 0 0);clip-path:inset(50%);white-space:nowrap;border:0;';

const BADGE_CSS = `
:host { display: inline-flex; vertical-align: -0.2em; margin: 0 2px; user-select: none; }
span.badge {
  display: inline-flex; align-items: center; gap: 4px; height: 22px; padding: 0 8px 0 6px;
  border-radius: 999px; background: rgba(255, 255, 255, 0.1); color: rgba(255, 255, 255, 0.9);
  font: 600 12px/1 var(--zd-font, inherit); white-space: nowrap; letter-spacing: -0.01em;
}
svg { width: 14px; height: 14px; color: rgba(255, 255, 255, 0.6); }
b { font-weight: 600; font-variant-numeric: tabular-nums; color: rgba(255, 255, 255, 0.6); }
`;

/** 감싼 지문마다 원래 글 노드와, 지문 뒷부분을 담은 새 노드를 기억합니다. */
const splits = new WeakMap<Element, { anchor: Text; tail: Text | null }>();

/** 화면에 있는 내 말풍선을 훑어 배지를 붙이고, 찾은 지문을 돌려줍니다. */
export function scanBadges(
  doc: Document,
  recordFor: (key: string) => RollRecord | undefined,
): FoundVerdict[] {
  const found: FoundVerdict[] = [];
  for (const item of listMessageItems(doc)) {
    if (isCharacterMessage(item)) continue;
    wrapVerdicts(item);
    const key = messageKey(item);
    for (const wrap of item.querySelectorAll<HTMLElement>(OURS.verdictWrap)) {
      const answerId = wrap.getAttribute(OURS.verdictAttr) as AnswerId;
      updateBadge(wrap, answerId, recordFor(key));
      found.push({ key, index: messageIndex(item), answerId, verdict: wrap.textContent ?? '' });
    }
  }
  return found;
}

/** 붙인 배지를 모두 떼고 글을 원래대로 돌려놓습니다. */
export function removeBadges(doc: Document): void {
  const wraps = [...doc.querySelectorAll<HTMLElement>(OURS.verdictWrap)].reverse();
  for (const wrap of wraps) {
    const badge = wrap.previousElementSibling;
    if (badge?.localName === OURS.badgeHost) badge.remove();
    const split = splits.get(wrap);
    const verdict = wrap.textContent ?? '';
    if (split?.anchor.isConnected) {
      split.anchor.appendData(verdict + (split.tail?.data ?? ''));
      split.tail?.remove();
      wrap.remove();
    } else {
      wrap.replaceWith(doc.createTextNode(verdict));
    }
  }
  doc.querySelectorAll(OURS.badgeHost).forEach((b) => b.remove());
}

function wrapVerdicts(item: Element): void {
  const doc = item.ownerDocument;
  const walker = doc.createTreeWalker(item, NodeFilter.SHOW_TEXT);
  const texts: Text[] = [];
  while (walker.nextNode()) {
    const node = walker.currentNode as Text;
    if (!node.parentElement?.closest(OURS.verdictWrap)) texts.push(node);
  }
  for (const text of texts) wrapFirstVerdict(text);
}

function wrapFirstVerdict(anchor: Text): void {
  const match = findVerdicts(anchor.data)[0];
  if (!match) return;
  const doc = anchor.ownerDocument;
  const full = anchor.data;
  const after = full.slice(match.end);

  const wrap = doc.createElement('span');
  wrap.setAttribute(OURS.verdictAttr, match.answer.id);
  wrap.style.cssText = VISUALLY_HIDDEN;
  wrap.append(doc.createTextNode(full.slice(match.start, match.end)));
  const tail = after ? doc.createTextNode(after) : null;

  anchor.data = full.slice(0, match.start);
  anchor.after(createBadge(doc), wrap, ...(tail ? [tail] : []));
  splits.set(wrap, { anchor, tail });
  if (tail) wrapFirstVerdict(tail);
}

function createBadge(doc: Document): HTMLElement {
  const host = createShadowHost(doc, OURS.badgeHost, BADGE_CSS);
  host.setAttribute('aria-hidden', 'true');
  const badge = doc.createElement('span');
  badge.className = 'badge';
  host.shadowRoot?.append(badge);
  return host;
}

/**
 * 배지 글자를 맞춥니다. 굴림 기록이 있으면 기록의 답과 눈을 보여 줍니다. 맞굴림이면 "상대 눈 대 내 눈"을 함께 보여 줍니다.
 * 기록이 없으면 글에서 알 수 있는 만큼만(성공, 겨우 성공, 실패) 보여 줍니다.
 */
function updateBadge(wrap: Element, answerId: AnswerId, record: RollRecord | undefined): void {
  const host = wrap.previousElementSibling;
  if (host?.localName !== OURS.badgeHost) return;
  const name = answerById(record?.answerId ?? answerId).name;
  const foe = record?.foe && record.foeFinal !== undefined ? record.foeFinal : null;
  const eyes = !record ? '' : foe === null ? String(record.final) : `${foe} 대 ${record.final}`;
  const label = record ? `${name}|${eyes}` : name;
  if (host.getAttribute('data-label') === label) return;
  host.setAttribute('data-label', label);
  const title = !record ? '주사위' : foe === null ? `주사위 ${record.final}` : `상대 ${foe} 대 나 ${record.final}`;
  host.setAttribute('title', `${title} · ${name}`);
  const badge = host.shadowRoot?.querySelector('.badge');
  if (badge) {
    badge.innerHTML = diceIcon() + `<span>${name}</span>` + (record ? `<b>${eyes}</b>` : '');
  }
}
