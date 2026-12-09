// 두 시안의 주요 상태를 찍어 shots/에 저장합니다. 저장소 루트에서 실행합니다.
//   (prototypes 폴더에서 python3 -m http.server 8766 을 띄운 뒤) node docs/작업-기록/시안/encounter/take-shots.mjs
import { launch } from '../../../../scripts/browser.mjs';
import { mkdirSync } from 'node:fs';
const out = 'docs/작업-기록/시안/encounter/shots';
mkdirSync(out, { recursive: true });
const browser = await launch();
const errors = [];
async function run(name, file) {
  const page = await browser.newPage({ viewport: { width: 1280, height: 800 } });
  page.on('pageerror', (e) => errors.push(name + ' pageerror: ' + e.message));
  page.on('console', (m) => { if (m.type() === 'error') errors.push(name + ' console: ' + m.text().slice(0, 200)); });
  await page.goto('http://127.0.0.1:8766/encounter/' + file);
  await page.waitForTimeout(1800);
  const shot = async (label) => { await page.waitForTimeout(700); await page.screenshot({ path: out + '/' + name + '-' + label + '.png' }); };
  const click = async (sel) => { const el = page.locator(sel).first(); if (await el.count()) { await el.click(); return true; } errors.push(name + ' missing ' + sel); return false; };
  await shot('1-conflict');
  await click('[data-preset="idle"]'); await shot('2-idle');
  await click('[data-preset="crisis"]'); await shot('3-crisis');
  await click('[data-preset="opportunity"]'); await shot('4-opportunity');
  await click('[data-preset="conflict"]');
  await click('[data-face-preset="5"]'); await page.waitForTimeout(2500); await shot('5-face5');
  await click('[data-preset="settled"]'); await page.waitForTimeout(1500); await shot('6-settled');
  await click('[data-face-preset="1"]'); await page.waitForTimeout(3000); await shot('7-face1');
  await click('[data-preset="settled"]'); await page.waitForTimeout(1500); await shot('8-settled-curse');
  await click('#sw-reset'); await page.waitForTimeout(800);
  await click('#sw-narrow'); await shot('9-narrow');
  await page.close();
}
await run('a', 'a.html');
await run('b', 'b.html');
await browser.close();
console.log(errors.length ? errors.join('\n') : 'no errors');
