// dist/manifest.json이 유효한지, 매니페스트가 가리키는 파일이 모두 dist 안에 있는지 확인합니다.
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';

const dist = 'dist';
const manifest = JSON.parse(readFileSync(join(dist, 'manifest.json'), 'utf8'));
const problems = [];
const expect = (ok, message) => ok || problems.push(message);

expect(manifest.manifest_version === 3, 'manifest_version은 3이어야 해요');
expect(typeof manifest.name === 'string' && manifest.name.length > 0, 'name이 비어 있어요');
expect(/^\d+(\.\d+){0,3}$/.test(manifest.version ?? ''), 'version 형식이 맞지 않아요');
expect(
  JSON.stringify(manifest.permissions) === JSON.stringify(['storage']),
  'permissions는 storage 하나만 써야 해요',
);
expect(
  JSON.stringify([...manifest.host_permissions].sort()) ===
    JSON.stringify(['https://api.typesafe.ai/*', 'https://api.zeta-ai.io/*', 'https://frame.pingpong.ai/*', 'https://zeta-ai.io/*']),
  'host_permissions는 제타의 세 주소(페이지, 채팅 프레임, 공개 플롯 API)와 판단 모델의 주소만 써야 해요',
);

const files = new Set([
  manifest.background?.service_worker,
  manifest.action?.default_popup,
  ...Object.values(manifest.action?.default_icon ?? {}),
  ...Object.values(manifest.icons ?? {}),
  ...(manifest.content_scripts ?? []).flatMap((cs) => [...(cs.js ?? []), ...(cs.css ?? [])]),
  ...(manifest.web_accessible_resources ?? []).flatMap((entry) => entry.resources ?? []),
]);
const popup = manifest.action?.default_popup;
if (popup && existsSync(join(dist, popup))) {
  const html = readFileSync(join(dist, popup), 'utf8');
  for (const [, ref] of html.matchAll(/(?:src|href)="([^"]+)"/g)) files.add(ref);
}
for (const file of files) {
  if (!file) continue;
  // themes/* 처럼 폴더 전체를 여는 항목은 그 폴더에 파일이 있는지 봅니다.
  if (file.endsWith('/*')) {
    const dir = join(dist, file.slice(0, -2));
    expect(existsSync(dir) && readdirSync(dir).length > 0, `매니페스트가 가리키는 폴더가 비어 있어요: ${file}`);
    continue;
  }
  expect(existsSync(join(dist, file)), `매니페스트가 가리키는 파일이 없어요: ${file}`);
}

// 테마 그림: 묶음 파일이 부르는 그림 이름(bg-, bgw-, tx-, pt-default-)이 모두 dist/themes/에 있는지 봅니다.
// 그림은 판을 그릴 때 익스텐션 안에서만 읽으므로 바깥으로 나가는 요청이 아닙니다. 묶음이 너무 커지지 않았는지도 봅니다.
const themeDir = join(dist, 'themes');
const named = new Set();
for (const file of ['page.js', 'stage.js']) {
  const code = readFileSync(join(dist, file), 'utf8');
  for (const [, name] of code.matchAll(/["'`]((?:bgw?|tx|pt-default)-[a-z]+\.webp)["'`]/g)) named.add(name);
}
expect(named.size > 0, '묶음 파일에서 테마 그림의 이름을 찾지 못했어요');
for (const name of named) expect(existsSync(join(themeDir, name)), `테마 그림이 없어요: themes/${name}`);
const themeBytes = existsSync(themeDir) ? readdirSync(themeDir).reduce((sum, name) => sum + statSync(join(themeDir, name)).size, 0) : 0;
expect(themeBytes < 2_000_000, `테마 그림이 2MB를 넘어요(${themeBytes} 바이트)`);

// 원격 코드나 외부 통신이 들어가지 않았는지 묶음 파일을 훑어봅니다.
// 바깥으로 나가는 요청은 백그라운드의 둘뿐이어야 합니다.
//   - 판단 모델 jev(인카운터 판단과 테마 고르기가 함께 쓰는 askJev 하나). 유저가 키를 넣었거나 체험용 키를 켰을 때만 나갑니다.
//   - 제타의 공개 플롯 API(테마를 자동으로 고를 때 플롯 id로 공개 정보를 읽음). 대화 내용은 싣지 않습니다.
const JEV_ENDPOINT = 'https://api.typesafe.ai/v1/systemone';
const PLOT_API = 'https://api.zeta-ai.io/v1/plots/';
for (const file of ['frame.js', 'page.js', 'background.js', 'popup.js', 'stage.js']) {
  const code = readFileSync(join(dist, file), 'utf8');
  expect(!/XMLHttpRequest|WebSocket|importScripts|\beval\(/.test(code), `${file}에 외부 통신이나 원격 코드가 있어요`);
  const fetches = code.match(/\bfetch\(/g)?.length ?? 0;
  if (file === 'background.js') {
    expect(fetches === 2, `background.js의 fetch는 판단 모델과 공개 플롯 API 둘이어야 해요(지금 ${fetches}개)`);
    expect(/\bfetch\(JEV_ENDPOINT\b/.test(code), 'background.js에 판단 모델로 가는 fetch가 없어요');
    expect(/\bfetch\(PLOT_API\b/.test(code), 'background.js에 공개 플롯 API로 가는 fetch가 없어요');
    const urls = [...new Set(code.match(/https?:\/\/[^\s"'`)]+/g) ?? [])];
    expect(
      urls.length === 2 && urls.includes(JEV_ENDPOINT) && urls.includes(PLOT_API),
      `background.js에 판단 모델과 공개 플롯 API 말고 다른 주소가 있어요: ${urls.join(', ')}`,
    );
  } else {
    expect(fetches === 0, `${file}에 외부 통신이 있어요`);
  }
}

if (problems.length) {
  console.error(problems.map((p) => `- ${p}`).join('\n'));
  process.exit(1);
}
console.log(`dist 확인 끝: 매니페스트가 가리키는 파일 ${[...files].filter(Boolean).length}개가 모두 있어요.`);
