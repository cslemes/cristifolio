export function nearestTarget(position, targets) {
  let nearest = null;
  let nearestDistance = Infinity;
  for (const target of targets) {
    const distance = Math.hypot(position.x - target.x, position.z - target.z);
    if (distance > target.radius) continue;
    if (nearest === null || distance < nearestDistance ||
        (distance === nearestDistance && target.id < nearest.id)) {
      nearest = target;
      nearestDistance = distance;
    }
  }
  return nearest;
}
