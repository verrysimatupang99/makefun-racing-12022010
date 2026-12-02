import * as THREE from 'three';
import { clamp, damp } from '../core/math.js';
import { buildEnvironment } from './environmentBuilder.js';
import { createCarMesh, updateCarMesh } from './carMeshFactory.js';
import { buildTrackScene } from './trackMeshBuilder.js';
import { ParticleEffects } from './particleEffects.js';
import { createSkyDome } from './skyDome.js';

export class RaceRenderer {
  constructor(canvas) {
    this.canvas = canvas;
    this.renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.03;
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.camera = new THREE.PerspectiveCamera(66, 16 / 9, 0.1, 1400);
    this.camera.position.set(0, 8, 18);
    this.scene = new THREE.Scene();
    this.scene.add(this.camera);
    this.worldGroup = null;
    this.track = null;
    this.simulation = null;
    this.carMeshes = new Map();
    this.effects = null;
    this.cameraVelocity = new THREE.Vector3();
    this.lookTarget = new THREE.Vector3();
    this.finishBurstDone = false;
    this.resize();
    window.addEventListener('resize', () => this.resize());
  }

  resize() {
    const width = this.canvas.clientWidth || window.innerWidth;
    const height = this.canvas.clientHeight || window.innerHeight;
    this.renderer.setSize(width, height, false);
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.6));
    this.camera.aspect = width / Math.max(1, height);
    this.camera.updateProjectionMatrix();
  }

  loadRace(track, simulation) {
    this.track = track;
    this.simulation = simulation;
    if (this.worldGroup) this.scene.remove(this.worldGroup);
    this.worldGroup = new THREE.Group();
    this.scene.add(this.worldGroup);
    this.scene.fog = new THREE.Fog(
      new THREE.Color(track.definition.palette.fog),
      55 + (1 - track.definition.weather.mist) * 55,
      430 + (1 - track.definition.weather.mist) * 360
    );
    this.sky = createSkyDome(track.definition.palette.skyTop, track.definition.palette.skyHorizon);
    this.worldGroup.add(this.sky);
    this.worldGroup.add(buildEnvironment(track));
    this.worldGroup.add(buildTrackScene(track));
    this.addLights(track);
    this.carMeshes.clear();
    this.simulation.cars.forEach((car, index) => {
      const mesh = createCarMesh(car.vehicle, car.id === 'player' ? 7 : index + 11);
      this.carMeshes.set(car.id, mesh);
      this.worldGroup.add(mesh);
    });
    this.effects = new ParticleEffects(this.worldGroup, track.definition.weather);
    this.finishBurstDone = false;
    this.snapCameraBehindPlayer();
  }

  addLights(track) {
    const weather = track.definition.weather;
    const hemi = new THREE.HemisphereLight(track.definition.palette.skyHorizon, '#28332f', 1.1 * weather.light);
    this.worldGroup.add(hemi);
    const sun = new THREE.DirectionalLight('#ffe3b0', 2.2 * weather.light);
    sun.position.set(-110, 150, 80);
    sun.castShadow = true;
    sun.shadow.mapSize.set(2048, 2048);
    sun.shadow.camera.near = 10;
    sun.shadow.camera.far = 420;
    sun.shadow.camera.left = -120;
    sun.shadow.camera.right = 120;
    sun.shadow.camera.top = 120;
    sun.shadow.camera.bottom = -120;
    this.worldGroup.add(sun);
    this.sun = sun;
    this.sunTarget = new THREE.Object3D();
    this.worldGroup.add(this.sunTarget);
    sun.target = this.sunTarget;
    this.fillLight = new THREE.PointLight('#ffd6a0', 18, 34, 1.7);
    this.worldGroup.add(this.fillLight);
  }

  snapCameraBehindPlayer() {
    if (!this.simulation) return;
    const pose = this.playerPose();
    this.camera.position.copy(pose.camera);
    this.lookTarget.copy(pose.look);
    this.camera.lookAt(this.lookTarget);
  }

  playerPose() {
    const player = this.simulation.player;
    const frame = this.track.frameAt(player.s);
    const carPoint = frame.point.clone().addScaledVector(frame.normal, player.lateral);
    const speedT = clamp(player.speed / 70, 0, 1);
    const back = 7.8 + speedT * 1.6;
    const height = 4.1 + speedT * 0.45;
    const lateralShift = clamp(player.lateralVelocity * 0.025, -0.38, 0.38);
    const camera = carPoint.clone()
      .addScaledVector(frame.tangent, -back)
      .addScaledVector(frame.normal, lateralShift)
      .add(new THREE.Vector3(0, height, 0));
    const look = carPoint.clone()
      .addScaledVector(frame.tangent, 1.7 + speedT * 1.1)
      .add(new THREE.Vector3(0, 0.62, 0));
    return { camera, look, carPoint, frame, speedT };
  }

  updateCamera(dt) {
    const pose = this.playerPose();
    const smoothing = this.simulation.phase === 'countdown' ? 4 : 7.5;
    this.camera.position.x = damp(this.camera.position.x, pose.camera.x, smoothing, dt);
    this.camera.position.y = damp(this.camera.position.y, pose.camera.y, smoothing, dt);
    this.camera.position.z = damp(this.camera.position.z, pose.camera.z, smoothing, dt);
    this.lookTarget.x = damp(this.lookTarget.x, pose.look.x, 9, dt);
    this.lookTarget.y = damp(this.lookTarget.y, pose.look.y, 9, dt);
    this.lookTarget.z = damp(this.lookTarget.z, pose.look.z, 9, dt);
    const player = this.simulation.player;
    const shake = (player.offroad ? 0.075 : 0.018) + player.driftAmount * 0.025;
    const time = performance.now() * 0.001;
    this.camera.position.x += Math.sin(time * 19) * shake;
    this.camera.position.y += Math.sin(time * 23 + 2) * shake * 0.5;
    this.camera.lookAt(this.lookTarget);
    const targetFov = 60 + pose.speedT * 7 + (player.boostActive ? 3 : 0);
    this.camera.fov = damp(this.camera.fov, targetFov, 4, dt);
    this.camera.updateProjectionMatrix();
    if (this.sky) this.sky.position.copy(this.camera.position);
    if (this.sun) {
      this.sun.position.copy(pose.carPoint).add(new THREE.Vector3(-110, 150, 80));
      this.sunTarget.position.copy(pose.carPoint);
    }
    if (this.fillLight) {
      this.fillLight.position.copy(this.camera.position).add(new THREE.Vector3(0, 1.5, 0));
    }
  }

  render(dt) {
    if (!this.simulation || !this.track) {
      this.renderer.render(this.scene, this.camera);
      return;
    }
    for (const car of this.simulation.cars) {
      const mesh = this.carMeshes.get(car.id);
      if (mesh) updateCarMesh(mesh, car, this.track, dt);
    }
    const playerMesh = this.carMeshes.get('player');
    if (playerMesh && this.effects) this.effects.emitCarEffects(playerMesh, this.simulation.player, dt);
    if (this.simulation.phase === 'finished' && !this.finishBurstDone && playerMesh) {
      this.effects.emitFinishBurst(playerMesh.position);
      this.finishBurstDone = true;
    }
    this.updateCamera(dt);
    if (this.effects) this.effects.update(dt, this.camera);
    this.renderer.render(this.scene, this.camera);
  }
}
