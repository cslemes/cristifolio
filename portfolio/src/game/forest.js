import { targets, spawn } from './layout.js';

// Static, instanced scenery. Keep tall foliage outside the playable clearing.
export function buildForest(builder, palette) {
  const { box, shape, material } = builder;
  const { foundation, pavement, inset, road, shell, cyan, orange, soil, green } = palette;
  const bark = material(0x675746);
  const moss = material(0x7d9655);
  const water = material(0x3e93ac, true);
  const waterLight = material(0x89c9cf, true);
  const leaves = [0x6d995b, 0x429782, 0xb7a654, 0x718f9c].map(color => material(color));
  const flowers = [0xc29ae8, 0xef9b88, 0xf5d98b].map(color => material(color, true));
  const distant = [material(0x91aaa1), material(0xa3bab0)];
  const shadow = material(0x304c42, true);
  shadow.transparent = true;
  shadow.opacity = .14;
  shadow.depthWrite = false;
  const colliders = [{ minX: 14.05, maxX: 19.35, minZ: -4.15, maxZ: 4.15 }];
  let seed = 891;
  const random = () => ((seed = seed * 16807 % 2147483647) - 1) / 2147483646;

  box(foundation, [168, .7, 168], [0, -.5, 0]);
  box(inset, [168, .04, 168], [0, -.13, 0]);
  box(inset, [41, .14, 41], [0, -.07, 0]);

  // Flat paths preserve the game's planar movement and its existing targets.
  for (const { x, z, kind } of targets) {
    if (kind !== 'project') continue;
    const angle = Math.atan2(x, z);
    for (let step = 2; step <= 9; step++) {
      const t = step / 9;
      box(pavement, [2.15, .025, 1.3], [x * t, .014, z * t], [0, angle, 0]);
    }
    const length = Math.hypot(x, z);
    const dx = Math.cos(angle) * 1.23, dz = -Math.sin(angle) * 1.23;
    box(road, [.085, .035, length - 2], [x * .6 + dx, .03, z * .6 + dz], [0, angle, 0]);
    for (const t of [.35, .55, .75, .95]) {
      box(road, [.24, .13, .32], [x * t + dx, .06, z * t + dz], [0, angle, 0]);
      box(cyan, [.13, .025, .18], [x * t + dx, .14, z * t + dz], [0, angle, 0]);
    }
  }
  for (let z = 3; z <= 19; z += 1.5) box(pavement, [2.3, .025, 1.35], [0, .014, z]);
  shape('hex', pavement, [7.2, .035, 7.2], [0, .018, 0]);
  shape('hex', road, [5.9, .02, 5.9], [0, .045, 0]);
  shape('ring', cyan, [4.9, 4.9, .4], [0, .065, 0], [-Math.PI / 2, 0, 0]);
  for (let i = 0; i < 8; i++) {
    const a = i * Math.PI / 4;
    box(shell, [.25, .02, .5], [Math.sin(a) * 2.7, .065, Math.cos(a) * 2.7], [0, a, 0]);
  }
  shape('hex', pavement, [1.8, .025, 1.8], [spawn.x, .03, spawn.z]);

  // Reservoir lives east of the routes; its collider matches the visible rim.
  box(road, [5, .12, 8], [16.7, 0, 0]);
  box(water, [4.65, .025, 7.6], [16.7, .07, 0]);
  for (const side of [-1, 1]) {
    box(pavement, [.3, .22, 8.2], [16.7 + side * 2.5, .08, 0]);
    for (let z = -3.5; z <= 3.5; z += 1) {
      box(shell, [.35, .14, .85], [16.7 + side * 2.5, .22, z]);
      box(cyan, [.09, .025, .35], [16.7 + side * 2.5, .31, z]);
    }
    box(pavement, [5.3, .22, .3], [16.7, .08, side * 4]);
  }
  for (let i = 0; i < 15; i++) box(waterLight, [.3 + random() * .7, .01, .035], [15 + random() * 3.3, .091, -3.5 + random() * 7]);

  function tree(x, z, height, index) {
    const crown = leaves[index % leaves.length];
    shape('shadow', shadow, [height * 1.3, height * .75, 1], [x + .4, .008, z + .2], [-Math.PI / 2, 0, 0]);
    shape('cylinder', bark, [.5, height * .65, .5], [x, height * .325, z]);
    for (let k = 0; k < 3; k++) {
      shape('canopy', crown, [height * .8, height * .43, height * .68],
        [x + (k - 1) * height * .18, height * (.65 + k * .1), z + (k % 2) * .5], [0, k * .8, 0]);
    }
    if (index % 4 === 0) {
      shape('cylinder', road, [.7, .55, .7], [x, .7, z]);
      box(cyan, [.1, .22, .05], [x, .75, z + .36]);
    }
  }
  // Background and side groves; low foreground plants avoid camera occlusion.
  for (let i = 0; i < 13; i++) tree(-34 + i * 5.5, -24 - random() * 8, 4.5 + random() * 2.2, i);
  for (const side of [-1, 1]) {
    for (let i = 0; i < 8; i++) tree(side * (24 + random() * 5), -18 + i * 5.5, 3.5 + random() * 2, i + (side > 0 ? 1 : 0));
  }
  for (const [index, [x, z]] of [[-17, -15], [-17, -1], [-17, 12], [17, -15], [18, 12], [-5, -17], [5, -17]].entries()) {
    tree(x, z, 3.8, index);
    colliders.push({ minX: x - .35, maxX: x + .35, minZ: z - .35, maxZ: z + .35 });
  }
  for (let i = 0; i < 16; i++) {
    const x = -58 + i * 8;
    shape('mountain', distant[i % 2], [15 + random() * 9, 9 + random() * 16, 15], [x, 2, -46 - random() * 15], [0, i, 0]);
  }
  // Rocks and old sensors are beyond the playable bounds.
  for (let i = 0; i < 26; i++) {
    const a = i / 26 * Math.PI * 2;
    const x = Math.cos(a) * 31, z = Math.sin(a) * 31;
    shape('leaf', i % 3 ? pavement : soil, [1.3 + random(), .7 + random(), 1.7], [x, .25, z], [0, a, .15]);
  }
  for (const [x, z] of [[-22, -15], [22, -16], [-23, 8]]) {
    shape('cylinder', road, [.7, 3, .7], [x, 1.5, z]);
    shape('hex', shell, [1, .6, 1], [x, 3, z]);
    shape('hex', cyan, [.75, .12, .75], [x, 3.37, z]);
    box(bark, [.13, 3, .14], [x + .35, 1.5, z], [0, 0, -.12]);
  }
  for (const side of [-1, 1]) {
    box(road, [1.1, 6, 1.4], [side * 4, 3, -23]);
    box(shell, [1.3, 2.4, 1.6], [side * 4, 4.6, -23]);
    box(cyan, [.12, 1.8, .03], [side * 4, 4.6, -22.18]);
    box(shell, [2.7, .65, 1.4], [side * 3.1, 6.05, -23], [0, 0, side * .12]);
    box(moss, [2, .12, 1.5], [side * 3.5, 6.5, -23]);
  }
  box(road, [3, .8, 1.3], [-23, .4, 0]);
  box(shell, [1.8, .5, 1.4], [-23.4, .95, 0], [0, -.2, 0]);
  box(moss, [1.7, .15, 1.45], [-23.4, 1.27, 0]);
  box(orange, [.6, .12, .04], [-22.6, .7, .67]);

  // Avoid the central interaction area, paths, terminals and reservoir.
  function clearForPlant(x, z) {
    return Math.hypot(x, z) > 4.5 && Math.abs(x) > 1.8 &&
      Math.abs(Math.abs(x) - Math.abs(z)) > 2.4 &&
      !(x > 13.7 && x < 19.7 && Math.abs(z) < 4.6) &&
      targets.every(t => Math.hypot(x - t.x, z - t.z) > 3.6);
  }
  for (let i = 0; i < 1100; i++) {
    const x = (random() - .5) * 40, z = (random() - .5) * 40;
    if (!clearForPlant(x, z)) continue;
    const h = .18 + random() * .3;
    shape('blade', i % 3 ? moss : green, [.12, h, .12], [x, h / 2, z], [0, random() * 6, .1]);
    if (i % 8 === 0) {
      shape('leaf', flowers[i % 3], [.17, .12, .17], [x, h + .08, z]);
      box(green, [.025, h, .025], [x, h / 2, z]);
    }
  }
  return colliders;
}
