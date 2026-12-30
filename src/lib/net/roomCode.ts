// No 0/O, 1/I/L: codes get read out loud and typed on phones.
const ALPHABET = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';
export const CODE_LENGTH = 6;

export function newRoomCode(): string {
  const numbers = crypto.getRandomValues(new Uint32Array(CODE_LENGTH));
  return Array.from(numbers, (n) => ALPHABET[n % ALPHABET.length]).join('');
}

/** Cleans up what someone typed or pasted. Returns null when it can't be a code. */
export function parseRoomCode(input: string): string | null {
  const code = input.toUpperCase().replace(/[^A-Z0-9]/g, '');
  return code.length === CODE_LENGTH ? code : null;
}

/** The code sits after the #, so it is never sent to the web server or its logs. */
export const inviteLink = (code: string) => `${location.origin}${location.pathname}#${code}`;

/** Every part gets its own line, so it stays readable in any chat app. */
export const inviteMessage = (code: string, link: string) =>
  [
    'Meet me in the photobooth!',
    '',
    'Tap to join:',
    link,
    '',
    `Or enter this code on the site: ${code}`,
    '',
    "If the camera doesn't open, use Safari or Chrome.",
  ].join('\n');

export const inviteCodeFromUrl = () => parseRoomCode(location.hash.slice(1));
