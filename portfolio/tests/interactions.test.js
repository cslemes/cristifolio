import test from 'node:test';
import assert from 'node:assert/strict';
import { nearestTarget } from '../src/game/interactions.js';

import { bounds, colliders, scanObjects, spawn, targets } from '../src/game/layout.js';
import { stepPosition } from '../src/game/movement.js';

test('seleciona o alvo elegível mais próximo e desempata pelo ID', () => {
  const second = { id: 'z', x: -1, z: 0, radius: 2.5 };
  const first = { id: 'a', x: 1, z: 0, radius: 2.5 };
  const farther = { id: 'b', x: 2, z: 0, radius: 2.5 };
  const ineligible = { id: 'c', x: .5, z: 0, radius: .25 };
  assert.equal(nearestTarget({ x: 0, z: 0 }, [farther, second, ineligible, first]), first);
});


test('a praça permite chegar aos seis laboratórios e cinco objetos', () => {
  assert.deepEqual(targets.filter(target => target.kind === 'project').map(target => target.contentId),
    ['rag', 'vision', 'rl', 'carla', 'quantum', 'words']);
  assert.deepEqual(scanObjects.map(object => object.id), ['pizza', 'plant', 'vehicle', 'antenna', 'crate']);
  assert.equal(targets.filter(target => target.kind === 'scan').length, 5);

  const config = { speed: 4, radius: .4, bounds, colliders };
  for (const target of targets) {
    let position = spawn;
    for (let step = 0; step < 180; step++) {
      position = stepPosition(position, { x: target.x - position.x, z: target.z - position.z }, .05, config);
    }
    assert.ok(Math.hypot(position.x - target.x, position.z - target.z) < .01, target.id);
    assert.equal(nearestTarget(position, targets), target);
  }
});

test('retorna null quando o alvo está fora de alcance', () => {
  const target = { id: 'a', x: 3, z: 0, radius: 2.5 };
  assert.equal(nearestTarget({ x: 0, z: 0 }, [target]), null);
});
