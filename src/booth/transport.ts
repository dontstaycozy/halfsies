import type { DataConnection, MediaConnection } from 'peerjs';
import { parseMessage, type Message } from '@/lib/net/protocol';

/** JSON plus optional photo bytes. */
export interface Packet {
  json: string;
  bytes?: ArrayBuffer;
}

let connection: DataConnection | null = null;
let call: MediaConnection | null = null;

export const getConnection = () => connection;
export const setConnection = (next: DataConnection | null) => {
  connection = next;
};

/** The video call that runs next to the data connection. */
export const getCall = () => call;
export const setCall = (next: MediaConnection | null) => {
  call = next;
};

/** Changes the picture the other person sees without restarting the call. */
export async function replaceVideoTrack(track: MediaStreamTrack) {
  const sender = call?.peerConnection?.getSenders().find((s) => s.track?.kind === 'video');
  await sender?.replaceTrack(track);
}

export const toPacket = (message: Message, bytes?: ArrayBuffer): Packet => ({
  json: JSON.stringify(message),
  ...(bytes && { bytes }),
});

/** Reads what arrived on a connection. The message is null when it makes no sense. */
export function fromPacket(data: unknown): { message: Message | null; bytes?: ArrayBuffer } {
  const packet = data as Partial<Packet> | null;
  return { message: parseMessage(packet?.json), bytes: packet?.bytes };
}

/** Does nothing while the other person isn't connected. */
export function send(message: Message, bytes?: ArrayBuffer) {
  if (!connection?.open) return;
  try {
    void connection.send(toPacket(message, bytes));
  } catch (error) {
    console.warn('Could not send', message.type, error);
  }
}
