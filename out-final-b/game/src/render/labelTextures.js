import * as THREE from 'three';

export function makeLabelTexture({ text, subtext = '', width = 512, height = 128, background = '#18242c', foreground = '#f5ead0', accent = '#f0b85a' }) {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = background;
  ctx.fillRect(0, 0, width, height);
  ctx.fillStyle = accent;
  ctx.fillRect(0, 0, width, 9);
  ctx.fillRect(0, height - 9, width, 9);
  ctx.strokeStyle = 'rgba(255,255,255,.22)';
  ctx.lineWidth = 3;
  ctx.strokeRect(7, 7, width - 14, height - 14);
  ctx.fillStyle = foreground;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = `800 ${subtext ? 42 : 48}px system-ui, sans-serif`;
  ctx.fillText(text.toUpperCase(), width / 2, subtext ? height * 0.4 : height / 2, width - 44);
  if (subtext) {
    ctx.fillStyle = accent;
    ctx.font = '700 22px system-ui, sans-serif';
    ctx.fillText(subtext.toUpperCase(), width / 2, height * 0.74, width - 54);
  }
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 4;
  return texture;
}

export function makeNumberTexture(number, paint = '#f3e9ce', ink = '#17242b') {
  const canvas = document.createElement('canvas');
  canvas.width = 128;
  canvas.height = 128;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = paint;
  ctx.beginPath();
  ctx.roundRect(8, 18, 112, 92, 16);
  ctx.fill();
  ctx.fillStyle = ink;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = '900 66px ui-monospace, monospace';
  ctx.fillText(String(number).padStart(2, '0'), 64, 66);
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}
