let audio: AudioContext | undefined;

export function beep(frequency: number, seconds = 0.09, volume = 0.06) {
  try {
    audio ??= new AudioContext();
    const oscillator = audio.createOscillator();
    const gain = audio.createGain();
    oscillator.frequency.value = frequency;
    oscillator.type = 'triangle';
    gain.gain.setValueAtTime(volume, audio.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.0001, audio.currentTime + seconds);
    oscillator.connect(gain).connect(audio.destination);
    oscillator.start();
    oscillator.stop(audio.currentTime + seconds);
  } catch {
    // Sound is a nicety; the countdown is also on screen.
  }
}

/** Browsers only allow sound after a tap, so call this from the button that enters the booth. */
export const unlockSound = () => beep(1, 0.01, 0.0001);
