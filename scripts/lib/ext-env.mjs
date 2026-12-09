// 확인 스크립트들이 같이 쓰는 익스텐션 환경입니다.
// dist를 실제 익스텐션으로 올린 Chromium을 띄우고, 제타와 프레임 주소에는 가짜 페이지로 답하고, 그 밖의 요청은 막습니다.
// 실제 제타에는 접속하지 않습니다. 가짜 프레임은 연습용 페이지의 fake-zeta.js를 씁니다.
import { mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { chromium } from '../browser.mjs';

const ZETA_PREFIX = 'https://zeta-ai.io/';
const FRAME_PREFIX = 'https://frame.pingpong.ai/';

/**
 * 가짜 바깥 페이지(제타 화면)의 HTML입니다. 채팅 칸(프레임) 하나만 둡니다.
 * chatLeft를 주지 않으면 채팅 칸을 가운데에 두고, 주면 왼쪽에서 그만큼 띄웁니다.
 * title과 run은 check-extension이 예전부터 쓰던 모양을 그대로 내려고 받습니다.
 */
export function outerPage({ chatWidth = 480, chatLeft, title = '', run = '1' } = {}) {
  const margin = chatLeft === undefined ? '0 auto' : '0 0 0 ' + chatLeft + 'px';
  return (
    '<!doctype html><html><head><meta charset="utf-8">' +
    (title ? '<title>' + title + '</title>' : '') +
    '<style>html,body{margin:0;height:100%;background:#000}iframe{border:0;display:block;margin:' + margin + ';width:min(100%,' + chatWidth + 'px);height:100%}</style></head>' +
    '<body><iframe src="https://frame.pingpong.ai/v1/index.html#run=' + run + '&host=zeta-ai.io"></iframe></body></html>'
  );
}

/** 채팅 칸이 판을 둘 여백(340px)을 남기도록 왼쪽으로 옮긴 거리입니다. 창이 넓으면 가운데에 둡니다. */
export function chatLeftFor(width, chatWidth = 480) {
  return Math.max(0, Math.min((width - chatWidth) / 2, width - chatWidth - 340));
}

let framePageHtml;
/** 가짜 프레임 페이지(채팅 칸 안)의 HTML입니다. 연습용 페이지의 CSS와 fake-zeta.js를 그대로 넣습니다. */
export function framePage() {
  if (framePageHtml) return framePageHtml;
  const fakeZeta = readFileSync('harness/build/fake-zeta.js', 'utf8');
  const harnessCss = readFileSync('harness/harness.css', 'utf8');
  framePageHtml =
    '<!doctype html><html lang="ko"><head><meta charset="utf-8"><style>' + harnessCss + '</style></head><body>' +
    '<script>window.__harnessChrome = { currentRoom: () => "", setRoom() {}, resetStorage() {}, dump: () => ({}) };</script>' +
    '<script>' + fakeZeta.replace(/<\/script/g, '<\\/script') + '</script></body></html>';
  return framePageHtml;
}

/** 익스텐션 폴더. DIST 환경 변수를 따르는 스크립트는 useDistEnv를 켭니다. */
export function extensionDir({ useDistEnv = false } = {}) {
  return resolve((useDistEnv && process.env.DIST) || 'dist');
}

/**
 * dist를 익스텐션으로 올린 Chromium을 그 창 크기로 띄우고, 익스텐션의 서비스 워커를 찾아 돌려줍니다.
 * 입체 주사위 판은 WebGL을 쓰므로 화면 없는 Chromium에서는 소프트웨어 렌더러(swiftshader)로 그리게 합니다.
 * onRequest는 제타와 프레임 밖의 요청을 먼저 받습니다. 무엇인가를 돌려주면 그것으로 답한 것으로 보고, 아니면 막습니다.
 * contextOptions는 브라우저 문맥에 더 넘길 옵션입니다(예: 영상을 녹화하는 recordVideo).
 */
export async function launchExtension(viewport, { extensionPath = extensionDir(), prefix = 'zeta-dice-', outer = outerPage(), onRequest, contextOptions = {} } = {}) {
  const dir = mkdtempSync(join(tmpdir(), prefix));
  const context = await chromium.launchPersistentContext(dir, {
    ...contextOptions,
    channel: 'chromium',
    headless: true,
    viewport,
    args: ['--disable-extensions-except=' + extensionPath, '--load-extension=' + extensionPath, '--use-angle=swiftshader', '--enable-unsafe-swiftshader'],
  });
  const close = async () => {
    await context.close();
    rmSync(dir, { recursive: true, force: true });
  };
  const frame = framePage();
  await context.route('**/*', (route) => {
    const url = route.request().url();
    if (url.startsWith('chrome-extension://')) return route.continue();
    if (url.startsWith(ZETA_PREFIX)) return route.fulfill({ contentType: 'text/html', body: outer });
    if (url.startsWith(FRAME_PREFIX)) return route.fulfill({ contentType: 'text/html', body: frame });
    const handled = onRequest?.(route, url);
    if (handled) return handled;
    return route.abort();
  });
  try {
    let [worker] = context.serviceWorkers();
    worker ??= await context.waitForEvent('serviceworker', { timeout: 10000 });
    return { context, worker, dir, close };
  } catch (error) {
    await close();
    throw error;
  }
}

/** 통과와 실패를 한 줄씩 적고 실패 수를 셉니다. */
export function createChecker() {
  const state = {
    failures: 0,
    check(ok, label, detail = '') {
      if (!ok) state.failures += 1;
      console.log((ok ? '통과' : '실패') + '  ' + label + (detail ? ' (' + detail + ')' : ''));
    },
  };
  return state;
}
