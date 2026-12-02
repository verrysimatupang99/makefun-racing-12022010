import * as THREE from 'three';
import { hashString, makeRandom } from '../core/math.js';

const shared = {
  trunk: new THREE.CylinderGeometry(0.16, 0.24, 2.6, 6),
  crown: new THREE.ConeGeometry(1.55, 3.8, 7),
  canopy: new THREE.DodecahedronGeometry(1.45, 0),
  palmLeaf: new THREE.BoxGeometry(2.35, 0.1, 0.46),
  rock: new THREE.DodecahedronGeometry(1.5, 0),
  cloud: new THREE.SphereGeometry(1, 8, 5),
  lantern: new THREE.SphereGeometry(0.28, 8, 6)
};

function material(color, options = {}) {
  return new THREE.MeshStandardMaterial({ color, roughness: 0.86, metalness: 0.02, flatShading: true, ...options });
}

function place(mesh, point, yaw = 0, scale = 1) {
  mesh.position.copy(point);
  mesh.rotation.y = yaw;
  mesh.scale.setScalar(scale);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  return mesh;
}

function makeTree(palette, palm = false) {
  const group = new THREE.Group();
  const trunkMat = material(palm ? '#805f39' : '#67452f');
  const leafMat = material(palm ? '#3f8752' : palette.foliage);
  const trunk = new THREE.Mesh(new THREE.CylinderGeometry(palm ? 0.13 : 0.18, palm ? 0.22 : 0.28, palm ? 4.0 : 2.8, 6), trunkMat);
  trunk.position.y = palm ? 2.0 : 1.4;
  trunk.rotation.z = palm ? 0.08 : 0;
  trunk.castShadow = true;
  group.add(trunk);
  if (palm) {
    for (let i = 0; i < 7; i++) {
      const pivot = new THREE.Group();
      pivot.position.y = 4.05;
      pivot.rotation.y = (i / 7) * Math.PI * 2;
      const leaf = new THREE.Mesh(shared.palmLeaf, leafMat);
      leaf.position.x = 1.02;
      leaf.rotation.z = -0.28 - (i % 2) * 0.12;
      leaf.castShadow = true;
      pivot.add(leaf);
      group.add(pivot);
    }
    const nut = new THREE.Mesh(new THREE.SphereGeometry(0.22, 6, 5), material('#6d4b2c'));
    nut.position.set(0.18, 3.86, 0.1);
    group.add(nut);
  } else {
    for (const [x, y, z, scale] of [[0, 3.4, 0, 1.15], [-0.65, 2.8, 0.2, 0.88], [0.62, 2.95, -0.18, 0.82]]) {
      const crown = new THREE.Mesh(shared.canopy, leafMat);
      crown.position.set(x, y, z);
      crown.scale.set(scale, scale * 0.82, scale);
      crown.castShadow = true;
      group.add(crown);
    }
  }
  return group;
}

function addTerrain(group, track, palette) {
  const size = 1150;
  const geometry = new THREE.PlaneGeometry(size, size, 72, 72);
  geometry.rotateX(-Math.PI / 2);
  const positions = geometry.attributes.position;
  const base = { terraces: 0, harbor: -0.2, caldera: 11, coral: -0.6, ridge: 28, strait: 0 }[track.definition.biome] ?? 0;
  const amplitude = { terraces: 3.5, harbor: 1.2, caldera: 5.5, coral: 1.4, ridge: 6, strait: 2.2 }[track.definition.biome] ?? 2;
  const ground = new THREE.Color(palette.ground);
  const foliage = new THREE.Color(palette.foliage);
  const shoulder = new THREE.Color(palette.shoulder);
  const colors = [];
  for (let i = 0; i < positions.count; i++) {
    const x = positions.getX(i);
    const z = positions.getZ(i);
    const ripple = Math.sin(x * 0.021 + z * 0.013) * 0.5 + Math.sin(x * 0.009 - z * 0.017) * 0.5;
    positions.setY(i, base + ripple * amplitude - 1.1);
    const patch = Math.sin(x * 0.043 - z * 0.031) * 0.5 + 0.5;
    const color = ground.clone().lerp(patch > 0.58 ? foliage : shoulder, patch > 0.58 ? 0.24 : 0.08);
    colors.push(color.r, color.g, color.b);
  }
  geometry.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
  geometry.computeVertexNormals();
  const mesh = new THREE.Mesh(geometry, material('#ffffff', { roughness: 0.96, vertexColors: true }));
  mesh.receiveShadow = true;
  group.add(mesh);
}

function addWater(group, track, palette) {
  if (!['coral', 'strait', 'harbor'].includes(track.definition.biome)) return;
  const water = new THREE.Mesh(
    new THREE.PlaneGeometry(1300, 1300, 1, 1),
    new THREE.MeshStandardMaterial({ color: palette.water, roughness: 0.24, metalness: 0.08, transparent: true, opacity: 0.82 })
  );
  water.rotation.x = -Math.PI / 2;
  water.position.y = track.definition.biome === 'harbor' ? -0.55 : 0.1;
  water.receiveShadow = true;
  group.add(water);
}

function addMountains(group, track, palette) {
  const random = makeRandom(hashString(`${track.id}-mountains`));
  const mountainMaterial = material(palette.mountain, { roughness: 1 });
  for (let i = 0; i < 15; i++) {
    const angle = (i / 15) * Math.PI * 2 + random() * 0.12;
    const radius = 540 + random() * 120;
    const height = 48 + random() * 92;
    const baseRadius = 105 + random() * 95;
    const geometry = new THREE.ConeGeometry(baseRadius, height, 8, 2);
    const pos = geometry.attributes.position;
    for (let v = 0; v < pos.count; v++) {
      const y = pos.getY(v);
      const jitter = (y < height * 0.45 ? 1 : 0.25) * (random() - 0.5) * baseRadius * 0.18;
      pos.setX(v, pos.getX(v) + jitter);
      pos.setZ(v, pos.getZ(v) + (random() - 0.5) * baseRadius * 0.12);
    }
    geometry.computeVertexNormals();
    const cone = new THREE.Mesh(geometry, mountainMaterial);
    cone.position.set(Math.cos(angle) * radius, height * 0.28 - 8, Math.sin(angle) * radius);
    cone.rotation.y = random() * Math.PI;
    cone.scale.z = 0.62 + random() * 0.38;
    cone.castShadow = false;
    cone.receiveShadow = true;
    group.add(cone);
  }
}

function addClouds(group, track) {
  const random = makeRandom(hashString(`${track.id}-clouds`));
  const cloudMaterial = new THREE.MeshStandardMaterial({ color: '#f5ead6', roughness: 1, transparent: true, opacity: 0.72, flatShading: true });
  for (let i = 0; i < 22; i++) {
    const cloud = new THREE.Group();
    const x = (random() - 0.5) * 900;
    const z = (random() - 0.5) * 900;
    const y = 105 + random() * 65;
    for (let lobe = 0; lobe < 4; lobe++) {
      const mesh = new THREE.Mesh(shared.cloud, cloudMaterial);
      mesh.position.set((lobe - 1.5) * 8 + random() * 3, random() * 2, random() * 3);
      mesh.scale.set(11 + random() * 8, 3.5 + random() * 2.5, 5 + random() * 3);
      cloud.add(mesh);
    }
    cloud.position.set(x, y, z);
    group.add(cloud);
  }
}

function addTerraceDetails(group, track, palette, random) {
  const greens = [material('#5d9b50'), material('#72aa56'), material('#8eb65d'), material('#4f8c54')];
  const wet = material('#79aa8f', { roughness: 0.38, metalness: 0.04 });
  const mud = material('#8a6d42');
  for (let s = 8; s < track.length; s += 17) {
    if (random() < 0.18) continue;
    for (const side of [-1, 1]) {
      if (random() < 0.36) continue;
      const frame = track.frameAt(s + random() * 7);
      const offset = side * (track.width / 2 + 12 + random() * 42);
      const center = frame.point.clone().addScaledVector(frame.normal, offset);
      const along = 14 + random() * 22;
      const across = 6 + random() * 13;
      const terraceDrop = Math.abs(offset) / 24 + random() * 1.2;
      const y = frame.point.y - 0.45 - terraceDrop;
      const bed = new THREE.Mesh(new THREE.BoxGeometry(across, 0.24, along), random() > 0.28 ? greens[Math.floor(random() * greens.length)] : wet);
      bed.position.copy(center).setY(y);
      bed.rotation.y = track.yawAt(s);
      bed.receiveShadow = true;
      bed.castShadow = true;
      group.add(bed);
      const bund = new THREE.Mesh(new THREE.BoxGeometry(across + 0.8, 0.42, 0.34), mud);
      bund.position.set(0, 0.12, along * 0.5);
      bund.castShadow = true;
      bed.add(bund);
      if (random() > 0.5) {
        for (let row = -1; row <= 1; row++) {
          const rows = new THREE.Mesh(new THREE.BoxGeometry(across * 0.86, 0.035, 0.09), material('#c4d878'));
          rows.position.set(0, 0.16, row * along * 0.22);
          bed.add(rows);
        }
      }
    }
  }
}

function addHarborDetails(group, track, palette, random) {
  const wall = material('#354853');
  const roof = material('#6d3f37');
  const lanternMat = new THREE.MeshStandardMaterial({ color: '#ffba62', emissive: '#ff8a2a', emissiveIntensity: 1.8, roughness: 0.5 });
  for (let i = 0; i < 42; i++) {
    const s = random() * track.length;
    const side = random() > 0.5 ? 1 : -1;
    const offset = side * (track.width / 2 + 15 + random() * 28);
    const frame = track.frameAt(s);
    const point = frame.point.clone().addScaledVector(frame.normal, offset);
    const h = 7 + random() * 14;
    const building = new THREE.Mesh(new THREE.BoxGeometry(8 + random() * 8, h, 7 + random() * 7), wall);
    place(building, point.clone().add(new THREE.Vector3(0, h / 2 - 0.4, 0)), track.yawAt(s) + random() * 0.4, 1);
    group.add(building);
    const cap = new THREE.Mesh(new THREE.BoxGeometry(9 + random() * 7, 0.7, 8 + random() * 6), roof);
    cap.position.copy(building.position).add(new THREE.Vector3(0, h / 2 + 0.45, 0));
    cap.rotation.copy(building.rotation);
    cap.castShadow = true;
    group.add(cap);
  }
  for (let s = 0; s < track.length; s += 24) {
    const side = Math.floor(s / 24) % 2 ? 1 : -1;
    const point = track.worldPosition(s, side * (track.width / 2 + 4.6), 4.2);
    const lantern = new THREE.Mesh(shared.lantern, lanternMat);
    lantern.position.copy(point);
    group.add(lantern);
  }
}

function addCalderaDetails(group, track, palette, random) {
  const lavaMat = new THREE.MeshStandardMaterial({ color: '#ff6035', emissive: '#ff3a16', emissiveIntensity: 1.4, roughness: 0.42 });
  const rockMat = material('#242326');
  for (let i = 0; i < 34; i++) {
    const s = random() * track.length;
    const side = random() > 0.5 ? 1 : -1;
    const point = track.worldPosition(s, side * (track.width / 2 + 8 + random() * 26), 0.2);
    const fissure = new THREE.Mesh(new THREE.BoxGeometry(0.35 + random() * 0.4, 0.08, 5 + random() * 13), lavaMat);
    place(fissure, point, track.yawAt(s) + random() * 1.2, 1);
    group.add(fissure);
  }
  for (let i = 0; i < 70; i++) {
    const s = random() * track.length;
    const side = random() > 0.5 ? 1 : -1;
    const point = track.worldPosition(s, side * (track.width / 2 + 6 + random() * 42), 0.7);
    const rock = new THREE.Mesh(shared.rock, rockMat);
    place(rock, point, random() * Math.PI, 0.7 + random() * 2.8);
    group.add(rock);
  }
}

function addCoralDetails(group, track, palette, random) {
  const coralColors = ['#d97170', '#e5a26d', '#f0c479', '#ad6f91'];
  for (let i = 0; i < 58; i++) {
    const s = random() * track.length;
    const side = random() > 0.5 ? 1 : -1;
    const point = track.worldPosition(s, side * (track.width / 2 + 8 + random() * 44), 0.1);
    const coral = new THREE.Mesh(new THREE.ConeGeometry(0.8 + random() * 1.3, 1.2 + random() * 2.5, 6), material(coralColors[Math.floor(random() * coralColors.length)]));
    place(coral, point, random() * Math.PI, 1);
    group.add(coral);
  }
  const gateMat = material('#7d5142');
  for (let s = 130; s < track.length; s += 260) {
    const frame = track.frameAt(s);
    for (const side of [-1, 1]) {
      const tower = new THREE.Mesh(new THREE.BoxGeometry(2.2, 8.5, 2.2), gateMat);
      const point = frame.point.clone().addScaledVector(frame.normal, side * (track.width / 2 + 5.4));
      place(tower, point.clone().add(new THREE.Vector3(0, 4.1, 0)), track.yawAt(s), 1);
      group.add(tower);
      const cap = new THREE.Mesh(new THREE.ConeGeometry(2.0, 2.2, 4), material('#3f3433'));
      cap.position.copy(tower.position).add(new THREE.Vector3(0, 5.2, 0));
      cap.rotation.y = track.yawAt(s) + Math.PI / 4;
      cap.castShadow = true;
      group.add(cap);
    }
  }
}

function addRidgeDetails(group, track, palette, random) {
  for (let i = 0; i < 96; i++) {
    const s = random() * track.length;
    const side = random() > 0.5 ? 1 : -1;
    const point = track.worldPosition(s, side * (track.width / 2 + 7 + random() * 45), -0.1);
    const tree = makeTree(palette, false);
    tree.position.copy(point);
    tree.rotation.y = random() * Math.PI;
    tree.scale.setScalar(0.85 + random() * 1.2);
    group.add(tree);
  }
}

function addStraitDetails(group, track, palette, random) {
  const pylonMat = material('#d4cfae', { roughness: 0.66 });
  const cableMat = new THREE.LineBasicMaterial({ color: '#f0d58e', transparent: true, opacity: 0.72 });
  for (let s = 80; s < track.length; s += 190) {
    const frame = track.frameAt(s);
    const center = frame.point.clone();
    const left = center.clone().addScaledVector(frame.normal, -(track.width / 2 + 8));
    const right = center.clone().addScaledVector(frame.normal, track.width / 2 + 8);
    for (const base of [left, right]) {
      const pylon = new THREE.Mesh(new THREE.BoxGeometry(1.2, 18, 1.2), pylonMat);
      place(pylon, base.clone().add(new THREE.Vector3(0, 8.5, 0)), track.yawAt(s), 1);
      group.add(pylon);
    }
    const points = [left.clone().add(new THREE.Vector3(0, 17, 0)), center.clone().add(new THREE.Vector3(0, 7, 0)), right.clone().add(new THREE.Vector3(0, 17, 0))];
    const line = new THREE.Line(new THREE.BufferGeometry().setFromPoints(points), cableMat);
    group.add(line);
  }
  for (let i = 0; i < 15; i++) {
    const boat = new THREE.Group();
    const hull = new THREE.Mesh(new THREE.BoxGeometry(4.5, 0.7, 1.5), material('#704f39'));
    hull.position.y = 0.25;
    boat.add(hull);
    const sail = new THREE.Mesh(new THREE.ConeGeometry(1.5, 4.2, 3), material('#f0e5c7'));
    sail.position.y = 2.8;
    sail.rotation.z = 0.18;
    boat.add(sail);
    boat.position.set((random() - 0.5) * 700, 0.25, (random() - 0.5) * 700);
    boat.rotation.y = random() * Math.PI * 2;
    group.add(boat);
  }
}

function addTracksideTrees(group, track, palette, random) {
  const palm = ['terraces', 'coral', 'strait'].includes(track.definition.biome);
  const count = track.definition.biome === 'ridge' ? 24 : 68;
  for (let i = 0; i < count; i++) {
    const s = random() * track.length;
    const side = random() > 0.5 ? 1 : -1;
    const distance = track.width / 2 + 9 + random() * 35;
    const point = track.worldPosition(s, side * distance, -0.05);
    const tree = makeTree(palette, palm);
    tree.position.copy(point);
    tree.rotation.y = random() * Math.PI * 2;
    tree.scale.setScalar(0.8 + random() * 1.4);
    group.add(tree);
  }
}

export function buildEnvironment(track) {
  const palette = track.definition.palette;
  const group = new THREE.Group();
  group.name = `environment-${track.id}`;
  const random = makeRandom(hashString(`${track.id}-environment`));
  addTerrain(group, track, palette);
  addWater(group, track, palette);
  addMountains(group, track, palette);
  addClouds(group, track);
  addTracksideTrees(group, track, palette, random);
  if (track.definition.biome === 'terraces') addTerraceDetails(group, track, palette, random);
  if (track.definition.biome === 'harbor') addHarborDetails(group, track, palette, random);
  if (track.definition.biome === 'caldera') addCalderaDetails(group, track, palette, random);
  if (track.definition.biome === 'coral') addCoralDetails(group, track, palette, random);
  if (track.definition.biome === 'ridge') addRidgeDetails(group, track, palette, random);
  if (track.definition.biome === 'strait') addStraitDetails(group, track, palette, random);
  return group;
}
