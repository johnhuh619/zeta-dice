// dist/를 Chromium에 실제 익스텐션으로 로드해 확인합니다(PRD 8장 7번과 방 id 전달 경로).
// 실제 제타에는 접속하지 않습니다. zeta-ai.io와 frame.pingpong.ai 주소는 이 스크립트가 가짜 페이지로
// 응답하고, 그 밖의 모든 요청은 막습니다. 가짜 프레임은 연습용 페이지의 fake-zeta.js를 씁니다.
import { readFileSync } from 'node:fs';
import { createChecker, launchExtension, outerPage } from './lib/ext-env.mjs';

const ROOM_URL = 'https://zeta-ai.io/ko/rooms/test-room-1';
/** 전체 화면이 스스로 닫히기까지(FULL_HOLD_MS, 2.1초)보다 넉넉한 시간 */
const FULL_HOLD_CHECK_MS = 2600;

const outer = outerPage({ title: '가짜 제타', run: Date.now() });

const checks = createChecker();
const { check } = checks;

const blocked = [];
/** 인카운터 판단 요청. 실제 판단 모델로 내보내지 않고 여기서 "따지며 몰아붙이는 답변"(강한 대립)이라고 답합니다. */
const JEV_URL = 'https://api.typesafe.ai/v1/systemone';
const jevCalls = [];
const jevScores = { closed: 0.05, demand: 0.95, force: 0.9, account: 0.8, sanction: 0.2, stakes: 0.7, inner: 0.9, threat: 0.1, danger: 0.05 };
const jevAnswer = { model: 'jev-test', answers: Object.fromEntries(Object.entries(jevScores).map(([id, noul]) => [id, { noul }])) };
/** 테마 자동 선택: 제타의 공개 플롯 API와 그림 서버. 실제로 내보내지 않고 여기서 답합니다. */
const PLOT_API = 'https://api.zeta-ai.io/v1/plots/';
const TEST_PLOT = '3b0e84b9-1111-4222-8333-444455556666';
const MY_PROFILE = '7687b185-5705-4472-8fb8-7a177312ecb5';
const plotCalls = [];
/** 공개 플롯 API의 답. 캐릭터 그림이 아래에서 채팅에 넣는 그림과 같아야 백그라운드가 그 방의 플롯으로 봅니다. */
const plotAnswer = {
  name: '강호십존',
  hashtags: ['무협', '무림', 'hl'],
  shortDescription: '강호의 열 고수',
  characters: [{ imageUrl: 'https://image.zeta-ai.io/profile-image/' + TEST_PLOT + '/face.webp' }],
};
const facePng = readFileSync('dist/icons/icon-48.png');
/**
 * dist를 익스텐션으로 올린 Chromium을 그 창 크기로 띄웁니다.
 * 화면 없는 Chromium은 창 크기를 바꾼 뒤에 다른 출처 프레임 안의 마우스 클릭을 전하지 못할 때가 있어서,
 * 좁은 창과 넓은 창을 각각 처음부터 그 크기로 띄웁니다.
 * 판단 모델 주소로 가는 요청은 여기서 답하고, 그 밖에 막은 요청은 blocked에 적습니다.
 */
function launch(viewport) {
  return launchExtension(viewport, {
    outer,
    onRequest(route, url) {
      if (url === JEV_URL) {
        jevCalls.push({ auth: route.request().headers().authorization, body: route.request().postDataJSON() });
        return route.fulfill({ json: jevAnswer });
      }
      if (url.startsWith(PLOT_API)) {
        plotCalls.push(url);
        return route.fulfill({ json: plotAnswer });
      }
      if (url.startsWith('https://image.zeta-ai.io/')) return route.fulfill({ contentType: 'image/png', body: facePng });
      blocked.push(url);
    },
  });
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
  // 인카운터는 처음에 켜져 있고, 키는 선택입니다. 키가 없으면 이 기기 안의 기본 규칙으로 판단해 작게만 알립니다.
  const encounterText = async () => (await popup.locator('#encounter-state').textContent()) ?? '';
  check((await popup.locator('#encounter-toggle[aria-checked="true"]').count()) === 1, '팝업의 인카운터 스위치는 처음에 켜져 있어요');
  check(await popup.locator('#encounter-key-row').isVisible(), '켜져 있으면 키(선택)를 넣는 칸이 보여요');
  check(/기본 규칙/.test(await encounterText()) && /바깥으로 보내지 않아요/.test(await encounterText()), '키가 없으면 기기 안에서 판단하고 바깥으로 보내지 않는다고 알려 줘요', await encounterText());
  const keyHint = (await popup.locator('#encounter-key-hint').textContent()) ?? '';
  check(/더 정확하게/.test(keyHint) && /작게만/.test(keyHint), '키 칸 아래에 키가 있을 때와 없을 때의 차이를 알려 줘요', keyHint);
  await worker.evaluate(() => chrome.storage.local.set({ 'encounter-status': { at: Date.now(), by: 'local', verdict: 'clash', level: 'weak' } }));
  await popup.locator('#encounter-last').waitFor({ state: 'visible', timeout: 2000 }).catch(() => {});
  const lastLine = (await popup.locator('#encounter-last').textContent()) ?? '';
  check(/마지막 판단\(기본 규칙\)/.test(lastLine) && /대립으로 봤어요\(작게 알림\)/.test(lastLine), '마지막 판단 줄에 누가 판단했는지 보여요', lastLine);
  // 체험용 키: 이 빌드에 키가 들어 있으면 인카운터 칸에 스위치가 보이고, 처음에는 꺼져 있어 바깥으로 보내지 않습니다.
  const demoStored = async () => (await worker.evaluate(() => chrome.storage.local.get('encounter-demo')))['encounter-demo'];
  check(await popup.locator('#encounter-demo-row').isVisible(), '인카운터가 켜져 있으면 체험용 키 스위치가 보여요');
  check((await popup.locator('#encounter-demo-toggle[aria-checked="false"]').count()) === 1, '체험용 키는 처음에 꺼져 있어요');
  await popup.locator('#encounter-demo-toggle').click();
  await popup.waitForTimeout(200);
  check((await demoStored()) === true && /체험용 키로/.test(await encounterText()), '체험용 키를 켜면 저장하고, 체험용 키로 판단 모델에 묻는다고 알려 줘요', await encounterText());
  check(/체험용 키를 쓰는 중/.test((await popup.locator('#encounter-key').getAttribute('placeholder')) ?? ''), '체험용 키를 쓰는 동안 키 칸에 그렇다고 보여요');
  await popup.locator('#encounter-demo-toggle').click();
  await popup.waitForTimeout(200);
  check((await demoStored()) === false && /바깥으로 보내지 않아요/.test(await encounterText()), '다시 끄면 기기 안의 기본 규칙으로 돌아가요', await encounterText());
  await popup.locator('#encounter-key').fill('popup-test-key');
  await popup.waitForTimeout(200);
  const encounterSettings = await worker.evaluate(() => chrome.storage.local.get(['encounter-enabled', 'encounter-key']));
  check(encounterSettings['encounter-enabled'] === undefined && encounterSettings['encounter-key'] === 'popup-test-key', '키는 저장하고, 스위치의 처음 값은 저장하지 않아요', JSON.stringify(encounterSettings));
  check(/판단 모델\(jev\)에 보내/.test(await encounterText()), '키를 넣으면 판단 모델에 묻는다고 알려 줘요', await encounterText());
  await popup.screenshot({ path: 'artifacts/popup-encounter.png' });
  await popup.locator('#encounter-toggle').click();
  await popup.waitForTimeout(200);
  check((await worker.evaluate(() => chrome.storage.local.get('encounter-enabled')))['encounter-enabled'] === false, '끄면 꺼짐을 저장해요');
  check(
    (await popup.locator('#encounter-key-row').isHidden()) && (await popup.locator('#encounter-demo-row').isHidden()) && /꺼져 있어요/.test(await encounterText()),
    '끄면 키 칸과 체험용 키 스위치를 숨기고 꺼졌다고 알려 줘요',
  );
  await popup.locator('#encounter-key').evaluate((input) => {
    input.value = '';
    input.dispatchEvent(new Event('input', { bubbles: true }));
  });
  await popup.waitForTimeout(200);
  await popup.screenshot({ path: 'artifacts/popup.png' });
  // 뒤의 확인은 설치한 그대로의 상태(켜짐, 키 없음)에서 시작합니다.
  await worker.evaluate(() => chrome.storage.local.remove(['encounter-enabled', 'encounter-status', 'encounter-demo']));

  // 굴릴 때의 장면: 내 그림과 전체 화면은 어디서나, 테마는 제타 대화방이 활성 탭일 때만 고릅니다.
  // 팝업을 탭으로 열었으므로 지금 활성 탭은 팝업 자신이고, 테마 줄은 비활성이어야 합니다.
  const sceneSettings = () => worker.evaluate(() => chrome.storage.local.get(null));
  await popup.locator('#theme-select option').first().waitFor({ state: 'attached', timeout: 3000 }).catch(() => {});
  check(await popup.locator('#theme-select').isDisabled(), '제타 대화방이 아닌 탭에서는 테마를 고를 수 없어요');
  check(/제타 대화방에서/.test((await popup.locator('#theme-state').textContent()) ?? ''), '테마 줄이 대화방에서 고르라고 알려 줘요');
  check(
    (await popup.locator('#portrait-pick input[value="zeta"]').isChecked()) && (await popup.locator('#full-pick input[value="always"]').isChecked()),
    '내 그림은 제타 프로필, 굴림 화면은 와이드가 처음 값이에요',
  );
  check((await popup.locator('#portrait-pick input').count()) === 3, '내 그림은 제타 프로필, 기본 여자, 기본 남자 셋 가운데 골라요');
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
  check(
    (await popup.locator('#theme-select').inputValue()) === 'auto' && (await popup.locator('#theme-select option').first().textContent()) === '자동(플롯에 맞춰)',
    '테마의 처음 값은 자동(플롯에 맞춰)이에요',
  );
  check(/고르기 전에는 기본 테마/.test((await popup.locator('#theme-state').textContent()) ?? ''), '아직 고르지 못한 방이면 그렇다고 알려 줘요');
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
  /** 전체 화면이 떠 있는지 */
  const isFull = async () => (await stage.getAttribute('data-full').catch(() => null)) === 'true';
  /** 전체 화면이 그 상태가 될 때까지 기다리고, 걸린 시간(ms)을 돌려줍니다. 시간 안에 되지 않으면 -1입니다. */
  const waitFull = async (want, timeout) => {
    const started = Date.now();
    while (Date.now() - started < timeout) {
      if ((await isFull()) === want) return Date.now() - started;
      await wide.waitForTimeout(40);
    }
    return -1;
  };
  // 판에서 굴리면 결과 패널 대신 입력창 위의 띠가 뜹니다. 지문을 다 붙일 때까지 기다립니다.
  const stripDone = () => strip.locator('.text').filter({ hasText: '붙였어요' }).waitFor({ timeout: 8000 });
  /** 쉬고 있는 판을 찍어 평균 색을 잽니다. 테마의 재질 그림이 입혀졌는지 볼 때 씁니다(동양은 누런 돗자리, 기본은 남보라 천). */
  const boardTone = async () => {
    const shot = await stage.locator('.board').screenshot();
    return wide.evaluate(async (data) => {
      const image = new Image();
      image.src = 'data:image/png;base64,' + data;
      await image.decode();
      const canvas = document.createElement('canvas');
      canvas.width = image.width;
      canvas.height = image.height;
      const ctx = canvas.getContext('2d');
      ctx.drawImage(image, 0, 0);
      const { data: px } = ctx.getImageData(0, 0, canvas.width, canvas.height);
      const sum = [0, 0, 0];
      for (let i = 0; i < px.length; i += 4) for (let k = 0; k < 3; k++) sum[k] += px[i + k];
      return sum.map((v) => Math.round(v / (px.length / 4)));
    }, shot.toString('base64'));
  };
  /** 판정을 보냅니다. 전체 화면이 채팅을 덮고 있을 수 있어 클릭 이벤트를 직접 보냅니다. */
  const sendNow = async () => {
    await wideFrame.locator('[data-testid="chat-send-button"]').dispatchEvent('click');
    await wide.waitForTimeout(500);
  };
  await wideFrame.locator('zeta-dice-button button').waitFor({ timeout: 10000 });
  const stageOn = await wide.locator('zeta-dice-stage[data-on="true"]').waitFor({ timeout: 10000 }).then(() => true, () => false);
  check(stageOn, '넓은 창에서는 오른쪽 여백에 주사위 판이 떠요');
  check((await stage.locator('canvas').count()) === 1, '판이 3D로 그려져 있어요');
  check(!(await isFull()), '쉬는 동안에는 전체 화면이 아니에요');
  const box = await stage.locator('.board').boundingBox();
  const chat = await wide.locator('iframe').boundingBox();
  const defaultTone = await boardTone();
  check(box && chat && box.x >= chat.x + chat.width, '판은 채팅 칸을 가리지 않고 오른쪽 여백 안에 있어요', JSON.stringify(box));

  // 시도를 쓰지 않고 누르면 굴리지 않고, 판이 누른 자리에서 이유를 알려 줍니다. 채팅 칸에는 아무것도 뜨지 않습니다.
  await pad.dispatchEvent('pointerdown', { button: 0 });
  await hint.waitFor({ state: 'visible', timeout: 3000 }).catch(() => {});
  check(/시도를 먼저/.test((await hint.textContent().catch(() => '')) ?? ''), '시도를 쓰지 않고 판을 누르면 판 위에서 알려 줘요');
  await wide.waitForTimeout(300);
  check((await panelCount()) === 0 && !(await isFull()), '그때 채팅 칸에는 패널이 뜨지 않고 전체 화면도 열리지 않아요');
  check((await stored('wide-room'))?.pending == null, '그때는 눈을 뽑지 않아요');

  // ── 전체 화면(와이드, 처음 값): 판을 누르면 창 전체로 굴리고, 결과가 읽히면 스스로 여백으로 돌아갑니다 ──
  const attempt = '*조심스럽게 문고리를 돌려 본다.*';
  await wideText.fill(attempt);
  await wide.waitForTimeout(500);
  check(await stage.locator('.coach').isVisible(), '처음 굴리기 전에는 판 위에 "눌러서 굴리기"가 보여요');
  const firstPressAt = Date.now();
  for (let i = 0; i < 4; i++) {
    await pad.dispatchEvent('pointerdown', { button: 0 });
    await wide.waitForTimeout(150);
  }
  check((await stored('wide-room'))?.pending == null, '누르는 동안에는 눈이 정해지지 않아요');
  check(await isFull(), '처음 값(와이드)에서는 누르는 순간 전체 화면으로 굴려요');
  const viewport = wide.viewportSize();
  const hostBox = await stage.boundingBox();
  check(hostBox && hostBox.x === 0 && hostBox.width === viewport.width, '전체 화면은 창 전체를 덮어요', JSON.stringify(hostBox));
  const fullBoard = await stage.locator('.board').boundingBox();
  const boardMid = fullBoard ? fullBoard.x + fullBoard.width / 2 : 0;
  check(fullBoard && box && fullBoard.width > box.width * 2 && Math.abs(boardMid - viewport.width / 2) < 4, '판이 창 가운데에 넓게 놓여요', JSON.stringify(fullBoard));
  const padBox = await pad.boundingBox();
  check(padBox && padBox.width === viewport.width && padBox.height === viewport.height, '전체 화면에서는 어디를 눌러도 눌려요', JSON.stringify(padBox));
  const meSay = stage.locator('.me-say');
  // 내 말풍선은 상대의 말이 다 써진 뒤에 열리므로, 여기서는 다 쓴 글로 자리를 잡아 두었는지만 봅니다. 보이는지는 도입 뒤에 봅니다.
  check((await meSay.getAttribute('hidden')) === null && (await meSay.textContent()) === '조심스럽게 문고리를 돌려 본다.', '내 그림 옆 말풍선에 시도가 별표 없이 들어 있어요', await meSay.textContent());
  check((await meSay.locator('em').count()) === 1, '별표로 감싼 행동은 기울여 보여요');
  check(
    await stage.locator('.me-f img').evaluate((img) => img.complete && img.naturalWidth > 0),
    '내 자리에 익스텐션 안의 기본 인물 그림이 그려져요',
  );
  const foeEmpty = await stage.locator('.foe-f').getAttribute('data-empty');
  check(foeEmpty === 'false', '상대 그림(가짜 제타의 프로필 그림)이 그려져요', 'data-empty=' + foeEmpty);
  await wide.screenshot({ path: 'artifacts/stage-full-rolling.png' });
  // 도입: 상대의 말이 한 글자씩 써지고, 내 시도도 한 글자씩 써진 뒤 한 번 빛나고, 잠깐 쉰 뒤에 던집니다. 그 전에는 결과가 나오지 않습니다.
  const foeSay = stage.locator('.foe-say');
  const flashed = await stage.locator('.me-say[data-flash="true"]').waitFor({ state: 'attached', timeout: 3000 }).then(() => Date.now() - firstPressAt, () => -1);
  const typed = await foeSay.evaluate((el) => {
    const letters = [...el.querySelectorAll('.ch')].filter((ch) => ch.textContent.trim());
    return { stage: el.dataset.stage, letters: letters.length, shown: letters.filter((ch) => ch.dataset.on).length, text: el.textContent.trim() };
  });
  check(typed.stage === 'open' && typed.letters > 0 && typed.shown === typed.letters, '상대의 말이 말풍선에 한 글자씩 다 써진 뒤', JSON.stringify(typed));
  const myTyped = await meSay.evaluate((el) => {
    const letters = [...el.querySelectorAll('.ch')].filter((ch) => ch.textContent.trim());
    return { stage: el.dataset.stage, letters: letters.length, shown: letters.filter((ch) => ch.dataset.on).length };
  });
  check(myTyped.stage === 'open' && myTyped.letters > 0 && myTyped.shown === myTyped.letters && (await meSay.isVisible()), '내 시도도 한 글자씩 다 써지고', JSON.stringify(myTyped));
  check(flashed >= 0, '내 말풍선이 한 번 빛나요', flashed + 'ms');
  check((await stage.locator('.sr').textContent()) === '상대의 말: ' + typed.text, '화면 낭독기에는 상대의 말을 한 번에 읽어 줘요', await stage.locator('.sr').textContent());
  check(!(await caption.isVisible()), '도입이 끝나기 전에는 결과가 나오지 않아요');
  await stage.locator('.root[data-vfx]').waitFor({ state: 'attached', timeout: 8000 }).catch(() => {});
  const resultAt = Date.now() - firstPressAt;
  // 도입(두 말 쓰기, 빛남, 쉼)이 1.6초 이상이고 높이 던진 굴림이 1.4초쯤이라, 처음 누르고 2.4초 안에는 결과가 나오지 않습니다.
  check(resultAt > 2400, '도입이 끝난 뒤에 높이 던져 굴러가요', '결과 ' + resultAt + 'ms');
  await stripDone();
  const firstRoll = (await stored('wide-room'))?.pending;
  check(Boolean(firstRoll), '멈추면 프레임이 눈을 뽑아 저장해요', JSON.stringify(firstRoll));
  check(/ \[판정: 이 시도는 (성공|실패)한다/.test(await wideText.inputValue()), '판의 연출이 끝나면 지문이 입력창에 붙어요');
  check(await isFull(), '결과가 나와도 전체 화면은 잠깐 남아 결과를 보여 줘요');
  check((await caption.locator('b').textContent()) === String(firstRoll?.final), '내 눈이 내 그림 위에 보여요', await caption.locator('b').textContent());
  const foeNum = (await stage.locator('.foe-num.f').textContent()) ?? '';
  check(firstRoll?.foeFinal == null ? foeNum === '' : foeNum === String(firstRoll.foeFinal), '상대의 눈이 상대 그림 아래에 보여요', foeNum + ' / ' + firstRoll?.foeFinal);
  await wide.screenshot({ path: 'artifacts/stage-full-result.png' });
  const closedAfter = await waitFull(false, 3600);
  check(closedAfter > 1000 && closedAfter < 2800, '결과를 보여 주고 2초쯤 지나면 스스로 여백으로 돌아가요', closedAfter + 'ms');
  await wide.waitForTimeout(400);
  const restBox = await stage.locator('.board').boundingBox();
  check(restBox && box && Math.abs(restBox.width - box.width) < 2, '닫히면 여백의 작은 판으로 바로 돌아가요', JSON.stringify(restBox));
  check((await caption.locator('b').textContent()) === String(firstRoll?.final), '작은 판 아래에 판정의 눈이 남아요', await caption.textContent());
  if (firstRoll?.foeFinal != null) check(((await caption.textContent()) ?? '').includes('상대 ' + firstRoll.foeFinal), '작은 판 아래에 상대의 눈도 함께 적혀요', await caption.textContent());
  check((await panelCount()) === 0, '판에서 굴리면 결과 패널이 채팅을 가리지 않아요');
  const stripBox = await strip.boundingBox();
  check(stripBox && stripBox.height <= 40, '결과는 입력창 위의 한 줄 띠로만 보여요', JSON.stringify(stripBox));
  check((await worker.evaluate(() => chrome.storage.local.get('stage-rolled')))['stage-rolled'] === true, '한 번 굴리면 "눌러서 굴리기" 안내를 다시 보여 주지 않아요');
  await wide.screenshot({ path: 'artifacts/stage-result.png' });

  // 이미 굴린 판정이 있으면 판을 눌러도 다시 굴리지 않습니다. 패널을 여는 대신 띠가 한 번 밝아집니다.
  await pad.dispatchEvent('pointerdown', { button: 0 });
  await wide.waitForTimeout(700);
  check((await stored('wide-room'))?.pending?.id === firstRoll?.id && !(await isFull()), '보내지 않은 판정이 있으면 판을 눌러도 다시 굴리지 않아요');
  check((await strip.getAttribute('data-flash')) === 'true' && (await panelCount()) === 0, '그때는 패널을 열지 않고 띠가 알려 줘요');

  // 띠를 누르면 자세한 결과 패널이 열리고, 닫으면 띠가 돌아옵니다.
  await strip.locator('.body').click();
  const afterClick = { answer: await wideFrame.locator('zeta-dice-panel .answer').count(), strip: await strip.count() };
  check(afterClick.answer === 1 && afterClick.strip === 0, '띠를 누르면 자세한 결과 패널이 열려요', JSON.stringify(afterClick));
  await wide.keyboard.press('Escape');
  await wide.waitForTimeout(200);
  check((await panelCount()) === 0 && (await strip.count()) === 1, '패널을 닫으면 띠가 돌아와요');

  // 보낸 뒤 패널의 굴리기 버튼으로 굴려도 판이 그 눈으로 굴러갑니다. 전체 화면으로 띄우고, 결과를 본 뒤 누르면 바로 닫힙니다.
  await wideFrame.locator('[data-testid="chat-send-button"]').click();
  await wide.waitForTimeout(600);
  check((await stage.locator('.journey svg').count()) === 1, '보낸 판정이 여정 줄에 점으로 남아요');
  check((await strip.count()) === 0, '메시지를 보내면 띠가 사라져요');
  await wideText.fill('한 번 더 시도한다');
  await wideFrame.locator('zeta-dice-button button').click();
  await wideFrame.locator('zeta-dice-panel [data-action="roll"]').click();
  await wide.waitForTimeout(300);
  check((await panelCount()) === 0 && (await isFull()), '패널에서 굴려도 패널을 닫고 전체 화면에서 굴려요');
  await stripDone();
  const secondRoll = (await stored('wide-room'))?.pending;
  check((await caption.locator('b').textContent()) === String(secondRoll?.final), '패널에서 굴려도 판이 같은 눈으로 멈춰요', await caption.textContent());
  await wide.waitForTimeout(500);
  await pad.dispatchEvent('pointerdown', { button: 0 });
  const pressClosed = await waitFull(false, 1000);
  check(pressClosed >= 0 && pressClosed < 200, '결과를 본 뒤 누르면 바로 닫혀요', pressClosed + 'ms');
  check((await stored('wide-room'))?.pending?.id === secondRoll?.id, '닫는 누름은 다시 굴리지 않아요');
  check((await panelCount()) === 0, '그 굴림이 끝나도 결과 패널은 뜨지 않아요');
  await sendNow();

  // 키를 눌러도 닫힙니다. 결과가 나오기를 기다렸다가 Escape를 누릅니다.
  await wideText.fill('*문을 박차고 들어간다*');
  await wide.waitForTimeout(400);
  await pad.dispatchEvent('pointerdown', { button: 0 });
  await stripDone();
  await wide.waitForTimeout(200);
  const beforeKey = await isFull();
  // 시도를 쓴 손이라 키보드 초점은 채팅 칸(프레임)의 입력창에 있습니다. 거기서 누른 키로도 닫혀야 합니다.
  await wideText.press('Escape');
  const keyClosed = await waitFull(false, 1000);
  check(beforeKey && keyClosed >= 0 && keyClosed < 200, '결과를 띄워 둔 전체 화면은 키를 눌러도 바로 닫혀요', keyClosed + 'ms');
  await sendNow();

  // 연달아 굴려도 깨지지 않습니다. 굴리고, 결과를 닫고, 보내고, 바로 다시 굴리기를 세 번 합니다.
  const streak = [];
  for (let i = 0; i < 3; i++) {
    await wideText.fill('연달아 시도한다 ' + (i + 1));
    await wide.waitForTimeout(350);
    await pad.dispatchEvent('pointerdown', { button: 0 });
    await wide.waitForTimeout(80);
    await pad.dispatchEvent('pointerdown', { button: 0 });
    const opened = await isFull();
    await stripDone();
    const roll = (await stored('wide-room'))?.pending;
    const shown = await caption.locator('b').textContent();
    await wide.waitForTimeout(480);
    await pad.dispatchEvent('pointerdown', { button: 0 });
    const closed = await waitFull(false, 1000);
    await sendNow();
    streak.push({ opened, ok: shown === String(roll?.final), closed });
  }
  check(streak.every((s) => s.opened && s.ok && s.closed >= 0 && s.closed < 200), '연달아 굴려도 매번 전체 화면이 열리고 같은 눈을 보여 주고 바로 닫혀요', JSON.stringify(streak));
  await wide.waitForTimeout(FULL_HOLD_CHECK_MS);
  check(!(await isFull()), '연달아 굴린 뒤 남은 타이머가 전체 화면을 다시 열지 않아요');

  // 움직임 줄이기를 켠 사람에게는 와이드여도 전체 화면을 쓰지 않고 여백에서 굴립니다.
  await wide.emulateMedia({ reducedMotion: 'reduce' });
  await wideText.fill('조용히 시도한다');
  await wide.waitForTimeout(350);
  await pad.dispatchEvent('pointerdown', { button: 0 });
  await wide.waitForTimeout(150);
  const reducedFull = await isFull();
  await stripDone();
  check(!reducedFull && !(await isFull()), '움직임 줄이기를 켰으면 여백에서 굴려요');
  await wide.emulateMedia({ reducedMotion: 'no-preference' });
  await sendNow();

  // ── 여러 인물: 마지막에 말한 인물(주인공)이 큰 패널과 말풍선을 갖고, 조연의 말은 위 필름 띠에 한 줄씩 놓입니다 ──
  const chatFrame = () => wide.frames().find((f) => f.url().startsWith('https://frame.pingpong.ai/'));
  /** 가짜 제타의 다음 답변 모양을 고르고 메시지를 보내, 그 답변이 화면에 올 때까지 기다립니다. */
  const castTurn = async (name) => {
    await wide.waitForTimeout(1500);
    await chatFrame().evaluate((n) => window.__harness.setNextTurn(n), name);
    await wideText.fill('*주위를 둘러본다*');
    await wide.waitForTimeout(300);
    await sendNow();
    await wide.waitForTimeout(1600);
  };
  /** 전체 화면으로 한 번 굴리고, 상대의 말풍선이 열린 뒤 보이는 것을 읽고, 결과를 닫고 보냅니다. */
  const castRoll = async () => {
    await wideText.fill('*칼끝을 마주 겨눈다*');
    await wide.waitForTimeout(400);
    await pad.dispatchEvent('pointerdown', { button: 0 });
    await stage.locator('.foe-say[data-stage="open"]').waitFor({ state: 'attached', timeout: 3000 }).catch(() => {});
    const seen = await stage.locator('.root').evaluate((root) => ({
      cues: [...root.querySelectorAll('.cues .cue')].map((row) => [row.querySelector('.who')?.textContent, row.querySelector('.said')?.textContent]),
      lead: root.querySelector('.foe-say .who')?.textContent ?? null,
      kind: root.querySelector('.foe-say').dataset.kind ?? null,
      letters: [...root.querySelectorAll('.foe-say .ch')].map((ch) => ch.textContent).join(''),
      portrait: root.querySelector('.foe-f img')?.getAttribute('alt') ?? '',
      empty: root.querySelector('.foe-f').dataset.empty,
      live: root.querySelector('.sr').textContent,
      cuesBox: (({ left, right }) => ({ left, right }))(root.querySelector('.cues').getBoundingClientRect()),
      cuesShown: getComputedStyle(root.querySelector('.cues')).display !== 'none',
      cramped: root.querySelector('.cues').dataset.cramped ?? null,
    }));
    await stripDone();
    await wide.waitForTimeout(480);
    await pad.dispatchEvent('pointerdown', { button: 0 });
    await waitFull(false, 1000);
    await sendNow();
    return seen;
  };
  await castTurn('three');
  const three = await castRoll();
  check(
    JSON.stringify(three.cues) === JSON.stringify([['이시아', '순순히 얘기 좀 할까?'], ['로완', '둘 다 비켜. 이건 내 일이야.']]),
    '인물이 셋이면 조연 둘의 말이 위 필름 띠에 이름표와 함께 말한 순서대로 놓여요',
    JSON.stringify(three.cues),
  );
  check(three.lead === '이든' && three.letters === '마지막으로 묻는다. 길을 열 거야, 말 거야?', '주인공(마지막에 말한 인물)의 말만 이름표를 붙여 말풍선에 써요', JSON.stringify([three.lead, three.letters]));
  check(three.live.startsWith('상대의 말. 이시아: ') && three.live.endsWith('이든: 마지막으로 묻는다. 길을 열 거야, 말 거야?'), '화면 낭독기에는 이름을 붙여 말한 순서대로 읽어 줘요', three.live);
  check(three.cuesShown && three.cramped === null && three.cuesBox.right > viewport.width - 200, '가린 것이 없으면 조연 줄은 띠의 오른쪽 끝까지 써요', JSON.stringify(three.cuesBox));
  // 제타의 광고나 안내 창은 판보다 위에 있습니다. 그런 것이 위 필름 띠를 덮으면 조연 줄은 그 앞에서 끝나고, 남는 폭이 좁으면 줄을 두지 않습니다.
  const fakeAd = (left, width) =>
    wide.evaluate(([l, w]) => {
      let ad = document.getElementById('fake-ad');
      if (!ad) {
        ad = document.createElement('div');
        ad.id = 'fake-ad';
        document.body.append(ad);
      }
      ad.style.cssText = 'position:fixed;top:0;height:200px;z-index:10;background:#ff0;left:' + l + 'px;width:' + w + 'px';
    }, [left, width]);
  const adLeft = Math.round(three.cuesBox.left + 320);
  await fakeAd(adLeft, 360);
  await castTurn('three');
  const adCut = await castRoll();
  check(
    adCut.cuesShown && adCut.cues.length === 2 && adCut.cuesBox.right <= adLeft && adCut.cuesBox.right >= adLeft - 24,
    '광고가 위 필름 띠를 덮으면 조연 줄이 광고 앞에서 끝나요',
    JSON.stringify({ adLeft, box: adCut.cuesBox }),
  );
  await fakeAd(Math.round(three.cuesBox.left + 80), 600);
  await castTurn('three');
  const adTight = await castRoll();
  check(!adTight.cuesShown && adTight.cramped === 'true' && adTight.lead === '이든', '광고 앞에 남는 폭이 좁으면 조연 줄을 두지 않고 주인공의 이름표는 남겨요', JSON.stringify(adTight));
  await wide.evaluate(() => document.getElementById('fake-ad')?.remove());
  await castTurn('narration');
  const told = await castRoll();
  check(told.kind === 'narration' && told.cues.length === 0 && told.lead === null && told.empty === 'true', '서술만 있는 턴이면 사람 윤곽과 기울인 서술 말풍선이에요', JSON.stringify(told));
  await chatFrame().evaluate(() => window.__harness.setNextTurn('one'));

  // ── 우측: 팝업에서 우측을 고르면 전체 화면을 쓰지 않고, 여백에 테마의 배경과 상대 그림이 떠오릅니다 ──
  await worker.evaluate(() => chrome.storage.local.set({ 'stage-full': 'off', 'theme:wide-room': 'east' }));
  await wide.waitForTimeout(500);
  check((await stage.locator('.root').getAttribute('data-theme')) === 'east', '방의 테마(동양)가 판에 전해져요');
  await wide.waitForTimeout(1200);
  const eastTone = await boardTone();
  check(eastTone[0] > eastTone[2] + 20 && defaultTone[2] >= defaultTone[0], '판의 재질 그림(돗자리)을 익스텐션 안에서 읽어 입혀요', 'east ' + eastTone + ' / default ' + defaultTone);
  // 상대 그림을 읽지 못하는 경우: 가짜 제타의 마지막 캐릭터 그림을 읽을 수 없는 주소로 바꿉니다.
  // 앞에서 보낸 메시지에 가짜 제타가 답할 때까지 기다린 뒤 바꿉니다. 그 뒤에 온 답변이 새 그림을 가져오지 않게 합니다.
  await wide.waitForTimeout(1500);
  // 프레임은 말풍선이 새로 그려질 때 그림을 읽으므로, 그림 요소를 새것으로 바꿔 넣습니다.
  await wideFrame.locator('.row-ai .avatar img').last().evaluate((img) => {
    const broken = img.cloneNode();
    broken.src = 'https://zeta-ai.io/missing-portrait.png';
    img.replaceWith(broken);
  });
  await wideText.fill('*칼을 뽑는다*');
  await wide.waitForTimeout(600);
  await pad.dispatchEvent('pointerdown', { button: 0 });
  await wide.waitForTimeout(450);
  check(!(await isFull()), '우측이면 전체 화면으로 띄우지 않아요');
  const tall = stage.locator('.backdrop.tall');
  const tallStyle = await tall.evaluate((el) => ({ image: el.style.backgroundImage, opacity: getComputedStyle(el).opacity }));
  check(/themes\/bg-east\.webp/.test(tallStyle.image) && Number(tallStyle.opacity) > 0.5, '굴리는 동안 여백에 테마의 세로 배경이 떠올라요', JSON.stringify(tallStyle));
  const marginBoard = await stage.locator('.board').boundingBox();
  check(marginBoard && box && marginBoard.width > box.width * 1.5 && marginBoard.x >= chat.x + chat.width, '판이 여백의 폭만큼 커져요', JSON.stringify(marginBoard));
  check(await stage.locator('.foe-m').isVisible(), '여백 왼쪽 위에 상대 자리가 보여요');
  const foeCard = { empty: await stage.locator('.foe-m').getAttribute('data-empty'), src: ((await stage.locator('.foe-m img').getAttribute('src')) ?? '').slice(0, 60) };
  check(foeCard.empty === 'true' && foeCard.src.includes('missing-portrait'), '상대 그림을 읽지 못하면 사람 윤곽으로 둬요', JSON.stringify(foeCard));
  await stripDone();
  await wide.waitForTimeout(200);
  await wide.screenshot({ path: 'artifacts/stage-margin-east.png' });
  await wide.waitForTimeout(1800);
  const shrunk = await stage.locator('.board').boundingBox();
  check(shrunk && box && Math.abs(shrunk.width - box.width) < 2 && Number(await tall.evaluate((el) => getComputedStyle(el).opacity)) < 0.05, '결과를 보여 준 뒤 배경이 걷히고 판이 작아져요');
  await sendNow();
  await worker.evaluate(() => chrome.storage.local.remove(['stage-full', 'theme:wide-room']));
  await wide.waitForTimeout(300);

  // ── 플롯에 맞춘 테마와 내 프로필 그림 ──
  // 가짜 제타의 그림은 data: 주소라 플롯을 알 수 없습니다. 캐릭터와 내 그림을 실제 제타의 그림 주소 꼴로 바꿔 넣으면,
  // 프레임이 캐릭터 그림에서 플롯 id를 읽고, 백그라운드가 공개 플롯 API(여기서 답함)의 해시태그로 테마를 고릅니다. 키가 없으므로 낱말 규칙입니다.
  check(plotCalls.length === 0 && (await stage.locator('.root').getAttribute('data-theme')) === 'default', '플롯을 모르면 공개 플롯 API를 부르지 않고 기본 테마예요', JSON.stringify(plotCalls));
  await worker.evaluate(() => chrome.storage.local.remove('me-portrait'));
  const plotFace = 'https://image.zeta-ai.io/profile-image/' + TEST_PLOT + '/face.webp?w=32';
  const myFace = 'https://image.zeta-ai.io/profile-image/' + MY_PROFILE + '/me.webp?w=32';
  const swapFaces = (selector, src) =>
    wideFrame.locator(selector).evaluateAll((imgs, next) => {
      for (const img of imgs) {
        const copy = img.cloneNode();
        copy.src = next;
        img.replaceWith(copy);
      }
    }, src);
  await swapFaces('.row-ai .avatar img', plotFace);
  await swapFaces('.row-user .avatar img', myFace);
  await wide.waitForTimeout(800);
  const autoTheme = (await worker.evaluate(() => chrome.storage.local.get('theme-auto:wide-room')))['theme-auto:wide-room'];
  check(
    autoTheme?.theme === 'east' && autoTheme?.by === 'local' && autoTheme?.plotId === TEST_PLOT,
    '캐릭터 그림에서 플롯을 알아내, 해시태그(무협)로 동양 테마를 골라 이 방에 적어 둬요',
    JSON.stringify(autoTheme),
  );
  check(plotCalls.length === 1 && plotCalls[0] === PLOT_API + TEST_PLOT, '내 그림의 id는 플롯으로 세지 않고, 공개 플롯 API를 그 플롯으로 한 번만 불러요', JSON.stringify(plotCalls));
  check(jevCalls.length === 0, '키가 없으면 테마를 고를 때도 판단 모델로 보내지 않아요');
  check((await stage.locator('.root').getAttribute('data-theme')) === 'east', '자동으로 고른 테마가 판에 전해져요');
  const meFace = await stage.locator('.me-f img').getAttribute('src');
  check(meFace === myFace.replace('w=32', 'w=384'), '내 그림 자리에 내 메시지의 제타 프로필 그림을 써요', meFace);
  await worker.evaluate(() => chrome.storage.local.set({ 'me-portrait': 'f' }));
  await wide.waitForTimeout(300);
  check((await stage.locator('.me-f img').getAttribute('src'))?.endsWith('pt-default-f.webp'), '기본 여자 그림을 고르면 내 프로필 그림 대신 그것을 써요');

  // ── 인카운터: 처음에는 켜져 있되 키가 없어 기기 안에서만 판단합니다. 키를 넣으면 도착한 답변 하나를 판단 모델에 묻고, 승부처면 등장 연출과 함께 판에 알립니다 ──
  const encounterOf = async (room) => (await worker.evaluate((key) => chrome.storage.local.get(key), 'enc:' + room))['enc:' + room];
  // 가짜 제타는 보낸 지 0.5초 뒤에 답변을 쓰기 시작해 0.6초 뒤에 저장합니다. 그 뒤 0.6초 그대로면 묻습니다.
  await wide.waitForTimeout(1900);
  check(jevCalls.length === 0, '설치한 그대로(켜짐, 키 없음)에서는 바깥으로 아무것도 보내지 않아요');
  await wideText.fill('말을 건다');
  await wideFrame.locator('[data-testid="chat-send-button"]').click();
  await wide.waitForTimeout(2400);
  check(jevCalls.length === 0, '키가 없으면 답변을 더 받아도 보내지 않아요');
  const localStatus = (await worker.evaluate(() => chrome.storage.local.get('encounter-status')))['encounter-status'];
  check(localStatus?.by === 'local' && localStatus?.verdict === 'none', '키가 없으면 프레임 안의 기본 규칙이 판단해요', JSON.stringify(localStatus));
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
  await wide.waitForTimeout(150);
  check(await isFull(), '인카운터가 떠 있을 때 굴려도 전체 화면으로 굴려요');
  check((await stage.locator('.root').getAttribute('data-roll-enc')) === 'clash', '인카운터에서 시작한 굴림은 전환 띠와 명판을 그 종류의 색으로 열어요', await stage.locator('.root').getAttribute('data-roll-enc'));
  check(((await stage.locator('.enc-stamp').textContent()) ?? '') === '대립', '판 가운데에 찍히는 명판은 그 종류의 낱말이에요', await stage.locator('.enc-stamp').textContent());
  await stripDone();
  await waitFull(false, 3000);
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
  checks.failures++;
  console.log('실패  확인 중 오류:', error.message);
  // 어디서 멈췄는지 볼 수 있게 열려 있는 화면을 남깁니다.
  for (const [i, open] of opened.flatMap((o) => o.context.pages()).entries()) {
    await open.screenshot({ path: 'artifacts/failure-' + i + '.png' }).catch(() => {});
  }
} finally {
  for (const o of opened) await o.close();
}

console.log(checks.failures ? `\n실패 ${checks.failures}개` : '\n모두 통과했어요.');
process.exit(checks.failures ? 1 : 0);


