// 녹화 스크립트(record-demo, record-compare)가 같이 쓰는 화면 받기 도우미입니다.
// Playwright의 recordVideo는 영상의 앞부분이 실제보다 늦게 시작해(굴림 화면이 무거우면 4초 넘게) 스크립트가 잰 시각과 맞지 않습니다.
// 그래서 CDP screencast로 프레임을 받고, 프레임마다 찍힌 시각대로 이어 고정 fps 영상을 짓습니다.
// 프레임의 시각은 1970년부터 잰 ms라 스크립트의 Date.now()와 바로 견줄 수 있습니다.
import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, rmSync, writeFileSync } from 'node:fs';

/** FFMPEG 환경 변수, 없으면 /opt/homebrew/bin/ffmpeg, 그것도 없으면 PATH의 ffmpeg */
export const FFMPEG = process.env.FFMPEG || (existsSync('/opt/homebrew/bin/ffmpeg') ? '/opt/homebrew/bin/ffmpeg' : 'ffmpeg');

/** ffmpeg를 조용히 돌립니다(오류만 보입니다). */
export const ffmpeg = (...args) => execFileSync(FFMPEG, ['-loglevel', 'error', '-y', ...args], { stdio: ['ignore', 'inherit', 'inherit'] });

/**
 * 페이지의 화면을 받기 시작합니다. 돌려주는 frames에는 { at(ms), data(jpeg base64) }가 쌓입니다.
 * stop()으로 그만 받습니다. 페이지를 열기(goto) 전에 부르면 첫 화면부터 받습니다.
 */
export async function startScreencast(context, page, { width, height, quality = 92 } = {}) {
  const frames = [];
  const cdp = await context.newCDPSession(page);
  cdp.on('Page.screencastFrame', ({ data, metadata, sessionId }) => {
    frames.push({ at: metadata.timestamp * 1000, data });
    void cdp.send('Page.screencastFrameAck', { sessionId }).catch(() => {});
  });
  await cdp.send('Page.startScreencast', { format: 'jpeg', quality, maxWidth: width, maxHeight: height, everyNthFrame: 1 });
  return { frames, stop: () => cdp.send('Page.stopScreencast').catch(() => {}) };
}

/**
 * 받은 프레임을 찍힌 시각대로 이어 fps 고정의 mp4(out)로 짓습니다. 영상의 0초는 첫 프레임이고, 마지막 프레임은 endAt(ms)까지 둡니다.
 * 낱장은 workDir에 잠시 쓰고 지웁니다. 첫 프레임의 시각(ms)을 돌려주므로, 적어 둔 시각에서 빼면 영상 안의 시각이 됩니다.
 */
export function encodeFrames(frames, { endAt, out, workDir, width, height, fps = 30, crf = 12 }) {
  if (!frames.length) throw new Error('받은 프레임이 없어요');
  rmSync(workDir, { recursive: true, force: true });
  mkdirSync(workDir, { recursive: true });
  const zero = frames[0].at;
  const sec = (ms) => (ms - zero) / 1000;
  const name = (i) => String(i).padStart(5, '0') + '.jpg';
  const lines = [];
  frames.forEach((f, i) => {
    writeFileSync(workDir + '/' + name(i), Buffer.from(f.data, 'base64'));
    const next = i + 1 < frames.length ? sec(frames[i + 1].at) : Math.max(sec(endAt ?? f.at), sec(f.at) + 0.1);
    lines.push("file '" + name(i) + "'", 'duration ' + Math.max(0.001, next - sec(f.at)).toFixed(4));
  });
  // concat은 마지막 줄의 duration을 쓰려면 같은 파일을 한 번 더 적어야 합니다.
  lines.push("file '" + name(frames.length - 1) + "'");
  writeFileSync(workDir + '/list.txt', lines.join('\n') + '\n');
  ffmpeg('-f', 'concat', '-safe', '0', '-i', workDir + '/list.txt', '-vf', 'fps=' + fps + ',scale=' + width + ':' + height + ',format=yuv420p', '-an', '-c:v', 'libx264', '-crf', String(crf), '-preset', 'medium', out);
  rmSync(workDir, { recursive: true, force: true });
  return zero;
}
