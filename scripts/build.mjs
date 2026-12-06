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
    background: 'src/background.ts',
    popup: 'src/popup/popup.ts',
  },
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
