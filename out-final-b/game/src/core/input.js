export class InputController {
  constructor(target = window) {
    this.keys = new Set();
    this.pressed = new Set();
    this.pointer = { x: 0, y: 0, down: false, clicked: false };
    target.addEventListener('keydown', (event) => {
      if (this.isGameKey(event.code)) event.preventDefault();
      if (!this.keys.has(event.code)) this.pressed.add(event.code);
      this.keys.add(event.code);
    });
    target.addEventListener('keyup', (event) => {
      if (this.isGameKey(event.code)) event.preventDefault();
      this.keys.delete(event.code);
    });
    target.addEventListener('pointermove', (event) => {
      this.pointer.x = event.clientX;
      this.pointer.y = event.clientY;
    });
    target.addEventListener('pointerdown', (event) => {
      this.pointer.down = true;
      this.pointer.clicked = true;
      this.pointer.x = event.clientX;
      this.pointer.y = event.clientY;
    });
    target.addEventListener('pointerup', () => {
      this.pointer.down = false;
    });
    target.addEventListener('blur', () => this.keys.clear());
  }

  isGameKey(code) {
    return ['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space', 'ShiftLeft', 'ShiftRight', 'KeyW', 'KeyA', 'KeyS', 'KeyD', 'KeyE', 'KeyR', 'KeyP', 'Escape', 'Enter'].includes(code);
  }

  down(...codes) {
    return codes.some((code) => this.keys.has(code));
  }

  justPressed(...codes) {
    return codes.some((code) => this.pressed.has(code));
  }

  snapshot() {
    const left = this.down('ArrowLeft', 'KeyA') ? 1 : 0;
    const right = this.down('ArrowRight', 'KeyD') ? 1 : 0;
    return {
      steer: right - left,
      throttle: this.down('ArrowUp', 'KeyW') ? 1 : 0,
      brake: this.down('ArrowDown', 'KeyS') ? 1 : 0,
      drift: this.down('Space') ? 1 : 0,
      boost: this.down('KeyE', 'ShiftLeft', 'ShiftRight') ? 1 : 0,
      pause: this.justPressed('KeyP', 'Escape'),
      confirm: this.justPressed('Enter'),
      restart: this.justPressed('KeyR')
    };
  }

  endFrame() {
    this.pressed.clear();
    this.pointer.clicked = false;
  }
}
