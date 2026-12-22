import { useState } from 'react';
import { leaveRoom } from '@/booth/connection';
import { saveStrip } from '@/booth/saving';
import { hasPhotos, setBooth, useBooth } from '@/booth/store';
import { Button, Row } from '@/components/atoms';
import { Dialog } from '@/components/molecules';

/** The way back and the way out. */
export function RoomBar() {
  const editing = useBooth((s) => s.view === 'edit');
  const connected = useBooth((s) => s.connected);
  const shooting = useBooth((s) => s.shooting);
  const unsaved = useBooth((s) => !s.saved && hasPhotos(s.shots));
  const [asking, setAsking] = useState(false);
  const close = () => setAsking(false);
  return (
    <>
      <Row align={editing ? 'between' : 'end'}>
        {editing && <Button onClick={() => setBooth({ view: 'booth' })}>Back to the booth</Button>}
        <Button onClick={() => (unsaved || connected ? setAsking(true) : leaveRoom())}>Leave</Button>
      </Row>
      <Dialog
        open={asking}
        title="Leave the booth?"
        onClose={close}
        actions={
          <>
            <Button primary onClick={close}>
              Stay
            </Button>
            {unsaved && !shooting && (
              <Button
                onClick={() => {
                  close();
                  void saveStrip('strip');
                }}
              >
                Save the strip first
              </Button>
            )}
            <Button onClick={leaveRoom}>Leave</Button>
          </>
        }
      >
        <p>
          {unsaved
            ? "Your strip isn't saved yet. It will be gone once you leave."
            : 'You can join again later with a new invite.'}
        </p>
      </Dialog>
    </>
  );
}
