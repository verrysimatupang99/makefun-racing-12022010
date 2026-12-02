import { clamp, damp, wrapDistance } from '../core/math.js';

export function createCarState(track, vehicle, options = {}) {
  const s = options.s ?? 0;
  return {
    id: options.id ?? 'car',
    name: options.name ?? 'Driver',
    short: options.short ?? 'DRV',
    vehicle,
    s,
    totalDistance: options.totalDistance ?? s,
    lateral: options.lateral ?? 0,
    lateralVelocity: 0,
    speed: options.speed ?? 0,
    steerMemory: 0,
    yawOffset: 0,
    driftAmount: 0,
    drifting: false,
    boostMeter: options.boostMeter ?? 0.45,
    boostActive: false,
    lap: 1,
    lapStartTime: 0,
    lastLapTime: 0,
    bestLap: 0,
    finished: false,
    finishTime: 0,
    offroad: false,
    wallHits: 0,
    contactCount: 0,
    stats: {
      driftDistance: 0,
      boostTime: 0,
      slipstreamTime: 0,
      topSpeedKmh: 0,
      wallHits: 0,
      offroadTime: 0
    }
  };
}

export function tuneVehicle(vehicle, upgrades = { power: 0, grip: 0, aero: 0 }) {
  return {
    power: vehicle.power * (1 + (upgrades.power ?? 0)),
    grip: vehicle.grip * (1 + (upgrades.grip ?? 0)),
    aero: vehicle.aero * (1 + (upgrades.aero ?? 0)),
    mass: vehicle.mass,
    drift: vehicle.drift,
    maxSpeed: vehicle.maxSpeed * (1 + (upgrades.power ?? 0) * 0.22 + (upgrades.aero ?? 0) * 0.14)
  };
}

export function stepPlayerCar(state, input, track, tune, weather, dt) {
  dt = clamp(dt, 0, 0.05);
  const frame = track.frameAt(state.s);
  const halfRoad = frame.width / 2;
  const offroadNow = Math.abs(state.lateral) > halfRoad + 0.35;
  const surfaceGrip = offroadNow ? 0.48 : 1;
  const wetGrip = weather.grip ?? 1;
  const tireGrip = tune.grip * surfaceGrip * wetGrip;
  const speedRatio = clamp(state.speed / Math.max(1, tune.maxSpeed), 0, 1.25);
  const wantsBoost = input.boost > 0 && state.boostMeter > 0.02 && state.speed > 12;
  state.boostActive = wantsBoost;

  const engine = input.throttle * (13.4 * tune.power / tune.mass) * (1 - speedRatio * 0.58);
  const boost = wantsBoost ? 6.8 * tune.power : 0;
  const brake = input.brake * (20.5 * Math.max(0.72, tireGrip));
  const drag = (0.0105 + (offroadNow ? 0.021 : 0)) * state.speed * state.speed / Math.max(0.75, tune.aero);
  const rolling = offroadNow ? 3.8 : 0.42;
  state.speed += (engine + boost - brake - drag - rolling) * dt;
  if (input.throttle === 0 && input.brake === 0) state.speed -= (1.2 + speedRatio * 1.8) * dt;
  if (state.drifting) state.speed -= (1.5 + Math.abs(state.yawOffset) * 2.2) * dt;
  state.speed = clamp(state.speed, 0, tune.maxSpeed + (wantsBoost ? 9 : 0));

  if (wantsBoost) {
    state.boostMeter = clamp(state.boostMeter - dt * 0.24, 0, 1);
    state.stats.boostTime += dt;
  } else {
    state.boostMeter = clamp(state.boostMeter + dt * (state.drifting ? 0.105 : 0.018), 0, 1);
  }

  state.steerMemory = damp(state.steerMemory, input.steer, 9, dt);
  const steerAuthority = (13.5 + tune.aero * 4.2) * tireGrip / (1 + state.speed / 92);
  const curvatureDemand = frame.curvature * state.speed * state.speed;
  let lateralAccel = state.steerMemory * steerAuthority - curvatureDemand;
  const driftIntent = input.drift > 0 && state.speed > 17 && Math.abs(state.steerMemory) > 0.18;
  if (driftIntent) {
    lateralAccel += state.steerMemory * steerAuthority * 0.52 * tune.drift;
    state.boostMeter = clamp(state.boostMeter + dt * 0.17, 0, 1);
  }
  state.drifting = driftIntent || (state.drifting && input.drift > 0 && state.speed > 15);
  state.driftAmount = damp(state.driftAmount, state.drifting ? Math.abs(state.steerMemory) : 0, 7, dt);
  state.lateralVelocity += lateralAccel * dt;
  state.lateralVelocity *= Math.exp(-(state.drifting ? 1.25 : 4.6) * dt);
  state.lateral += state.lateralVelocity * dt;

  const wallLimit = halfRoad + 4.6;
  if (Math.abs(state.lateral) > wallLimit) {
    state.lateral = Math.sign(state.lateral) * wallLimit;
    if (Math.abs(state.lateralVelocity) > 2.2 || state.speed > 18) {
      state.wallHits += 1;
      state.stats.wallHits += 1;
    }
    state.lateralVelocity *= -0.22;
    state.speed *= Math.pow(0.56, dt * 5);
  }

  state.offroad = offroadNow;
  if (offroadNow) state.stats.offroadTime += dt;
  const travel = state.speed * dt;
  state.totalDistance += travel;
  state.s = wrapDistance(state.s + travel, track.length);
  if (state.drifting) state.stats.driftDistance += travel * Math.max(0.35, Math.abs(state.steerMemory));
  state.stats.topSpeedKmh = Math.max(state.stats.topSpeedKmh, state.speed * 3.6);
  const targetYaw = state.drifting
    ? -state.steerMemory * 0.46 * tune.drift
    : clamp(-state.lateralVelocity * 0.018 - state.steerMemory * 0.08, -0.2, 0.2);
  state.yawOffset = damp(state.yawOffset, targetYaw, state.drifting ? 6.5 : 10, dt);
  return state;
}

export function stepAICar(state, decision, track, tune, weather, dt) {
  dt = clamp(dt, 0, 0.05);
  const frame = track.frameAt(state.s);
  const tireGrip = tune.grip * (weather.grip ?? 1);
  const targetSpeed = decision.targetSpeed;
  const accel = targetSpeed > state.speed ? 9.4 * tune.power / tune.mass : -16.5 * tireGrip;
  state.speed += accel * dt * clamp(Math.abs(targetSpeed - state.speed) / 15, 0.25, 1);
  state.speed = clamp(state.speed, 0, tune.maxSpeed + 2);
  const lateralError = decision.targetLateral - state.lateral;
  state.lateralVelocity += clamp(lateralError * 3.8, -9, 9) * dt;
  state.lateralVelocity -= frame.curvature * state.speed * state.speed * 0.18 * dt;
  state.lateralVelocity *= Math.exp(-4.1 * dt);
  state.lateral += state.lateralVelocity * dt;
  const limit = frame.width / 2 - 1.2;
  state.lateral = clamp(state.lateral, -limit, limit);
  const travel = state.speed * dt;
  state.totalDistance += travel;
  state.s = wrapDistance(state.s + travel, track.length);
  state.yawOffset = damp(state.yawOffset, clamp(-state.lateralVelocity * 0.018, -0.18, 0.18), 9, dt);
  state.stats.topSpeedKmh = Math.max(state.stats.topSpeedKmh, state.speed * 3.6);
  return state;
}
