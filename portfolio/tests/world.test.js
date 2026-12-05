import assert from 'node:assert/strict';
import test from 'node:test';
import { PerspectiveCamera, Raycaster, Vector3 } from 'three';
import { createWorld } from '../src/game/world.js';
import { createRobot } from '../src/game/robot.js';
import { createFollowCamera } from '../src/game/camera.js';
import { nearestTarget } from '../src/game/interactions.js';
import { stepPosition } from '../src/game/movement.js';

test('finite island supports the entire playable boundary and ends before open space', () => {
  const world = createWorld();
  try {
    world.group.updateMatrixWorld(true);
    const ray = new Raycaster();
    const groundAt = (x, z) => {
      ray.set(new Vector3(x, .1, z), new Vector3(0, -1, 0));
      return ray.intersectObject(world.group, true).filter(hit => hit.object.isMesh);
    };
    // Include the robot's footprint at the clamped extremes, not just its center.
    for (let offset = -20; offset <= 20; offset += 2) {
      for (const [x, z] of [[offset, -20], [offset, 20], [-20, offset], [20, offset]]) {
        const hits = groundAt(x, z);
        assert.ok(hits.some(hit => Math.abs(hit.point.y) < .001), `Missing level ground at ${x}, ${z}`);
      }
    }
    for (const [x, z] of [[40, 0], [-40, 0], [0, 40], [0, -40]]) {
      assert.equal(groundAt(x, z).length, 0, `Ground extends into space at ${x}, ${z}`);
    }
  } finally { world.dispose(); }
});

test('the forest connects four labs and five scan targets to the spawn', () => {
  const world = createWorld();
  try {
    assert.equal(world.targets.filter(target => target.kind === 'project').length, 4);
    assert.equal(world.targets.filter(target => target.kind === 'scan').length, 5);
    const options = { ...world, speed: 5, radius: .4 };
    const queue = [world.spawn];
    const visited = new Set();
    const reached = new Set();
    const axes = [{ x: 1, z: 0 }, { x: -1, z: 0 }, { x: 0, z: 1 }, { x: 0, z: -1 }];
    for (let i = 0; i < queue.length && reached.size < world.targets.length; i++) {
      const position = queue[i];
      const key = [Math.round(position.x * 4), Math.round(position.z * 4)].join(',');
      if (visited.has(key)) continue;
      visited.add(key);
      const target = nearestTarget(position, world.targets);
      if (target) reached.add(target.id);
      for (const axis of axes) queue.push(stepPosition(position, axis, .05, options));
    }
    for (const target of world.targets) {
      assert.equal(nearestTarget(target, world.targets)?.id, target.id);
      assert.ok(reached.has(target.id), target.id);
      assert.ok(!world.colliders.some(box =>
        target.x > box.minX - .4 && target.x < box.maxX + .4 &&
        target.z > box.minZ - .4 && target.z < box.maxZ + .4
      ), target.id);
    }
  } finally {
    world.dispose();
  }
});

test('park residents walk on safe routes and freeze in place with reduced motion', () => {
  const world = createWorld();
  try {
    assert.equal(typeof world.update, 'function');
    const residents = world.group.getObjectByName('Vida do parque').children.filter(node => node.userData.parkActor);
    assert.equal(residents.length, 5);
    const before = residents.map(node => node.position.toArray());
    for (let step = 0; step < 2400; step++) {
      world.update(.05, false, { x: 0, z: 6 });
      for (const node of residents) {
        assert.ok(Math.abs(node.position.x) < 19 && Math.abs(node.position.z) < 19);
        assert.ok(!world.colliders.some(box => node.position.x > box.minX - .8 && node.position.x < box.maxX + .8 && node.position.z > box.minZ - .8 && node.position.z < box.maxZ + .8), node.name);
        assert.ok(world.targets.every(t => Math.hypot(node.position.x - t.x, node.position.z - t.z) > t.radius + .8), node.name);
      }
    }
    assert.ok(residents.some((node, i) => node.position.distanceTo(new Vector3(...before[i])) > .1));
    world.group.updateMatrixWorld(true);
    const matrices = [];
    residents.forEach(root => root.traverse(node => matrices.push(node.matrixWorld.toArray())));
    world.update(.05, true, { x: 0, z: 6 });
    world.update(.05, true, { x: 0, z: 6 });
    world.group.updateMatrixWorld(true);
    const frozen = [];
    residents.forEach(root => root.traverse(node => frozen.push(node.matrixWorld.toArray())));
    assert.deepEqual(frozen, matrices);
  } finally { world.dispose(); }
});

test('birds fly and residents perform coordinated activities that pause together', () => {
  const world = createWorld();
  try {
    const life = world.group.getObjectByName('Vida do parque');
    const birds = life.children.filter(node => node.userData.parkBird);
    assert.equal(birds.length, 4);
    const dog = life.getObjectByName('Cão robótico');
    const visitor = life.getObjectByName('Visitante robótico');
    const gardener = life.getObjectByName('Jardineiro robótico');
    const ball = life.getObjectByName('Bola do cachorro');
    assert.ok(ball);
    const phases = new Set(), gardening = new Set();
    const initialBird = birds[0].position.clone();
    for (let i = 0; i < 480; i++) {
      world.update(.05, false, { x: 0, z: 0 });
      phases.add(dog.userData.activity); gardening.add(gardener.userData.activity);
      assert.equal(dog.userData.activity, visitor.userData.activity);
      for (const bird of birds) assert.ok(bird.position.y > 5 && bird.position.y < 10);
      assert.ok(ball.position.y >= .15);
      if (dog.userData.activity === 'return') assert.ok(ball.position.distanceTo(dog.position) < 1.8);
    }
    assert.deepEqual([...phases].sort(), ['fetch', 'pet', 'return', 'throw']);
    assert.deepEqual([...gardening].sort(), ['walk', 'water']);
    assert.ok(birds[0].position.distanceTo(initialBird) > .2);
    const snapshot = () => { const values = []; life.updateMatrixWorld(true); life.traverse(n => values.push(n.matrixWorld.toArray())); return values; };
    const frozen = snapshot(); world.update(.05, true, { x: 0, z: 0 }); assert.deepEqual(snapshot(), frozen);
    // Stop the pair during the return run, not during an already stationary pose.
    for (let i = 0; i < 120; i++) world.update(.05, false, { x: 0, z: 0 });
    assert.equal(dog.userData.activity, 'return');
    const dogBefore = dog.position.clone(), ballBefore = ball.position.clone();
    for (let i = 0; i < 20; i++) world.update(.05, false, { x: visitor.position.x, z: visitor.position.z });
    assert.deepEqual(dog.position, dogBefore); assert.deepEqual(ball.position, ballBefore);
  } finally { world.dispose(); }
});

test('disposing static plaza resources releases each shared resource exactly once', () => {
  const world = createWorld();
  const resources = new Map();
  world.group.traverse(({ geometry, material }) => {
    for (const resource of [geometry, material]) {
      if (!resource || resources.has(resource)) continue;
      resources.set(resource, 0);
      resource.addEventListener('dispose', () => resources.set(resource, resources.get(resource) + 1));
    }
  });
  assert.ok(resources.size > 10);
  world.dispose();
  world.dispose();
  assert.deepEqual(new Set(resources.values()), new Set([1]));
});

test('robot follows position and faces travel, then retains facing at rest', () => {
  const robot = createRobot();
  try {
    robot.update({ position: { x: 0, z: 6 }, moving: false, time: 0, reducedMotion: false });
    robot.update({ position: { x: 1, z: 6 }, moving: true, time: 1, reducedMotion: true });
    assert.deepEqual(robot.group.position.toArray(), [1, 0, 6]);
    assert.equal(robot.group.rotation.y, Math.PI / 2);
    robot.update({ position: { x: -2, z: -3 }, moving: false, time: 2, reducedMotion: true });
    assert.deepEqual(robot.group.position.toArray(), [-2, 0, -3]);
    assert.equal(robot.group.rotation.y, Math.PI / 2);
  } finally {
    robot.dispose();
  }
});

test('follow camera smooths travel, widens in portrait, and snaps for reduced motion', () => {
  const camera = new PerspectiveCamera(45, 1, .1, 200);
  const follow = createFollowCamera(camera);
  follow.resize(16 / 9);
  follow.snap({ x: 0, z: 0 });
  const landscapeDistance = camera.position.distanceTo(new Vector3(0, 1, 0));
  follow.update({ x: 8, z: 0 }, .05, false);
  assert.ok(camera.position.x > 0 && camera.position.x < 8);
  follow.update({ x: 8, z: 0 }, .05, true);
  assert.equal(camera.position.x, 8);
  follow.resize(390 / 844);
  follow.snap({ x: 8, z: 0 });
  assert.ok(camera.position.distanceTo(new Vector3(8, 1, 0)) > landscapeDistance);
  const forward = camera.getWorldDirection(new Vector3());
  const towardRobot = new Vector3(8, 1, 0).sub(camera.position).normalize();
  assert.ok(forward.distanceTo(towardRobot) < .00001);
});
