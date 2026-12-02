import { CIRCUIT_BY_ID } from './data/circuits.js';
import { EVENTS, FEATS } from './data/careerData.js';
import { VEHICLE_BY_ID } from './data/vehicles.js';
import { clamp } from './core/math.js';
import { InputController } from './core/input.js';
import { AudioBank } from './core/audioBank.js';
import { CareerProfile } from './core/careerProfile.js';
import { TrackModel } from './race/trackModel.js';
import { RaceSimulation } from './race/raceSimulation.js';
import { RaceRenderer } from './render/raceRenderer.js';
import { HUDController } from './ui/hudController.js';
import { MenuController } from './ui/menuController.js';
import { drawCircuitPreview } from './ui/minimap.js';

export class GameApp {
  constructor() {
    this.canvas = document.getElementById('race-canvas');
    this.input = new InputController(window);
    this.audio = new AudioBank();
    this.profile = new CareerProfile();
    this.renderer = new RaceRenderer(this.canvas);
    this.hud = new HUDController();
    this.trackCache = new Map();
    this.menu = new MenuController(this.profile, {
      startEvent: (event) => this.startEvent(event),
      drawPreview: (canvas, circuitId) => drawCircuitPreview(canvas, this.getTrack(circuitId)),
      garageChanged: () => this.updateDocumentTitle()
    });
    this.mode = 'boot';
    this.event = EVENTS[0];
    this.track = null;
    this.simulation = null;
    this.lastTime = performance.now();
    this.resultProcessed = false;
    this.finishDelay = 0;
    this.shotMode = new URLSearchParams(window.location.search).get('shot');
    this.frozenShot = Boolean(this.shotMode);
    this.prepareAttractBackdrop();
    this.routeInitialScreen();
    this.updateDocumentTitle();
    window.__arunikaDebug = () => ({
      mode: this.mode,
      shot: this.shotMode,
      simulation: this.simulation?.debugSnapshot(),
      filesReady: Boolean(this.simulation)
    });
  }

  getTrack(circuitId) {
    if (!this.trackCache.has(circuitId)) {
      this.trackCache.set(circuitId, new TrackModel(CIRCUIT_BY_ID[circuitId]));
    }
    return this.trackCache.get(circuitId);
  }

  makeRace(event) {
    const track = this.getTrack(event.circuit);
    const vehicle = VEHICLE_BY_ID[this.profile.data.selectedVehicle] ?? VEHICLE_BY_ID['garuda-kencana'];
    const simulation = new RaceSimulation({
      track,
      event,
      playerVehicle: vehicle,
      upgrades: this.profile.upgradeEffects(),
      weather: track.definition.weather
    });
    return { track, simulation };
  }

  prepareAttractBackdrop() {
    const { track, simulation } = this.makeRace(EVENTS[0]);
    this.track = track;
    this.simulation = simulation;
    this.renderer.loadRace(track, simulation);
  }

  routeInitialScreen() {
    if (this.shotMode === 'cover') {
      this.startEvent(EVENTS[0], { stage: 'cover' });
      return;
    }
    if (this.shotMode === 'finish') {
      this.startEvent(EVENTS[0], { stage: 'finish' });
      return;
    }
    if (this.shotMode === 'career') {
      this.stageBackdrop('cover');
      this.hud.hide();
      this.menu.showCareer();
      this.mode = 'career';
      return;
    }
    if (this.shotMode === 'garage') {
      this.stageBackdrop('cover');
      this.hud.hide();
      this.menu.showGarage();
      this.mode = 'garage';
      return;
    }
    this.hud.hide();
    this.menu.showTitle();
    this.mode = 'title';
  }

  startEvent(event, options = {}) {
    this.event = event;
    const { track, simulation } = this.makeRace(event);
    this.track = track;
    this.simulation = simulation;
    this.renderer.loadRace(track, simulation);
    this.resultProcessed = false;
    this.finishDelay = 0;
    this.menu.hide();
    this.hud.show();
    this.mode = 'race';
    if (options.stage) this.stageBackdrop(options.stage);
    if (!this.shotMode) this.audio.start();
  }

  stageBackdrop(kind) {
    if (!this.simulation) return;
    this.simulation.stageDemonstration(kind);
    if (kind === 'cover') {
      this.simulation.player.drifting = true;
      this.simulation.player.driftAmount = 0.72;
      this.simulation.player.boostActive = true;
      this.simulation.player.lateralVelocity = -4.2;
      this.simulation.position = this.simulation.computePosition(this.simulation.player);
      this.simulation.pushMessage('FEAT PACE · Ombak Initiate 318m drift');
    }
    if (kind === 'finish') {
      this.hud.update(this.simulation, this.track);
      const rewards = {
        credits: this.event.prize,
        newFeats: [FEATS.find((feat) => feat.id === 'first-win'), FEATS.find((feat) => feat.id === 'drift-250')].filter(Boolean)
      };
      this.menu.showResults(this.simulation.result, rewards, this.event);
      this.hud.hide();
    }
  }

  updateDocumentTitle() {
    const vehicle = VEHICLE_BY_ID[this.profile.data.selectedVehicle];
    document.title = `Arunika Ember GP — ${vehicle?.name ?? 'racing'}`;
  }

  autopilotInput() {
    if (!this.simulation || !this.track) return { steer: 0, throttle: 1, brake: 0, drift: 0, boost: 0 };
    const player = this.simulation.player;
    const ahead = this.track.curvatureAhead(player.s, 95);
    return {
      steer: clamp(ahead.strongest * 62, -1, 1),
      throttle: this.track.cornerSeverityAhead(player.s, 90) > 0.65 && player.speed > 31 ? 0 : 1,
      brake: this.track.cornerSeverityAhead(player.s, 90) > 0.74 && player.speed > 29 ? 0.55 : 0,
      drift: 0,
      boost: player.boostMeter > 0.72 && this.track.cornerSeverityAhead(player.s, 80) < 0.25 ? 1 : 0
    };
  }

  update(dt) {
    const keys = this.input.snapshot();
    if (this.mode === 'race') {
      if (keys.pause) {
        this.mode = 'title';
        this.hud.hide();
        this.menu.showTitle();
      } else if (keys.restart) {
        this.startEvent(this.event);
      }
    }
    if (!this.simulation) return;

    let carInput = keys;
    if (this.mode !== 'race') carInput = this.autopilotInput();
    if (this.frozenShot) carInput = { steer: 0, throttle: 0, brake: 0, drift: 0, boost: 0 };
    if (!(this.frozenShot && this.shotMode)) this.simulation.update(carInput, dt);
    this.hud.update(this.simulation, this.track);
    this.renderer.render(dt);
    this.audio.updateEngine(clamp(this.simulation.player.speed / 70, 0, 1), this.simulation.player.drifting, this.simulation.player.boostActive);
    this.audio.updateMusic(dt, this.mode === 'race');

    if (this.mode === 'race' && this.simulation.result && !this.resultProcessed) {
      this.finishDelay += dt;
      if (this.finishDelay > 1.4) {
        this.resultProcessed = true;
        const rewards = this.profile.completeEvent(this.event, this.simulation.result);
        this.audio.finishChime();
        for (const feat of rewards.newFeats) this.showToast(`FEAT · ${feat.title}`);
        this.hud.hide();
        this.menu.showResults(this.simulation.result, rewards, this.event);
      }
    }
    this.input.endFrame();
  }

  showToast(text) {
    const node = document.createElement('div');
    node.className = 'feat-toast';
    node.textContent = text;
    document.getElementById('toast-stack').append(node);
    this.audio.featChime();
    setTimeout(() => node.remove(), 3600);
  }

  frame(now) {
    const dt = clamp((now - this.lastTime) / 1000, 0.001, 0.05);
    this.lastTime = now;
    this.update(dt);
    requestAnimationFrame((time) => this.frame(time));
  }

  run() {
    requestAnimationFrame((time) => {
      this.lastTime = time;
      this.frame(time);
    });
    window.__shotReady = true;
  }
}
