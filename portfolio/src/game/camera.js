export function createFollowCamera(camera) {
  const focus = { x: 0, z: 0 };
  let distance = 1;

  function frame() {
    camera.position.set(focus.x, 1 + 14 * distance, focus.z + 18 * distance);
    camera.lookAt(focus.x, 1, focus.z);
  }

  function snap(position) {
    focus.x = position.x;
    focus.z = position.z;
    frame();
  }

  return {
    resize(aspect) {
      camera.aspect = aspect;
      distance = 1 + 1.42 * (1 - Math.min(aspect, 1));
      camera.updateProjectionMatrix();
      frame();
    },
    update(position, dt, reducedMotion) {
      const weight = reducedMotion ? 1 : 1 - Math.exp(-8 * Math.max(0, dt));
      focus.x += (position.x - focus.x) * weight;
      focus.z += (position.z - focus.z) * weight;
      frame();
    },
    snap,
  };
}
