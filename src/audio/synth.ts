/**
 * Original sound effects synthesised with the Web Audio API: no samples, so no licences and
 * nothing to download. Every function schedules nodes on any audio context, live or offline.
 */
import type { Cue, SoundName } from "./score";

type Context = BaseAudioContext;

interface Voice {
  ctx: Context;
  out: AudioNode;
  at: number;
  duration: number;
}

const buffers = new WeakMap<Context, AudioBuffer>();

/** One second of repeatable white noise. */
function noiseBuffer(ctx: Context) {
  let buffer = buffers.get(ctx);
  if (!buffer) {
    buffer = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    let seed = 22222;
    for (let i = 0; i < data.length; i++) {
      seed = (seed * 16807) % 2147483647;
      data[i] = (seed / 2147483647) * 2 - 1;
    }
    buffers.set(ctx, buffer);
  }
  return buffer;
}

/** A gain that rises quickly to `peak` and dies away over the rest of `length`. */
function envelope(
  ctx: Context,
  out: AudioNode,
  at: number,
  length: number,
  peak: number,
  attack = 0.006,
) {
  const gain = ctx.createGain();
  gain.gain.setValueAtTime(0.0001, at);
  gain.gain.exponentialRampToValueAtTime(peak, at + attack);
  gain.gain.exponentialRampToValueAtTime(0.0001, at + length);
  gain.connect(out);
  return gain;
}

interface ToneOptions {
  type?: OscillatorType;
  to?: number;
  attack?: number;
}

function tone(
  { ctx, out }: Voice,
  at: number,
  frequency: number,
  length: number,
  peak: number,
  { type = "sine", to, attack }: ToneOptions = {},
) {
  const osc = ctx.createOscillator();
  osc.type = type;
  osc.frequency.setValueAtTime(frequency, at);
  if (to) osc.frequency.exponentialRampToValueAtTime(to, at + length * 0.7);
  osc.connect(envelope(ctx, out, at, length, peak, attack));
  osc.start(at);
  osc.stop(at + length + 0.02);
}

/** A burst of noise through a band filter, optionally sweeping. */
function hiss(
  { ctx, out }: Voice,
  at: number,
  length: number,
  peak: number,
  frequencies: number[],
  q = 1,
  attack = 0.003,
) {
  const source = ctx.createBufferSource();
  source.buffer = noiseBuffer(ctx);
  source.loop = true;
  const filter = ctx.createBiquadFilter();
  filter.type = "bandpass";
  filter.Q.value = q;
  frequencies.forEach((frequency, i) => {
    const when = at + (length * i) / Math.max(1, frequencies.length - 1);
    if (i === 0) filter.frequency.setValueAtTime(frequency, at);
    else filter.frequency.exponentialRampToValueAtTime(frequency, when);
  });
  source.connect(filter).connect(envelope(ctx, out, at, length, peak, attack));
  source.start(at, (at * 7) % 0.9);
  source.stop(at + length + 0.02);
}

const SOUNDS: Record<SoundName, (voice: Voice) => void> = {
  ambience(v) {
    for (const [frequency, peak] of [
      [110, 0.09],
      [164.8, 0.06],
      [220.6, 0.035],
    ]) {
      tone(v, v.at, frequency, v.duration, peak, { attack: v.duration * 0.45 });
    }
  },

  /** Teeth clicking faster and slower with the slider, over a soft rasp. */
  zipper(v) {
    const teeth = 48;
    for (let i = 0; i < teeth; i++) {
      const travel = i / teeth;
      // Inverse of the timeline's ease, so clicks follow the slider.
      const k = travel < 0.5 ? Math.sqrt(travel / 2) : 1 - Math.sqrt((1 - travel) / 2);
      hiss(v, v.at + k * v.duration, 0.022, 0.34, [1900 + travel * 2200], 5);
    }
    hiss(v, v.at, v.duration, 0.07, [700, 1500, 900], 1.2, v.duration * 0.3);
  },

  whoosh(v) {
    hiss(v, v.at, v.duration, 0.55, [160, 700, 3200, 600], 0.9, v.duration * 0.55);
    tone(v, v.at, 70, v.duration, 0.16, { to: 240, attack: v.duration * 0.5 });
  },

  /** Two mallet notes. */
  professionals(v) {
    [523.25, 783.99].forEach((f, i) => {
      tone(v, v.at + i * 0.17, f, 0.4, 0.26);
      tone(v, v.at + i * 0.17, f * 4, 0.09, 0.07);
    });
  },

  /** A warm rolled chord. */
  hippies(v) {
    [329.63, 415.3, 493.88, 622.25].forEach((f, i) => {
      tone(v, v.at + i * 0.06, f, 0.6, 0.11, { type: "triangle", attack: 0.03 });
      tone(v, v.at + i * 0.06, f * 1.006, 0.6, 0.08);
    });
  },

  /** Kick, snare and hats. */
  musicians(v) {
    for (const t of [0, 0.37]) tone(v, v.at + t, 150, 0.2, 0.6, { to: 45 });
    for (const t of [0.185, 0.555]) {
      hiss(v, v.at + t, 0.13, 0.35, [1700], 0.8);
      tone(v, v.at + t, 210, 0.08, 0.2, { type: "triangle" });
    }
    for (let i = 0; i < 8; i++) hiss(v, v.at + i * 0.0925, 0.03, 0.14, [8000], 2);
  },

  /** An arcade arpeggio and a coin. */
  gamers(v) {
    [523.25, 659.25, 783.99, 1046.5].forEach((f, i) =>
      tone(v, v.at + i * 0.065, f, 0.075, 0.12, { type: "square" }),
    );
    tone(v, v.at + 0.36, 987.77, 0.08, 0.12, { type: "square" });
    tone(v, v.at + 0.43, 1318.51, 0.26, 0.12, { type: "square" });
  },

  /** Hand claps. */
  performers(v) {
    for (const t of [0, 0.19, 0.28, 0.47]) {
      for (const flam of [0, 0.011, 0.024]) hiss(v, v.at + t + flam, 0.07, 0.3, [1250], 1.4);
    }
  },

  /** A fast pattern on a tight drum head. */
  kerala(v) {
    [
      [0, 0.55],
      [0.12, 0.28],
      [0.22, 0.28],
      [0.31, 0.5],
      [0.39, 0.25],
      [0.47, 0.3],
      [0.56, 0.55],
    ].forEach(([t, peak]) => {
      tone(v, v.at + t, 260, 0.13, peak, { to: 160 });
      hiss(v, v.at + t, 0.035, peak * 0.5, [2400], 1.5);
    });
  },

  /** A bright chord with a soft thump underneath. */
  finale(v) {
    tone(v, v.at, 120, 0.4, 0.55, { to: 45 });
    for (const f of [261.63, 329.63, 392, 523.25]) {
      tone(v, v.at, f, v.duration, 0.11, { type: "triangle", attack: 0.02 });
    }
    [1046.5, 1568, 2093].forEach((f, i) => tone(v, v.at + 0.03 * i, f, 1.1, 0.045));
  },
};

export function scheduleSound(ctx: Context, out: AudioNode, cue: Cue, at: number) {
  SOUNDS[cue.sound]({ ctx, out, at, duration: cue.duration });
}

/** The output chain shared by playback and tests: a limiter so layered hits never clip. */
export function createMaster(ctx: Context) {
  const limiter = ctx.createDynamicsCompressor();
  limiter.threshold.value = -12;
  limiter.knee.value = 6;
  limiter.ratio.value = 8;
  limiter.attack.value = 0.003;
  limiter.release.value = 0.2;
  limiter.connect(ctx.destination);
  return limiter;
}
