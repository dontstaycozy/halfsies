/** Small bits kept in the browser. Private modes can refuse storage, so every access is guarded. */
function read(storage: () => Storage, key: string): string | null {
  try {
    return storage().getItem(key);
  } catch {
    return null;
  }
}
function write(storage: () => Storage, key: string, value: string | null) {
  try {
    if (value === null) storage().removeItem(key);
    else storage().setItem(key, value);
  } catch {
    // Nothing depends on this being kept.
  }
}
const device = () => localStorage;
const tab = () => sessionStorage;

export const savedName = {
  get: () => read(device, 'halfsies-name') ?? '',
  set: (name: string) => write(device, 'halfsies-name', name),
};

/** The webcam someone picked, for the next visit. */
export const savedCamera = {
  get: () => read(device, 'halfsies-camera'),
  set: (id: string) => write(device, 'halfsies-camera', id),
};

/** The booth this tab is hosting, so a reload can reopen it under the code that was already sent. */
export const hostedCode = {
  get: () => read(tab, 'halfsies-hosting'),
  set: (code: string | null) => write(tab, 'halfsies-hosting', code),
};

/** The guest the host let in, who can come back after a drop or a reload without asking again. */
export const admittedGuest = {
  get: () => read(tab, 'halfsies-admitted'),
  set: (token: string | null) => write(tab, 'halfsies-admitted', token),
};

/** Lets the host tell a guest who reloaded apart from a third person. */
export function guestToken(): string {
  let token = read(tab, 'halfsies-guest');
  if (!token) {
    token = Array.from(crypto.getRandomValues(new Uint32Array(4)), (n) => n.toString(36)).join('');
    write(tab, 'halfsies-guest', token);
  }
  return token;
}
