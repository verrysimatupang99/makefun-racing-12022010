import * as THREE from 'three';
import { makeNumberTexture } from './labelTextures.js';

function mat(color, options = {}) {
  return new THREE.MeshStandardMaterial({ color, roughness: 0.48, metalness: 0.18, flatShading: true, ...options });
}

function taperedHull(length, width, height, nose = 0.56, tail = 0.88) {
  const zSections = [-length / 2, -length * 0.18, length * 0.22, length / 2];
  const widths = [width * nose, width, width * 0.96, width * tail];
  const roof = [height * 0.48, height, height * 0.9, height * 0.62];
  const positions = [];
  for (let i = 0; i < zSections.length; i++) {
    const z = zSections[i];
    const w = widths[i] / 2;
    positions.push(-w, 0.18, z, w, 0.18, z, -w * 0.82, roof[i], z, w * 0.82, roof[i], z);
  }
  const indices = [];
  for (let i = 0; i < zSections.length - 1; i++) {
    const a = i * 4;
    const b = (i + 1) * 4;
    indices.push(a, b, a + 1, b, b + 1, a + 1);
    indices.push(a + 2, a + 3, b + 2, b + 2, a + 3, b + 3);
    indices.push(a, a + 2, b, b, a + 2, b + 2);
    indices.push(a + 1, b + 1, a + 3, b + 1, b + 3, a + 3);
  }
  indices.push(0, 1, 2, 1, 3, 2);
  const last = (zSections.length - 1) * 4;
  indices.push(last, last + 2, last + 1, last + 1, last + 2, last + 3);
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geometry.setIndex(indices);
  geometry.computeVertexNormals();
  return geometry;
}

function addWheel(group, x, z, radius, width, materials) {
  const wheel = new THREE.Mesh(new THREE.CylinderGeometry(radius, radius, width, 12), materials.tire);
  wheel.rotation.z = Math.PI / 2;
  wheel.position.set(x, radius + 0.08, z);
  wheel.castShadow = true;
  group.add(wheel);
  const hub = new THREE.Mesh(new THREE.CylinderGeometry(radius * 0.48, radius * 0.48, width + 0.03, 8), materials.hub);
  hub.rotation.z = Math.PI / 2;
  hub.position.copy(wheel.position);
  group.add(hub);
  return wheel;
}

function addWing(group, silhouette, materials, length, width) {
  if (silhouette === 'compact') return;
  const span = silhouette === 'bruiser' ? width * 1.04 : width * 1.15;
  const wingY = silhouette === 'streamliner' ? 0.95 : 1.22;
  const wingZ = length * 0.42;
  const wing = new THREE.Mesh(new THREE.BoxGeometry(span, 0.12, 0.58), materials.accent);
  wing.position.set(0, wingY, wingZ);
  wing.castShadow = true;
  group.add(wing);
  for (const side of [-1, 1]) {
    const plate = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.48, 0.58), materials.paint);
    plate.position.set(side * span * 0.5, wingY - 0.02, wingZ);
    plate.castShadow = true;
    group.add(plate);
    const strut = new THREE.Mesh(new THREE.BoxGeometry(0.09, wingY - 0.45, 0.1), materials.dark);
    strut.position.set(side * span * 0.28, (wingY + 0.38) / 2, wingZ - 0.08);
    group.add(strut);
  }
}

function addSilhouetteDetails(group, silhouette, materials, length, width) {
  if (silhouette === 'bruiser') {
    for (const side of [-1, 1]) {
      const horn = new THREE.Mesh(new THREE.ConeGeometry(0.16, 0.75, 5), materials.accent);
      horn.rotation.x = -Math.PI / 2;
      horn.position.set(side * width * 0.32, 0.68, -length * 0.54);
      horn.castShadow = true;
      group.add(horn);
    }
  }
  if (silhouette === 'streamliner') {
    const fin = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.72, length * 0.34), materials.accent);
    fin.position.set(0, 1.05, length * 0.14);
    fin.castShadow = true;
    group.add(fin);
  }
  if (silhouette === 'boattail') {
    const tail = new THREE.Mesh(new THREE.ConeGeometry(width * 0.34, 1.25, 6), materials.paint);
    tail.rotation.x = Math.PI / 2;
    tail.position.set(0, 0.58, length * 0.62);
    tail.scale.z = 0.55;
    tail.castShadow = true;
    group.add(tail);
  }
  if (silhouette === 'wing') {
    for (const side of [-1, 1]) {
      const feather = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.16, length * 0.45), materials.accent);
      feather.position.set(side * width * 0.55, 0.7, length * 0.1);
      feather.rotation.z = side * 0.18;
      feather.castShadow = true;
      group.add(feather);
    }
  }
}

export function createCarMesh(vehicle, number = 1) {
  const dims = {
    wing: [4.25, 1.92, 0.86],
    compact: [3.55, 1.62, 0.82],
    bruiser: [4.45, 2.08, 0.96],
    streamliner: [4.85, 1.76, 0.78],
    boattail: [4.35, 1.86, 0.84]
  }[vehicle.silhouette] ?? [4.25, 1.9, 0.85];
  const [length, width, height] = dims;
  const materials = {
    paint: mat(vehicle.paint),
    accent: mat(vehicle.accent, { emissive: vehicle.accent, emissiveIntensity: 0.05 }),
    glass: mat(vehicle.glass, { roughness: 0.18, metalness: 0.05 }),
    dark: mat('#15191c', { roughness: 0.78, metalness: 0.05 }),
    tire: mat('#111315', { roughness: 0.92, metalness: 0 }),
    hub: mat('#c8b27a', { roughness: 0.42, metalness: 0.34 }),
    brake: new THREE.MeshStandardMaterial({ color: '#ff3128', emissive: '#ff1208', emissiveIntensity: 0.8, roughness: 0.4 }),
    headlamp: new THREE.MeshStandardMaterial({ color: '#ffe9ad', emissive: '#ffe6a0', emissiveIntensity: 1.2, roughness: 0.28 })
  };
  const group = new THREE.Group();
  group.name = `car-${vehicle.id}`;
  const hull = new THREE.Mesh(taperedHull(length, width, height, vehicle.silhouette === 'streamliner' ? 0.36 : 0.58, vehicle.silhouette === 'boattail' ? 0.62 : 0.9), materials.paint);
  hull.castShadow = true;
  hull.receiveShadow = true;
  group.add(hull);

  const cabinLength = length * (vehicle.silhouette === 'streamliner' ? 0.43 : 0.36);
  const cabin = new THREE.Mesh(new THREE.BoxGeometry(width * 0.56, height * 0.58, cabinLength), materials.glass);
  cabin.position.set(0, height * 0.88, length * 0.02);
  cabin.castShadow = true;
  group.add(cabin);

  const stripe = new THREE.Mesh(new THREE.BoxGeometry(width * 0.16, 0.035, length * 0.72), materials.accent);
  stripe.position.set(0, height + 0.025, -length * 0.02);
  group.add(stripe);

  addWing(group, vehicle.silhouette, materials, length, width);
  addSilhouetteDetails(group, vehicle.silhouette, materials, length, width);

  const wheelZ = length * 0.33;
  const wheelX = width * 0.48;
  const radius = vehicle.silhouette === 'bruiser' ? 0.43 : 0.37;
  const wheels = [
    addWheel(group, -wheelX, -wheelZ, radius, 0.34, materials),
    addWheel(group, wheelX, -wheelZ, radius, 0.34, materials),
    addWheel(group, -wheelX, wheelZ, radius, 0.34, materials),
    addWheel(group, wheelX, wheelZ, radius, 0.34, materials)
  ];

  for (const side of [-1, 1]) {
    const lamp = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.13, 0.06), materials.headlamp);
    lamp.position.set(side * width * 0.28, 0.55, -length / 2 - 0.025);
    group.add(lamp);
    const brake = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.12, 0.06), materials.brake);
    brake.position.set(side * width * 0.3, 0.58, length / 2 + 0.03);
    group.add(brake);
    if (!group.userData.brakeLights) group.userData.brakeLights = [];
    group.userData.brakeLights.push(brake);
  }

  const numberPlate = new THREE.Mesh(
    new THREE.PlaneGeometry(0.54, 0.54),
    new THREE.MeshBasicMaterial({ map: makeNumberTexture(number, vehicle.accent, '#17232a'), side: THREE.DoubleSide })
  );
  numberPlate.position.set(0, 0.78, length / 2 + 0.04);
  group.add(numberPlate);

  group.scale.setScalar(1.25);
  group.userData.wheels = wheels;
  group.userData.dimensions = { length, width, height };
  return group;
}

export function updateCarMesh(mesh, car, track, dt) {
  const frame = track.frameAt(car.s);
  const point = frame.point.clone().addScaledVector(frame.normal, car.lateral);
  const clearance = 0.46 + Math.sin(car.totalDistance * 0.31) * 0.012 * Math.min(1, car.speed / 30);
  mesh.position.copy(point).add(new THREE.Vector3(0, clearance, 0));
  mesh.rotation.set(0, track.yawAt(car.s) + car.yawOffset, 0);
  mesh.rotation.z = -car.lateralVelocity * 0.012 - car.driftAmount * Math.sign(car.steerMemory || car.yawOffset) * 0.055;
  mesh.rotation.x = Math.min(0.06, Math.max(-0.04, (car.accelerationHint ?? 0) * 0.002));
  const spin = car.speed * dt / 0.37;
  for (const wheel of mesh.userData.wheels ?? []) wheel.rotation.x += spin;
  const braking = car.braking || car.boostActive;
  for (const lamp of mesh.userData.brakeLights ?? []) {
    lamp.material.emissiveIntensity = braking ? 2.3 : car.speed > 3 ? 0.75 : 0.2;
  }
}
