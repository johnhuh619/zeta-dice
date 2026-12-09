/** 화면에 쓰는 SVG 아이콘입니다. 이모지는 아이콘으로 쓰지 않습니다. */

type Point = [number, number];

function polygon(sides: number, radius: number, cx: number, cy: number): Point[] {
  return Array.from({ length: sides }, (_, i) => {
    const angle = ((-90 + (360 / sides) * i) * Math.PI) / 180;
    return [cx + radius * Math.cos(angle), cy + radius * Math.sin(angle)];
  });
}

const points = (ps: Point[]) => ps.map(([x, y]) => `${x.toFixed(2)},${y.toFixed(2)}`).join(' ');

/**
 * 12면체를 비스듬히 위에서 본 모양: 바깥 윤곽(10각형), 위쪽에 놓인 윗면 5각형, 윗면에서 아래로 내려가는 두 모서리.
 * 가운데 5각형에서 다섯 선이 고르게 뻗으면 축구공처럼 보여서, 윗면을 위로 올리고 아래의 두 선만 그립니다.
 */
export function diceIcon(): string {
  const outer = polygon(10, 10, 12, 12);
  const top = polygon(5, 5.4, 12, 10.4);
  // 윗면의 아래 두 꼭짓점과 그 아래 윤곽의 꼭짓점을 잇습니다.
  const edges: [number, number][] = [[2, 4], [3, 6]];
  const spokes = edges
    .map(([from, to]) => {
      const [x, y] = top[from] as Point;
      const [ox, oy] = outer[to] as Point;
      return `M${x.toFixed(2)} ${y.toFixed(2)}L${ox.toFixed(2)} ${oy.toFixed(2)}`;
    })
    .join('');
  return (
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" ' +
    'stroke-linejoin="round" stroke-linecap="round" aria-hidden="true">' +
    `<polygon points="${points(outer)}"/><polygon points="${points(top)}"/><path d="${spokes}"/></svg>`
  );
}

/** 결과 화면의 큰 주사위 면(5각형). 색은 currentColor를 따릅니다. */
export function dieFace(): string {
  return (
    '<svg viewBox="0 0 64 64" aria-hidden="true">' +
    `<polygon points="${points(polygon(5, 28, 32, 34))}" fill="currentColor" ` +
    'stroke="currentColor" stroke-width="6" stroke-linejoin="round"/></svg>'
  );
}

/** 운 하나를 나타내는 작은 5각형. filled가 거짓이면 테두리만 그립니다. */
export function luckPip(filled: boolean): string {
  return (
    '<svg class="pip" viewBox="0 0 12 12" aria-hidden="true">' +
    `<polygon points="${points(polygon(5, 4.6, 6, 6.4))}" ` +
    `fill="${filled ? 'currentColor' : 'none'}" stroke="currentColor" stroke-width="1.2" stroke-linejoin="round"/></svg>`
  );
}

export function closeIcon(): string {
  return (
    '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.6" ' +
    'stroke-linecap="round" aria-hidden="true"><path d="M4 4l8 8M12 4l-8 8"/></svg>'
  );
}
