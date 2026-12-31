import './styles/main.css';
import { CAPITULOS, VIDEOS } from './data/conteudo.js';

const lightboxEl = document.getElementById('photo-lightbox');
const lightboxImg = document.getElementById('lightbox-img');
const lightboxCap = document.getElementById('lightbox-caption');
const lightboxClose = document.getElementById('lightbox-close');
const lightboxPrev = document.getElementById('lightbox-prev');
const lightboxNext = document.getElementById('lightbox-next');

const videoModalEl = document.getElementById('video-modal');
const videoTitleEl = document.getElementById('video-modal-title');
const videoDescEl = document.getElementById('video-modal-desc');
const videoPlayerEl = document.getElementById('video-modal-player');
const videoCloseBtn = document.getElementById('video-modal-close');

let currentPhotos = [];
let currentPhotoIdx = 0;

function openLightbox(photos, idx) {
  currentPhotos = photos;
  currentPhotoIdx = idx;
  renderLightbox();
  lightboxEl.hidden = false;
  lightboxClose.focus();
}

function renderLightbox() {
  const item = currentPhotos[currentPhotoIdx];
  if (!item) return;
  lightboxImg.src = item.w1920 || item.w1024 || item.w512;
  lightboxImg.alt = item.alt || item.titulo;
  lightboxCap.textContent = item.legenda || item.titulo;
}

function closeLightbox() {
  if (lightboxEl.hidden) return;
  lightboxEl.hidden = true;
  lightboxImg.removeAttribute('src');
}

function openVideo(video) {
  videoTitleEl.textContent = video.titulo;
  videoDescEl.textContent = video.descricao || '';
  videoPlayerEl.poster = video.poster?.w1024 || video.poster?.w512 || '';
  videoPlayerEl.src = video.src;
  videoModalEl.hidden = false;
  videoCloseBtn.focus();
}

function closeVideo() {
  if (videoModalEl.hidden) return;
  videoPlayerEl.pause();
  videoPlayerEl.removeAttribute('src');
  videoPlayerEl.load();
  videoModalEl.hidden = true;
}

function createVideoCard(video) {
  const btn = document.createElement('button');
  btn.type = 'button';
  btn.className = 'video-thumb-btn';
  btn.setAttribute('aria-label', `Assistir ${video.titulo}`);
  btn.innerHTML = `
    <img src="${video.poster?.w512 || ''}" alt="Capa do vídeo ${video.titulo}" loading="lazy" />
    <div class="video-play-overlay">
      <span class="play-circle" aria-hidden="true">▶</span>
      <span class="video-thumb-title">${video.titulo}</span>
    </div>
  `;
  btn.addEventListener('click', () => openVideo(video));
  return btn;
}

function renderRealtime() {
  const grid = document.getElementById('realtime-grid');
  if (!grid) return;

  const projects = [
    {
      title: 'Super Sunshine Kids Run 2026 - Frescatto',
      desc: 'Cobertura real time para Stories da ativação de marca durante a corrida no Super Adega Atacadista. Captação, edição e publicação em tempo real.',
      videos: VIDEOS.filter((v) => v.id.startsWith('frescatto')),
    },
    {
      title: '50 anos do IREL/UnB (I RELtratos)',
      desc: 'Cobertura real time para os Stories do evento acadêmico promovido pelo Centro Acadêmico de Relações Internacionais da UnB (2026).',
      videos: VIDEOS.filter((v) => v.id.startsWith('reltratos')),
    },
  ];

  projects.forEach((proj) => {
    const card = document.createElement('article');
    card.className = 'viewfinder realtime-card';
    card.innerHTML = `<h3>${proj.title}</h3><p>${proj.desc}</p><div class="video-pair"></div>`;
    const pair = card.querySelector('.video-pair');
    proj.videos.forEach((v) => pair.appendChild(createVideoCard(v)));
    grid.appendChild(card);
  });
}

function renderFotografiaTabs() {
  const tabsEl = document.getElementById('photo-tabs');
  const masonryEl = document.getElementById('photo-masonry');
  if (!tabsEl || !masonryEl) return;

  const cats = [
    { id: 'casamento', label: 'Casamento' },
    { id: 'meskla', label: 'Festival Meskla' },
    { id: 'intervencao', label: 'Intervenção Cultural' },
    { id: 'redbull', label: 'Red Bull' },
  ];

  function selectCat(catId) {
    tabsEl.querySelectorAll('.tab-btn').forEach((b) => {
      const active = b.dataset.cat === catId;
      b.classList.toggle('is-active', active);
      b.setAttribute('aria-selected', String(active));
    });

    const cap = CAPITULOS.find((c) => c.id === catId);
    const fotos = cap?.fotos || [];
    masonryEl.innerHTML = '';
    fotos.forEach((f, idx) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'masonry-item';
      btn.setAttribute('aria-label', `Ampliar ${f.alt}`);
      btn.innerHTML = `<img src="${f.w512}" alt="${f.alt}" loading="lazy" />`;
      btn.addEventListener('click', () => openLightbox(fotos, idx));
      masonryEl.appendChild(btn);
    });
  }

  cats.forEach((c) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'tab-btn';
    b.dataset.cat = c.id;
    b.role = 'tab';
    b.textContent = c.label;
    b.addEventListener('click', () => selectCat(c.id));
    tabsEl.appendChild(b);
  });

  selectCat('casamento');
}

function renderRetratos() {
  const masonryEl = document.getElementById('retratos-masonry');
  if (!masonryEl) return;
  const cap = CAPITULOS.find((c) => c.id === 'retrato');
  const fotos = cap?.fotos || [];
  fotos.forEach((f, idx) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'masonry-item';
    btn.setAttribute('aria-label', `Ampliar ${f.alt}`);
    btn.innerHTML = `<img src="${f.w512}" alt="${f.alt}" loading="lazy" />`;
    btn.addEventListener('click', () => openLightbox(fotos, idx));
    masonryEl.appendChild(btn);
  });
}

function renderSocialVideos() {
  const grid = document.getElementById('social-videos-grid');
  if (!grid) return;
  VIDEOS.filter((v) => ['animacao-up', 'natal-up', 'social-qse', 'social-0729'].includes(v.id)).forEach((v) => {
    grid.appendChild(createVideoCard(v));
  });

  const acadSlot = document.getElementById('academico-video-slot');
  const vinheta = VIDEOS.find((v) => v.id === 'vinheta-formatura');
  if (acadSlot && vinheta) acadSlot.appendChild(createVideoCard(vinheta));
}

// Eventos globais
lightboxClose?.addEventListener('click', closeLightbox);
lightboxPrev?.addEventListener('click', () => {
  currentPhotoIdx = (currentPhotoIdx - 1 + currentPhotos.length) % currentPhotos.length;
  renderLightbox();
});
lightboxNext?.addEventListener('click', () => {
  currentPhotoIdx = (currentPhotoIdx + 1) % currentPhotos.length;
  renderLightbox();
});
lightboxEl?.addEventListener('click', (e) => {
  if (e.target === lightboxEl) closeLightbox();
});

videoCloseBtn?.addEventListener('click', closeVideo);
videoModalEl?.addEventListener('click', (e) => {
  if (e.target === videoModalEl) closeVideo();
});

window.addEventListener('keydown', (e) => {
  if (!lightboxEl.hidden) {
    if (e.key === 'Escape') closeLightbox();
    if (e.key === 'ArrowLeft') lightboxPrev.click();
    if (e.key === 'ArrowRight') lightboxNext.click();
  } else if (!videoModalEl.hidden && e.key === 'Escape') {
    closeVideo();
  }
});

const navToggle = document.getElementById('nav-toggle');
const navLinks = document.getElementById('nav-links');
navToggle?.addEventListener('click', () => {
  const open = navLinks.classList.toggle('is-open');
  navToggle.setAttribute('aria-expanded', String(open));
});
navLinks?.querySelectorAll('a').forEach((a) => {
  a.addEventListener('click', () => navLinks.classList.remove('is-open'));
});

renderRealtime();
renderFotografiaTabs();
renderRetratos();
renderSocialVideos();
