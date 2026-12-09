// 설명서(docs/설명서)에 넣을 기능 화면을 찍습니다. 가짜 제타 페이지(연습용 페이지)에 실제 익스텐션(dist/)을 올려 찍습니다.
// 실제 제타 계정 화면은 쓰지 않습니다(유저 이름과 다른 사람의 캐릭터 그림이 들어가기 때문입니다).
//   저장소 루트에서: npm run build && node scripts/docs-shots.mjs [장면...]
//   장면: input margin intro wide cast strip encounter crisis luck themes popup (주지 않으면 모두)
//   intro는 와이드 도입(shot-03)만, wide는 도입과 결과(shot-03, shot-04, shot-04b)를 찍습니다.
//   encounter는 키가 없을 때 기본 규칙이 띄우는 작은 알림(shot-07), crisis는 판단 모델 키가 있을 때의 큰 알림(shot-07b, shot-07c)입니다.
//   OUT=폴더 로 담을 곳을 바꿉니다(처음 값은 docs/설명서/images).
//   INTRO_AT=ms 와이드 도입 장면을 내 말풍선이 빛난 뒤 몇 ms의 프레임에서 고를지(주지 않으면 빛남과 결과 사이 한가운데). DUMP=1이면 도입의 프레임을 OUT/frames/에 모두 남깁니다.
// 굴림 결과는 무작위라 장면마다 등급과 눈이 달라집니다. 와이드 결과는 성공 쪽과 실패 쪽이 둘 다 나올 때까지(최대 10번) 굴립니다.
// 창은 1440x900입니다. 연습용 페이지의 개발용 도구 줄(#harness-tools)은 감춥니다.
// 장면마다 새 브라우저 프로필을 열어, 앞 장면의 운이나 기록이 다음 장면에 남지 않게 합니다.
// 상대 캐릭터의 프로필 그림은 익스텐션의 기본 남자 그림(public/themes/pt-default-m.webp)을 씁니다.
// 가짜 제타가 말풍선의 아바타를 그릴 때 window.__harnessPortraits[이름]이 있으면 그 그림을 쓰게 바꿔 올립니다.
import { mkdtempSync, readFileSync, rmSync, mkdirSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { chromium } from './browser.mjs';

const extensionPath = resolve(process.env.DIST || 'dist');
const AVATAR_CALL = '${AVATAR(who.color';
const fakeZetaSource = readFileSync('harness/build/fake-zeta.js', 'utf8');
if (!fakeZetaSource.includes(AVATAR_CALL)) throw new Error('가짜 제타의 아바타 그리는 곳을 찾지 못했어요(harness/fake-zeta.ts가 바뀌었는지 보세요)');
const fakeZeta = fakeZetaSource.replace(AVATAR_CALL, '${window.__harnessPortraits?.[who.name] ?? AVATAR(who.color');
/** 상대 캐릭터의 프로필 그림. 판은 아바타 img의 src를 그대로 읽으므로 data URL로 넣습니다. */
const MAN = 'data:image/webp;base64,' + readFileSync('public/themes/pt-default-m.webp').toString('base64');
/** 인카운터 판단 모델의 주소(src/core/jev.ts의 JEV_ENDPOINT). 실제로 내보내지 않고 crisis 장면에서만 가로채 답합니다. */
const JEV_URL = 'https://api.typesafe.ai/v1/systemone';
const harnessCss = readFileSync('harness/harness.css', 'utf8') + '\n#harness-tools{display:none!important}';
const OUT = process.env.OUT || 'docs/설명서/images';
mkdirSync(OUT, { recursive: true });
const W = 1440;
const H = 900;
const CHAT_W = 480;
// 채팅 칸은 가운데에 둡니다(shots-intro.mjs와 같은 셈). 1440에서는 왼쪽 끝이 480입니다.
const CHAT_X = Math.max(0, Math.min((W - CHAT_W) / 2, W - CHAT_W - 340));
const outerPage = '<!doctype html><html><head><meta charset="utf-8"><style>html,body{margin:0;height:100%;background:#000}iframe{border:0;display:block;margin:0 0 0 ' + CHAT_X + 'px;width:min(100%,' + CHAT_W + 'px);height:100%}</style></head><body><iframe src="https://frame.pingpong.ai/v1/index.html#run=1&host=zeta-ai.io"></iframe></body></html>';
const framePage = '<!doctype html><html lang="ko"><head><meta charset="utf-8"><style>' + harnessCss + '</style></head><body><script>window.__harnessChrome = { currentRoom: () => "", setRoom() {}, resetStorage() {}, dump: () => ({}) };</script><script>' + fakeZeta.replace(/<\/script/g, '<\\/script') + '</script></body></html>';

const THEMES = [
  ['default', '기본'],
  ['romance', '로맨스'],
  ['academy', '학원'],
  ['fantasy', '판타지'],
  ['battle', '판타지 전투'],
  ['noir', '느와르'],
  ['east', '동양'],
];
const ATTEMPT = '*숨을 고르고, 그의 손목을 낚아채며* 이번엔 안 놓쳐.';
const REPLY = '*검을 거두며 한참을 말없이 바라본다* 그래, 알았어. 하지만 이번이 마지막이야.';
/** 인물이 셋인 답변(shots-cast.mjs의 로맨스 대본). 마지막 인물이 주인공입니다. */
const CAST_TURN = {
  narration: '정류장 지붕 끝에서 빗물이 떨어진다.',
  cast: [
    { name: '하린', color: '#d9a13b', speech: ['어, 이안아? 너희 둘이 아는 사이였어?'] },
    { name: '도현', color: '#4a7fb0', speech: ['나 먼저 갈게. 둘이 할 얘기 있는 것 같네.'] },
    { name: '이안', color: '#c0577a', speech: ['*우산을 기울여 주며*', '비 오는데 왜 여기 서 있어. 혹시 나 기다렸어?'] },
  ],
};
const CAST_ATTEMPT = '*우산 아래로 한 걸음 다가서며* 너 기다린 거 맞아.';

/**
 * 인카운터(기본 규칙). 마지막 대사가 대답을 요구하고(물음) 해명 요구("왜 이래")와 불이익("나 그냥 갈 거")이 함께 있어
 * src/core/encounter-local.ts가 대립으로 봅니다. 보내는 말은 그 답변으로 이어지는 내 말이고, 입력창의 시도는 그 물음에 답합니다.
 */
const CLASH_SENT = '*어색하게 웃으며 손을 흔든다* 왔어? 오늘 왜 이렇게 조용해.';
const CLASH_TURN = {
  narration: '카페 창가 자리. 그의 커피는 이미 식어 있다.',
  cast: [{ name: '이안', color: '#c0577a', speech: ['*팔짱을 끼며*', '왜 이래? 어제 그 사람 누구야. 대답 안 하면 나 그냥 갈 거야.'] }],
};
const CLASH_ATTEMPT = '*한숨을 쉬고 눈을 맞추며* 사촌 동생이야. 사진 보여 줄게.';

/** 인카운터(판단 모델). 몸이 위험해지는 추격 장면이고, 판단 요청에는 "위협과 위험이 있다"는 점수로 답해 위기(강함)가 됩니다. */
const CRISIS_SENT = '*가방을 끌어안고 어두운 골목으로 뛰어든다*';
const CRISIS_TURN = {
  narration: '비에 젖은 골목. 깜빡이는 가로등 아래로 그림자 하나가 따라붙는다.',
  cast: [{ name: '레온', color: '#7a8796', speech: ['*뒤에서 발소리가 빨라진다*', '거기 서! 도망가 봐야 소용없어.'] }],
};
const CRISIS_ATTEMPT = '*골목 끝 담장을 향해 몸을 날린다*';
const CRISIS_SCORES = { closed: 0.05, demand: 0.6, force: 0.85, account: 0.05, sanction: 0.1, stakes: 0.9, inner: 0.2, threat: 0.95, danger: 0.95 };
/** 여정 줄에 놓을 지난 판정 다섯. 눈은 등급 표(src/core/dice-table.ts)의 차이 구간에 맞췄습니다. */
const HISTORY = [
  ['a', 9, 4, 'yes'],
  ['b', 7, 6, 'yes-but'],
  ['c', 4, 5, 'no-but'],
  ['d', 12, 2, 'yes-and'],
  ['e', 2, 8, 'no'],
].map(([id, final, foe, answerId]) => ({ id, face: final, final, foe: [foe], foeFinal: foe, luckUsed: false, answerId, rolledAt: 1, outcome: 'sent', endedAt: 2 }));

const log = (file, line) => console.log('찍었어요: ' + file + '  ' + line);

/**
 * 새 프로필로 브라우저를 열고 방 하나를 엽니다. seed는 열기 전에 저장소에 넣을 값입니다({room}은 방 id로 바꿉니다).
 * jev를 주면 판단 모델로 가는 요청을 가로채 그 점수로 답합니다(scripts/check-extension.mjs와 같은 방법). 주지 않으면 막습니다.
 */
async function openRoom(room, seed = {}, { jev } = {}) {
  const dir = mkdtempSync(join(tmpdir(), 'zeta-dice-docs-'));
  const context = await chromium.launchPersistentContext(dir, {
    channel: 'chromium',
    headless: true,
    viewport: { width: W, height: H },
    args: ['--disable-extensions-except=' + extensionPath, '--load-extension=' + extensionPath, '--use-angle=swiftshader', '--enable-unsafe-swiftshader'],
  });
  const jevCalls = [];
  await context.route('**/*', (route) => {
    const url = route.request().url();
    if (url.startsWith('chrome-extension://')) return route.continue();
    if (url.startsWith('https://zeta-ai.io/')) return route.fulfill({ contentType: 'text/html', body: outerPage });
    if (url.startsWith('https://frame.pingpong.ai/')) return route.fulfill({ contentType: 'text/html', body: framePage });
    if (url === JEV_URL && jev) {
      jevCalls.push(route.request().postDataJSON()?.state?.character_reply ?? '');
      return route.fulfill({ json: { model: 'docs-shots', answers: Object.fromEntries(Object.entries(jev).map(([id, noul]) => [id, { noul }])) } });
    }
    return route.abort();
  });
  let [worker] = context.serviceWorkers();
  worker ??= await context.waitForEvent('serviceworker', { timeout: 10000 });
  const today = await worker.evaluate(() => {
    // src/core/room-state.ts의 luckDayOf와 같은 셈(하루는 오전 9시에 바뀝니다).
    const d = new Date(Date.now() - 9 * 3600 * 1000);
    const two = (n) => String(n).padStart(2, '0');
    return d.getFullYear() + '-' + two(d.getMonth() + 1) + '-' + two(d.getDate());
  });
  await worker.evaluate(
    ([room, seed, today]) =>
      chrome.storage.local.set({
        'stage-rolled': true,
        'encounter-enabled': false,
        'stage-full': 'always',
        'me-portrait': 'f',
        ['room:' + room]: { luck: 2, luckDay: today, pending: null, history: [] },
        ...Object.fromEntries(Object.entries(seed).map(([k, v]) => [k.replace('{room}', room), v])),
      }),
    [room, seed, today],
  );
  const page = await context.newPage();
  await page.goto('https://zeta-ai.io/ko/rooms/' + room);
  const frame = page.frameLocator('iframe');
  const chat = () => page.frames().find((f) => f.url().startsWith('https://frame.pingpong.ai/'));
  const stage = page.locator('zeta-dice-stage');
  await stage.and(page.locator('[data-on="true"]')).waitFor({ timeout: 10000 });
  await page.waitForTimeout(900);
  const until = (fn, arg, timeout = 8000) =>
    page.waitForFunction(
      ([src, a]) => {
        const root = document.querySelector('zeta-dice-stage')?.shadowRoot;
        return root ? new Function('root', 'arg', 'return (' + src + ')(root, arg)')(root, a) : false;
      },
      [fn.toString(), arg],
      { timeout, polling: 16 },
    );
  const r = {
    context,
    room,
    worker,
    page,
    frame,
    chat,
    stage,
    today,
    until,
    pad: stage.locator('.pad'),
    text: frame.locator('[data-testid="composer-input-box"] textarea'),
    send: frame.locator('[data-testid="chat-send-button"]'),
    set: (values) => worker.evaluate((v) => chrome.storage.local.set(v), values),
    /** 연습용 입력창은 한 줄 높이라 긴 시도는 앞이 잘립니다. 찍을 때만 입력창을 글 길이만큼 늘립니다. */
    growInput: () =>
      r.text.evaluate((t) => {
        t.style.height = 'auto';
        t.style.height = t.scrollHeight + 'px';
      }),
    /** 지문이 입력창에 다 붙을 때까지 기다립니다. */
    attached: () => chat().waitForFunction(() => /\[판정:/.test(document.querySelector('textarea')?.value ?? ''), null, { timeout: 10000 }),
    /** 입력창의 글을 보내고 가짜 제타가 답할 때까지 기다립니다. */
    sendAndWait: async () => {
      await r.send.dispatchEvent('click');
      await page.waitForTimeout(2000);
    },
    /** 다음 답변의 모양을 정해 둡니다. */
    nextTurn: (turn) => chat().evaluate((t) => (window.__harnessTurn = t), turn),
    /** 이 이름의 인물은 아바타에 이 그림을 씁니다. 다음에 그리는 말풍선부터 바뀝니다. */
    portraits: (map) => chat().evaluate((m) => (window.__harnessPortraits = m), map),
    /** 판단 모델에 보낸 답변 글(가로챈 것) */
    jevCalls,
    close: async () => {
      await context.close();
      rmSync(dir, { recursive: true, force: true });
    },
  };
  return r;
}

const save = (page, file, clip) => page.screenshot({ path: OUT + '/' + file, ...(clip ? { clip } : {}) });
const box = async (locator) => (await locator.boundingBox()) ?? { x: 0, y: 0, width: 0, height: 0 };
/** 채팅 칸에서 위아래만 고른 자르기 */
const chatClip = (top, bottom, pad = 0) => {
  const y = Math.max(0, Math.round(top));
  return { x: CHAT_X - pad, y, width: CHAT_W + pad * 2, height: Math.min(H, Math.round(bottom)) - y };
};

/**
 * 와이드로 한 번 굴립니다. after(kind)는 결과가 나온 직후에 부릅니다. 끝나면 지문을 보내고 답을 기다립니다.
 * 앞 굴림이 대실패면 액운이 붙어 상대 주사위가 둘이 되므로, 굴리기 전에 방 상태를 비워 늘 하나씩 맞굴리게 합니다.
 */
async function rollWide(r, attempt, after) {
  await r.set({ ['room:' + r.room]: { luck: 2, luckDay: r.today, pending: null, history: [] } });
  await r.text.fill(attempt);
  await r.page.waitForTimeout(1100);
  await r.pad.dispatchEvent('pointerdown', { button: 0 });
  const kind = await r.until((root) => root.querySelector('.root').dataset.vfx, null, 12000).then((h) => h.jsonValue());
  await after?.(kind);
  await r.until((root) => root.querySelector('.root').dataset.full === 'false', null, 10000);
  await r.attached();
  const verdict = await r.text.inputValue();
  await r.sendAndWait();
  return { kind, verdict };
}
const success = (kind) => kind === 'good' || kind === 'crit';
const verdictLine = (value) => (value.match(/\[판정:[^\]]*\]/) ?? [''])[0];

/**
 * 와이드 도입(shot-03): 왼쪽 위 상대 말풍선과 오른쪽 아래 내 시도 말풍선이 다 써진 순간을 찍습니다.
 * 상대는 기본 남자 그림입니다. 데우기 굴림 뒤에 온 답변부터 그 그림으로 그려집니다.
 */
async function captureIntro(r) {
  await r.portraits({ 캐릭터: MAN });
  await r.chat().evaluate((line) => (window.__harnessReply = line), REPLY);
  // 처음 여는 전체 화면은 큰 캔버스와 테마 그림을 준비하느라 멈칫합니다. 한 번 굴려 데워 둡니다.
  await rollWide(r, ATTEMPT);
  // 도입은 프레임 흐름(screencast)에서 고릅니다. 낱장 찍기는 한 장에 수백 ms가 걸려 말풍선이 써지는 순간을 놓칩니다.
  const cdp = await r.context.newCDPSession(r.page);
  const frames = [];
  cdp.on('Page.screencastFrame', ({ data, metadata, sessionId }) => {
    frames.push({ at: metadata.timestamp * 1000, data });
    void cdp.send('Page.screencastFrameAck', { sessionId }).catch(() => {});
  });
  await r.page.evaluate(() => {
    const root = document.querySelector('zeta-dice-stage').shadowRoot;
    window.__marks = {};
    const mark = (name) => (window.__marks[name] ??= performance.timeOrigin + performance.now());
    // 앞 굴림에서 남은 속성값에 속지 않도록, 내 말풍선의 속성이 실제로 바뀐 때만 적습니다.
    const me = root.querySelector('.me-say');
    new MutationObserver((records) => {
      for (const rec of records) {
        if (rec.attributeName === 'data-stage' && me.dataset.stage === 'open' && rec.oldValue !== 'open') mark('meOpen');
        if (rec.attributeName === 'data-flash' && me.dataset.flash === 'true' && rec.oldValue !== 'true') mark('flash');
      }
    }).observe(me, { attributes: true, attributeOldValue: true });
    const top = root.querySelector('.root');
    new MutationObserver((records) => {
      for (const rec of records) if (rec.attributeName === 'data-vfx' && top.dataset.vfx && !rec.oldValue) mark('vfx');
    }).observe(top, { attributes: true, attributeOldValue: true });
  });
  await cdp.send('Page.startScreencast', { format: 'jpeg', quality: 95, everyNthFrame: 1 });
  await rollWide(r, ATTEMPT, () => cdp.send('Page.stopScreencast'));
  const m = await r.page.evaluate(() => window.__marks);
  if (process.env.DUMP) {
    mkdirSync(OUT + '/frames', { recursive: true });
    for (const f of frames) writeFileSync(OUT + '/frames/' + String(Math.round(f.at - m.flash) + 5000).padStart(5, '0') + '.jpg', Buffer.from(f.data, 'base64'));
    console.log(JSON.stringify({ meOpen: m.meOpen - m.flash, first: frames[0].at - m.flash, last: frames.at(-1).at - m.flash }));
  }
  // 내 말풍선이 빛난 때와 결과가 나온 때의 한가운데. 두 말풍선은 결과가 나올 때까지 남아 있어 이 구간이면 둘 다 다 써져 있습니다.
  // 이 환경(소프트웨어 렌더링)에서 프레임은 속성이 바뀐 때보다 0.3~0.45초 늦게 그려지므로 그만큼 늦춰 고릅니다.
  const at = process.env.INTRO_AT ? m.flash + Number(process.env.INTRO_AT) : (m.flash + m.vfx) / 2 + 350;
  const pick = frames.reduce((best, f) => (Math.abs(f.at - at) < Math.abs(best.at - at) ? f : best), frames[0]);
  const png = await r.context.newPage();
  await png.setContent('<style>html,body{margin:0;background:#000}img{display:block;width:' + W + 'px;height:' + H + 'px}</style><img src="data:image/jpeg;base64,' + pick.data + '">');
  await png.locator('img').evaluate((img) => img.decode());
  await png.screenshot({ path: OUT + '/shot-03-wide-intro.png' });
  await png.close();
  log('shot-03-wide-intro.png', '프레임 ' + frames.length + '장 가운데 빛남 뒤 ' + Math.round(pick.at - m.flash) + 'ms');
}

/* ---------- 장면 ---------- */

const SCENES = {
  /** 입력창의 주사위 버튼과 열린 확률 패널 */
  async input() {
    const r = await openRoom('docs-input');
    try {
      await r.text.fill('*조심스럽게 문고리를 돌려 본다.*');
      await r.frame.locator('zeta-dice-button button').click();
      const panel = r.frame.locator('zeta-dice-panel');
      await panel.locator('[data-action="roll"]').waitFor();
      await r.page.waitForTimeout(400);
      const top = (await box(panel)).y;
      await save(r.page, 'shot-01-input.png', chatClip(top - 40, H));
      log('shot-01-input.png', '확률 패널');
    } finally {
      await r.close();
    }
  },

  /** 오른쪽 여백의 쉬는 판과 채팅 */
  async margin() {
    const r = await openRoom('docs-margin', { 'room:{room}': { luck: 2, pending: null, history: HISTORY } });
    try {
      await r.set({ 'room:docs-margin': { luck: 2, luckDay: r.today, pending: null, history: HISTORY } });
      await r.text.fill('*조심스럽게 문고리를 돌려 본다.*');
      await r.page.waitForTimeout(1500);
      await save(r.page, 'shot-02-margin.png');
      log('shot-02-margin.png', '쉬는 판');
    } finally {
      await r.close();
    }
  },

  /** 와이드의 도입(말풍선 둘)만 */
  async intro() {
    const r = await openRoom('docs-wide', { 'theme:{room}': 'romance' });
    try {
      await captureIntro(r);
    } finally {
      await r.close();
    }
  },

  /** 와이드의 도입(말풍선 둘)과 결과(성공 쪽, 실패 쪽) */
  async wide() {
    const r = await openRoom('docs-wide', { 'theme:{room}': 'romance' });
    try {
      await captureIntro(r);

      const got = { good: false, bad: false };
      for (let round = 0; round < 10 && !(got.good && got.bad); round++) {
        const { kind, verdict } = await rollWide(r, ATTEMPT, async (kind) => {
          const side = success(kind) ? 'good' : 'bad';
          if (got[side]) return;
          got[side] = true;
          await r.page.waitForTimeout(650);
          await save(r.page, side === 'good' ? 'shot-04-wide-result.png' : 'shot-04b-wide-result-fail.png');
          log(side === 'good' ? 'shot-04-wide-result.png' : 'shot-04b-wide-result-fail.png', kind);
        });
        console.log('굴림 ' + round + ': ' + kind + ' ' + verdictLine(verdict));
      }
    } finally {
      await r.close();
    }
  },

  /** 인물이 셋인 턴의 와이드 */
  async cast() {
    const r = await openRoom('docs-cast', { 'theme:{room}': 'romance' });
    try {
      await r.portraits({ 이안: MAN });
      await r.nextTurn(CAST_TURN);
      await r.text.fill('*주위를 둘러본다*');
      await r.sendAndWait();
      // 데우기를 겸한 첫 굴림. 보낸 뒤에도 같은 모양의 답이 옵니다(rollWide가 굴리기 전에 방 상태를 비웁니다).
      await rollWide(r, CAST_ATTEMPT);
      await rollWide(r, CAST_ATTEMPT, async () => {
        await r.page.waitForTimeout(650);
        await save(r.page, 'shot-05-cast.png');
      });
      log('shot-05-cast.png', '인물 셋');
    } finally {
      await r.close();
    }
  },

  /** 굴린 뒤 입력창 위 띠와 지문, 보낸 말풍선의 배지 */
  async strip() {
    const r = await openRoom('docs-strip', { 'stage-full': 'off' });
    try {
      await r.text.fill('*조심스럽게 문고리를 돌려 본다.*');
      await r.page.waitForTimeout(900);
      await r.pad.dispatchEvent('pointerdown', { button: 0 });
      await r.frame.locator('zeta-dice-strip .text').filter({ hasText: '붙였어요' }).waitFor({ timeout: 10000 });
      await r.attached();
      await r.page.waitForTimeout(400);
      // 연습용 페이지의 입력창은 한 줄 높이라 지문 끝만 보입니다. 이 장면에서만 입력창을 글 길이만큼 늘려 지문 전체를 보입니다.
      await r.text.evaluate((t) => {
        t.style.height = 'auto';
        t.style.height = t.scrollHeight + 'px';
      });
      await r.page.waitForTimeout(200);
      const strip = await box(r.frame.locator('zeta-dice-strip'));
      await save(r.page, 'shot-06-strip.png', chatClip(strip.y - 60, H));
      log('shot-06-strip.png', verdictLine(await r.text.inputValue()));
      await r.sendAndWait();
      const badge = r.frame.locator('[data-key^="message-MESSAGE-h"] zeta-dice-badge').last();
      await badge.waitFor({ timeout: 5000 });
      const bubble = await box(r.frame.locator('[data-key^="message-MESSAGE-h"]').last());
      await save(r.page, 'shot-06b-badge.png', chatClip(bubble.y - 30, bubble.y + bubble.height + 150));
      log('shot-06b-badge.png', await badge.getAttribute('data-label'));
    } finally {
      await r.close();
    }
  },

  /**
   * 인카운터, 기본 규칙(shot-07): 키가 없는 처음 상태에서 실제로 뜨는 작은 알림.
   * 저장소에 값을 넣지 않고, 메시지를 보내 가짜 제타가 답하게 한 뒤 프레임 안의 기본 규칙(src/core/encounter-local.ts)이 판단해 띄우게 합니다.
   */
  async encounter() {
    const r = await openRoom('docs-enc', { 'encounter-enabled': true, 'theme:{room}': 'romance' });
    try {
      await r.portraits({ 이안: MAN });
      await r.nextTurn(CLASH_TURN);
      await r.text.fill(CLASH_SENT);
      await r.sendAndWait();
      const chip = r.stage.locator('.enc');
      await chip.waitFor({ state: 'visible', timeout: 8000 });
      const status = (await r.worker.evaluate(() => chrome.storage.local.get('encounter-status')))['encounter-status'];
      const active = (await r.worker.evaluate((key) => chrome.storage.local.get(key), 'enc:docs-enc'))['enc:docs-enc']?.active;
      if (status?.by !== 'local' || active?.kind !== 'clash' || active?.level !== 'weak') throw new Error('기본 규칙의 대립(작게)이 아니에요: ' + JSON.stringify({ status, active }));
      if (r.jevCalls.length) throw new Error('키가 없는데 판단 모델로 보냈어요');
      // 알림이 뜬 뒤에 시도를 씁니다(뜨기 전에 쓰기 시작하면 방해하지 않으려고 띄우지 않습니다).
      await r.page.waitForTimeout(600);
      await r.text.fill(CLASH_ATTEMPT);
      await r.growInput();
      await r.page.waitForTimeout(900);
      await save(r.page, 'shot-07-encounter.png');
      log('shot-07-encounter.png', '기본 규칙 ' + status.by + ' ' + active.kind + ' ' + active.level + ' · ' + (await chip.textContent()));
    } finally {
      await r.close();
    }
  },

  /**
   * 인카운터, 판단 모델(shot-07b, shot-07c): 키가 있을 때의 큰 알림(위기).
   * 판단 요청은 실제 판단 모델로 내보내지 않고 가로채 "위협과 위험이 있다"는 점수로 답합니다. 그 뒤 화면에 띄우는 길은 실제와 같습니다.
   */
  async crisis() {
    const r = await openRoom('docs-crisis', { 'encounter-enabled': true, 'encounter-key': 'docs-shots-key', 'theme:{room}': 'noir' }, { jev: CRISIS_SCORES });
    try {
      await r.portraits({ 레온: MAN });
      await r.nextTurn(CRISIS_TURN);
      await r.text.fill(CRISIS_SENT);
      await r.send.dispatchEvent('click');
      // 등장 연출은 1.25초 만에 지나갑니다. 연출을 베낀 사본을 원하는 시각에 멈춰 찍습니다(shots-encounter.mjs의 copyFx, freezeFx).
      await r.page.locator('zeta-dice-fx').waitFor({ state: 'attached', timeout: 10000 });
      await r.page.evaluate((at) => {
        const host = document.querySelector('zeta-dice-fx');
        const css = [...host.shadowRoot.adoptedStyleSheets].flatMap((sheet) => [...sheet.cssRules].map((rule) => rule.cssText)).join('\n');
        const copy = document.createElement('zeta-dice-fx-copy');
        copy.dataset.kind = host.dataset.kind;
        const root = copy.attachShadow({ mode: 'open' });
        root.innerHTML = '<style>' + css + '</style>' + host.shadowRoot.innerHTML;
        document.documentElement.append(copy);
        host.style.visibility = 'hidden';
        for (const animation of root.getAnimations()) {
          animation.pause();
          animation.currentTime = at;
        }
      }, 340);
      await save(r.page, 'shot-07b-encounter-fx.png');
      log('shot-07b-encounter-fx.png', '등장 연출 0.34초');
      await r.page.evaluate(() => document.querySelector('zeta-dice-fx-copy')?.remove());
      await r.page.locator('zeta-dice-fx').waitFor({ state: 'detached', timeout: 5000 });
      const status = (await r.worker.evaluate(() => chrome.storage.local.get('encounter-status')))['encounter-status'];
      const active = (await r.worker.evaluate((key) => chrome.storage.local.get(key), 'enc:docs-crisis'))['enc:docs-crisis']?.active;
      if (status?.by !== 'model' || active?.kind !== 'crisis' || active?.level !== 'strong') throw new Error('판단 모델의 위기(강함)가 아니에요: ' + JSON.stringify({ status, active }));
      console.log('판단 모델에 보낸 답변: ' + JSON.stringify(r.jevCalls));
      await r.page.waitForTimeout(500);
      await r.text.fill(CRISIS_ATTEMPT);
      await r.growInput();
      await r.page.waitForTimeout(900);
      await save(r.page, 'shot-07c-encounter-strong.png');
      log('shot-07c-encounter-strong.png', '판 위 명판 ' + (await r.stage.locator('.enc').textContent()) + ' · 판 둘레 ' + (await r.stage.locator('.root').getAttribute('data-enc-level')));
    } finally {
      await r.close();
    }
  },

  /** 운을 건 굴림과 액운이 붙은 굴림(우측 판) */
  async luck() {
    const right = { x: 960, y: 0, width: W - 960, height: H };
    let r = await openRoom('docs-luck', { 'stage-full': 'off' });
    try {
      await r.text.fill('*숨을 죽이고 자물쇠를 따 본다.*');
      await r.stage.locator('.luck').click();
      await r.page.waitForTimeout(900);
      await r.pad.dispatchEvent('pointerdown', { button: 0 });
      await r.frame.locator('zeta-dice-strip .text').filter({ hasText: '붙였어요' }).waitFor({ timeout: 10000 });
      await r.page.waitForTimeout(250);
      await save(r.page, 'shot-08-luck.png', right);
      log('shot-08-luck.png', verdictLine(await r.text.inputValue()));
    } finally {
      await r.close();
    }
    const cursed = HISTORY.slice(0, 4).concat({ ...HISTORY[4], id: 'f', face: 1, final: 1, foe: [11], foeFinal: 11, answerId: 'no-and' });
    r = await openRoom('docs-curse', { 'stage-full': 'off', 'room:{room}': { luck: 1, curse: true, pending: null, history: cursed } });
    try {
      await r.set({ 'room:docs-curse': { luck: 1, luckDay: r.today, curse: true, pending: null, history: cursed } });
      await r.text.fill('*숨을 죽이고 자물쇠를 따 본다.*');
      await r.page.waitForTimeout(1200);
      // 쉬는 판은 여백의 아래쪽에만 있으므로 판 둘레만 자릅니다.
      await save(r.page, 'shot-08b-curse-rest.png', { x: 960, y: 600, width: 340, height: H - 600 });
      log('shot-08b-curse-rest.png', '액운 쉬는 판');
      await r.pad.dispatchEvent('pointerdown', { button: 0 });
      await r.frame.locator('zeta-dice-strip .text').filter({ hasText: '붙였어요' }).waitFor({ timeout: 10000 });
      await r.page.waitForTimeout(250);
      await save(r.page, 'shot-08c-curse-roll.png', right);
      log('shot-08c-curse-roll.png', verdictLine(await r.text.inputValue()));
    } finally {
      await r.close();
    }
  },

  /** 테마 일곱의 와이드 결과를 한 장에 */
  async themes() {
    const tiles = [];
    const r = await openRoom('docs-themes');
    try {
      await r.chat().evaluate((line) => (window.__harnessReply = line), REPLY);
      await rollWide(r, ATTEMPT);
      for (const [theme, label] of THEMES) {
        await r.set({ 'theme:docs-themes': theme, 'me-portrait': theme === 'battle' || theme === 'east' ? 'm' : 'f' });
        await r.page.waitForTimeout(1200);
        await rollWide(r, ATTEMPT, async () => {
          await r.page.waitForTimeout(650);
          tiles.push([label, (await r.page.screenshot()).toString('base64')]);
        });
        console.log('테마: ' + theme);
      }
    } finally {
      await r.close();
    }
    const browser = await chromium.launch({ headless: true });
    const cell = 520;
    const sheet = await browser.newPage({ viewport: { width: cell * 3, height: 100 } });
    await sheet.setContent(
      '<meta charset="utf-8"><style>body{margin:0;background:#111;color:#ddd;font:600 15px sans-serif;display:grid;grid-template-columns:repeat(3,' + cell + 'px)}figure{margin:0}img{width:' + cell + 'px;display:block}figcaption{padding:6px 10px 12px}</style>' +
        tiles.map(([label, data]) => '<figure><img src="data:image/png;base64,' + data + '"><figcaption>' + label + '</figcaption></figure>').join(''),
    );
    await sheet.screenshot({ path: OUT + '/shot-09-themes.png', fullPage: true });
    await browser.close();
    log('shot-09-themes.png', '테마 ' + tiles.length + '개');
  },

  /** 팝업 */
  async popup() {
    const r = await openRoom('docs-popup', { 'theme:{room}': 'fantasy' });
    try {
      // 인카운터 스위치는 처음 값(켜짐)으로 둡니다.
      await r.worker.evaluate(() => chrome.storage.local.remove('encounter-enabled'));
      const id = r.worker.url().split('/')[2];
      const popup = await r.context.newPage();
      await popup.setViewportSize({ width: 320, height: 600 });
      // 팝업은 "지금 창의 활성 탭"이 제타 대화방일 때 테마를 고르게 합니다. 팝업을 탭으로 열면 활성 탭이 팝업 자신이 되므로,
      // 찍을 때만 탭 찾기가 방이 열린 탭을 돌려주게 바꿉니다(확장 코드는 그대로).
      await popup.addInitScript(() => {
        const original = chrome.tabs.query.bind(chrome.tabs);
        chrome.tabs.query = async (q) => {
          for (const tab of await original({})) {
            const reply = await chrome.runtime.sendMessage({ type: 'get-tab-room', tabId: tab.id }).catch(() => null);
            if (reply?.roomId) return [tab];
          }
          return original(q);
        };
      });
      await popup.goto('chrome-extension://' + id + '/popup.html');
      await popup.locator('#theme-select:not([disabled])').waitFor({ timeout: 4000 }).catch(() => console.log('테마 고르기가 켜지지 않았어요(대화방 탭을 찾지 못함)'));
      await popup.waitForTimeout(600);
      // 전체 페이지 찍기는 확장 페이지에서 같은 화면을 겹쳐 찍어서, 창 높이를 글 높이에 맞춘 뒤 찍습니다.
      const height = await popup.evaluate(() => document.documentElement.scrollHeight);
      await popup.setViewportSize({ width: 320, height });
      await popup.waitForTimeout(300);
      await popup.screenshot({ path: OUT + '/shot-10-popup.png' });
      log('shot-10-popup.png', '팝업');
    } finally {
      await r.close();
    }
  },
};

const chosen = process.argv.slice(2);
for (const name of chosen.length ? chosen : Object.keys(SCENES)) {
  if (!SCENES[name]) throw new Error('없는 장면: ' + name);
  await SCENES[name]();
}

