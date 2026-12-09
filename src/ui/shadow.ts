/**
 * 익스텐션 요소는 모두 Shadow DOM 안에 그려 제타의 스타일과 섞이지 않게 합니다.
 * 스타일은 adoptedStyleSheets로 넣습니다. 페이지의 CSP가 인라인 <style>을 막아도 적용됩니다.
 * 지원하지 않는 환경에서만 <style> 요소로 넣습니다.
 */
export function createShadowHost(doc: Document, tagName: string, css: string): HTMLElement {
  const host = doc.createElement(tagName);
  const root = host.attachShadow({ mode: 'open' });
  const SheetCtor = doc.defaultView?.CSSStyleSheet;
  try {
    if (!SheetCtor || !('adoptedStyleSheets' in root)) throw new Error('constructable stylesheet 없음');
    const sheet = new SheetCtor();
    sheet.replaceSync(css);
    root.adoptedStyleSheets = [sheet];
  } catch {
    const style = doc.createElement('style');
    style.textContent = css;
    root.append(style);
  }
  return host;
}
