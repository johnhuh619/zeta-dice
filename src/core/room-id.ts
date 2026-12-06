/**
 * 바깥 페이지 주소에서 방 id를 읽습니다.
 * 예: https://zeta-ai.io/ko/rooms/abc123 → "abc123"
 * 프레임 주소의 run 값은 열 때마다 바뀌므로 방 식별자로 쓰지 않습니다.
 */
export function parseRoomId(url: string): string | null {
  let pathname: string;
  try {
    pathname = new URL(url).pathname;
  } catch {
    return null;
  }
  const match = /^(?:\/[^/]+)?\/rooms\/([^/?#]+)/.exec(pathname);
  if (!match?.[1]) return null;
  try {
    return decodeURIComponent(match[1]);
  } catch {
    return match[1];
  }
}
