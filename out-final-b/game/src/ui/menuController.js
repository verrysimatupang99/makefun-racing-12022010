import { contentCounts, EVENTS, FEATS, PART_FAMILIES, PARTS } from '../data/careerData.js';
import { VEHICLES } from '../data/vehicles.js';
import { formatTime } from '../core/math.js';

export class MenuController {
  constructor(profile, callbacks) {
    this.profile = profile;
    this.callbacks = callbacks;
    this.root = document.getElementById('screen-root');
    this.selectedEventId = null;
    this.mode = 'hidden';
  }

  hide() {
    this.mode = 'hidden';
    this.root.innerHTML = '';
  }

  showTitle() {
    this.mode = 'title';
    const counts = contentCounts();
    const nextEvent = EVENTS.find((event) => this.profile.eventState(event) === 'open') ?? EVENTS[0];
    this.root.innerHTML = `
      <section class="menu-screen">
        <div class="menu-content">
          <div class="title-lockup">
            <div class="overline">Nirwasita Archipelago Racing Compact</div>
            <h1>ARUNIKA<br><span>EMBER GP</span></h1>
            <p class="subtitle">A low-poly equatorial racing league: brake for hand-built corners, drift the boat-tail through clove mist, read another driver's wake, then fire ember boost beneath the finish gates.</p>
            <div class="content-ribbon">
              <span>${counts.circuits} circuits</span><span>${counts.sorties} sorties</span><span>${counts.feats} feats</span><span>${counts.parts} parts</span><span>${counts.machines} machines</span>
            </div>
          </div>
          <div class="menu-actions">
            <button class="menu-button primary" data-action="quick">Race next sortie<small>${nextEvent.title}</small></button>
            <button class="menu-button" data-action="career">Career map<small>${this.profile.completedCount()}/${EVENTS.length} complete</small></button>
            <button class="menu-button" data-action="garage">Garage & parts<small>${this.profile.ownedPartCount()}/${PARTS.length} owned</small></button>
            <button class="menu-button" data-action="records">Feats & records<small>${this.profile.featCount()}/${FEATS.length} feats</small></button>
          </div>
          <div class="menu-panel">
            <div class="panel-title"><h2>Driver briefing</h2><span>keyboard + mouse</span></div>
            <div class="stat-row"><span>STEER</span><div class="bar"><i style="width:82%"></i></div><b>A/D</b></div>
            <div class="stat-row"><span>THROTTLE</span><div class="bar"><i style="width:96%"></i></div><b>W/↑</b></div>
            <div class="stat-row"><span>BRAKE</span><div class="bar"><i style="width:76%"></i></div><b>S/↓</b></div>
            <div class="stat-row"><span>DRIFT</span><div class="bar"><i style="width:64%"></i></div><b>SPACE</b></div>
            <div class="stat-row"><span>BOOST</span><div class="bar"><i style="width:88%"></i></div><b>E</b></div>
          </div>
          <div class="screen-footer"><span>Credits ✦ ${this.profile.data.credits.toLocaleString()} · selected machine ${this.profile.data.selectedVehicle.replaceAll('-', ' ')}</span><span>Original art, machines, music and circuits built for this entry.</span></div>
        </div>
      </section>`;
    this.bind('[data-action="quick"]', () => this.callbacks.startEvent(nextEvent));
    this.bind('[data-action="career"]', () => this.showCareer());
    this.bind('[data-action="garage"]', () => this.showGarage());
    this.bind('[data-action="records"]', () => this.showRecords());
  }

  showCareer() {
    this.mode = 'career';
    const open = EVENTS.find((event) => this.profile.eventState(event) === 'open') ?? EVENTS[0];
    if (!this.selectedEventId || !EVENTS.some((event) => event.id === this.selectedEventId)) this.selectedEventId = open.id;
    const cards = EVENTS.map((event, index) => {
      const state = this.profile.eventState(event);
      const best = this.profile.data.bestResults[event.id];
      return `<button class="event-card ${state} ${event.id === this.selectedEventId ? 'selected' : ''}" data-event="${event.id}" ${state === 'locked' ? 'disabled' : ''}>
        <h3>${String(index + 1).padStart(2, '0')} · ${event.title}</h3>
        <p>${event.contract} · ${event.laps} laps · tier ${event.tier}</p>
        <div class="meta"><span>${event.circuit.replaceAll('-', ' ')}</span><span>${event.weather}</span><span>✦ ${event.prize}</span>${best ? `<span>BEST P${best.position}</span>` : ''}</div>
      </button>`;
    }).join('');
    this.root.innerHTML = `
      <section class="menu-screen">
        <div class="menu-content">
          <div class="panel-title"><h2>Career sorties across Nirwasita</h2><span>${this.profile.completedCount()}/${EVENTS.length} complete</span></div>
          <div class="career-layout">
            <div class="career-grid">${cards}</div>
            <div class="menu-panel event-detail">
              <div class="circuit-art"><canvas id="career-circuit-preview" width="520" height="220"></canvas></div>
              <div id="career-event-detail"></div>
              <div class="menu-actions"><button class="menu-button primary" data-action="start-selected">Start selected sortie<small>finish line means prize credits</small></button><button class="menu-button" data-action="title">Back</button></div>
            </div>
          </div>
        </div>
      </section>`;
    for (const button of this.root.querySelectorAll('[data-event]')) {
      button.addEventListener('click', () => {
        this.selectedEventId = button.dataset.event;
        this.showCareer();
      });
    }
    this.bind('[data-action="title"]', () => this.showTitle());
    this.bind('[data-action="start-selected"]', () => {
      const event = EVENTS.find((item) => item.id === this.selectedEventId);
      if (this.profile.eventState(event) !== 'locked') this.callbacks.startEvent(event);
    });
    this.renderEventDetail();
  }

  renderEventDetail() {
    const event = EVENTS.find((item) => item.id === this.selectedEventId) ?? EVENTS[0];
    const node = this.root.querySelector('#career-event-detail');
    if (!node) return;
    const state = this.profile.eventState(event);
    node.innerHTML = `
      <h3>${event.title}</h3>
      <p class="results-subtitle">${event.circuit.replaceAll('-', ' ')} · ${event.weather} · ${event.laps} laps</p>
      <p>${event.contract}. Prize ✦ ${event.prize}; close field, rubber-banded rivals and weather that changes tire grip.</p>
      <div class="content-ribbon"><span>${state}</span><span>tier ${event.tier}</span><span>finish line purse</span></div>`;
    const canvas = this.root.querySelector('#career-circuit-preview');
    if (canvas) this.callbacks.drawPreview(canvas, event.circuit);
  }

  showGarage() {
    this.mode = 'garage';
    const effects = this.profile.upgradeEffects();
    const vehicleCards = VEHICLES.map((vehicle) => `<button class="vehicle-card ${vehicle.id === this.profile.data.selectedVehicle ? 'selected' : ''}" data-vehicle="${vehicle.id}">
      <h3>${vehicle.name}<i class="swatch" style="background:${vehicle.paint}"></i></h3>
      <p>${vehicle.epithet} · power ${Math.round(vehicle.power * 100)} · grip ${Math.round(vehicle.grip * 100)} · top ${Math.round(vehicle.maxSpeed * 3.6)} km/h</p>
    </button>`).join('');
    const partCards = PARTS.map((part) => {
      const owned = this.profile.data.ownedParts[part.id];
      const equipped = this.profile.data.equippedParts[part.slot] === part.id;
      const canBuy = this.profile.data.credits >= part.cost;
      return `<button class="part-card ${owned ? 'owned' : ''} ${equipped ? 'equipped' : ''}" data-part="${part.id}" ${!owned && !canBuy ? 'disabled' : ''}>
        <h4>${part.name}</h4><p>${part.family} · ${part.slot} · tier ${part.tier}</p>
        <div class="part-meta"><span>${Object.keys(part.effect)[0]} +${Math.round(Object.values(part.effect)[0] * 100)}%</span><span>${equipped ? 'EQUIPPED' : owned ? 'OWNED' : `✦ ${part.cost}`}</span></div>
      </button>`;
    }).join('');
    const vehicle = VEHICLES.find((item) => item.id === this.profile.data.selectedVehicle) ?? VEHICLES[0];
    this.root.innerHTML = `
      <section class="menu-screen">
        <div class="menu-content">
          <div class="panel-title"><h2>Garage of the Ember Compact</h2><span>credits ✦ ${this.profile.data.credits.toLocaleString()}</span></div>
          <div class="garage-layout">
            <div class="menu-panel"><div class="panel-title"><h2>Machines</h2><span>${VEHICLES.length} silhouettes</span></div><div class="vehicle-list">${vehicleCards}</div></div>
            <div class="garage-main">
              <div class="menu-panel">
                <div class="panel-title"><h2>${vehicle.name}</h2><span>${vehicle.epithet}</span></div>
                <p>${vehicle.description}</p>
                ${this.statBar('POWER', vehicle.power * (1 + effects.power), 1.55)}
                ${this.statBar('GRIP', vehicle.grip * (1 + effects.grip), 1.45)}
                ${this.statBar('AERO', vehicle.aero * (1 + effects.aero), 1.45)}
                ${this.statBar('DRIFT', vehicle.drift, 1.35)}
              </div>
              <div class="menu-panel"><div class="panel-title"><h2>27-part workshop</h2><span>${this.profile.ownedPartCount()}/${PARTS.length} owned</span></div><div class="parts-grid">${partCards}</div></div>
              <div class="menu-actions"><button class="menu-button primary" data-action="career">Choose sortie</button><button class="menu-button" data-action="title">Back</button></div>
            </div>
          </div>
        </div>
      </section>`;
    for (const button of this.root.querySelectorAll('[data-vehicle]')) {
      button.addEventListener('click', () => {
        this.profile.data.selectedVehicle = button.dataset.vehicle;
        this.profile.save();
        this.callbacks.garageChanged();
        this.showGarage();
      });
    }
    for (const button of this.root.querySelectorAll('[data-part]')) {
      button.addEventListener('click', () => {
        const part = PARTS.find((item) => item.id === button.dataset.part);
        if (!part) return;
        if (this.profile.data.ownedParts[part.id]) this.profile.equipPart(part);
        else this.profile.buyPart(part);
        this.callbacks.garageChanged();
        this.showGarage();
      });
    }
    this.bind('[data-action="title"]', () => this.showTitle());
    this.bind('[data-action="career"]', () => this.showCareer());
  }

  statBar(label, value, max) {
    const percent = Math.min(100, (value / max) * 100);
    return `<div class="stat-row"><span>${label}</span><div class="bar"><i style="width:${percent}%"></i></div><b>${Math.round(value * 100)}</b></div>`;
  }

  showRecords() {
    this.mode = 'records';
    const feats = FEATS.map((feat) => `<div class="feat-item ${this.profile.data.feats[feat.id] ? 'unlocked' : ''}">
      <h4>${this.profile.data.feats[feat.id] ? '✦ ' : '◇ '}${feat.title}</h4><p>${feat.detail}</p>
    </div>`).join('');
    const bests = EVENTS.map((event) => {
      const best = this.profile.data.bestResults[event.id];
      return `<tr><td>${event.title}</td><td>${best ? `P${best.position}` : '—'}</td><td>${best?.bestLap ? formatTime(best.bestLap) : '—'}</td></tr>`;
    }).join('');
    this.root.innerHTML = `
      <section class="menu-screen"><div class="menu-content">
        <div class="panel-title"><h2>Feats & circuit records</h2><span>${this.profile.featCount()}/${FEATS.length} unlocked</span></div>
        <div class="records-layout">
          <div class="menu-panel"><div class="panel-title"><h2>21 career feats</h2><span>visible progression</span></div><div class="feat-list">${feats}</div></div>
          <div class="menu-panel"><div class="panel-title"><h2>Sortie ledger</h2><span>${this.profile.completedCount()}/${EVENTS.length}</span></div><table class="results-table"><thead><tr><th>Sortie</th><th>Best</th><th>Lap</th></tr></thead><tbody>${bests}</tbody></table></div>
        </div>
        <div class="menu-actions"><button class="menu-button" data-action="title">Back</button></div>
      </div></section>`;
    this.bind('[data-action="title"]', () => this.showTitle());
  }

  showResults(result, rewards, event) {
    this.mode = 'results';
    const rows = result.standings.map((row) => `<tr class="${row.id === 'player' ? 'you' : ''}"><td>P${row.position}</td><td>${row.name}</td><td>${row.vehicle}</td><td>${row.position === 1 ? 'LEAD' : `+${row.gap.toFixed(1)}`}</td></tr>`).join('');
    const featHtml = rewards.newFeats.length ? rewards.newFeats.map((feat) => `<div class="feat-toast">FEAT · ${feat.title}</div>`).join('') : '';
    const outcome = result.position === 1 ? 'VICTORY' : result.position <= 3 ? 'PODIUM' : 'CLASSIFIED';
    this.root.innerHTML = `
      <section class="menu-screen"><div class="results-card">
        <div class="results-subtitle">${event.title} · ${formatTime(result.totalTime)} · best lap ${formatTime(result.bestLap)}</div>
        <h2>P${result.position} <span>${outcome}</span></h2>
        <div class="content-ribbon"><span>prize ✦ ${rewards.credits}</span><span>drift ${Math.round(result.stats.driftDistance)} m</span><span>wake ${result.stats.slipstreamTime.toFixed(1)} s</span><span>top ${Math.round(result.stats.topSpeedKmh)} km/h</span></div>
        ${featHtml}
        <table class="results-table"><thead><tr><th>Pos</th><th>Driver</th><th>Machine</th><th>Gap</th></tr></thead><tbody>${rows}</tbody></table>
        <div class="menu-actions" style="margin-top:16px"><button class="menu-button primary" data-action="next">Continue career</button><button class="menu-button" data-action="retry">Retry sortie</button><button class="menu-button" data-action="garage">Spend credits</button></div>
      </div></section>`;
    this.bind('[data-action="next"]', () => this.showCareer());
    this.bind('[data-action="retry"]', () => this.callbacks.startEvent(event));
    this.bind('[data-action="garage"]', () => this.showGarage());
  }

  bind(selector, handler) {
    const node = this.root.querySelector(selector);
    if (node) node.addEventListener('click', handler);
  }
}
