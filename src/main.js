import './styles/main.css';
import { CAPITULOS, PERFIL, VIDEOS } from './data/conteudo.js';
import { detectarCapacidadeWebGL, GalleryScene } from './scene/GalleryScene.js';
import { GalleryUI } from './ui/GalleryUI.js';

function hideLoadingScreen() {
  const loader = document.getElementById('loading-screen');
  if (!loader) return;
  setTimeout(() => {
    loader.classList.add('is-hidden');
  }, 350);
}

function updateLoadingProgress(pct) {
  const fill = document.getElementById('loading-bar-fill');
  const status = document.getElementById('loading-status');
  if (fill) fill.style.width = `${pct}%`;
  if (status) status.textContent = pct >= 100 ? 'Exposição pronta' : `Preparando exposição • ${pct}%`;
  if (pct >= 100) hideLoadingScreen();
}

function bootstrap() {
  const canvas = document.getElementById('webgl-canvas');
  const capacidade = detectarCapacidadeWebGL();

  let scene = null;
  let ui = null;

  if (capacidade.suportado && canvas) {
    document.body.classList.add('mode-3d');
    scene = new GalleryScene({
      canvas,
      capitulos: CAPITULOS,
      perfil: PERFIL,
      capacidade,
      onProgress: (pct) => updateLoadingProgress(pct),
      onSelectItem: (data) => ui?.handleSceneSelection(data),
      onRoomChange: (cap, index, progressT) => ui?.updateRoomOverlay(cap, index, progressT),
    });

    if (capacidade.modoLeve) {
      const lowBtn = document.getElementById('toggle-low-mode');
      if (lowBtn) {
        lowBtn.textContent = 'Modo Leve: Ativo';
        lowBtn.setAttribute('aria-pressed', 'true');
      }
    }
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

  // Fallback de segurança para garantir que o loader nunca trave
  setTimeout(hideLoadingScreen, 4500);
}

bootstrap();
