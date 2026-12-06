// 툴바 아이콘 PNG(public/icons)를 그립니다. 주사위 버튼과 같은 12면체 모양입니다.
// 한 번 만들어 저장소에 넣어 두었으므로, 모양을 바꿀 때만 다시 실행하면 됩니다.
import { mkdirSync } from 'node:fs';
import { launch } from './browser.mjs';

const sizes = [16, 32, 48, 128];
const polygon = (n, r, cx, cy) =>
  Array.from({ length: n }, (_, i) => {
    const a = ((-90 + (360 / n) * i) * Math.PI) / 180;
    return [cx + r * Math.cos(a), cy + r * Math.sin(a)];
  });
const pts = (ps) => ps.map(([x, y]) => `${x.toFixed(2)},${y.toFixed(2)}`).join(' ');
const outer = polygon(10, 9.6, 12, 12);
const inner = polygon(5, 4.8, 12, 12);
const spokes = inner.map(([x, y], i) => `M${x} ${y}L${outer[i * 2][0]} ${outer[i * 2][1]}`).join('');
const svg = (stroke) =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="${stroke}" stroke-linejoin="round" stroke-linecap="round">` +
  `<polygon points="${pts(outer)}" fill="#5B33F0"/><polygon points="${pts(inner)}"/><path d="${spokes}"/></svg>`;

mkdirSync('public/icons', { recursive: true });
const browser = await launch();
const page = await browser.newPage();
for (const size of sizes) {
  const stroke = size <= 16 ? 2 : size <= 32 ? 1.7 : 1.4;
  await page.setViewportSize({ width: size, height: size });
  await page.setContent(
    `<html><body style="margin:0;background:transparent">` +
      `<div style="width:${size}px;height:${size}px">${svg(stroke).replace('<svg ', `<svg width="${size}" height="${size}" `)}</div></body></html>`,
  );
  await page.screenshot({ path: `public/icons/icon-${size}.png`, omitBackground: true });
}
await browser.close();
console.log('아이콘을 그렸어요:', sizes.map((s) => `icon-${s}.png`).join(', '));
