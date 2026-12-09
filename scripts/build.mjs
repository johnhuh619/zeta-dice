// 익스텐션(dist/)과 연습용 페이지(harness/build/)를 esbuild로 묶습니다.
import { build } from 'esbuild';
import { cpSync, mkdirSync, rmSync } from 'node:fs';

const common = {
  bundle: true,
  format: 'iife',
  target: 'chrome120',
  charset: 'utf8',
  legalComments: 'none',
  logLevel: 'warning',
};

rmSync('dist', { recursive: true, force: true });
mkdirSync('dist', { recursive: true });
cpSync('public', 'dist', { recursive: true });

await build({
  ...common,
  entryPoints: {
    frame: 'src/frame/main.ts',
    page: 'src/page/main.ts',
    background: 'src/background/main.ts',
    popup: 'src/popup/popup.ts',
  },
  outdir: 'dist',
});

// 입체 주사위 묶음. three.js가 들어 있어 크므로 따로 묶고 줄여 둡니다.
// 바깥 페이지 스크립트가 방에 들어왔을 때만 import()로 불러오므로 ES 모듈로 만듭니다.
// 소리 파일은 바이트 배열로 묶음 안에 넣어, 읽으러 나가는 요청이 없게 합니다.
await build({
  ...common,
  format: 'esm',
  minify: true,
  loader: { '.ogg': 'binary' },
  entryPoints: { stage: 'src/stage3d/main.ts' },
  outdir: 'dist',
});

await build({
  ...common,
  entryPoints: {
    'chrome-stub': 'harness/chrome-stub.ts',
    'fake-zeta': 'harness/fake-zeta.ts',
  },
  outdir: 'harness/build',
});

console.log('빌드했어요: dist/, harness/build/');
