// 전체 화면(와이드)의 도입과 결과 연출을 순간마다 찍습니다(가짜 제타 페이지, 실제 익스텐션).
// 저장소 루트에서: node scripts/shots-intro.mjs [테마...]   결과는 artifacts/intro/에 쌓이고, 테마마다 한눈에 보는 묶음 sheet-*.png도 만듭니다.
// 창 크기와 담을 곳은 환경 변수로 바꿉니다: SIZE=1100x700 OUT=artifacts/intro-1100 node scripts/shots-intro.mjs battle
// 테마를 주지 않으면 로맨스, 판타지 전투, 기본을 찍습니다.
// ENC=crisis(또는 clash, chance)이면 굴릴 때마다 그 종류의 인카운터를 띄워 두고 굴립니다. 인카운터에서 시작한 굴림의 전환 띠와 종류 명판을 봅니다.
// 찍는 순간: 전환 중(띠가 화면을 덮음), 대치(말풍선 전), 상대의 말이 써지는 중, 내 시도가 써지는 중, 내 말풍선이 빛남, 높이 솟은 주사위, 결과(번쩍이는 순간과 자리 잡은 뒤).
// 도입은 프레임 흐름에서 고르고, 결과는 테마마다 성공 쪽과 실패 쪽이 둘 다 나올 때까지 더 굴려 결과가 나온 뒤 움직임을 느리게 해서 찍습니다.
import { mkdtempSync, readFileSync, rmSync, mkdirSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { build } from 'esbuild';
import { chromium } from './browser.mjs';

// 도입의 시간은 판의 원본(src/page/stage-timing.ts, src/page/intro-plan.ts)을 묶어 읽습니다. 값을 바꾸면 찍는 순간도 따라갑니다.
const timingBundle = await build({
  stdin: { contents: "export * from './src/page/intro-plan'; export * from './src/page/stage-timing';", resolveDir: '.', loader: 'ts' },
  bundle: true,
  format: 'esm',
  write: false,
  logLevel: 'error',
});
const { ENCOUNTER_INTRO, ME_FLASH_MS, ME_TYPE_START_MS, NORMAL_INTRO, THROW_REST_MS, meTypeMs, typeMs } = await import(
  'data:text/javascript;base64,' + Buffer.from(timingBundle.outputFiles[0].text).toString('base64')
);

// DIST로 다른 빌드를 찍을 수 있습니다(고치기 전 모습과 견줄 때).
const extensionPath = resolve(process.env.DIST || 'dist');
const fakeZeta = readFileSync('harness/build/fake-zeta.js', 'utf8');
const harnessCss = readFileSync('harness/harness.css', 'utf8');
const [width, height] = (process.env.SIZE || '1440x900').split('x').map(Number);
// 채팅 칸(480px)은 가운데에 둡니다. 창이 좁아 여백이 판을 둘 만큼(320px) 남지 않으면 채팅 칸을 왼쪽으로 옮겨 여백을 340px 남깁니다.
const chatLeft = Math.max(0, Math.min((width - 480) / 2, width - 480 - 340));
const outerPage = '<!doctype html><html><head><meta charset="utf-8"><style>html,body{margin:0;height:100%;background:#000}iframe{border:0;display:block;margin:0 0 0 ' + chatLeft + 'px;width:min(100%,480px);height:100%}</style></head><body><iframe src="https://frame.pingpong.ai/v1/index.html#run=1&host=zeta-ai.io"></iframe></body></html>';
const framePage = '<!doctype html><html lang="ko"><head><meta charset="utf-8"><style>' + harnessCss + '</style></head><body><script>window.__harnessChrome = { currentRoom: () => "", setRoom() {}, resetStorage() {}, dump: () => ({}) };</script><script>' + fakeZeta.replace(/<\/script/g, '<\\/script') + '</script></body></html>';
const OUT = process.env.OUT || 'artifacts/intro';
mkdirSync(OUT, { recursive: true });
const THEMES = process.argv.slice(2).length ? process.argv.slice(2) : ['romance', 'battle', 'default'];
// LONG=1이면 상대의 말과 내 시도를 말풍선이 세 줄을 채울 만큼 길게 넣어 겹침을 봅니다.
const LONG = Boolean(process.env.LONG);
const ATTEMPT = LONG
  ? '*숨을 고르고, 무너진 성벽 너머로 그의 손목을 낚아채며* 이번엔 절대 안 놓쳐. 네가 무슨 말을 하든, 끝까지 같이 간다고 했잖아.'
  : '*숨을 고르고, 그의 손목을 낚아채며* 이번엔 안 놓쳐.';
const REPLY = '*검을 거두며 한참을 말없이 바라본다* 그래, 알았어. 하지만 이번이 마지막이야. 다음에 또 이러면 그땐 정말로 너를 두고 갈 거니까, 똑똑히 기억해 둬.';
const ENC = process.env.ENC || '';

const dir = mkdtempSync(join(tmpdir(), 'zeta-dice-intro-'));
const context = await chromium.launchPersistentContext(dir, {
  channel: 'chromium',
  headless: true,
  viewport: { width, height },
  args: ['--disable-extensions-except=' + extensionPath, '--load-extension=' + extensionPath, '--use-angle=swiftshader', '--enable-unsafe-swiftshader'],
});
await context.route('**/*', (route) => {
  const url = route.request().url();
  if (url.startsWith('chrome-extension://')) return route.continue();
  if (url.startsWith('https://zeta-ai.io/')) return route.fulfill({ contentType: 'text/html', body: outerPage });
  if (url.startsWith('https://frame.pingpong.ai/')) return route.fulfill({ contentType: 'text/html', body: framePage });
  return route.abort();
});
const shotsByTheme = {};
try {
  let [worker] = context.serviceWorkers();
  worker ??= await context.waitForEvent('serviceworker', { timeout: 10000 });
  await worker.evaluate(() => chrome.storage.local.set({ 'stage-rolled': true }));
  const page = await context.newPage();
  await page.goto('https://zeta-ai.io/ko/rooms/intro');
  const frame = page.frameLocator('iframe');
  /** 긴 대사를 쓸 때는 페이지를 열 때마다 가짜 채팅에 알려 둡니다. */
  const longReply = () => LONG && page.frames().find((f) => f.url().startsWith('https://frame.pingpong.ai/'))?.evaluate((line) => (window.__harnessReply = line), REPLY);
  const text = frame.locator('[data-testid="composer-input-box"] textarea');
  const stage = page.locator('zeta-dice-stage');
  const pad = stage.locator('.pad');
  await stage.and(page.locator('[data-on="true"]')).waitFor({ timeout: 10000 });
  /** 판의 그림자 안에서 조건이 맞을 때까지 기다립니다. */
  const until = (fn, arg, timeout = 8000) =>
    page.waitForFunction(
      ([src, a]) => {
        const root = document.querySelector('zeta-dice-stage')?.shadowRoot;
        return root ? new Function('root', 'arg', 'return (' + src + ')(root, arg)')(root, a) : false;
      },
      [fn.toString(), arg],
      { timeout, polling: 16 },
    );
  /** 지금 화면을 낱장으로 찍습니다. */
  const shot = async (theme, name) => {
    const file = theme + '-' + name + '.png';
    await page.screenshot({ path: OUT + '/' + file });
    (shotsByTheme[theme] ??= []).push(file);
  };
  /** 고른 프레임을 저장합니다. */
  const keep = (theme, name, frame) => {
    const file = theme + '-' + name + '.jpg';
    writeFileSync(OUT + '/' + file, Buffer.from(frame.data, 'base64'));
    (shotsByTheme[theme] ??= []).push(file);
  };
  const cdp = await context.newCDPSession(page);
  let frames = [];
  cdp.on('Page.screencastFrame', ({ data, metadata, sessionId }) => {
    frames.push({ at: metadata.timestamp * 1000, data });
    void cdp.send('Page.screencastFrameAck', { sessionId }).catch(() => {});
  });
  await cdp.send('Animation.enable');
  /** 결과를 낱장으로 찍을 때는 움직임을 이만큼 느리게 합니다. 번쩍이는 0.1초를 놓치지 않으려고 씁니다. */
  const SLOW = 0.1;
  // 판의 속성이 바뀐 때(열림, 상대 말풍선 열림, 내 말풍선 열림, 빛남 시작, 결과)를 적어 둡니다. 프레임은 이 때를 기준으로 고릅니다.
  const watch = () =>
    page.evaluate(() => {
      const root = document.querySelector('zeta-dice-stage').shadowRoot;
      window.__introMarks = {};
      const mark = (name) => (window.__introMarks[name] ??= performance.timeOrigin + performance.now());
      new MutationObserver(() => {
        if (root.querySelector('.root').dataset.full === 'true') mark('full');
        if (root.querySelector('.foe-say').dataset.stage === 'open') mark('open');
        if (root.querySelector('.me-say').dataset.stage === 'open') mark('meOpen');
        if (root.querySelector('.me-say').dataset.flash === 'true') mark('flash');
        if (root.querySelector('.root').dataset.vfx) mark('vfx');
      }).observe(root, { attributes: true, subtree: true });
    });
  /**
   * ENC가 있으면 지금 화면의 마지막 캐릭터 답변에 그 종류의 인카운터를 띄워 둡니다(판단 모델이 승부처라고 답했을 때와 같은 길).
   * 등장 연출은 쓰지 않는 것으로 적어, 굴림의 도입만 봅니다. 답변을 가리키는 값은 src/frame/encounter-watch.ts의 readTail과 같은 셈입니다.
   * 이 규칙의 원본은 src/zeta/chat-read.ts(턴 묶기)와 readTail(가리키는 값)입니다. 브라우저 안에서 도는 코드라 그 함수를 가져오지 못해,
   * 마지막 답변이 말풍선 하나인 가짜 제타 페이지에 맞춰 줄여 다시 씁니다.
   */
  const plantEncounter = async () => {
    if (!ENC) return;
    const chat = page.frames().find((f) => f.url().startsWith('https://frame.pingpong.ai/'));
    const last = await chat.evaluate(() => {
      const items = [...document.querySelectorAll('[data-index][data-key]')].sort((a, b) => Number(a.dataset.index) - Number(b.dataset.index));
      const tail = items[items.length - 1];
      const text = [...tail.querySelectorAll('p')].map((p) => (p.textContent ?? '').trim()).filter(Boolean).join('\n');
      let hash = 2166136261;
      for (let i = 0; i < text.length; i++) {
        hash ^= text.charCodeAt(i);
        hash = Math.imul(hash, 16777619);
      }
      return { index: tail.dataset.index, key: tail.dataset.index + ':' + (hash >>> 0).toString(36) };
    });
    await worker.evaluate(
      ([kind, last]) =>
        chrome.storage.local.set({
          'enc:intro': {
            recentFx: [false],
            ignoredFx: 0,
            active: { id: 'shot-' + Date.now(), kind, level: 'strong', fx: false, turnId: last.index, tailKey: last.key, raisedAt: Date.now() - 60000 },
            lastTurn: { id: last.index, tailKey: last.key },
          },
        }),
      [ENC, last],
    );
    await until((root) => root.querySelector('.root').dataset.enc !== undefined, null, 4000).catch(() => console.log('인카운터가 판에 뜨지 않았어요'));
  };
  /** 한 번 굴리고 결과의 등급(vfx)을 돌려줍니다. after는 결과가 나온 직후에 부릅니다. 끝나면 판정을 보내고 답을 기다립니다. */
  /** hooks.beforePress는 판을 누르기 직전에, hooks.afterPress는 누른 직후에 부릅니다. */
  const roll = async (after, hooks = {}) => {
    await plantEncounter();
    await text.fill(ATTEMPT);
    await page.waitForTimeout(1300);
    frames = [];
    await page.evaluate(() => (window.__introMarks = {}));
    await hooks.beforePress?.();
    await pad.dispatchEvent('pointerdown', { button: 0 });
    await hooks.afterPress?.();
    const kind = await until((root) => root.querySelector('.root').dataset.vfx, null, 12000).then((h) => h.jsonValue());
    await after?.(kind);
    await until((root) => root.querySelector('.root').dataset.full === 'false', null, 8000);
    await frame.locator('[data-testid="chat-send-button"]').dispatchEvent('click');
    await page.waitForTimeout(2200);
    return kind;
  };

  for (const [index, theme] of THEMES.entries()) {
    await worker.evaluate(
      ([t, enc]) => chrome.storage.local.set({ 'theme:intro': t, 'stage-full': 'always', 'me-portrait': t === 'battle' ? 'm' : 'f', 'encounter-enabled': enc }),
      [theme, Boolean(ENC)],
    );
    // 느리게 한 움직임은 3D 판의 프레임 시계를 뒤처지게 하므로, 테마마다 페이지를 새로 엽니다.
    if (index > 0) await page.reload();
    await stage.and(page.locator('[data-on="true"]')).waitFor({ timeout: 10000 });
    await watch();
    await longReply();
    // 처음 여는 전체 화면은 큰 캔버스와 테마 그림을 준비하느라 첫 몇백 ms가 멈칫합니다. 한 번 굴려 데워 둡니다.
    const warm = await roll();
    console.log(theme + ' 데우기: ' + warm);

    // 인카운터에서 시작한 굴림은 전환 띠와 종류 명판을 판의 CSS 움직임을 멈춰 원하는 시각으로 옮긴 뒤 낱장으로 찍습니다.
    // 이 환경은 전체 화면을 처음 그리는 0.2~0.3초 동안 프레임을 내지 못해, 제 속도의 프레임 흐름으로는 명판(0.2~0.65초)을 놓칩니다.
    // 도입의 글 쓰기는 타이머로 돌아 멈추지 않으므로, 이 낱장의 말풍선은 실제와 다를 수 있습니다. 주사위(3D)도 멈추지 않습니다.
    if (ENC) {
      const SLOW_AT = [
        ['s1-bands', 140],
        ['s2-stamp', 330],
        ['s3-stamp-held', 480],
        ['s4-aside', 600],
      ];
      const seek = (at) =>
        page.evaluate(([at, kind]) => {
          // 판은 인카운터의 표시를 제 시간(0.96초)에 걷습니다. 낱장을 찍는 데 그보다 오래 걸리므로 다시 붙여 둡니다.
          const shadow = document.querySelector('zeta-dice-stage').shadowRoot;
          shadow.querySelector('.root').dataset.rollEnc = kind;
          for (const animation of shadow.getAnimations()) {
            animation.pause();
            animation.currentTime = at;
          }
        }, [at, ENC]);
      await roll(undefined, {
        afterPress: async () => {
          await until((root) => root.querySelector('.root').dataset.full === 'true', null, 4000);
          for (const [name, at] of SLOW_AT) {
            await seek(at);
            await shot(theme, name);
          }
          await page.evaluate(() => {
            const shadow = document.querySelector('zeta-dice-stage').shadowRoot;
            delete shadow.querySelector('.root').dataset.rollEnc;
            for (const animation of shadow.getAnimations()) animation.play();
          });
        },
      });
    }

    // 도입은 프레임 흐름으로 받습니다. 낱장 찍기는 한 장에 수백 ms가 걸려 0.7초짜리 글자 쓰기를 놓치기 때문입니다.
    await cdp.send('Page.startScreencast', { format: 'jpeg', quality: 88, everyNthFrame: 1 });
    const introKind = await roll(async () => {
      await page.waitForTimeout(900);
      await cdp.send('Page.stopScreencast');
      const m = await page.evaluate(() => window.__introMarks);
      // 쓰는 시간은 판의 typeMs, meTypeMs로 셈합니다. 인카운터에서 시작한 굴림은 가장 긴 시간이 짧습니다(ENCOUNTER_INTRO).
      const [foeCount, meCount] = await page.evaluate(() => {
        const count = (sel) => [...document.querySelector('zeta-dice-stage').shadowRoot.querySelectorAll(sel + ' .ch')].filter((c) => c.textContent.trim()).length;
        return [count('.foe-say'), count('.me-say')];
      });
      const introTiming = ENC ? ENCOUNTER_INTRO : NORMAL_INTRO;
      const typing = typeMs(foeCount, introTiming.typeMax);
      const meTyping = meTypeMs(meCount, introTiming.meTypeMax);
      // 프레임은 속성이 바뀐 때보다 0.1~0.2초 늦게 그려집니다(이 환경의 소프트웨어 렌더링). 그만큼 늦춰 고릅니다.
      const LAG = 150;
      const pickAt = (at) => frames.reduce((best, f) => (Math.abs(f.at - at) < Math.abs(best.at - at) ? f : best), frames[0]);
      const moments = [
        ['0-cover', m.full + 120 + LAG],
        // 인카운터에서 시작한 굴림: 띠가 걷힐 때 찍힌 종류 명판(0.2초에 찍혀 0.46~0.54초에 머묾)
        ...(ENC ? [['0-stamp', m.full + 420 + LAG]] : []),
        // 대치: 띠가 다 걷히고 상대의 말풍선이 막 열리는 때. 처음 그리는 큰 캔버스 때문에 화면이 0.2~0.3초 늦게 그려지므로 그만큼 늦춰 고릅니다.
        ['1-faceoff', m.open + 240],
        ['2-typing', m.open + 120 + typing * 0.45 + LAG],
        ['3-me-typing', m.meOpen + ME_TYPE_START_MS + meTyping * 0.5 + LAG],
        ['4-flash', m.flash + 60 + LAG],
        ['5-throw', m.flash + ME_FLASH_MS + THROW_REST_MS + 260 + LAG],
        ['6-landed', m.vfx - 200],
      ];
      console.log(theme + ' 도입: 프레임 ' + frames.length + '장, ' + JSON.stringify(Object.fromEntries(Object.entries(m).map(([k, v]) => [k, Math.round(v - m.full)]))));
      if (process.env.DUMP) {
        mkdirSync(OUT + '/frames', { recursive: true });
        for (const f of frames) writeFileSync(OUT + '/frames/' + theme + '-' + String(Math.round(f.at - m.full)).padStart(5, '0') + '.jpg', Buffer.from(f.data, 'base64'));
      }
      for (const [name, at] of moments) keep(theme, name, pickAt(at));
    });
    console.log(theme + ' 도입의 결과: ' + introKind);

    // 결과는 성공 쪽과 실패 쪽이 둘 다 나올 때까지 굴려, 결과가 나온 뒤 움직임을 느리게 해서 낱장으로 찍습니다.
    const got = { good: false, bad: false };
    for (let round = 0; round < 8 && !(got.good && got.bad); round++) {
      const kind = await roll(async (kind) => {
        const side = kind === 'good' || kind === 'crit' ? 'good' : 'bad';
        if (got[side]) return;
        got[side] = true;
        // 이 설정은 3D 판의 프레임 시계도 늦추므로 결과가 나온 뒤에 겁니다. 그때 CSS 움직임은 0.03~0.06초쯤 지나 있습니다.
        await cdp.send('Animation.setPlaybackRate', { playbackRate: SLOW });
        await page.waitForTimeout(250);
        await shot(theme, '7-' + kind + '-a');
        await page.waitForTimeout(500);
        await shot(theme, '7-' + kind + '-b');
        await cdp.send('Animation.setPlaybackRate', { playbackRate: 1 });
        await page.waitForTimeout(400);
        await shot(theme, '8-' + kind + '-held');
      });
      console.log(theme + ' 결과 ' + round + ': ' + kind);
    }
  }
} finally {
  await context.close();
  rmSync(dir, { recursive: true, force: true });
}

const browser = await chromium.launch({ headless: true });
for (const [theme, files] of Object.entries(shotsByTheme)) {
  const cells = files
    .map((file) => '<figure><img src="data:image/' + (file.endsWith('.jpg') ? 'jpeg' : 'png') + ';base64,' + readFileSync(OUT + '/' + file).toString('base64') + '"><figcaption>' + file + '</figcaption></figure>')
    .join('');
  const sheet = await browser.newPage({ viewport: { width: 1440, height: 100 } });
  await sheet.setContent('<style>body{margin:0;background:#000;color:#aaa;font:12px sans-serif;display:grid;grid-template-columns:repeat(3,480px)}figure{margin:0}img{width:480px;display:block}figcaption{padding:2px 6px}</style>' + cells);
  await sheet.screenshot({ path: OUT + '/sheet-' + theme + '.png', fullPage: true });
  await sheet.close();
}
await browser.close();
console.log('찍었어요: ' + OUT + '/');








