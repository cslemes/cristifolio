import { test, expect } from '@playwright/test';

test('nearby project lettering stays readable on a portrait phone', async ({ page }) => {
  await page.goto('/');
  const heights = await page.evaluate(async () => {
    const { createWorld } = await import('/src/game/world.js');
    const { createFollowCamera } = await import('/src/game/camera.js');
    const { PerspectiveCamera } = await import('/node_modules/.vite/deps/three.js');
    const world = createWorld();
    const camera = new PerspectiveCamera(44, 390 / 844, .1, 320);
    const follow = createFollowCamera(camera);
    follow.resize(390 / 844);
    try {
      return world.targets.filter(t => t.kind === 'project').map(target => {
        follow.snap(target); camera.updateMatrixWorld(true);
        world.update?.(0, true, target);
        const labels = world.group.children.filter(node => node.isSprite);
        const label = labels.sort((a, b) => Math.hypot(a.position.x-target.x,a.position.z-target.z)-Math.hypot(b.position.x-target.x,b.position.z-target.z))[0];
        const depth = -label.position.clone().applyMatrix4(camera.matrixWorldInverse).z;
        return label.scale.y * 844 / (2 * Math.tan(44 * Math.PI / 360) * depth) * 44 / 112;
      });
    } finally { world.dispose(); }
  });
  for (const height of heights) expect(height).toBeGreaterThanOrEqual(11);
});

test('world textures are bounded, isolated across worlds and released once', async ({ page }) => {
  await page.goto('/');
  const result = await page.evaluate(async () => {
    const { createWorld } = await import('/src/game/world.js');
    const first = createWorld();
    const second = createWorld();
    const collect = world => {
      const resources = new Set();
      world.group.traverse(({ geometry, material, isMesh, isPoints }) => {
        // Sprite's shared quad is owned by Three.js, not by a world instance.
        if ((isMesh || isPoints) && geometry) resources.add(geometry);
        if (material) resources.add(material);
        if (material?.map) resources.add(material.map);
      });
      return resources;
    };
    const a = collect(first), b = collect(second);
    const textures = [...new Set([...a].filter(r => r.isMaterial && !r.isSpriteMaterial && r.map).map(r => r.map))];
    const counts = new Map([...a, ...b].map(r => [r, 0]));
    for (const resource of counts.keys()) resource.addEventListener('dispose', () => counts.set(resource, counts.get(resource) + 1));
    first.dispose(); first.dispose();
    const result = {
      textureSizes: textures.map(t => [t.image.width, t.image.height]),
      independent: [...a].every(r => !b.has(r)),
      released: [...a].every(r => counts.get(r) === 1),
      secondAlive: [...b].every(r => counts.get(r) === 0),
    };
    second.dispose();
    return result;
  });
  expect(result.textureSizes.length).toBeGreaterThanOrEqual(2);
  expect(result.textureSizes.every(([w, h]) => w === 256 && h === 256)).toBe(true);
  expect(result.independent).toBe(true);
  expect(result.released).toBe(true);
  expect(result.secondAlive).toBe(true);
});
