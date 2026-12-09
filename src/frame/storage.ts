import { normalizeRoom, type RoomState } from '../core/room-state';
import { ENABLED_KEY, onUnlessFalse, roomKey } from '../contract/storage-keys';

/**
 * chrome.storage.local에 방마다 운, 대기 중인 판정, 굴림 기록을 저장합니다.
 * 익스텐션을 다시 불러오면 기존 콘텐츠 스크립트에서 chrome API가 끊기므로,
 * 모든 호출은 실패해도 조용히 넘어갑니다.
 * 키 이름은 contract/storage-keys.ts에 있습니다. 채팅 프레임의 다른 파일이 여기서 가져가므로 다시 내보냅니다.
 */

export { ENABLED_KEY, roomKey };

export async function loadRoom(roomId: string): Promise<RoomState> {
  try {
    const key = roomKey(roomId);
    const items = await chrome.storage.local.get(key);
    return normalizeRoom(items[key]);
  } catch {
    return normalizeRoom(null);
  }
}

export async function saveRoom(roomId: string, state: RoomState): Promise<void> {
  try {
    await chrome.storage.local.set({ [roomKey(roomId)]: state });
  } catch {
    // 저장에 실패해도 화면은 계속 동작합니다.
  }
}

export async function loadEnabled(): Promise<boolean> {
  try {
    const items = await chrome.storage.local.get(ENABLED_KEY);
    return onUnlessFalse(items[ENABLED_KEY]);
  } catch {
    return true;
  }
}

/** 저장소의 값 하나를 읽습니다. 읽지 못하면 undefined입니다. */
export async function loadValue(key: string): Promise<unknown> {
  try {
    return (await chrome.storage.local.get(key))[key];
  } catch {
    return undefined;
  }
}

export async function saveValue(key: string, value: unknown): Promise<void> {
  try {
    await chrome.storage.local.set({ [key]: value });
  } catch {
    // 저장에 실패해도 화면은 계속 동작합니다.
  }
}

export type StorageListener = (key: string, value: unknown) => void;

export function watchStorage(listener: StorageListener): void {
  try {
    chrome.storage.onChanged.addListener((changes, area) => {
      if (area !== 'local') return;
      for (const [key, change] of Object.entries(changes)) listener(key, change.newValue);
    });
  } catch {
    // chrome API가 없으면 변경을 따라가지 않습니다.
  }
}
