/**
 * Pull-cord sounds, synthesized with Web Audio so the site doesn't depend on
 * (or hotlink) audio files. Phone browsers only let audio start from a tap,
 * so `primeAudio()` runs on the press and the click plays synchronously on
 * release; anything scheduled while the context is still waiting plays as
 * soon as it is allowed. Sound is a nicety: every failure is swallowed.
 */
let context: AudioContext | null = null;

export function audio(): AudioContext | null {
  const AudioCtor =
    window.AudioContext ??
    (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!AudioCtor) return null;
  context ??= new AudioCtor();
  if (context.state === "suspended") void context.resume().catch(() => {});
  return context;
}

/** Create / wake the audio context inside a user gesture. */
export function primeAudio() {
  try {
    audio();
  } catch {
    // No audio: fine.
  }
}

/** A short decaying noise burst through a band-pass filter. */
export function noiseBurst(ctx: AudioContext, at: number, { frequency = 2600, gain = 0.3, length = 0.035 } = {}) {
  const frames = Math.floor(ctx.sampleRate * length);
  const buffer = ctx.createBuffer(1, frames, ctx.sampleRate);
  const samples = buffer.getChannelData(0);
  for (let i = 0; i < frames; i++) {
    samples[i] = (Math.random() * 2 - 1) * (1 - i / frames) ** 4;
  }
  const source = ctx.createBufferSource();
  source.buffer = buffer;

  const band = ctx.createBiquadFilter();
  band.type = "bandpass";
  band.frequency.value = frequency;
  band.Q.value = 0.8;

  const amp = ctx.createGain();
  amp.gain.setValueAtTime(gain, at);
  amp.gain.exponentialRampToValueAtTime(0.001, at + length + 0.015);

  source.connect(band).connect(amp).connect(ctx.destination);
  source.start(at);
  source.stop(at + length + 0.03);
}

/** A low "thunk" that gives a click some body. */
function thunk(ctx: AudioContext, at: number, gain: number) {
  const osc = ctx.createOscillator();
  osc.type = "triangle";
  osc.frequency.setValueAtTime(190, at);
  osc.frequency.exponentialRampToValueAtTime(65, at + 0.06);

  const amp = ctx.createGain();
  amp.gain.setValueAtTime(gain, at);
  amp.gain.exponentialRampToValueAtTime(0.0001, at + 0.08);

  osc.connect(amp).connect(ctx.destination);
  osc.start(at);
  osc.stop(at + 0.09);
}

/** The switch: a sharp "click" and, a beat later, the softer "clack" back. */
export function playClick() {
  try {
    const ctx = audio();
    if (!ctx) return;
    const now = ctx.currentTime;
    noiseBurst(ctx, now, { gain: 0.55 });
    thunk(ctx, now, 0.28);
    noiseBurst(ctx, now + 0.075, { frequency: 1900, gain: 0.22, length: 0.025 });
  } catch {
    // No audio: fine.
  }
}

/** Grabbing the cord: a faint bead-chain tick. */
export function playTick() {
  try {
    const ctx = audio();
    if (!ctx) return;
    noiseBurst(ctx, ctx.currentTime, { frequency: 4200, gain: 0.12, length: 0.015 });
  } catch {
    // No audio: fine.
  }
}
