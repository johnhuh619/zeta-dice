import { CAST_MAX, type CastMember, type StageScene } from '../contract/stage-dto';
import { stripVerdicts } from '../core/verdict';
import { retrigger } from '../ui/motion';
import { planIntro, type IntroStep } from './intro-plan';
import { castFace } from './stage-dom';
import type { IntroTiming } from './stage-timing';

/**
 * 위 필름 띠의 조연 줄이 제타의 광고나 안내 창에 가리지 않게 하는 값(fitCues).
 * 줄은 가린 것보다 CUE_CLEAR만큼 앞에서 끝나고, 남는 폭이 CUE_MIN_WIDTH보다 좁으면 줄을 두지 않습니다
 * (작은 얼굴, 이름표, 말 몇 글자가 드는 폭). 가린 곳은 줄의 높이에서 CUE_PROBE_STEP 간격으로 짚어 찾습니다.
 */
export const CUE_CLEAR = 12;
export const CUE_MIN_WIDTH = 150;
const CUE_PROBE_STEP = 8;

export interface SayRefs {
  foeSay: HTMLElement;
  meSay: HTMLElement;
  cues: HTMLElement;
}

/**
 * 전체 화면의 말풍선 둘과 위 필름 띠의 조연 줄을 맡습니다. 채우기, 도입에서 한 글자씩 써 보이기, 광고를 피해 줄 폭 줄이기를 합니다.
 * 화면 낭독기에 줄 말은 announce로 넘깁니다.
 */
export class SayLayer {
  /** 지금 위 필름 띠에 놓을 수 있는 조연 줄의 수. 창 높이로 정합니다. */
  cueRoom = 2;
  /** 화면 낭독기에 줄 상대의 말. 인물이 여럿이면 이름을 붙여 말한 순서대로 잇습니다. */
  private foeSpoken = '';
  /** 상대의 말과 내 시도를 한 글자씩 감싼 것. 도입에서 차례로 드러냅니다. */
  private typing: HTMLElement[] = [];
  private meTyping: HTMLElement[] = [];
  private introTimers: ReturnType<typeof setTimeout>[] = [];

  constructor(
    private readonly doc: Document,
    private readonly host: HTMLElement,
    private readonly root: HTMLElement,
    private readonly refs: SayRefs,
    private readonly announce: (text: string) => void,
  ) {}

  /**
   * 전체 화면의 두 말풍선을 채웁니다. 글이 없으면 말풍선을 두지 않습니다.
   * 두 말 모두 도입에서 한 글자씩 써집니다. 다 쓴 글로 말풍선의 크기와 줄바꿈을 먼저 잡아 두고 말풍선과 글자만 감춰 둡니다.
   *
   * 인물이 여럿이면 말풍선의 말은 주인공의 것이고 맨 앞에 이름표가 붙습니다(이름표는 써지지 않고 말풍선과 함께 보입니다).
   * 조연의 말은 위 필름 띠 안에 한 줄씩 놓입니다(cues). 서술만 있는 턴이면 말풍선의 글을 기울여 서술로 보입니다.
   */
  fill(scene: StageScene | null): void {
    const { foeSay, meSay } = this.refs;
    const foeLine = foeSay.firstElementChild as HTMLElement;
    const line = scene?.foe.line ?? '';
    foeSay.hidden = !fillSay(foeLine, line);
    this.typing = foeSay.hidden ? [] : splitChars(foeLine);
    if (this.typing.length > 0) foeSay.dataset.stage = 'wait';
    else delete foeSay.dataset.stage;
    const { lead, others, narrated } = castOf(scene?.foe);
    const cues = foeSay.hidden ? [] : others.slice(-this.cueRoom);
    if (narrated) foeSay.dataset.kind = 'narration';
    else delete foeSay.dataset.kind;
    const said = (foeLine.textContent ?? '').trim();
    const named = (name: string | null | undefined, text: string) => (name ? name + ': ' : '') + text;
    this.foeSpoken =
      cues.length > 0
        ? '상대의 말. ' + [...cues.map((member) => named(member.name, member.line ?? '')), named(lead?.name, said)].join(' ')
        : '상대의 말: ' + said;
    if (cues.length > 0 && lead?.name) foeLine.prepend(nameTag(this.doc, lead.name));
    this.refs.cues.replaceChildren(...cues.map((member, i) => cueRow(this.doc, member, i)));
    delete meSay.dataset.flash;
    // 시도에 이미 지문이 붙어 있으면 걷어 내고 유저가 쓴 글만 보여 줍니다.
    const meLine = meSay.firstElementChild as HTMLElement;
    meSay.hidden = !fillSay(meLine, stripVerdicts(scene?.me.attempt ?? ''));
    this.meTyping = meSay.hidden ? [] : splitChars(meLine);
    if (this.meTyping.length > 0) meSay.dataset.stage = 'wait';
    else delete meSay.dataset.stage;
  }

  /** 도입을 시작하고 그 길이(ms)를 돌려줍니다. 시간표는 intro-plan.ts가 짜고, 여기서는 그 차례대로 말풍선을 열고 글자를 드러냅니다. */
  intro(timing: IntroTiming): number {
    const foe = this.typing;
    const mine = this.meTyping;
    const { foeSay, meSay } = this.refs;
    const plan = planIntro({ foeChars: foe.length, meChars: mine.length, timing });
    const act = (step: IntroStep) => {
      switch (step.act) {
        case 'foe-open':
          // 상대의 말풍선이 열리고 말이 한 글자씩 써집니다. 화면 낭독기에는 다 쓴 말을 한 번에 줍니다.
          foeSay.dataset.stage = 'open';
          this.announce(this.foeSpoken);
          break;
        case 'foe-char':
          (foe[step.index] as HTMLElement).dataset.on = 'true';
          break;
        case 'me-open':
          // 그다음 내 말풍선이 열리고 내 시도가 같은 방식으로 써진 뒤, 보낸 것처럼 한 번 빛납니다.
          meSay.dataset.stage = 'open';
          break;
        case 'me-char':
          (mine[step.index] as HTMLElement).dataset.on = 'true';
          break;
        case 'me-flash':
          retrigger(meSay, 'flash', 'true');
          break;
      }
    };
    for (const step of plan.steps) this.introTimers.push(setTimeout(() => act(step), step.at));
    return plan.total;
  }

  /** 남은 도입을 건너뛰고 다 쓴 말을 보여 줍니다. */
  endIntro(): void {
    this.stopIntro();
    if (this.typing.length > 0) this.refs.foeSay.dataset.stage = 'open';
    if (this.meTyping.length > 0) this.refs.meSay.dataset.stage = 'open';
    for (const ch of [...this.typing, ...this.meTyping]) ch.dataset.on = 'true';
  }

  stopIntro(): void {
    for (const timer of this.introTimers) clearTimeout(timer);
    this.introTimers = [];
  }

  /**
   * 제타의 광고나 안내 창은 판보다 위에 있어서(판의 z-index를 올리지 않습니다) 위 필름 띠의 가운데를 덮을 수 있습니다.
   * 조연 줄이 그 밑으로 들어가 읽히지 않는 일이 없게, 줄마다 그 높이에서 왼쪽부터 짚어 판이 아닌 것이 처음 나오는 자리를 찾고
   * 줄들을 그 앞에서 끝냅니다(넘치는 말은 말줄임표). 전체 화면에서는 판의 누르는 자리가 창 전체를 덮으므로,
   * 짚은 자리의 맨 위가 판이 아니면 무언가 판을 가린 것입니다. 남는 폭이 좁으면 줄을 두지 않고, 주인공 말풍선의 이름표는 그대로 둡니다.
   * 실제 제타에서 맨 위의 광고 띠가 필름 띠 가운데를 덮는 것을 보고 넣었습니다(2026-12-09).
   */
  fitCues(full: boolean): void {
    const box = this.refs.cues;
    box.style.removeProperty('right');
    delete box.dataset.cramped;
    const rows = [...box.children] as HTMLElement[];
    if (!full || rows.length === 0) return;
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
