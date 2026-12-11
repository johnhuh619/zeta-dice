import { cryptoRandomUint32, type RandomUint32 } from '../core/dice';
import type { RoomState } from '../core/room-state';
import type { ThemePickReply } from '../contract/messages';
import { ask } from '../shared/bridge';
import { findTextarea } from '../zeta/selectors';
import { askBackground, type EncounterHost } from './encounter-watch';
import { insertVerdict, removeVerdicts, type InsertResult } from './insert-verdict';
import { watchAnySend, watchSends, type PendingVerdict } from './send-watch';
import { roomKey } from '../contract/storage-keys';
import { loadRoom, loadValue, saveRoom, saveValue } from './storage';

/**
 * 프레임의 앱(DiceApp)이 바깥 세계와 닿는 자리들입니다.
 * 실제로는 chrome 저장소, 제타의 입력창, 문서의 전송 동작을 씁니다(chromePorts). 시연 모드나 테스트는 여기만 바꿔 넣으면 됩니다.
 */

/** 방마다의 상태(운, 대기 중인 판정, 기록)를 두는 곳 */
export interface RoomStore {
  load(roomId: string): Promise<RoomState>;
  save(roomId: string, state: RoomState): Promise<void>;
  /** 저장 변경 알림에서 이 방의 값을 알아보는 키 */
  key(roomId: string): string;
}

/** 방 상태 말고 다른 값(인카운터, 장면 설정, 판단 상태)을 두는 곳 */
export interface ValueStore {
  load(key: string): Promise<unknown>;
  save(key: string, value: unknown): Promise<void>;
}

/** 제타의 입력창 */
export interface Composer {
  /** 지금 입력창. 없으면 null입니다. */
  field(): HTMLTextAreaElement | null;
  /** 지문을 입력창 끝에 붙입니다. 붙이지 못하면 복사해 두고 그 결과를 돌려줍니다. */
  insert(verdict: string): Promise<InsertResult>;
  /** 입력창에 남은 지문을 걷어 냅니다. */
  removeVerdicts(): Promise<void>;
}

/** 유저가 메시지를 보낸 것을 알려 주는 곳 */
export interface SendSource {
  /** 대기 중인 지문이 든 채로 보냈을 때 그 굴림 id를 알려 줍니다(전송 확인의 기본 신호). */
  onVerdictSent(current: () => PendingVerdict | null, sent: (rollId: string) => void): void;
  /** 지문이 있든 없든 보낼 때마다 보낸 글을 알려 줍니다. */
  onAnySend(sent: (text: string) => void): void;
}

export interface FramePorts {
  random: RandomUint32;
  rooms: RoomStore;
  values: ValueStore;
  composer: Composer;
  sends: SendSource;
  /** 인카운터 판단을 백그라운드에 부탁합니다. */
  judge: EncounterHost['judge'];
  /** 방의 플롯에 맞는 테마를 백그라운드에 부탁합니다. 답이 없으면 null입니다. */
  pickTheme(plotId: string | null, faces: string[]): Promise<ThemePickReply | null>;
}

/** 백그라운드에 테마를 부탁합니다. 답이 없으면 null입니다. 던지지 않습니다. */
export async function askTheme(plotId: string | null, faces: string[]): Promise<ThemePickReply | null> {
  const reply = await ask({ type: 'theme-pick', plotId, faces });
  return reply && typeof reply === 'object' && 'ok' in reply ? reply : null;
}

/** 실제 제타 프레임에서 쓰는 포트들 */
export function chromePorts(doc: Document): FramePorts {
  return {
    random: cryptoRandomUint32,
    rooms: { load: loadRoom, save: saveRoom, key: roomKey },
    values: { load: loadValue, save: saveValue },
    composer: {
      field: () => findTextarea(doc),
      insert: (verdict) => insertVerdict(doc, verdict),
      removeVerdicts: () => removeVerdicts(doc),
    },
    sends: {
      onVerdictSent: (current, sent) => watchSends(doc, current, sent),
      onAnySend: (sent) => watchAnySend(doc, sent),
    },
    judge: askBackground,
    pickTheme: askTheme,
  };
}
