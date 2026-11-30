const tones = { interact: 330, scan: 560, complete: 880 };

export function createAudio() {
  let context;
  let output;
  let enabled = false;
  let disposed = false;

  return {
    async unlock() {
      if (!enabled || disposed) return;
      try {
        if (!context) {
          context = new AudioContext();
          output = context.createGain();
          output.connect(context.destination);
        }
        await context.resume();
      } catch {
        // Browser audio restrictions do not interrupt the experience.
      }
    },
    setEnabled(value) {
      enabled = value;
      if (output && context) output.gain.setValueAtTime(value ? 1 : 0, context.currentTime);
    },
    play(kind) {
      if (!enabled || !output || context.state !== 'running' || !Object.hasOwn(tones, kind)) return;
      try {
        const oscillator = context.createOscillator();
        const envelope = context.createGain();
        const now = context.currentTime;
        oscillator.frequency.value = tones[kind];
        oscillator.connect(envelope);
        envelope.connect(output);
        envelope.gain.setValueAtTime(.025, now);
        envelope.gain.exponentialRampToValueAtTime(.001, now + .12);
        oscillator.addEventListener('ended', () => {
          oscillator.disconnect();
          envelope.disconnect();
        }, { once: true });
        oscillator.start(now);
        oscillator.stop(now + .13);
      } catch {
        // Audio devices and contexts may become unavailable during playback.
      }
    },
    dispose() {
      disposed = true;
      if (context && context.state !== 'closed') void context.close().catch(() => {});
      context = undefined;
      output = undefined;
    },
  };
}
