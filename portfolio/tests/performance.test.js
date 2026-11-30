import assert from 'node:assert/strict';
import test from 'node:test';
import { createAdaptiveDpr, initialDpr } from '../src/game/performance.js';

test('initial DPR is capped by device profile and native density', () => {
  assert.equal(initialDpr(3, false), 1.5);
  assert.equal(initialDpr(3, true), 1.25);
  assert.equal(initialDpr(1, true), 1);
});

test('DPR drops in quarter steps after two slow windows, at least 10 seconds apart', () => {
  const dpr = createAdaptiveDpr();
  let ratio = 1.25;
  let now = 0;
  const frames = (count, duration) => {
    for (let i = 0; i < count; i++) {
      now += duration;
      ratio = dpr.sample(now, duration, ratio);
    }
    return ratio;
  };
  assert.equal(frames(239, 40), 1.25);
  assert.equal(frames(1, 40), 1);
  assert.equal(frames(240, 40), 1);
  assert.equal(frames(120, 40), .75);
  assert.equal(frames(360, 40), .75);
});

test('a fast window or interruption breaks consecutive slow windows', () => {
  const dpr = createAdaptiveDpr();
  let now = 0;
  const window = duration => {
    let ratio = 1.5;
    for (let i = 0; i < 120; i++) {
      now += duration;
      ratio = dpr.sample(now, duration, ratio);
    }
    return ratio;
  };
  assert.equal(window(40), 1.5);
  assert.equal(window(30), 1.5);
  assert.equal(window(40), 1.5);
  dpr.reset();
  assert.equal(window(40), 1.5);
  assert.equal(window(40), 1.25);
});
