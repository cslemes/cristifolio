export function stepPosition(position, axis, dt, { speed, radius, bounds, colliders }) {
  const divisor = Math.max(1, Math.hypot(axis.x, axis.z));
  const distance = speed * Math.max(0, Math.min(dt, .05));
  const dx = axis.x / divisor * distance;
  const dz = axis.z / divisor * distance;
  const steps = 1 + Math.floor(Math.hypot(dx, dz) / (radius / 2));

  function isClear(x, z) {
    return !colliders.some(box =>
      x > box.minX - radius && x < box.maxX + radius &&
      z > box.minZ - radius && z < box.maxZ + radius
    );
  }

  let { x, z } = position;
  for (let i = 0; i < steps; i++) {
    const nextX = Math.min(bounds.maxX - radius, Math.max(bounds.minX + radius, x + dx / steps));
    if (isClear(nextX, z)) x = nextX;

    const nextZ = Math.min(bounds.maxZ - radius, Math.max(bounds.minZ + radius, z + dz / steps));
    if (isClear(x, nextZ)) z = nextZ;
  }
  return { x, z };
}
