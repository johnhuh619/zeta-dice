// 인카운터 화면의 고치기 전과 뒤를 나란히 놓은 비교 시트를 만듭니다.
// 먼저 두 빌드로 찍어 둡니다(저장소 루트에서):
//   DIST=<고치기 전 dist> node scripts/shots-encounter.mjs artifacts/enc-before
//   node scripts/shots-encounter.mjs artifacts/enc-after
//   DIST=<고치기 전 dist> OUT=artifacts/intro-before node scripts/shots-intro.mjs battle romance
//   ENC=crisis OUT=artifacts/intro-enc node scripts/shots-intro.mjs battle
//   ENC=chance OUT=artifacts/intro-enc node scripts/shots-intro.mjs romance
// 그다음: node scripts/shots-compare-encounter.mjs   artifacts/compare/compare-encounter.png와 compare-encounter-roll.png를 만듭니다.
// 고치기 전의 굴림에는 인카운터의 색이 없어서, 같은 박자의 평소 굴림과 견줍니다.
import { existsSync, mkdirSync, readFileSync } from 'node:fs';
import { chromium } from './browser.mjs';

const OUT = 'artifacts/compare';
mkdirSync(OUT, { recursive: true });
const SHEETS = {
  'compare-encounter': [
    ['등장 연출: 위기', 'artifacts/enc-before/crisis-1-fx-word.png', 'artifacts/enc-after/crisis-1-fx-word.png'],
    ['등장 연출: 대립', 'artifacts/enc-before/clash-1-fx-word.png', 'artifacts/enc-after/clash-1-fx-word.png'],
    ['등장 연출: 기회', 'artifacts/enc-before/chance-1-fx-word.png', 'artifacts/enc-after/chance-1-fx-word.png'],
    ['0.7초: 위아래 띠만', 'artifacts/enc-before/clash-2-fx-bars.png', 'artifacts/enc-after/clash-2-fx-bars.png'],
    ['판 위: 크게', 'artifacts/enc-before/chance-3-rest.png', 'artifacts/enc-after/chance-3-rest.png'],
    ['판 위: 작게', 'artifacts/enc-before/weak-1-rest.png', 'artifacts/enc-after/weak-1-rest.png'],
    ['좁은 창', 'artifacts/enc-before/narrow-1-fx.png', 'artifacts/enc-after/narrow-1-fx.png'],
    ['우측에서 굴림', null, 'artifacts/enc-after/chance-6-roll-margin.png'],
  ],
  'compare-encounter-roll': [
    ['판타지 전투: 띠가 덮음', 'artifacts/intro-before/battle-0-cover.jpg', 'artifacts/intro-enc/battle-s1-bands.png'],
    ['판타지 전투: 명판', 'artifacts/intro-before/battle-1-faceoff.jpg', 'artifacts/intro-enc/battle-s3-stamp-held.png'],
    ['판타지 전투: 비켜남', null, 'artifacts/intro-enc/battle-s4-aside.png'],
    ['로맨스: 띠가 덮음', 'artifacts/intro-before/romance-0-cover.jpg', 'artifacts/intro-enc/romance-s1-bands.png'],
    ['로맨스: 명판', 'artifacts/intro-before/romance-1-faceoff.jpg', 'artifacts/intro-enc/romance-s3-stamp-held.png'],
    ['로맨스: 비켜남', null, 'artifacts/intro-enc/romance-s4-aside.png'],
  ],
};

const img = (path) =>
  path && existsSync(path)
    ? '<img src="data:image/' + (path.endsWith('.jpg') ? 'jpeg' : 'png') + ';base64,' + readFileSync(path).toString('base64') + '">'
    : '<div class="none">없음</div>';
const browser = await chromium.launch({ headless: true });
for (const [name, rows] of Object.entries(SHEETS)) {
  const cells = rows
    .map(([label, before, after]) => '<p>' + label + '</p><figure>' + img(before) + '<figcaption>전</figcaption></figure><figure>' + img(after) + '<figcaption>뒤</figcaption></figure>')
    .join('');
  const page = await browser.newPage({ viewport: { width: 1440, height: 100 } });
  await page.setContent(
    '<style>body{margin:0;background:#000;color:#bbb;font:13px -apple-system,sans-serif;display:grid;grid-template-columns:120px 640px 640px;gap:6px;padding:6px}' +
      'p{margin:0;align-self:center}figure{margin:0}img{width:640px;display:block}figcaption{padding:2px 4px;color:#777}.none{width:640px;height:80px;display:grid;place-items:center;border:1px dashed #444}</style>' +
      cells,
  );
  await page.screenshot({ path: OUT + '/' + name + '.png', fullPage: true });
  await page.close();
  console.log('만들었어요: ' + OUT + '/' + name + '.png');
}
await browser.close();
