import { useState, type FormEvent } from 'react';
import { createRoom, joinRoom } from '@/booth/connection';
import { hostedCode, savedName } from '@/booth/memory';
import { useBooth } from '@/booth/store';
import { Button, TextField } from '@/components/atoms';
import { useInviteCode } from '@/hooks/useInviteCode';
import styles from './LobbyForm.module.css';

export function LobbyForm() {
  const invite = useInviteCode();
  const busy = useBooth((s) => s.busy);
  const error = useBooth((s) => s.lobbyError);
  const [name, setName] = useState(savedName.get);
  const [typedCode, setTypedCode] = useState<string | null>(null);
  const [reopen] = useState(hostedCode.get);
  const code = typedCode ?? invite ?? '';

  const join = (event: FormEvent) => {
    event.preventDefault();
    void joinRoom(code, name);
  };
  const open = (
    <div>
      <Button primary={!invite} disabled={busy} onClick={() => void createRoom(name)}>
        {reopen ? `Reopen booth ${reopen}` : 'Open a booth'}
      </Button>
    </div>
  );

  return (
    <div className={styles.lobby}>
      <h1>Halfsies</h1>
      <p className={styles.lead}>
        {invite
          ? "You're invited! Add your name and join. The camera turns on when you do."
          : 'A four-cut photobooth for two people in two places. Your half, their half, one strip.'}
      </p>
      <TextField label="Your name" value={name} onChange={setName} maxLength={14} autoComplete="given-name" />
      {!invite && open}
      <form className={styles.join} onSubmit={join}>
        <TextField
          code
          label={invite ? 'Your invite code' : 'Got an invite code?'}
          value={code}
          onChange={setTypedCode}
          maxLength={8}
          autoComplete="off"
          autoCapitalize="characters"
          spellCheck={false}
          placeholder="ABC234"
        />
        <Button type="submit" primary={!!invite} disabled={busy}>
          Join
        </Button>
      </form>
      {error && (
        <p className={styles.error} role="alert">
          {error}
        </p>
      )}
      <p className={styles.fine}>
        Camera only, no microphone. Pictures go to the other person encrypted, and this site doesn't keep them.
      </p>
      {invite && open}
    </div>
  );
}
