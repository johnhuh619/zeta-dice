// 적대적 UI/UX 검토에 쓸 화면을 찍습니다(가짜 제타 페이지에 실제 익스텐션을 올림). 실제 제타에서 잰 창 크기(1512x748)로 찍습니다.
//   node scripts/shots-review.mjs docs/reviews/2026-12-08-stage-ux/shots
import { mkdirSync, mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { chromium } from './browser.mjs';

const out = process.argv[2] ?? 'artifacts/review';
mkdirSync(out, { recursive: true });
const extensionPath = resolve('dist');
const fakeZeta = readFileSync('harness/build/fake-zeta.js', 'utf8');
const harnessCss = readFileSync('harness/harness.css', 'utf8');
const outerPage = '<!doctype html><html><head><meta charset="utf-8"><style>html,body{margin:0;height:100%;background:#000}iframe{border:0;display:block;margin:0 auto;width:min(100%,480px);height:100%}</style></head><body><iframe src="https://frame.pingpong.ai/v1/index.html#run=1&host=zeta-ai.io"></iframe></body></html>';
const framePage = '<!doctype html><html lang="ko"><head><meta charset="utf-8"><style>' + harnessCss + '</style></head><body><script>window.__harnessChrome = { currentRoom: () => "", setRoom() {}, resetStorage() {}, dump: () => ({}) };</script><script>' + fakeZeta.replace(/<\/script/g, '<\\/script') + '</script></body></html>';
const VIEW = { width: 1512, height: 748 };

const userDataDir = mkdtempSync(join(tmpdir(), 'zeta-dice-review-'));
const context = await chromium.launchPersistentContext(userDataDir, {
  channel: 'chromium',
  headless: true,
  viewport: VIEW,
  args: ['--disable-extensions-except=' + extensionPath, '--load-extension=' + extensionPath, '--use-angle=swiftshader', '--enable-unsafe-swiftshader'],
});
await context.route('**/*', (route) => {
  const url = route.request().url();
  if (url.startsWith('chrome-extension://')) return route.continue();
  if (url.startsWith('https://zeta-ai.io/')) return route.fulfill({ contentType: 'text/html', body: outerPage });
  if (url.startsWith('https://frame.pingpong.ai/')) return route.fulfill({ contentType: 'text/html', body: framePage });
  return route.abort();
});
try {
  let [worker] = context.serviceWorkers();
  worker ??= await context.waitForEvent('serviceworker', { timeout: 10000 });
  const today = await worker.evaluate(() => {
    const d = new Date(Date.now() - 9 * 3600 * 1000);
    const two = (n) => String(n).padStart(2, '0');
    return d.getFullYear() + '-' + two(d.getMonth() + 1) + '-' + two(d.getDate());
  });
  const rec = (id, final, answerId) => ({ id, face: final, final, luckUsed: false, answerId, rolledAt: 1, outcome: 'sent', endedAt: 2 });
  const history = [rec('a', 9, 'yes'), rec('b', 7, 'yes-but'), rec('c', 4, 'no-but'), rec('d', 12, 'yes-and'), rec('e', 2, 'no')];
  await worker.evaluate(([history, today]) => chrome.storage.local.set({
    'room:one': { luck: 2, luckDay: today, pending: null, history },
    'room:two': { luck: 2, luckDay: today, pending: null, history },
  }), [history, today]);

  const page = await context.newPage();
  const shot = (name) => page.screenshot({ path: out + '/' + name + '.png' });
  const open = async (room) => {
    await page.goto('https://zeta-ai.io/ko/rooms/' + room);
    await page.locator('zeta-dice-stage[data-on="true"]').waitFor({ timeout: 10000 });
    await page.waitForTimeout(700);
    return {
      frame: page.frameLocator('iframe'),
      text: page.frameLocator('iframe').locator('[data-testid="composer-input-box"] textarea'),
    };
  };
  const stage = page.locator('zeta-dice-stage');
  const pad = stage.locator('.pad');
  const press = async (n) => { for (let i = 0; i < n; i++) { await pad.dispatchEvent('pointerdown', { button: 0 }); await page.waitForTimeout(140); } };
  // 판에서 굴리면 결과 패널 대신 입력창 위의 띠가 뜹니다. 지문을 다 붙일 때까지 기다립니다.
  const settled = (frame) => frame.locator('zeta-dice-strip .text').filter({ hasText: '붙였어요' }).waitFor({ timeout: 8000 });

  // 주사위 하나
  let { frame, text } = await open('one');
  await shot('01-rest-blank');
  await pad.dispatchEvent('pointerdown', { button: 0 });
  await stage.locator('.hint').waitFor({ state: 'visible', timeout: 3000 });
  await page.waitForTimeout(300);
  await shot('02-hint-on-stage');
  await page.waitForTimeout(2700);
  await text.fill('*조심스럽게 문고리를 돌려 본다.*');
  await page.waitForTimeout(300);
  await shot('03-rest-ready');
  await frame.locator('zeta-dice-button button').click();
  await frame.locator('zeta-dice-panel [data-action="roll"]').waitFor();
  await page.waitForTimeout(250);
  await shot('04-odds-panel');
  await page.keyboard.press('Escape');
  await page.waitForTimeout(200);
  await press(4);
  await shot('05-spinning-one');
  await settled(frame);
  await page.waitForTimeout(250);
  await shot('06-result-one-grown');
  await page.waitForTimeout(1900);
  await shot('07-result-one-rest');

  // 주사위 둘(운을 걺)
  ({ frame, text } = await open('two'));
  await text.fill('*숨을 죽이고 자물쇠를 따 본다.*');
  await stage.locator('.luck').click();
  await page.waitForTimeout(900);
  await shot('08-bet-two-rest');
  await press(4);
  await shot('09-two-spinning');
  const frames = [];
  for (let i = 0; i < 10; i++) {
    await page.waitForTimeout(110);
    frames.push(await page.screenshot({ clip: { x: 996, y: 300, width: 516, height: 448 } }));
  }
  await settled(frame);
  await page.waitForTimeout(250);
  await shot('10-two-result-grown');

  // 굴러가는 열 장면(0.11초 간격)을 한 장으로 모읍니다. 오른쪽 여백만 잘랐습니다.
  const sheet = await context.newPage();
  await sheet.setViewportSize({ width: 5 * 388, height: 100 });
  await sheet.setContent('<style>body{margin:0;background:#000;display:grid;grid-template-columns:repeat(5,388px)}img{width:388px;display:block}</style>' + frames.map((f) => '<img src="data:image/png;base64,' + f.toString('base64') + '">').join(''));
  await sheet.screenshot({ path: out + '/11-roll-frames.png', fullPage: true });
  console.log('찍었어요: ' + out);
} finally {
  await context.close();
  rmSync(userDataDir, { recursive: true, force: true });
}
