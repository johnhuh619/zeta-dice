// 릴리즈에 올릴 압축 파일을 만듭니다. dist의 내용을 zeta-dice 폴더 하나에 담아 artifacts/zeta-dice.zip으로 묶습니다.
// 저장소 루트에서: npm run package   (빌드를 먼저 돌린 뒤 묶습니다)
// 받는 사람은 압축을 풀고 chrome://extensions의 "압축해제된 확장 프로그램을 로드합니다"로 zeta-dice 폴더를 고르면 됩니다.
// 폴더 하나로 감싸 두어, 어떤 압축 도구로 풀어도 고를 폴더가 같습니다.
import { cpSync, mkdirSync, mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { join, resolve } from 'node:path';
import { tmpdir } from 'node:os';

const out = resolve('artifacts/zeta-dice.zip');
const { version } = JSON.parse(readFileSync('dist/manifest.json', 'utf8'));
const work = mkdtempSync(join(tmpdir(), 'zeta-dice-zip-'));
try {
  cpSync('dist', join(work, 'zeta-dice'), { recursive: true });
  mkdirSync('artifacts', { recursive: true });
  rmSync(out, { force: true });
  execFileSync('zip', ['-qrX', out, 'zeta-dice', '-x', '*.DS_Store'], { cwd: work });
  console.log('만들었어요: ' + out + ' (익스텐션 버전 ' + version + ')');
} finally {
  rmSync(work, { recursive: true, force: true });
}
