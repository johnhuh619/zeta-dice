// 주사위 판의 여러 상태를 찍습니다(가짜 제타 페이지, 실제 익스텐션). 저장소 루트에서: node scripts/shots-stage.mjs
import { mkdtempSync, readFileSync, rmSync, mkdirSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { chromium } from './browser.mjs';

const extensionPath = resolve('dist');
const fakeZeta = readFileSync('harness/build/fake-zeta.js', 'utf8');
const harnessCss = readFileSync('harness/harness.css', 'utf8');
const outerPage = '<!doctype html><html><head><meta charset="utf-8"><style>html,body{margin:0;height:100%;background:#000}iframe{border:0;display:block;margin:0 auto;width:min(100%,480px);height:100%}</style></head><body><iframe src="https://frame.pingpong.ai/v1/index.html#run=1&host=zeta-ai.io"></iframe></body></html>';
const framePage = '<!doctype html><html lang="ko"><head><meta charset="utf-8"><style>' + harnessCss + '</style></head><body><script>window.__harnessChrome = { currentRoom: () => "", setRoom() {}, resetStorage() {}, dump: () => ({}) };</script><script>' + fakeZeta.replace(/<\/script/g, '<\\/script') + '</script></body></html>';
mkdirSync('artifacts/stage', { recursive: true });

const userDataDir = mkdtempSync(join(tmpdir(), 'zeta-dice-shots-'));
const context = await chromium.launchPersistentContext(userDataDir, {
  channel: 'chromium',
  headless: true,
  viewport: { width: 1512, height: 860 },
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
    'room:lucky': { luck: 2, luckDay: today, pending: null, history },
    'room:cursed': { luck: 1, luckDay: today, curse: true, pending: null, history: [...history, { id: 'f', face: 1, final: 1, luckUsed: false, answerId: 'no-and', rolledAt: 1, outcome: 'sent', endedAt: 2 }] },
  }), [history, today]);

  const page = await context.newPage();
  const shot = (name) => page.screenshot({ path: 'artifacts/stage/' + name + '.png', clip: { x: 516, y: 300, width: 996, height: 560 } });
  const frame = page.frameLocator('iframe');
  const text = frame.locator('[data-testid="composer-input-box"] textarea');
  const stage = page.locator('zeta-dice-stage');
  const pad = stage.locator('.pad');
  const press = async (n) => { for (let i = 0; i < n; i++) { await pad.dispatchEvent('pointerdown', { button: 0 }); await page.waitForTimeout(140); } };

  await page.goto('https://zeta-ai.io/ko/rooms/lucky');
  await page.locator('zeta-dice-stage[data-on="true"]').waitFor({ timeout: 10000 });
  await page.waitForTimeout(600);
  await shot('1-rest-blank');
  await text.fill('*문을 살짝 밀어 본다.*');
  await page.waitForTimeout(300);
  await shot('2-rest-ready');
  await stage.locator('.luck').click();
  await page.waitForTimeout(700);
  await shot('3-bet-two-dice');
  await press(4);
  await shot('4-bet-spinning');
  await frame.locator('zeta-dice-panel .status').filter({ hasNotText: '붙이고 있어요' }).waitFor({ timeout: 8000 });
  await page.waitForTimeout(300);
  await shot('5-bet-result-grown');
  await page.waitForTimeout(1800);
  await shot('6-bet-result-rest');

  await page.goto('https://zeta-ai.io/ko/rooms/cursed');
  await page.locator('zeta-dice-stage[data-on="true"]').waitFor({ timeout: 10000 });
  await page.frameLocator('iframe').locator('[data-testid="composer-input-box"] textarea').fill('*다시 한 번 시도한다.*');
  await page.waitForTimeout(800);
  await shot('7-cursed-rest');
  await press(3);
  for (let i = 0; i < 10; i++) { await page.waitForTimeout(110); await shot('roll-' + i); }
  await page.frameLocator('iframe').locator('zeta-dice-panel .status').filter({ hasNotText: '붙이고 있어요' }).waitFor({ timeout: 8000 });
  await page.waitForTimeout(300);
  await shot('8-cursed-result');
  await page.screenshot({ path: 'artifacts/stage/9-full.png' });
  // 한눈에 보려고 낱장을 한 장으로 모읍니다.
  const sheetOf = async (name, files, columns) => {
    const cells = files
      .map((file) => '<img src="data:image/png;base64,' + readFileSync('artifacts/stage/' + file + '.png').toString('base64') + '">')
      .join('');
    const sheet = await context.newPage();
    await sheet.setViewportSize({ width: 300 * columns, height: 100 });
    await sheet.setContent('<style>body{margin:0;background:#000;display:grid;grid-template-columns:repeat(' + columns + ',300px)}img{width:300px;height:290px;object-fit:cover;object-position:100% 100%}</style>' + cells);
    await sheet.screenshot({ path: 'artifacts/stage/' + name + '.png', fullPage: true });
    await sheet.close();
  };
  await sheetOf('sheet-states', ['2-rest-ready', '3-bet-two-dice', '4-bet-spinning', '5-bet-result-grown', '6-bet-result-rest'], 5);
  await sheetOf('sheet-roll', Array.from({ length: 10 }, (_, i) => 'roll-' + i), 5);
  console.log('찍었어요: artifacts/stage/');
} finally {
  await context.close();
  rmSync(userDataDir, { recursive: true, force: true });
}
