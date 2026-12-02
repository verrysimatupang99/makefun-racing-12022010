import { RIVALS, VEHICLE_BY_ID } from '../data/vehicles.js';
import { clamp, formatTime } from '../core/math.js';
import { createCarState, stepAICar, stepPlayerCar, tuneVehicle } from './carPhysics.js';
import { OpponentAI } from './opponentAI.js';

export class RaceSimulation {
  constructor({ track, event, playerVehicle, upgrades, weather }) {
    this.track = track;
    this.event = event;
    this.weather = weather;
    this.playerTune = tuneVehicle(playerVehicle, upgrades);
    this.player = createCarState(track, playerVehicle, {
      id: 'player', name: 'You', short: 'YOU', s: track.length - 12, totalDistance: -12, lateral: 1.8
    });
    this.opponents = RIVALS.map((rival, index) => {
      const vehicle = VEHICLE_BY_ID[rival.vehicle];
      const row = Math.floor((index + 1) / 2);
      const side = index % 2 === 0 ? -1 : 1;
      const setback = 20 + row * 8 + (index % 2) * 3;
      const car = createCarState(track, vehicle, {
        id: rival.id, name: rival.name, short: rival.short,
        s: track.length - setback, totalDistance: -setback,
        lateral: side * (2.2 + (index % 3) * 0.55), boostMeter: 0.4
      });
      car.rival = rival;
      car.tune = tuneVehicle(vehicle, { power: event.tier * 0.012, grip: event.tier * 0.009, aero: event.tier * 0.009 });
      return car;
    });
    this.cars = [this.player, ...this.opponents];
    this.ai = new OpponentAI(track, weather);
    this.phase = 'countdown';
    this.countdown = 3.8;
    this.raceTime = 0;
    this.totalTime = 0;
    this.position = 8;
    this.lapTimes = [];
    this.messages = [];
    this.finishedOrder = [];
    this.result = null;
    this.playerFinishedAt = 0;
  }

  update(rawInput, dt) {
    dt = clamp(dt, 0, 0.05);
    if (this.phase === 'countdown') {
      this.countdown -= dt;
      if (this.countdown <= 0) {
        this.phase = 'racing';
        this.pushMessage('LIGHTS OUT — the compact is racing');
      }
      return;
    }
    if (this.phase === 'finished') {
      this.totalTime += dt * 0.22;
      return;
    }

    this.raceTime += dt;
    this.totalTime += dt;
    const input = this.player.finished ? { steer: 0, throttle: 0, brake: 0.2, drift: 0, boost: 0 } : rawInput;
    stepPlayerCar(this.player, input, this.track, this.playerTune, this.weather, dt);
    this.updateLap(this.player, dt);

    for (const opponent of this.opponents) {
      if (!opponent.finished) {
        const decision = this.ai.decide(opponent, this.player, opponent.tune, opponent.rival, this.raceTime);
        stepAICar(opponent, decision, this.track, opponent.tune, this.weather, dt);
      } else {
        opponent.speed = Math.max(0, opponent.speed - 6 * dt);
      }
      this.updateLap(opponent, dt);
    }

    this.resolveContacts(dt);
    this.updateSlipstream(dt);
    this.position = this.computePosition(this.player);
    if (this.player.finished && this.result === null) this.makeResult();
  }

  updateLap(car) {
    const lapLength = this.track.length;
    while (!car.finished && car.totalDistance >= car.lap * lapLength) {
      const now = this.totalTime;
      const lapTime = now - car.lapStartTime;
      if (car.totalDistance > 0 && lapTime > 4) {
        car.lastLapTime = lapTime;
        if (!car.bestLap || lapTime < car.bestLap) car.bestLap = lapTime;
        if (car === this.player) {
          this.lapTimes.push(lapTime);
          this.pushMessage(`LAP ${car.lap} · ${formatTime(lapTime)}`);
        }
      }
      car.lapStartTime = now;
      car.lap += 1;
      if (car.lap > this.event.laps) {
        car.finished = true;
        car.finishTime = now;
        if (!this.finishedOrder.includes(car)) this.finishedOrder.push(car);
        if (car === this.player) {
          this.playerFinishedAt = now;
          this.pushMessage('FINISH — chequered cloth over the gate');
        }
      }
    }
  }

  resolveContacts(dt) {
    for (let i = 0; i < this.cars.length; i++) {
      for (let j = i + 1; j < this.cars.length; j++) {
        const a = this.cars[i];
        const b = this.cars[j];
        const longitudinal = Math.abs(a.totalDistance - b.totalDistance);
        const lateral = a.lateral - b.lateral;
        if (longitudinal < 4.7 && Math.abs(lateral) < 2.05) {
          const push = (2.05 - Math.abs(lateral)) * 0.5 * (lateral >= 0 ? 1 : -1);
          a.lateral += push * 0.45;
          b.lateral -= push * 0.45;
          const closing = Math.abs(a.speed - b.speed);
          if (closing > 2.5) {
            a.speed = Math.max(5, a.speed - closing * 0.07);
            b.speed = Math.max(5, b.speed - closing * 0.07);
            if (a === this.player || b === this.player) {
              this.player.contactCount += 1;
              if (closing > 7) this.pushMessage('CONTACT — paint traded at the apex');
            }
          }
        }
      }
    }
  }

  updateSlipstream(dt) {
    let inWake = false;
    for (const opponent of this.opponents) {
      const gap = opponent.totalDistance - this.player.totalDistance;
      if (gap > 7 && gap < 34 && Math.abs(opponent.lateral - this.player.lateral) < 2.3 && this.player.speed > 24) {
        inWake = true;
        break;
      }
    }
    if (inWake) {
      this.player.speed += 2.2 * dt;
      this.player.boostMeter = clamp(this.player.boostMeter + dt * 0.09, 0, 1);
      this.player.stats.slipstreamTime += dt;
    }
    this.player.inSlipstream = inWake;
  }

  computePosition(car) {
    const ordered = [...this.cars].sort((a, b) => {
      if (a.finished && b.finished) return a.finishTime - b.finishTime;
      return b.totalDistance - a.totalDistance;
    });
    return ordered.indexOf(car) + 1;
  }

  gapsToLeader() {
    const ordered = [...this.cars].sort((a, b) => b.totalDistance - a.totalDistance);
    const leader = ordered[0];
    return ordered.map((car, index) => ({
      car,
      position: index + 1,
      gap: index === 0 ? 0 : Math.max(0.1, (leader.totalDistance - car.totalDistance) / Math.max(8, car.speed || leader.speed || 20))
    }));
  }

  nearestFinishDistance() {
    return Math.max(0, this.event.laps * this.track.length - this.player.totalDistance);
  }

  pushMessage(text) {
    this.messages.push({ text, time: this.totalTime });
    if (this.messages.length > 5) this.messages.shift();
  }

  makeResult() {
    const position = this.computePosition(this.player);
    this.result = {
      position,
      totalTime: this.player.finishTime,
      bestLap: this.player.bestLap,
      circuitId: this.track.id,
      weather: this.weather.id,
      stats: this.player.stats,
      standings: this.gapsToLeader().map(({ car, position: rank, gap }) => ({
        id: car.id, name: car.name, short: car.short, position: rank, gap,
        vehicle: car.vehicle.name, finished: car.finished
      }))
    };
    this.phase = 'finished';
  }

  stageDemonstration(kind = 'cover') {
    this.phase = 'racing';
    this.countdown = 0;
    this.raceTime = 74.2;
    this.totalTime = 74.2;
    const finalDistance = this.event.laps * this.track.length;
    const playerDistance = finalDistance - (kind === 'finish' ? 18 : 92);
    this.player.totalDistance = playerDistance;
    this.player.s = playerDistance % this.track.length;
    this.player.speed = kind === 'finish' ? 42 : 58;
    this.player.lateral = kind === 'finish' ? 0.4 : 0.0;
    this.player.lap = this.event.laps;
    this.player.bestLap = 35.482;
    this.player.lastLapTime = 35.482;
    this.player.boostMeter = 0.72;
    this.player.stats.driftDistance = 318;
    this.player.stats.slipstreamTime = 11.8;
    this.player.stats.boostTime = 14.2;
    this.player.stats.topSpeedKmh = 236;
    const offsets = [32, 18, -180, -205, -232, -258, -286];
    this.opponents.forEach((opponent, index) => {
      opponent.totalDistance = playerDistance + offsets[index];
      opponent.s = opponent.totalDistance % this.track.length;
      opponent.speed = 48 + (index % 3) * 4;
      opponent.lateral = [-3.0, 3.1, -2.8, 2.5, -0.5, 1.2, -2][index] ?? 0;
      opponent.lap = this.event.laps;
      opponent.bestLap = 35.7 + index * 0.3;
    });
    if (kind === 'finish') {
      this.player.totalDistance = finalDistance + 8;
      this.player.s = this.player.totalDistance % this.track.length;
      this.player.finished = true;
      this.player.finishTime = this.totalTime;
      this.finishedOrder = [this.player, ...this.opponents.slice(0, 3)];
      this.makeResult();
    }
  }

  debugSnapshot() {
    return {
      phase: this.phase,
      s: this.player.s,
      trackLength: this.track.length,
      lap: this.player.lap,
      speed: this.player.speed,
      position: this.position,
      distanceToFinish: this.nearestFinishDistance()
    };
  }
}
