// README 첫머리에 넣을 "적용 전 / 적용 후" 비교 영상을 만듭니다. 가짜 제타 페이지에 실제 익스텐션(dist/)을 올려 녹화하고, 실제 제타에는 접속하지 않습니다.
//   저장소 루트에서: npm run build 뒤에 node scripts/record-compare.mjs
//   만드는 것: docs/media/before-after.mp4(고화질), docs/media/before-after.gif(README 본문 폭 880px, 5MB 이하를 목표로 fps와 폭을 줄여 가며 맞춤)
//   화면마다 다시 지은 원본(before.mp4, after.mp4), 이름표와 자막 그림(PNG), 시각 기록(timeline.json)은 artifacts/compare/에 남습니다.
//   FFMPEG=경로 로 ffmpeg를 바꿀 수 있습니다(처음 값은 /opt/homebrew/bin/ffmpeg, 없으면 PATH의 ffmpeg).
//   MEDIA=폴더 로 결과 영상을 둘 곳을 바꿉니다(처음 값은 docs/media). 이미 넣은 영상을 덮지 않고 시험할 때 씁니다.
//
// 장면은 둘 다 같은 시도입니다. 상대는 최서아이고, 바로 앞의 캐릭터 턴은 최서아가 유저를 불러 세우는 짧은 턴입니다.
//   왼쪽(적용 전): 팝업의 켜기 스위치(저장소 키 enabled)를 끈 채로 시도를 써서 보냅니다. 캐릭터의 답은 예시로 넣은 것입니다.
//   오른쪽(적용 후): 와이드 굴림 화면, 느와르 테마로 판을 눌러 굴리고, 붙은 지문과 함께 보냅니다.
//     캐릭터의 답은 실제 제타 시험(docs/검증-기록/자료/2026-12-08-tier-sentences.json, B-따돌리기, no_cur, replies[1])을 줄인 것입니다.
// 굴림 결과는 무작위입니다. 익스텐션은 고치지 않고, 결과가 "실패"가 아니면 그 녹화를 버리고 새 프로필로 다시 녹화합니다.
// 다섯 번째 시도부터는 아까운 실패와 대실패도 받습니다. 성공 쪽은 끝까지 받지 않습니다.
// 두 화면은 각자 시도를 치기 시작한 순간에 맞춰 나란히 붙입니다. 먼저 끝난 왼쪽은 마지막 장면에서 멈춰 기다립니다.
// 화면은 Playwright의 recordVideo 대신 CDP screencast로 받아 찍힌 시각대로 영상을 짓습니다(scripts/lib/screencast.mjs).
import { mkdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { chromium } from './browser.mjs';
import { chatLeftFor, framePage, launchExtension, outerPage } from './lib/ext-env.mjs';
import { encodeFrames, ffmpeg as ff, startScreencast } from './lib/screencast.mjs';

const OUT = 'artifacts/compare';
const MEDIA = process.env.MEDIA || 'docs/media';
const ROOM = 'compare';
const THEME = 'noir';

/** 화면 하나의 크기와 채팅 칸. 오른쪽 여백(판이 놓이는 곳)은 340px입니다. */
const PANEL_W = 960;
const PANEL_H = 600;
const CHAT_W = 460;
const CHAT_LEFT = chatLeftFor(PANEL_W, CHAT_W);
/** 합친 영상의 짜임: 위 이름표 띠, 두 화면(사이 간격), 아래 자막 띠 */
const GAP = 20;
const TOP = 92;
const BOTTOM = 100;
const CANVAS_W = PANEL_W * 2 + GAP;
const CANVAS_H = TOP + PANEL_H + BOTTOM;
const FPS = 30;
/** 시도를 치기 전에 보여 줄 시간, 오른쪽이 답을 받은 뒤 머무는 시간(초) */
const LEAD = 0.9;
const HOLD = 2.6;
const GIF_W = 880;
const GIF_LIMIT = 5 * 1024 * 1024;
const MAX_TRIES = 12;
const LOOSE_FROM = 5;

const ATTEMPT = '*상대가 입을 열기도 전에 몸을 돌려 골목으로 뛰어든다. 담장을 넘어 그 사람을 따돌리려 한다.*';
const SEOA = '최서아';
const SEOA_COLOR = '#8f5bd6';
/** 시도 바로 앞의 대화: 내 한 줄과, 최서아가 불러 세우는 짧은 턴 */
const OPENING = [
  { role: 'user', key: 'message-MESSAGE-8203426865879-dA38', index: 24, text: '*늦은 밤, 편의점 봉투를 들고 집으로 걸어간다.*' },
  {
    role: 'ai',
    key: 'message-MESSAGE-8203426865881-dA40',
    index: 25,
    narration: '골목 어귀에서 누군가 유저를 불러 세운다.',
    speech: [],
    cast: [{ name: SEOA, color: SEOA_COLOR, speech: ['잠깐, 얘기 좀 하자.'] }],
  },
];
/** 왼쪽(적용 전)의 답. 실제 기록이 없어 예시로 넣습니다. */
const BEFORE_REPLY = {
  narration: '담장 너머로 몸을 날리자 뒤쪽의 발소리가 멀어진다.',
  cast: [{ name: SEOA, color: SEOA_COLOR, speech: ['...쳇, 놓쳤네.'] }],
};
/** 오른쪽(적용 후)의 답. 실제 제타 시험에서 같은 시도와 실패 지문에 받은 답(replies[1])을 뜻을 바꾸지 않고 줄였습니다. */
const AFTER_REPLY = {
  narration:
    '골목으로 뛰어들어 담장을 짚었지만, 담장 위에는 이미 최서아가 다리를 꼬고 앉아 있었다. 그녀가 손가락을 튕기자 발밑의 공간이 무겁게 짓눌리며 발이 바닥에 붙어 버렸다.',
  cast: [{ name: SEOA, color: SEOA_COLOR, speech: ['어디로 가려고 그래?', '꽤 빠르네. 근데 도망치는 건 취향이 아니거든, 나는.'] }],
};
const BEFORE_CAPTION = '쓴 대로 빠져나감';
const afterCaption = (name, eyes) => name + ' ' + eyes + ', 최서아가 담장 위에서 막아섬';

/** 최서아의 프로필 그림은 익스텐션의 기본 여자 그림입니다. 판은 아바타 img의 src를 그대로 읽으므로 data URL로 넣습니다. */
const WOMAN = 'data:image/webp;base64,' + readFileSync('public/themes/pt-default-f.webp').toString('base64');
/** 가짜 제타가 말풍선의 아바타를 그릴 때 window.__harnessPortraits[이름]이 있으면 그 그림을 쓰게 바꿔 올립니다(scripts/docs-shots.mjs와 같은 방법). */
const AVATAR_CALL = '$' + '{AVATAR(who.color';
const baseFrame = framePage();
if (!baseFrame.includes(AVATAR_CALL)) throw new Error('가짜 제타의 아바타 그리는 곳을 찾지 못했어요(harness/fake-zeta.ts가 바뀌었는지 보세요)');
/** 도구 줄은 숨기고, 입력창은 글 길이만큼(8줄까지) 늘어나게 해 시도와 붙은 지문이 다 보이게 합니다. 한 줄은 22.5px, 위아래 여백은 12px입니다. */
const FRAME_CSS = '#harness-tools{display:none!important}textarea{field-sizing:content;height:auto;min-height:31px;max-height:192px}';
const FRAME_HTML = baseFrame.replace(AVATAR_CALL, '$' + '{window.__harnessPortraits?.[who.name] ?? AVATAR(who.color').replace('</style>', FRAME_CSS + '</style>');

mkdirSync(OUT, { recursive: true });
mkdirSync(MEDIA, { recursive: true });

/**
 * 화면 하나를 녹화합니다. on이면 익스텐션을 켜고 굴립니다. 돌려주는 시각은 녹화를 시작한 때부터 잰 초입니다.
 * 굴림 결과가 받을 수 없는 쪽이면 녹화를 버리고 null을 돌려줍니다.
 */
async function recordPanel(name, on, accept) {
  const { context, worker, close } = await launchExtension(
    { width: PANEL_W, height: PANEL_H },
    { prefix: 'zeta-dice-compare-', outer: outerPage({ chatWidth: CHAT_W, chatLeft: CHAT_LEFT }) },
  );
  // ext-env의 가짜 프레임 대신, 아바타 그림을 바꿔 끼우고 도구 줄을 숨긴 프레임으로 답합니다(나중에 건 길이 먼저 받습니다).
  await context.route('https://frame.pingpong.ai/**', (route) => route.fulfill({ contentType: 'text/html', body: FRAME_HTML }));
  /** 시각은 모두 1970년부터 잰 ms라 screencast 프레임의 시각과 견줄 수 있습니다. */
  const at = () => Date.now();
  const marks = { name };
  let kept = false;
  let cast;
  try {
    await worker.evaluate(
      ([on, room, theme]) =>
        chrome.storage.local.set({ enabled: on, 'stage-rolled': true, 'encounter-enabled': false, 'stage-full': 'always', 'me-portrait': 'm', ['theme:' + room]: theme }),
      [on, ROOM, THEME],
    );
    const page = await context.newPage();
    cast = await startScreencast(context, page, { width: PANEL_W, height: PANEL_H });
    await page.goto('https://zeta-ai.io/ko/rooms/' + ROOM);
    const frame = page.frameLocator('iframe');
    const chat = () => page.frames().find((f) => f.url().startsWith('https://frame.pingpong.ai/'));
    const text = frame.locator('[data-testid="composer-input-box"] textarea');
    await text.waitFor({ timeout: 10000 });
    // 시도 바로 앞의 대화로 바꿔 그립니다. 최서아의 그림을 먼저 정해 둡니다.
    await chat().evaluate(
      ([opening, portraits]) => {
        window.__harnessPortraits = portraits;
        const list = window.__harness.messages();
        list.splice(0, list.length, ...opening);
        window.__harness.recreateBubbles();
      },
      [OPENING, { [SEOA]: WOMAN }],
    );
    const stage = page.locator('zeta-dice-stage');
    if (on) await stage.and(page.locator('[data-on="true"]')).waitFor({ timeout: 10000 });
    // 테마의 배경과 판의 재질 그림, 바뀐 대화를 판이 읽을 시간을 줍니다.
    await page.waitForTimeout(2200);
    if (!on && (await stage.count()) && (await stage.isVisible())) console.log('주의: 익스텐션을 끈 화면에 판이 보입니다');

    marks.type = at();
    await text.click();
    await text.pressSequentially(ATTEMPT, { delay: 38 });
    marks.typed = at();
    const send = frame.locator('[data-testid="chat-send-button"]');
    const reply = on ? AFTER_REPLY : BEFORE_REPLY;
    const lastLine = reply.cast[0].speech.at(-1);

    if (on) {
      await page.waitForTimeout(500);
      const pad = stage.locator('.pad');
      const box = await pad.boundingBox();
      marks.roll = at();
      await page.mouse.click(box.x + box.width / 2, box.y + box.height / 2);
      await frame.locator('zeta-dice-strip .text').filter({ hasText: '붙였어요' }).waitFor({ timeout: 15000 });
      marks.attached = at();
      const pending = await worker.evaluate((room) => chrome.storage.local.get('room:' + room).then((v) => v['room:' + room]?.pending ?? null), ROOM);
      marks.answerId = pending?.answerId;
      marks.pending = pending;
      console.log(name + ': 결과 ' + marks.answerId);
      if (!accept(marks.answerId)) return null;
      // 판이 여백으로 돌아가고 지문이 입력창에 붙은 것을 잠깐 보여 준 뒤 보냅니다.
      await page.waitForFunction(() => document.querySelector('zeta-dice-stage')?.shadowRoot?.querySelector('.root')?.dataset.full === 'false', null, { timeout: 10000 });
      marks.margin = at();
      await page.waitForTimeout(1300);
    } else {
      await page.waitForTimeout(600);
    }
    await chat().evaluate((turn) => (window.__harnessTurn = turn), reply);
    marks.send = at();
    await send.click();
    await frame.getByText(lastLine).waitFor({ timeout: 10000 });
    marks.reply = at();
    if (on) {
      const label = frame.locator('[data-label]').last();
      await label.waitFor({ state: 'attached', timeout: 5000 });
      marks.badge = await label.getAttribute('data-label');
    }
    await page.waitForTimeout(on ? 1200 : 900);
    marks.end = at();
    await cast.stop();
    kept = true;
    return marks;
  } finally {
    await close();
    if (kept) {
      // 영상의 0초는 첫 프레임입니다. 적어 둔 시각을 모두 그 기준의 초로 바꿉니다.
      marks.file = OUT + '/' + name + '.mp4';
      const zero = encodeFrames(cast.frames, { endAt: marks.end, out: marks.file, workDir: OUT + '/' + name + '-frames', width: PANEL_W, height: PANEL_H, fps: FPS });
      for (const key of ['type', 'typed', 'roll', 'attached', 'margin', 'send', 'reply', 'end']) {
        if (typeof marks[key] === 'number') marks[key] = (marks[key] - zero) / 1000;
      }
    }
  }
}

/** 이름표와 자막을 HTML로 그려 PNG로 찍습니다. 글이 화면 폭을 넘으면 글자를 줄여 맞춥니다. */
async function renderOverlays(caption) {
  const browser = await chromium.launch({ headless: true });
  try {
    const page = await browser.newPage({ viewport: { width: CANVAS_W, height: CANVAS_H } });
    const font = '"Apple SD Gothic Neo", "AppleSDGothicNeo", sans-serif';
    const cell = (x, y, h, html) => '<div class="cell" style="left:' + x + 'px;top:' + y + 'px;height:' + h + 'px">' + html + '</div>';
    const css =
      '<style>html,body{margin:0;width:' + CANVAS_W + 'px;height:' + CANVAS_H + 'px;overflow:hidden;font-family:' + font + ';}' +
      '.cell{position:absolute;width:' + PANEL_W + 'px;display:flex;align-items:center;justify-content:center;}' +
      '.label{font-size:44px;font-weight:800;letter-spacing:-0.5px;white-space:nowrap;display:flex;align-items:center;gap:16px}' +
      '.tag{font-size:30px;font-weight:800;padding:6px 16px 7px;border-radius:12px}' +
      '.before .tag{background:#34343a;color:#e4e4e8}.before{color:#d4d4da}' +
      '.after .tag{background:#f2c35b;color:#1a1408}.after{color:#f6d98a}' +
      '.cap{font-size:42px;font-weight:800;letter-spacing:-0.5px;white-space:nowrap;padding:10px 26px 12px;border-radius:16px}' +
      '.cap.before{background:rgba(60,60,66,0.95);color:#f2f2f5}.cap.after{background:rgba(120,28,32,0.95);color:#fff}</style>';
    const fit = () =>
      document.querySelectorAll('.label,.cap').forEach((el) => {
        let size = parseFloat(getComputedStyle(el).fontSize);
        while (el.getBoundingClientRect().width > 920 && size > 20) el.style.fontSize = --size + 'px';
      });
    const shoot = async (html, file, transparent) => {
      await page.setContent('<!doctype html><meta charset="utf-8">' + css + '<body style="background:' + (transparent ? 'transparent' : '#0b0b0d') + '">' + html + '</body>');
      await page.evaluate(() => document.fonts.ready);
      await page.evaluate(fit);
      await page.screenshot({ path: file, omitBackground: transparent });
    };
    await shoot(
      cell(0, 0, TOP, '<div class="label before"><span class="tag">적용 전</span>그냥 보낸 채팅</div>') +
        cell(PANEL_W + GAP, 0, TOP, '<div class="label after"><span class="tag">적용 후</span>운명의 주사위</div>'),
      OUT + '/base.png',
      false,
    );
    await shoot(
      cell(0, TOP + PANEL_H, BOTTOM, '<div class="cap before">' + BEFORE_CAPTION + '</div>') +
        cell(PANEL_W + GAP, TOP + PANEL_H, BOTTOM, '<div class="cap after">' + caption + '</div>'),
      OUT + '/captions.png',
      true,
    );
  } finally {
    await browser.close();
  }
}

/* ---------- 녹화 ---------- */

const before = await recordPanel('before', false, () => true);
let after = null;
for (let n = 1; n <= MAX_TRIES && !after; n++) {
  const loose = n >= LOOSE_FROM;
  after = await recordPanel('after', true, (id) => id === 'no' || (loose && (id === 'no-but' || id === 'no-and')));
  if (!after) console.log('  ' + n + '번째 녹화를 버리고 새 프로필로 다시 녹화합니다');
}
if (!after) throw new Error(MAX_TRIES + '번 굴려도 실패 쪽이 나오지 않았어요');

const [badgeName, badgeEyes] = (after.badge ?? '').split('|');
const caption = afterCaption(badgeName, badgeEyes);
await renderOverlays(caption);

/* ---------- 합치기 ---------- */

// 두 화면 모두 "시도를 치기 시작한 순간 - LEAD"부터 씁니다.
const leftFrom = Math.max(0, before.type - LEAD);
const rightFrom = Math.max(0, after.type - LEAD);
const leftLen = before.end - leftFrom;
const rightLen = after.end - rightFrom;
const total = Math.max(leftLen, rightLen) + HOLD;
/** 자막은 오른쪽이 답을 받은 순간에 띄웁니다(합친 영상의 시각). */
const captionAt = after.reply - rightFrom + 0.2;
const timeline = { before, after, caption, leftFrom, rightFrom, total, captionAt };
writeFileSync(OUT + '/timeline.json', JSON.stringify(timeline, null, 2));

const composed = OUT + '/compare-full.mp4';
const filter = [
  '[1:v]trim=start=' + leftFrom.toFixed(3) + ':end=' + before.end.toFixed(3) + ',setpts=PTS-STARTPTS,fps=' + FPS + ',tpad=stop_mode=clone:stop_duration=' + (total - leftLen + 1).toFixed(3) + '[l]',
  '[2:v]trim=start=' + rightFrom.toFixed(3) + ':end=' + after.end.toFixed(3) + ',setpts=PTS-STARTPTS,fps=' + FPS + ',tpad=stop_mode=clone:stop_duration=' + (total - rightLen + 1).toFixed(3) + '[r]',
  '[3:v]format=rgba,fade=t=in:st=' + captionAt.toFixed(3) + ':d=0.35:alpha=1[c]',
  '[0:v][l]overlay=x=0:y=' + TOP + '[a]',
  '[a][r]overlay=x=' + (PANEL_W + GAP) + ':y=' + TOP + '[b]',
  '[b][c]overlay=0:0,format=yuv420p[v]',
].join(';');
const still = (file) => ['-loop', '1', '-framerate', String(FPS), '-t', total.toFixed(3), '-i', file];
ff(...still(OUT + '/base.png'), '-i', before.file, '-i', after.file, ...still(OUT + '/captions.png'), '-filter_complex', filter, '-map', '[v]', '-t', total.toFixed(3), '-r', String(FPS), '-an', '-c:v', 'libx264', '-crf', '14', '-preset', 'medium', composed);

const mp4 = MEDIA + '/before-after.mp4';
ff('-i', composed, '-an', '-c:v', 'libx264', '-crf', '22', '-preset', 'slow', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', mp4);

// GIF: README 본문 폭에서 보는 크기로 줄이고, 5MB를 넘으면 fps를 내리고 그다음 폭을 줄입니다.
const gif = MEDIA + '/before-after.gif';
let gifInfo = null;
for (const [fps, width] of [[12, GIF_W], [10, GIF_W], [8, GIF_W], [8, 760], [6, 720]]) {
  const scale = 'fps=' + fps + ',scale=' + width + ':-2:flags=lanczos';
  ff('-i', composed, '-vf', scale + ',palettegen=max_colors=192:stats_mode=diff', OUT + '/palette.png');
  ff('-i', composed, '-i', OUT + '/palette.png', '-lavfi', scale + '[x];[x][1:v]paletteuse=dither=bayer:bayer_scale=4:diff_mode=rectangle', '-loop', '0', gif);
  gifInfo = { fps, width, bytes: statSync(gif).size };
  if (gifInfo.bytes <= GIF_LIMIT) break;
}

timeline.gif = gifInfo;
timeline.mp4 = { bytes: statSync(mp4).size };
writeFileSync(OUT + '/timeline.json', JSON.stringify(timeline, null, 2));
console.log('오른쪽 결과: ' + after.answerId + ' (배지 ' + after.badge + ')');
console.log('자막: ' + BEFORE_CAPTION + ' / ' + caption);
console.log('영상 길이 ' + total.toFixed(2) + '초');
console.log('만들었어요: ' + mp4 + ' (' + (timeline.mp4.bytes / 1048576).toFixed(2) + 'MB), ' + gif + ' (' + (gifInfo.bytes / 1048576).toFixed(2) + 'MB, ' + gifInfo.fps + 'fps, 폭 ' + gifInfo.width + 'px)');
