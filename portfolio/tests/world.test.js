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
