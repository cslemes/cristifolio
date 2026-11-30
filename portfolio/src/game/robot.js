import * as THREE from 'three';

export function createRobot() {
  const group = new THREE.Group();
  group.name = 'Robô explorador';
  const body = new THREE.Group();
  group.add(body);
  const geometries = new Set();
  const materials = new Set();
  const makeMaterial = (color, emissive = 0) => {
    const material = new THREE.MeshStandardMaterial({ color, emissive, emissiveIntensity: .75, roughness: .43 });
    materials.add(material);
    return material;
  };
  const shell = makeMaterial(0xbad5e8, 0x1e3546);
  const dark = makeMaterial(0x182236, 0x080f1e);
  const orange = makeMaterial(0xff9461, 0xbf4a16);
  const cyan = makeMaterial(0x9bffff, 0x39dbea);
  const boxGeometry = new THREE.BoxGeometry();
  const sphereGeometry = new THREE.IcosahedronGeometry(.5, 0);
  const cylinderGeometry = new THREE.CylinderGeometry(.5, .5, 1, 12);
  [boxGeometry, sphereGeometry, cylinderGeometry].forEach(geometry => geometries.add(geometry));

  function part(parent, material, size, position, geometry = boxGeometry) {
    const mesh = new THREE.Mesh(geometry, material);
    mesh.scale.set(...size);
    mesh.position.set(...position);
    parent.add(mesh);
    return mesh;
  }

  const shadow = new THREE.Mesh(new THREE.CircleGeometry(.61, 20), new THREE.MeshBasicMaterial({
    color: 0x030511, opacity: .62, transparent: true, depthWrite: false,
  }));
  shadow.rotation.x = -Math.PI / 2;
  shadow.position.y = .025;
  shadow.scale.y = .67;
  group.add(shadow);
  geometries.add(shadow.geometry);
  materials.add(shadow.material);

  part(body, dark, [.67, .48, .49], [0, .68, 0]);
  part(body, shell, [.52, .31, .05], [0, .68, .26]);
  part(body, orange, [.13, .095, .06], [0, .68, .3]);
  part(body, dark, [.29, .12, .28], [0, .94, 0], cylinderGeometry);
  part(body, shell, [.89, .54, .62], [0, 1.22, 0]);
  part(body, dark, [.74, .29, .045], [0, 1.23, .327]);
  part(body, cyan, [.135, .12, .035], [-.17, 1.245, .354]);
  part(body, cyan, [.135, .12, .035], [.17, 1.245, .354]);
  part(body, shell, [.52, .17, .058], [0, 1.22, -.32]);
  part(body, cyan, [.29, .055, .035], [0, 1.25, -.36]);
  part(body, orange, [.055, .24, .055], [.27, 1.59, -.1], cylinderGeometry);
  part(body, orange, [.17, .17, .17], [.27, 1.75, -.1], sphereGeometry);
  const arms = [];
  const legs = [];
  for (const side of [-1, 1]) {
    part(body, orange, [.16, .21, .22], [side * .46, 1.22, 0]);
    const arm = new THREE.Group();
    arm.position.set(side * .4, .79, 0);
    body.add(arm);
    part(arm, orange, [.20, .2, .25], [side * .075, 0, 0]);
    part(arm, shell, [.19, .32, .2], [side * .105, -.18, 0]);
    part(arm, dark, [.17, .13, .16], [side * .105, -.39, 0]);
    arms.push(arm);
    const leg = new THREE.Group();
    leg.position.set(side * .185, .48, 0);
    body.add(leg);
    part(leg, shell, [.21, .27, .23], [0, -.14, 0]);
    part(leg, dark, [.26, .15, .38], [0, -.385, .055]);
    part(leg, orange, [.18, .061, .06], [0, -.377, .265]);
    legs.push(leg);
  }

  let positioned = false;
  let disposed = false;
  return {
    group,
    update({ position, moving, time, reducedMotion }) {
      const dx = position.x - group.position.x;
      const dz = position.z - group.position.z;
      if (positioned && moving && (dx || dz)) group.rotation.y = Math.atan2(dx, dz);
      positioned = true;
      group.position.set(position.x, 0, position.z);

      const walking = moving && !reducedMotion;
      const swing = walking ? Math.sin(time * 13) : 0;
      body.position.y = walking ? Math.abs(swing) * .068 : 0;
      for (let i = 0; i < arms.length; i++) {
        const stride = i === 0 ? swing : -swing;
        arms[i].rotation.x = stride * .44;
        legs[i].rotation.x = -stride * .42;
      }
    },
    dispose() {
      if (disposed) return;
      disposed = true;
      geometries.forEach(geometry => geometry.dispose());
      materials.forEach(material => material.dispose());
    },
  };
}
