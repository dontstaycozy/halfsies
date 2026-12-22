import { useSyncExternalStore } from 'react';
import { inviteCodeFromUrl } from '@/lib/net/roomCode';

const subscribe = (onChange: () => void) => {
  addEventListener('hashchange', onChange);
  return () => removeEventListener('hashchange', onChange);
};

/** The code in an invite link like `https://site/#ABC234`. */
export const useInviteCode = () => useSyncExternalStore(subscribe, inviteCodeFromUrl);
