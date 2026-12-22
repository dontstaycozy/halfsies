let lock: WakeLockSentinel | null = null;
let wanted = false;

async function request() {
  if (!wanted || document.visibilityState !== 'visible') return;
  try {
    const next = await navigator.wakeLock?.request('screen');
    if (wanted) lock = next ?? null;
    else await next?.release();
  } catch {
    // Refused in low-power mode. The booth still works, the screen may just dim.
  }
}

/** A phone that falls asleep drops the call, so the screen stays on inside the booth. */
export function keepScreenOn(on: boolean) {
  if (on === wanted) return;
  wanted = on;
  if (on) {
    void request();
    // The browser drops the lock whenever the page is hidden.
    document.addEventListener('visibilitychange', request);
  } else {
    document.removeEventListener('visibilitychange', request);
    void lock?.release();
    lock = null;
  }
}
