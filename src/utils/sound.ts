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
  gain.gain.linearRampToValueAtTime(gainPeak, now + 0.005);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(now);
  osc.stop(now + duration + 0.02);
}

export function playMove(): void {
  // Weighted boxwood Staunton piece thud on a solid walnut board
  tone(165, 0.075, 'sine', 0.14, 0, 82);
  tone(295, 0.042, 'triangle', 0.075, 0, 145);
  tone(640, 0.018, 'sine', 0.028, 0.002, 310);
}

export function playCapture(): void {
  // Double resonant wood clack
  tone(145, 0.09, 'triangle', 0.13, 0, 68);
  tone(420, 0.038, 'sawtooth', 0.045, 0.004, 150);
  tone(210, 0.068, 'sine', 0.12, 0.024, 96);
}

export function playCheck(): void {
  playMove();
  tone(587.33, 0.12, 'triangle', 0.065, 0.025, 523.25);
  tone(880, 0.14, 'sine', 0.048, 0.06, 784);
}

export function playSuccess(): void {
  tone(440, 0.13, 'triangle', 0.07, 0);
  tone(554.37, 0.14, 'triangle', 0.07, 0.075);
  tone(659.25, 0.22, 'sine', 0.075, 0.15);
}

export function playError(): void {
  tone(196, 0.11, 'triangle', 0.075, 0, 165);
  tone(155.56, 0.16, 'triangle', 0.065, 0.085, 130);
}

export function playVictory(): void {
  tone(392.0, 0.15, 'triangle', 0.075, 0);
  tone(493.88, 0.15, 'triangle', 0.075, 0.09);
  tone(587.33, 0.18, 'triangle', 0.08, 0.18);
  tone(783.99, 0.42, 'sine', 0.085, 0.28);
}
