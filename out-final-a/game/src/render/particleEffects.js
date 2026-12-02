import * as THREE from 'three';
import { makeRandom } from '../core/math.js';

export class ParticleEffects {
  constructor(scene, weather) {
    this.scene = scene;
    this.weather = weather;
    this.random = makeRandom(90210);
    this.max = 520;
    this.positions = new Float32Array(this.max * 3);
    this.colors = new Float32Array(this.max * 3);
    this.velocities = Array.from({ length: this.max }, () => new THREE.Vector3());
    this.life = new Float32Array(this.max);
    this.cursor = 0;
    this.geometry = new THREE.BufferGeometry();
    this.geometry.setAttribute('position', new THREE.BufferAttribute(this.positions, 3));
    this.geometry.setAttribute('color', new THREE.BufferAttribute(this.colors, 3));
    this.points = new THREE.Points(this.geometry, new THREE.PointsMaterial({ size: 0.32, vertexColors: true, transparent: true, opacity: 0.88, depthWrite: false }));
    this.points.frustumCulled = false;
    scene.add(this.points);
    this.buildWeather(scene);
  }

  buildWeather(scene) {
    this.rainCount = 260;
    this.rainPositions = new Float32Array(this.rainCount * 2 * 3);
    this.rainGeometry = new THREE.BufferGeometry();
    this.rainGeometry.setAttribute('position', new THREE.BufferAttribute(this.rainPositions, 3));
    this.rain = new THREE.LineSegments(this.rainGeometry, new THREE.LineBasicMaterial({ color: '#a9d4e8', transparent: true, opacity: this.weather.rain ? 0.48 : 0 }));
    this.rain.frustumCulled = false;
    scene.add(this.rain);

    this.emberCount = 180;
    this.emberPositions = new Float32Array(this.emberCount * 3);
    this.emberGeometry = new THREE.BufferGeometry();
    this.emberGeometry.setAttribute('position', new THREE.BufferAttribute(this.emberPositions, 3));
    this.embers = new THREE.Points(this.emberGeometry, new THREE.PointsMaterial({ color: '#ff8a3c', size: 0.24, transparent: true, opacity: this.weather.ember ? 0.78 : 0, depthWrite: false }));
    this.embers.frustumCulled = false;
    scene.add(this.embers);
  }

  emit(position, velocity, color, life = 0.9) {
    const i = this.cursor++ % this.max;
    this.positions[i * 3] = position.x;
    this.positions[i * 3 + 1] = position.y;
    this.positions[i * 3 + 2] = position.z;
    this.velocities[i].copy(velocity);
    const c = new THREE.Color(color);
    this.colors[i * 3] = c.r;
    this.colors[i * 3 + 1] = c.g;
    this.colors[i * 3 + 2] = c.b;
    this.life[i] = life;
  }

  emitCarEffects(carMesh, car, dt) {
    if (car.speed < 8) return;
    const amount = (car.drifting ? 30 : 0) + (car.offroad ? 22 : 0) + (car.boostActive ? 18 : 0);
    const expected = amount * dt;
    const count = Math.floor(expected) + (this.random() < expected % 1 ? 1 : 0);
    for (let n = 0; n < count; n++) {
      const back = new THREE.Vector3((this.random() - 0.5) * 1.4, 0.18 + this.random() * 0.2, 2.15 + this.random() * 0.4);
      carMesh.localToWorld(back);
      const velocity = new THREE.Vector3((this.random() - 0.5) * 2.5, 0.8 + this.random() * 2.2, 2.5 + this.random() * 2.5);
      velocity.applyQuaternion(carMesh.quaternion);
      const color = car.boostActive ? '#ffb75f' : car.drifting ? '#d8cab0' : '#9b835f';
      this.emit(back, velocity, color, 0.5 + this.random() * 0.55);
    }
  }

  emitFinishBurst(position) {
    for (let i = 0; i < 90; i++) {
      const velocity = new THREE.Vector3((this.random() - 0.5) * 10, 3 + this.random() * 9, (this.random() - 0.5) * 10);
      const color = ['#f6c65b', '#ef6b4f', '#8fd0bd', '#f4ead1'][i % 4];
      this.emit(position.clone().add(new THREE.Vector3(0, 2 + this.random() * 3, 0)), velocity, color, 1.4 + this.random());
    }
  }

  update(dt, camera) {
    for (let i = 0; i < this.max; i++) {
      if (this.life[i] <= 0) {
        this.positions[i * 3 + 1] = -999;
        continue;
      }
      this.life[i] -= dt;
      this.velocities[i].y -= 3.8 * dt;
      this.positions[i * 3] += this.velocities[i].x * dt;
      this.positions[i * 3 + 1] += this.velocities[i].y * dt;
      this.positions[i * 3 + 2] += this.velocities[i].z * dt;
    }
    this.geometry.attributes.position.needsUpdate = true;
    this.geometry.attributes.color.needsUpdate = true;
    this.updateWeather(dt, camera);
  }

  updateWeather(dt, camera) {
    const cx = camera.position.x;
    const cy = camera.position.y;
    const cz = camera.position.z;
    if (this.weather.rain > 0) {
      for (let i = 0; i < this.rainCount; i++) {
        const base = i * 6;
        if (this.rainPositions[base + 1] < cy - 18 || this.random() < 0.002) {
          this.rainPositions[base] = cx + (this.random() - 0.5) * 95;
          this.rainPositions[base + 1] = cy + 8 + this.random() * 28;
          this.rainPositions[base + 2] = cz + (this.random() - 0.5) * 95;
        }
        this.rainPositions[base + 1] -= (28 + this.weather.rain * 18) * dt;
        this.rainPositions[base + 3] = this.rainPositions[base] + 0.45;
        this.rainPositions[base + 4] = this.rainPositions[base + 1] - 2.4;
        this.rainPositions[base + 5] = this.rainPositions[base + 2] + 0.25;
      }
      this.rainGeometry.attributes.position.needsUpdate = true;
    }
    if (this.weather.ember > 0) {
      for (let i = 0; i < this.emberCount; i++) {
        const base = i * 3;
        if (this.emberPositions[base + 1] > cy + 24 || this.random() < 0.004) {
          this.emberPositions[base] = cx + (this.random() - 0.5) * 110;
          this.emberPositions[base + 1] = cy - 10 + this.random() * 12;
          this.emberPositions[base + 2] = cz + (this.random() - 0.5) * 110;
        }
        this.emberPositions[base] += Math.sin(performance.now() * 0.001 + i) * dt * 1.5;
        this.emberPositions[base + 1] += (2.8 + this.weather.ember * 3.5) * dt;
        this.emberPositions[base + 2] += Math.cos(performance.now() * 0.0013 + i) * dt * 1.2;
      }
      this.emberGeometry.attributes.position.needsUpdate = true;
    }
  }
}
