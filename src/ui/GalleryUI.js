const TOTAL_SPREADS = 6;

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
    this.waBtn = document.getElementById('wa-cta');
    this.flashEl = document.getElementById('flash');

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

    this.currentSpread = 0;
    this.activeGalleryPhotos = [];
    this.activePhotoIndex = 0;
    this.isFallbackMode = !this.scene;
    this.lastFocusedEl = null;

    this._renderSemanticFallback();
    this._bindBookEvents();
    this._bindModalEvents();
    this._bindHashRouting();
    this.updateSpreadUI(0, false);
  }

  triggerFlash() {
    if (!this.flashEl) return;
    this.flashEl.classList.remove('go');
    void this.flashEl.offsetWidth;
    this.flashEl.classList.add('go');
  }

  goToSpread(n) {
    const prev = this.currentSpread;
    const next = Math.max(0, Math.min(TOTAL_SPREADS, n));
    if (prev === 0 && next > 0) this.triggerFlash();
    this.currentSpread = next;
    this.scene?.setSpread(next, false);
    this.updateSpreadUI(next, false);
  }

  updateSpreadUI(s, shouldFlash = false) {
    if (shouldFlash) this.triggerFlash();
    this.currentSpread = s;

    if (this.openBtn) this.openBtn.hidden = s > 0;
    if (this.prevBtn) {
      this.prevBtn.hidden = s === 0;
      this.prevBtn.disabled = false;
    }
    if (this.nextBtn) {
      this.nextBtn.hidden = s === 0;
      this.nextBtn.disabled = s >= TOTAL_SPREADS;
      this.nextBtn.textContent = s >= TOTAL_SPREADS ? 'Fim' : 'Próxima ›';
    }
    if (this.waBtn) this.waBtn.hidden = s < TOTAL_SPREADS - 1;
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
      if (!downPos || this.isFallbackMode || !this.scene) return;
      const dx = e.clientX - downPos[0];
      const dy = e.clientY - downPos[1];
      downPos = null;
      // Arraste horizontal vira página (swipe)
      if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy)) {
        if (this.currentSpread === 0 && dx < 0) {
          this.goToSpread(1);
        } else {
          this.goToSpread(dx < 0 ? this.currentSpread + 1 : this.currentSpread - 1);
        }
        return;
      }
      if (Math.hypot(dx, dy) > 14) return;
      this.scene.handleCanvasClick(e.clientX, e.clientY);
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

  openGalleryById(capId, startIndex = 0) {
    const cap = this.capitulos.find((c) => c.id === capId);
    if (cap?.fotos?.length) this.openPhotoLightbox(cap.fotos, startIndex);
  }

  openVideoByIndex(index = 0) {
    const vid = this.videos[index] || this.videos[0];
    if (vid) this.openVideoModal(vid);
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
    this.videoTitleEl.textContent = video.titulo;
    this.videoDescEl.textContent = video.descricao || '';
    this.videoPlayerEl.poster = video.poster?.w1024 || video.poster?.w512 || '';
    this.videoPlayerEl.src = video.src;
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
