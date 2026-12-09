// 고치기 전과 뒤의 같은 순간을 나란히 놓은 비교 시트를 만듭니다. shots-intro.mjs로 두 빌드를 찍은 뒤에 씁니다.
// 저장소 루트에서: node scripts/shots-compare.mjs   artifacts/before/와 artifacts/after/를 읽어 artifacts/compare/에 시트를 만듭니다.
// 한 줄에 왼쪽이 전, 오른쪽이 뒤입니다. 결과는 굴림마다 등급이 달라서, 이름 앞부분이 맞는 첫 파일을 고릅니다(성공 쪽은 good, crit, 실패 쪽은 bad, fumble).
import { existsSync, mkdirSync, readFileSync, readdirSync } from 'node:fs';
import { chromium } from './browser.mjs';

const BEFORE = 'artifacts/before';
const AFTER = 'artifacts/after';
const OUT = 'artifacts/compare';
mkdirSync(OUT, { recursive: true });

/** 폴더에서 이름이 앞부분 가운데 하나로 시작하는 첫 파일. -b는 결과가 자리 잡은 순간입니다. */
function find(dir, prefixes, suffix = '') {
  if (!existsSync(dir)) return null;
  const files = readdirSync(dir).sort();
  for (const prefix of prefixes) {
    const hit = files.find((f) => f.startsWith(prefix) && (!suffix || f.replace(/\.\w+$/, '').endsWith(suffix)));
    if (hit) return dir + '/' + hit;
  }
  return null;
}

const good = (theme) => [theme + '-7-good', theme + '-7-crit'];
const bad = (theme) => [theme + '-7-bad', theme + '-7-fumble'];
const SHEETS = {
  'compare-battle-1440': [
    ['전환 중', '1440', ['battle-0-cover']],
    ['대치', '1440', ['battle-1-faceoff', 'battle-1-open']],
    ['상대 말 쓰는 중', '1440', ['battle-2-typing']],
    ['내 말 쓰는 중', '1440', ['battle-3-me-typing']],
    ['던짐', '1440', ['battle-5-throw']],
    ['결과 성공', '1440', good('battle'), '-b'],
    ['결과 실패', '1440', bad('battle'), '-b'],
  ],
  'compare-themes-sizes': [
    ['로맨스 성공 1440', '1440', good('romance'), '-b'],
    ['기본 실패 1440', '1440', bad('default'), '-b'],
    ['동양 성공 1440', '1440', good('east'), '-b'],
    ['판타지 전투 성공 1100x700', '1100', good('battle'), '-b'],
    ['판타지 전투 실패 1100x700', '1100', bad('battle'), '-b'],
    ['판타지 전투 성공 1920x1080', '1920', good('battle'), '-b'],
    ['판타지 전투 실패 1920x1080', '1920', bad('battle'), '-b'],
  ],
};

const img = (path) =>
  path ? '<img src="data:image/' + (path.endsWith('.jpg') ? 'jpeg' : 'png') + ';base64,' + readFileSync(path).toString('base64') + '">' : '<div class="none">없음</div>';
const browser = await chromium.launch({ headless: true });
for (const [name, rows] of Object.entries(SHEETS)) {
  const cells = rows
    .map(([label, size, prefixes, suffix]) => {
      const before = find(BEFORE + '/' + size, prefixes, suffix);
      const after = find(AFTER + '/' + size, prefixes, suffix);
      return '<p>' + label + '</p><figure>' + img(before) + '<figcaption>전</figcaption></figure><figure>' + img(after) + '<figcaption>뒤</figcaption></figure>';
    })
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
