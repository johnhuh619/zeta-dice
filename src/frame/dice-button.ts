import { ENCOUNTER_COPY, type EncounterKind, type EncounterLevel } from '../core/encounter-kinds';
import { encounterVars } from '../core/encounter-colors';
import { diceIcon } from '../ui/icons';
import { createShadowHost } from '../ui/shadow';
import { applyTheme } from './theme';
import { OURS, findComposer, findSendButton } from '../zeta/selectors';

const BUTTON_CSS = `
:host { display: flex; flex-shrink: 0; }
button {
  all: unset; box-sizing: border-box; cursor: pointer;
  width: 32px; height: 32px; display: grid; place-items: center; border-radius: 999px;
  color: rgba(255, 255, 255, 0.7);
  transition: color 120ms ease-out, background-color 120ms ease-out;
}
button:hover { color: #fff; background: rgba(255, 255, 255, 0.08); }
button[aria-expanded="true"] { color: #fff; background: rgba(255, 255, 255, 0.12); }
button:focus-visible { outline: 2px solid var(--zd-accent, #5B33F0); outline-offset: 1px; }
svg { width: 20px; height: 20px; }
/* 인카운터가 떠 있으면 버튼 오른쪽 위에 종류의 색으로 점 하나가 켜집니다. */
button[data-encounter] { position: relative; color: #fff; }
button[data-encounter]::after {
  content: ""; position: absolute; top: 4px; right: 4px; width: 7px; height: 7px; border-radius: 999px;
  background: rgb(var(--enc)); box-shadow: 0 0 0 2px #1c1c1e;
}
${encounterVars((kind) => 'button[data-encounter="' + kind + '"]', '--enc')}
/* 약한 인카운터는 속이 빈 점입니다. */
button[data-level="weak"]::after { background: #1c1c1e; box-shadow: 0 0 0 2px #1c1c1e, inset 0 0 0 1.5px rgb(var(--enc)); }
`;

const BUTTON_LABEL = '주사위 굴리기';

/**
 * 전송 버튼이 든 오른쪽 버튼 묶음에서, 전송 버튼 바로 앞에 주사위 버튼을 둡니다.
 * 제타가 입력 영역을 다시 그리면 다시 넣고, 둘 이상 생기면 하나만 남깁니다.
 * 입력 상자나 전송 버튼을 찾지 못하면 아무것도 넣지 않습니다.
 * encounter가 있으면 버튼에 그 종류의 점을 켜고(약하면 속이 빈 점), 설명에 왜 지금인지를 한 줄 덧붙입니다.
 */
export function ensureDiceButton(
  doc: Document,
  onPress: () => void,
  expanded: boolean,
  encounter: { kind: EncounterKind; level: EncounterLevel } | null = null,
): void {
  const composer = findComposer(doc);
  const send = composer ? findSendButton(composer) : null;
  const hosts = [...doc.querySelectorAll<HTMLElement>(OURS.buttonHost)];
  if (!composer || !send) {
    hosts.forEach((h) => h.remove());
    return;
  }
  const { parent, before } = slotBeforeSend(composer, send);
  let host = hosts.find((h) => h.parentElement === parent) ?? null;
  for (const h of hosts) if (h !== host) h.remove();
  if (!host) host = createButtonHost(doc, onPress);
  if (host.parentElement !== parent || host.nextElementSibling !== before) {
    parent.insertBefore(host, before);
    applyTheme(host);
  }
  const button = host.shadowRoot?.querySelector('button');
  if (button && button.getAttribute('aria-expanded') !== String(expanded)) {
    button.setAttribute('aria-expanded', String(expanded));
  }
  const wanted = encounter ? encounter.kind + ':' + encounter.level : null;
  const shown = button?.dataset.encounter ? button.dataset.encounter + ':' + button.dataset.level : null;
  if (button && shown !== wanted) {
    if (encounter) {
      const copy = ENCOUNTER_COPY[encounter.kind];
      button.dataset.encounter = encounter.kind;
      button.dataset.level = encounter.level;
      button.title = copy.title + ' ' + copy.invite;
      button.setAttribute('aria-label', BUTTON_LABEL + '. ' + copy.word + ': ' + copy.title);
    } else {
      delete button.dataset.encounter;
      delete button.dataset.level;
      button.removeAttribute('title');
      button.setAttribute('aria-label', BUTTON_LABEL);
    }
  }
}

export function removeDiceButtons(doc: Document): void {
  doc.querySelectorAll(OURS.buttonHost).forEach((h) => h.remove());
}

/** 입력 상자의 자식 가운데 전송 버튼을 품은 묶음을 찾고, 그 안에서 전송 버튼 칸 바로 앞을 고릅니다. */
function slotBeforeSend(composer: Element, send: Element): { parent: Element; before: Element } {
  let group: Element = send;
  while (group.parentElement && group.parentElement !== composer) group = group.parentElement;
  if (group === send) return { parent: composer, before: send };
  let slot: Element = send;
  while (slot.parentElement && slot.parentElement !== group) slot = slot.parentElement;
  return { parent: group, before: slot };
}

function createButtonHost(doc: Document, onPress: () => void): HTMLElement {
  const host = createShadowHost(doc, OURS.buttonHost, BUTTON_CSS);
  const button = doc.createElement('button');
  button.type = 'button';
  button.setAttribute('aria-label', BUTTON_LABEL);
  button.setAttribute('aria-haspopup', 'dialog');
  button.setAttribute('aria-expanded', 'false');
  button.innerHTML = diceIcon();
  button.addEventListener('click', () => onPress());
  host.shadowRoot?.append(button);
  return host;
}
