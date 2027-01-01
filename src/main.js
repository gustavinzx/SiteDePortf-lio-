import './styles/main.css';
import { CAPITULOS, PERFIL, VIDEOS } from './data/conteudo.js';

const GALLERY_CHAPTERS = CAPITULOS.filter((c) => c.tipo === 'galeria');

const FOLDERS = GALLERY_CHAPTERS.map((cap) => ({
  id: cap.id,
  titulo: cap.titulo,
  subtitulo: cap.subtitulo,
  descricao: cap.descricao,
  countLabel: `${cap.fotos.length} fotos`,
  previews: cap.fotos.slice(0, 3).map((f) => f.w512 || f.w1024),
  fotos: cap.fotos,
}));

let lbItems = [];
let lbIndex = 0;

function hydrateProfile() {
  const quote = document.getElementById('profile-quote');
  const bio = document.getElementById('profile-bio');
  const edu = document.getElementById('profile-edu');
  const phone = document.getElementById('profile-phone');
  const mail = document.getElementById('profile-mail');

  if (quote) quote.textContent = `“${PERFIL.fraseDestaque}”`;
  if (bio) bio.textContent = PERFIL.bioCurta;
  if (edu) edu.innerHTML = PERFIL.formacao.map((f) => `<li>• ${f}</li>`).join('');
  if (phone) phone.textContent = `WhatsApp: ${PERFIL.contatos.whatsappNumero}`;
  if (mail) mail.textContent = `E-mail: ${PERFIL.contatos.email}`;

  const links = {
    'nav-wa': PERFIL.contatos.whatsappUrl,
    'link-whatsapp': PERFIL.contatos.whatsappUrl,
    'link-instagram': PERFIL.contatos.instagramUrl,
    'link-linkedin': PERFIL.contatos.linkedinUrl,
    'footer-wa': PERFIL.contatos.whatsappUrl,
    'footer-ig': PERFIL.contatos.instagramUrl,
    'footer-mail': `mailto:${PERFIL.contatos.email}`,
  };
  Object.entries(links).forEach(([id, href]) => {
    const el = document.getElementById(id);
    if (el) el.href = href;
  });
}

function renderVideosOnHome() {
  const container = document.getElementById('videos-home-container');
  if (!container) return;

  const realtime = VIDEOS.filter((v) => v.categoria === 'realtime');
  const social = VIDEOS.filter((v) => v.categoria === 'social');

  const renderGroup = (list) =>
    list
      .map(
        (v) => `
      <button type="button" class="video-card" data-vid-id="${v.id}">
        <div class="video-poster-wrap">
          <img src="${v.poster?.w1024 || v.poster?.w512 || ''}" alt="${v.titulo}" loading="eager" />
          <span class="video-play-badge" aria-hidden="true"><i class="fa-solid fa-play"></i></span>
        </div>
        <h4>${v.titulo}</h4>
        <p>${v.descricao}</p>
      </button>
    `
      )
      .join('');

  container.innerHTML = `
    <h3 class="video-group-heading">Cobertura Real Time</h3>
    <div class="video-grid">${renderGroup(realtime)}</div>

    <h3 class="video-group-heading">Vinheta &amp; Redes Sociais</h3>
    <div class="video-grid">${renderGroup(social)}</div>
  `;

  container.querySelectorAll('[data-vid-id]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const vid = VIDEOS.find((v) => v.id === btn.getAttribute('data-vid-id'));
      openVideoModal(vid);
    });
  });
}

function renderFoldersGrid() {
  const grid = document.getElementById('folders-grid');
  if (!grid) return;

  grid.innerHTML = FOLDERS.map(
    (folder) => `
    <button type="button" class="folder-card" data-open-folder="${folder.id}">
      <span class="folder-tab">
        <i class="fa-regular fa-folder"></i>
        ${folder.subtitulo}
      </span>
      <div class="folder-body">
        <div class="folder-preview">
          ${folder.previews
            .map(
              (src) => `
            <div class="folder-preview-thumb">
              <img src="${src}" alt="${folder.titulo}" loading="eager" />
            </div>
          `
            )
            .join('')}
        </div>
        <div class="folder-info">
          <h3>${folder.titulo}</h3>
          <span class="folder-count">${folder.countLabel}</span>
        </div>
      </div>
    </button>
  `
  ).join('');

  grid.querySelectorAll('[data-open-folder]').forEach((btn) => {
    btn.addEventListener('click', () => {
      openFolderPage(btn.getAttribute('data-open-folder'));
    });
  });
}

function openFolderPage(folderId) {
  const folder = FOLDERS.find((f) => f.id === folderId);
  if (!folder) return;

  const homeView = document.getElementById('home-view');
  const folderView = document.getElementById('folder-view');
  if (homeView) homeView.hidden = true;
  if (folderView) folderView.hidden = false;

  renderFolderTabsStrip(folderId);
  renderActiveFolderContent(folder);
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

function showHomePage(sectionId = null) {
  const homeView = document.getElementById('home-view');
  const folderView = document.getElementById('folder-view');
  if (folderView) folderView.hidden = true;
  if (homeView) homeView.hidden = false;

  if (sectionId) {
    setTimeout(() => {
      document.getElementById(sectionId)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 30);
  } else {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }
}

function renderFolderTabsStrip(activeId) {
  const strip = document.getElementById('folder-tabs-strip');
  if (!strip) return;

  strip.innerHTML = FOLDERS.map(
    (f) => `
    <button
      type="button"
      class="folder-strip-tab${f.id === activeId ? ' is-active' : ''}"
      role="tab"
      aria-selected="${f.id === activeId}"
      data-switch-folder="${f.id}"
    >
      ${f.titulo}
    </button>
  `
  ).join('');

  strip.querySelectorAll('[data-switch-folder]').forEach((btn) => {
    btn.addEventListener('click', () => {
      openFolderPage(btn.getAttribute('data-switch-folder'));
    });
  });
}

function renderActiveFolderContent(folder) {
  const viewer = document.getElementById('folder-viewer');
  if (!viewer || !folder) return;

  viewer.innerHTML = `
    <div class="viewer-header">
      <h2>${folder.titulo}</h2>
      <p class="viewer-desc">${folder.descricao}</p>
    </div>
    <div class="masonry-grid">
      ${folder.fotos
        .map(
          (f, i) => `
        <div class="masonry-item" data-photo-idx="${i}">
          <div class="masonry-thumb" style="aspect-ratio: ${f.aspect || 0.75}">
            <img src="${f.w1024 || f.w1920}" alt="${f.alt}" loading="eager" decoding="async" />
          </div>
        </div>
      `
        )
        .join('')}
    </div>
  `;

  viewer.querySelectorAll('[data-photo-idx]').forEach((el) => {
    el.addEventListener('click', () => {
      openLightbox(folder.fotos, Number(el.getAttribute('data-photo-idx')));
    });
  });
}

function openLightbox(items, idx) {
  const lb = document.getElementById('lightbox');
  const img = document.getElementById('lb-img');
  const cap = document.getElementById('lb-caption');
  if (!lb || !img || !items.length) return;

  lbItems = items;
  lbIndex = (idx + items.length) % items.length;
  const item = lbItems[lbIndex];

  img.src = item.w1920 || item.w1024 || item.src;
  img.alt = item.alt || item.titulo || '';
  if (cap) cap.textContent = `${lbIndex + 1} / ${lbItems.length} — ${item.titulo || ''}`;

  lb.hidden = false;
  document.body.style.overflow = 'hidden';
}

function closeLightbox() {
  const lb = document.getElementById('lightbox');
  if (!lb) return;
  lb.hidden = true;
  document.body.style.overflow = '';
}

function openVideoModal(video) {
  const modal = document.getElementById('video-modal');
  const player = document.getElementById('vm-player');
  const cat = document.getElementById('vm-cat');
  const title = document.getElementById('vm-title');
  const desc = document.getElementById('vm-desc');
  if (!modal || !player || !video) return;

  if (cat) cat.textContent = video.categoriaLabel;
  if (title) title.textContent = video.titulo;
  if (desc) desc.textContent = video.descricao;
  player.src = video.src;
  player.poster = video.poster?.w1024 || video.poster?.w512 || '';
  modal.hidden = false;
  document.body.style.overflow = 'hidden';
  player.play().catch(() => {});
}

function closeVideoModal() {
  const modal = document.getElementById('video-modal');
  const player = document.getElementById('vm-player');
  if (!modal || !player) return;
  player.pause();
  player.removeAttribute('src');
  player.load();
  modal.hidden = true;
  document.body.style.overflow = '';
}

function bindNavigation() {
  document.getElementById('btn-back-folders')?.addEventListener('click', () => {
    showHomePage('pastas');
  });

  document.getElementById('nav-home-link')?.addEventListener('click', (e) => {
    e.preventDefault();
    showHomePage();
  });

  document.querySelectorAll('[data-go-home]').forEach((link) => {
    link.addEventListener('click', (e) => {
      e.preventDefault();
      const target = link.getAttribute('data-go-home') || null;
      showHomePage(target);
    });
  });
}

function bindModals() {
  document.getElementById('lb-close')?.addEventListener('click', closeLightbox);
  document.getElementById('lb-prev')?.addEventListener('click', () => openLightbox(lbItems, lbIndex - 1));
  document.getElementById('lb-next')?.addEventListener('click', () => openLightbox(lbItems, lbIndex + 1));
  document.getElementById('lightbox')?.addEventListener('click', (e) => {
    if (e.target.id === 'lightbox') closeLightbox();
  });

  document.getElementById('vm-close')?.addEventListener('click', closeVideoModal);
  document.getElementById('video-modal')?.addEventListener('click', (e) => {
    if (e.target.id === 'video-modal') closeVideoModal();
  });

  document.addEventListener('keydown', (e) => {
    const lb = document.getElementById('lightbox');
    const vm = document.getElementById('video-modal');
    if (lb && !lb.hidden) {
      if (e.key === 'Escape') closeLightbox();
      if (e.key === 'ArrowRight') openLightbox(lbItems, lbIndex + 1);
      if (e.key === 'ArrowLeft') openLightbox(lbItems, lbIndex - 1);
    } else if (vm && !vm.hidden && e.key === 'Escape') {
      closeVideoModal();
    }
  });
}

hydrateProfile();
renderVideosOnHome();
renderFoldersGrid();
bindNavigation();
bindModals();
