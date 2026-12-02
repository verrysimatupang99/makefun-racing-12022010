import { GameApp } from './gameApp.js';

function boot() {
  const app = new GameApp();
  window.arunikaEmberGP = app;
  app.run();
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', boot, { once: true });
} else {
  boot();
}
