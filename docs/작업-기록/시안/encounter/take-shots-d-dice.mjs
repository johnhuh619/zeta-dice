// 시안 D의 입체 주사위가 뜨고 굴러가는지 확인하고 찍습니다. 저장소 루트에서 실행합니다.
//   (prototypes 폴더에서 python3 -m http.server 8766 을 띄운 뒤) node docs/작업-기록/시안/encounter/take-shots-d-dice.mjs
import { launch } from '../../../../scripts/browser.mjs';
import { mkdirSync } from 'node:fs';
const out = 'docs/작업-기록/시안/encounter/shots';
mkdirSync(out, { recursive: true });
const browser = await launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
const errors = [];
const page = await browser.newPage({ viewport: { width: 1280, height: 800 } });
page.on('pageerror', (e) => errors.push('pageerror: ' + e.message));
page.on('console', (m) => { if (m.type() === 'error' || m.type() === 'warning') errors.push(m.type() + ': ' + m.text().slice(0, 200)); });
await page.goto('http://127.0.0.1:8766/encounter/d.html');
await page.waitForTimeout(2500);
const info = () => page.evaluate(() => {
  const dock = document.getElementById('dice-dock');
  const canvas = dock.querySelector('canvas');
  return {
    is3d: dock.dataset['3d'],
    canvas: canvas ? canvas.width + 'x' + canvas.height : null,
    live: document.getElementById('dice-live').textContent,
    dots: document.getElementById('journey-dots').children.length,
  };
});
console.log('처음', JSON.stringify(await info()));
const dock = page.locator('#dice-dock');
await dock.screenshot({ path: out + '/d-dice-idle.png' });
const pad = page.locator('#dice-pad');
for (let roll = 1; roll <= 3; roll++) {
  for (let i = 0; i < 4; i++) {
    await pad.dispatchEvent('pointerdown', { button: 0 });
    await page.waitForTimeout(140);
  }
  if (roll === 1) await dock.screenshot({ path: out + '/d-dice-spin.png' });
  await page.waitForTimeout(2200);
  console.log('굴림 ' + roll, JSON.stringify(await info()));
}
await dock.screenshot({ path: out + '/d-dice-result.png' });
await page.screenshot({ path: out + '/d-dice-page.png' });
await browser.close();
console.log(errors.length ? errors.join('\n') : 'no errors');
