// dist/를 Chromium에 실제 익스텐션으로 로드해 확인합니다(PRD 8장 7번과 방 id 전달 경로).
// 실제 제타에는 접속하지 않습니다. zeta-ai.io와 frame.pingpong.ai 주소는 이 스크립트가 가짜 페이지로
// 응답하고, 그 밖의 모든 요청은 막습니다. 가짜 프레임은 연습용 페이지의 fake-zeta.js를 씁니다.
import { mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { chromium } from './browser.mjs';

const extensionPath = resolve('dist');
const fakeZeta = readFileSync('harness/build/fake-zeta.js', 'utf8');
const harnessCss = readFileSync('harness/harness.css', 'utf8');
const ROOM_URL = 'https://zeta-ai.io/ko/rooms/test-room-1';

const outerPage = `<!doctype html><html><head><meta charset="utf-8"><title>가짜 제타</title>
<style>html,body{margin:0;height:100%;background:#000}iframe{border:0;width:100%;height:100%}</style></head>
<body><iframe src="https://frame.pingpong.ai/v1/index.html#run=${Date.now()}&host=zeta-ai.io"></iframe></body></html>`;
const framePage = `<!doctype html><html lang="ko"><head><meta charset="utf-8"><style>${harnessCss}</style></head>
<body><script>window.__harnessChrome = { currentRoom: () => '', setRoom() {}, resetStorage() {}, dump: () => ({}) };</script>
<script>${fakeZeta.replace(/<\/script/g, '<\\/script')}</script></body></html>`;

let failures = 0;
const check = (ok, label, detail = '') => {
  if (!ok) failures++;
  console.log(`${ok ? '통과' : '실패'}  ${label}${detail ? ` (${detail})` : ''}`);
};

const userDataDir = mkdtempSync(join(tmpdir(), 'zeta-dice-'));
const context = await chromium.launchPersistentContext(userDataDir, {
  channel: 'chromium',
  headless: true,
  viewport: { width: 760, height: 820 },
  args: [`--disable-extensions-except=${extensionPath}`, `--load-extension=${extensionPath}`],
});
const blocked = [];
await context.route('**/*', (route) => {
  const url = route.request().url();
  if (url.startsWith('chrome-extension://')) return route.continue();
  if (url.startsWith('https://zeta-ai.io/')) return route.fulfill({ contentType: 'text/html', body: outerPage });
  if (url.startsWith('https://frame.pingpong.ai/')) return route.fulfill({ contentType: 'text/html', body: framePage });
  blocked.push(url);
  return route.abort();
});

try {
  let [worker] = context.serviceWorkers();
  worker ??= await context.waitForEvent('serviceworker', { timeout: 10000 });
  const extensionId = new URL(worker.url()).host;
  check(Boolean(extensionId), 'dist를 익스텐션으로 로드했고 서비스 워커가 떠요', extensionId);
  const manifest = await worker.evaluate(() => chrome.runtime.getManifest());
  check(manifest.name === '운명의 주사위' && manifest.manifest_version === 3, '매니페스트를 읽었어요');

  const page = await context.newPage();
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await page.goto(ROOM_URL);
  const frame = page.frameLocator('iframe');
  const diceButton = frame.locator('zeta-dice-button button');
  await diceButton.waitFor({ timeout: 10000 });
  check(true, '바깥 페이지가 보낸 방 id를 받아 프레임에 주사위 버튼이 생겨요');

  const textarea = frame.locator('[data-testid="composer-input-box"] textarea');
  await textarea.fill('*넌지시 영화를 보러 가자고 한다.*');
  await diceButton.click();
  await frame.locator('zeta-dice-panel [data-action="roll"]').click();
  await frame.locator('zeta-dice-panel .status').filter({ hasNotText: '붙이고 있어요' }).waitFor();
  const value = await textarea.inputValue();
  check(/ \[판정: 이 시도는 (성공|실패)한다/.test(value), '실제 콘텐츠 스크립트가 지문을 붙여요', value);
  const stored = async (room) => (await worker.evaluate((key) => chrome.storage.local.get(key), `room:${room}`))[`room:${room}`];
  check((await stored('test-room-1'))?.pending, '판정이 방 id(test-room-1)로 chrome.storage.local에 저장돼요');
  await page.keyboard.press('Escape');
  await frame.locator('[data-testid="chat-send-button"]').click();
  await page.waitForTimeout(500);
  check((await stored('test-room-1'))?.pending === null, '전송하면 대기가 풀려요');
  check((await frame.locator('zeta-dice-badge').count()) >= 2, '보낸 말풍선에 배지가 붙어요');

  // 제타는 새로고침 없이 주소를 바꿉니다. 바깥 페이지 주소만 바꿔 다른 방으로 옮겨 갑니다.
  await page.evaluate(() => history.pushState({}, '', '/ko/rooms/test-room-2'));
  await page.waitForTimeout(1500);
  await textarea.fill('다른 방에서 굴린다');
  await diceButton.click();
  await frame.locator('zeta-dice-panel [data-action="roll"]').click();
  await frame.locator('zeta-dice-panel .status').filter({ hasNotText: '붙이고 있어요' }).waitFor();
  check((await stored('test-room-2'))?.pending, '주소가 바뀌면 새 방 id(test-room-2)로 저장해요');
  check((await stored('test-room-1'))?.pending === null, '앞 방의 상태는 그대로예요');
  await page.keyboard.press('Escape');

  const popup = await context.newPage();
  popup.on('pageerror', (e) => errors.push(`팝업: ${e.message}`));
  popup.on('console', (m) => m.type() === 'error' && errors.push(`팝업: ${m.text()}`));
  await popup.goto(`chrome-extension://${extensionId}/popup.html`);
  await popup.locator('#toggle[aria-checked="true"]').waitFor({ timeout: 3000 }).catch(() => {});
  check((await popup.locator('#rules li').count()) === 6, '팝업에 규칙 여섯 줄이 보여요');
  await popup.screenshot({ path: 'artifacts/popup.png' });
  await popup.locator('#toggle').click();
  await page.waitForTimeout(400);
  check((await frame.locator('zeta-dice-button, zeta-dice-badge').count()) === 0, '팝업에서 끄면 버튼과 배지가 사라져요');
  await popup.locator('#toggle').click();
  await page.waitForTimeout(400);
  check((await frame.locator('zeta-dice-button').count()) === 1, '다시 켜면 버튼이 돌아와요');
  await page.screenshot({ path: 'artifacts/extension.png' });

  check(errors.length === 0, '페이지 오류가 없어요', errors.join(' | '));
  check(blocked.every((u) => !u.includes('zeta-ai.io') && !u.includes('pingpong.ai')), '실제 제타로 나간 요청이 없어요');
} catch (error) {
  failures++;
  console.log('실패  확인 중 오류:', error.message);
} finally {
  await context.close();
  rmSync(userDataDir, { recursive: true, force: true });
}

console.log(failures ? `\n실패 ${failures}개` : '\n모두 통과했어요.');
process.exit(failures ? 1 : 0);
