// 편(상대와 나)의 주사위가 한눈에 갈리는지 보려고 운, 액운, 예전 기록의 굴림을 찍습니다(가짜 제타 페이지, 실제 익스텐션).
// 저장소 루트에서: node scripts/shots-sides.mjs [이름...]   결과는 artifacts/sides/에 쌓이고, 한눈에 보는 묶음 sheet-sides.png도 만듭니다.
// 이름을 주면 그것만 다시 찍습니다(예: node scripts/shots-sides.mjs margin-default-old).
// 찍는 것: 와이드와 우측(여백)에서 운을 건 굴림(내 주사위 둘), 액운이 붙은 굴림(상대 주사위 둘), 보통 맞굴림의 결과, 그리고 여백에서 쉬고 있는 예전 기록(내 주사위만 있음).
import { mkdtempSync, readFileSync, rmSync, mkdirSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { chromium } from './browser.mjs';

const extensionPath = resolve('dist');
const fakeZeta = readFileSync('harness/build/fake-zeta.js', 'utf8');
const harnessCss = readFileSync('harness/harness.css', 'utf8');
const outerPage = '<!doctype html><html><head><meta charset="utf-8"><style>html,body{margin:0;height:100%;background:#000}iframe{border:0;display:block;margin:0 auto;width:min(100%,480px);height:100%}</style></head><body><iframe src="https://frame.pingpong.ai/v1/index.html#run=1&host=zeta-ai.io"></iframe></body></html>';
const framePage = '<!doctype html><html lang="ko"><head><meta charset="utf-8"><style>' + harnessCss + '</style></head><body><script>window.__harnessChrome = { currentRoom: () => "", setRoom() {}, resetStorage() {}, dump: () => ({}) };</script><script>' + fakeZeta.replace(/<\/script/g, '<\\/script') + '</script></body></html>';
const OUT = 'artifacts/sides';
mkdirSync(OUT, { recursive: true });
const ATTEMPT = '*숨을 고르고 문을 밀어 연다*';
const ROOM = 'room:sides';

/** kind: bet 운을 걸고 굴림, curse 액운이 붙은 굴림, duel 보통 맞굴림, old 예전 기록(굴리지 않고 쉬는 판) */
const SHOTS = [
  { name: 'full-romance-bet', theme: 'romance', full: 'always', kind: 'bet' },
  { name: 'full-battle-curse', theme: 'battle', full: 'always', kind: 'curse' },
  { name: 'full-default-bet', theme: 'default', full: 'always', kind: 'bet' },
  { name: 'full-east-curse', theme: 'east', full: 'always', kind: 'curse' },
  { name: 'full-academy-duel', theme: 'academy', full: 'always', kind: 'duel' },
  { name: 'full-noir-duel', theme: 'noir', full: 'always', kind: 'duel' },
  { name: 'margin-romance-bet', theme: 'romance', full: 'off', kind: 'bet' },
  { name: 'margin-battle-curse', theme: 'battle', full: 'off', kind: 'curse' },
  { name: 'margin-default-duel', theme: 'default', full: 'off', kind: 'duel' },
  { name: 'margin-fantasy-duel', theme: 'fantasy', full: 'off', kind: 'duel' },
  { name: 'margin-east-duel', theme: 'east', full: 'off', kind: 'duel' },
  { name: 'margin-default-old', theme: 'default', full: 'off', kind: 'old' },
];

const dir = mkdtempSync(join(tmpdir(), 'zeta-dice-sides-'));
const context = await chromium.launchPersistentContext(dir, {
  channel: 'chromium',
  headless: true,
  viewport: { width: 1440, height: 900 },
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
  await worker.evaluate(() => chrome.storage.local.set({ 'stage-rolled': true }));
  const page = await context.newPage();
  await page.goto('https://zeta-ai.io/ko/rooms/sides');
  const frame = page.frameLocator('iframe');
  const text = frame.locator('[data-testid="composer-input-box"] textarea');
  const stage = page.locator('zeta-dice-stage');
  const pad = stage.locator('.pad');
  await stage.and(page.locator('[data-on="true"]')).waitFor({ timeout: 10000 });
  const only = process.argv.slice(2);
  for (const shot of SHOTS.filter((s) => !only.length || only.includes(s.name))) {
    // 방의 상태를 그 굴림에 맞게 다시 깝니다. 운은 넉넉히 두고, 액운은 그 굴림에만 붙입니다.
    await worker.evaluate(
      ([key, s]) =>
        chrome.storage.local.get(key).then((got) => {
          const room = got[key] ?? { history: [] };
          const next = { ...room, luck: 3, pending: null };
          delete next.curse;
          if (s.kind === 'curse') next.curse = true;
          if (s.kind === 'old') next.pending = { id: 'old-1', face: 4, second: 9, luckUsed: true, final: 9, answerId: 'yes', rolledAt: Date.now(), afterIndex: 999 };
          return chrome.storage.local.set({ [key]: next, ['theme:sides']: s.theme, 'stage-full': s.full, 'me-portrait': 'f' });
        }),
      [ROOM, shot],
    );
    await text.fill(shot.kind === 'old' ? '' : ATTEMPT);
    await page.waitForTimeout(1300);
    if (shot.kind === 'old') {
      // 채팅 프레임은 방의 상태를 처음 열 때 읽으므로, 심어 둔 예전 기록이 판에 오도록 새로 엽니다.
      await page.reload();
      await stage.and(page.locator('[data-on="true"]')).waitFor({ timeout: 10000 });
      await page.waitForTimeout(1800);
      await page.screenshot({ path: OUT + '/' + shot.name + '.png' });
      console.log('찍었어요: ' + shot.name);
      continue;
    }
    if (shot.kind === 'bet') {
      await stage.locator('.luck').click();
      await page.waitForTimeout(400);
    }
    for (let i = 0; i < 3; i++) {
      await pad.dispatchEvent('pointerdown', { button: 0 });
      await page.waitForTimeout(130);
    }
    if (shot.full === 'always') {
      await stage.locator('.root[data-vfx]').waitFor({ state: 'attached', timeout: 12000 });
      await page.waitForTimeout(900);
      await page.screenshot({ path: OUT + '/' + shot.name + '.png' });
      await stage.locator('.root[data-full="false"]').waitFor({ state: 'attached', timeout: 8000 });
    } else {
      await frame.locator('zeta-dice-strip .text').filter({ hasText: '붙였어요' }).waitFor({ timeout: 8000 });
      await page.waitForTimeout(300);
      await page.screenshot({ path: OUT + '/' + shot.name + '.png' });
      await page.waitForTimeout(1500);
    }
    await frame.locator('[data-testid="chat-send-button"]').dispatchEvent('click');
    await page.waitForTimeout(1800);
    console.log('찍었어요: ' + shot.name);
  }
} finally {
  await context.close();
  rmSync(dir, { recursive: true, force: true });
}

const browser = await chromium.launch({ headless: true });
const cells = SHOTS.map((s) => '<figure><img src="data:image/png;base64,' + readFileSync(OUT + '/' + s.name + '.png').toString('base64') + '"><figcaption>' + s.name + '</figcaption></figure>').join('');
const sheet = await browser.newPage({ viewport: { width: 1440, height: 100 } });
await sheet.setContent('<style>body{margin:0;background:#000;color:#aaa;font:12px sans-serif;display:grid;grid-template-columns:repeat(3,480px)}figure{margin:0}img{width:480px;display:block}figcaption{padding:2px 6px}</style>' + cells);
await sheet.screenshot({ path: OUT + '/sheet-sides.png', fullPage: true });
await browser.close();
console.log('찍었어요: ' + OUT + '/');

