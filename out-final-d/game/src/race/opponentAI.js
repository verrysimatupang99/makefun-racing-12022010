import { clamp } from '../core/math.js';

export class OpponentAI {
  constructor(track, weather) {
    this.track = track;
    this.weather = weather;
  }

  decide(state, player, tune, personality, raceTime) {
    const ahead = this.track.curvatureAhead(state.s, 125);
    const severe = Math.max(Math.abs(ahead.strongest), Math.abs(ahead.average) * 1.2);
    const lateralCapacity = 18.5 * tune.grip * (this.weather.grip ?? 1);
    const cornerSpeed = severe > 0.0001 ? Math.sqrt(lateralCapacity / severe) : tune.maxSpeed;
    const craft = personality.craft ?? 0.9;
    const aggression = personality.aggression ?? 0.55;
    let targetSpeed = Math.min(tune.maxSpeed * (0.91 + craft * 0.08), cornerSpeed * (0.88 + aggression * 0.18));

    const gapToPlayer = player.totalDistance - state.totalDistance;
    if (gapToPlayer > 35) targetSpeed += 3.2 + aggression * 2.2;
    if (gapToPlayer < -45) targetSpeed -= 2.8;
    if (Math.abs(gapToPlayer) < 18) targetSpeed += (aggression - 0.5) * 1.7;

    const curveSign = Math.sign(ahead.strongest || ahead.average || 0);
    const apex = curveSign === 0 ? 0 : -curveSign * this.track.width * 0.22;
    const weave = Math.sin(raceTime * 0.55 + state.totalDistance * 0.006) * 0.8 * (1 - aggression);
    let targetLateral = apex * (0.55 + craft * 0.42) + weave;

    const playerAhead = signedDeltaAhead(state.s, player.s, this.track.length);
    if (playerAhead > 0 && playerAhead < 13 && Math.abs(player.lateral - state.lateral) < 2.2) {
      targetLateral += player.lateral > state.lateral ? -2.2 : 2.2;
      targetSpeed = Math.min(targetSpeed, Math.max(12, player.speed - 1.2));
    }
    targetLateral = clamp(targetLateral, -this.track.width / 2 + 1.3, this.track.width / 2 - 1.3);
    return { targetSpeed, targetLateral };
  }
}
