import { flipCamera, pickCamera } from '@/booth/camera';
import { useBooth } from '@/booth/store';
import { Button, SelectField } from '@/components/atoms';
import { useMediaQuery } from '@/hooks/useMediaQuery';

/**
 * Phones flip between front and back, because they list every lens under names nobody knows.
 * Computers pick by name. Hidden when there is only one camera.
 */
export function CameraPicker() {
  const cameras = useBooth((s) => s.cameras);
  const cameraId = useBooth((s) => s.cameraId);
  const busy = useBooth((s) => s.switchingCamera || s.shooting);
  const onPhone = useMediaQuery('(pointer: coarse)');
  if (cameras.length < 2) return null;
  if (onPhone) {
    return (
      <Button disabled={busy} onClick={() => void flipCamera()}>
        Flip camera
      </Button>
    );
  }
  return (
    <SelectField
      label="Camera"
      disabled={busy}
      options={cameras.map(({ id, label }) => ({ value: id, label }))}
      value={cameraId}
      onChange={(id) => void pickCamera(id)}
    />
  );
}
