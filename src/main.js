import './styles/main.css';
import { CAPITULOS, PERFIL, VIDEOS } from './data/conteudo.js';
import { BookScene, detectarCapacidadeWebGL } from './scene/BookScene.js';
import { GalleryUI } from './ui/GalleryUI.js';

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

function bootstrap() {
  const canvas = document.getElementById('webgl-canvas');
  const capacidade = detectarCapacidadeWebGL();

  // Áudio desativado (sem melodia nem som de folha)
  const music = {
    enabled: false,
    playing: false,
    tryStart() {},
    playPageTurn() {},
    toggle() { return false; },
  };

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
      onProgress: () => {},
      onSpreadChange: (s, shouldFlash, silent) => ui?.updateSpreadUI(s, shouldFlash, silent),
      onOpenGallery: (capId, idx) => ui?.openGalleryById(capId, idx),
      onOpenVideo: (idx) => ui?.openVideoByIndex(idx),
      onOpenPage: (pageKey) => ui?.openPageReaderByKey(pageKey),
    });
  } else {
    document.body.classList.add('mode-fallback');
  }

  ui = new GalleryUI({
    capitulos: CAPITULOS,
    perfil: PERFIL,
    videos: VIDEOS,
    scene,
    music,
  });

  if (!capacidade.suportado) {
    ui.setFallbackMode(true);
  }
}

bootstrap();
startTimecode();
