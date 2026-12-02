export class MinimapRenderer {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
  }

  projection(track, width, height, padding = 18) {
    let minX = Infinity, maxX = -Infinity, minZ = Infinity, maxZ = -Infinity;
    for (const sample of track.samples) {
      minX = Math.min(minX, sample.point.x);
      maxX = Math.max(maxX, sample.point.x);
      minZ = Math.min(minZ, sample.point.z);
      maxZ = Math.max(maxZ, sample.point.z);
    }
    const scale = Math.min((width - padding * 2) / Math.max(1, maxX - minX), (height - padding * 2) / Math.max(1, maxZ - minZ));
    const cx = (minX + maxX) / 2;
    const cz = (minZ + maxZ) / 2;
    return (point) => [
      width / 2 + (point.x - cx) * scale,
      height / 2 + (point.z - cz) * scale
    ];
  }

  draw(track, cars = [], options = {}) {
    const ctx = this.ctx;
    const width = this.canvas.width;
    const height = this.canvas.height;
    const project = this.projection(track, width, height, options.padding ?? 18);
    ctx.clearRect(0, 0, width, height);
    ctx.fillStyle = 'rgba(4, 12, 15, .48)';
    ctx.fillRect(0, 0, width, height);
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.beginPath();
    track.samples.forEach((sample, index) => {
      const [x, y] = project(sample.point);
      if (index === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    });
    ctx.closePath();
    ctx.strokeStyle = 'rgba(244,234,210,.24)';
    ctx.lineWidth = 9;
    ctx.stroke();
    ctx.strokeStyle = track.definition.palette.accent;
    ctx.lineWidth = 3.2;
    ctx.stroke();

    const finish = track.frameAt(0);
    const [fx, fy] = project(finish.point);
    ctx.fillStyle = '#fff0c8';
    ctx.fillRect(fx - 4, fy - 4, 8, 8);
    ctx.fillStyle = '#10181c';
    ctx.fillRect(fx - 2, fy - 2, 4, 4);

    for (const car of cars) {
      const frame = track.frameAt(car.s);
      const [x, y] = project(frame.point);
      ctx.beginPath();
      ctx.arc(x, y, car.id === 'player' ? 5 : 3.1, 0, Math.PI * 2);
      ctx.fillStyle = car.id === 'player' ? '#f0b84f' : car.vehicle.paint;
      ctx.fill();
      if (car.id === 'player') {
        ctx.strokeStyle = '#11191d';
        ctx.lineWidth = 1.5;
        ctx.stroke();
      }
    }
  }
}

export function drawCircuitPreview(canvas, track) {
  const renderer = new MinimapRenderer(canvas);
  renderer.draw(track, [], { padding: 28 });
}
