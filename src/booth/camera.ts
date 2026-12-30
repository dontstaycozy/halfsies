import { isDelivering, listCameras, openAnyCamera, openCamera, type Camera, type CameraChoice } from '@/lib/media/camera';
import { savedCamera } from './memory';
import { getVideo } from './shooting';
import { getBooth, mySide, say, setBooth } from './store';
import { replaceVideoTrack, send } from './transport';

/** How long a camera gets to show a new picture after you come back to the page. */
const WAKE_UP_MS = 1500;
const RECOVER_TRIES = 3;
const RECOVER_PAUSE_MS = 1000;

const stopTracks = (stream: MediaStream | null) => stream?.getTracks().forEach((track) => track.stop());

const isLive = (stream: MediaStream | null) => stream?.getVideoTracks()[0]?.readyState === 'live';

/** Only the selfie view is a mirror. Seen from a back camera, writing should read the right way. */
function adopt({ stream, deviceId, facing }: Camera) {
  // Only fires when something else ends it, such as the phone or a pulled plug.
  stream.getVideoTracks()[0].addEventListener('ended', recoverCamera);
  setBooth({ localStream: stream, cameraId: deviceId, facing, mirrored: facing !== 'environment' });
}

async function refreshCameras() {
  setBooth({ cameras: await listCameras().catch(() => []) });
}

/** Opens the camera unless it is already on. `stillWanted` is asked after the permission prompt. */
export async function startCamera(stillWanted: () => boolean) {
  if (isLive(getBooth().localStream)) return;
  const camera = await openAnyCamera(savedCamera.get() ?? undefined);
  if (!stillWanted()) return stopTracks(camera.stream);
  adopt(camera);
  void refreshCameras();
  navigator.mediaDevices.addEventListener('devicechange', refreshCameras);
  document.addEventListener('visibilitychange', recoverCamera);
}

export function stopCamera() {
  stopTracks(getBooth().localStream);
  setBooth({ localStream: null });
  navigator.mediaDevices?.removeEventListener('devicechange', refreshCameras);
  document.removeEventListener('visibilitychange', recoverCamera);
}

/** Puts another camera picture in place of the current one, here and on the other person's screen. */
async function swapCamera(open: () => Promise<Camera>) {
  const { localStream } = getBooth();
  setBooth({ switchingCamera: true });
  // Many phones can't have two cameras open, so the old one closes first.
  stopTracks(localStream);
  try {
    const camera = await open();
    // They left while the camera was opening.
    if (getBooth().localStream !== localStream) return stopTracks(camera.stream);
    adopt(camera);
    await replaceVideoTrack(camera.stream.getVideoTracks()[0]);
    send({ type: 'camera', mirrored: getBooth().mirrored });
  } finally {
    setBooth({ switchingCamera: false });
  }
}

async function switchTo(choice: CameraChoice) {
  const { localStream, shooting, switchingCamera, cameraId } = getBooth();
  if (!localStream || shooting || switchingCamera) return;
  try {
    await swapCamera(() =>
      openCamera(choice).catch(() => {
        say("Couldn't switch the camera.");
        return openCamera({ deviceId: cameraId });
      }),
    );
  } catch (error) {
    say((error as Error).message, 8000);
  }
}

let recovering = false;
/**
 * Phones switch the camera off when you go to another app or tab, even just to send the invite.
 * Back on the page, this opens the same camera again if its picture doesn't move by itself.
 */
async function recoverCamera() {
  const { localStream } = getBooth();
  /** False once they left the page or the booth, or changed the camera themselves. */
  const stillNeeded = () =>
    document.visibilityState === 'visible' && !getBooth().switchingCamera && getBooth().localStream === localStream;
  if (recovering || !localStream || !stillNeeded()) return;
  recovering = true;
  try {
    const video = getVideo(mySide());
    if (isLive(localStream) && (!video || (await isDelivering(video, WAKE_UP_MS)))) return;
    for (let tries = 1; stillNeeded(); tries++) {
      try {
        return await swapCamera(() => openCamera({ deviceId: getBooth().cameraId }));
      } catch (error) {
        // Another app can hold on to the camera for a moment.
        if (tries === RECOVER_TRIES) return say((error as Error).message, 8000);
        await new Promise((resolve) => setTimeout(resolve, RECOVER_PAUSE_MS));
      }
    }
  } finally {
    recovering = false;
  }
}

export function pickCamera(deviceId: string) {
  savedCamera.set(deviceId);
  return switchTo({ deviceId });
}

/** Front to back and the other way round, or simply the next camera when they don't say which is which. */
export function flipCamera() {
  const { facing, cameras, cameraId } = getBooth();
  if (facing) return switchTo({ facing: facing === 'user' ? 'environment' : 'user' });
  const next = cameras[(cameras.findIndex((camera) => camera.id === cameraId) + 1) % cameras.length];
  return switchTo({ deviceId: next?.id });
}
