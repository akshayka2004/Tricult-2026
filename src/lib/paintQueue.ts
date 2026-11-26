/** Runs one painting job per frame, so a screenful of posters never blocks in one long task. */
const waiting: (() => void)[] = [];
let running = false;

function pump() {
  waiting.shift()?.();
  if (waiting.length > 0) requestAnimationFrame(pump);
  else running = false;
}

export function queuePaint(job: () => void) {
  waiting.push(job);
  if (running) return;
  running = true;
  requestAnimationFrame(pump);
}
