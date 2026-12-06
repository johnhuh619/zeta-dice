import { findComposer, findSendButton, findTextarea } from '../zeta/selectors';

/** 프레임에서 계산된 스타일을 읽지 못할 때 쓰는 제타 근사값(PRD 6장) */
export const FALLBACK_THEME = {
  surface: '#232325',
  accent: '#5B33F0',
};

let lastAccent: string | null = null;

/** 제타 화면의 색과 글꼴을 읽어 익스텐션 요소에 CSS 변수로 넘깁니다. */
export function applyTheme(host: HTMLElement): void {
  const doc = host.ownerDocument;
  const view = doc.defaultView;
  const composer = findComposer(doc);
  const send = findSendButton(doc);
  const textarea = findTextarea(doc);
  const read = (el: Element | null, prop: 'backgroundColor' | 'fontFamily') =>
    el && view ? view.getComputedStyle(el)[prop] : '';

  // 전송 버튼은 입력창이 비어 있으면 회색(비활성)이므로, 활성일 때 읽은 색을 기억해 둡니다.
  if (send && !send.disabled) lastAccent = opaque(read(send, 'backgroundColor')) ?? lastAccent;

  host.style.setProperty('--zd-surface', opaque(read(composer, 'backgroundColor')) ?? FALLBACK_THEME.surface);
  host.style.setProperty('--zd-accent', lastAccent ?? FALLBACK_THEME.accent);
  const font = read(textarea, 'fontFamily');
  if (font) host.style.setProperty('--zd-font', font);
}

/** 투명하거나 반투명한 색은 패널 배경으로 쓸 수 없으므로 버립니다. */
export function opaque(color: string): string | null {
  const value = color.trim();
  if (!value || value === 'transparent') return null;
  const rgba = /^rgba\(([^)]+)\)$/.exec(value);
  const alphaText = rgba ? rgba[1]?.split(',')[3] : /\/\s*([\d.]+%?)\s*\)$/.exec(value)?.[1];
  if (alphaText === undefined) return value;
  const alpha = alphaText.trim().endsWith('%')
    ? Number.parseFloat(alphaText) / 100
    : Number.parseFloat(alphaText);
  return alpha >= 0.95 ? value : null;
}
