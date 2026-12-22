import type { PeerOptions } from 'peerjs';

const env = import.meta.env;

/**
 * Empty means the free public PeerJS service: it introduces the two browsers, and passes the
 * encrypted video along when their networks can't connect directly. No account, nothing to pay.
 */
export function getPeerOptions(): PeerOptions {
  if (!env.VITE_PEER_HOST) return {};
  return {
    host: env.VITE_PEER_HOST,
    port: Number(env.VITE_PEER_PORT ?? 443),
    path: env.VITE_PEER_PATH ?? '/',
    secure: env.VITE_PEER_SECURE !== 'false',
  };
}
