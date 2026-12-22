import { useEffect, useRef } from 'react';
import styles from './VideoFeed.module.css';

interface Props {
  stream: MediaStream;
  mirrored: boolean;
  onElement: (element: HTMLVideoElement | null) => void;
}

export function VideoFeed({ stream, mirrored, onElement }: Props) {
  const ref = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    onElement(ref.current);
    return () => onElement(null);
  }, [onElement]);

  useEffect(() => {
    const video = ref.current;
    if (!video) return;
    // Phones only start a video by themselves when it is muted, and React sets that too late.
    video.muted = true;
    video.srcObject = stream;
    video.play().catch(() => undefined);
    return () => {
      video.srcObject = null;
    };
  }, [stream]);

  return (
    <video ref={ref} className={mirrored ? `${styles.video} ${styles.mirrored}` : styles.video} autoPlay muted playsInline />
  );
}
