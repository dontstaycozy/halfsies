export type Facing = 'user' | 'environment';

export interface CameraChoice {
  deviceId?: string;
  facing?: Facing;
}
export interface Camera {
  stream: MediaStream;
  deviceId: string;
  /** Webcams, and some tablets, don't say. */
  facing?: Facing;
}

const NO_API =
  "This browser can't open the camera here. Open the link in Safari or Chrome (not inside Messenger or Instagram), and make sure the address starts with https.";
const NO_CAMERA = "Couldn't find a camera on this device.";
const REASONS: Record<string, string> = {
  NotAllowedError:
    "The booth needs your camera. Allow camera access for this site in your browser, then try again. If you're inside Messenger or Instagram, open the link in Safari or Chrome instead.",
  NotReadableError: 'Another app is using your camera. Close it, then try again.',
};

/**
 * Opens the camera, never the microphone. A camera that was asked for by name or direction has
 * to be that one: as a mere preference it can lose to another with a better resolution. If it
 * no longer exists, any camera will do. Errors are ready to show.
 */
export async function openCamera({ deviceId, facing }: CameraChoice = {}): Promise<Camera> {
  const which: MediaTrackConstraints = deviceId
    ? { deviceId: { exact: deviceId } }
    : { facingMode: facing ? { exact: facing } : 'user' };
  if (!navigator.mediaDevices?.getUserMedia) throw new Error(NO_API);
  try {
    const stream = await navigator.mediaDevices.getUserMedia({
      audio: false,
      video: { width: { ideal: 1280 }, height: { ideal: 960 }, ...which },
    });
    const [track] = stream.getVideoTracks();
    const settings = track.getSettings();
    return { stream, deviceId: settings.deviceId ?? '', facing: facingOf(settings.facingMode, track.label) };
  } catch (error) {
    const name = error instanceof Error ? error.name : '';
    if ((deviceId || facing) && (name === 'OverconstrainedError' || name === 'NotFoundError')) return openCamera();
    throw new Error(REASONS[name] ?? NO_CAMERA, { cause: error });
  }
}

/** Not every phone browser reports the direction, but the camera's name often gives it away. */
function facingOf(mode: string | undefined, label: string): Facing | undefined {
  if (mode === 'user' || mode === 'environment') return mode;
  if (/\b(back|rear)\b/i.test(label)) return 'environment';
  return /\bfront\b/i.test(label) ? 'user' : undefined;
}

export interface CameraInfo {
  id: string;
  label: string;
}

/** Browsers only give names after camera access is allowed, so call this once a camera is open. */
export async function listCameras(): Promise<CameraInfo[]> {
  const devices = await navigator.mediaDevices.enumerateDevices();
  return devices
    .filter((device) => device.kind === 'videoinput' && device.deviceId)
    .map((device, i) => ({ id: device.deviceId, label: device.label || `Camera ${i + 1}` }));
}
