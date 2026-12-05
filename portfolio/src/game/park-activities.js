import { Group } from 'three';

const lerp = (a, b, t) => a + (b - a) * t;
const clamp = t => Math.max(0, Math.min(1, t));
const near = (player, root) => player && Math.hypot(player.x - root.position.x, player.z - root.position.z) < 2;

// All visible pieces use the park's existing geometry and material batches.
export function createParkActivities(group, part, dog, visitor, gardener) {
  let playTime = 0, gardenTime = 0, flightTime = 0;
  const ball = new Group(); ball.name = 'Bola do cachorro'; group.add(ball);
  part(ball, 3, [.35, .35, .35], [0, 0, 0]);
  part(ball, 2, [.37, .08, .37], [0, 0, 0]);

  const can = new Group(); gardener.limbs[3].add(can); can.position.set(0, -.5, .18);
  part(can, 4, [.36, .34, .36], [0, 0, 0]);
  part(can, 2, [.12, .12, .42], [0, .06, .3], -.4);
  const drops = Array.from({ length: 5 }, () => part(group, 2, [.05, .13, .05], [0, 0, 0]));
  const beds = [-9, -7, -5];
  for (const x of beds) {
    part(group, 1, [1.25, .18, .8], [x, .09, 17.2]);
    for (const dx of [-.4, 0, .4]) {
      part(group, 0, [.06, .4, .06], [x + dx, .36, 17.2]);
      part(group, dx === 0 ? 3 : 5, [.24, .14, .24], [x + dx, .6, 17.2]);
    }
  }

  const birds = Array.from({ length: 4 }, (_, i) => {
    const root = new Group(); root.name = `Pássaro robótico ${i + 1}`; root.userData.parkBird = true; group.add(root);
    part(root, i % 2 ? 4 : 0, [.24, .25, .65], [0, 0, 0]);
    part(root, 3, [.13, .1, .24], [0, .02, .42]);
    part(root, 2, [.26, .07, .13], [0, .11, .15]);
    part(root, 1, [.35, .07, .3], [0, 0, -.4]);
    const wings = [-1, 1].map(side => {
      const wing = new Group(); wing.position.x = side * .12; root.add(wing);
      part(wing, i % 2 ? 0 : 4, [.85, .07, .38], [side * .42, 0, -.05]);
      part(wing, 2, [.3, .04, .4], [side * .75, 0, -.05]);
      return wing;
    });
    return { root, wings };
  });

  function stride(actor, time, walking) {
    const swing = walking ? Math.sin(time * 9) * .4 : 0;
    actor.body.position.y = walking ? Math.abs(swing) * .06 : 0;
    actor.limbs.forEach((limb, i) => { limb.rotation.x = swing * (i === 0 || i === 3 ? 1 : -1); });
  }
  function play() {
    const t = playTime % 12;
    const phase = t < 1.2 ? 'throw' : t < 4.5 ? 'fetch' : t < 8 ? 'return' : 'pet';
    dog.root.userData.activity = visitor.root.userData.activity = phase;
    visitor.root.position.set(4.8, 0, 16); visitor.root.rotation.y = Math.PI / 2;
    stride(visitor, t, false);
    visitor.limbs[3].rotation.x = t < 1.2 ? -1.2 - Math.sin(t / 1.2 * Math.PI) : t >= 8 ? -1.35 + Math.sin(t * 5) * .18 : -.25;
    const x = t < 1.2 ? 6.4 : t < 4.5 ? lerp(6.4, 10.55, (t - 1.2) / 3.3) : t < 8 ? lerp(10.55, 6.4, (t - 4.5) / 3.5) : 6.4;
    dog.root.position.set(x, 0, 16);
    dog.root.rotation.y = t < 4.5 ? Math.PI / 2 : t < 5 ? lerp(Math.PI / 2, -Math.PI / 2, (t - 4.5) * 2) : t < 11 ? -Math.PI / 2 : lerp(-Math.PI / 2, Math.PI / 2, t - 11);
    stride(dog, t, phase === 'fetch' || phase === 'return');
    if (t < .8) ball.position.set(5.4, 1.35, 15.55);
    else if (t < 2.8) {
      const u = (t - .8) / 2;
      ball.position.set(lerp(5.4, 11.5, u), lerp(1.35, .2, u) + 2.4 * Math.sin(Math.PI * u), lerp(15.55, 16, u));
    } else if (t < 4.5) ball.position.set(11.5, .2, 16);
    else if (t < 8) ball.position.set(x + Math.sin(dog.root.rotation.y) * .95, lerp(.2, .86, clamp((t - 4.5) * 2)), 16 + Math.cos(dog.root.rotation.y) * .95);
    else ball.position.set(lerp(5.45, 5.4, clamp(t - 8)), lerp(.86, 1.35, clamp(t - 8)), lerp(16, 15.55, clamp(t - 8)));
    ball.rotation.y = playTime * 3;
  }
  function garden() {
    const step = Math.floor(gardenTime / 8) % 4, t = gardenTime % 8;
    const targets = [-9, -7, -5, -7], previous = targets[(step + 3) % 4];
    const walking = t < 3;
    gardener.root.userData.activity = walking ? 'walk' : 'water';
    gardener.root.position.set(lerp(previous, targets[step], clamp(t / 3)), 0, 16);
    gardener.root.rotation.y = walking ? Math.sign(targets[step] - previous) * Math.PI / 2 : 0;
    stride(gardener, gardenTime, walking);
    if (!walking) gardener.limbs[3].rotation.x = -.8 + Math.sin(t * 2) * .08;
    drops.forEach((drop, i) => {
      drop.scale.setScalar(walking ? 0 : 1);
      drop.scale.multiplyScalar(.06); drop.scale.y *= 2;
      const fall = (t * 1.4 + i / drops.length) % 1;
      drop.position.set(gardener.root.position.x + .4 - fall * .3, 1.05 - fall * .5, 16.65 + fall * .55);
    });
  }
  function fly() {
    birds.forEach(({ root, wings }, i) => {
      const a = flightTime * .22 + i * 1.5;
      root.position.set(Math.cos(a) * (9 + i), 6.5 + i * .5 + Math.sin(a * 2) * .35, -3 + Math.sin(a) * (6 + i));
      root.rotation.y = Math.atan2(-Math.sin(a) * (9 + i), Math.cos(a) * (6 + i));
      root.rotation.z = .12 * Math.sin(a);
      wings.forEach((wing, side) => { wing.rotation.z = Math.sin(flightTime * 6 + i) * .5 * (side ? 1 : -1); });
    });
  }
  play(); garden(); fly();
  return {
    update(dt, player) {
      // The pair and ball share a clock, so yielding to the player never splits the action.
      const inPlayArea = player && player.x > 2.8 && player.x < 13 && Math.abs(player.z - 16) < 2;
      if (!inPlayArea) { playTime += dt; play(); }
      if (!near(player, gardener.root)) { gardenTime += dt; garden(); }
      flightTime += dt; fly();
    },
  };
}
