import {
  Color, PerspectiveCamera, Scene, WebGLRenderer,
} from 'three';
import { createFollowCamera } from './camera.js';
import { createInput } from './input.js';
import { nearestTarget } from './interactions.js';
import { stepPosition } from './movement.js';
import { createAdaptiveDpr, initialDpr } from './performance.js';
import { createRobot } from './robot.js';
import { createState } from './state.js';
import { createWorld } from './world.js';

export function startGame({ container, joystick, onNearby, onMode, onFailure, onInteract }) {
  const canvas = document.createElement('canvas');
  const settings = { antialias: true, powerPreference: 'low-power' };
  const context = canvas.getContext('webgl2', { ...settings, alpha: false });
  if (!context) throw new Error('WebGL 2 unavailable');
  const renderer = new WebGLRenderer({ canvas, context, ...settings });
  const controller = new AbortController();
  const options = { signal: controller.signal };
  const state = createState();
  const scene = new Scene();
  scene.background = new Color(0x080f22);
  const camera = new PerspectiveCamera(44, 1, .1, 320);
  const follow = createFollowCamera(camera);
  let world;
  let robot;
  let input;
  let observer;
  let position;
  let target = null;
  let frame = 0;
  let lastTime = null;
  let time = 0;
  let reducedMotion = false;
  let disposed = false;
  let blurred = false;
  const mobile = matchMedia('(pointer: coarse)').matches || container.clientWidth < 650;
  const dpr = createAdaptiveDpr();
  let ratio = initialDpr(window.devicePixelRatio || 1, mobile);

  function dispose() {
    if (disposed) return;
    disposed = true;
    controller.abort();
    cancelAnimationFrame(frame);
    observer?.disconnect();
    input?.dispose();
    world?.dispose();
    robot?.dispose();
    renderer.dispose();
    if (!context.isContextLost()) renderer.forceContextLoss();
    canvas.remove();
  }

  function fail() {
    if (disposed) return;
    dispose();
    onFailure('A praça 3D foi interrompida. Projetos, currículo e contato continuam disponíveis.');
  }

  function resize() {
    const { clientWidth: width, clientHeight: height } = container;
    if (!width || !height) return;
    renderer.setPixelRatio(ratio);
    renderer.setSize(width, height, false);
    camera.zoom = width >= height ? .9 : 1;
    follow.resize(width / height);
    if (!document.hidden) renderer.render(scene, camera);
  }

  function publishNearby() {
    const eligible = state.canMove() ? nearestTarget(position, world.targets) : null;
    if (eligible !== target) {
      target = eligible;
      onNearby(target);
    }
  }

  function interact() {
    if (!state.canMove() || blurred || document.hidden) return;
    const eligible = nearestTarget(position, world.targets);
    if (eligible) onInteract(eligible);
  }

  function tick(now) {
    frame = 0;
    if (disposed || blurred || document.hidden || !state.canMove()) return;
    try {
      const elapsed = lastTime === null ? 0 : now - lastTime;
      const dt = Math.min(elapsed / 1000, .05);
      if (lastTime !== null) {
        const nextRatio = dpr.sample(now, elapsed, ratio);
        if (nextRatio !== ratio) {
          ratio = nextRatio;
          renderer.setPixelRatio(ratio);
        }
      }
      lastTime = now;
      time += dt;

      const axis = input.readAxis();
      const next = stepPosition(position, axis, dt, {
        bounds: world.bounds, colliders: world.colliders, speed: 4, radius: .4,
      });
      const moving = next.x !== position.x || next.z !== position.z;
      position = next;
      publishNearby();
      robot.update({ position, moving, time, reducedMotion });
      world.update(dt, reducedMotion, position);
      follow.update(position, dt, reducedMotion);
      renderer.render(scene, camera);
      frame = requestAnimationFrame(tick);
    } catch {
      fail();
    }
  }

  function refreshLoop() {
    lastTime = null;
    dpr.reset();
    cancelAnimationFrame(frame);
    frame = 0;
    if (disposed) return;
    const running = !blurred && !document.hidden && state.canMove();
    input.setEnabled(running);
    if (running) frame = requestAnimationFrame(tick);
  }

  try {
    world = createWorld();
    robot = createRobot();
    scene.add(world.group, robot.group);
    position = { ...world.spawn };
    robot.update({ position, moving: false, time, reducedMotion });
    world.update(0, reducedMotion, position);
    follow.snap(position);
    canvas.addEventListener('webglcontextlost', event => {
      event.preventDefault();
      fail();
    }, options);
    container.append(canvas);
    resize();
    input = createInput({
      element: window, joystick, onInteract: interact, onMenu: () => onMode('menu'),
    });
    input.setEnabled(false);
    function updateSize() {
      if (disposed || document.hidden) return;
      try {
        lastTime = null;
        dpr.reset();
        resize();
      } catch {
        fail();
      }
    }
    observer = new ResizeObserver(updateSize);
    observer.observe(container);
    document.addEventListener('visibilitychange', () => {
      updateSize();
      refreshLoop();
    }, options);
    window.addEventListener('blur', () => {
      blurred = true;
      refreshLoop();
    }, options);
    window.addEventListener('focus', () => {
      blurred = false;
      refreshLoop();
    }, options);
  } catch (error) {
    dispose();
    throw error;
  }

  return {
    setMode(mode) {
      if (disposed) return;
      state.setMode(mode);
      publishNearby();
      refreshLoop();
    },
    interact,
    setDestination(id) {
      if (!disposed) world.setDestination(id);
    },
    returnToPlaza() {
      if (disposed) return;
      position = { ...world.spawn };
      input.clear();
      robot.update({ position, moving: false, time, reducedMotion });
      world.update(0, reducedMotion, position);
      follow.snap(position);
      publishNearby();
      renderer.render(scene, camera);
    },
    setReducedMotion(value) {
      reducedMotion = value;
      if (value) follow.snap(position);
    },
    dispose,
  };
}


