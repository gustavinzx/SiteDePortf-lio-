import './styles/main.css';
import { AmbientMusic } from './audio/AmbientMusic.js';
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

  const soundBars = document.getElementById('sound-bars');
  const soundLabel = document.getElementById('sound-label');
  const soundBtn = document.getElementById('sound-toggle');

  const music = new AmbientMusic({
    onStateChange: (isPlaying) => {
      soundBars?.classList.toggle('is-playing', isPlaying);
      if (soundLabel) soundLabel.textContent = isPlaying ? 'Som' : 'Mudo';
      soundBtn?.setAttribute('aria-pressed', String(isPlaying));
    },
  });

  // Inicia música suave de fundo na primeira interação do usuário
  const unlockOnce = () => {
    if (music.enabled && !music.playing) {
      music.tryStart();
    }
    if (music.playing) {
      window.removeEventListener('pointerdown', unlockOnce);
      window.removeEventListener('keydown', unlockOnce);
    }
  };
  window.addEventListener('pointerdown', unlockOnce, { passive: true });
  window.addEventListener('keydown', unlockOnce, { passive: true });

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
