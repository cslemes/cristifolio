import test from 'node:test';
import assert from 'node:assert/strict';
import { createInput } from '../src/game/input.js';

const zero = { x: 0, z: 0 };

function fixture() {
  const element = new EventTarget();
  const document = new EventTarget();
  const joystick = new EventTarget();
  joystick.getBoundingClientRect = () => ({ left: 0, top: 0, width: 100, height: 100 });
  joystick.style = { setProperty() {} };
  let captured;
  joystick.setPointerCapture = id => { captured = id; };
  joystick.hasPointerCapture = id => captured === id;
  joystick.releasePointerCapture = () => { captured = null; };
  const actions = [];
  const input = createInput({
    element, joystick, visibility: document,
    onInteract: () => actions.push('interact'),
    onMenu: () => actions.push('menu'),
  });
  function send(target, type, props = {}) {
    const event = new Event(type, { cancelable: true });
    Object.assign(event, props);
    target.dispatchEvent(event);
    return event;
  }
  return { element, document, joystick, input, send, actions };
}

test('keyboard supports aliases, opposing keys, and one interaction per press', () => {
  const { element, send, input, actions } = fixture();
  assert.ok(send(element, 'keydown', { key: 'W' }).defaultPrevented);
  send(element, 'keydown', { key: 'ArrowUp' });
  send(element, 'keyup', { key: 'w' });
  assert.deepEqual(input.readAxis(), { x: 0, z: -1 });
  send(element, 'keydown', { key: 's' });
  assert.deepEqual(input.readAxis(), zero);
  send(element, 'keydown', { key: 'e', ctrlKey: true });
  send(element, 'keydown', { key: 'e' });
  send(element, 'keydown', { key: 'e', repeat: true });
  send(element, 'keydown', { key: 'Escape' });
  assert.deepEqual(actions, ['interact', 'menu']);
});

test('blur, hidden tab, disabling and disposal clear keyboard movement', () => {
  const { element, document, send, input, actions } = fixture();
  send(element, 'keydown', { key: 'a' });
  send(element, 'blur');
  assert.deepEqual(input.readAxis(), zero);
  send(element, 'keydown', { key: 'ArrowRight' });
  document.hidden = true;
  send(document, 'visibilitychange');
  assert.deepEqual(input.readAxis(), zero);
  document.hidden = false;
  input.setEnabled(false);
  send(element, 'keydown', { key: 'a' });
  send(element, 'keydown', { key: 'e' });
  input.setEnabled(true);
  assert.deepEqual(input.readAxis(), zero);
  assert.deepEqual(actions, []);
  input.dispose();
  send(element, 'keydown', { key: 'd' });
  assert.deepEqual(input.readAxis(), zero);
});

test('joystick clamps its active pointer and clears on every release path', () => {
  const { joystick, input, send } = fixture();
  for (const release of ['pointerup', 'pointercancel', 'lostpointercapture']) {
    send(joystick, 'pointerdown', { pointerId: 1, clientX: 50, clientY: 50 });
    send(joystick, 'pointermove', { pointerId: 1, clientX: 500, clientY: 50 });
    assert.deepEqual(input.readAxis(), { x: 1, z: 0 });
    send(joystick, 'pointerup', { pointerId: 2 });
    assert.deepEqual(input.readAxis(), { x: 1, z: 0 });
    send(joystick, release, { pointerId: 1 });
    assert.deepEqual(input.readAxis(), zero);
  }
});
