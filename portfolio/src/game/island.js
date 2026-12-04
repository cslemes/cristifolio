import { BufferGeometry, Float32BufferAttribute, Points, PointsMaterial } from 'three';

export function buildIsland(builder, palette) {
  const { shape, box, material } = builder;
  const { inset, road, shell, cyan, orange } = palette;
  const rock = material(0x58676c);
  const rockDark = material(0x344351);

  // The octagon encloses the whole [-20, 20]² movement area, including corners.
  // The top is exactly y=0, keeping movement, decals and objects on one plane.
  shape('islandTop', inset, [29, .28, 29], [0, -.14, 0]);
  shape('islandShoulder', rock, [29, 2, 29], [0, -1.28, 0]);
  shape('islandBody', rockDark, [28, 8, 28], [0, -6.28, 0]);
  shape('islandTip', rock, [24, 8, 24], [0, -14.28, 0]);
  shape('slimRing', shell, [53.4, 53.4, 40], [0, -.15, 0], [Math.PI / 2, 0, 0]);
  shape('slimRing', cyan, [52, 52, 40], [0, -9, 0], [Math.PI / 2, 0, 0]);
  shape('cylinder', cyan, [19, .25, 19], [0, -18.4, 0]);
  shape('hex', road, [15, 1.6, 15], [0, -19.3, 0]);

  for (let i = 0; i < 8; i++) {
    const angle = i * Math.PI / 4 + Math.PI / 8;
    const x = Math.sin(angle), z = Math.cos(angle);
    box(shell, [1.1, 5.4, 1.4], [x * 26.5, -4.2, z * 26.5], [0, angle, 0]);
    box(i % 3 ? cyan : orange, [.15, 3.5, .12], [x * 27.25, -4.2, z * 27.25], [0, angle, 0]);
    shape('cylinder', road, [3.2, 2.5, 3.2], [x * 24.5, -9.4, z * 24.5]);
    shape('cylinder', cyan, [2.5, .2, 2.5], [x * 24.5, -10.8, z * 24.5]);
    shape('leaf', rock, [4, 4, 3], [x * 23.5, -11, z * 23.5], [0, angle, .2]);
  }
}

export function createStarfield() {
  let seed = 421;
  const random = () => ((seed = seed * 16807 % 2147483647) - 1) / 2147483646;
  const positions = [];
  for (let i = 0; i < 900; i++) {
    const angle = random() * Math.PI * 2;
    const vertical = random() * 2 - 1;
    const radius = 135 + random() * 35;
    const horizontal = Math.sqrt(1 - vertical * vertical) * radius;
    positions.push(Math.cos(angle) * horizontal, vertical * radius, Math.sin(angle) * horizontal);
  }
  const geometry = new BufferGeometry();
  geometry.setAttribute('position', new Float32BufferAttribute(positions, 3));
  const material = new PointsMaterial({ color: 0xbccfe8, size: .35, sizeAttenuation: true, fog: false });
  const stars = new Points(geometry, material);
  stars.name = 'Estrelas';
  return stars;
}
