// 설명서(docs/설명서/README.md)를 제출용 PDF 한 권으로 만듭니다.
// 저장소 루트에서: node scripts/docs-pdf.mjs   결과는 docs/설명서/운명의-주사위-설명서.pdf입니다.
// 원고(마크다운)는 그대로 두고, 인쇄용으로 바꾸는 단계에서 표지, 한눈에 보기와 차례, 장 머리, 그림 번호와 캡션을 입힙니다.
// 꾸밈은 scripts/docs-pdf.css에 있습니다. 표지는 쪽 번호 없이 따로 찍어 앞에 붙이고, 본문은 두 번 찍습니다.
// 처음 찍은 PDF에서 제목이 놓인 쪽을 찾아 차례에 적은 뒤 다시 찍습니다.
// 준비물(환경 변수로 바꿀 수 있음):
//   MARKED          marked.esm.js 경로(저장소의 의존성이 아님)
//   PYTHON          pypdf가 깔린 파이썬(쪽마다 글자를 뽑아 제목을 찾고, 표지와 본문을 합치고 책갈피를 답니다)
//   PRETENDARD_CSS  Pretendard 가변 글꼴의 CSS(없으면 Apple SD Gothic Neo로 찍습니다)
//   LOSSLESS=1      화면 사진을 JPEG로 줄이지 않고 원본 PNG 그대로 넣습니다
// Chromium은 scripts/browser.mjs처럼 PLAYWRIGHT_BROWSERS_PATH 아래의 것을 씁니다.
import { readFileSync, writeFileSync, existsSync, mkdtempSync, rmSync } from 'node:fs';
import { resolve, dirname, join, posix } from 'node:path';
import { tmpdir } from 'node:os';
import { execFileSync } from 'node:child_process';
import { pathToFileURL } from 'node:url';
import { chromium } from './browser.mjs';

const RUNTIME = '/Users/johnhuh619/.cache/codex-runtimes/codex-primary-runtime/dependencies';
const pick = (env, path, fallback) => process.env[env] || (existsSync(path) ? path : fallback);
const markedPath = pick('MARKED', RUNTIME + '/node/node_modules/marked/lib/marked.esm.js', '');
const python = pick('PYTHON', RUNTIME + '/python/bin/python3', 'python3');
const fontCss = pick('PRETENDARD_CSS', '/Users/johnhuh619/projects/_wt/frontend-aws-migration/WEB/public/fonts/pretendard.css', '');
if (!markedPath) throw new Error('marked를 찾지 못했습니다. MARKED=경로/marked.esm.js 로 알려 주세요.');
const { marked } = await import(pathToFileURL(markedPath).href);

const SRC = resolve('docs/설명서/README.md');
const OUT = resolve(process.env.OUT || 'docs/설명서/운명의-주사위-설명서.pdf');

// 표지에만 쓰는 것. 원고에는 없습니다.
const COVER = {
  kicker: 'ZETA 웹 채팅용 크롬 익스텐션',
  kind: '설명서',
  triad: [
    ['시도', '유저가 씁니다'],
    ['성패', '상대와 나의 맞굴림이 정합니다'],
    ['장면', '모델이 씁니다'],
  ],
  meta: 'zeta Product Engineer 인턴 사전과제',
  date: '2026년 12월',
  author: '허재원',
};

// 칸이 많은 표의 칸 너비(%). 머리글을 |로 이은 것이 열쇠입니다. 정하지 않으면 좁은 칸의 낱말이 끊기지 않아 표가 쪽 밖으로 나갑니다.
const COLS = {
  '물은 것|시험과 숫자|고른 것|버린 것|근거': [15, 39, 20, 16, 10],
  '기능|유저가 겪는 것|기대한 효과|지금의 근거': [13, 31, 27, 29],
  '묶음|건수|대표 결과|이어진 결정': [20, 7, 43, 30],
  '용어|뜻': [14, 86],
  '작품|규모|주사위가 하는 일': [27, 23, 50],
  '독자가 불편해한 것|운명의 주사위의 결정': [27, 73],
  '박자|화면에서 일어나는 일|기준 장면': [10, 64, 26],
  '소리|언제|어떻게': [11, 22, 67],
  '테마|배경|판(바닥, 테두리)|주사위|조명': [13, 21, 30, 16, 20],
};
// 그림의 폭(본문 폭에 대한 %). 적지 않은 그림은 본문 폭을 다 씁니다.
const WIDTHS = {
  'fig-02-plugin-adoption.png': 84,
  'fig-03-dc-reasons.png': 94,
  'fig-08-verdict-test.png': 88,
  'fig-09-encounter-rule.png': 80,
  'shot-02-margin.png': 78,
  'shot-09-themes.png': 94,
};
// 새 쪽에서 시작하는 장. 나머지 장은 빈 쪽이 생기지 않게 앞 장에 이어 붙입니다.
const BREAKS = [1, 2];
// 차례 머리의 안내 문장. 찍은 PDF에서 차례가 놓인 쪽을 찾는 표지로도 씁니다.
const TOC_NOTE = '장마다 요지를 한두 문장으로 붙였습니다. 요지만 이어 읽어도 전체 흐름이 잡히도록 썼습니다.';
const MARGIN = { top: '17mm', right: '18mm', bottom: '19mm', left: '18mm' };
const FOOTER =
  '<div style="width:100%;padding:0 18mm;display:flex;justify-content:space-between;font-size:7pt;color:#8b8f9c;font-family:Apple SD Gothic Neo,sans-serif">' +
  '<span>운명의 주사위 · 설명서</span><span class="pageNumber"></span></div>';

// 저장소 안의 상대 링크(.md, 폴더)는 PDF에서 열리지 않으므로 글자만 남기고, 저장소 안의 경로를 data-path에 적어 둡니다.
// 바깥 주소는 그대로 둡니다.
const renderer = new marked.Renderer();
const baseLink = renderer.link.bind(renderer);
renderer.link = function (token) {
  if (/^https?:/.test(token.href)) return baseLink(token);
  let path = posix.normalize(posix.join('docs/설명서', decodeURIComponent(token.href.split('#')[0])));
  if (path.endsWith('/README.md') && path !== 'README.md') path = path.slice(0, -'README.md'.length);
  return '<span class="ref" data-path="' + path + '">' + this.parser.parseInline(token.tokens) + '</span>';
};
let body = marked.parse(readFileSync(SRC, 'utf8'), { gfm: true, renderer });
// 마지막 문단(그림 원본 안내)은 저장소 안내라 PDF에서는 뺍니다.
body = body.replace(/<p>그림의 원본과 다시 그리는 방법은[\s\S]*?<\/p>\s*$/, '');

let fontFace = '';
if (fontCss) fontFace = readFileSync(fontCss, 'utf8').replace(/url\((['"]?)\/fonts\//g, 'url($1' + pathToFileURL(dirname(fontCss)).href + '/');

const WORK = mkdtempSync(join(tmpdir(), 'zeta-dice-pdf-'));
const htmlPath = join(WORK, 'manual.html');
writeFileSync(
  htmlPath,
  '<!doctype html><html lang="ko"><head><meta charset="utf-8"><base href="' + pathToFileURL(dirname(SRC) + '/').href + '">' +
    '<title>운명의 주사위 설명서</title><style>' + fontFace + '\n' + readFileSync(resolve('scripts/docs-pdf.css'), 'utf8') + '</style></head>' +
    '<body><main id="doc">' + body + '</main></body></html>',
);

/** 브라우저 안에서 원고의 HTML을 인쇄용 구조로 바꾸고, 차례에 올릴 제목 목록을 돌려줍니다. */
function shape({ cover, cols, widths, breaks, tocNote }) {
  const doc = document.getElementById('doc');
  const el = (tag, cls, html) => {
    const e = document.createElement(tag);
    if (cls) e.className = cls;
    if (html != null) e.innerHTML = html;
    return e;
  };
  const onlyChild = (p, tag) =>
    !!p && p.tagName === 'P' && p.children.length === 1 && p.firstElementChild.tagName === tag && p.textContent.trim() === p.firstElementChild.textContent.trim();
  const fileOf = (img) => decodeURIComponent((img.getAttribute('src') || '').split('/').pop());
  // 그림 줄 바로 다음 줄에 캡션(기울임)을 쓰면 마크다운이 둘을 한 문단으로 묶습니다. 그 캡션을 찾습니다.
  const captionOf = (p) => {
    const em = p.querySelector(':scope > em');
    const rest = p.textContent.trim();
    if (em && rest === em.textContent.trim()) return em;
    return null;
  };

  // 1. 첫 장 앞부분을 표지와 한눈에 보기로 나눕니다.
  const kids = [...doc.children];
  const front = kids.slice(0, kids.findIndex((e) => e.tagName === 'H2'));
  const h1 = front.find((e) => e.tagName === 'H1');
  const intro = front.find((e) => e.tagName === 'P' && !e.querySelector('img'));
  const heroP = front.find((e) => e.tagName === 'P' && e.querySelector('img'));
  const heroCap = captionOf(heroP) || (onlyChild(heroP.nextElementSibling, 'EM') ? heroP.nextElementSibling.firstElementChild : null);
  const quote = front.find((e) => e.tagName === 'BLOCKQUOTE');
  const quoteIntro = quote.previousElementSibling;
  const [qa, terms] = front.filter((e) => e.tagName === 'TABLE');
  const last = front[front.length - 1];
  const note = last.tagName === 'P' && last !== quoteIntro ? last : null;
  const firstSentence = intro.textContent.trim().split(/(?<=니다\.)\s+/)[0];

  const coverEl = el(
    'section',
    'cover',
    '<div class="kicker">' + cover.kicker + '</div>' +
      '<h1 class="title">' + h1.textContent.replace(/\s*설명서\s*$/, '') + '</h1>' +
      '<div class="kind">' + cover.kind + '</div>' +
      '<p class="sub">' + firstSentence + '</p>' +
      '<div class="triad">' + cover.triad.map((pair) => '<div><b>' + pair[0] + '</b><span>' + pair[1] + '</span></div>').join('') + '</div>',
  );
  const hero = el('figure', 'hero');
  hero.appendChild(heroP.querySelector('img'));
  if (heroCap) hero.appendChild(el('figcaption', '', heroCap.innerHTML));
  coverEl.appendChild(hero);
  coverEl.appendChild(el('div', 'meta', '<div><b>' + cover.meta + '</b><span>' + cover.date + '</span></div><div class="author">' + cover.author + '</div>'));
  document.body.insertBefore(coverEl, doc);

  const glance = el('section', 'glance');
  glance.appendChild(el('div', 'glance-head', '<span class="t">한눈에 보기</span><span class="s">' + intro.innerHTML + '</span>'));
  const cards = el('div', 'cards');
  for (const tr of qa.querySelectorAll('tbody tr')) {
    const [q, a] = tr.querySelectorAll('td');
    cards.appendChild(el('div', 'card' + (/한계/.test(q.textContent) ? ' warn' : ''), '<div class="q">' + q.innerHTML + '</div><p>' + a.innerHTML + '</p>'));
  }
  glance.appendChild(cards);
  const sample = el('div', 'sample');
  sample.appendChild(el('div', 'label', quoteIntro.innerHTML));
  sample.appendChild(quote);
  glance.appendChild(sample);
  glance.appendChild(el('div', 'mini', '용어'));
  glance.appendChild(terms);
  if (note) {
    note.className = 'note';
    glance.appendChild(note);
  }
  for (const e of front) if (e.isConnected && e !== note && e !== terms) e.remove();
  doc.insertBefore(glance, doc.firstChild);

  // 2. 장 머리와 절 번호. 차례에 올릴 목록을 함께 모읍니다.
  const toc = [];
  for (const h of [...doc.querySelectorAll('h2, h3')]) {
    if (h.tagName === 'H2') {
      const m = h.textContent.trim().match(/^(\d+)\.\s*(.+)$/);
      if (!m) continue;
      const num = Number(m[1]);
      const id = 'ch' + num;
      const head = el('header', 'chap' + (breaks.includes(num) ? ' break' : ''), '<div class="chap-num">' + String(num).padStart(2, '0') + '</div>');
      const h2 = el('h2', '', m[2]);
      h2.id = id;
      head.appendChild(h2);
      h.replaceWith(head);
      toc.push({ id, level: 1, num: String(num).padStart(2, '0'), title: m[2] });
    } else {
      const m = h.textContent.trim().match(/^(\d+\.\d+)\s+(.+)$/);
      if (!m) continue;
      const id = 'sec' + m[1].replace('.', '-');
      h.id = id;
      h.innerHTML = '<span class="sec-num">' + m[1] + '</span>' + m[2];
      toc.push({ id, level: 2, num: m[1], title: m[2] });
    }
  }

  // 3. 굵은 글씨만 있는 문단: 장이나 절 바로 아래면 요지, 아니면 작은 제목으로 씁니다.
  for (const p of [...doc.querySelectorAll('#doc > p')]) {
    if (!onlyChild(p, 'STRONG')) continue;
    const prev = p.previousElementSibling;
    p.classList.add(prev && (prev.tagName === 'H3' || prev.classList.contains('chap')) ? 'lead' : 'subhead');
  }

  // 4. 그림: 그림만 든 문단과 그림 표를 figure로 바꾸고 번호를 붙입니다. 뒤따르는 기울임 문단은 캡션으로 옮깁니다.
  let n = 0;
  const makeFig = (img, cap) => {
    const name = fileOf(img);
    const f = el('figure', name.startsWith('shot-') ? 'shot' : 'chart');
    if (widths[name]) f.style.width = widths[name] + '%';
    f.appendChild(img);
    n += 1;
    f.appendChild(el('figcaption', '', '<span class="fig-no">그림 ' + n + '</span>' + cap));
    return f;
  };
  for (const node of [...doc.querySelectorAll('#doc > p, #doc > table')]) {
    if (!node.isConnected) continue;
    if (node.tagName === 'P') {
      const imgs = node.querySelectorAll('img');
      if (imgs.length !== 1) continue;
      const inner = captionOf(node);
      if (node.textContent.trim() && !inner) continue;
      const next = node.nextElementSibling;
      let cap = imgs[0].getAttribute('alt') || '';
      if (inner) cap = inner.innerHTML;
      else if (onlyChild(next, 'EM')) {
        cap = next.firstElementChild.innerHTML;
        next.remove();
      }
      node.replaceWith(makeFig(imgs[0], cap));
    } else if (node.querySelector('img')) {
      const grid = el('div', 'fig-grid');
      for (const td of node.querySelectorAll('td')) {
        const img = td.querySelector('img');
        if (!img) continue;
        const sub = td.querySelector('sub');
        grid.appendChild(makeFig(img, sub ? sub.innerHTML : img.getAttribute('alt') || ''));
      }
      node.replaceWith(grid);
    }
  }

  // 5. 칸 너비를 정해 둔 표
  for (const t of doc.querySelectorAll('table')) {
    const key = [...t.querySelectorAll('thead th')].map((th) => th.textContent.trim()).join('|');
    if (!cols[key]) continue;
    t.classList.add('fixed');
    t.insertBefore(el('colgroup', '', cols[key].map((w) => '<col style="width:' + w + '%">').join('')), t.firstChild);
  }

  // 5-1. 저장소 문서를 가리키는 글은 표 밖에서 처음 나올 때만 저장소 경로를 작게 덧붙입니다.
  const shown = new Set();
  for (const ref of document.querySelectorAll('.ref[data-path]')) {
    const path = ref.dataset.path;
    if (shown.has(path) || ref.closest('table')) continue;
    shown.add(path);
    ref.appendChild(el('span', 'path', '(' + (path === 'README.md' ? '저장소의 README.md' : path) + ')'));
  }

  // 6. 차례(새 쪽). 장과 절 아래에 그 요지 문단의 첫 문장을 안내로 붙입니다. 쪽 번호는 처음 찍은 뒤에 채웁니다.
  const tocEl = el('section', 'toc', '<div class="glance-head"><span class="t">차례</span><span class="s">' + tocNote + '</span></div>');
  for (const item of toc) {
    tocEl.appendChild(
      el('div', 'toc-row l' + item.level, '<span class="n">' + item.num + '</span><span class="t">' + item.title + '</span><span class="dots"></span><span class="pg" data-pg="' + item.id + '">00</span>'),
    );
    const anchor = document.getElementById(item.id);
    const after = (item.level === 1 ? anchor.parentElement : anchor).nextElementSibling;
    if (after && after.classList.contains('lead')) {
      const first = after.textContent.trim().split(/(?<=[다요]\.)\s+/)[0];
      tocEl.appendChild(el('div', 'toc-sum l' + item.level, first));
    }
  }
  glance.after(tocEl);
  return toc;
}

/** 사진이 많은 그림(fig-10~12)과 화면 사진(shot-*.png)을 JPEG로 다시 담아 파일 크기를 줄입니다. 글자가 많은 도표는 PNG 그대로 둡니다. */
async function squeezeShots() {
  for (const img of [...document.images]) {
    const src = decodeURIComponent(img.src);
    const photoFig = /\/fig-1[0-2]-[^/]*\.png$/.test(src);
    if (!photoFig && !/\/shot-[^/]*\.png$/.test(src)) continue;
    const scale = Math.min(1, (photoFig ? 2400 : 1600) / img.naturalWidth);
    const c = document.createElement('canvas');
    c.width = Math.round(img.naturalWidth * scale);
    c.height = Math.round(img.naturalHeight * scale);
    const ctx = c.getContext('2d');
    ctx.fillStyle = '#fff';
    ctx.fillRect(0, 0, c.width, c.height);
    ctx.drawImage(img, 0, 0, c.width, c.height);
    const url = c.toDataURL('image/jpeg', photoFig ? 0.9 : 0.86);
    await new Promise((r) => {
      img.onload = r;
      img.src = url;
    });
  }
}

/** 찍은 본문 PDF에서 차례의 제목마다 처음 나오는 쪽(1부터)을 찾습니다. 차례 머리의 안내 문장이 있는 쪽까지는 건너뜁니다. */
function findPages(pdf, toc) {
  const script = 'import sys, json\nfrom pypdf import PdfReader\nprint(json.dumps([p.extract_text() or "" for p in PdfReader(sys.argv[1]).pages]))';
  const texts = JSON.parse(execFileSync(python, ['-c', script, pdf], { encoding: 'utf8', maxBuffer: 64 * 1024 * 1024 }));
  const pages = texts.map((t) => t.replace(/\s+/g, ''));
  const squash = (s) => s.replace(/\s+/g, '');
  // 차례는 안내 문장(TOC_NOTE)으로 시작하는 쪽에 있고, 1장은 그다음 쪽부터 시작합니다.
  const tocAt = pages.findIndex((p) => p.includes(squash(TOC_NOTE)));
  if (tocAt < 0) throw new Error('차례 쪽을 찾지 못했습니다');
  let from = tocAt + 1;
  const found = {};
  for (const item of toc) {
    const key = squash(item.title);
    let at = -1;
    for (let i = from; i < pages.length; i += 1) {
      if (pages[i].includes(key)) {
        at = i;
        break;
      }
    }
    if (at < 0) throw new Error('본문에서 제목을 찾지 못했습니다: ' + item.title);
    found[item.id] = at + 1;
    from = at;
  }
  return found;
}

/** 표지와 본문을 합치고 책갈피와 문서 정보를 답니다. 본문의 n쪽은 합친 파일의 n+1번째 쪽입니다. */
function merge(coverPdf, bodyPdf, toc, pages) {
  const marks = [{ title: '한눈에 보기', page: 1, level: 1 }].concat(toc.map((t) => ({ title: t.num + ' ' + t.title, page: pages[t.id], level: t.level })));
  const info = { title: '운명의 주사위 설명서', author: COVER.author, subject: '제타 웹 채팅용 크롬 익스텐션의 기획 의도, 기능, 의사결정, 검증 기록' };
  const script = [
    'import sys, json',
    'from pypdf import PdfWriter, PdfReader',
    'cover, body, out, marks, info = sys.argv[1], sys.argv[2], sys.argv[3], json.loads(sys.argv[4]), json.loads(sys.argv[5])',
    'w = PdfWriter()',
    'w.append(PdfReader(cover))',
    'w.append(PdfReader(body))',
    'parent = None',
    'for m in marks:',
    '    item = w.add_outline_item(m["title"], m["page"], parent=None if m["level"] == 1 else parent)',
    '    if m["level"] == 1:',
    '        parent = item',
    'w.add_metadata({"/Title": info["title"], "/Author": info["author"], "/Subject": info["subject"]})',
    'w.page_mode = "/UseOutlines"',
    'with open(out, "wb") as f:',
    '    w.write(f)',
  ].join('\n');
  execFileSync(python, ['-c', script, coverPdf, bodyPdf, OUT, JSON.stringify(marks), JSON.stringify(info)], { stdio: 'inherit' });
}

const browser = await chromium.launch({ args: ['--allow-file-access-from-files'] });
try {
  const page = await browser.newPage();
  await page.goto(pathToFileURL(htmlPath).href, { waitUntil: 'load' });
  const toc = await page.evaluate(shape, { cover: COVER, cols: COLS, widths: WIDTHS, breaks: BREAKS, tocNote: TOC_NOTE });
  await page.evaluate(() => Promise.all([...document.images].map((img) => (img.complete ? null : new Promise((r) => (img.onload = img.onerror = r))))));
  if (!process.env.LOSSLESS) await page.evaluate(squeezeShots);
  await page.evaluate(() => document.fonts.ready);

  await page.evaluate(() => (document.documentElement.className = 'mode-cover'));
  const coverPdf = join(WORK, 'cover.pdf');
  await page.pdf({ path: coverPdf, format: 'A4', printBackground: true, pageRanges: '1', margin: { top: '0', right: '0', bottom: '0', left: '0' } });

  await page.evaluate(() => (document.documentElement.className = 'mode-body'));
  const bodyPdf = join(WORK, 'body.pdf');
  const printBody = () =>
    page.pdf({ path: bodyPdf, format: 'A4', printBackground: true, margin: MARGIN, displayHeaderFooter: true, headerTemplate: '<div></div>', footerTemplate: FOOTER });
  await printBody();
  const pages = findPages(bodyPdf, toc);
  await page.evaluate((found) => {
    for (const [id, n] of Object.entries(found)) document.querySelector('[data-pg="' + id + '"]').textContent = String(n);
  }, pages);
  await printBody();
  const again = findPages(bodyPdf, toc);
  if (JSON.stringify(again) !== JSON.stringify(pages)) throw new Error('쪽 번호를 채운 뒤 쪽이 바뀌었습니다: ' + JSON.stringify({ pages, again }));
  merge(coverPdf, bodyPdf, toc, pages);
  if (process.env.KEEP_HTML) writeFileSync(process.env.KEEP_HTML, await page.content());
  console.log('만듦 ' + OUT + ' (차례: ' + toc.map((t) => t.num + '→' + pages[t.id]).join(', ') + ')');
} finally {
  await browser.close();
  rmSync(WORK, { recursive: true, force: true });
}
