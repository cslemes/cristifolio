import test from 'node:test';
import assert from 'node:assert/strict';
import { stepPosition } from '../src/game/movement.js';

const config = {
  speed: 4,
  radius: .4,
  bounds: { minX: -20, maxX: 20, minZ: -20, maxZ: 20 },
  colliders: [],
};

test('diagonal não aumenta velocidade', () => {
  const position = stepPosition({ x: 0, z: 0 }, { x: 1, z: 1 }, .05, config);
  assert.ok(Math.abs(Math.hypot(position.x, position.z) - .2) < 1e-8);
});

test('preserva a intensidade parcial do joystick', () => {
  const position = stepPosition({ x: 0, z: 0 }, { x: .5, z: 0 }, .05, config);
  assert.equal(position.x, .1);
  assert.equal(position.z, 0);
});

test('mantém o raio do robô dentro dos limites', () => {
  const position = stepPosition({ x: 19.55, z: -19.55 }, { x: 1, z: -1 }, .05, config);
  assert.deepEqual(position, { x: 19.6, z: -19.6 });
});

test('bloqueia o avanço contra uma bancada e permite deslizar ao longo dela', () => {
  const colliders = [{ minX: 0, maxX: 3, minZ: -1, maxZ: 1 }];
  const start = { x: -.4, z: 0 };
  const position = stepPosition(start, { x: 1, z: 1 }, .05, { ...config, colliders });
  assert.equal(position.x, -.4);
  assert.ok(position.z > 0);
  assert.deepEqual(start, { x: -.4, z: 0 });
});

test('limita o deslocamento após uma pausa longa', () => {
  const position = stepPosition({ x: 0, z: 0 }, { x: 1, z: 0 }, 4, config);
  assert.equal(position.x, .2);
});

test('subpassos evitam atravessar uma caixa com velocidade alta', () => {
  const colliders = [{ minX: 0, maxX: 1, minZ: -1, maxZ: 1 }];
  const position = stepPosition(
    { x: -1, z: 0 }, { x: 1, z: 0 }, .05, { ...config, speed: 100, colliders }
  );
  assert.ok(position.x <= -.4 && position.x > -.6);
});
