import { answerById } from '../core/dice';
import { recordForMessage, type RoomState } from '../core/room-state';
import { isSavedMessageKey, listMessageItems, messageIndex } from '../zeta/selectors';
import type { FoundVerdict } from './badges';
import type { SendSource } from './ports';

/** SendTracker가 앱에 묻고 알리는 것 */
export interface SendTrackerHost {
  enabled(): boolean;
  room(): RoomState;
  /** 지문을 붙이는 중이면 참입니다. 그동안에는 보조 신호로 보냄을 판단하지 않습니다. */
  busy(): boolean;
  /** 대기 중인 판정이 보내졌습니다. 말풍선의 키를 이미 알면 함께 줍니다. */
  sent(rollId: string, messageKey: string | null): void;
  /** 보낸 뒤 키를 기다리던 굴림의 말풍선이 저장된 키로 나타났습니다. */
  keyed(rollId: string, messageKey: string): void;
}

/**
 * 전송 확인을 한곳에서 맡습니다.
 * 기본 신호는 "지문이 든 채로 보냈고 곧 입력창이 비었다"입니다(SendSource, 실제로는 send-watch.ts).
 * 보조 신호는 "굴린 시점보다 큰 data-index의 내 말풍선에 그 지문이 나타났다"입니다(follow).
 * 보낸 뒤에는 그 말풍선의 저장된 data-key가 나타나기를 기다렸다가 굴림 기록과 잇게 알립니다.
 */
export class SendTracker {
  private maxSeenIndex = -1;
  /** 전송은 확인했지만 아직 말풍선(data-key)과 잇지 못한 굴림 */
  private awaiting: { rollId: string; verdict: string; afterIndex: number } | null = null;

  constructor(
    private readonly doc: Document,
    sends: SendSource,
    private readonly host: SendTrackerHost,
  ) {
    sends.onVerdictSent(
      () => {
        const pending = host.room().pending;
        if (!host.enabled() || !pending) return null;
        return { rollId: pending.id, verdict: answerById(pending.answerId).verdict };
      },
      (rollId) => host.sent(rollId, null),
    );
  }

  /** 방이 바뀌었습니다. 지난 방의 말풍선 번호와 기다리던 키를 잊습니다. */
  reset(): void {
    this.maxSeenIndex = -1;
    this.awaiting = null;
  }

  /** 지금까지 본 말풍선 번호 가운데 가장 큰 것. 굴린 시점(afterIndex)으로 적습니다. */
  maxIndex(): number {
    return listMessageItems(this.doc).reduce((max, item) => Math.max(max, messageIndex(item)), this.maxSeenIndex);
  }

  /** 보냄은 확인했지만 말풍선의 저장된 키를 아직 모릅니다. 나타나면 keyed로 알립니다. */
  awaitKey(rollId: string, verdict: string, afterIndex: number): void {
    this.awaiting = { rollId, verdict, afterIndex };
  }

  /**
   * 보조 신호: 굴린 시점보다 큰 data-index를 가진 내 말풍선에 그 지문이 나타났다면 전송된 것으로 봅니다.
   * 이미 다른 굴림과 이어진 말풍선은 지난 판정이므로 셈하지 않습니다.
   * 같은 지문을 여러 답이 함께 쓰므로 답이 아닌 지문 글자를 견줍니다.
   * 전송을 확인한 뒤에는 그 말풍선의 data-key를 굴림 기록에 잇게 알립니다.
   */
  follow(found: FoundVerdict[]): void {
    this.maxSeenIndex = this.maxIndex();
    const isFresh = (f: FoundVerdict, verdict: string, afterIndex: number) =>
      f.verdict === verdict && f.index > afterIndex && !recordForMessage(this.host.room(), f.key);

    const pending = this.host.room().pending;
    if (pending && !this.host.busy()) {
      const verdict = answerById(pending.answerId).verdict;
      const hit = found.find((f) => isFresh(f, verdict, pending.afterIndex));
      if (hit) this.host.sent(pending.id, hit.key);
    }
    const sent = this.awaiting;
    if (sent) {
      const hit = found.find((f) => isFresh(f, sent.verdict, sent.afterIndex) && isSavedMessageKey(f.key));
      if (hit) {
        this.awaiting = null;
        this.host.keyed(sent.rollId, hit.key);
      }
    }
  }
}
