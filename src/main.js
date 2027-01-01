import './styles/main.css';
import { CAPITULOS, PERFIL, VIDEOS } from './data/conteudo.js';

const GALLERY_CHAPTERS = CAPITULOS.filter((c) => c.tipo === 'galeria');

const INDEX_ITEMS = [
  { id: 'casamento', num: '01', label: 'Casamento' },
  { id: 'retrato', num: '02', label: 'Retrato' },
  { id: 'intervencao', num: '03', label: 'Cultura' },
  { id: 'redbull', num: '04', label: 'Red Bull' },
  { id: 'meskla', num: '05', label: 'Meskla' },
  { id: 'videos', num: '06', label: 'Vídeos' },
];

let activeTab = 'all';
let lbItems = [];
let lbIndex = 0;

function hydrateProfile() {
  const bio = document.getElementById('profile-bio');
  if (bio) bio.textContent = PERFIL.bioCurta;

  const wa = document.getElementById('link-whatsapp');
  const ig = document.getElementById('link-instagram');
  const fWa = document.getElementById('footer-wa');
  const fIg = document.getElementById('footer-ig');
  const fMail = document.getElementById('footer-mail');

  if (wa) wa.href = PERFIL.contatos.whatsappUrl;
  if (ig) ig.href = PERFIL.contatos.instagramUrl;
  if (fWa) fWa.href = PERFIL.contatos.whatsappUrl;
  if (fIg) fIg.href = PERFIL.contatos.instagramUrl;
  if (fMail) fMail.href = `mailto:${PERFIL.contatos.email}`;

  document.getElementById('open-sobre-tab')?.addEventListener('click', () => {
    setActiveTab('sobre');
    document.querySelector('.tabs-bar')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  });

  const contentIndex = document.getElementById('content-index');
  if (contentIndex) {
    contentIndex.innerHTML = INDEX_ITEMS.map(
      (item) => `
      <button type="button" class="content-num-btn" data-jump-tab="${item.id}">
        <strong>${item.num}</strong>
        <span>${item.label}</span>
      </button>
    `
    ).join('');

    contentIndex.querySelectorAll('[data-jump-tab]').forEach((btn) => {
      btn.addEventListener('click', () => {
        setActiveTab(btn.getAttribute('data-jump-tab'));
        document.querySelector('.tabs-bar')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      });
    });
  }
}

function openLightbox(items, idx) {
  const lb = document.getElementById('lightbox');
  const img = document.getElementById('lb-img');
  const cap = document.getElementById('lb-caption');
  if (!lb || !img || !items.length) return;

  lbItems = items;
  lbIndex = (idx + items.length) % items.length;
  const item = lbItems[lbIndex];

  img.src = item.w1024 || item.w512 || item.src;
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
  player.poster = video.poster?.w512 || '';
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

function renderOverview(viewport) {
  const cardsHtml = GALLERY_CHAPTERS.map((cap, idx) => {
    const thumbs = (cap.fotos || []).slice(0, 3);
    const num = String(idx + 1).padStart(2, '0');
    return `
      <button type="button" class="glass-slide slide-card" data-open-tab="${cap.id}">
        <div class="slide-card-head">
          <div>
            <h3 class="slide-heading">${num} · ${cap.titulo}</h3>
          </div>
          <span class="slide-count">${cap.fotos.length} fotos</span>
        </div>
        <p class="slide-desc">${cap.subtitulo}</p>
        <div class="slide-thumbs">
          ${thumbs.map((f) => `<img src="${f.w512 || f.w1024}" alt="${f.alt}" loading="lazy" />`).join('')}
        </div>
      </button>
    `;
  }).join('');

  const videoThumbs = VIDEOS.slice(0, 3);
  const videoCardHtml = `
    <button type="button" class="glass-slide slide-card" data-open-tab="videos">
      <div class="slide-card-head">
        <div>
          <h3 class="slide-heading">06 · Vídeos &amp; Real Time</h3>
        </div>
        <span class="slide-count">${VIDEOS.length} vídeos</span>
      </div>
      <p class="slide-desc">Coberturas ao vivo para Stories, vinheta e redes sociais.</p>
      <div class="slide-thumbs">
        ${videoThumbs.map((v) => `<img src="${v.poster?.w512 || ''}" alt="${v.titulo}" loading="lazy" />`).join('')}
      </div>
    </button>
  `;

  viewport.innerHTML = `<div class="overview-grid">${cardsHtml}${videoCardHtml}</div>`;

  viewport.querySelectorAll('[data-open-tab]').forEach((card) => {
    card.addEventListener('click', () => {
      setActiveTab(card.getAttribute('data-open-tab'));
      document.querySelector('.tabs-bar')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
  });
}

function renderSobreTab(viewport) {
  viewport.innerHTML = `
    <section class="glass-slide chapter-panel">
      <div class="chapter-header">
        <div>
          <span class="chapter-kicker">Perfil Profissional · Brasília - DF</span>
          <h2 class="slide-heading">Sobre Mim — ${PERFIL.nomeCompleto}</h2>
        </div>
        <button type="button" class="chapter-back-btn" id="back-to-overview">← Visão Geral</button>
      </div>

      <div class="sobre-full-grid">
        <img src="${PERFIL.sobreFoto.w1024 || PERFIL.sobreFoto.w512}" alt="${PERFIL.sobreFoto.alt}" class="sobre-full-photo" />

        <div>
          <h3 class="slide-heading" style="color:#fbcfe8;">"${PERFIL.fraseDestaque}"</h3>
          <p class="chapter-desc">${PERFIL.bioCurta}</p>
          <p class="chapter-desc">
            Meu estilo fotográfico é guiado pela emoção e pelo uso da luz natural. O objetivo é retratar não apenas a estética, mas a verdadeira essência do que está sendo vivido em cada evento, ensaio ou cobertura audiovisual.
          </p>

          <div class="sobre-blocks">
            <div class="sobre-mini-box">
              <h4>Formação &amp; Atuação</h4>
              <ul>
                ${PERFIL.formacao.map((f) => `<li>• ${f}</li>`).join('')}
              </ul>
            </div>

            <div class="sobre-mini-box">
              <h4>Áreas de Cobertura</h4>
              <ul>
                <li>• Casamentos &amp; Celebrações</li>
                <li>• Retratos &amp; Ensaios</li>
                <li>• Cobertura Real Time (Stories)</li>
                <li>• Eventos Culturais &amp; Esportivos</li>
              </ul>
            </div>

            <div class="sobre-mini-box">
              <h4>Contato Direto</h4>
              <p>WhatsApp: ${PERFIL.contatos.whatsappNumero}</p>
              <p>E-mail: ${PERFIL.contatos.email}</p>
            </div>

            <div class="sobre-mini-box">
              <h4>Redes Sociais</h4>
              <div class="intro-links" style="margin-top:6px;">
                <a href="${PERFIL.contatos.whatsappUrl}" target="_blank" rel="noopener noreferrer">Chamar no WhatsApp</a>
                <a href="${PERFIL.contatos.instagramUrl}" target="_blank" rel="noopener noreferrer">Instagram ${PERFIL.contatos.instagramHandle}</a>
                <a href="${PERFIL.contatos.linkedinUrl}" target="_blank" rel="noopener noreferrer">LinkedIn</a>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  `;

  document.getElementById('back-to-overview')?.addEventListener('click', () => setActiveTab('all'));
}

function renderGalleryTab(viewport, cap, numLabel) {
  const photos = cap.fotos || [];
  const coverPhoto = photos[0];
  viewport.innerHTML = `
    <section class="glass-slide chapter-panel">
      <div class="chapter-header">
        <div>
          <span class="chapter-kicker">Capítulo ${numLabel} · ${photos.length} Fotografias</span>
          <h2 class="slide-heading">${cap.titulo}</h2>
        </div>
        <button type="button" class="chapter-back-btn" id="back-to-overview">← Todas as abas</button>
      </div>

      <div class="chapter-hero-box">
        <div>
          <h3 class="slide-heading" style="font-size:1.25rem; color:#fbcfe8;">${cap.subtitulo}</h3>
          <p class="chapter-desc">${cap.descricao}</p>
        </div>
        ${
          coverPhoto
            ? `<img src="${coverPhoto.w1024 || coverPhoto.w512}" alt="${coverPhoto.alt}" class="chapter-cover-thumb" />`
            : ''
        }
      </div>

      <div class="photo-grid">
        ${photos
          .map(
            (f, i) => `
          <div class="photo-card" data-photo-idx="${i}">
            <img src="${f.w512 || f.w1024}" alt="${f.alt}" loading="${i < 8 ? 'eager' : 'lazy'}" />
          </div>
        `
          )
          .join('')}
      </div>
    </section>
  `;

  document.getElementById('back-to-overview')?.addEventListener('click', () => setActiveTab('all'));
  viewport.querySelectorAll('[data-photo-idx]').forEach((card) => {
    card.addEventListener('click', () => {
      openLightbox(photos, Number(card.getAttribute('data-photo-idx')));
    });
  });
}

function renderVideosTab(viewport) {
  const realtime = VIDEOS.filter((v) => v.categoria === 'realtime');
  const social = VIDEOS.filter((v) => v.categoria === 'social');

  const renderGroup = (list) =>
    list
      .map(
        (v) => `
      <button type="button" class="video-card" data-vid-id="${v.id}">
        <div class="video-poster-wrap">
          <img src="${v.poster?.w512 || ''}" alt="${v.titulo}" loading="lazy" />
          <span class="video-play-badge" aria-hidden="true">&#9654;</span>
        </div>
        <h4>${v.titulo}</h4>
        <p>${v.descricao}</p>
      </button>
    `
      )
      .join('');

  viewport.innerHTML = `
    <section class="glass-slide chapter-panel">
      <div class="chapter-header">
        <div>
          <span class="chapter-kicker">Capítulo 06 · ${VIDEOS.length} Produções</span>
          <h2 class="slide-heading">Vídeos &amp; Cobertura Real Time</h2>
        </div>
        <button type="button" class="chapter-back-btn" id="back-to-overview">← Todas as abas</button>
      </div>

      <div class="chapter-hero-box">
        <div>
          <h3 class="slide-heading" style="font-size:1.25rem; color:#fbcfe8;">Captação, edição e entrega ágil em tempo real</h3>
          <p class="chapter-desc">Produções verticais para Stories, ativações de marca ao vivo (I RELtratos UnB e Frescatto Super Sunshine Run), vinhetas e conteúdos dinâmicos para redes sociais.</p>
        </div>
        <img src="${VIDEOS[0]?.poster?.w512 || ''}" alt="Cobertura Real Time" class="chapter-cover-thumb" />
      </div>

      <div>
        <h3 class="video-group-title">Cobertura Real Time (${realtime.length})</h3>
        <div class="video-grid">${renderGroup(realtime)}</div>
      </div>

      <div>
        <h3 class="video-group-title">Vinheta &amp; Redes Sociais (${social.length})</h3>
        <div class="video-grid">${renderGroup(social)}</div>
      </div>
    </section>
  `;

  document.getElementById('back-to-overview')?.addEventListener('click', () => setActiveTab('all'));
  viewport.querySelectorAll('[data-vid-id]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const vid = VIDEOS.find((v) => v.id === btn.getAttribute('data-vid-id'));
      openVideoModal(vid);
    });
  });
}

function setActiveTab(tabId) {
  activeTab = tabId || 'all';

  document.querySelectorAll('.tab-btn').forEach((btn) => {
    btn.classList.toggle('is-active', btn.getAttribute('data-tab') === activeTab);
  });
  document.querySelectorAll('.content-num-btn').forEach((btn) => {
    btn.classList.toggle('is-active', btn.getAttribute('data-jump-tab') === activeTab);
  });

  const viewport = document.getElementById('tab-viewport');
  if (!viewport) return;

  if (activeTab === 'all') {
    renderOverview(viewport);
  } else if (activeTab === 'sobre') {
    renderSobreTab(viewport);
  } else if (activeTab === 'videos') {
    renderVideosTab(viewport);
  } else {
    const idx = GALLERY_CHAPTERS.findIndex((c) => c.id === activeTab);
    if (idx >= 0) renderGalleryTab(viewport, GALLERY_CHAPTERS[idx], String(idx + 1).padStart(2, '0'));
    else renderOverview(viewport);
  }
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

function init() {
  hydrateProfile();
  bindModals();
  document.querySelectorAll('.tab-btn').forEach((btn) => {
    btn.addEventListener('click', () => setActiveTab(btn.getAttribute('data-tab')));
  });
  setActiveTab('all');
}

init();
