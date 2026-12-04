/**
 * A tiny synthesized pull-chain "click". Generated with Web Audio so the site
 * doesn't depend on (or hotlink) an external MP3, and so a blocked autoplay
 * can never throw an unhandled promise rejection. Sound is a nicety: every
 * failure is swallowed.
 */
let context: AudioContext | null = null;

export function playClick() {
  try {
    const AudioCtor =
      window.AudioContext ??
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtor) return;

    context ??= new AudioCtor();
    if (context.state === "suspended") void context.resume().catch(() => {});

    const ctx = context;
    const now = ctx.currentTime;

    // Short decaying noise burst through a band-pass: the mechanical "tick".
    const length = Math.floor(ctx.sampleRate * 0.035);
    const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
    const samples = buffer.getChannelData(0);
    for (let i = 0; i < length; i++) {
      samples[i] = (Math.random() * 2 - 1) * (1 - i / length) ** 4;
    }
    const noise = ctx.createBufferSource();
    noise.buffer = buffer;

    const band = ctx.createBiquadFilter();
    band.type = "bandpass";
    band.frequency.value = 2600;
    band.Q.value = 0.8;

    const noiseGain = ctx.createGain();
    noiseGain.gain.setValueAtTime(0.32, now);
    noiseGain.gain.exponentialRampToValueAtTime(0.001, now + 0.05);

    noise.connect(band).connect(noiseGain).connect(ctx.destination);
    noise.start(now);
    noise.stop(now + 0.06);

    // A small low "thunk" underneath gives it body.
    const thunk = ctx.createOscillator();
    thunk.type = "triangle";
    thunk.frequency.setValueAtTime(180, now);
    thunk.frequency.exponentialRampToValueAtTime(70, now + 0.05);

    const thunkGain = ctx.createGain();
    thunkGain.gain.setValueAtTime(0.12, now);
    thunkGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.06);

    thunk.connect(thunkGain).connect(ctx.destination);
    thunk.start(now);
    thunk.stop(now + 0.07);
  } catch {
    // No audio: fine.
  }
}
