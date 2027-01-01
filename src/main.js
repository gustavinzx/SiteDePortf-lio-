import './styles/main.css';
import { CAPITULOS, PERFIL, VIDEOS } from './data/conteudo.js';

const GALLERY_CHAPTERS = CAPITULOS.filter((c) => c.tipo === 'galeria');
const CHAPTER_ICONS = {
  casamento: 'fa-solid fa-ring',
  retrato: 'fa-solid fa-camera',
  intervencao: 'fa-solid fa-masks-theater',
  redbull: 'fa-solid fa-bolt',
  meskla: 'fa-solid fa-music',
};

let lbItems = [];
let lbIndex = 0;

// ===== BORBOLETAS DISCRETAS VOANDO AO FUNDO DA CAPA =====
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
    y: Math.random() * (height || 800),
    vx: 0.28 + Math.random() * 0.35,
    vy: -0.18 + Math.random() * 0.36,
    size: 9 + Math.random() * 7,
    phase: Math.random() * Math.PI * 2,
    flapSpeed: 0.08 + Math.random() * 0.05,
    alpha: 0.18 + Math.random() * 0.18,
    tint: i % 2 === 0 ? '249, 168, 212' : '216, 180, 254',
  }));

  const bokeh = Array.from({ length: 24 }, () => ({
    x: Math.random() * (width || 1200),
    y: Math.random() * (height || 800),
    r: 1.5 + Math.random() * 3.5,
    vy: -0.12 - Math.random() * 0.22,
    phase: Math.random() * Math.PI * 2,
    alpha: 0.12 + Math.random() * 0.22,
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

    // Asa esquerda
    ctx.beginPath();
    ctx.ellipse(-wingW * 0.55, -wingH * 0.15, wingW * 0.6, wingH * 0.45, -0.35, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(-wingW * 0.4, wingH * 0.3, wingW * 0.42, wingH * 0.32, 0.35, 0, Math.PI * 2);
    ctx.fill();

    // Asa direita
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

    bokeh.forEach((p) => {
      p.y += p.vy;
      if (p.y < -10) {
        p.y = height + 10;
        p.x = Math.random() * width;
      }
      const pulse = 0.65 + 0.35 * Math.sin(frame * 0.03 + p.phase);
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(255, 228, 245, ${p.alpha * pulse})`;
      ctx.fill();
    });

    butterflies.forEach((b) => {
      b.x += b.vx;
      b.y += b.vy + Math.sin(frame * 0.02 + b.phase) * 0.18;
      if (b.x > width + 40) b.x = -40;
      if (b.y < -40) b.y = height + 40;
      if (b.y > height + 40) b.y = -40;
      drawButterfly(b, frame);
    });
    requestAnimationFrame(animate);
  }
  animate();
}

function initHeroInteractions() {
  const gigi = document.getElementById('hero-gigi-3d');
  const flash = document.getElementById('hero-camera-flash');
  if (!gigi || !flash) return;

  gigi.addEventListener('click', () => {
    flash.classList.remove('is-flashing');
    void flash.offsetWidth;
    flash.classList.add('is-flashing');
  });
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

function openLightbox(items, idx) {
  const lb = document.getElementById('lightbox');
  const img = document.getElementById('lb-img');
  const cap = document.getElementById('lb-caption');
  if (!lb || !img || !items.length) return;

  lbItems = items;
  lbIndex = (idx + items.length) % items.length;
  const item = lbItems[lbIndex];

  // Alta qualidade 1920px no lightbox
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

function renderProjects() {
  const container = document.getElementById('projects-container');
  if (!container) return;

  const gallerySectionsHtml = GALLERY_CHAPTERS.map((cap) => {
    const photos = cap.fotos || [];
    const initialCount = 6;
    const initialPhotos = photos.slice(0, initialCount);
    const extraPhotos = photos.slice(initialCount);
    const icon = CHAPTER_ICONS[cap.id] || 'fa-solid fa-camera';

    return `
      <section id="${cap.id}" class="full-section reveal-on-scroll">
        <div class="section-container">
          <div class="gallery-header">
            <div>
              <span class="section-kicker"><i class="${icon}"></i> ${cap.subtitulo}</span>
              <h2 class="editorial-heading">${cap.titulo}</h2>
              <p class="gallery-desc">${cap.descricao}</p>
            </div>
            <span class="gallery-count glass-pill">${photos.length} Fotografias</span>
          </div>

          <div class="masonry-grid" id="grid-${cap.id}">
            ${photos
              .map(
                (f, i) => `
              <div class="masonry-item${i >= initialCount ? ' is-extra' : ''}" data-gal="${cap.id}" data-idx="${i}" ${i >= initialCount ? 'hidden' : ''}>
                <div class="masonry-thumb">
                  <img src="${f.w1024 || f.w1920}" alt="${f.alt}" loading="${i < 3 ? 'eager' : 'lazy'}" decoding="async" />
                </div>
              </div>
            `
              )
              .join('')}
          </div>

          ${
            extraPhotos.length > 0
              ? `
            <div class="gallery-expand-wrap">
              <button type="button" class="expand-btn glass-pill" data-toggle-more="${cap.id}">
                <span>Ver todas as ${photos.length} fotos</span>
                <i class="fa-solid fa-images"></i>
              </button>
            </div>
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
          <img src="${v.poster?.w1024 || v.poster?.w512 || ''}" alt="${v.titulo}" loading="lazy" />
          <span class="video-play-badge" aria-hidden="true"><i class="fa-solid fa-play"></i></span>
        </div>
        <h4>${v.titulo}</h4>
        <p>${v.descricao}</p>
      </button>
    `
      )
      .join('');

  const videosSectionHtml = `
    <section id="videos" class="full-section reveal-on-scroll">
      <div class="section-container">
        <div class="gallery-header">
          <div>
            <span class="section-kicker"><i class="fa-solid fa-film"></i> Audiovisual &amp; Stories</span>
            <h2 class="editorial-heading">Vídeos &amp; Cobertura Real Time</h2>
            <p class="gallery-desc">Captação, edição e publicação em tempo real para Stories, ativações de marca, vinhetas e conteúdos para redes sociais.</p>
          </div>
          <span class="gallery-count glass-pill">${VIDEOS.length} Vídeos</span>
        </div>

        <h3 class="video-group-heading"><i class="fa-solid fa-bolt"></i> Cobertura Real Time</h3>
        <div class="video-grid">${renderVideoGroup(realtime)}</div>

        <h3 class="video-group-heading"><i class="fa-solid fa-clapperboard"></i> Vinheta &amp; Redes Sociais</h3>
        <div class="video-grid">${renderVideoGroup(social)}</div>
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
      const grid = document.getElementById(`grid-${id}`);
      if (!grid) return;
      const extras = Array.from(grid.querySelectorAll('.is-extra'));
      if (!extras.length) return;
      const isCurrentlyHidden = extras[0].hidden;
      extras.forEach((el) => {
        el.hidden = !isCurrentlyHidden;
      });
      const cap = GALLERY_CHAPTERS.find((c) => c.id === id);
      btn.innerHTML = isCurrentlyHidden
        ? '<span>Recolher fotos</span><i class="fa-solid fa-chevron-up"></i>'
        : `<span>Ver todas as ${cap?.fotos.length || ''} fotos</span><i class="fa-solid fa-images"></i>`;
    });
  });

  container.querySelectorAll('[data-vid-id]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const vid = VIDEOS.find((v) => v.id === btn.getAttribute('data-vid-id'));
      openVideoModal(vid);
    });
  });
}

function initScrollReveal() {
  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.08 }
  );

  document.querySelectorAll('.reveal-on-scroll').forEach((el) => observer.observe(el));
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
initHeroInteractions();
hydrateProfile();
renderProjects();
initScrollReveal();
bindModals();
