/** Renders the whole score silently and measures it, for studio checks and tests. */
import { SCORE } from "./score";
import { createMaster, scheduleSound } from "./synth";

export async function measureScore() {
  const rate = 22050;
  const length = Math.max(...SCORE.map((cue) => cue.at + cue.duration)) + 0.5;
  const ctx = new OfflineAudioContext(1, Math.ceil(length * rate), rate);
  const master = createMaster(ctx);
  for (const cue of SCORE) scheduleSound(ctx, master, cue, cue.at);
  const samples = (await ctx.startRendering()).getChannelData(0);

  let peak = 0;
  for (const sample of samples) peak = Math.max(peak, Math.abs(sample));
  const cues = SCORE.map((cue) => {
    const from = Math.floor(cue.at * rate);
    const to = Math.min(samples.length, Math.floor((cue.at + cue.duration) * rate));
    let sum = 0;
    for (let i = from; i < to; i++) sum += samples[i] ** 2;
    return { sound: cue.sound, rms: Math.sqrt(sum / Math.max(1, to - from)) };
  });
  return { peak, cues };
}
