import * as THREE from 'three';
import { createWorldTexture } from './world-textures.js';
import { buildForest } from './forest.js';
import { buildIsland, createStarfield } from './island.js';
import { createParkLife } from './park-life.js';
import { projects } from '../data/portfolio.js';
import { bounds, colliders as benchColliders, guideTarget, scanObjects, spawn, targets } from './layout.js';

const labs = [
  { id: 'rag', name: 'Conhecimento conectado', accent: 0x76e6da, shade: 0x457c75 },
  { id: 'vision', name: 'Além do que se vê', accent: 0xd1a7ec, shade: 0x796789 },
  { id: 'rl', name: 'Aprender a decidir', accent: 0xf1ca77, shade: 0x90805a },
  { id: 'carla', name: 'Percepção em movimento', accent: 0xf5a18c, shade: 0x967969 },
  { id: 'quantum', name: projects.quantum.title, accent: 0x8bb4ff, shade: 0x52698a },
  { id: 'words', name: projects.words.title, accent: 0xffda85, shade: 0x88784d },
];

function createBuilder(group) {
  const geometries = {
    box: new THREE.BoxGeometry(),
    cylinder: new THREE.CylinderGeometry(.5, .5, 1, 12),
    hex: new THREE.CylinderGeometry(.5, .5, 1, 6),
    diamond: new THREE.OctahedronGeometry(.5),
    leaf: new THREE.IcosahedronGeometry(.5, 0),
    canopy: new THREE.IcosahedronGeometry(.5, 1),
    islandTop: new THREE.CylinderGeometry(1, 1, 1, 8),
    islandShoulder: new THREE.CylinderGeometry(1, 28 / 29, 1, 8),
    islandBody: new THREE.CylinderGeometry(1, 24 / 28, 1, 8),
    islandTip: new THREE.CylinderGeometry(1, 7 / 24, 1, 8),
    blade: new THREE.ConeGeometry(.5, 1, 3),
    shadow: new THREE.CircleGeometry(.5, 16),
    ring: new THREE.TorusGeometry(.5, .04, 5, 28),
    slimRing: new THREE.TorusGeometry(.5, .002, 5, 48),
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
  for (const side of [-1, 1]) {
    b(shell, [.34, 1.05, .31], [side * 1.3, 1.15, -.79]);
    b(shell, [.84, .28, .86], [side * 1.15, 3.06, -.53]);
    b(palette.green, [.9, .06, .88], [side * 1.13, 3.23, -.53]);
    b(palette.soil, [.06, 1.65, .05], [side * 1.41, 1.35, -.65], [0, 0, side * .035]);
  }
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
  if (lab.id === 'quantum') {
    for (const y of [1.1, 1.48, 1.86]) s('ring', accent, [1.3, 1.3, .4], [0, y, 0], [Math.PI / 2.8, y, 0]);
    s('diamond', accent, [.42, .72, .42], [0, 1.51, 0]);
  }
  if (lab.id === 'words') {
    for (const [i, x] of [-.86, 0, .86].entries()) {
      b(i === 1 ? accent : shell, [.62, .5, .55], [x, .98 + (i % 2) * .28, .02], [0, (i - 1) * .15, 0]);
      b(black, [.21, .11, .03], [x, 1.02 + (i % 2) * .28, .31]);
    }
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

    shape('hex', road, [.94, .013, .94], [x, .05, z]);
    box(marking, [.14, .009, .045], [x, .063, z - .29]);
    box(cyan, [.14, .009, .045], [x, .063, z + .29]);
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

export function createWorld() {
  const group = new THREE.Group();
  group.name = 'Ilha do bosque artificial';
  const builder = createBuilder(group);
  const { material } = builder;
  const grassMap = createWorldTexture('grass');
  const stoneMap = createWorldTexture('stone');
  const palette = {
    pavement: material(0xb5b69c, false, stoneMap), inset: material(0x88a665, false, grassMap),
    road: material(0x2f4649), black: material(0x182e34), shade: material(0x657e79),
    marking: material(0xb3cdc2, true), cyan: material(0x71e5d8, true),
    shell: material(0xc7d8cb), clearBlue: material(0x72b8cb, true), pink: material(0xec9b9d, true),
    orange: material(0xe9b776), soil: material(0x8b7155), green: material(0x638b54), mint: material(0x8cbaa0),
  };

  buildIsland(builder, palette);
  const forestColliders = buildForest(builder, palette);
  labs.forEach((lab, index) => {
    const { minX, maxX, minZ, maxZ } = benchColliders[index];
    buildLab(builder, palette, lab, { x: (minX + maxX) / 2, z: (minZ + maxZ) / 2 });
  });
  const displayColliders = buildScanDisplays(builder, palette);
  const guideX = guideTarget.x, guideZ = guideTarget.z - 1.65;
  const guidePart = (material, size, y, z = 0, x = 0) => builder.box(material, size, [guideX + x, y, guideZ + z]);
  guidePart(palette.road, [1.5, .18, 1.25], .09);
  guidePart(palette.orange, [.82, .69, .55], 1.05);
  guidePart(palette.shell, [.94, .53, .64], 1.74);
  guidePart(palette.black, [.79, .24, .06], 1.77, .32);
  guidePart(palette.cyan, [.52, .08, .07], 1.79, .35);
  for (const side of [-1, 1]) {
    guidePart(palette.shell, [.24, .55, .24], .49, 0, side * .22);
    guidePart(palette.shell, [.21, .64, .25], 1.03, 0, side * .56);
  }
  builder.sign(guideTarget.label, 0xf1ca77, guideX, guideZ);
  builder.finish();

  const marker = new THREE.Mesh(new THREE.ConeGeometry(.47, .92, 4), material(0xffd565, true));
  marker.name = 'Destino indicado pelo guia';
  marker.rotation.z = Math.PI;
  marker.visible = false;
  group.add(marker);
  function setDestination(id) {
    const destination = targets.find(target => target.kind === 'project' && target.contentId === id);
    marker.visible = Boolean(destination);
    if (destination) marker.position.set(destination.x, 4.7, destination.z);
  }

  const sky = new THREE.HemisphereLight(0xd7ebe3, 0x607554, 2.0);
  const key = new THREE.DirectionalLight(0xffedcf, 2.2);
  key.position.set(-14, 20, 9);
  const underside = new THREE.DirectionalLight(0x8ebbdc, 1.5);
  underside.position.set(20, -15, 40);
  group.add(sky, key, underside);
  const stars = createStarfield();
  group.add(stars);
  const life = createParkLife();
  group.add(life.group);
  const labels = group.children.filter(node => node.isSprite);
  let disposed = false;
  function dispose() {
    if (disposed) return;
    disposed = true;
    builder.dispose();
    stars.geometry.dispose();
    stars.material.dispose();
    life.dispose();
    marker.geometry.dispose();
  }

  function update(dt, reducedMotion, playerPosition) {
    if (disposed) return;
    life.update(dt, reducedMotion, playerPosition);
    if (!playerPosition) return;
    for (const label of labels) {
      const distance = Math.hypot(playerPosition.x - label.position.x, playerPosition.z - label.position.z);
      const scale = 1 + 1.2 * Math.max(0, Math.min(1, (10 - distance) / 6));
      label.scale.set(5.7 * scale, .83 * scale, 1);
    }
  }

  const guideCollider = { minX: guideX - .75, maxX: guideX + .75, minZ: guideZ - .625, maxZ: guideZ + .625 };
  return { group, targets, colliders: [...benchColliders, ...displayColliders, ...forestColliders, guideCollider], bounds, spawn, update, setDestination, dispose };
}
