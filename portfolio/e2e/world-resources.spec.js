import { test, expect } from '@playwright/test';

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
