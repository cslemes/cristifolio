import * as THREE from 'three';
import { createWorldTexture } from './world-textures.js';
import { bounds, colliders as benchColliders, scanObjects, spawn, targets } from './layout.js';

const labs = [
  { id: 'rag', name: 'Conhecimento conectado', accent: 0x55eeff, shade: 0x215d76 },
  { id: 'vision', name: 'Além do que se vê', accent: 0xd698ff, shade: 0x573580 },
  { id: 'rl', name: 'Aprender a decidir', accent: 0xd3a3ff, shade: 0x593988 },
  { id: 'carla', name: 'Percepção em movimento', accent: 0x68f2ff, shade: 0x216980 },
];

function createBuilder(group) {
  const geometries = {
    box: new THREE.BoxGeometry(),
    cylinder: new THREE.CylinderGeometry(.5, .5, 1, 12),
    hex: new THREE.CylinderGeometry(.5, .5, 1, 6),
    diamond: new THREE.OctahedronGeometry(.5),
    leaf: new THREE.IcosahedronGeometry(.5, 0),
    ring: new THREE.TorusGeometry(.5, .04, 5, 28),
  };
  const materials = new Set();
  const textures = new Set();
  const instances = new Set();
  const batches = new Map();
  const transform = new THREE.Object3D();
  let disposed = false;

  function material(color, luminous = false, map = null) {
    const result = luminous
      ? new THREE.MeshBasicMaterial({ color })
      : new THREE.MeshStandardMaterial({ color, map, roughness: .9, flatShading: true });
    if (map) textures.add(map);
    materials.add(result);
    return result;
  }

  function shape(geometry, material, size, position, rotation = [0, 0, 0]) {
    transform.position.set(...position);
    transform.rotation.set(...rotation);
    transform.scale.set(...size);
    transform.updateMatrix();
    const key = geometry + material.uuid;
    if (!batches.has(key)) batches.set(key, { geometry: geometries[geometry], material, matrices: [] });
    batches.get(key).matrices.push(transform.matrix.clone());
  }

  function sign(name, accent, x, z) {
    if (typeof document === 'undefined') return;
    const canvas = document.createElement('canvas');
    canvas.width = 768;
    canvas.height = 112;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.fillStyle = '#0b1124';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.fillStyle = '#' + accent.toString(16).padStart(6, '0');
    ctx.fillRect(0, 0, canvas.width, 5);
    ctx.fillRect(0, 107, canvas.width, 5);
    ctx.fillStyle = '#effaff';
    ctx.font = 'bold 44px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(name, 384, 56, 730);
    const map = new THREE.CanvasTexture(canvas);
    map.colorSpace = THREE.SRGBColorSpace;
    textures.add(map);
    const label = new THREE.SpriteMaterial({ map, depthWrite: false, toneMapped: false });
    materials.add(label);
    const sprite = new THREE.Sprite(label);
    sprite.position.set(x, 3.46, z);
    sprite.scale.set(5.7, .83, 1);
    group.add(sprite);
  }

  return {
    shape,
    box: (material, size, position, rotation) => shape('box', material, size, position, rotation),
    material,
    sign,
    finish() {
      for (const { geometry, material, matrices } of batches.values()) {
        const mesh = new THREE.InstancedMesh(geometry, material, matrices.length);
        matrices.forEach((matrix, i) => mesh.setMatrixAt(i, matrix));
        mesh.instanceMatrix.needsUpdate = true;
        mesh.computeBoundingSphere();
        group.add(mesh);
        instances.add(mesh);
      }
    },
    dispose() {
      if (disposed) return;
      disposed = true;
      instances.forEach(mesh => mesh.dispose());
      Object.values(geometries).forEach(geometry => geometry.dispose());
      materials.forEach(material => material.dispose());
      textures.forEach(texture => texture.dispose());
    },
  };
}

function buildPlaza(builder, palette) {
  const { box, shape } = builder;
  const { foundation, pavement, inset, road, marking, cyan, violet } = palette;
  box(foundation, [168, .75, 168], [0, -.57, 0]);
  box(pavement, [41, .21, 41], [0, -.135, 0]);
  box(inset, [38.4, .025, 38.4], [0, -.022, 0]);
  for (const side of [-1, 1]) {
    box(road, [40, .018, .42], [0, -.004, side * 19.5]);
    box(road, [.42, .018, 40], [side * 19.5, -.004, 0]);
    box(side === 1 ? cyan : violet, [38, .012, .045], [0, .007, side * 19.5]);
    box(side === 1 ? violet : cyan, [.045, .012, 38], [side * 19.5, .007, 0]);
  }

  for (let offset = -18; offset <= 18; offset += 3) {
    box(pavement, [.018, .007, 38], [offset, -.004, 0]);
    box(pavement, [38, .007, .018], [0, -.004, offset]);
  }

  for (const { x, z, id } of targets.filter(target => target.kind === 'project')) {
    const accent = (id === 'rag' || id === 'carla') ? cyan : violet;
    const length = Math.hypot(x, z);
    const angle = Math.atan2(x, z);
    const rotation = [0, angle, 0];
    box(road, [2.5, .013, length - 3.5], [x * .65, .003, z * .65], rotation);
    for (const side of [-1, 1]) {
      const dx = Math.cos(angle) * 1.17 * side;
      const dz = -Math.sin(angle) * 1.17 * side;
      box(marking, [.045, .009, length - 3.7], [x * .65 + dx, .013, z * .65 + dz], rotation);
      for (const t of [.36, .53, .7, .87, 1.01]) {
        box(accent, [.068, .012, .46], [x * t + dx, .019, z * t + dz], rotation);
      }
    }
  }

  shape('hex', pavement, [7.2, .035, 7.2], [0, .005, 0]);
  shape('hex', road, [5.9, .016, 5.9], [0, .03, 0]);
  shape('ring', cyan, [3.6, 3.6, .32], [0, .045, 0], [-Math.PI / 2, 0, Math.PI / 6]);
  shape('hex', marking, [1.06, .012, 1.06], [0, .048, 0]);
  shape('hex', road, [.84, .014, .84], [0, .055, 0]);
  box(cyan, [.14, .012, .5], [0, .065, 0]);
  box(cyan, [.5, .012, .14], [0, .065, 0]);

  const laneLength = bounds.maxZ - 3.45;
  const laneZ = (bounds.maxZ + 3.45) / 2;
  box(road, [2.55, .012, laneLength], [0, .003, laneZ]);
  for (const side of [-1, 1]) {
    box(marking, [.048, .012, laneLength], [side * 1.2, .011, laneZ]);
    for (const z of [4.36, 7.95, 12.5, 17.2]) {
      box(cyan, [.046, .012, .41], [side * .141, .019, z], [0, side * Math.PI / 4, 0]);
    }
  }
  shape('hex', pavement, [1.8, .014, 1.8], [spawn.x, .017, spawn.z]);
  for (const side of [-1, 1]) {
    box(cyan, [.44, .012, .065], [spawn.x + .65 * side, .027, spawn.z]);
  }
}

function buildLab(builder, palette, lab, bench) {
  const { box, shape, material, sign } = builder;
  const { pavement, inset, road, marking, black, shell, clearBlue, pink, orange } = palette;
  const { x, z } = bench;
  const accent = material(lab.accent, true);
  const shade = material(lab.shade);
  const b = (m, size, [dx, y, dz], rotation) => box(m, size, [x + dx, y, z + dz], rotation);
  const s = (geometry, m, size, [dx, y, dz], rotation) => shape(geometry, m, size, [x + dx, y, z + dz], rotation);

  // Flush deck markings extend beyond the bench. Its pillars and worktop fit its collider.
  s('hex', shade, [8.7, .022, 8.7], [0, .003, 0], [0, Math.PI / 6, 0]);
  s('hex', pavement, [8.48, .019, 8.48], [0, .015, 0], [0, Math.PI / 6, 0]);
  s('hex', inset, [7.95, .017, 7.95], [0, .026, 0], [0, Math.PI / 6, 0]);
  for (const side of [-1, 1]) {
    b(accent, [.065, .01, 2.7], [side * 3.1, .043, 0]);
    b(shade, [.43, .01, .045], [side * 3.1, .043, -1.4]);
    b(shade, [.43, .01, .045], [side * 3.1, .043, 1.4]);
    b(accent, [.45, .01, .07], [side * .85, .044, -Math.sign(z) * 3.28]);
    b(road, [.28, 2.72, .24], [side * 1.33, 1.4, -.84]);
    b(accent, [.045, 2.62, .027], [side * 1.33, 1.4, -.71]);
  }
  b(road, [2.99, .24, .36], [0, 2.87, -.76]);
  b(shade, [3.35, .17, .84], [0, 3.03, -.53]);
  b(accent, [3.35, .048, .043], [0, 3.04, -.09]);
  b(road, [2.96, .49, 1.78], [0, .29, .07]);
  b(shade, [2.98, .12, 1.86], [0, .57, .06]);
  b(black, [2.82, .1, 1.7], [0, .675, .06]);
  b(accent, [2.57, .035, .028], [0, .552, .977]);
  b(marking, [.23, .057, .026], [-1.18, .225, .971]);
  b(marking, [.23, .057, .026], [1.18, .225, .971]);
  sign(lab.name, lab.accent, x, z + .13);

  if (lab.id === 'rag') {
    s('hex', shade, [.95, .18, .95], [0, .81, 0]);
    s('diamond', accent, [.76, 1.04, .76], [0, 1.41, 0], [.12, .4, .16]);
    s('ring', marking, [1.1, 1.1, .45], [0, 1.2, 0], [Math.PI / 2.8, 0, 0]);
    for (const side of [-1, 1]) {
      for (let i = 0; i < 3; i++) {
        b(i === 1 ? shade : shell, [.52, .048, .62], [side * .95, .755 + i * .055, .11], [0, side * i * -.13, 0]);
      }
      b(accent, [.35, .009, .035], [side * .95, .897, .16]);
    }
  }

  if (lab.id === 'vision') {
    for (const side of [-1, 1]) {
      b(shade, [.2, 1, .32], [side * .91, 1.18, -.02]);
      b(accent, [.04, .93, .042], [side * .799, 1.18, .082]);
    }
    b(shade, [2.02, .22, .42], [0, 1.68, -.01]);
    b(accent, [1.57, .032, .055], [0, 1.56, .09]);
    s('hex', shell, [.74, .11, .74], [0, .79, .12]);
    s('diamond', pink, [.37, .47, .37], [0, 1.03, .12], [0, .8, .2]);
    b(accent, [1.4, .02, .03], [0, .74, .46]);
  }

  if (lab.id === 'rl') {
    s('hex', shade, [1.65, .1, 1.65], [0, .77, .02]);
    s('hex', inset, [1.49, .035, 1.49], [0, .834, .02]);
    s('ring', accent, [1.42, 1.42, .18], [0, .862, .02], [Math.PI / 2, 0, 0]);
    for (const side of [-1, 1]) {
      b(shade, [.33, .3, .5], [side * 1.12, .875, -.1]);
      b(accent, [.1, .04, .05], [side * 1.12, 1.04, -.1]);
      b(shell, [.16, .31, .2], [side * .32, 1.18, .02], [0, 0, side * .33]);
      b(black, [.19, .16, .33], [side * .17, .96, .02]);
    }
    b(shell, [.46, .27, .32], [0, 1.16, .02]);
    b(shade, [.28, .08, .24], [0, 1.33, .02]);
    b(shell, [.49, .29, .37], [0, 1.51, .02]);
    b(black, [.36, .13, .04], [0, 1.51, .212]);
    b(accent, [.23, .057, .04], [0, 1.52, .24]);
  }

  if (lab.id === 'carla') {
    b(road, [2.7, .054, 1.37], [0, .756, .05]);
    for (const side of [-1, 1]) {
      b(accent, [2.56, .025, .034], [0, .795, side * .62 + .05]);
      b(shade, [.095, .29, .095], [side * 1.24, .94, -.5]);
      b(accent, [.14, .06, .14], [side * 1.24, 1.11, -.5]);
    }
    for (const dx of [-1.05, -.68, -.31, .06, .43, .8, 1.17]) {
      b(marking, [.18, .025, .028], [dx, .795, .092]);
    }
    buildVehicle(builder, palette, [x + .16, .79, z + .34], .67, orange);
    s('hex', clearBlue, [.93, .04, .93], [-.67, .825, -.18]);
  }
}

function buildVehicle(builder, palette, origin, scale, color) {
  const { box, shape } = builder;
  const { black, clearBlue, shell, pink } = palette;
  const position = offset => origin.map((value, i) => value + offset[i] * scale);
  const scaleSize = size => size.map(value => value * scale);
  const b = (material, size, offset) => box(material, scaleSize(size), position(offset));
  b(black, [1.22, .18, .62], [0, .16, 0]);
  b(color, [1.29, .22, .66], [0, .27, 0]);
  b(clearBlue, [.61, .22, .55], [-.08, .47, 0]);
  b(color, [.58, .078, .56], [-.105, .573, 0]);
  for (const end of [-1, 1]) {
    for (const side of [-1, 1]) {
      shape('cylinder', black, scaleSize([.29, .14, .29]), position([end * .42, .145, side * .33]), [Math.PI / 2, 0, 0]);
      b(end > 0 ? shell : pink, [.028, .07, .135], [end * .655, .297, side * .214]);
    }
  }
}

function buildScanDisplays(builder, palette) {
  const { box, shape } = builder;
  const { road, shade, marking, cyan, shell, orange, soil, green, mint, pink } = palette;
  return scanObjects.map(({ id, x, z }) => {
    const direction = id === 'crate' ? -1 : Math.sign(x);
    const displayX = x + direction * 1.38;
    const b = (material, size, [dx, y, dz], rotation) => box(material, size, [displayX + dx, y, z + dz], rotation);
    const s = (geometry, material, size, [dx, y, dz], rotation) => shape(geometry, material, size, [displayX + dx, y, z + dz], rotation);

    shape('hex', road, [.94, .013, .94], [x, .02, z]);
    box(marking, [.14, .009, .045], [x, .033, z - .29]);
    box(cyan, [.14, .009, .045], [x, .033, z + .29]);
    b(road, [1.37, .21, 1.18], [0, .11, 0]);
    b(shade, [1.31, .07, 1.12], [0, .25, 0]);
    b(marking, [.8, .034, .02], [0, .199, .6]);

    if (id === 'pizza') {
      s('cylinder', shell, [1.03, .047, 1.03], [0, .307, 0]);
      s('cylinder', soil, [.96, .115, .96], [0, .385, 0]);
      s('cylinder', orange, [.83, .035, .83], [0, .452, 0]);
      for (let i = 0; i < 6; i++) {
        const angle = i * Math.PI / 3;
        s('cylinder', pink, [.125, .025, .125], [.26 * Math.sin(angle), .478, .26 * Math.cos(angle)]);
      }
    }

    if (id === 'plant') {
      s('hex', shell, [.66, .43, .66], [0, .5, 0]);
      s('hex', soil, [.59, .045, .59], [0, .72, 0]);
      b(green, [.088, .75, .088], [0, 1.06, 0]);
      s('leaf', mint, [.48, .31, .31], [-.15, 1.1, 0], [0, 0, -.48]);
      s('leaf', green, [.52, .33, .31], [.16, 1.26, 0], [0, 0, .45]);
      s('leaf', mint, [.33, .49, .29], [-.04, 1.41, .04], [0, 0, .44]);
    }

    if (id === 'vehicle') {
      buildVehicle(builder, palette, [displayX, .29, z], 1, orange);
    }

    if (id === 'antenna') {
      s('hex', shell, [.55, .16, .55], [0, .37, 0]);
      b(shade, [.105, 1.26, .1], [0, .95, 0]);
      b(shell, [.69, .11, .095], [0, 1.45, 0], [0, 0, -.29]);
      b(cyan, [.39, .054, .052], [.02, 1.57, .03], [0, 0, -.29]);
      s('ring', shell, [.58, .58, .54], [0, 1.22, 0], [-.61, 0, -.29]);
    }

    if (id === 'crate') {
      b(soil, [.85, .72, .78], [0, .645, 0]);
      for (const y of [.33, .97]) b(orange, [.9, .07, .84], [0, y, 0]);
      for (const side of [-1, 1]) {
        b(shade, [.077, .68, .84], [side * .416, .65, 0]);
      }
      b(orange, [.075, .73, .021], [0, .66, .409], [0, 0, -Math.PI / 4]);
      b(marking, [.17, .095, .028], [.24, .8, .423]);
    }

    return { minX: displayX - .69, maxX: displayX + .69, minZ: z - .61, maxZ: z + .61 };
  });
}

function buildSkyline(builder, palette) {
  const { box } = builder;
  const { foundation, building, buildingAlt, road, shade, marking, cyan, violet } = palette;
  for (const side of [-1, 1]) {
    box(road, [122, .12, 3.8], [0, -.08, 22.5 * side]);
    box(road, [3.8, .12, 122], [22.5 * side, -.08, 0]);
    box(marking, [123, .02, .074], [0, -.009, 21.6 * side]);
    box(marking, [.074, .02, 123], [21.6 * side, -.009, 0]);
  }

  for (let i = 0; i < 31; i++) {
    const row = i < 13 ? 0 : i < 21 ? 1 : 2;
    const index = row === 0 ? i : row === 1 ? i - 13 : i - 21;
    const width = 2.8 + (i * 7 % 5) * .42;
    const height = 3.5 + (i * 11 % 17) * .47;
    const x = row === 0 ? -37 + index * 6.3 : (row === 1 ? -1 : 1) * (25.8 + i % 3);
    const z = row === 0 ? -25.8 - i % 4 * .95 : -23 + index * 5.5;
    const frame = i % 3 ? building : buildingAlt;
    const accent = i % 2 ? cyan : violet;
    box(foundation, [width + .57, .34, width + .62], [x, -.05, z]);
    box(frame, [width, height, width], [x, height / 2 + .12, z]);
    box(road, [width + .21, .24, width + .23], [x, height + .11, z]);
    box(shade, [width * .65, .55, width * .59], [x + .12, height + .49, z]);
    box(accent, [width * .66, .038, .041], [x + .12, height + .67, z + width * .3]);
    for (let j = 1; j <= Math.floor(height); j++) {
      for (const col of [-1, 0, 1]) {
        if ((i * 3 + j * 7 + col) % 7 === 0) continue;
        const windowMaterial = (i + j + col) % 4 ? marking : accent;
        box(windowMaterial, [width * .14, .135, .025], [x + col * width * .26, j - .18, z + width / 2 + .015]);
      }
      if (row !== 0) {
        const side = row === 1 ? 1 : -1;
        box(marking, [.026, .11, width * .44], [x + side * (width / 2 + .016), j - .23, z]);
      }
    }
  }

  for (let i = 0; i < 18; i++) {
    const x = -56 + i * 6.5;
    const z = -44 - i % 5 * 2.8;
    const h = 6 + i * 3 % 12;
    box(i % 3 ? building : buildingAlt, [3.4, h, 3.8], [x, h / 2, z]);
    box(shade, [3.7, .2, 4], [x, h, z]);
    box(i % 2 ? cyan : violet, [.28, .13, .08], [x, h + .1, z + 2.01]);
  }
}

export function createWorld() {
  const group = new THREE.Group();
  group.name = 'Praça dos laboratórios';
  const builder = createBuilder(group);
  const { material } = builder;
  const grassMap = createWorldTexture('grass');
  const stoneMap = createWorldTexture('stone');
  const palette = {
    foundation: material(0x171e35), pavement: material(0x2b3754, false, stoneMap), inset: material(0x232f4c, false, grassMap),
    road: material(0x111b31), black: material(0x0b1020), shade: material(0x36486c),
    marking: material(0x51849b, true), cyan: material(0x5aeaff, true), violet: material(0xb37cff, true),
    building: material(0x17243a), buildingAlt: material(0x202943),
    shell: material(0xb9d6e7), clearBlue: material(0x62adcc, true), pink: material(0xff7188, true),
    orange: material(0xf5ab60), soil: material(0x905b47), green: material(0x34846b), mint: material(0x76d9aa),
  };

  buildPlaza(builder, palette);
  labs.forEach((lab, index) => {
    const { minX, maxX, minZ, maxZ } = benchColliders[index];
    buildLab(builder, palette, lab, { x: (minX + maxX) / 2, z: (minZ + maxZ) / 2 });
  });
  const displayColliders = buildScanDisplays(builder, palette);
  buildSkyline(builder, palette);
  builder.finish();

  const sky = new THREE.HemisphereLight(0xc4d4ff, 0x333357, 2.2);
  const key = new THREE.DirectionalLight(0xb7e5ff, 1.65);
  key.position.set(-14, 20, 9);
  group.add(sky, key);

  return { group, targets, colliders: [...benchColliders, ...displayColliders], bounds, spawn, dispose: builder.dispose };
}
