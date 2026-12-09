// 설명서 그림(docs/설명서/figures/fig-*.html)을 모두 png로 찍어 docs/설명서/images/에 둡니다.
//   node scripts/docs-figures.mjs            모든 그림
//   node scripts/docs-figures.mjs fig-06     이름이 이 글자로 시작하는 그림만
// 브라우저는 scripts/browser.mjs의 방식대로 엽니다(.cache/ms-playwright의 Chromium, 없으면 설치된 Chrome).
// 다른 곳에 받아 둔 Chromium을 쓰려면 PLAYWRIGHT_BROWSERS_PATH를 그 폴더로 줍니다.
// 그림은 자료 json을 fetch로 읽으므로, 이 스크립트가 figures 폴더를 잠깐 정적 서버로 띄워 엽니다.
// 화면 사진을 넣는 그림(fig-10~12)은 ../images/frames/의 낱장을 상대 경로로 부르므로, 서버는 그 위 폴더(docs/설명서)를 엽니다.
import { createServer } from 'node:http';
import { readFile, readdir, mkdir } from 'node:fs/promises';
import { extname, join, resolve, normalize } from 'node:path';
import { launch } from './browser.mjs';

const docsRoot = resolve('docs/설명서');
const root = join(docsRoot, 'figures');
const outDir = resolve('docs/설명서/images');
const only = process.argv.slice(2);

const types = { '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.json': 'application/json; charset=utf-8', '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg' };

const server = createServer(async (req, res) => {
  try {
    const path = normalize(decodeURIComponent(new URL(req.url, 'http://x').pathname)).replace(/^([/\\])+/, '');
    const file = join(docsRoot, path);
    if (!file.startsWith(docsRoot)) throw new Error('밖의 경로');
    const body = await readFile(file);
    res.writeHead(200, { 'content-type': types[extname(file)] ?? 'application/octet-stream' });
    res.end(body);
  } catch {
    res.writeHead(404);
    res.end('not found');
  }
});
await new Promise((ok) => server.listen(0, '127.0.0.1', ok));
const base = 'http://127.0.0.1:' + server.address().port + '/figures/';

const files = (await readdir(root))
  .filter((f) => /^fig-.*\.html$/.test(f))
  .filter((f) => !only.length || only.some((o) => f.startsWith(o)))
  .sort();
if (!files.length) {
  console.error('찍을 그림이 없습니다.');
  process.exitCode = 1;
}
await mkdir(outDir, { recursive: true });

const browser = await launch();
let failed = 0;
try {
  const context = await browser.newContext({ viewport: { width: 1200, height: 900 }, deviceScaleFactor: 2 });
  for (const f of files) {
    const page = await context.newPage();
    const errors = [];
    page.on('pageerror', (e) => errors.push(e.message));
    page.on('console', (m) => { if (m.type() === 'error' || m.type() === 'warning') errors.push(m.text()); });
    await page.goto(base + encodeURIComponent(f));
    await page.waitForFunction(() => window.__figReady === true, null, { timeout: 15000 });
    const figError = await page.evaluate(() => window.__figError ?? null);
    const fig = page.locator('.figure').first();
    const box = await fig.boundingBox();
    const out = join(outDir, f.replace(/\.html$/, '.png'));
    await fig.screenshot({ path: out });
    const note = errors.length || figError ? '  경고: ' + [figError, ...errors].filter(Boolean).join(' / ') : '';
    if (figError) failed++;
    console.log(f.replace(/\.html$/, '.png') + '  ' + Math.round(box.width) + 'x' + Math.round(box.height) + ' (png는 2배)' + note);
    await page.close();
  }
} finally {
  await browser.close();
  server.close();
}
if (failed) process.exitCode = 1;

