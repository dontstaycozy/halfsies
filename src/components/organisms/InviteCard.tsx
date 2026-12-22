import { useState } from 'react';
import { sendInvite } from '@/booth/connection';
import { useBooth } from '@/booth/store';
import { Button, QrCode } from '@/components/atoms';
import { Dialog, WaitingCard } from '@/components/molecules';
import { inviteLink } from '@/lib/net/roomCode';
import type { Side } from '@/lib/strip/types';
import styles from './InviteCard.module.css';

/** The code, and the two ways to pass it on. */
export function InviteCard({ side, text }: { side: Side; text: string }) {
  const code = useBooth((s) => s.code);
  const [showQr, setShowQr] = useState(false);
  const close = () => setShowQr(false);
  return (
    <>
      <WaitingCard side={side} text={text} code={code}>
        <Button small onClick={() => void sendInvite()}>
          Send the invite
        </Button>
        <Button small onClick={() => setShowQr(true)}>
          Show QR code
        </Button>
      </WaitingCard>
      <Dialog
        open={showQr}
        title="Scan to join"
        onClose={close}
        actions={
          <Button primary onClick={close}>
            Done
          </Button>
        }
      >
        <QrCode text={inviteLink(code)} label={`QR code for booth ${code}`} />
        <p className={styles.hint}>Point a phone camera at it. The code is {code}.</p>
      </Dialog>
    </>
  );
}
