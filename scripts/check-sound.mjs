// 와이드(전체 화면)의 굴림에서 소리가 실제로 나는지 확인합니다(가짜 제타 페이지, 실제 익스텐션).
// 저장소 루트에서: node scripts/check-sound.mjs
// 익스텐션의 바깥 페이지 스크립트는 페이지와 다른 세계(isolated world)에서 돕니다. 그 세계에 들어가 소리 노드가 시작될 때마다 셉니다.
// 녹음(차르륵, 딱)은 AudioBufferSourceNode, 결과의 음(성공과 실패의 소리, 대성공과 대실패의 차임)은 OscillatorNode입니다.
// 소리 장치가 잠겨 있으면(사용자 활성화가 없으면) 익스텐션은 노드를 만들지 않으므로 수가 0입니다.
// 누름은 실제 마우스 입력으로 보냅니다. 먼저 패널의 굴리기로 한 번(판을 누른 적 없이), 그다음 판을 눌러 한 번 굴립니다.
import { createChecker, launchExtension } from './lib/ext-env.mjs';

const checks = createChecker();
const { check } = checks;

const { context, worker, close } = await launchExtension({ width: 1440, height: 900 }, { prefix: 'zeta-dice-sound-' });
try {
  await worker.evaluate(() => chrome.storage.local.set({ 'stage-rolled': true, 'stage-full': 'always', 'theme:sound': 'romance' }));
  const page = await context.newPage();
  const cdp = await context.newCDPSession(page);
  const worlds = [];
  cdp.on('Runtime.executionContextCreated', ({ context: ctx }) => worlds.push(ctx));
  await cdp.send('Runtime.enable');
  await page.goto('https://zeta-ai.io/ko/rooms/sound');
  const frame = page.frameLocator('iframe');
  const text = frame.locator('[data-testid="composer-input-box"] textarea');
  const stage = page.locator('zeta-dice-stage');
  await stage.and(page.locator('[data-on="true"]')).waitFor({ timeout: 10000 });
  // 바깥 페이지(주 프레임)에 붙은 익스텐션의 세계를 찾습니다. 출처가 익스텐션인 세계입니다(Playwright도 자기 세계를 따로 만듭니다).
  const mainFrameId = (await cdp.send('Page.getFrameTree')).frameTree.frame.id;
  const world = worlds.findLast((ctx) => ctx.auxData?.frameId === mainFrameId && ctx.origin?.startsWith('chrome-extension://'));
  check(Boolean(world), '바깥 페이지에서 익스텐션의 세계를 찾았어요', world?.name);
  const inWorld = async (expression) =>
    (await cdp.send('Runtime.evaluate', { expression, contextId: world.id, returnByValue: true })).result.value;
  await inWorld(String.raw`(() => {
    const count = (globalThis.__zdSound = { recorded: 0, tones: 0 });
    const startBuffer = AudioBufferSourceNode.prototype.start;
    AudioBufferSourceNode.prototype.start = function (...args) { count.recorded += 1; return startBuffer.apply(this, args); };
    const startTone = OscillatorNode.prototype.start;
    OscillatorNode.prototype.start = function (...args) { count.tones += 1; return startTone.apply(this, args); };
    return true;
  })()`);
  const counts = () => inWorld('({ ...globalThis.__zdSound })');
  const reset = () => inWorld('(globalThis.__zdSound.recorded = 0, globalThis.__zdSound.tones = 0)');
  const waitResult = () => stage.locator('.root[data-vfx]').waitFor({ state: 'attached', timeout: 12000 });
  const finish = async () => {
    await page.waitForTimeout(700);
    const got = await counts();
    await page.waitForFunction(() => document.querySelector('zeta-dice-stage')?.dataset.full === 'false', null, { timeout: 8000 });
    await frame.locator('[data-testid="chat-send-button"]').dispatchEvent('click');
    await page.waitForTimeout(2200);
    return got;
  };

  // 1) 패널의 굴리기: 판을 한 번도 누르지 않은 페이지에서 입력창 옆 주사위 버튼으로 굴립니다.
  await text.fill('*문을 밀어 연다*');
  await page.waitForTimeout(600);
  await frame.locator('zeta-dice-button button').click();
  await frame.locator('zeta-dice-panel [data-action="roll"]').click();
  await page.waitForTimeout(300);
  check((await stage.getAttribute('data-full')) === 'true', '패널에서 굴려도 전체 화면으로 굴려요');
  await waitResult();
  const panel = await finish();
  check(panel.recorded >= 3, '패널에서 굴려도 차르륵과 판에 닿는 소리가 나요', JSON.stringify(panel));
  check(panel.tones >= 2, '패널에서 굴려도 결과의 소리가 나요', JSON.stringify(panel));

  // 2) 판을 실제 마우스로 눌러 굴립니다.
  await reset();
  await text.fill('*한 걸음 다가선다*');
  await page.waitForTimeout(600);
  const box = await stage.locator('.pad').boundingBox();
  await page.mouse.click(box.x + box.width / 2, box.y + box.height / 2);
  await waitResult();
  const pad = await finish();
  check(pad.recorded >= 3, '판을 눌러 굴리면 차르륵과 판에 닿는 소리가 나요', JSON.stringify(pad));
  check(pad.tones >= 2, '판을 눌러 굴리면 결과의 소리가 나요', JSON.stringify(pad));
} finally {
  await close();
}
console.log(checks.failures ? '실패 ' + checks.failures + '개' : '모두 통과했어요.');
process.exit(checks.failures ? 1 : 0);




