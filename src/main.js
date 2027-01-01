import './styles/main.css';
import { CAPITULOS, PERFIL, VIDEOS } from './data/conteudo.js';

const GALLERY_CHAPTERS = CAPITULOS.filter((c) => c.tipo === 'galeria');

const INDEX_ITEMS = [
  { id: 'casamento', num: '01', label: 'Casamento' },
  { id: 'retrato', num: '02', label: 'Retrato' },
  { id: 'intervencao', num: '03', label: 'Intervenção Cultural' },
  { id: 'redbull', num: '04', label: 'Red Bull UnB' },
  { id: 'meskla', num: '05', label: 'Meskla 2026' },
  { id: 'videos', num: '06', label: 'Vídeos & Real Time' },
];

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

  const indexEl = document.getElementById('content-index');
  if (indexEl) {
    indexEl.innerHTML = INDEX_ITEMS.map(
      (item) => `
      <a href="#${item.id}" class="index-item">
        <strong>${item.num}</strong>
        <span>${item.label}</span>
      </a>
    `
    ).join('');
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

function renderProjects() {
  const container = document.getElementById('projects-container');
  if (!container) return;

  const gallerySectionsHtml = GALLERY_CHAPTERS.map((cap, idx) => {
    const num = String(idx + 1).padStart(2, '0');
    const photos = cap.fotos || [];
    const lead = photos[0];
    const previewFour = photos.slice(1, 5);
    const rest = photos.slice(5);

    return `
      <section id="${cap.id}" class="section-block">
        <div class="glass-surface project-panel">
          <div class="project-top">
            <div>
              <span class="section-eyebrow">Projeto ${num}</span>
              <h2 class="section-title">${cap.titulo}</h2>
              <p class="project-desc">${cap.descricao}</p>
            </div>
            <span class="project-count-pill">${photos.length} Fotografias</span>
          </div>

          <div class="project-showcase">
            ${
              lead
                ? `<div class="project-lead-photo" data-gal="${cap.id}" data-idx="0">
                    <img src="${lead.w1024 || lead.w512}" alt="${lead.alt}" loading="lazy" />
                  </div>`
                : ''
            }
            <div class="project-sub-grid">
              ${previewFour
                .map(
                  (f, i) => `
                <div class="project-thumb" data-gal="${cap.id}" data-idx="${i + 1}">
                  <img src="${f.w512 || f.w1024}" alt="${f.alt}" loading="lazy" />
                </div>
              `
                )
                .join('')}
            </div>
          </div>

          ${
            rest.length > 0
              ? `
            <div class="project-more-grid" id="more-${cap.id}" hidden>
              ${rest
                .map(
                  (f, i) => `
                <div class="project-thumb" data-gal="${cap.id}" data-idx="${i + 5}">
                  <img src="${f.w512 || f.w1024}" alt="${f.alt}" loading="lazy" />
                </div>
              `
                )
                .join('')}
            </div>
            <button type="button" class="project-expand-btn" data-toggle-more="${cap.id}">
              Ver todas as ${photos.length} fotos ↓
            </button>
          `
              : ''
          }
        </div>
      </section>
    `;
  }).join('');

  const realtime = VIDEOS.filter((v) => v.categoria === 'realtime');
  const social = VIDEOS.filter((v) => v.categoria === 'social');
  const renderVideoGroup = (list) =>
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

  const videosSectionHtml = `
    <section id="videos" class="section-block">
      <div class="glass-surface project-panel">
        <div class="project-top">
          <div>
            <span class="section-eyebrow">Projeto 06</span>
            <h2 class="section-title">Vídeos &amp; Cobertura Real Time</h2>
            <p class="project-desc">Captação, edição e publicação em tempo real para Stories, ativações de marca, vinhetas e conteúdos para redes sociais.</p>
          </div>
          <span class="project-count-pill">${VIDEOS.length} Vídeos</span>
        </div>

        <div>
          <h3 class="video-group-title">Cobertura Real Time</h3>
          <div class="video-grid">${renderVideoGroup(realtime)}</div>
        </div>

        <div>
          <h3 class="video-group-title">Vinheta &amp; Redes Sociais</h3>
          <div class="video-grid">${renderVideoGroup(social)}</div>
        </div>
      </div>
    </section>
  `;

  container.innerHTML = gallerySectionsHtml + videosSectionHtml;

  container.querySelectorAll('[data-gal]').forEach((el) => {
    el.addEventListener('click', () => {
      const cap = GALLERY_CHAPTERS.find((c) => c.id === el.getAttribute('data-gal'));
      if (cap) openLightbox(cap.fotos, Number(el.getAttribute('data-idx')));
    });
  });

  container.querySelectorAll('[data-toggle-more]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const id = btn.getAttribute('data-toggle-more');
      const grid = document.getElementById(`more-${id}`);
      if (!grid) return;
      const isHidden = grid.hidden;
      grid.hidden = !isHidden;
      const cap = GALLERY_CHAPTERS.find((c) => c.id === id);
      btn.textContent = isHidden
        ? 'Recolher fotos ↑'
        : `Ver todas as ${cap?.fotos.length || ''} fotos ↓`;
    });
  });

  container.querySelectorAll('[data-vid-id]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const vid = VIDEOS.find((v) => v.id === btn.getAttribute('data-vid-id'));
      openVideoModal(vid);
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
renderProjects();
bindModals();
