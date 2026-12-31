import './styles/main.css';
import { CAPITULOS, PERFIL, VIDEOS } from './data/conteudo.js';
import { BookScene, detectarCapacidadeWebGL } from './scene/BookScene.js';
import { GalleryUI } from './ui/GalleryUI.js';

function hideLoadingScreen() {
  const loader = document.getElementById('loading-screen');
  if (!loader) return;
  setTimeout(() => loader.classList.add('is-hidden'), 250);
}

function updateLoadingProgress(pct) {
  const fill = document.getElementById('loading-bar-fill');
  const status = document.getElementById('loading-status');
  if (fill) fill.style.width = `${pct}%`;
  if (status) status.textContent = pct >= 100 ? 'Exposição revelada' : `Revelando exposição • ${pct}%`;
  if (pct >= 100) hideLoadingScreen();
}

function bootstrap() {
  const canvas = document.getElementById('webgl-canvas');
  const capacidade = detectarCapacidadeWebGL();

  let scene = null;
  let ui = null;

  if (capacidade.suportado && canvas) {
    document.body.classList.add('mode-3d');
    scene = new BookScene({
      canvas,
      capitulos: CAPITULOS,
      perfil: PERFIL,
      videos: VIDEOS,
      capacidade,
      onProgress: (pct) => updateLoadingProgress(pct),
      onSpreadChange: (s, shouldFlash) => ui?.updateSpreadUI(s, shouldFlash),
      onOpenGallery: (capId, idx) => ui?.openGalleryById(capId, idx),
      onOpenVideo: (idx) => ui?.openVideoByIndex(idx),
      onOpenPage: (pageKey) => ui?.openPageReaderByKey(pageKey),
    });
  } else {
    document.body.classList.add('mode-fallback');
    updateLoadingProgress(100);
  }

  ui = new GalleryUI({
    capitulos: CAPITULOS,
    perfil: PERFIL,
    videos: VIDEOS,
    scene,
  });

  if (!capacidade.suportado) {
    ui.setFallbackMode(true);
  }

  setTimeout(hideLoadingScreen, 4500);
}

function startTimecode() {
  const el = document.getElementById('hud-timecode');
  if (!el) return;
  const start = performance.now();
  const pad = (n) => String(n).padStart(2, '0');
  const tick = () => {
    const t = (performance.now() - start) / 1000;
    const h = Math.floor(t / 3600);
    const m = Math.floor((t % 3600) / 60);
    const s = Math.floor(t % 60);
    const f = Math.floor((t % 1) * 24);
    el.textContent = `${pad(h)}:${pad(m)}:${pad(s)}:${pad(f)}`;
    requestAnimationFrame(tick);
  };
  tick();
}

bootstrap();
startTimecode();
