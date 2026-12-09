// 굴림 화면(전체 화면과 여백의 장면)을 여러 창 너비와 테마로 찍습니다(가짜 제타 페이지, 실제 익스텐션).
// 저장소 루트에서: node scripts/shots-stage.mjs   결과는 artifacts/stage/에 쌓이고, 한눈에 보는 묶음 sheet-*.png도 만듭니다.
import { readFileSync, mkdirSync } from 'node:fs';
import { chromium } from './browser.mjs';
import { launchExtension, outerPage } from './lib/ext-env.mjs';

const OUT = 'artifacts/stage';
mkdirSync(OUT, { recursive: true });

const THEMES = ['default', 'romance', 'academy', 'fantasy', 'battle', 'noir', 'east'];
const SHORT = '*숨을 고르고 문을 밀어 연다*';
const LONG = '*숨을 고르고, 물러서는 척 반 발짝 뒤로 빠졌다가 그가 방심한 틈을 타 단숨에 품 안으로 파고들어 손목을 낚아챈다* "이번엔 안 놓쳐."';

/** 창 크기마다 찍을 것. full은 굴림 화면(always 와이드, off 우측), mid는 굴러가는 도중도 찍을지입니다. */
const PLAN = [
  { size: [1440, 900], shots: [
    ...THEMES.map((theme) => ({ name: 'full-' + theme + '-1440', theme, full: 'always', me: theme === 'battle' || theme === 'east' ? 'm' : 'f', attempt: SHORT, mid: theme === 'east' })),
    ...['east', 'academy', 'default'].map((theme) => ({ name: 'margin-' + theme + '-1440', theme, full: 'off', me: 'f', attempt: SHORT, mid: theme === 'east' })),
  ] },
  { size: [1100, 700], shots: [
    { name: 'full-east-1100', theme: 'east', full: 'always', me: 'f', attempt: SHORT },
    { name: 'full-noir-long-1100', theme: 'noir', full: 'always', me: 'm', attempt: LONG },
    { name: 'margin-east-1100', theme: 'east', full: 'off', me: 'f', attempt: SHORT },
  ] },
  { size: [1280, 800], shots: [
    { name: 'full-east-1280', theme: 'east', full: 'always', me: 'f', attempt: SHORT },
    { name: 'full-academy-1280', theme: 'academy', full: 'always', me: 'f', attempt: LONG },
    { name: 'margin-east-1280', theme: 'east', full: 'off', me: 'f', attempt: SHORT },
  ] },
  { size: [1920, 1080], shots: [
    { name: 'full-east-1920', theme: 'east', full: 'always', me: 'f', attempt: SHORT },
    { name: 'full-fantasy-long-1920', theme: 'fantasy', full: 'always', me: 'm', attempt: LONG },
    { name: 'margin-east-1920', theme: 'east', full: 'off', me: 'f', attempt: SHORT },
  ] },
];

async function shootSize([width, height], shots) {
  // 채팅 칸은 가운데에 둡니다. 창 너비 1100에서는 여백이 판을 둘 만큼(320px) 되도록 채팅 칸을 440px로 좁힙니다.
  const outer = outerPage({ chatWidth: width < 1200 ? 440 : 480 });
  const { context, worker, close } = await launchExtension({ width, height }, { prefix: 'zeta-dice-shots-', outer });
  try {
    await worker.evaluate(() => chrome.storage.local.set({ 'stage-rolled': true }));
    const page = await context.newPage();
    await page.goto('https://zeta-ai.io/ko/rooms/shots');
    const frame = page.frameLocator('iframe');
    const text = frame.locator('[data-testid="composer-input-box"] textarea');
    const stage = page.locator('zeta-dice-stage');
    const pad = stage.locator('.pad');
    await stage.and(page.locator('[data-on="true"]')).waitFor({ timeout: 10000 });
    for (const shot of shots) {
      await worker.evaluate((s) => chrome.storage.local.set({ 'theme:shots': s.theme, 'stage-full': s.full, 'me-portrait': s.me }), shot);
      await text.fill(shot.attempt);
      // 테마의 재질 그림과 배경을 다 읽을 시간을 줍니다.
      await page.waitForTimeout(1200);
      if (shot.mid) await page.screenshot({ path: OUT + '/' + shot.name + '-0-rest.png' });
      for (let i = 0; i < 3; i++) {
        await pad.dispatchEvent('pointerdown', { button: 0 });
        await page.waitForTimeout(130);
      }
      if (shot.mid) {
        await page.waitForTimeout(200);
        await page.screenshot({ path: OUT + '/' + shot.name + '-1-spin.png' });
        await page.waitForTimeout(650);
        await page.screenshot({ path: OUT + '/' + shot.name + '-2-drop.png' });
      }
      await frame.locator('zeta-dice-strip .text').filter({ hasText: '붙였어요' }).waitFor({ timeout: 8000 });
      await page.waitForTimeout(250);
      await page.screenshot({ path: OUT + '/' + shot.name + '.png' });
      // 결과를 닫고 판정을 보낸 뒤, 가짜 제타가 답할 때까지 기다립니다.
      await page.waitForTimeout(500);
      await pad.dispatchEvent('pointerdown', { button: 0 });
      await page.waitForTimeout(1600);
      if (shot.mid) await page.screenshot({ path: OUT + '/' + shot.name + '-3-after.png' });
      await frame.locator('[data-testid="chat-send-button"]').dispatchEvent('click');
      await page.waitForTimeout(1800);
      console.log('찍었어요: ' + shot.name);
    }
  } finally {
    await close();
  }
}

// 이름을 주면 그 창 너비만 다시 찍습니다(예: node scripts/shots-stage.mjs 1100 1280).
const only = process.argv.slice(2).map(Number);
for (const { size, shots } of PLAN) if (!only.length || only.includes(size[0])) await shootSize(size, shots);

// 한눈에 보려고 낱장을 한 장으로 모읍니다.
const browser = await chromium.launch({ headless: true });
const sheetOf = async (name, files, columns, cell = 480) => {
  const cells = files
    .map((file) => '<figure><img src="data:image/png;base64,' + readFileSync(OUT + '/' + file + '.png').toString('base64') + '"><figcaption>' + file + '</figcaption></figure>')
    .join('');
  const sheet = await browser.newPage({ viewport: { width: cell * columns, height: 100 } });
  await sheet.setContent('<style>body{margin:0;background:#000;color:#aaa;font:12px sans-serif;display:grid;grid-template-columns:repeat(' + columns + ',' + cell + 'px)}figure{margin:0}img{width:' + cell + 'px;display:block}figcaption{padding:2px 6px}</style>' + cells);
  await sheet.screenshot({ path: OUT + '/' + name + '.png', fullPage: true });
  await sheet.close();
};
await sheetOf('sheet-full-themes', THEMES.map((theme) => 'full-' + theme + '-1440'), 3);
await sheetOf('sheet-widths', ['full-east-1100', 'full-east-1280', 'full-east-1440', 'full-east-1920', 'full-noir-long-1100', 'full-academy-1280', 'full-fantasy-long-1920'], 3);
await sheetOf('sheet-margin', ['margin-east-1100', 'margin-east-1280', 'margin-east-1440', 'margin-east-1920', 'margin-academy-1440', 'margin-default-1440'], 3);
await sheetOf('sheet-roll', ['full-east-1440-0-rest', 'full-east-1440-1-spin', 'full-east-1440-2-drop', 'full-east-1440', 'full-east-1440-3-after'], 3);
await browser.close();
console.log('찍었어요: ' + OUT + '/');
