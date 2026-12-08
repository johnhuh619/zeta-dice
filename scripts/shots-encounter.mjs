// 인카운터의 화면을 찍습니다(가짜 제타 페이지에 실제 익스텐션을 올림). 판단 모델은 부르지 않습니다.
// 방을 연 뒤 저장소에 "방금 뜬 인카운터"를 넣어, 등장 연출과 판 위의 낱말을 종류마다 찍습니다.
//   node scripts/shots-encounter.mjs [폴더]
import { mkdirSync, mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { chromium } from './browser.mjs';

const out = process.argv[2] ?? 'artifacts/encounter';
mkdirSync(out, { recursive: true });
const extensionPath = resolve('dist');
const fakeZeta = readFileSync('harness/build/fake-zeta.js', 'utf8');
const harnessCss = readFileSync('harness/harness.css', 'utf8');
const outerPage = '<!doctype html><html><head><meta charset="utf-8"><style>html,body{margin:0;height:100%;background:#000}iframe{border:0;display:block;margin:0 auto;width:min(100%,480px);height:100%}</style></head><body><iframe src="https://frame.pingpong.ai/v1/index.html#run=1&host=zeta-ai.io"></iframe></body></html>';
const framePage = '<!doctype html><html lang="ko"><head><meta charset="utf-8"><style>' + harnessCss + '</style></head><body><script>window.__harnessChrome = { currentRoom: () => "", setRoom() {}, resetStorage() {}, dump: () => ({}) };</script><script>' + fakeZeta.replace(/<\/script/g, '<\\/script') + '</script></body></html>';
/**
 * 프레임에 지금 있는 마지막 캐릭터 답변을 가리키는 값을 읽습니다. src/frame/encounter-watch.ts의 readTail과 같은 방식입니다.
 * 가짜 제타 페이지의 마지막 답변은 말풍선 하나(25번)라서, 그 말풍선의 문단 글로 해시를 만듭니다.
 */
async function lastReply(page) {
  const frame = page.frames().find((f) => f.url().startsWith('https://frame.pingpong.ai/'));
  return frame.evaluate(() => {
    const items = [...document.querySelectorAll('[data-index][data-key]')].sort((a, b) => Number(a.dataset.index) - Number(b.dataset.index));
    const last = items[items.length - 1];
    const text = [...last.querySelectorAll('p')].map((p) => (p.textContent ?? '').trim()).filter(Boolean).join('\n');
    let hash = 2166136261;
    for (let i = 0; i < text.length; i++) {
      hash ^= text.charCodeAt(i);
      hash = Math.imul(hash, 16777619);
    }
    return { index: last.dataset.index, key: last.dataset.index + ':' + (hash >>> 0).toString(36) };
  });
}

async function open(viewport) {
  const dir = mkdtempSync(join(tmpdir(), 'zeta-dice-enc-'));
  const context = await chromium.launchPersistentContext(dir, {
    channel: 'chromium',
    headless: true,
    viewport,
    args: ['--disable-extensions-except=' + extensionPath, '--load-extension=' + extensionPath, '--use-angle=swiftshader', '--enable-unsafe-swiftshader'],
  });
  await context.route('**/*', (route) => {
    const url = route.request().url();
    if (url.startsWith('chrome-extension://')) return route.continue();
    if (url.startsWith('https://zeta-ai.io/')) return route.fulfill({ contentType: 'text/html', body: outerPage });
    if (url.startsWith('https://frame.pingpong.ai/')) return route.fulfill({ contentType: 'text/html', body: framePage });
    return route.abort();
  });
  let [worker] = context.serviceWorkers();
  worker ??= await context.waitForEvent('serviceworker', { timeout: 10000 });
  return { context, worker, dir };
}

/**
 * 열려 있는 방에 "방금 뜬 인카운터"를 저장합니다. 프레임이 저장소의 변화를 보고 판과 바깥 페이지에 알립니다.
 * 판단 모델이 승부처라고 답했을 때와 같은 길입니다.
 */
const plant = async (page, worker, room, kind, level = 'strong') => {
  const last = await lastReply(page);
  return worker.evaluate(
    ([room, kind, level, last]) =>
      chrome.storage.local.set({
        ['enc:' + room]: {
          recentFx: [level === 'strong'],
          ignoredFx: 0,
          active: { id: 'shot-' + kind + '-' + Date.now(), kind, level, fx: level === 'strong', turnId: last.index, tailKey: last.key, raisedAt: Date.now() },
          lastTurn: { id: last.index, tailKey: last.key },
        },
      }),
    [room, kind, level, last],
  );
};

/**
 * 등장 연출은 1.25초 만에 지나가고 스스로 걷힙니다. 화면 없는 Chromium은 한 장을 찍는 데도 그만큼 걸려서,
 * 연출의 요소와 스타일을 그대로 베낀 사본을 만들어 원하는 시각에 멈춰 놓고 찍습니다.
 */
async function freezeFx(page, atMs) {
  await page.evaluate((atMs) => {
    for (const animation of document.querySelector('zeta-dice-fx-copy').shadowRoot.getAnimations()) {
      animation.pause();
      animation.currentTime = atMs;
    }
  }, atMs);
}
async function copyFx(page) {
  await page.locator('zeta-dice-fx').waitFor({ state: 'attached', timeout: 10000 });
  await page.evaluate(() => {
    const host = document.querySelector('zeta-dice-fx');
    const css = [...host.shadowRoot.adoptedStyleSheets].flatMap((sheet) => [...sheet.cssRules].map((rule) => rule.cssText)).join('\n');
    const copy = document.createElement('zeta-dice-fx-copy');
    copy.dataset.kind = host.dataset.kind;
    const root = copy.attachShadow({ mode: 'open' });
    root.innerHTML = '<style>' + css + '</style>' + host.shadowRoot.innerHTML;
    document.documentElement.append(copy);
  });
}

const opened = [];
try {
  const wide = await open({ width: 1512, height: 748 });
  opened.push(wide);
  const page = await wide.context.newPage();
  await wide.worker.evaluate(() => chrome.storage.local.set({ 'encounter-enabled': true, 'stage-rolled': true }));
  for (const kind of ['crisis', 'clash', 'chance']) {
    await page.goto('https://zeta-ai.io/ko/rooms/enc-' + kind);
    await page.locator('zeta-dice-stage[data-on="true"]').waitFor({ timeout: 10000 });
    await page.waitForTimeout(800);
    await plant(page, wide.worker, 'enc-' + kind, kind);
    // 등장 연출: 띠가 내려오고 낱말이 뜬 순간(0.3초), 채팅이 다시 보이고 띠만 남은 순간(0.7초), 끝난 뒤를 찍습니다.
    await copyFx(page);
    await freezeFx(page, 300);
    await page.screenshot({ path: out + '/' + kind + '-1-fx-word.png' });
    await freezeFx(page, 700);
    await page.screenshot({ path: out + '/' + kind + '-2-fx-bars.png' });
    await page.evaluate(() => document.querySelector('zeta-dice-fx-copy')?.remove());
    await page.waitForTimeout(1200);
    await page.screenshot({ path: out + '/' + kind + '-3-rest.png' });
  }
  // 시도를 쓰지 않고 판을 누르면 그 종류에 맞는 안내가 낱말 자리에 잠깐 뜹니다.
  await page.locator('zeta-dice-stage .pad').dispatchEvent('pointerdown', { button: 0 });
  await page.waitForTimeout(400);
  await page.screenshot({ path: out + '/chance-4-hint.png' });
  // 시도를 쓰면 판이 밝아집니다.
  await page.waitForTimeout(2600);
  await page.frameLocator('iframe').locator('[data-testid="composer-input-box"] textarea').fill('*손을 내밀며* 같이 가자.');
  await page.waitForTimeout(900);
  await page.screenshot({ path: out + '/chance-5-ready.png' });

  // 약한 인카운터: 연출 없이 판 위에 옅은 낱말만 놓이고, 버튼에는 속이 빈 점이 켜집니다.
  await page.goto('https://zeta-ai.io/ko/rooms/enc-weak');
  await page.locator('zeta-dice-stage[data-on="true"]').waitFor({ timeout: 10000 });
  await page.waitForTimeout(800);
  await plant(page, wide.worker, 'enc-weak', 'chance', 'weak');
  await page.waitForTimeout(1200);
  const weakFx = await page.locator('zeta-dice-fx').count();
  await page.screenshot({ path: out + '/weak-1-rest.png' });
  if (weakFx !== 0) throw new Error('약한 인카운터인데 등장 연출이 지나갔어요');

  // 좁은 창: 판이 없어도 등장 연출은 지나가고, 주사위 버튼에 점이 남습니다.
  const narrow = await open({ width: 760, height: 820 });
  opened.push(narrow);
  const small = await narrow.context.newPage();
  await narrow.worker.evaluate(() => chrome.storage.local.set({ 'encounter-enabled': true }));
  await small.goto('https://zeta-ai.io/ko/rooms/enc-narrow');
  await small.frameLocator('iframe').locator('zeta-dice-button button').waitFor({ timeout: 10000 });
  await small.waitForTimeout(500);
  await plant(small, narrow.worker, 'enc-narrow', 'clash');
  await copyFx(small);
  await freezeFx(small, 300);
  await small.screenshot({ path: out + '/narrow-1-fx.png' });
  await small.evaluate(() => document.querySelector('zeta-dice-fx-copy')?.remove());
  await small.waitForTimeout(1500);
  await small.screenshot({ path: out + '/narrow-2-rest.png' });
  console.log('찍었어요:', out);
} finally {
  for (const o of opened) {
    await o.context.close();
    rmSync(o.dir, { recursive: true, force: true });
  }
}
