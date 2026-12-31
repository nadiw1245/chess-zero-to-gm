let audioCtx: AudioContext | null = null;
let soundEnabledFlag = true;

export function setSoundEnabled(enabled: boolean): void {
  soundEnabledFlag = enabled;
}

function getContext(): AudioContext | null {
  if (!soundEnabledFlag || typeof window === 'undefined') return null;
  if (!audioCtx) {
    const AudioContextClass =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext })
        .webkitAudioContext;
    if (!AudioContextClass) return null;
    try {
      audioCtx = new AudioContextClass();
    } catch {
      return null;
    }
  }
  if (audioCtx.state === 'suspended') {
    audioCtx.resume().catch(() => {});
  }
  return audioCtx;
}

function tone(
  freq: number,
  duration: number,
  type: OscillatorType = 'triangle',
  gainPeak = 0.08,
  delay = 0,
  endFreq?: number
): void {
  const ctx = getContext();
  if (!ctx) return;

  const now = ctx.currentTime + delay;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, now);
  if (endFreq !== undefined) {
    osc.frequency.exponentialRampToValueAtTime(Math.max(40, endFreq), now + duration);
  }
  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.linearRampToValueAtTime(gainPeak, now + 0.008);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(now);
  osc.stop(now + duration + 0.02);
}

export function playMove(): void {
  // Subtle wooden piece tap
  tone(220, 0.065, 'triangle', 0.11, 0, 110);
  tone(520, 0.025, 'sine', 0.035, 0, 260);
}

export function playCapture(): void {
  tone(190, 0.09, 'sawtooth', 0.065, 0, 75);
  tone(380, 0.06, 'triangle', 0.09, 0.015, 130);
}

export function playCheck(): void {
  tone(540, 0.09, 'triangle', 0.08, 0, 460);
  tone(720, 0.12, 'sine', 0.06, 0.045, 620);
}

export function playSuccess(): void {
  tone(523.25, 0.11, 'sine', 0.075, 0);
  tone(659.25, 0.12, 'sine', 0.075, 0.07);
  tone(783.99, 0.18, 'sine', 0.08, 0.14);
}

export function playError(): void {
  tone(220, 0.11, 'triangle', 0.075, 0, 185);
  tone(175, 0.16, 'triangle', 0.07, 0.08, 145);
}

export function playVictory(): void {
  tone(523.25, 0.14, 'triangle', 0.08, 0);
  tone(659.25, 0.14, 'triangle', 0.08, 0.09);
  tone(783.99, 0.16, 'triangle', 0.085, 0.18);
  tone(1046.5, 0.34, 'sine', 0.09, 0.28);
}
