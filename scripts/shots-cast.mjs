// 인물이 여럿인 턴의 와이드 화면을 찍습니다(가짜 제타 페이지, 실제 익스텐션). 인물 하나, 둘, 셋, 서술만 있는 턴을 차례로 만들어 굴립니다.
// 저장소 루트에서: node scripts/shots-cast.mjs   결과는 artifacts/cast/에 쌓이고, 한눈에 보는 묶음 sheet-*.png도 만듭니다.
// 환경 변수:
//   SIZE=1440x900        창 크기
//   THEMES=battle,romance 찍을 테마
//   CASES=one,two,three,narration 찍을 턴
//   VARIANTS=a,b,c       견줄 방안. c는 제품 그대로(대화 줄), a와 b는 prototypes/cast-layouts/의 덧씌움입니다(a 주인공과 조연 패널, b 모두 말풍선).
//   MID=1                결과 말고 도입 중(내 말풍선이 열린 때)도 찍습니다.
//   MARGIN=1             우측(여백) 모드로 한 번 더 굴려 상대 그림 곁의 조연 얼굴을 찍습니다.
//   OUT=artifacts/cast   담을 곳
// 한 번 굴릴 때 한 방안만 찍습니다. 결과가 나온 뒤 전체 화면이 2초쯤 뒤에 닫혀서, 세 방안을 한 결과에서 찍을 틈이 없기 때문입니다.
import { mkdtempSync, readFileSync, rmSync, mkdirSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { chromium } from './browser.mjs';

const extensionPath = resolve(process.env.DIST || 'dist');
const fakeZeta = readFileSync('harness/build/fake-zeta.js', 'utf8');
const harnessCss = readFileSync('harness/harness.css', 'utf8');
const protoCss = readFileSync('prototypes/cast-layouts/variants.css', 'utf8');
const protoJs = readFileSync('prototypes/cast-layouts/variants.js', 'utf8').replace(/^\/\/.*\n/gm, '');
const [width, height] = (process.env.SIZE || '1440x900').split('x').map(Number);
const list = (name, fallback) => (process.env[name] || fallback).split(',').filter(Boolean);
const THEMES = list('THEMES', 'battle,romance');
const CASES = list('CASES', 'one,two,three,narration');
const VARIANTS = list('VARIANTS', 'c');
const OUT = process.env.OUT || 'artifacts/cast';
mkdirSync(OUT, { recursive: true });

const chatLeft = Math.max(0, Math.min((width - 480) / 2, width - 480 - 340));
const outerPage = '<!doctype html><html><head><meta charset="utf-8"><style>html,body{margin:0;height:100%;background:#000}iframe{border:0;display:block;margin:0 0 0 ' + chatLeft + 'px;width:min(100%,480px);height:100%}</style></head><body><iframe src="https://frame.pingpong.ai/v1/index.html#run=1&host=zeta-ai.io"></iframe></body></html>';
const framePage = '<!doctype html><html lang="ko"><head><meta charset="utf-8"><style>' + harnessCss + '</style></head><body><script>window.__harnessChrome = { currentRoom: () => "", setRoom() {}, resetStorage() {}, dump: () => ({}) };</script><script>' + fakeZeta.replace(/<\/script/g, '<\\/script') + '</script></body></html>';

/** 테마마다의 턴과 시도. 마지막 인물이 주인공(마지막에 말한 인물)입니다. */
const SCRIPT = {
  battle: {
    attempt: '*방패를 들어 올리며 정면으로 돌진한다*',
    narration: '무너진 성문 앞, 흙먼지가 천천히 가라앉는다.',
    lead: { name: '카엘', color: '#b0533c', speech: ['*검을 고쳐 쥐며*', '물러설 생각 없으면 덤벼. 한 번에 끝내 주지.'] },
    others: [
      { name: '세라', color: '#4f86c6', speech: ['왼쪽이 비었어! 지금 들어가!'] },
      { name: '볼드', color: '#6f8f3e', speech: ['흥, 애송이들이 몰려왔군. 다 같이 묻어 주마.'] },
    ],
    alone: '성벽 위에서 뿔나팔이 길게 울렸다. 적의 두 번째 물결이 언덕을 넘어오고 있었다.',
  },
  romance: {
    attempt: '*우산 아래로 한 걸음 다가서며* 너 기다린 거 맞아.',
    narration: '정류장 지붕 끝에서 빗물이 떨어진다.',
    lead: { name: '서윤', color: '#c0577a', speech: ['*우산을 기울여 주며*', '비 오는데 왜 여기 서 있어. 혹시 나 기다렸어?'] },
    others: [
      { name: '하린', color: '#d9a13b', speech: ['어, 서윤아? 너희 둘이 아는 사이였어?'] },
      { name: '도현', color: '#4a7fb0', speech: ['나 먼저 갈게. 둘이 할 얘기 있는 것 같네.'] },
    ],
    alone: '빗소리가 점점 굵어졌다. 버스 정류장의 불빛이 젖은 보도 위에서 번졌다.',
  },
};
const turnOf = (theme, kind) => {
  const s = SCRIPT[theme];
  if (kind === 'narration') return { narration: s.alone, cast: [] };
  const count = { one: 0, two: 1, three: 2 }[kind];
  return { narration: s.narration, cast: [...s.others.slice(0, count), s.lead] };
};

const dir = mkdtempSync(join(tmpdir(), 'zeta-dice-cast-'));
const context = await chromium.launchPersistentContext(dir, {
  channel: 'chromium',
  headless: true,
  viewport: { width, height },
  args: ['--disable-extensions-except=' + extensionPath, '--load-extension=' + extensionPath, '--use-angle=swiftshader', '--enable-unsafe-swiftshader'],
});
await context.route('**/*', (route) => {
  const url = route.request().url();
  if (url.startsWith('chrome-extension://')) return route.continue();
  if (url.startsWith('https://zeta-ai.io/')) return route.fulfill({ contentType: 'text/html', body: outerPage });
  if (url.startsWith('https://frame.pingpong.ai/')) return route.fulfill({ contentType: 'text/html', body: framePage });
  return route.abort();
});
const shots = [];
try {
  let [worker] = context.serviceWorkers();
  worker ??= await context.waitForEvent('serviceworker', { timeout: 10000 });
  await worker.evaluate(() => chrome.storage.local.set({ 'stage-rolled': true, 'encounter-enabled': false }));
  const page = await context.newPage();
  await page.goto('https://zeta-ai.io/ko/rooms/cast');
  const frame = page.frameLocator('iframe');
  const chat = () => page.frames().find((f) => f.url().startsWith('https://frame.pingpong.ai/'));
  const text = frame.locator('[data-testid="composer-input-box"] textarea');
  const send = frame.locator('[data-testid="chat-send-button"]');
  const stage = page.locator('zeta-dice-stage');
  const pad = stage.locator('.pad');
  await stage.and(page.locator('[data-on="true"]')).waitFor({ timeout: 10000 });
  const until = (fn, arg, timeout = 8000) =>
    page.waitForFunction(
      ([src, a]) => {
        const root = document.querySelector('zeta-dice-stage')?.shadowRoot;
        return root ? new Function('root', 'arg', 'return (' + src + ')(root, arg)')(root, a) : false;
      },
      [fn.toString(), arg],
      { timeout, polling: 16 },
    );
  const shoot = async (name, label) => {
    const file = name + '.png';
    await page.screenshot({ path: OUT + '/' + file });
    shots.push({ file, label });
  };
  /** 다음 답변을 정해 두고 메시지를 보내, 그 모양의 답변이 화면에 오게 합니다. */
  const nextTurn = async (turn, message) => {
    await chat().evaluate((t) => (window.__harnessTurn = t), turn);
    // 앞 굴림의 지문이 입력창에 남아 있으면 그대로 보냅니다(덮어쓰면 판정이 남습니다).
    if (message && !(await text.inputValue())) await text.fill(message);
    await send.dispatchEvent('click');
    await page.waitForTimeout(1900);
  };
  /** 한 번 굴리고 찍습니다. variant가 a나 b면 전체 화면이 열린 뒤 그 방안을 덧씌웁니다. */
  const roll = async (attempt, variant, name, label) => {
    await text.fill(attempt);
    await page.waitForTimeout(900);
    await pad.dispatchEvent('pointerdown', { button: 0 });
    await until((root) => root.querySelector('.root').dataset.full === 'true', null, 4000);
    await page.waitForTimeout(60);
    await page.evaluate(([src, v, css]) => new Function('return (' + src + ')')()(v, css), [protoJs, variant, protoCss]);
    if (process.env.MID) {
      await until((root) => root.querySelector('.me-say').dataset.stage === 'open', null, 4000).catch(() => {});
      await page.waitForTimeout(160);
      await shoot(name + '-mid', label + ' · 도입');
    }
    await until((root) => root.querySelector('.root').dataset.vfx, null, 12000);
    await page.waitForTimeout(650);
    await shoot(name, label);
    await until((root) => root.querySelector('.root').dataset.full === 'false', null, 8000);
    await page.evaluate(([src]) => new Function('return (' + src + ')')()('', ''), [protoJs]);
    // 지문이 입력창에 붙어야 보낼 수 있습니다. 붙기 전에 보내면 판정이 남아 다음 굴림이 눌리지 않습니다.
    await chat().waitForFunction(() => /\[판정:/.test(document.querySelector('textarea')?.value ?? ''), null, { timeout: 6000 });
  };

  for (const theme of THEMES) {
    await worker.evaluate((t) => chrome.storage.local.set({ 'theme:cast': t, 'stage-full': 'always', 'me-portrait': t === 'battle' ? 'm' : 'f' }), theme);
    await page.waitForTimeout(400);
    // 데우기: 처음 여는 전체 화면은 큰 캔버스를 준비하느라 멈칫합니다.
    await nextTurn(turnOf(theme, 'one'), '*주위를 둘러본다*');
    await roll(SCRIPT[theme].attempt, '', theme + '-warm', '데우기');
    shots.pop();
    for (const kind of CASES) {
      for (const variant of VARIANTS) {
        await nextTurn(turnOf(theme, kind));
        await roll(SCRIPT[theme].attempt, variant === 'c' ? '' : variant, [theme, kind, variant, width].join('-'), [theme, kind, variant, width + 'x' + height].join(' · '));
      }
    }
    if (process.env.MARGIN) {
      await worker.evaluate(() => chrome.storage.local.set({ 'stage-full': 'off' }));
      await nextTurn(turnOf(theme, 'three'));
      await text.fill(SCRIPT[theme].attempt);
      await page.waitForTimeout(900);
      await pad.dispatchEvent('pointerdown', { button: 0 });
      await until((root) => root.querySelector('.caption').hidden === false, null, 8000);
      await page.waitForTimeout(500);
      await shoot([theme, 'three', 'margin', width].join('-'), [theme, 'three', '우측', width + 'x' + height].join(' · '));
      await page.waitForTimeout(2200);
      await send.dispatchEvent('click');
      await page.waitForTimeout(1900);
      await worker.evaluate(() => chrome.storage.local.set({ 'stage-full': 'always' }));
    }
  }
} finally {
  await context.close();
  rmSync(dir, { recursive: true, force: true });
}

const browser = await chromium.launch({ headless: true });
const sheet = await browser.newPage({ viewport: { width: 1500, height: 100 } });
const cols = VARIANTS.length > 1 ? VARIANTS.length : 3;
const cells = shots
  .map(({ file, label }) => '<figure><img src="data:image/png;base64,' + readFileSync(OUT + '/' + file).toString('base64') + '"><figcaption>' + label + '</figcaption></figure>')
  .join('');
await sheet.setContent('<style>body{margin:0;background:#000;color:#bbb;font:13px sans-serif;display:grid;grid-template-columns:repeat(' + cols + ',500px)}figure{margin:0}img{width:500px;display:block}figcaption{padding:3px 6px 8px}</style>' + cells);
const sheetName = OUT + '/sheet-' + VARIANTS.join('') + '-' + width + '.png';
await sheet.screenshot({ path: sheetName, fullPage: true });
await browser.close();
console.log('찍었어요: ' + sheetName);

