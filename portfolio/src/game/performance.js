const windowFrames = 120;
const minimumFps = 30;
const cooldownMs = 10_000;
const minimumDpr = .75;
const dprStep = .25;

export function initialDpr(deviceDpr, mobile) {
  return Math.min(deviceDpr, mobile ? 1.25 : 1.5);
}

export function createAdaptiveDpr() {
  let frames = 0;
  let elapsed = 0;
  let slowWindows = 0;
  let lastAdjustment = -Infinity;

  function reset() {
    frames = 0;
    elapsed = 0;
    slowWindows = 0;
  }

  return {
    reset,
    sample(now, frameDuration, ratio) {
      if (ratio <= minimumDpr) return ratio;
      frames++;
      elapsed += frameDuration;
      if (frames < windowFrames) return ratio;
      slowWindows = windowFrames * 1000 < minimumFps * elapsed ? slowWindows + 1 : 0;
      frames = 0;
      elapsed = 0;
      if (slowWindows < 2 || now - lastAdjustment < cooldownMs) return ratio;
      lastAdjustment = now;
      reset();
      return Math.max(minimumDpr, ratio - dprStep);
    },
  };
}
