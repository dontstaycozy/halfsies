import { listCameras, openCamera, type Camera, type CameraChoice } from '@/lib/media/camera';
import { savedCamera } from './memory';
import { getBooth, say, setBooth } from './store';
import { replaceVideoTrack, send } from './transport';

const stopTracks = (stream: MediaStream | null) => stream?.getTracks().forEach((track) => track.stop());

const isLive = (stream: MediaStream | null) => stream?.getVideoTracks()[0]?.readyState === 'live';

/** Only the selfie view is a mirror. Seen from a back camera, writing should read the right way. */
const adopt = ({ stream, deviceId, facing }: Camera) =>
  setBooth({ localStream: stream, cameraId: deviceId, facing, mirrored: facing !== 'environment' });

async function refreshCameras() {
  setBooth({ cameras: await listCameras().catch(() => []) });
}

/** Opens the camera unless it is already on. `stillWanted` is asked after the permission prompt. */
export async function startCamera(stillWanted: () => boolean) {
  if (isLive(getBooth().localStream)) return;
  const camera = await openCamera({ deviceId: savedCamera.get() ?? undefined });
  if (!stillWanted()) return stopTracks(camera.stream);
  adopt(camera);
  void refreshCameras();
  navigator.mediaDevices.addEventListener('devicechange', refreshCameras);
}

export function stopCamera() {
  stopTracks(getBooth().localStream);
  setBooth({ localStream: null });
  navigator.mediaDevices?.removeEventListener('devicechange', refreshCameras);
}

async function switchTo(choice: CameraChoice) {
  const { localStream, shooting, switchingCamera, cameraId } = getBooth();
  if (!localStream || shooting || switchingCamera) return;
  setBooth({ switchingCamera: true });
  // Many phones can't have two cameras open, so the old one closes first.
  stopTracks(localStream);
  try {
    const camera = await openCamera(choice).catch(() => {
      say("Couldn't switch the camera.");
      return openCamera({ deviceId: cameraId });
    });
    // They left while the camera was opening.
    if (getBooth().localStream !== localStream) return stopTracks(camera.stream);
    adopt(camera);
    await replaceVideoTrack(camera.stream.getVideoTracks()[0]);
    send({ type: 'camera', mirrored: getBooth().mirrored });
  } catch (error) {
    say((error as Error).message, 8000);
  } finally {
    setBooth({ switchingCamera: false });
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
