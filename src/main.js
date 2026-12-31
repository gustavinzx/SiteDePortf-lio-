import './styles/main.css';
import { AmbientMusic } from './audio/AmbientMusic.js';
import { CAPITULOS, PERFIL, VIDEOS } from './data/conteudo.js';
import { BookScene, detectarCapacidadeWebGL } from './scene/BookScene.js';
import { GalleryUI } from './ui/GalleryUI.js';

let targetPct = 0;
let displayedPct = 0;
let introDismissed = false;

function dismissIntro(music) {
  if (introDismissed) return;
  introDismissed = true;
  music?.tryStart();
  music?.playPageTurn();
  const loader = document.getElementById('loading-screen');
  loader?.classList.add('is-hidden');
}

function startIntroAnimation(music) {
  const fill = document.getElementById('loading-bar-fill');
  const status = document.getElementById('loading-status');
  const counter = document.getElementById('intro-counter');
  const enterBtn = document.getElementById('intro-enter');
  const loader = document.getElementById('loading-screen');

  enterBtn?.addEventListener('click', (e) => {
    e.stopPropagation();
    dismissIntro(music);
  });
  loader?.addEventListener('click', () => {
    if (displayedPct >= 95) dismissIntro(music);
  });

  const tick = () => {
    if (introDismissed) return;
    const step = targetPct >= 100 ? 2.5 : 1.5;
    displayedPct = Math.min(targetPct, displayedPct + step);
    const rounded = Math.round(displayedPct);

    if (fill) fill.style.width = `${rounded}%`;
    if (counter) counter.textContent = String(rounded).padStart(2, '0');

    if (rounded >= 100) {
      if (status) status.textContent = 'Monografia carregada — pronta para leitura';
      if (enterBtn && enterBtn.hidden) enterBtn.hidden = false;
      return;
    }

    if (status) status.textContent = `Carregando acervo fotográfico (${rounded}%)`;
    requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
}

function updateLoadingProgress(pct) {
  targetPct = Math.max(targetPct, pct);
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
      if (soundLabel) soundLabel.textContent = isPlaying ? 'Som ativo' : 'Som mudo';
      soundBtn?.setAttribute('aria-pressed', String(isPlaying));
    },
  });

  startIntroAnimation(music);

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
      onProgress: (pct) => updateLoadingProgress(pct),
      onSpreadChange: (s, shouldFlash, silent) => ui?.updateSpreadUI(s, shouldFlash, silent),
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
    music,
  });

  if (!capacidade.suportado) {
    ui.setFallbackMode(true);
  }

  setTimeout(() => updateLoadingProgress(100), 4000);
}

bootstrap();
