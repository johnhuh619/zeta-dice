/**
 * 제타 채팅 프레임을 흉내 내는 연습용 페이지입니다.
 * 구조와 data-testid, data-key, data-index, aria-label, placeholder는
 * fixtures/zeta-chat-frame.snapshot.html을 그대로 따릅니다. 클래스 이름은 보기용입니다.
 *
 * 입력창은 앱이 값을 들고 있는 제어 컴포넌트처럼 움직입니다.
 * input 이벤트가 와야 값을 받아들이고, 프로그램이 value만 바꾸면 다음 다시 그리기 때 앱의 값으로 되돌립니다.
 * "입력 인식" 설정으로 앱이 어떤 입력까지 받아들일지 바꿀 수 있습니다.
 *   all: 모든 input 이벤트 / trusted: 브라우저가 낸 입력만 / keys: 키 입력(한 글자씩)과 붙여넣기만
 *
 * 캐릭터의 답변은 인물이 여럿일 수 있습니다. 인물마다 프로필 그림 버튼, 이름, 대사 문단을 한 덩어리로 그립니다
 * (tests/scene-watch.test.ts의 가정과 같은 모양. 실제 제타의 여러 인물 말풍선은 아직 보지 못했습니다).
 * "다음 답변" 설정이나 window.__harnessTurn으로 다음 답변의 인물(한 명, 두 명, 세 명, 서술만)을 고릅니다.
 */

type InputMode = 'all' | 'trusted' | 'keys';

interface UserMessage { role: 'user'; key: string; index: number; text: string }
/** 답변에서 말하는 인물 하나. color는 가짜 프로필 그림의 바탕색입니다. */
interface Speaker { name: string; color?: string; speech: string[] }
/** speech는 인물 하나(이름 "캐릭터")의 대사입니다. cast가 있으면 speech 대신 인물마다 그립니다. */
interface AiMessage { role: 'ai'; key: string; index: number; narration: string; speech: string[]; cast?: Speaker[] }
type Message = UserMessage | AiMessage;
/** 다음 답변의 모양. cast가 빈 배열이면 서술만 있는 답변입니다. */
interface Turn { narration?: string; cast?: Speaker[] }

/** "다음 답변" 설정의 보기 */
const TURNS: Record<string, Turn | null> = {
  one: null,
  two: {
    narration: '옥상 문이 열리고 바람이 들이친다.',
    cast: [
      { name: '이시아', color: '#5b8bd6', speech: ['*난간에 기대며*', '순순히 얘기 좀 할까? 시간 없거든.'] },
      { name: '이든', color: '#d65b6e', speech: ['내려와. 거기서 버티면 다쳐.'] },
    ],
  },
  three: {
    narration: '급수탑 위의 남자가 천천히 일어섰다.',
    cast: [
      { name: '이시아', color: '#5b8bd6', speech: ['순순히 얘기 좀 할까?'] },
      { name: '로완', color: '#7fb36a', speech: ['둘 다 비켜. 이건 내 일이야.'] },
      { name: '이든', color: '#d65b6e', speech: ['*칼끝을 낮추며*', '마지막으로 묻는다. 길을 열 거야, 말 거야?'] },
    ],
  },
  narration: { narration: '문 너머는 캄캄했다. 어디선가 물방울 떨어지는 소리만 일정하게 울렸다.', cast: [] },
};
let nextTurn = 'one';

const state = {
  appValue: '',
  inputMode: 'all' as InputMode,
  disabled: false,
  /** 캐릭터의 답변을 받는 중인지. 실제 제타처럼 그동안에는 전송 버튼이 비활성입니다. */
  generating: false,
  composing: false,
  nextIndex: 26,
  nextReply: 5,
  messages: [
    { role: 'user', key: 'message-MESSAGE-8203426865870-aa01', index: 22, text: '*창밖을 내다보며* 오늘 저녁은 뭐 먹을까?' },
    { role: 'ai', key: 'message-MESSAGE-8203426865872-aa02', index: 23, narration: '캐릭터가 소파에 기대며 하품을 한다.', speech: ['글쎄.', '네가 정해.'] },
    { role: 'user', key: 'message-MESSAGE-8203426865879-dA38', index: 24, text: '*"저녁은 내가 직접 요리해 줄게"라고 큰소리치며 냉장고를 연다.* [판정: 이 시도는 실패한다. 게다가 상황이 전보다 나빠진다.]' },
    { role: 'ai', key: 'message-MESSAGE-8203426865881-dA40', index: 25, narration: '냉장고 안은 처참했다. 시들어가는 파 한 줌만이 쓸쓸하게 자리를 차지하고 있었다.', speech: ['*뒤에서 슬쩍 냉장고 안을 들여다보다가*', '...야.', '이게 냉장고야 쓰레기통이야?'] },
  ] as Message[],
};

/** 가짜 프로필 그림. 색이 다른 바탕에 머리와 어깨, 이름의 첫 글자를 그려 인물을 가려 볼 수 있게 합니다. */
const AVATAR = (fill: string, letter = '') =>
  'data:image/svg+xml,' +
  encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32"><circle cx="16" cy="16" r="16" fill="${fill}"/>` +
      (letter
        ? `<circle cx="16" cy="11" r="5.2" fill="rgba(255,255,255,0.82)"/><path d="M6.5 29c1-6 4.6-9.4 9.5-9.4s8.5 3.4 9.5 9.4z" fill="rgba(255,255,255,0.82)"/>` +
          `<text x="16" y="28" font-size="7" font-weight="700" text-anchor="middle" fill="${fill}" font-family="sans-serif">${escapeHtml(letter)}</text>`
        : '') +
      '</svg>',
  );

const ICON = {
  webtoon: '<svg viewBox="0 0 20 20" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.5"><rect x="3" y="3" width="14" height="14" rx="3"/><path d="M3 9h14M9 9v8"/></svg>',
  spark: '<svg viewBox="0 0 16 16" width="14" height="14" fill="currentColor"><path d="M8 1l1.6 4.4L14 7l-4.4 1.6L8 13l-1.6-4.4L2 7l4.4-1.6z"/></svg>',
  asterisk: '<svg viewBox="0 0 20 20" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><path d="M10 4v12M4.8 7l10.4 6M15.2 7L4.8 13"/></svg>',
  send: '<svg viewBox="0 0 20 20" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M10 15V5M5.5 9.5L10 5l4.5 4.5"/></svg>',
};

const escapeHtml = (text: string) =>
  text.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c] ?? c);

/** 제타처럼 *...* 는 기울임(서술)으로, 줄바꿈은 문단으로 그립니다. */
function paragraphs(text: string, emClass: string): string {
  return text
    .split('\n')
    .map((line) => {
      const html = escapeHtml(line).replace(/\*([^*]+)\*/g, `<em class="${emClass}">$1</em>`);
      return `<p>${html}</p>`;
    })
    .join(' ');
}

function buildItem(m: Message): HTMLElement {
  const item = document.createElement('div');
  item.setAttribute('data-index', String(m.index));
  item.setAttribute('data-key', m.key);
  item.className = 'msg-item';
  if (m.role === 'user') {
    item.innerHTML =
      `<div id="${m.key}" class="msg"><div class="row row-user"><div class="col col-user">` +
      `<span class="nick">유저</span><div class="bubble-wrap"><div class="bubble bubble-user">` +
      `<div class="chat">${paragraphs(m.text, 'em-user')}</div></div></div></div>` +
      `<button type="button" class="avatar"><img width="32" height="32" alt="유저" src="${AVATAR('#6b5bd6')}"></button>` +
      `</div></div>`;
  } else {
    const cast: Speaker[] = m.cast ?? (m.speech.length ? [{ name: '캐릭터', color: '#d68a5b', speech: m.speech }] : []);
    item.innerHTML =
      `<div class="msg"><div class="row row-narration"><div class="narration">` +
      `<div class="chat chat-narration">${paragraphs(`*${m.narration}*`, 'em-narration')}</div></div></div>` +
      cast
        .map(
          (who) =>
            `<div class="row row-ai"><button type="button" class="avatar"><img width="32" height="32" alt="${escapeHtml(who.name)}" src="${AVATAR(who.color ?? '#d68a5b', m.cast ? Array.from(who.name)[0] : '')}"></button>` +
            `<div class="col"><span class="nick">${escapeHtml(who.name)}</span><div class="bubble bubble-ai"><div class="chat">` +
            `${who.speech.map((s) => paragraphs(s, 'em-user')).join(' ')}</div></div></div></div>`,
        )
        .join('') +
      `</div>`;
  }
  return item;
}

/* ---------- 메시지 목록 ---------- */

const list = () => document.querySelector<HTMLElement>('#zeta .list');

/** 가상 목록이 스크롤 뒤 항목을 새로 만드는 것처럼, 말풍선을 모두 지우고 새 요소로 다시 만듭니다. */
function recreateBubbles(): void {
  list()?.replaceChildren(...state.messages.map(buildItem));
}

function appendMessage(m: Message): HTMLElement {
  state.messages.push(m);
  const item = buildItem(m);
  list()?.append(item);
  const scroller = document.querySelector('#zeta .scroller');
  scroller?.scrollTo({ top: scroller.scrollHeight });
  return item;
}

function send(): void {
  const text = state.appValue;
  if (state.disabled || text.trim() === '') return;
  state.appValue = '';
  const textarea = currentTextarea();
  if (textarea) textarea.value = '';
  updateComposer();
  appendMessage({ role: 'user', key: `message-MESSAGE-h${Date.now()}`, index: state.nextIndex++, text });

  // 캐릭터 답변. 실제 제타에서 본 대로(2026-12-09) 받는 동안에는 전송 버튼이 비활성이고,
  // 답변의 data-key는 다 받은 뒤에도 local-reply-N으로 남습니다(새로고침해야 message-...가 됩니다).
  // 실제 제타는 내 메시지의 키도 다 받을 때까지 pending-...으로 두지만, 여기서는 바로 저장된 것으로 둡니다.
  state.generating = true;
  updateComposer();
  setTimeout(() => {
    const replyNo = state.nextReply++;
    const reply: AiMessage = { role: 'ai', key: `local-reply-${replyNo}`, index: state.nextIndex++, narration: '캐릭터가 잠시 생각에 잠긴다.', speech: [] };
    const item = appendMessage(reply);
    setTimeout(() => {
      // 화면을 찍는 스크립트가 긴 대사를 넣어 볼 수 있게 window.__harnessReply로 답을 바꿀 수 있습니다.
      // window.__harnessTurn이나 "다음 답변" 설정으로 인물이 여럿인 답변, 서술만 있는 답변을 만듭니다.
      const hooks = window as unknown as { __harnessReply?: string; __harnessTurn?: Turn };
      const turn = hooks.__harnessTurn ?? TURNS[nextTurn] ?? null;
      if (turn?.narration) reply.narration = turn.narration;
      if (turn?.cast) reply.cast = turn.cast;
      else reply.speech = [hooks.__harnessReply ?? '...그래, 알았어.'];
      const fresh = buildItem(reply);
      item.replaceWith(fresh);
      state.generating = false;
      updateComposer();
    }, 600);
  }, 500);
}

/* ---------- 입력 영역 ---------- */

const currentTextarea = () => document.querySelector<HTMLTextAreaElement>('[data-testid="composer-input-box"] textarea');

function acceptsInput(event: Event): boolean {
  if (state.inputMode === 'all') return true;
  if (!event.isTrusted) return false;
  if (state.inputMode === 'trusted') return true;
  const input = event as InputEvent;
  if (input.inputType === 'insertFromPaste') return true;
  return input.data == null || input.data.length <= 1 || input.inputType === 'insertCompositionText';
}

function buildDock(): HTMLElement {
  const dock = document.createElement('div');
  dock.setAttribute('data-testid', 'chat-bottom-dock');
  dock.className = 'dock';
  dock.innerHTML =
    `<div class="dock-fade"><div class="dock-row">` +
    `<div data-testid="composer-input-box" class="composer">` +
    `<div class="left-group">` +
    `<div data-testid="action-panel-button" class="slot"><button type="button" aria-label="웹툰" class="round-btn">${ICON.webtoon}</button></div>` +
    `<div class="slot"><button type="button" aria-label="Suggested replies" class="pill-btn">${ICON.spark}<span>무료</span></button></div>` +
    `</div>` +
    `<textarea name="message" aria-label="내용 입력하기" placeholder="내용 입력하기" maxlength="5000" rows="1" autocomplete="on"></textarea>` +
    `<div class="right-group">` +
    `<span class="slot"><button type="button" aria-label="Insert asterisk" class="plain-btn">${ICON.asterisk}</button></span>` +
    `<span class="contents"><button type="button" aria-label="Send" data-testid="chat-send-button" class="send-btn">${ICON.send}</button></span>` +
    `</div>` +
    `<span aria-hidden="true" class="mirror"></span>` +
    `</div></div></div>`;

  const textarea = dock.querySelector('textarea') as HTMLTextAreaElement;
  textarea.value = state.appValue;
  textarea.addEventListener('compositionstart', () => (state.composing = true));
  textarea.addEventListener('compositionend', () => (state.composing = false));
  textarea.addEventListener('input', (event) => {
    if (acceptsInput(event)) state.appValue = textarea.value;
    updateComposer();
  });
  textarea.addEventListener('keydown', (event) => {
    if (event.key === 'Enter' && !event.shiftKey && !event.isComposing) {
      event.preventDefault();
      send();
    }
  });
  dock.querySelector('[aria-label="Insert asterisk"]')?.addEventListener('click', () => {
    state.appValue += '*';
    textarea.value = state.appValue;
    textarea.focus();
    updateComposer();
  });
  dock.querySelector('[data-testid="chat-send-button"]')?.addEventListener('click', send);
  return dock;
}

/** 입력 영역을 통째로 다시 그립니다. 새 textarea와 새 버튼이 생깁니다. */
function redrawComposer(): void {
  document.querySelector('[data-testid="chat-bottom-dock"]')?.replaceWith(buildDock());
  updateComposer();
}

function updateComposer(): void {
  const textarea = currentTextarea();
  const sendButton = document.querySelector<HTMLButtonElement>('[data-testid="chat-send-button"]');
  if (textarea) textarea.disabled = state.disabled;
  // 실제 제타의 전송 버튼은 입력창이 비어 있어도 활성이고, 답변을 받는 동안에만 비활성입니다.
  if (sendButton) sendButton.disabled = state.disabled || state.generating;
  const out = document.querySelector('#app-value');
  if (out) out.textContent = state.appValue === '' ? '(비어 있음)' : state.appValue;
}

/** 제어 컴포넌트의 다시 그리기: 앱이 모르는 값은 앱의 값으로 되돌립니다. */
setInterval(() => {
  const textarea = currentTextarea();
  if (textarea && !state.composing && textarea.value !== state.appValue) {
    textarea.value = state.appValue;
  }
}, 100);

/* ---------- 연습용 도구 ---------- */

function buildTools(): HTMLElement {
  const tools = document.createElement('div');
  tools.id = 'harness-tools';
  tools.innerHTML =
    `<strong>연습용 페이지</strong>` +
    `<button type="button" data-tool="redraw">입력 영역 다시 그리기</button>` +
    `<button type="button" data-tool="recreate">말풍선 다시 만들기</button>` +
    `<button type="button" data-tool="disable" aria-pressed="false">입력 막기</button>` +
    `<button type="button" data-tool="ad" aria-pressed="false">광고 덮기</button>` +
    `<label>입력 인식 <select data-tool="mode"><option value="all">모든 input 이벤트</option><option value="trusted">브라우저 입력만</option><option value="keys">키 입력만</option></select></label>` +
    `<label>너비 <select data-tool="width"><option value="720">720px</option><option value="480">480px</option><option value="360">360px</option></select></label>` +
    `<label>방 <select data-tool="room"><option value="harness-room-a">방 A</option><option value="harness-room-b">방 B</option></select></label>` +
    `<label>다음 답변 <select data-tool="turn"><option value="one">한 명</option><option value="two">두 명</option><option value="three">세 명</option><option value="narration">서술만</option></select></label>` +
    `<button type="button" data-tool="reset">저장 지우기</button>` +
    `<span class="readout">앱이 받은 입력: <output id="app-value"></output></span>` +
    `<span class="readout">저장된 운: <output id="stored-luck"></output></span>`;

  tools.addEventListener('click', (event) => {
    const tool = (event.target as Element).closest<HTMLElement>('button[data-tool]');
    switch (tool?.dataset.tool) {
      case 'redraw':
        return redrawComposer();
      case 'recreate':
        return recreateBubbles();
      case 'disable':
        state.disabled = !state.disabled;
        tool.setAttribute('aria-pressed', String(state.disabled));
        return updateComposer();
      case 'ad':
        return toggleAd(tool);
      case 'reset':
        harnessChrome().resetStorage();
        return location.reload();
    }
  });
  tools.addEventListener('change', (event) => {
    const select = event.target as HTMLSelectElement;
    if (select.dataset.tool === 'mode') state.inputMode = select.value as InputMode;
    if (select.dataset.tool === 'width') document.documentElement.style.setProperty('--frame-width', `${select.value}px`);
    if (select.dataset.tool === 'room') harnessChrome().setRoom(select.value);
    if (select.dataset.tool === 'turn') nextTurn = select.value;
  });
  return tools;
}

function toggleAd(button: HTMLElement): void {
  const portal = document.querySelector('#portal-container');
  if (!portal) return;
  const on = portal.childElementCount === 0;
  portal.innerHTML = on
    ? `<div class="ad-overlay"><div class="ad-card"><p>광고를 보면 대화를 이어 갈 수 있어요.</p><button type="button" data-close-ad>닫기</button></div></div>`
    : '';
  portal.querySelector('[data-close-ad]')?.addEventListener('click', () => toggleAd(button));
  button.setAttribute('aria-pressed', String(on));
}

interface HarnessChrome {
  currentRoom(): string;
  setRoom(id: string): void;
  resetStorage(): void;
  dump(): Record<string, unknown>;
}
const harnessChrome = () => (window as unknown as { __harnessChrome: HarnessChrome }).__harnessChrome;

function showStoredLuck(): void {
  const out = document.querySelector('#stored-luck');
  const room = harnessChrome().dump()[`room:${harnessChrome().currentRoom()}`] as { luck?: number; pending?: unknown } | undefined;
  if (out) out.textContent = `${room?.luck ?? 0}개${room?.pending ? ' · 대기 중인 판정 있음' : ''}`;
}

/* ---------- 시작 ---------- */

function mount(): void {
  const zeta = document.createElement('div');
  zeta.id = 'zeta';
  zeta.innerHTML = '<div class="scroller"><div class="list"></div></div>';
  const portal = document.createElement('div');
  portal.id = 'portal-container';
  document.body.append(buildTools(), zeta, portal);
  zeta.append(buildDock());
  recreateBubbles();
  updateComposer();
  const roomSelect = document.querySelector<HTMLSelectElement>('select[data-tool="room"]');
  if (roomSelect) roomSelect.value = harnessChrome().currentRoom();
  setInterval(showStoredLuck, 300);
  showStoredLuck();
}

mount();

(window as unknown as { __harness: unknown }).__harness = {
  appValue: () => state.appValue,
  messages: () => state.messages,
  setInputMode: (mode: InputMode) => (state.inputMode = mode),
  redrawComposer,
  recreateBubbles,
  /** 다음 답변의 모양을 고릅니다(one, two, three, narration). */
  setNextTurn: (name: string) => (nextTurn = name in TURNS ? name : 'one'),
};
