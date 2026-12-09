// 익스텐션(dist/)과 연습용 페이지(harness/build/)를 esbuild로 묶습니다.
import { build } from 'esbuild';
import { cpSync, mkdirSync, rmSync } from 'node:fs';

// 심사용 체험 키(판단 모델 jev). 팝업 인카운터 칸의 "체험용 키 쓰기"를 켰을 때만 쓰입니다(src/shared/demo-key.ts).
// 며칠 안에 만료되고 쓸 수 있는 금액도 작게 잡아 둔 키라 저장소에 그대로 둡니다.
// 바꾸려면 ZETA_DICE_DEMO_KEY=새키 npm run build, 체험용 키 없이 묶으려면 ZETA_DICE_DEMO_KEY= npm run build 입니다.
const DEMO_JEV_KEY = process.env.ZETA_DICE_DEMO_KEY ?? 'apikey_22551c7ee705a9e4171bfb107afc781f39d_0a7e36e8d19edae108cf18a3f3b27cac8f51a42b7b1e116f2a2817b202960302';

const common = {
  bundle: true,
  format: 'iife',
  target: 'chrome120',
  charset: 'utf8',
  legalComments: 'none',
  logLevel: 'warning',
  define: { __DEMO_JEV_KEY__: JSON.stringify(DEMO_JEV_KEY) },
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
