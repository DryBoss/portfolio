/**
 * Card sounds, synthesized like the pull-cord click (no audio files):
 *
 * - deal:  a card slid off the deck and snapped onto the table (opening one)
 * - flip:  a quick flick of card stock (turning, browsing, picking a suit)
 * - place: a card laid back down, soft and low (closing)
 *
 * Call them directly from client code, or mark any element, including ones
 * rendered on the server, with `data-sound="deal" | "flip" | "place"`:
 * SiteEffects plays the sound when it is clicked. Every failure is swallowed.
 */
import { audio, noiseBurst } from "./theme/click-sound";

export type CardSound = "deal" | "flip" | "place";

/** Noise swept through a low-pass filter: paper sliding over felt. */
function slide(ctx: AudioContext, at: number, { from = 5200, to = 900, gain = 0.16, length = 0.11 } = {}) {
  const frames = Math.floor(ctx.sampleRate * length);
  const buffer = ctx.createBuffer(1, frames, ctx.sampleRate);
  const samples = buffer.getChannelData(0);
  for (let i = 0; i < frames; i++) {
    const t = i / frames;
    // Quick swell, longer tail.
    samples[i] = (Math.random() * 2 - 1) * Math.min(1, t * 8) * (1 - t) ** 2;
  }
  const source = ctx.createBufferSource();
  source.buffer = buffer;

  const lowpass = ctx.createBiquadFilter();
  lowpass.type = "lowpass";
  lowpass.frequency.setValueAtTime(from, at);
  lowpass.frequency.exponentialRampToValueAtTime(to, at + length);

  const amp = ctx.createGain();
  amp.gain.value = gain;

  source.connect(lowpass).connect(amp).connect(ctx.destination);
  source.start(at);
  source.stop(at + length + 0.02);
}

/** A soft, low knock: a card landing on the cloth. */
function land(ctx: AudioContext, at: number, gain: number) {
  const osc = ctx.createOscillator();
  osc.type = "sine";
  osc.frequency.setValueAtTime(150, at);
  osc.frequency.exponentialRampToValueAtTime(55, at + 0.05);

  const amp = ctx.createGain();
  amp.gain.setValueAtTime(gain, at);
  amp.gain.exponentialRampToValueAtTime(0.0001, at + 0.07);

  osc.connect(amp).connect(ctx.destination);
  osc.start(at);
  osc.stop(at + 0.08);
}

const sounds: Record<CardSound, (ctx: AudioContext, now: number) => void> = {
  deal(ctx, now) {
    slide(ctx, now);
    noiseBurst(ctx, now + 0.1, { frequency: 3200, gain: 0.32, length: 0.018 });
    land(ctx, now + 0.1, 0.12);
  },
  flip(ctx, now) {
    // Card stock bending past a thumb: two quick ticks.
    noiseBurst(ctx, now, { frequency: 3800, gain: 0.2, length: 0.014 });
    noiseBurst(ctx, now + 0.045, { frequency: 2900, gain: 0.14, length: 0.012 });
  },
  place(ctx, now) {
    slide(ctx, now, { from: 2400, to: 600, gain: 0.1, length: 0.08 });
    land(ctx, now + 0.06, 0.1);
  },
};

export function playCardSound(sound: CardSound) {
  try {
    const ctx = audio();
    if (!ctx) return;
    sounds[sound](ctx, ctx.currentTime);
  } catch {
    // No audio: fine.
  }
}

export function isCardSound(value: unknown): value is CardSound {
  return typeof value === "string" && value in sounds;
}
