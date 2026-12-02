export const CIRCUITS = [
  {
    id: 'sawah-emas',
    name: 'Sawah Emas Ribbon',
    region: 'Padi Kencana Terraces',
    shortName: 'Sawah',
    biome: 'terraces',
    width: 14,
    grip: 1.0,
    palette: {
      skyTop: '#f6a65a', skyHorizon: '#f2d492', fog: '#d9a06f',
      ground: '#3c7044', road: '#2d3134', shoulder: '#c8aa5a', kerbA: '#f0e6c8', kerbB: '#c94f38',
      accent: '#f4c758', water: '#67a892', foliage: '#2e7a49', mountain: '#53615b'
    },
    weather: { id: 'sunrise', label: 'Terrace Sunrise', grip: 1.0, rain: 0, mist: 0.08, ember: 0, light: 1.05 },
    points: [
      [0, 0, 4], [96, -36, 5], [178, -6, 9], [228, 72, 14], [196, 156, 21], [112, 196, 25],
      [18, 162, 21], [-58, 190, 15], [-142, 148, 10], [-190, 66, 7], [-166, -28, 5], [-92, -58, 4]
    ]
  },
  {
    id: 'kota-pelita',
    name: 'Kota Pelita Rainway',
    region: 'Lantern Harbor Ward',
    shortName: 'Pelita',
    biome: 'harbor',
    width: 13,
    grip: 0.91,
    palette: {
      skyTop: '#243d5a', skyHorizon: '#75627a', fog: '#445d70',
      ground: '#253f49', road: '#20242b', shoulder: '#3f5962', kerbA: '#e8d8a8', kerbB: '#2f837d',
      accent: '#ffb95c', water: '#183f55', foliage: '#315c55', mountain: '#293943'
    },
    weather: { id: 'monsoon', label: 'Lantern Monsoon', grip: 0.82, rain: 0.9, mist: 0.2, ember: 0, light: 0.78 },
    points: [
      [0, 0, 2], [112, -6, 2], [184, 30, 3], [184, 116, 3], [128, 164, 4], [42, 150, 4],
      [-28, 194, 5], [-112, 164, 5], [-154, 90, 4], [-122, 18, 3], [-58, -14, 2]
    ]
  },
  {
    id: 'baruna-caldera',
    name: 'Baruna Caldera Pass',
    region: 'Ashfields of Gunung Baruna',
    shortName: 'Baruna',
    biome: 'caldera',
    width: 12.5,
    grip: 0.95,
    palette: {
      skyTop: '#352d3c', skyHorizon: '#c76745', fog: '#74504a',
      ground: '#332f31', road: '#25262a', shoulder: '#4a3934', kerbA: '#f1d36d', kerbB: '#16181b',
      accent: '#ff7041', water: '#422e35', foliage: '#3d4c3b', mountain: '#272329'
    },
    weather: { id: 'emberfall', label: 'Emberfall', grip: 0.93, rain: 0, mist: 0.16, ember: 0.85, light: 0.82 },
    points: [
      [0, 0, 18], [80, -40, 21], [150, -20, 29], [170, 60, 39], [105, 90, 49], [120, 165, 59],
      [30, 190, 67], [-40, 150, 59], [-10, 80, 48], [-100, 60, 39], [-160, 105, 31],
      [-210, 40, 25], [-160, -30, 20], [-80, -45, 17]
    ]
  },
  {
    id: 'pura-pasir',
    name: 'Pura Pasir Causeway',
    region: 'Low-tide Gates of Pasir Sabha',
    shortName: 'Pasir',
    biome: 'coral',
    width: 12,
    grip: 0.97,
    palette: {
      skyTop: '#54a5bb', skyHorizon: '#ffe0a3', fog: '#8ec6c3',
      ground: '#c4aa74', road: '#3a3d40', shoulder: '#d9c089', kerbA: '#fff2cf', kerbB: '#d16655',
      accent: '#f28e61', water: '#39a8ad', foliage: '#3d765b', mountain: '#6d806f'
    },
    weather: { id: 'lowtide', label: 'Low Tide Glare', grip: 0.98, rain: 0, mist: 0.04, ember: 0, light: 1.15 },
    points: [
      [0, 0, 2], [130, -20, 2], [240, 10, 3], [300, 90, 3], [250, 170, 4], [130, 150, 3],
      [40, 205, 3], [-70, 180, 2], [-150, 110, 2], [-120, 30, 2], [-50, -20, 2]
    ]
  },
  {
    id: 'cengkeh-ridge',
    name: 'Cengkeh Ridge Spiral',
    region: 'Clove Forest Highlands',
    shortName: 'Cengkeh',
    biome: 'ridge',
    width: 12.5,
    grip: 0.94,
    palette: {
      skyTop: '#6c8490', skyHorizon: '#d7c9a1', fog: '#9fb0a0',
      ground: '#415d3d', road: '#2c3032', shoulder: '#6a704f', kerbA: '#e7ddb8', kerbB: '#835f38',
      accent: '#d49c45', water: '#567d79', foliage: '#254f35', mountain: '#4f614f'
    },
    weather: { id: 'mist', label: 'Clove Mist', grip: 0.9, rain: 0.18, mist: 0.55, ember: 0, light: 0.88 },
    points: [
      [0, 0, 35], [70, -50, 40], [150, -60, 48], [210, 0, 58], [170, 70, 67], [90, 55, 73],
      [50, 130, 79], [-40, 150, 73], [-100, 95, 67], [-170, 120, 58], [-220, 50, 49],
      [-170, -20, 41], [-80, -25, 36]
    ]
  },
  {
    id: 'selat-lestari',
    name: 'Selat Lestari Crownrun',
    region: 'Straits of the Lestari Compact',
    shortName: 'Lestari',
    biome: 'strait',
    width: 15,
    grip: 1.02,
    palette: {
      skyTop: '#3d6f91', skyHorizon: '#f4bb78', fog: '#7096a5',
      ground: '#315d68', road: '#2a2e34', shoulder: '#556d72', kerbA: '#f3e6c4', kerbB: '#226a73',
      accent: '#ffc857', water: '#1f7f94', foliage: '#3d745e', mountain: '#3d5360'
    },
    weather: { id: 'tradewind', label: 'Trade-wind Dusk', grip: 1.0, rain: 0, mist: 0.1, ember: 0, light: 0.96 },
    points: [
      [0, 0, 6], [160, -60, 6], [300, -20, 8], [390, 80, 10], [330, 190, 9], [180, 230, 8],
      [40, 180, 7], [-90, 220, 6], [-210, 160, 6], [-260, 50, 5], [-170, -30, 5], [-80, -60, 5]
    ]
  }
];

export const CIRCUIT_BY_ID = Object.fromEntries(CIRCUITS.map((circuit) => [circuit.id, circuit]));

export function circuitSummary() {
  return `${CIRCUITS.length} circuits · terraced dawn, lantern rain, caldera ash, coral tide, clove mist, strait dusk`;
}
