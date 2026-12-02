import { EVENTS, FEATS, PARTS } from '../data/careerData.js';

const SAVE_KEY = 'arunika-ember-gp-save-v1';

export class CareerProfile {
  constructor(storage = window.localStorage) {
    this.storage = storage;
    this.data = this.defaultData();
    this.load();
  }

  defaultData() {
    return {
      credits: 1450,
      selectedVehicle: 'garuda-kencana',
      completed: {},
      bestResults: {},
      feats: {},
      ownedParts: {},
      equippedParts: {},
      circuitWins: {},
      totals: { drift: 0, boost: 0, slipstream: 0, races: 0, wins: 0 }
    };
  }

  load() {
    try {
      const raw = this.storage.getItem(SAVE_KEY);
      if (raw) this.data = { ...this.defaultData(), ...JSON.parse(raw) };
    } catch {
      this.data = this.defaultData();
    }
  }

  save() {
    try {
      this.storage.setItem(SAVE_KEY, JSON.stringify(this.data));
    } catch {
      // The game remains fully playable when storage is unavailable.
    }
  }

  reset() {
    this.data = this.defaultData();
    this.save();
  }

  completedCount() {
    return Object.keys(this.data.completed).length;
  }

  featCount() {
    return Object.keys(this.data.feats).length;
  }

  ownedPartCount() {
    return Object.keys(this.data.ownedParts).length;
  }

  isEventUnlocked(index) {
    if (index === 0) return true;
    return Boolean(this.data.completed[EVENTS[index - 1].id]);
  }

  eventState(event) {
    const index = EVENTS.findIndex((item) => item.id === event.id);
    if (this.data.completed[event.id]) return 'complete';
    return this.isEventUnlocked(index) ? 'open' : 'locked';
  }

  buyPart(part) {
    if (this.data.ownedParts[part.id] || this.data.credits < part.cost) return false;
    this.data.credits -= part.cost;
    this.data.ownedParts[part.id] = true;
    this.data.equippedParts[part.slot] = part.id;
    this.awardFeat('nine-parts', this.ownedPartCount() >= 9);
    this.save();
    return true;
  }

  equipPart(part) {
    if (!this.data.ownedParts[part.id]) return false;
    this.data.equippedParts[part.slot] = part.id;
    this.save();
    return true;
  }

  upgradeEffects() {
    const total = { power: 0, grip: 0, aero: 0 };
    for (const partId of Object.values(this.data.equippedParts)) {
      const part = PARTS.find((item) => item.id === partId);
      if (!part) continue;
      for (const [key, value] of Object.entries(part.effect)) total[key] = (total[key] ?? 0) + value;
    }
    return total;
  }

  awardFeat(id, condition = true) {
    if (!condition || this.data.feats[id]) return false;
    this.data.feats[id] = Date.now();
    return true;
  }

  evaluateRace(result) {
    const newly = [];
    const award = (id, condition = true) => {
      if (this.awardFeat(id, condition)) newly.push(FEATS.find((feat) => feat.id === id));
    };
    const position = result.position;
    const won = position === 1;
    const podium = position <= 3;
    const stats = result.stats;
    this.data.totals.races += 1;
    this.data.totals.drift += stats.driftDistance;
    this.data.totals.boost += stats.boostTime;
    this.data.totals.slipstream += stats.slipstreamTime;
    if (won) this.data.totals.wins += 1;
    if (won) this.data.circuitWins[result.circuitId] = true;
    award('first-finish');
    award('first-podium', podium);
    award('first-win', won);
    award('clean-race', stats.wallHits === 0 && stats.offroadTime < 0.4);
    award('drift-250', stats.driftDistance >= 250);
    award('drift-1500', this.data.totals.drift >= 1500);
    award('boost-20', stats.boostTime >= 20);
    award('slip-15', stats.slipstreamTime >= 15);
    award('speed-240', stats.topSpeedKmh >= 240);
    award('rain-podium', podium && result.weather === 'monsoon');
    award('ember-win', won && result.weather === 'emberfall');
    award('mist-win', won && result.weather === 'mist');
    const circuitFeat = {
      'sawah-emas': 'sawah-win',
      'kota-pelita': 'pelita-win',
      'baruna-caldera': 'baruna-win',
      'pura-pasir': 'pasir-win',
      'cengkeh-ridge': 'cengkeh-win',
      'selat-lestari': 'lestari-win'
    }[result.circuitId];
    award(circuitFeat, won);
    award('six-summits', Object.keys(this.data.circuitWins).length >= 6);
    award('nine-parts', this.ownedPartCount() >= 9);
    return newly.filter(Boolean);
  }

  completeEvent(event, result) {
    const positionBonus = Math.max(0, 5 - result.position) * 90;
    const firstTime = !this.data.completed[event.id];
    const earned = firstTime ? event.prize + positionBonus : Math.round((event.prize + positionBonus) * 0.24);
    this.data.credits += earned;
    this.data.completed[event.id] = {
      position: result.position,
      time: result.totalTime,
      date: Date.now()
    };
    this.data.bestResults[event.id] = {
      position: Math.min(result.position, this.data.bestResults[event.id]?.position ?? 99),
      bestLap: Math.min(result.bestLap ?? 999, this.data.bestResults[event.id]?.bestLap ?? 999)
    };
    const newFeats = this.evaluateRace(result);
    if (this.awardFeat('half-career', this.completedCount() >= 6)) {
      newFeats.push(FEATS.find((feat) => feat.id === 'half-career'));
    }
    this.save();
    return { credits: earned, newFeats: newFeats.filter(Boolean) };
  }
}
