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
<style>html,body{margin:0;height:100%;background:#000}iframe{border:0;display:block;margin:0 auto;width:min(100%,480px);height:100%}</style></head>
<body><iframe src="https://frame.pingpong.ai/v1/index.html#run=${Date.now()}&host=zeta-ai.io"></iframe></body></html>`;
const framePage = `<!doctype html><html lang="ko"><head><meta charset="utf-8"><style>${harnessCss}</style></head>
<body><script>window.__harnessChrome = { currentRoom: () => '', setRoom() {}, resetStorage() {}, dump: () => ({}) };</script>
<script>${fakeZeta.replace(/<\/script/g, '<\\/script')}</script></body></html>`;

let failures = 0;
const check = (ok, label, detail = '') => {
  if (!ok) failures++;
  console.log(`${ok ? '통과' : '실패'}  ${label}${detail ? ` (${detail})` : ''}`);
};

const blocked = [];
/** 인카운터 판단 요청. 실제 판단 모델로 내보내지 않고 여기서 "따지며 몰아붙이는 답변"(강한 대립)이라고 답합니다. */
const JEV_URL = 'https://api.typesafe.ai/v1/systemone';
const jevCalls = [];
const jevScores = { closed: 0.05, demand: 0.95, force: 0.9, account: 0.8, sanction: 0.2, stakes: 0.7, inner: 0.9, threat: 0.1, danger: 0.05 };
const jevAnswer = { model: 'jev-test', answers: Object.fromEntries(Object.entries(jevScores).map(([id, noul]) => [id, { noul }])) };
/**
 * dist를 익스텐션으로 올린 Chromium을 그 창 크기로 띄웁니다.
 * 화면 없는 Chromium은 창 크기를 바꾼 뒤에 다른 출처 프레임 안의 마우스 클릭을 전하지 못할 때가 있어서,
 * 좁은 창과 넓은 창을 각각 처음부터 그 크기로 띄웁니다.
 */
async function launch(viewport) {
  const dir = mkdtempSync(join(tmpdir(), 'zeta-dice-'));
  const launched = await chromium.launchPersistentContext(dir, {
    channel: 'chromium',
    headless: true,
    viewport,
    // 입체 주사위 판은 WebGL을 씁니다. 화면 없는 Chromium에서는 소프트웨어 렌더러로 그리게 합니다.
    args: [
      '--disable-extensions-except=' + extensionPath,
      '--load-extension=' + extensionPath,
      '--use-angle=swiftshader',
      '--enable-unsafe-swiftshader',
    ],
  });
  await launched.route('**/*', (route) => {
    const url = route.request().url();
    if (url.startsWith('chrome-extension://')) return route.continue();
    if (url.startsWith('https://zeta-ai.io/')) return route.fulfill({ contentType: 'text/html', body: outerPage });
    if (url.startsWith('https://frame.pingpong.ai/')) return route.fulfill({ contentType: 'text/html', body: framePage });
    if (url === JEV_URL) {
      jevCalls.push({ auth: route.request().headers().authorization, body: route.request().postDataJSON() });
      return route.fulfill({ json: jevAnswer });
    }
    blocked.push(url);
    return route.abort();
  });
  let [serviceWorker] = launched.serviceWorkers();
  serviceWorker ??= await launched.waitForEvent('serviceworker', { timeout: 10000 });
  return { context: launched, worker: serviceWorker, dir };
}
const opened = [];
const narrow = await launch({ width: 760, height: 820 });
opened.push(narrow);
const context = narrow.context;

try {
  // 아래의 stored()는 이 변수를 읽습니다. 넓은 창을 띄운 뒤에는 그 창의 서비스 워커로 바꿉니다.
  let worker = narrow.worker;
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
  check((await page.locator('zeta-dice-stage').count()) === 0, '여백이 좁으면 주사위 판을 만들지 않아요');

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
  check((await popup.locator('#stage-toggle[aria-checked="true"]').count()) === 1, '팝업에 여백의 주사위 판만 접는 스위치가 있어요');
  // 인카운터는 기본이 꺼짐입니다. 켜야 키를 넣는 칸이 보이고, 넣은 키는 저장소에만 남습니다.
  check((await popup.locator('#encounter-toggle[aria-checked="false"]').count()) === 1, '팝업의 인카운터 스위치는 기본이 꺼짐이에요');
  check(await popup.locator('#encounter-key-row').isHidden(), '꺼져 있으면 키를 넣는 칸이 보이지 않아요');
  await popup.locator('#encounter-toggle').click();
  check(/키를 넣으면/.test((await popup.locator('#encounter-state').textContent()) ?? ''), '켜면 키를 넣으라고 알려 줘요', await popup.locator('#encounter-state').textContent());
  await popup.locator('#encounter-key').fill('popup-test-key');
  await popup.waitForTimeout(200);
  const encounterSettings = await worker.evaluate(() => chrome.storage.local.get(['encounter-enabled', 'encounter-key']));
  check(encounterSettings['encounter-enabled'] === true && encounterSettings['encounter-key'] === 'popup-test-key', '스위치와 키가 저장돼요');
  check(/켜져 있어요/.test((await popup.locator('#encounter-state').textContent()) ?? ''), '키를 넣으면 켜졌다고 알려 줘요');
  await popup.screenshot({ path: 'artifacts/popup-encounter.png' });
  await popup.locator('#encounter-toggle').click();
  await popup.locator('#encounter-key').evaluate((input) => {
    input.value = '';
    input.dispatchEvent(new Event('input', { bubbles: true }));
  });
  await popup.waitForTimeout(200);
  await popup.screenshot({ path: 'artifacts/popup.png' });

  // 굴릴 때의 장면: 내 그림과 전체 화면은 어디서나, 테마는 제타 대화방이 활성 탭일 때만 고릅니다.
  // 팝업을 탭으로 열었으므로 지금 활성 탭은 팝업 자신이고, 테마 줄은 비활성이어야 합니다.
  const sceneSettings = () => worker.evaluate(() => chrome.storage.local.get(null));
  await popup.locator('#theme-select option').first().waitFor({ state: 'attached', timeout: 3000 }).catch(() => {});
  check(await popup.locator('#theme-select').isDisabled(), '제타 대화방이 아닌 탭에서는 테마를 고를 수 없어요');
  check(/제타 대화방에서/.test((await popup.locator('#theme-state').textContent()) ?? ''), '테마 줄이 대화방에서 고르라고 알려 줘요');
  check(
    (await popup.locator('#portrait-pick input[value="f"]').isChecked()) && (await popup.locator('#full-pick input[value="always"]').isChecked()),
    '내 그림은 기본 여자, 굴림 화면은 와이드가 처음 값이에요',
  );
  check((await popup.locator('#full-pick input').count()) === 2, '굴림 화면은 와이드와 우측 둘만 골라요');
  await popup.locator('#portrait-pick label', { hasText: '기본 남자' }).click();
  await popup.locator('#full-pick label', { hasText: '우측' }).click();
  await popup.waitForTimeout(200);
  let scene = await sceneSettings();
  check(scene['me-portrait'] === 'm' && scene['stage-full'] === 'off', '내 그림과 굴림 화면을 고르면 저장돼요', JSON.stringify([scene['me-portrait'], scene['stage-full']]));
  check(/넘기지 않아요/.test((await popup.locator('#full-state').textContent()) ?? ''), '우측을 고르면 글을 넘기지 않는다고 알려 줘요');
  // 대화방 탭을 앞으로 가져온 뒤 팝업을 다시 열면, 백그라운드가 기억한 그 탭의 방 id로 테마를 고릅니다.
  await page.bringToFront();
  await popup.reload();
  await popup.locator('#theme-select:not([disabled])').waitFor({ timeout: 3000 }).catch(() => {});
  check(await popup.locator('#theme-select').isEnabled(), '제타 대화방이 활성 탭이면 이 방의 테마를 고를 수 있어요');
  check(await popup.locator('#portrait-pick input[value="m"]').isChecked(), '다시 열어도 고른 내 그림이 보여요');
  await popup.locator('#theme-select').selectOption('noir');
  await popup.waitForTimeout(200);
  scene = await sceneSettings();
  check(scene['theme:test-room-2'] === 'noir' && scene['theme:test-room-1'] === undefined, '테마는 그 방(test-room-2)에만 저장돼요', scene['theme:test-room-2']);
  await popup.screenshot({ path: 'artifacts/popup-scene.png' });
  await popup.locator('#portrait-pick label', { hasText: '기본 여자' }).click();
  await popup.locator('#full-pick label', { hasText: '와이드' }).click();
  await popup.waitForTimeout(200);

  await popup.locator('#toggle').click();
  await page.waitForTimeout(400);
  check((await frame.locator('zeta-dice-button, zeta-dice-badge').count()) === 0, '팝업에서 끄면 버튼과 배지가 사라져요');
  await popup.locator('#toggle').click();
  await page.waitForTimeout(400);
  check((await frame.locator('zeta-dice-button').count()) === 1, '다시 켜면 버튼이 돌아와요');
  await page.screenshot({ path: 'artifacts/extension.png' });
  await page.close();

  // ── 넓은 창: 오른쪽 여백에 입체 주사위 판이 뜨고, 판을 눌러 굴립니다 ──
  const wideBrowser = await launch({ width: 1400, height: 860 });
  opened.push(wideBrowser);
  worker = wideBrowser.worker;
  const wide = await wideBrowser.context.newPage();
  wide.on('pageerror', (e) => errors.push('넓은 창: ' + e.message));
  await wide.goto('https://zeta-ai.io/ko/rooms/wide-room');
  const wideFrame = wide.frameLocator('iframe');
  const wideText = wideFrame.locator('[data-testid="composer-input-box"] textarea');
  const stage = wide.locator('zeta-dice-stage');
  const pad = stage.locator('.pad');
  const caption = stage.locator('.caption');
  const hint = stage.locator('.hint');
  const strip = wideFrame.locator('zeta-dice-strip .strip');
  const panelCount = () => wideFrame.locator('zeta-dice-panel').count();
  // 판에서 굴리면 결과 패널 대신 입력창 위의 띠가 뜹니다. 지문을 다 붙일 때까지 기다립니다.
  const stripDone = () => strip.locator('.text').filter({ hasText: '붙였어요' }).waitFor({ timeout: 8000 });
  await wideFrame.locator('zeta-dice-button button').waitFor({ timeout: 10000 });
  const stageOn = await wide.locator('zeta-dice-stage[data-on="true"]').waitFor({ timeout: 10000 }).then(() => true, () => false);
  check(stageOn, '넓은 창에서는 오른쪽 여백에 주사위 판이 떠요');
  check((await stage.locator('canvas').count()) === 1, '판이 3D로 그려져 있어요');
  const box = await stage.locator('.board').boundingBox();
  const chat = await wide.locator('iframe').boundingBox();
  check(box && chat && box.x >= chat.x + chat.width, '판은 채팅 칸을 가리지 않고 오른쪽 여백 안에 있어요', JSON.stringify(box));

  // 시도를 쓰지 않고 누르면 굴리지 않고, 판이 누른 자리에서 이유를 알려 줍니다. 채팅 칸에는 아무것도 뜨지 않습니다.
  await pad.dispatchEvent('pointerdown', { button: 0 });
  await hint.waitFor({ state: 'visible', timeout: 3000 }).catch(() => {});
  check(/시도를 먼저/.test((await hint.textContent().catch(() => '')) ?? ''), '시도를 쓰지 않고 판을 누르면 판 위에서 알려 줘요');
  await wide.waitForTimeout(300);
  check((await panelCount()) === 0, '그때 채팅 칸에는 패널이 뜨지 않아요');
  check((await stored('wide-room'))?.pending == null, '그때는 눈을 뽑지 않아요');

  // 시도를 쓰고 판을 여러 번 누릅니다. 누르는 동안에는 눈이 정해지지 않고, 멈추면 한 번만 굴립니다.
  await wideText.fill('*조심스럽게 문고리를 돌려 본다.*');
  await wide.waitForTimeout(200);
  check(await stage.locator('.coach').isVisible(), '처음 굴리기 전에는 판 위에 "눌러서 굴리기"가 보여요');
  for (let i = 0; i < 4; i++) {
    await pad.dispatchEvent('pointerdown', { button: 0 });
    await wide.waitForTimeout(150);
  }
  check((await stored('wide-room'))?.pending == null, '누르는 동안에는 눈이 정해지지 않아요');
  const grownBox = await stage.locator('.board').boundingBox();
  check(grownBox && box && grownBox.width > box.width * 1.5, '굴리는 동안 판이 여백으로 커져요', box?.width + ' → ' + grownBox?.width);
  const padBox = await pad.boundingBox();
  check(padBox && grownBox && Math.abs(padBox.width - grownBox.width) < 2, '판이 커져 있는 동안에는 커진 판 어디를 눌러도 눌려요', padBox?.width + ' / ' + grownBox?.width);
  check((await hint.isVisible()) === false, '굴리기 시작하면 안내가 사라져요');
  await wide.screenshot({ path: 'artifacts/stage-rolling.png' });
  await stripDone();
  const firstRoll = (await stored('wide-room'))?.pending;
  check(Boolean(firstRoll), '멈추면 프레임이 눈을 뽑아 저장해요', JSON.stringify(firstRoll));
  check(/ \[판정: 이 시도는 (성공|실패)한다/.test(await wideText.inputValue()), '판의 연출이 끝나면 지문이 입력창에 붙어요');
    // 결과 글자는 주사위가 하나면 "9성공", 둘이면 "3 · 10 → 10성공"처럼 적힙니다. 판정에 쓰인 눈을 읽습니다.
  const shownFinal = async () => Number(/(\d+)\D*$/.exec((await caption.textContent()) ?? '')?.[1]);
  check((await shownFinal()) === firstRoll?.final, '판에 나온 눈이 저장된 눈과 같아요', await caption.textContent());
  check((await panelCount()) === 0, '판에서 굴리면 결과 패널이 채팅을 가리지 않아요');
  const stripBox = await strip.boundingBox();
  check(stripBox && stripBox.height <= 40, '결과는 입력창 위의 한 줄 띠로만 보여요', JSON.stringify(stripBox));
  check((await strip.locator('.die[data-side="me"] b').textContent()) === String(firstRoll?.final), '띠의 내 눈이 저장된 눈과 같아요', await strip.textContent());
  check((await strip.locator('.die[data-side="foe"] b').textContent()) === String(firstRoll?.foeFinal), '띠의 상대 눈이 저장된 눈과 같아요', await strip.textContent());
  check((await caption.locator('b').textContent()) === String(firstRoll?.final), '판 아래에 판정에 쓰인 눈이 크게 보여요');
  check((await worker.evaluate(() => chrome.storage.local.get('stage-rolled')))['stage-rolled'] === true, '한 번 굴리면 "눌러서 굴리기" 안내를 다시 보여 주지 않아요');
  await wide.screenshot({ path: 'artifacts/stage-result.png' });

  // 이미 굴린 판정이 있으면 판을 눌러도 다시 굴리지 않습니다. 패널을 여는 대신 띠가 한 번 밝아집니다.
  await wide.waitForTimeout(600);
  await pad.dispatchEvent('pointerdown', { button: 0 });
  await wide.waitForTimeout(700);
  check((await stored('wide-room'))?.pending?.id === firstRoll?.id, '보내지 않은 판정이 있으면 판을 눌러도 다시 굴리지 않아요');
  check((await strip.getAttribute('data-flash')) === 'true' && (await panelCount()) === 0, '그때는 패널을 열지 않고 띠가 알려 줘요');

  // 띠를 누르면 자세한 결과 패널이 열리고, 닫으면 띠가 돌아옵니다.
  await strip.locator('.body').click();
  const afterClick = { answer: await wideFrame.locator('zeta-dice-panel .answer').count(), strip: await strip.count() };
  check(afterClick.answer === 1 && afterClick.strip === 0, '띠를 누르면 자세한 결과 패널이 열려요', JSON.stringify(afterClick));
  await wide.keyboard.press('Escape');
  await wide.waitForTimeout(200);
  check((await panelCount()) === 0 && (await strip.count()) === 1, '패널을 닫으면 띠가 돌아와요');

  // 보낸 뒤 패널의 굴리기 버튼으로 굴려도 판이 그 눈으로 굴러갑니다.
  await wideFrame.locator('[data-testid="chat-send-button"]').click();
  await wide.waitForTimeout(600);
  check((await stage.locator('.journey svg').count()) === 1, '보낸 판정이 여정 줄에 점으로 남아요');
  check((await strip.count()) === 0, '메시지를 보내면 띠가 사라져요');
  await wideText.fill('한 번 더 시도한다');
  await wideFrame.locator('zeta-dice-button button').click();
  await wideFrame.locator('zeta-dice-panel [data-action="roll"]').click();
  await wide.waitForTimeout(300);
  check((await panelCount()) === 0, '패널에서 굴려도 판이 있으면 패널을 닫고 판에서 굴려요');
  await stripDone();
  const secondRoll = (await stored('wide-room'))?.pending;
  check((await shownFinal()) === secondRoll?.final, '패널에서 굴려도 판이 같은 눈으로 멈춰요', await caption.textContent());
  check((await panelCount()) === 0, '그 굴림이 끝나도 결과 패널은 뜨지 않아요');

  await wideFrame.locator('[data-testid="chat-send-button"]').click();
  await wide.waitForTimeout(500);

  // ── 인카운터: 켜고 키를 넣으면 도착한 답변 하나를 판단 모델에 묻고, 승부처면 등장 연출과 함께 판에 알립니다 ──
  const encounterOf = async (room) => (await worker.evaluate((key) => chrome.storage.local.get(key), 'enc:' + room))['enc:' + room];
  // 가짜 제타는 보낸 지 0.5초 뒤에 답변을 쓰기 시작해 0.6초 뒤에 저장합니다. 그 뒤 0.6초 그대로면 묻습니다.
  await wide.waitForTimeout(1900);
  check(jevCalls.length === 0, '인카운터가 꺼져 있으면 바깥으로 아무것도 보내지 않아요');
  await worker.evaluate(() => chrome.storage.local.set({ 'encounter-enabled': true }));
  await wideText.fill('말을 건다');
  await wideFrame.locator('[data-testid="chat-send-button"]').click();
  await wide.waitForTimeout(2400);
  check(jevCalls.length === 0, '켜도 키가 없으면 보내지 않아요');
  await worker.evaluate(() => chrome.storage.local.set({ 'encounter-key': 'test-key' }));
  await wideText.fill('택시에서 내리자고 한다');
  await wideFrame.locator('[data-testid="chat-send-button"]').click();
  const fxShown = await wide.locator('zeta-dice-fx').waitFor({ state: 'attached', timeout: 6000 }).then(() => true, () => false);
  check(fxShown, '승부처면 등장 연출이 화면을 한 번 지나가요');
  const call = jevCalls[0];
  check(jevCalls.length === 1 && call?.auth === 'Bearer test-key', '키를 넣으면 판단 모델에 한 번 물어요', String(jevCalls.length));
  const sentReply = call?.body?.state?.character_reply ?? '';
  check(sentReply.includes('알았어') && !sentReply.includes('택시'), '보내는 것은 캐릭터의 마지막 답변 하나뿐이에요', sentReply);
  check(JSON.stringify(Object.keys(call?.body ?? {})) === '["model","state","questions"]', '방 id나 유저의 글은 함께 보내지 않아요', JSON.stringify(Object.keys(call?.body ?? {})));
  const chip = stage.locator('.enc');
  await chip.waitFor({ state: 'visible', timeout: 3000 }).catch(() => {});
  check(((await chip.textContent().catch(() => '')) ?? '').includes('대립'), '판 위에 낱말 하나(대립)가 놓여요', await chip.textContent().catch(() => ''));
  check((await stage.locator('.root').getAttribute('data-enc')) === 'clash', '판 둘레에 그 종류의 색이 남아요');
  check((await stage.locator('.root').getAttribute('data-enc-level')) === 'strong', '강한 인카운터라 판 둘레의 빛이 켜져요');
  check((await wideFrame.locator('zeta-dice-button button').getAttribute('data-encounter')) === 'clash', '주사위 버튼에도 점이 켜져요');
  await wide.waitForTimeout(1500);
  check((await wide.locator('zeta-dice-fx').count()) === 0, '등장 연출은 스스로 걷혀요');
  await wide.screenshot({ path: 'artifacts/stage-encounter.png' });
  // 넘기기를 누르면 조용히 닫히고, 연출한 인카운터를 넘긴 것으로 셉니다.
  await stage.locator('.enc-skip').click();
  await wide.waitForTimeout(400);
  const dismissed = await encounterOf('wide-room');
  check((await chip.isHidden()) && dismissed?.active === null && dismissed?.ignoredFx === 1, '넘기기를 누르면 닫히고 넘긴 것으로 세요', JSON.stringify(dismissed));
  // 다음 답변도 승부처면 다시 뜹니다. 그때 판에서 굴리면 보내기 전에 바로 거두고, 연출 제한을 처음으로 돌립니다.
  await wideText.fill('그냥 웃어넘긴다');
  await wideFrame.locator('[data-testid="chat-send-button"]').click();
  await chip.waitFor({ state: 'visible', timeout: 6000 }).catch(() => {});
  check(await chip.isVisible(), '넘긴 다음 답변도 승부처면 다시 떠요');
  await wideText.fill('*급여 명세서를 내민다.*');
  await wide.waitForTimeout(200);
  await pad.dispatchEvent('pointerdown', { button: 0 });
  await stripDone();
  const afterRoll = await encounterOf('wide-room');
  const shownAfterRoll = {
    chip: await chip.isVisible(),
    enc: await stage.locator('.root').getAttribute('data-enc'),
    button: await wideFrame.locator('zeta-dice-button button').getAttribute('data-encounter'),
  };
  check(!shownAfterRoll.chip && shownAfterRoll.enc === null && shownAfterRoll.button === null, '판에서 굴리면 낱말과 빛, 버튼의 점을 바로 거둬요', JSON.stringify(shownAfterRoll));
  check(afterRoll?.active === null && afterRoll?.ignoredFx === 0 && !afterRoll?.recentFx?.includes(true), '굴리면 넘긴 횟수와 연출 기록을 지워요', JSON.stringify(afterRoll));
  await wideFrame.locator('[data-testid="chat-send-button"]').click();
  await wide.waitForTimeout(500);
  await worker.evaluate(() => chrome.storage.local.set({ 'encounter-enabled': false }));

  // 팝업의 "여백의 주사위 판" 스위치를 끄면 판만 걷히고, 다시 켜면 돌아옵니다.
  await worker.evaluate(() => chrome.storage.local.set({ 'stage-enabled': false }));
  await wide.waitForTimeout(500);
  check((await stage.count()) === 0 && (await wideFrame.locator('zeta-dice-button').count()) === 1, '판만 접으면 판은 사라지고 주사위 버튼은 남아요');
  await worker.evaluate(() => chrome.storage.local.set({ 'stage-enabled': true }));
  const stageBack = await wide.locator('zeta-dice-stage[data-on="true"]').waitFor({ timeout: 5000 }).then(() => true, () => false);
  check(stageBack, '다시 켜면 판이 돌아와요');

  await wide.setViewportSize({ width: 760, height: 820 });
  await wide.waitForTimeout(500);
  check((await stage.count()) === 0, '창을 좁히면 판을 걷어요');
  await wideText.fill('좁은 창에서 굴린다');
  // 창 크기를 바꾼 직후에는 화면 없는 Chromium이 다른 출처 프레임 안의 마우스 클릭을 전하지 못해서,
  // 여기서는 클릭 이벤트를 직접 보냅니다(판을 걷은 바깥 페이지에는 클릭을 막는 요소가 남아 있지 않습니다).
  await wideFrame.locator('zeta-dice-button button').dispatchEvent('click');
  await wideFrame.locator('zeta-dice-panel [data-action="roll"]').dispatchEvent('click');
  await wideFrame.locator('zeta-dice-panel .status').filter({ hasNotText: '붙이고 있어요' }).waitFor({ timeout: 8000 });
  check(Boolean((await stored('wide-room'))?.pending), '판이 없어도 패널 안에서 굴릴 수 있어요');

  check(errors.length === 0, '페이지 오류가 없어요', errors.join(' | '));
  check(blocked.every((u) => !u.includes('zeta-ai.io') && !u.includes('pingpong.ai')), '실제 제타로 나간 요청이 없어요');
  check(blocked.every((u) => !u.includes('typesafe.ai')), '실제 판단 모델로 나간 요청이 없어요', blocked.join(' | '));
} catch (error) {
  failures++;
  console.log('실패  확인 중 오류:', error.message);
  // 어디서 멈췄는지 볼 수 있게 열려 있는 화면을 남깁니다.
  for (const [i, open] of opened.flatMap((o) => o.context.pages()).entries()) {
    await open.screenshot({ path: 'artifacts/failure-' + i + '.png' }).catch(() => {});
  }
} finally {
  for (const o of opened) {
    await o.context.close();
    rmSync(o.dir, { recursive: true, force: true });
  }
}

console.log(failures ? `\n실패 ${failures}개` : '\n모두 통과했어요.');
process.exit(failures ? 1 : 0);
