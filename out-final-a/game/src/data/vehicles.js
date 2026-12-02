export const VEHICLES = [
  {
    id: 'garuda-kencana',
    name: 'Garuda Kencana',
    epithet: 'gilded wing coupe',
    silhouette: 'wing',
    paint: '#d9822b', accent: '#1e6f73', glass: '#182c36',
    power: 1.0, grip: 1.0, aero: 1.0, mass: 1.0, drift: 0.92, maxSpeed: 65,
    description: 'The balanced league prototype: broad rear wing, sharp beak nose, steady everywhere.'
  },
  {
    id: 'kancil-sprint',
    name: 'Kancil Sprint',
    epithet: 'mouse-deer featherweight',
    silhouette: 'compact',
    paint: '#e9d27b', accent: '#376f4f', glass: '#20333c',
    power: 0.88, grip: 1.13, aero: 0.9, mass: 0.82, drift: 1.05, maxSpeed: 60,
    description: 'Tiny, nervous and bright; it brakes late and threads terrace apexes like a needle.'
  },
  {
    id: 'banteng-turbo',
    name: 'Banteng Turbo',
    epithet: 'bull-nose bruiser',
    silhouette: 'bruiser',
    paint: '#823d32', accent: '#f0b85a', glass: '#1f2830',
    power: 1.18, grip: 0.91, aero: 0.95, mass: 1.18, drift: 0.8, maxSpeed: 63,
    description: 'A heavy charger with a wide chest. It wins exits, hates panic steering, loves commitment.'
  },
  {
    id: 'lumba-lumba',
    name: 'Lumba-Lumba',
    epithet: 'strait streamliner',
    silhouette: 'streamliner',
    paint: '#2f8795', accent: '#f2d38a', glass: '#102832',
    power: 0.98, grip: 0.94, aero: 1.17, mass: 0.96, drift: 0.84, maxSpeed: 71,
    description: 'A long blue dart built for the crownrun straights and low drag over water.'
  },
  {
    id: 'ombak-raja',
    name: 'Ombak Raja',
    epithet: 'wave-king boat-tail',
    silhouette: 'boattail',
    paint: '#623f7d', accent: '#e58e55', glass: '#172b36',
    power: 1.04, grip: 0.99, aero: 1.0, mass: 1.02, drift: 1.22, maxSpeed: 64,
    description: 'A tapered tail and loose rear axle; the league’s drifting instrument.'
  }
];

export const VEHICLE_BY_ID = Object.fromEntries(VEHICLES.map((vehicle) => [vehicle.id, vehicle]));

export const RIVALS = [
  { id: 'sinta', name: 'Sinta Larasati', short: 'SIN', vehicle: 'kancil-sprint', craft: 0.94, aggression: 0.48 },
  { id: 'bimo', name: 'Bimo Ardika', short: 'BIM', vehicle: 'banteng-turbo', craft: 0.9, aggression: 0.78 },
  { id: 'naila', name: 'Naila Puspita', short: 'NAI', vehicle: 'garuda-kencana', craft: 0.96, aggression: 0.52 },
  { id: 'raka', name: 'Raka Samudra', short: 'RAK', vehicle: 'lumba-lumba', craft: 0.92, aggression: 0.58 },
  { id: 'ayu', name: 'Ayu Kirana', short: 'AYU', vehicle: 'ombak-raja', craft: 0.89, aggression: 0.66 },
  { id: 'damar', name: 'Damar Wulan', short: 'DAM', vehicle: 'banteng-turbo', craft: 0.88, aggression: 0.82 },
  { id: 'tania', name: 'Tania Sekar', short: 'TAN', vehicle: 'garuda-kencana', craft: 0.91, aggression: 0.44 }
];

export function vehicleSummary() {
  return `${VEHICLES.length} silhouette machines · ${RIVALS.length + 1} drivers`;
}
