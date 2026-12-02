export function clamp(value, min, max) {
  return Math.max(min, Math.min(max, value));
}

export function lerp(a, b, t) {
  return a + (b - a) * t;
}

export function damp(current, target, smoothing, dt) {
  return lerp(current, target, 1 - Math.exp(-smoothing * dt));
}

export function wrapDistance(value, length) {
  return ((value % length) + length) % length;
}

export function signedDeltaAhead(fromS, toS, length) {
  let delta = wrapDistance(toS - fromS, length);
  if (delta > length / 2) delta -= length;
  return delta;
}

export function smoothstep(edge0, edge1, value) {
  const t = clamp((value - edge0) / (edge1 - edge0), 0, 1);
  return t * t * (3 - 2 * t);
}

export function makeRandom(seed) {
  let state = seed >>> 0;
  return function random() {
    state = (state * 1664525 + 1013904223) >>> 0;
    return state / 4294967296;
  };
}

export function hashString(text) {
  let hash = 2166136261;
  for (let i = 0; i < text.length; i++) {
    hash ^= text.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
}

export function formatTime(seconds) {
  if (!Number.isFinite(seconds) || seconds <= 0) return '--:--.---';
  const minutes = Math.floor(seconds / 60);
  const rest = seconds - minutes * 60;
  return `${minutes}:${rest.toFixed(3).padStart(6, '0')}`;
}

export function formatGap(seconds) {
  if (!Number.isFinite(seconds)) return '--.-';
  return `${seconds >= 0 ? '+' : '-'}${Math.abs(seconds).toFixed(1)}`;
}

export function kmh(ms) {
  return Math.max(0, Math.round(ms * 3.6));
}
