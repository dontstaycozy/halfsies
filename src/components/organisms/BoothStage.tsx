import { useCallback } from 'react';
import { rejoin } from '@/booth/connection';
import { registerVideo } from '@/booth/shooting';
import { mySide, useBooth } from '@/booth/store';
import { Button, VideoFeed } from '@/components/atoms';
import { WaitingCard } from '@/components/molecules';
import { useNow } from '@/hooks/useNow';
import { localMoment } from '@/lib/strip/date';
import type { Side } from '@/lib/strip/types';
import styles from './BoothStage.module.css';
import { InviteCard } from './InviteCard';

function Half({ side }: { side: Side }) {
  const own = useBooth((s) => mySide(s.role) === side);
  const stream = useBooth((s) => (mySide(s.role) === side ? s.localStream : s.remoteStream));
  const mirrored = useBooth((s) => (mySide(s.role) === side ? s.mirrored : s.theirMirrored));
  const onElement = useCallback((element: HTMLVideoElement | null) => registerVideo(side, element), [side]);
  return (
    <div className={styles.half}>
      {stream && <VideoFeed stream={stream} mirrored={mirrored} onElement={onElement} />}
      {!own && <Waiting side={side} />}
    </div>
  );
}

function Waiting({ side }: { side: Side }) {
  const waiting = useBooth((s) => s.waiting);
  switch (waiting) {
    case 'invite':
      return <InviteCard side={side} text="Send this code" />;
    case 'away':
      return <InviteCard side={side} text="They dropped out. Waiting for them…" />;
    case 'knocking':
      return <WaitingCard side={side} text="Knocking on the booth…" />;
    case 'asking':
      return <WaitingCard side={side} text="Waiting for them to let you in…" />;
    case 'reconnecting':
      return <WaitingCard side={side} text="Connection dropped. Reconnecting…" />;
    case 'closed':
      return <WaitingCard side={side} text="They closed the booth" />;
    case 'lost':
      return (
        <WaitingCard side={side} text="Couldn't reconnect">
          <Button small onClick={rejoin}>
            Try again
          </Button>
        </WaitingCard>
      );
    case null:
      return null;
  }
}

function NameTag({ side }: { side: Side }) {
  const own = useBooth((s) => mySide(s.role) === side);
  const person = useBooth((s) => (mySide(s.role) === side ? s.me : s.them));
  const now = useNow(5000);
  if (!person) return <span />;
  return (
    <span>
      {person.name || (own ? 'You' : 'Your person')}, {localMoment(now, person.zone).time}
    </span>
  );
}

/** Both cameras side by side, with the countdown and flash on top. */
export function BoothStage() {
  const count = useBooth((s) => s.count);
  const flashes = useBooth((s) => s.flashes);
  return (
    <section className={styles.stage} aria-label="Live booth">
      <div className={styles.halves}>
        <Half side="L" />
        <Half side="R" />
        <div className={styles.counter} aria-live="assertive">
          {count !== null && <div className={styles.count}>{count}</div>}
        </div>
        {flashes > 0 && <div key={flashes} className={styles.flash} />}
      </div>
      <div className={styles.tags}>
        <NameTag side="L" />
        <NameTag side="R" />
      </div>
    </section>
  );
}
