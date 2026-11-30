import test from 'node:test';
import assert from 'node:assert/strict';
import { createState } from '../src/game/state.js';

test('permite mover somente durante a exploração', () => {
  const state = createState();
  assert.equal(state.getMode(), 'entry');

  for (const mode of ['exploring', 'project', 'scanning', 'scan-result', 'menu', 'entry']) {
    state.setMode(mode);
    assert.equal(state.getMode(), mode);
    assert.equal(state.canMove(), mode === 'exploring');
  }
  state.setMode('invalid');
  assert.equal(state.getMode(), 'entry');
});
