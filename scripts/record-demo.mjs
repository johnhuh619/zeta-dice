// 가짜 제타 페이지에 실제 익스텐션을 올려 시연 영상을 녹화합니다. 실제 제타에는 접속하지 않습니다.
// README의 영상(docs/media)은 실제 제타에서 찍은 것이고, 이 스크립트는 같은 흐름을 언제든 다시 찍어 보는 데 씁니다.
// 저장소 루트에서: npm run build 뒤에 node scripts/record-demo.mjs
// 녹화한 webm과, ffmpeg가 있으면 전체 영상(demo.mp4)과 와이드 굴림만 자른 GIF(demo-wide.gif)를 artifacts/demo/에 만듭니다.
import { execFileSync } from 'node:child_process';
import { mkdirSync, renameSync } from 'node:fs';
import { launchExtension, outerPage } from './lib/ext-env.mjs';

const WIDTH = 1280;
const HEIGHT = 720;
const OUT = 'artifacts/demo';
const MEDIA = OUT;
const ROOM = 'demo';
const WIDE_ATTEMPT = '*숨을 고르고, 그가 방심한 틈을 타 단숨에 손목을 낚아챈다* "이번엔 안 놓쳐."';
const SIDE_ATTEMPT = '*조심스럽게 문고리를 돌려 본다*';
mkdirSync(OUT, { recursive: true });

const { context, worker, close } = await launchExtension(
  { width: WIDTH, height: HEIGHT },
  { prefix: 'zeta-dice-demo-', outer: outerPage({ chatWidth: 480 }), contextOptions: { recordVideo: { dir: OUT, size: { width: WIDTH, height: HEIGHT } } } },
);
/** 녹화를 시작한 때부터 잰 시각(초). GIF로 자를 구간을 정할 때 씁니다. */
let started = 0;
const at = () => (Date.now() - started) / 1000;
let wideFrom = 0;
let wideTo = 0;
let video;
try {
  await worker.evaluate((room) => chrome.storage.local.set({ 'stage-rolled': true, ['theme:' + room]: 'fantasy', 'stage-full': 'always', 'me-portrait': 'f' }), ROOM);
  const page = await context.newPage();
  started = Date.now();
  video = page.video();
  await page.goto('https://zeta-ai.io/ko/rooms/' + ROOM);
  const frame = page.frameLocator('iframe');
  const text = frame.locator('[data-testid="composer-input-box"] textarea');
  const stage = page.locator('zeta-dice-stage');
  const pad = stage.locator('.pad');
  const strip = frame.locator('zeta-dice-strip .text');
  await stage.and(page.locator('[data-on="true"]')).waitFor({ timeout: 10000 });
  // 연습용 페이지의 도구 줄(입력 영역 다시 그리기 같은 단추)은 영상에서 숨깁니다.
  await frame.locator('#harness-tools').evaluate((tools) => (tools.style.display = 'none'));
  // 테마의 배경과 판의 재질 그림을 다 읽을 시간을 줍니다.
  await page.waitForTimeout(1500);

  // 1. 와이드: 시도를 쓰고 판을 누르면 창 전체로 띄워 도입, 굴림, 결과를 보여 주고 여백으로 돌아갑니다.
  await text.click();
  await text.pressSequentially(WIDE_ATTEMPT, { delay: 28 });
  await page.waitForTimeout(600);
  const box = await pad.boundingBox();
  wideFrom = Math.max(0, at() - 0.4);
  await page.mouse.click(box.x + box.width / 2, box.y + box.height / 2);
  await strip.filter({ hasText: '붙였어요' }).waitFor({ timeout: 10000 });
  await page.waitForTimeout(3200);
  wideTo = at();
  // 판정이 붙은 채로 보내면, 가짜 제타의 말풍선에 결과 배지가 붙습니다.
  await frame.locator('[data-testid="chat-send-button"]').click();
  await page.waitForTimeout(2600);

  // 2. 우측: 굴림 화면을 우측으로 바꾸면 오른쪽 여백의 판에서만 굴립니다.
  await worker.evaluate((room) => chrome.storage.local.set({ ['theme:' + room]: 'east', 'stage-full': 'off' }), ROOM);
  await page.waitForTimeout(1500);
  await text.click();
  await text.pressSequentially(SIDE_ATTEMPT, { delay: 32 });
  await page.waitForTimeout(500);
  const side = await pad.boundingBox();
  await page.mouse.click(side.x + side.width / 2, side.y + side.height / 2);
  await strip.filter({ hasText: '붙였어요' }).waitFor({ timeout: 10000 });
  await page.waitForTimeout(2500);
} finally {
  await close();
}

const webm = OUT + '/demo.webm';
renameSync(await video.path(), webm);
console.log('녹화했어요: ' + webm + ' (와이드 굴림 ' + wideFrom.toFixed(1) + '초부터 ' + wideTo.toFixed(1) + '초까지)');

try {
  execFileSync('ffmpeg', ['-loglevel', 'error', '-y', '-i', webm, '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-crf', '28', '-preset', 'slow', '-movflags', '+faststart', '-an', MEDIA + '/demo.mp4']);
  const clip = ['-ss', wideFrom.toFixed(2), '-t', (wideTo - wideFrom).toFixed(2), '-i', webm];
  const scale = 'fps=12,scale=800:-1:flags=lanczos';
  execFileSync('ffmpeg', ['-loglevel', 'error', '-y', ...clip, '-vf', scale + ',palettegen=stats_mode=diff', OUT + '/palette.png']);
  execFileSync('ffmpeg', ['-loglevel', 'error', '-y', ...clip, '-i', OUT + '/palette.png', '-lavfi', scale + ' [x]; [x][1:v] paletteuse=dither=bayer:bayer_scale=4', MEDIA + '/demo-wide.gif']);
  console.log('만들었어요: ' + MEDIA + '/demo.mp4, ' + MEDIA + '/demo-wide.gif');
} catch (error) {
  console.log('ffmpeg로 바꾸지 못했어요(webm만 남깁니다): ' + error.message);
}
