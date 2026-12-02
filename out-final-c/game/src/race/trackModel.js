import * as THREE from 'three';
import { clamp, wrapDistance } from '../core/math.js';

export class TrackModel {
  constructor(definition, sampleCount = 960) {
    this.definition = definition;
    this.id = definition.id;
    this.width = definition.width;
    this.sampleCount = sampleCount;
    const control = definition.points.map(([x, z, y]) => new THREE.Vector3(x, y, z));
    this.curve = new THREE.CatmullRomCurve3(control, true, 'centripetal', 0.5);
    this.samples = [];
    this.length = 0;
    this.name = definition.name;
    this.shortName = definition.shortName;
    this.buildSamples();
  }

  buildSamples() {
    const raw = [];
    for (let i = 0; i < this.sampleCount; i++) {
      const t = i / this.sampleCount;
      const point = this.curve.getPointAt(t);
      const tangent = this.curve.getTangentAt(t).normalize();
      raw.push({ point, tangent, distance: 0, curvature: 0 });
    }
    let distance = 0;
    for (let i = 0; i < raw.length; i++) {
      const current = raw[i];
      const next = raw[(i + 1) % raw.length];
      current.distance = distance;
      distance += current.point.distanceTo(next.point);
    }
    this.length = distance;
    for (let i = 0; i < raw.length; i++) {
      const previous = raw[(i - 1 + raw.length) % raw.length];
      const next = raw[(i + 1) % raw.length];
      const step = Math.max(0.001, previous.point.distanceTo(next.point));
      const crossY = previous.tangent.z * next.tangent.x - previous.tangent.x * next.tangent.z;
      const dot = clamp(previous.tangent.dot(next.tangent), -1, 1);
      raw[i].curvature = -Math.atan2(crossY, dot) / step;
      if (!Number.isFinite(raw[i].curvature)) raw[i].curvature = 0;
    }
    this.samples = raw;
  }

  frameAt(s) {
    const wrapped = wrapDistance(s, this.length);
    const spacing = this.length / this.sampleCount;
    const exact = wrapped / spacing;
    const index = Math.floor(exact) % this.sampleCount;
    const nextIndex = (index + 1) % this.sampleCount;
    const alpha = exact - Math.floor(exact);
    const a = this.samples[index];
    const b = this.samples[nextIndex];
    const point = a.point.clone().lerp(b.point, alpha);
    const tangent = a.tangent.clone().lerp(b.tangent, alpha).normalize();
    const normal = new THREE.Vector3(-tangent.z, 0, tangent.x).normalize();
    return {
      point,
      tangent,
      normal,
      curvature: a.curvature + (b.curvature - a.curvature) * alpha,
      width: this.width,
      s: wrapped
    };
  }

  worldPosition(s, lateral = 0, lift = 0) {
    const frame = this.frameAt(s);
    return frame.point.clone().addScaledVector(frame.normal, lateral).add(new THREE.Vector3(0, lift, 0));
  }

  yawAt(s) {
    const tangent = this.frameAt(s).tangent;
    return Math.atan2(-tangent.x, -tangent.z);
  }

  curvatureAhead(s, distance = 90) {
    let strongest = 0;
    let total = 0;
    const steps = 8;
    for (let i = 1; i <= steps; i++) {
      const curvature = this.frameAt(s + (distance * i) / steps).curvature;
      total += curvature;
      if (Math.abs(curvature) > Math.abs(strongest)) strongest = curvature;
    }
    return { strongest, average: total / steps };
  }

  cornerSeverityAhead(s, distance = 110) {
    const ahead = this.curvatureAhead(s, distance);
    return Math.min(1, Math.abs(ahead.strongest) * 95);
  }

  offsetPoint(s, lateral, ahead = 0, lift = 0) {
    return this.worldPosition(s + ahead, lateral, lift);
  }

  raceProgress(totalDistance) {
    const lap = Math.floor(totalDistance / this.length) + 1;
    const s = wrapDistance(totalDistance, this.length);
    return { lap, s };
  }
}
