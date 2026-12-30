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
  NotReadableError:
    "Your camera won't start. Something else may be using it, such as a video call or another tab with this site. Close it, then try again.",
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

/**
 * For entering a booth. The browser's first choice can be a camera that is busy or a virtual one
 * that isn't running, so when it won't start, any other camera that does is better than none.
 */
export async function openAnyCamera(preferredId?: string): Promise<Camera> {
  try {
    return await openCamera({ deviceId: preferredId });
  } catch (error) {
    const name = ((error as Error).cause as Error | undefined)?.name;
    if (name !== 'NotReadableError' && name !== 'AbortError') throw error;
    for (const { id } of await listCameras().catch(() => [])) {
      if (id === preferredId) continue;
      try {
        return await openCamera({ deviceId: id });
      } catch {
        // On to the next one.
      }
    }
    throw error;
  }
}

/**
 * Whether new pictures are really arriving. After a trip to another app a phone's camera can
 * say it is on while the picture stands still, so its own word isn't enough.
 */
export function isDelivering(video: HTMLVideoElement, withinMs: number): Promise<boolean> {
  return new Promise((resolve) => {
    const [track] = (video.srcObject as MediaStream | null)?.getVideoTracks() ?? [];
    if (track?.readyState !== 'live') return resolve(false);
    const watchable = 'requestVideoFrameCallback' in video;
    const timer = setTimeout(() => resolve(!watchable && !track.muted), withinMs);
    if (!watchable) return;
    // The first frame can be the old one shown again.
    let frames = 0;
    const onFrame = () => {
      if (++frames < 3) return void video.requestVideoFrameCallback(onFrame);
      clearTimeout(timer);
      resolve(true);
    };
    video.requestVideoFrameCallback(onFrame);
  });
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
