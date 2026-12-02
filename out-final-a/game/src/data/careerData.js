export const EVENTS = [
  { id: 'sawah-dawn', circuit: 'sawah-emas', title: 'Dawn over the First Terrace', laps: 2, tier: 1, prize: 620, weather: 'sunrise', contract: 'Finish the sortie' },
  { id: 'sawah-gold', circuit: 'sawah-emas', title: 'Golden Bunds Endurance', laps: 3, tier: 1, prize: 840, weather: 'sunrise', contract: 'Finish on the podium' },
  { id: 'pelita-lantern', circuit: 'kota-pelita', title: 'Lanterns in the First Rain', laps: 2, tier: 2, prize: 980, weather: 'monsoon', contract: 'Finish the sortie' },
  { id: 'pelita-tide', circuit: 'kota-pelita', title: 'Wet Warehouse Tide Race', laps: 3, tier: 2, prize: 1220, weather: 'monsoon', contract: 'Finish on the podium' },
  { id: 'baruna-cinder', circuit: 'baruna-caldera', title: 'Cinder Gate Hillclimb', laps: 2, tier: 3, prize: 1420, weather: 'emberfall', contract: 'Finish the sortie' },
  { id: 'baruna-summit', circuit: 'baruna-caldera', title: 'Summit of the Ember King', laps: 3, tier: 3, prize: 1680, weather: 'emberfall', contract: 'Win the sortie' },
  { id: 'pasir-lowtide', circuit: 'pura-pasir', title: 'Low-tide Offering Sprint', laps: 2, tier: 4, prize: 1820, weather: 'lowtide', contract: 'Finish on the podium' },
  { id: 'pasir-moon', circuit: 'pura-pasir', title: 'Moon Gate Causeway Duel', laps: 3, tier: 4, prize: 2100, weather: 'lowtide', contract: 'Win the sortie' },
  { id: 'cengkeh-mist', circuit: 'cengkeh-ridge', title: 'Mist Between the Clove Rows', laps: 2, tier: 5, prize: 2280, weather: 'mist', contract: 'Finish on the podium' },
  { id: 'cengkeh-crown', circuit: 'cengkeh-ridge', title: 'Clove Crown Spiral', laps: 3, tier: 5, prize: 2550, weather: 'mist', contract: 'Win the sortie' },
  { id: 'lestari-crosswind', circuit: 'selat-lestari', title: 'Crosswind over the Compact', laps: 2, tier: 6, prize: 2820, weather: 'tradewind', contract: 'Finish on the podium' },
  { id: 'lestari-crownrun', circuit: 'selat-lestari', title: 'The Lestari Crownrun', laps: 3, tier: 6, prize: 3400, weather: 'tradewind', contract: 'Win the crown' }
];

export const FEATS = [
  { id: 'first-finish', title: 'First Waters Crossed', detail: 'Finish any sortie', kind: 'finish' },
  { id: 'first-podium', title: 'Bronze Shell Podium', detail: 'Finish in the top three', kind: 'podium' },
  { id: 'first-win', title: 'Kencana Laurels', detail: 'Win any sortie', kind: 'win' },
  { id: 'clean-race', title: 'Unscratched Lacquer', detail: 'Finish without wall contact or leaving the road', kind: 'clean' },
  { id: 'drift-250', title: 'Ombak Initiate', detail: 'Drift 250 metres in one sortie', kind: 'driftRace', amount: 250 },
  { id: 'drift-1500', title: 'Wave-Tail Adept', detail: 'Drift 1,500 metres across the career', kind: 'driftCareer', amount: 1500 },
  { id: 'boost-20', title: 'Ember in the Intake', detail: 'Spend 20 seconds boosting in one sortie', kind: 'boostRace', amount: 20 },
  { id: 'slip-15', title: 'Wake Reader', detail: 'Hold slipstream for 15 seconds in one sortie', kind: 'slipstreamRace', amount: 15 },
  { id: 'speed-240', title: 'Two-Forty at the Strait', detail: 'Reach 240 km/h', kind: 'speed', amount: 240 },
  { id: 'rain-podium', title: 'Lanterns Held High', detail: 'Podium in monsoon rain', kind: 'weatherPodium', weather: 'monsoon' },
  { id: 'ember-win', title: 'Ash-Crowned', detail: 'Win during emberfall', kind: 'weatherWin', weather: 'emberfall' },
  { id: 'mist-win', title: 'Clove Ghost', detail: 'Win in highland mist', kind: 'weatherWin', weather: 'mist' },
  { id: 'sawah-win', title: 'Terrace Sovereign', detail: 'Win at Sawah Emas Ribbon', kind: 'circuitWin', circuit: 'sawah-emas' },
  { id: 'pelita-win', title: 'Harbor Lightkeeper', detail: 'Win at Kota Pelita Rainway', kind: 'circuitWin', circuit: 'kota-pelita' },
  { id: 'baruna-win', title: 'Caldera Compact', detail: 'Win at Baruna Caldera Pass', kind: 'circuitWin', circuit: 'baruna-caldera' },
  { id: 'pasir-win', title: 'Gatekeeper of Pasir', detail: 'Win at Pura Pasir Causeway', kind: 'circuitWin', circuit: 'pura-pasir' },
  { id: 'cengkeh-win', title: 'Ridge Wreath', detail: 'Win at Cengkeh Ridge Spiral', kind: 'circuitWin', circuit: 'cengkeh-ridge' },
  { id: 'lestari-win', title: 'Crownrun Victor', detail: 'Win at Selat Lestari Crownrun', kind: 'circuitWin', circuit: 'selat-lestari' },
  { id: 'six-summits', title: 'Six-Summit Pilgrim', detail: 'Win on every circuit', kind: 'allCircuitWins' },
  { id: 'nine-parts', title: 'Workshop Apprentice', detail: 'Own nine upgrade parts', kind: 'partsOwned', amount: 9 },
  { id: 'half-career', title: 'Half the Archipelago', detail: 'Complete six sorties', kind: 'eventsComplete', amount: 6 }
];

const engineSlots = [
  ['intake', 'Padi Reed Intake', 'Kencana Twin Intake', 'Arunika Ram Intake'],
  ['combustion', 'Copper Ember Jets', 'Baruna Forge Pistons', 'Surya Crown Combustor'],
  ['boost', 'Bamboo Pressure Valve', 'Sunda Gale Turbo', 'Lestari Storm Compressor']
];
const tireSlots = [
  ['compound', 'Terrace Rain Compound', 'Cengkeh Bark Compound', 'Selat Crown Compound'],
  ['carcass', 'Palm-fibre Carcass', 'Harbor Steel-belt Carcass', 'Compact Silk Carcass'],
  ['cooling', 'Mistwater Tire Vanes', 'Clove-groove Heat Cuts', 'Ember-shedding Fin Set']
];
const aeroSlots = [
  ['splitter', 'Kancil Carbon Splitter', 'Garuda Brass Splitter', 'Lumba Needle Splitter'],
  ['wing', 'Ombak Ducktail Wing', 'Garuda Broad Wing', 'Lestari Swan Wing'],
  ['underbody', 'Pasir Flat Floor', 'Harbor Venturi Floor', 'Baruna Ridge Diffuser']
];

function makeParts(family, slots, stat, step) {
  const parts = [];
  for (const [slot, one, two, three] of slots) {
    [one, two, three].forEach((name, index) => {
      parts.push({
        id: `${family}-${slot}-${index + 1}`,
        family, slot, tier: index + 1, name,
        cost: 430 + index * 390 + (family === 'engine' ? 80 : family === 'aero' ? 40 : 0),
        effect: { [stat]: +(step * (index + 1)).toFixed(3) },
        detail: `${family} ${slot} tier ${index + 1}`
      });
    });
  }
  return parts;
}

export const PARTS = [
  ...makeParts('engine', engineSlots, 'power', 0.035),
  ...makeParts('tires', tireSlots, 'grip', 0.027),
  ...makeParts('aero', aeroSlots, 'aero', 0.03)
];

export const PART_FAMILIES = [
  { id: 'engine', label: 'Engine', stat: 'power' },
  { id: 'tires', label: 'Tires', stat: 'grip' },
  { id: 'aero', label: 'Aero', stat: 'aero' }
];

export function contentCounts() {
  return { circuits: 6, sorties: EVENTS.length, feats: FEATS.length, parts: PARTS.length, machines: 5, drivers: 8 };
}
