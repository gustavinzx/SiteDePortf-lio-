import './styles/main.css';
import { CAPITULOS, PERFIL, VIDEOS } from './data/conteudo.js';

const GALLERY_CHAPTERS = CAPITULOS.filter((c) => c.tipo === 'galeria');

const FOLDERS = [
  ...GALLERY_CHAPTERS.map((cap) => ({
    id: cap.id,
    titulo: cap.titulo,
    subtitulo: cap.subtitulo,
    descricao: cap.descricao,
    tipo: 'fotos',
    countLabel: `${cap.fotos.length} fotos`,
    previews: cap.fotos.slice(0, 3).map((f) => f.w1024 || f.w1920),
    fotos: cap.fotos,
    deco: '/assets/img/elements/lente-3d.png',
  })),
  {
    id: 'videos',
    titulo: 'Vídeos & Real Time',
    subtitulo: 'Edição de Vídeo & Reels',
    descricao: 'Captação, edição e publicação em tempo real para Stories, ativações de marca, vinhetas e conteúdos para redes sociais.',
    tipo: 'videos',
    countLabel: `${VIDEOS.length} vídeos`,
    previews: VIDEOS.slice(0, 3).map((v) => v.poster?.w1024 || v.poster?.w512 || ''),
    deco: '/assets/img/elements/claquete-3d.png',
  },
];

let activeFolderId = null;
let lbItems = [];
let lbIndex = 0;

// ===== BORBOLETAS DISCRETAS VOANDO AO REDOR DA RAPOSINHA =====
function initButterflies() {
  const canvas = document.getElementById('butterflies-canvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  let width = 0;
  let height = 0;

  const resize = () => {
    const parent = canvas.parentElement;
    if (!parent) return;
    width = parent.clientWidth;
    height = parent.clientHeight;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = width * dpr;
    canvas.height = height * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  };
  resize();
  window.addEventListener('resize', resize);

  const butterflies = Array.from({ length: 10 }, (_, i) => ({
    x: Math.random() * (width || 1200),
    y: Math.random() * (height || 700),
    vx: 0.25 + Math.random() * 0.3,
    vy: -0.16 + Math.random() * 0.32,
    size: 8 + Math.random() * 6,
    phase: Math.random() * Math.PI * 2,
    flapSpeed: 0.08 + Math.random() * 0.04,
    alpha: 0.24 + Math.random() * 0.18,
    tint: i % 2 === 0 ? '236, 72, 153' : '168, 85, 247',
  }));

  function drawButterfly(b, t) {
    const flap = Math.abs(Math.sin(t * b.flapSpeed + b.phase));
    const wingW = b.size * (0.35 + flap * 0.65);
    const wingH = b.size * 0.9;
    const angle = Math.atan2(b.vy, b.vx) + Math.PI / 2;

    ctx.save();
    ctx.translate(b.x, b.y);
    ctx.rotate(angle);
    ctx.fillStyle = `rgba(${b.tint}, ${b.alpha})`;

    ctx.beginPath();
    ctx.ellipse(-wingW * 0.55, -wingH * 0.15, wingW * 0.6, wingH * 0.45, -0.35, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(-wingW * 0.4, wingH * 0.3, wingW * 0.42, wingH * 0.32, 0.35, 0, Math.PI * 2);
    ctx.fill();

    ctx.beginPath();
    ctx.ellipse(wingW * 0.55, -wingH * 0.15, wingW * 0.6, wingH * 0.45, 0.35, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(wingW * 0.4, wingH * 0.3, wingW * 0.42, wingH * 0.32, -0.35, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
  }

  let frame = 0;
  function animate() {
    frame++;
    ctx.clearRect(0, 0, width, height);
    butterflies.forEach((b) => {
      b.x += b.vx;
      b.y += b.vy + Math.sin(frame * 0.02 + b.phase) * 0.16;
      if (b.x > width + 30) b.x = -30;
      if (b.y < -30) b.y = height + 30;
      if (b.y > height + 30) b.y = -30;
      drawButterfly(b, frame);
    });
    requestAnimationFrame(animate);
  }
  animate();
}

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

function hydrateBentoThumbs() {
  const wrap = document.getElementById('bento-mini-thumbs');
  if (!wrap) return;
  const picks = ['meskla', 'redbull', 'intervencao', 'casamento']
    .map((id) => GALLERY_CHAPTERS.find((c) => c.id === id))
    .filter((c) => c && c.fotos?.length);
  wrap.innerHTML = picks
    .map((c) => `<img src="${c.fotos[0].w1024 || c.fotos[0].w1920}" alt="${c.titulo}" loading="eager" />`)
    .join('');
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

function renderFoldersGrid() {
  const grid = document.getElementById('folders-grid');
  if (!grid) return;

  grid.innerHTML = FOLDERS.map((folder) => `
    <button
      type="button"
      class="folder-card"
      data-open-folder="${folder.id}"
    >
      <span class="folder-tab">
        <i class="${folder.tipo === 'videos' ? 'fa-solid fa-clapperboard' : 'fa-regular fa-folder'}"></i>
        ${folder.subtitulo}
      </span>
      <div class="folder-body">
        <div class="folder-preview">
          ${folder.previews
            .map(
              (src) => `
            <div class="folder-preview-thumb">
              <img src="${src}" alt="${folder.titulo}" loading="lazy" />
            </div>
          `
            )
            .join('')}
        </div>
        <div class="folder-info">
          <div>
            <h3>${folder.titulo}</h3>
            <p>${folder.tipo === 'videos' ? 'Abrir pasta de vídeos' : 'Abrir pasta de fotos'}</p>
          </div>
          <span class="folder-count">${folder.countLabel}</span>
        </div>
      </div>
    </button>
  `).join('');

  bindFolderTriggers(grid);
}

function openFolderPage(folderId) {
  const folder = FOLDERS.find((f) => f.id === folderId);
  if (!folder) return;
  activeFolderId = folderId;

  const homeView = document.getElementById('home-view');
  const folderView = document.getElementById('folder-view');
  if (homeView) homeView.hidden = true;
  if (folderView) folderView.hidden = false;

  renderFolderTabsStrip();
  renderActiveFolderContent(folder);
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

function showHomePage(sectionId = null) {
  activeFolderId = null;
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

function renderFolderTabsStrip() {
  const strip = document.getElementById('folder-tabs-strip');
  if (!strip) return;

  strip.innerHTML = FOLDERS.map((f) => `
    <button
      type="button"
      class="folder-strip-tab${f.id === activeFolderId ? ' is-active' : ''}"
      role="tab"
      aria-selected="${f.id === activeFolderId}"
      data-switch-folder="${f.id}"
    >
      ${f.titulo}
    </button>
  `).join('');

  strip.querySelectorAll('[data-switch-folder]').forEach((btn) => {
    btn.addEventListener('click', () => {
      openFolderPage(btn.getAttribute('data-switch-folder'));
    });
  });
}

function renderActiveFolderContent(folder) {
  const viewer = document.getElementById('folder-viewer');
  if (!viewer || !folder) return;

  let bodyHtml = '';

  if (folder.tipo === 'fotos') {
    bodyHtml = `
      <div class="masonry-grid">
        ${folder.fotos
          .map(
            (f, i) => `
          <div class="masonry-item" data-photo-idx="${i}">
            <div class="masonry-thumb">
              <img src="${f.w1920 || f.w1024}" alt="${f.alt}" loading="${i < 6 ? 'eager' : 'lazy'}" decoding="async" />
            </div>
          </div>
        `
          )
          .join('')}
      </div>
    `;
  } else {
    const realtime = VIDEOS.filter((v) => v.categoria === 'realtime');
    const social = VIDEOS.filter((v) => v.categoria === 'social');
    const renderGroup = (list) =>
      list
        .map(
          (v) => `
        <button type="button" class="video-card" data-vid-id="${v.id}">
          <div class="video-poster-wrap">
            <img src="${v.poster?.w1024 || v.poster?.w512 || ''}" alt="${v.titulo}" loading="lazy" />
            <span class="video-play-badge" aria-hidden="true"><i class="fa-solid fa-play"></i></span>
          </div>
          <h4>${v.titulo}</h4>
          <p>${v.descricao}</p>
        </button>
      `
        )
        .join('');

    bodyHtml = `
      <h3 class="video-group-heading"><i class="fa-solid fa-bolt"></i> Cobertura Real Time</h3>
      <div class="video-grid">${renderGroup(realtime)}</div>

      <h3 class="video-group-heading"><i class="fa-solid fa-clapperboard"></i> Vinheta &amp; Redes Sociais</h3>
      <div class="video-grid">${renderGroup(social)}</div>
    `;
  }

  viewer.innerHTML = `
    <div class="viewer-header">
      <div>
        <div class="viewer-breadcrumb">
          <i class="fa-regular fa-folder-open"></i>
          <span>Pastas</span>
          <span>/</span>
          <span>${folder.titulo}</span>
        </div>
        <h2>${folder.titulo}</h2>
        <p class="viewer-desc">${folder.descricao}</p>
      </div>
      <img src="${folder.deco}" alt="" class="viewer-deco" aria-hidden="true" />
    </div>
    ${bodyHtml}
  `;

  if (folder.tipo === 'fotos') {
    viewer.querySelectorAll('[data-photo-idx]').forEach((el) => {
      el.addEventListener('click', () => {
        openLightbox(folder.fotos, Number(el.getAttribute('data-photo-idx')));
      });
    });
  } else {
    viewer.querySelectorAll('[data-vid-id]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const vid = VIDEOS.find((v) => v.id === btn.getAttribute('data-vid-id'));
        openVideoModal(vid);
      });
    });
  }
}

function bindFolderTriggers(root = document) {
  root.querySelectorAll('[data-open-folder]').forEach((el) => {
    el.addEventListener('click', (e) => {
      e.preventDefault();
      openFolderPage(el.getAttribute('data-open-folder'));
    });
  });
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

initButterflies();
hydrateProfile();
hydrateBentoThumbs();
renderFoldersGrid();
bindFolderTriggers();
bindNavigation();
bindModals();
