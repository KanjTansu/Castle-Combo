let ctx: AudioContext | undefined;
const MUTED_KEY = 'night-bazaar.muted';

export const isMuted = () => localStorage.getItem(MUTED_KEY) === '1';
export const setMuted = (muted: boolean) => (muted ? localStorage.setItem(MUTED_KEY, '1') : localStorage.removeItem(MUTED_KEY));

function audio() {
  ctx ??= new AudioContext();
  void ctx.resume();
  return ctx;
}

// Browsers keep audio suspended until a user gesture: the first press anywhere unlocks it, so the first chime is heard.
if (typeof window !== 'undefined')
  window.addEventListener(
    'pointerdown',
    () => {
      try {
        audio();
      } catch {
        // no audio here
      }
    },
    { once: true },
  );

// A short two-note chime for "your turn". Silent when muted, or where audio is missing or blocked (tests).
export function turnChime() {
  try {
    if (isMuted()) return;
    const a = audio();
    const t = a.currentTime;
    [660, 880].forEach((freq, i) => {
      const osc = a.createOscillator();
      const gain = a.createGain();
      const start = t + i * 0.15;
      osc.frequency.value = freq;
      gain.gain.setValueAtTime(0.15, start);
      gain.gain.exponentialRampToValueAtTime(0.001, start + 0.3);
      osc.connect(gain).connect(a.destination);
      osc.start(start);
      osc.stop(start + 0.3);
    });
  } catch {
    // no sound is fine
  }
}
