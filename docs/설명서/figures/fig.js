// 설명서 그림의 공용 도우미. 각 그림의 html이 <script type="module">로 가져다 씁니다.
// 자료 json은 같은 폴더의 data/에서 읽으므로, 파일을 직접 열지 말고 정적 서버로 엽니다
// (scripts/docs-figures.mjs가 서버를 띄워 찍습니다).

export async function loadJSON(name) {
  const res = await fetch(new URL('./data/' + name, import.meta.url));
  if (!res.ok) throw new Error(name + ' 읽기 실패: ' + res.status);
  return res.json();
}

/** 요소 만들기: h('div', {class: 'x', style: 'width:3px'}, '글', h(...)) */
export function h(tag, attrs = {}, ...children) {
  const svgTags = new Set(['svg', 'path', 'line', 'rect', 'circle', 'g', 'text', 'polyline', 'polygon', 'defs', 'marker']);
  const el = svgTags.has(tag) ? document.createElementNS('http://www.w3.org/2000/svg', tag) : document.createElement(tag);
  for (const [k, v] of Object.entries(attrs || {})) {
    if (v === false || v == null) continue;
    if (k === 'html') el.innerHTML = v;
    else el.setAttribute(k, v === true ? '' : String(v));
  }
  for (const c of children.flat()) {
    if (c == null || c === false) continue;
    el.append(c instanceof Node ? c : document.createTextNode(String(c)));
  }
  return el;
}

export function pct(n, d, digits = 1) {
  return (100 * n / d).toFixed(digits);
}

/**
 * 두 요소 사이에 곧은 화살표를 그립니다. 가로나 세로로 꺾이는 길(points)을 직접 줄 수도 있습니다.
 * from, to: {el, side: 'left'|'right'|'top'|'bottom', at: 0~1}
 */
export function anchor(host, { el, side, at = 0.5 }) {
  const hr = host.getBoundingClientRect();
  const r = el.getBoundingClientRect();
  const x0 = r.left - hr.left, y0 = r.top - hr.top;
  if (side === 'left') return [x0, y0 + r.height * at];
  if (side === 'right') return [x0 + r.width, y0 + r.height * at];
  if (side === 'top') return [x0 + r.width * at, y0];
  return [x0 + r.width * at, y0 + r.height];
}

export function arrowLayer(host) {
  const svg = h('svg', { class: 'arrows', width: host.scrollWidth, height: host.scrollHeight });
  const defs = h('defs');
  for (const [id, color] of Object.entries({ ink: '#474d5c', me: '#6b4fe0', gold: '#a87a17', red: '#d2475f', mute: '#9aa0ad', teal: '#2fa894' })) {
    defs.append(h('marker', { id: 'ah-' + id, viewBox: '0 0 10 10', refX: 8.5, refY: 5, markerWidth: 7, markerHeight: 7, orient: 'auto-start-reverse' },
      h('path', { d: 'M0,0 L10,5 L0,10 z', fill: color })));
  }
  svg.append(defs);
  host.append(svg);
  return {
    svg,
    path(points, { color = 'ink', width = 2.2, dash = null } = {}) {
      const stroke = { ink: '#474d5c', me: '#6b4fe0', gold: '#a87a17', red: '#d2475f', mute: '#9aa0ad', teal: '#2fa894' }[color];
      const d = points.map((p, i) => (i ? 'L' : 'M') + p[0].toFixed(1) + ',' + p[1].toFixed(1)).join(' ');
      svg.append(h('path', { d, fill: 'none', stroke, 'stroke-width': width, 'stroke-linejoin': 'round', 'stroke-dasharray': dash, 'marker-end': 'url(#ah-' + color + ')' }));
    },
  };
}

/** 찍는 스크립트가 기다리는 신호 */
export async function ready() {
  await document.fonts.ready;
  window.__figReady = true;
}

export function fail(err) {
  document.body.prepend(h('pre', { style: 'color:#d2475f;font-size:16px;padding:20px;white-space:pre-wrap' }, String(err && err.stack || err)));
  window.__figError = String(err && err.message || err);
  window.__figReady = true;
}

