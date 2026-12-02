import * as THREE from 'three';
import { makeLabelTexture } from './labelTextures.js';

function matrixAt(point, yaw, scale = new THREE.Vector3(1, 1, 1)) {
  const quaternion = new THREE.Quaternion().setFromEuler(new THREE.Euler(0, yaw, 0));
  return new THREE.Matrix4().compose(point, quaternion, scale);
}

function ribbonGeometry(track, leftOffset, rightOffset, lift, segments, colorer = null) {
  const positions = [];
  const colors = [];
  const uvs = [];
  const indices = [];
  for (let i = 0; i < segments; i++) {
    const s = (track.length * i) / segments;
    const frame = track.frameAt(s);
    const left = frame.point.clone().addScaledVector(frame.normal, leftOffset).add(new THREE.Vector3(0, lift, 0));
    const right = frame.point.clone().addScaledVector(frame.normal, rightOffset).add(new THREE.Vector3(0, lift, 0));
    positions.push(left.x, left.y, left.z, right.x, right.y, right.z);
    uvs.push(0, s / 12, 1, s / 12);
    const color = colorer ? colorer(i, s) : null;
    if (color) {
      colors.push(color.r, color.g, color.b, color.r, color.g, color.b);
    }
  }
  for (let i = 0; i < segments; i++) {
    const a = i * 2;
    const b = ((i + 1) % segments) * 2;
    indices.push(a, b, a + 1, b, b + 1, a + 1);
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geometry.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  if (colorer) geometry.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
  geometry.setIndex(indices);
  geometry.computeVertexNormals();
  return geometry;
}

function addRibbon(group, geometry, materialOptions) {
  const material = new THREE.MeshStandardMaterial({
    roughness: 0.82,
    metalness: 0.02,
    side: THREE.DoubleSide,
    ...materialOptions
  });
  const mesh = new THREE.Mesh(geometry, material);
  mesh.receiveShadow = true;
  group.add(mesh);
  return mesh;
}

function buildKerbs(track, palette) {
  const kerbA = new THREE.Color(palette.kerbA);
  const kerbB = new THREE.Color(palette.kerbB);
  const half = track.width / 2;
  const colorer = (i) => (Math.floor(i / 2) % 2 === 0 ? kerbA : kerbB);
  return [
    ribbonGeometry(track, -half - 0.85, -half - 0.05, 0.085, 360, colorer),
    ribbonGeometry(track, half + 0.05, half + 0.85, 0.085, 360, colorer)
  ];
}

function addCenterDashes(group, track, palette) {
  const count = Math.floor(track.length / 18);
  const geometry = new THREE.BoxGeometry(0.24, 0.035, 4.2);
  const material = new THREE.MeshStandardMaterial({ color: palette.accent, roughness: 0.65, emissive: palette.accent, emissiveIntensity: 0.05 });
  const mesh = new THREE.InstancedMesh(geometry, material, count);
  let written = 0;
  for (let i = 0; i < count; i++) {
    const s = i * 18 + 6;
    if (track.cornerSeverityAhead(s, 55) > 0.65) continue;
    const point = track.worldPosition(s, 0, 0.105);
    mesh.setMatrixAt(written++, matrixAt(point, track.yawAt(s)));
  }
  mesh.count = written;
  mesh.receiveShadow = true;
  group.add(mesh);
}

function addBarrierInstances(group, track, palette) {
  const spacing = 9;
  const count = Math.floor(track.length / spacing) * 2;
  const geometry = new THREE.BoxGeometry(0.36, 0.72, 5.8);
  const material = new THREE.MeshStandardMaterial({ color: palette.shoulder, roughness: 0.9 });
  const mesh = new THREE.InstancedMesh(geometry, material, count);
  let written = 0;
  for (let side = -1; side <= 1; side += 2) {
    for (let i = 0; i < count / 2; i++) {
      const s = i * spacing + 2;
      const offset = side * (track.width / 2 + 3.7);
      const point = track.worldPosition(s, offset, 0.38);
      mesh.setMatrixAt(written++, matrixAt(point, track.yawAt(s)));
    }
  }
  mesh.count = written;
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  group.add(mesh);
}

function addFinishLine(group, track, palette) {
  const checkerDark = new THREE.MeshStandardMaterial({ color: '#101417', roughness: 0.74 });
  const checkerLight = new THREE.MeshStandardMaterial({ color: '#f2ead2', roughness: 0.68 });
  const columns = 10;
  const rows = 3;
  const cellW = track.width / columns;
  for (let row = 0; row < rows; row++) {
    for (let col = 0; col < columns; col++) {
      const lateral = -track.width / 2 + cellW * (col + 0.5);
      const point = track.worldPosition(row * 1.15, lateral, 0.13);
      const mesh = new THREE.Mesh(new THREE.BoxGeometry(cellW * 0.96, 0.025, 1.08), (row + col) % 2 ? checkerDark : checkerLight);
      mesh.position.copy(point);
      mesh.rotation.y = track.yawAt(row * 1.15);
      mesh.receiveShadow = true;
      group.add(mesh);
    }
  }

  const frame = track.frameAt(5.5);
  const yaw = track.yawAt(5.5);
  const pillarMaterial = new THREE.MeshStandardMaterial({ color: '#222b30', roughness: 0.72, metalness: 0.15 });
  const accentMaterial = new THREE.MeshStandardMaterial({ color: palette.accent, roughness: 0.55, emissive: palette.accent, emissiveIntensity: 0.12 });
  for (const side of [-1, 1]) {
    const base = frame.point.clone().addScaledVector(frame.normal, side * (track.width / 2 + 2.15));
    const pillar = new THREE.Mesh(new THREE.BoxGeometry(0.82, 7.1, 0.82), pillarMaterial);
    pillar.position.copy(base).add(new THREE.Vector3(0, 3.55, 0));
    pillar.castShadow = true;
    group.add(pillar);
    const foot = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.45, 1.5), accentMaterial);
    foot.position.copy(base).add(new THREE.Vector3(0, 0.22, 0));
    foot.castShadow = true;
    group.add(foot);
  }
  const beam = new THREE.Mesh(new THREE.BoxGeometry(track.width + 5.6, 0.9, 1.0), pillarMaterial);
  beam.position.copy(frame.point).add(new THREE.Vector3(0, 6.95, 0));
  beam.rotation.y = yaw + Math.PI / 2;
  beam.castShadow = true;
  group.add(beam);
  const texture = makeLabelTexture({ text: 'FINISH', subtext: track.definition.name, background: '#182229', foreground: '#fff0cf', accent: palette.accent });
  const banner = new THREE.Mesh(
    new THREE.PlaneGeometry(track.width + 4.2, 2.65),
    new THREE.MeshBasicMaterial({ map: texture, side: THREE.DoubleSide })
  );
  banner.position.copy(frame.point).add(new THREE.Vector3(0, 5.35, 0));
  banner.rotation.y = yaw + Math.PI / 2;
  group.add(banner);
}

function addCornerBoards(group, track, palette) {
  const boards = [];
  for (let s = 0; s < track.length; s += 42) {
    const severity = track.cornerSeverityAhead(s, 85);
    if (severity > 0.56) boards.push({ s: s + 18, severity, sign: Math.sign(track.curvatureAhead(s, 85).strongest) || 1 });
  }
  const textureRight = makeLabelTexture({ text: '»»', background: '#c65f35', foreground: '#171b1e', accent: '#f4d37a', width: 256, height: 128 });
  const textureLeft = makeLabelTexture({ text: '««', background: '#c65f35', foreground: '#171b1e', accent: '#f4d37a', width: 256, height: 128 });
  for (const board of boards.slice(0, 18)) {
    const side = board.sign > 0 ? -1 : 1;
    const frame = track.frameAt(board.s);
    const point = frame.point.clone().addScaledVector(frame.normal, side * (track.width / 2 + 4.4)).add(new THREE.Vector3(0, 1.35, 0));
    const plane = new THREE.Mesh(
      new THREE.PlaneGeometry(2.5, 1.25),
      new THREE.MeshBasicMaterial({ map: board.sign > 0 ? textureRight : textureLeft, side: THREE.DoubleSide })
    );
    plane.position.copy(point);
    plane.rotation.y = track.yawAt(board.s) + Math.PI / 2;
    group.add(plane);
    const post = new THREE.Mesh(new THREE.BoxGeometry(0.14, 1.4, 0.14), new THREE.MeshStandardMaterial({ color: '#22282b' }));
    post.position.copy(point).add(new THREE.Vector3(0, -0.9, 0));
    group.add(post);
  }
}

export function buildTrackScene(track) {
  const palette = track.definition.palette;
  const group = new THREE.Group();
  group.name = `track-${track.id}`;
  const half = track.width / 2;
  addRibbon(group, ribbonGeometry(track, -half, half, 0.055, 480), {
    color: palette.road,
    roughness: track.definition.biome === 'harbor' ? 0.34 : 0.78,
    metalness: track.definition.biome === 'harbor' ? 0.1 : 0.02
  });
  addRibbon(group, ribbonGeometry(track, -2.9, -1.25, 0.082, 420), { color: '#202529', roughness: 0.9, transparent: true, opacity: 0.42 });
  addRibbon(group, ribbonGeometry(track, 1.25, 2.9, 0.082, 420), { color: '#202529', roughness: 0.9, transparent: true, opacity: 0.42 });
  addRibbon(group, ribbonGeometry(track, -half + 0.28, -half + 0.55, 0.09, 420), { color: palette.kerbA, roughness: 0.72 });
  addRibbon(group, ribbonGeometry(track, half - 0.55, half - 0.28, 0.09, 420), { color: palette.kerbA, roughness: 0.72 });
  addRibbon(group, ribbonGeometry(track, -half - 2.8, -half - 0.78, 0.026, 360), { color: palette.shoulder, roughness: 0.94 });
  addRibbon(group, ribbonGeometry(track, half + 0.78, half + 2.8, 0.026, 360), { color: palette.shoulder, roughness: 0.94 });
  for (const geometry of buildKerbs(track, palette)) {
    addRibbon(group, geometry, { vertexColors: true, roughness: 0.74 });
  }
  addCenterDashes(group, track, palette);
  addBarrierInstances(group, track, palette);
  addFinishLine(group, track, palette);
  addCornerBoards(group, track, palette);
  return group;
}
