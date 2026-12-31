const SPREAD_INFO = [
  { label: '', hash: 'capa', actions: [] },
  { label: 'Sobre mim & Casamento', hash: 'sobre', actions: [{ type: 'gallery', capId: 'casamento', text: 'Ver Casamento' }] },
  {
    label: 'Casamento & Retrato',
    hash: 'casamento',
    actions: [
      { type: 'gallery', capId: 'casamento', text: 'Casamento (22)' },
      { type: 'gallery', capId: 'retrato', text: 'Retrato (7)' },
    ],
  },
  {
    label: 'Retrato & Intervenção Cultural',
    hash: 'intervencao',
    actions: [
      { type: 'gallery', capId: 'retrato', text: 'Retrato (7)' },
      { type: 'gallery', capId: 'intervencao', text: 'Intervenção (17)' },
    ],
  },
  {
    label: 'Red Bull UnB & Meskla 2026',
    hash: 'meskla',
    actions: [
      { type: 'gallery', capId: 'redbull', text: 'Red Bull UnB (7)' },
      { type: 'gallery', capId: 'meskla', text: 'Meskla 2026 (28)' },
    ],
  },
  {
    label: 'Vídeos Real Time & Contato',
    hash: 'videos',
    actions: [{ type: 'videos', text: 'Assistir vídeos (9)' }],
  },
  {
    label: 'Vamos conversar? — @pictures_gl',
    hash: 'contato',
    actions: [{ type: 'whatsapp', text: 'Falar no WhatsApp' }],
  },
];

const HASH_TO_SPREAD = {
  capa: 0,
  sobre: 1,
  casamento: 2,
  retrato: 3,
  intervencao: 3,
  redbull: 4,
  meskla: 4,
  videos: 5,
  contato: 6,
};

export class GalleryUI {
  constructor({ capitulos, perfil, videos, scene }) {
    this.capitulos = capitulos;
    this.perfil = perfil;
    this.videos = videos;
    this.scene = scene;

    this.openBtn = document.getElementById('open-book');
    this.prevBtn = document.getElementById('prev-page');
    this.nextBtn = document.getElementById('next-page');
    this.labEl = document.getElementById('lab');
    this.waBtn = document.getElementById('wa-cta');
    this.flashEl = document.getElementById('flash');
    this.spreadActionsEl = document.getElementById('spread-actions');
    this.chapterDotsEl = document.getElementById('chapter-dots');

    this.lightboxEl = document.getElementById('photo-lightbox');
    this.lightboxImgEl = document.getElementById('lightbox-img');
    this.lightboxCaptionEl = document.getElementById('lightbox-caption');
    this.lightboxCloseBtn = document.getElementById('lightbox-close');
    this.lightboxPrevBtn = document.getElementById('lightbox-prev');
    this.lightboxNextBtn = document.getElementById('lightbox-next');

    this.videoModalEl = document.getElementById('video-modal');
    this.videoPlayerEl = document.getElementById('video-modal-player');
    this.videoTitleEl = document.getElementById('video-modal-title');
    this.videoDescEl = document.getElementById('video-modal-desc');
    this.videoPillsEl = document.getElementById('video-pills');
    this.videoCloseBtn = document.getElementById('video-modal-close');

    this.toggleModeBtn = document.getElementById('toggle-view-mode');
    this.toggleLowBtn = document.getElementById('toggle-low-mode');
    this.semanticGalleryEl = document.getElementById('semantic-gallery');

    this.currentSpread = 0;
    this.activeGalleryPhotos = [];
    this.activePhotoIndex = 0;
    this.isFallbackMode = !this.scene;
    this.lastFocusedEl = null;

    this._renderChapterDots();
    this._renderSemanticFallback();
    this._bindBookEvents();
    this._bindModalEvents();
    this._bindHashRouting();
    this.updateSpreadUI(0);
  }

  _renderChapterDots() {
    if (!this.chapterDotsEl) return;
    const labels = ['Capa', 'Sobre', 'Casamento', 'Intervenção', 'Meskla', 'Vídeos', 'Contato'];
    this.chapterDotsEl.innerHTML = '';
    labels.forEach((txt, idx) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `dot-btn${idx === 0 ? ' is-active' : ''}`;
      btn.textContent = txt;
      btn.addEventListener('click', () => this.goToSpread(idx));
      this.chapterDotsEl.appendChild(btn);
    });
  }

  goToSpread(n) {
    const prev = this.currentSpread;
    const next = Math.max(0, Math.min(SPREAD_INFO.length - 1, n));
    if (prev === 0 && next > 0 && this.flashEl) {
      this.flashEl.classList.remove('go');
      void this.flashEl.offsetWidth;
      this.flashEl.classList.add('go');
    }
    this.currentSpread = next;
    this.scene?.setSpread(next);
    this.updateSpreadUI(next);
  }

  updateSpreadUI(s) {
    this.currentSpread = s;
    const info = SPREAD_INFO[s] || SPREAD_INFO[0];
    const total = SPREAD_INFO.length - 1;

    if (this.openBtn) this.openBtn.hidden = s > 0;
    if (this.prevBtn) {
      this.prevBtn.hidden = s === 0;
      this.prevBtn.disabled = false;
    }
    if (this.nextBtn) {
      this.nextBtn.hidden = s === 0;
      this.nextBtn.disabled = s >= total;
      this.nextBtn.textContent = s >= total ? 'Fim' : 'Próxima ›';
    }
    if (this.labEl) this.labEl.textContent = info.label;
    if (this.waBtn) this.waBtn.hidden = s < total - 1;

    if (this.chapterDotsEl) {
      this.chapterDotsEl.querySelectorAll('.dot-btn').forEach((el, idx) => {
        el.classList.toggle('is-active', idx === s);
      });
    }

    if (this.spreadActionsEl) {
      this.spreadActionsEl.innerHTML = '';
      info.actions.forEach((act) => {
        if (act.type === 'gallery') {
          const b = document.createElement('button');
          b.type = 'button';
          b.className = 'book-btn ghost book-btn--sm';
          b.textContent = act.text;
          b.addEventListener('click', () => {
            const cap = this.capitulos.find((c) => c.id === act.capId);
            if (cap?.fotos?.length) this.openPhotoLightbox(cap.fotos, 0);
          });
          this.spreadActionsEl.appendChild(b);
        } else if (act.type === 'videos') {
          const b = document.createElement('button');
          b.type = 'button';
          b.className = 'book-btn ghost book-btn--sm';
          b.textContent = act.text;
          b.addEventListener('click', () => this.openVideoModal(this.videos[0]));
          this.spreadActionsEl.appendChild(b);
        }
      });
    }
  }

  _bindBookEvents() {
    this.openBtn?.addEventListener('click', () => this.goToSpread(1));
    this.prevBtn?.addEventListener('click', () => this.goToSpread(this.currentSpread - 1));
    this.nextBtn?.addEventListener('click', () => this.goToSpread(this.currentSpread + 1));

    const canvas = document.getElementById('webgl-canvas');
    let downPos = null;
    canvas?.addEventListener('pointerdown', (e) => {
      downPos = [e.clientX, e.clientY];
    });
    canvas?.addEventListener('pointerup', (e) => {
      if (!downPos || this.isFallbackMode) return;
      if (Math.hypot(e.clientX - downPos[0], e.clientY - downPos[1]) > 10) return;
      if (this.currentSpread === 0) {
        this.goToSpread(1);
      } else {
        this.goToSpread(e.clientX > window.innerWidth / 2 ? this.currentSpread + 1 : this.currentSpread - 1);
      }
    });

    window.addEventListener('keydown', (e) => {
      if (!this.lightboxEl.hidden) {
        if (e.key === 'Escape') this.closePhotoLightbox();
        if (e.key === 'ArrowLeft') this.stepLightbox(-1);
        if (e.key === 'ArrowRight') this.stepLightbox(1);
        return;
      }
      if (!this.videoModalEl.hidden) {
        if (e.key === 'Escape') this.closeVideoModal();
        return;
      }
      if (this.isFallbackMode) return;
      if (e.key === 'ArrowRight') this.goToSpread(this.currentSpread === 0 ? 1 : this.currentSpread + 1);
      if (e.key === 'ArrowLeft') this.goToSpread(this.currentSpread - 1);
      if (e.key === 'Enter' && this.currentSpread === 0) this.goToSpread(1);
    });

    this.toggleModeBtn?.addEventListener('click', () => this.setFallbackMode(!this.isFallbackMode));
    this.toggleLowBtn?.addEventListener('click', () => {
      if (!this.scene) return;
      this.scene.modoLeve = !this.scene.modoLeve;
      this.toggleLowBtn.textContent = this.scene.modoLeve ? 'Modo Leve: Ativo' : 'Modo Leve';
      this.toggleLowBtn.setAttribute('aria-pressed', String(this.scene.modoLeve));
    });
  }

  setFallbackMode(enabled) {
    this.isFallbackMode = Boolean(enabled);
    document.body.classList.toggle('mode-fallback', this.isFallbackMode);
    document.body.classList.toggle('mode-3d', !this.isFallbackMode);
    const canvas = document.getElementById('webgl-canvas');
    const bar = document.getElementById('bar');
    if (canvas) canvas.style.display = this.isFallbackMode ? 'none' : 'block';
    if (bar) bar.style.display = this.isFallbackMode ? 'none' : 'flex';
    if (this.toggleModeBtn) {
      this.toggleModeBtn.textContent = this.isFallbackMode ? 'Abrir Livro 3D' : 'Modo Lista 2D';
    }
  }

  openPhotoLightbox(photos, startIndex = 0) {
    if (!this.lightboxEl || !photos?.length) return;
    this.lastFocusedEl = document.activeElement;
    this.activeGalleryPhotos = photos;
    this.activePhotoIndex = startIndex;
    this._renderLightboxPhoto();
    this.lightboxEl.hidden = false;
    this.lightboxCloseBtn?.focus();
  }

  _renderLightboxPhoto() {
    const item = this.activeGalleryPhotos[this.activePhotoIndex];
    if (!item || !this.lightboxImgEl) return;
    this.lightboxImgEl.src = item.w1920 || item.w1024 || item.w512;
    this.lightboxImgEl.alt = item.alt || item.titulo || 'Fotografia de Giovanna Lobo';
    if (this.lightboxCaptionEl) this.lightboxCaptionEl.textContent = item.legenda || item.titulo || '';
    const multi = this.activeGalleryPhotos.length > 1;
    if (this.lightboxPrevBtn) this.lightboxPrevBtn.hidden = !multi;
    if (this.lightboxNextBtn) this.lightboxNextBtn.hidden = !multi;
  }

  stepLightbox(delta) {
    if (!this.activeGalleryPhotos.length) return;
    this.activePhotoIndex =
      (this.activePhotoIndex + delta + this.activeGalleryPhotos.length) % this.activeGalleryPhotos.length;
    this._renderLightboxPhoto();
  }

  closePhotoLightbox() {
    if (!this.lightboxEl || this.lightboxEl.hidden) return;
    this.lightboxEl.hidden = true;
    this.lightboxImgEl.removeAttribute('src');
    this.lastFocusedEl?.focus?.();
  }

  openVideoModal(video) {
    if (!this.videoModalEl || !video) return;
    this.lastFocusedEl = document.activeElement;
    this._setActiveVideo(video);
    if (this.videoPillsEl) {
      this.videoPillsEl.innerHTML = '';
      this.videos.forEach((v) => {
        const b = document.createElement('button');
        b.type = 'button';
        b.className = `dot-btn${v.id === video.id ? ' is-active' : ''}`;
        b.textContent = v.titulo;
        b.addEventListener('click', () => this.openVideoModal(v));
        this.videoPillsEl.appendChild(b);
      });
    }
    this.videoModalEl.hidden = false;
    this.videoCloseBtn?.focus();
  }

  _setActiveVideo(video) {
    this.videoTitleEl.textContent = video.titulo;
    this.videoDescEl.textContent = video.descricao || '';
    this.videoPlayerEl.poster = video.poster?.w1024 || video.poster?.w512 || '';
    this.videoPlayerEl.src = video.src;
  }

  closeVideoModal() {
    if (!this.videoModalEl || this.videoModalEl.hidden) return;
    this.videoPlayerEl.pause();
    this.videoPlayerEl.removeAttribute('src');
    this.videoPlayerEl.load();
    this.videoModalEl.hidden = true;
    this.lastFocusedEl?.focus?.();
  }

  _bindModalEvents() {
    this.lightboxCloseBtn?.addEventListener('click', () => this.closePhotoLightbox());
    this.lightboxPrevBtn?.addEventListener('click', () => this.stepLightbox(-1));
    this.lightboxNextBtn?.addEventListener('click', () => this.stepLightbox(1));
    this.lightboxEl?.addEventListener('click', (e) => {
      if (e.target === this.lightboxEl) this.closePhotoLightbox();
    });

    this.videoCloseBtn?.addEventListener('click', () => this.closeVideoModal());
    this.videoModalEl?.addEventListener('click', (e) => {
      if (e.target === this.videoModalEl) this.closeVideoModal();
    });
  }

  _bindHashRouting() {
    const goHash = () => {
      const id = window.location.hash.replace('#', '').trim();
      if (!id) return;
      if (this.isFallbackMode) {
        document.getElementById(`sec-${id}`)?.scrollIntoView({ behavior: 'smooth' });
      } else if (id in HASH_TO_SPREAD) {
        this.goToSpread(HASH_TO_SPREAD[id]);
      }
    };
    window.addEventListener('hashchange', goHash);
    if (window.location.hash) setTimeout(goHash, 450);
  }

  _renderSemanticFallback() {
    const container = document.getElementById('semantic-dynamic-sections');
    if (!container) return;
    container.innerHTML = this.capitulos
      .filter((c) => c.tipo === 'galeria' || c.tipo === 'videos')
      .map((cap) => {
        if (cap.tipo === 'galeria') {
          const cards = (cap.fotos || [])
            .map(
              (f, idx) => `
              <button type="button" class="fallback-card" data-cap="${cap.id}" data-idx="${idx}" aria-label="Ampliar ${f.alt}">
                <img src="${f.w512}" alt="${f.alt}" loading="lazy" />
              </button>`
            )
            .join('');
          return `
            <section id="sec-${cap.id}" class="fallback-section">
              <p>${cap.ordem} • ${cap.subtitulo}</p>
              <h2>${cap.titulo}</h2>
              <p>${cap.descricao}</p>
              <div class="fallback-grid">${cards}</div>
            </section>`;
        }
        const vCards = (cap.videos || [])
          .map(
            (v) => `
            <button type="button" class="fallback-card" data-video-id="${v.id}" aria-label="Assistir ${v.titulo}">
              <img src="${v.poster?.w512 || ''}" alt="Capa do vídeo ${v.titulo}" loading="lazy" />
            </button>`
          )
          .join('');
        return `
          <section id="sec-${cap.id}" class="fallback-section">
            <p>${cap.ordem} • ${cap.subtitulo}</p>
            <h2>${cap.titulo}</h2>
            <p>${cap.descricao}</p>
            <div class="fallback-grid">${vCards}</div>
          </section>`;
      })
      .join('');

    container.querySelectorAll('[data-cap]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const cap = this.capitulos.find((c) => c.id === btn.dataset.cap);
        if (cap?.fotos) this.openPhotoLightbox(cap.fotos, Number(btn.dataset.idx || 0));
      });
    });
    container.querySelectorAll('[data-video-id]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const vid = this.videos.find((v) => v.id === btn.dataset.videoId);
        if (vid) this.openVideoModal(vid);
      });
    });
  }
}
