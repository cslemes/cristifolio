const movementKeys = {
  a: 'left', arrowleft: 'left',
  d: 'right', arrowright: 'right',
  w: 'up', arrowup: 'up',
  s: 'down', arrowdown: 'down',
};

export function createInput({
  element, joystick, visibility = globalThis.document, onInteract, onMenu,
}) {
  const controller = new AbortController();
  const options = { signal: controller.signal };
  const keys = new Set();
  let enabled = true;
  let pointerId = null;
  let touchX = 0;
  let touchZ = 0;

  function clearPointer() {
    const captured = pointerId;
    pointerId = null;
    touchX = touchZ = 0;
    joystick?.style.setProperty('--stick-x', '0px');
    joystick?.style.setProperty('--stick-y', '0px');
    if (captured !== null && joystick.hasPointerCapture?.(captured)) {
      joystick.releasePointerCapture(captured);
    }
  }

  function clear() {
    keys.clear();
    clearPointer();
  }

  element.addEventListener('keydown', event => {
    if (!enabled || event.defaultPrevented || visibility?.hidden ||
      event.altKey || event.ctrlKey || event.metaKey || event.shiftKey ||
      event.target?.closest?.('input, textarea, select, [contenteditable]:not([contenteditable="false"])')) return;

    const key = event.key.toLowerCase();
    if (Object.hasOwn(movementKeys, key)) {
      event.preventDefault();
      if (!event.repeat) keys.add(key);
    } else if (key === 'e' || key === 'escape') {
      event.preventDefault();
      if (!event.repeat) {
        if (key === 'e') onInteract();
        else onMenu();
      }
    }
  }, options);
  element.addEventListener('keyup', event => keys.delete(event.key.toLowerCase()), options);
  element.addEventListener('blur', clear, options);
  visibility?.addEventListener('visibilitychange', () => {
    if (visibility.hidden) clear();
  }, options);

  function movePointer(event) {
    if (event.pointerId !== pointerId) return;
    const { left, top, width, height } = joystick.getBoundingClientRect();
    const radius = Math.min(width, height) * .32;
    const dx = event.clientX - left - width / 2;
    const dy = event.clientY - top - height / 2;
    const divisor = Math.max(radius, Math.hypot(dx, dy));
    touchX = dx / divisor;
    touchZ = dy / divisor;
    joystick.style.setProperty('--stick-x', `${touchX * radius}px`);
    joystick.style.setProperty('--stick-y', `${touchZ * radius}px`);
  }

  joystick?.addEventListener('pointerdown', event => {
    if (!enabled || visibility?.hidden || pointerId !== null ||
      (event.pointerType === 'mouse' && event.button !== 0)) return;
    event.preventDefault();
    pointerId = event.pointerId;
    joystick.setPointerCapture(pointerId);
    movePointer(event);
  }, options);
  joystick?.addEventListener('pointermove', movePointer, options);
  for (const type of ['pointerup', 'pointercancel', 'lostpointercapture']) {
    joystick?.addEventListener(type, event => {
      if (event.pointerId === pointerId) clearPointer();
    }, options);
  }

  return {
    readAxis() {
      const directions = new Set([...keys].map(key => movementKeys[key]));
      return {
        x: Math.max(-1, Math.min(1, Number(directions.has('right')) - Number(directions.has('left')) + touchX)),
        z: Math.max(-1, Math.min(1, Number(directions.has('down')) - Number(directions.has('up')) + touchZ)),
      };
    },
    setEnabled(value) {
      enabled = value;
      if (!enabled) clear();
    },
    clear,
    dispose() {
      controller.abort();
      clear();
    },
  };
}
