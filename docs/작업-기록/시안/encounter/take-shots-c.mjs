// 시안 C의 등장 연출과 장면 재생을 프레임으로 찍어 shots/에 저장합니다. 저장소 루트에서 실행합니다.
//   (prototypes 폴더에서 python3 -m http.server 8766 을 띄운 뒤) node docs/작업-기록/시안/encounter/take-shots-c.mjs
import { launch } from '../../../../scripts/browser.mjs';
import { mkdirSync } from 'node:fs';
const out = 'docs/작업-기록/시안/encounter/shots';
mkdirSync(out, { recursive: true });
const browser = await launch();
const errors = [];
const page = await browser.newPage({ viewport: { width: 1280, height: 800 } });
page.on('pageerror', (e) => errors.push('pageerror: ' + e.message));
page.on('console', (m) => { if (m.type() === 'error') errors.push('console: ' + m.text().slice(0, 200)); });
await page.goto('http://127.0.0.1:8766/encounter/c.html');
await page.waitForTimeout(2500);
const click = async (sel) => { const el = page.locator(sel).first(); if (await el.count()) { await el.click(); return true; } errors.push('missing ' + sel); return false; };
const shot = (label) => page.screenshot({ path: out + '/c-' + label + '.png' });

await click('[data-preset="idle"]'); await page.waitForTimeout(900); await shot('1-idle');
// 등장 연출 세 가지: 누른 뒤 0.35초, 0.7초 프레임과 끝난 뒤
for (const [fx, kind] of [['tactical', 'crisis'], ['cutin', 'opportunity'], ['novel', 'conflict']]) {
  await click('[data-fx="' + fx + '"]');
  await click('[data-preset="idle"]'); await page.waitForTimeout(500);
  await click('[data-preset="' + kind + '"]');
  await page.waitForTimeout(330); await shot('2-' + fx + '-a');
  await page.waitForTimeout(330); await shot('2-' + fx + '-b');
  await page.waitForTimeout(1600); await shot('2-' + fx + '-after');
}
// 굴린 뒤
await click('[data-face-preset="5"]'); await page.waitForTimeout(2800); await shot('3-face5');
// 제자리 재생
await click('[data-replay="inline"]');
await click('[data-preset="replay"]');
await page.waitForTimeout(700); await shot('4-inline-a');
await page.waitForTimeout(2200); await shot('4-inline-b');
await page.waitForTimeout(5000); await shot('4-inline-c');
await click('[data-preset="settled"]'); await page.waitForTimeout(1800); await shot('5-settled');
// 대화창 재생 (대실패)
await click('[data-preset="conflict"]'); await page.waitForTimeout(1800);
await click('[data-face-preset="1"]'); await page.waitForTimeout(3200); await shot('6-face1');
await click('[data-replay="vn"]');
await click('[data-preset="replay"]');
await page.waitForTimeout(900); await shot('7-vn-a');
await page.keyboard.press('Space'); await page.waitForTimeout(900); await shot('7-vn-b');
await page.keyboard.press('Space'); await page.waitForTimeout(900); await shot('7-vn-c');
await click('[data-preset="settled"]'); await page.waitForTimeout(1800); await shot('8-settled-curse');
await click('[data-toggle="narrow"]'); await page.waitForTimeout(900); await shot('9-narrow');
await browser.close();
console.log(errors.length ? errors.join('\n') : 'no errors');
