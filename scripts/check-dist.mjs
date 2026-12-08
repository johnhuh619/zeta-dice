// dist/manifest.json이 유효한지, 매니페스트가 가리키는 파일이 모두 dist 안에 있는지 확인합니다.
import { existsSync, readFileSync } from 'node:fs';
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
    JSON.stringify(['https://frame.pingpong.ai/*', 'https://zeta-ai.io/*']),
  'host_permissions는 두 주소만 써야 해요',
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
  expect(existsSync(join(dist, file)), `매니페스트가 가리키는 파일이 없어요: ${file}`);
}

// 원격 코드나 외부 통신이 들어가지 않았는지 묶음 파일을 훑어봅니다.
for (const file of ['frame.js', 'page.js', 'background.js', 'popup.js', 'stage.js']) {
  const code = readFileSync(join(dist, file), 'utf8');
  expect(!/\bfetch\(|XMLHttpRequest|WebSocket|importScripts|\beval\(/.test(code), `${file}에 외부 통신이나 원격 코드가 있어요`);
}

if (problems.length) {
  console.error(problems.map((p) => `- ${p}`).join('\n'));
  process.exit(1);
}
console.log(`dist 확인 끝: 매니페스트가 가리키는 파일 ${[...files].filter(Boolean).length}개가 모두 있어요.`);
