import { clamp, formatGap, formatTime, kmh } from '../core/math.js';
import { MinimapRenderer } from './minimap.js';

export class HUDController {
  constructor() {
    this.root = document.getElementById('race-hud');
    this.nodes = Object.fromEntries([
      'position', 'lap', 'event', 'race-note', 'weather', 'time', 'best', 'standings', 'speed', 'speed-bar',
      'boost-text', 'boost-bar', 'grip-text', 'grip-bar', 'state-line', 'track-name', 'corner-call', 'race-messages', 'countdown-lights'
    ].map((id) => [id, document.getElementById(`hud-${id}`) || document.getElementById(id)]));
    this.nodes.standings = document.getElementById('hud-standings');
    this.nodes.messages = document.getElementById('race-messages');
    this.nodes.countdown = document.getElementById('countdown-lights');
    this.nodes.speedHaze = document.getElementById('speed-haze');
    this.minimap = new MinimapRenderer(document.getElementById('minimap'));
    this.lastStandingHtml = '';
  }

  show() {
    this.root.classList.remove('hidden');
  }

  hide() {
    this.root.classList.add('hidden');
  }

  update(simulation, track) {
    const player = simulation.player;
    const speedKmh = kmh(player.speed);
    this.nodes.position.textContent = `P${simulation.position}/8`;
    this.nodes.lap.textContent = player.finished ? 'FINISHED' : `LAP ${Math.min(player.lap, simulation.event.laps)}/${simulation.event.laps}`;
    this.nodes.event.textContent = `${simulation.event.title} · ${track.name}`;
    this.nodes['race-note'].textContent = this.raceNote(simulation);
    this.nodes.weather.textContent = track.definition.weather.label;
    this.nodes.time.textContent = formatTime(simulation.totalTime);
    this.nodes.best.textContent = `BEST ${formatTime(player.bestLap)}`;
    this.nodes.speed.textContent = String(speedKmh);
    this.nodes['speed-bar'].style.width = `${clamp(speedKmh / 270, 0, 1) * 100}%`;
    this.nodes['boost-text'].textContent = `${Math.round(player.boostMeter * 100)}%`;
    this.nodes['boost-bar'].style.width = `${player.boostMeter * 100}%`;
    const gripEstimate = clamp((track.definition.weather.grip * (player.offroad ? 0.48 : 1)) / 1.05, 0, 1);
    this.nodes['grip-text'].textContent = player.drifting ? 'DRIFT' : `${Math.round(gripEstimate * 100)}%`;
    this.nodes['grip-bar'].style.width = `${gripEstimate * 100}%`;
    this.nodes['state-line'].textContent = player.inSlipstream
      ? 'SLIPSTREAM — wake speed filling ember boost'
      : player.drifting
        ? 'DRIFT — hold the angle, boost is charging'
        : 'W/↑ throttle · S/↓ brake · SPACE drift · E boost';
    this.nodes['track-name'].textContent = track.name;
    this.updateCornerCall(simulation, track);
    this.updateStandings(simulation);
    this.updateMessages(simulation);
    this.updateCountdown(simulation);
    this.nodes.speedHaze.classList.toggle('fast', speedKmh > 205 || player.boostActive);
    this.minimap.draw(track, simulation.cars);
  }

  raceNote(simulation) {
    if (simulation.phase === 'countdown') return 'LIGHTS IN';
    if (simulation.phase === 'finished') return 'CHEQUERED FINISH';
    const remaining = simulation.nearestFinishDistance();
    if (simulation.player.lap === simulation.event.laps && remaining < 260) return 'FINISH GATE AHEAD';
    if (simulation.player.lap === simulation.event.laps) return 'FINAL LAP';
    if (simulation.player.inSlipstream) return 'IN THE WAKE';
    return 'EMBER COMPACT';
  }

  updateCornerCall(simulation, track) {
    const player = simulation.player;
    const ahead = track.curvatureAhead(player.s, 105);
    const severity = Math.abs(ahead.strongest);
    const direction = ahead.strongest > 0 ? 'RIGHT' : 'LEFT';
    const level = severity > 0.018 ? 1 : severity > 0.011 ? 2 : severity > 0.006 ? 3 : 4;
    const speedAdvice = level <= 2 && player.speed > 30 ? 'BRAKE' : level === 3 ? 'LIFT' : 'FLOW';
    this.nodes['corner-call'].textContent = `${speedAdvice} · ${direction} ${level}`;
    this.nodes['corner-call'].style.background = level <= 2 ? '#e8663f' : level === 3 ? '#f0b84f' : '#8bbf72';
    this.nodes['corner-call'].style.color = level <= 2 ? '#fff0d8' : '#151d20';
  }

  updateStandings(simulation) {
    const rows = simulation.gapsToLeader().map(({ car, position, gap }) => (
      `<li class="${car.id === 'player' ? 'you' : ''}"><span>P${position}</span><span>${car.short}</span><span class="gap">${position === 1 ? 'LEAD' : formatGap(gap)}</span></li>`
    )).join('');
    if (rows !== this.lastStandingHtml) {
      this.nodes.standings.innerHTML = rows;
      this.lastStandingHtml = rows;
    }
  }

  updateMessages(simulation) {
    const fresh = simulation.messages.filter((message) => simulation.totalTime - message.time < 4.2).slice(-3);
    this.nodes.messages.innerHTML = fresh.map((message) => `<div class="race-message">${message.text}</div>`).join('');
  }

  updateCountdown(simulation) {
    if (simulation.phase !== 'countdown') {
      this.nodes.countdown.classList.add('hidden');
      return;
    }
    this.nodes.countdown.classList.remove('hidden');
    const lights = [...this.nodes.countdown.querySelectorAll('i')];
    const lit = simulation.countdown < 3 ? Math.ceil(3 - Math.max(0, simulation.countdown)) : 0;
    lights.forEach((light, index) => light.classList.toggle('lit', index < lit));
    this.nodes.countdown.classList.toggle('green', simulation.countdown <= 0.15);
  }
}
