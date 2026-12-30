import gsap from 'gsap';

export class GalleryUI {
  constructor({ capitulos, perfil, videos, scene }) {
    this.capitulos = capitulos;
    this.perfil = perfil;
    this.videos = videos;
    this.scene = scene;

    this.chapterNavEl = document.getElementById('chapter-nav');
    this.roomKickerEl = document.getElementById('room-kicker');
    this.roomTitleEl = document.getElementById('room-title');
    this.roomDescEl = document.getElementById('room-desc');
    this.roomCtaRowEl = document.getElementById('room-cta-row');
    this.roomProgressBarEl = document.getElementById('room-progress-bar');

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
    this.videoCloseBtn = document.getElementById('video-modal-close');

    this.toggleModeBtn = document.getElementById('toggle-view-mode');
    this.toggleLowBtn = document.getElementById('toggle-low-mode');
    this.semanticGalleryEl = document.getElementById('semantic-gallery');

    this.activeGalleryPhotos = [];
    this.activePhotoIndex = 0;
    this.progressProxy = { t: 0 };
    this.isFallbackMode = !this.scene;
    this.lastFocusedEl = null;

    this._renderChapterNav();
    this._renderSemanticFallback();
    this._bindModalEvents();
    this._bindNavigationEvents();
    this._bindHashRouting();

    if (this.capitulos.length > 0) {
      this.updateRoomOverlay(this.capitulos[0], 0, 0);
    }
  }

  _renderChapterNav() {
    if (!this.chapterNavEl) return;
    this.chapterNavEl.innerHTML = '';

    this.capitulos.forEach((cap, idx) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `chapter-pill${idx === 0 ? ' is-active' : ''}`;
      btn.dataset.roomId = cap.id;
      btn.setAttribute('aria-label', `Ir para ${cap.nome}`);
      btn.innerHTML = `<span class="chapter-dot" aria-hidden="true"></span><span class="chapter-label">${cap.nome}</span>`;
      btn.addEventListener('click', () => {
        this.navigateToRoom(cap.id);
      });
      this.chapterNavEl.appendChild(btn);
    });
  }

  navigateToRoom(roomId) {
    const cap = this.capitulos.find((c) => c.id === roomId);
    if (!cap) return;

    if (window.location.hash !== `#${roomId}`) {
      history.replaceState(null, '', `#${roomId}`);
    }

    if (this.isFallbackMode || !this.scene) {
      const target = document.getElementById(`sec-${roomId}`);
      target?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      return;
    }

    const idx = this.capitulos.findIndex((c) => c.id === roomId);
    const targetT = idx / (this.capitulos.length - 1);
    this.progressProxy.t = this.scene.targetT;
    gsap.killTweensOf(this.progressProxy);
    gsap.to(this.progressProxy, {
      t: targetT,
      duration: this.scene.reducedMotion ? 0.05 : 1.1,
      ease: 'power2.inOut',
      onUpdate: () => {
        this.scene.setTargetProgress(this.progressProxy.t);
      },
    });
  }

  updateRoomOverlay(cap, index, progressT) {
    if (!cap) return;
    if (this.roomKickerEl) this.roomKickerEl.textContent = `${cap.ordem} • ${cap.subtitulo}`;
    if (this.roomTitleEl) this.roomTitleEl.textContent = cap.titulo;
    if (this.roomDescEl) this.roomDescEl.textContent = cap.descricao;

    if (this.roomProgressBarEl) {
      const pct = Math.round(((progressT ?? index / (this.capitulos.length - 1)) || 0) * 100);
      this.roomProgressBarEl.style.width = `${pct}%`;
    }

    if (this.chapterNavEl) {
      this.chapterNavEl.querySelectorAll('.chapter-pill').forEach((el) => {
        el.classList.toggle('is-active', el.dataset.roomId === cap.id);
      });
    }

    if (this.roomCtaRowEl) {
      this.roomCtaRowEl.innerHTML = '';
      if (cap.tipo === 'capa') {
        const enterBtn = document.createElement('button');
        enterBtn.type = 'button';
        enterBtn.className = 'hud-btn hud-btn--accent';
        enterBtn.textContent = 'Entrar na exposição →';
        enterBtn.addEventListener('click', () => this.navigateToRoom('sobre'));
        this.roomCtaRowEl.appendChild(enterBtn);
      } else if (cap.tipo === 'galeria' && cap.fotos?.length) {
        const openGridBtn = document.createElement('button');
        openGridBtn.type = 'button';
        openGridBtn.className = 'hud-btn hud-btn--accent';
        openGridBtn.textContent = `Ver primeira foto (${cap.fotos.length} obras)`;
        openGridBtn.addEventListener('click', () => this.openPhotoLightbox(cap.fotos, 0));
        this.roomCtaRowEl.appendChild(openGridBtn);
      } else if (cap.tipo === 'videos' && cap.videos?.length) {
        const watchBtn = document.createElement('button');
        watchBtn.type = 'button';
        watchBtn.className = 'hud-btn hud-btn--accent';
        watchBtn.textContent = `Assistir vídeos (${cap.videos.length})`;
        watchBtn.addEventListener('click', () => this.openVideoModal(cap.videos[0]));
        this.roomCtaRowEl.appendChild(watchBtn);
      } else if (cap.tipo === 'contato') {
        const wa = document.createElement('a');
        wa.href = this.perfil.contatos.whatsappUrl;
        wa.target = '_blank';
        wa.rel = 'noopener noreferrer';
        wa.className = 'hud-btn hud-btn--accent';
        wa.textContent = 'Chamar no WhatsApp';
        this.roomCtaRowEl.appendChild(wa);

        const ig = document.createElement('a');
        ig.href = this.perfil.contatos.instagramUrl;
        ig.target = '_blank';
        ig.rel = 'noopener noreferrer';
        ig.className = 'hud-btn';
        ig.textContent = this.perfil.contatos.instagramHandle;
        this.roomCtaRowEl.appendChild(ig);
      }

      const hint = document.createElement('span');
      hint.className = 'hint-controls';
      hint.textContent = 'Role, use ↑↓ ou clique nos quadros';
      this.roomCtaRowEl.appendChild(hint);
    }
  }

  handleSceneSelection(userData) {
    if (!userData) return;
    if (userData.kind === 'contact') {
      window.open(this.perfil.contatos.whatsappUrl, '_blank', 'noopener,noreferrer');
      return;
    }
    if (userData.kind === 'video') {
      this.openVideoModal(userData.item);
      return;
    }
    const cap = this.capitulos.find((c) => c.id === userData.roomId);
    if (cap?.fotos?.length) {
      const idx = Math.max(0, cap.fotos.findIndex((f) => f.id === userData.item.id));
      this.openPhotoLightbox(cap.fotos, idx);
    } else if (userData.item) {
      this.openPhotoLightbox([userData.item], 0);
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
    if (this.lightboxCaptionEl) {
      this.lightboxCaptionEl.textContent = item.legenda || item.titulo || '';
    }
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

  _bindNavigationEvents() {
    window.addEventListener(
      'wheel',
      (e) => {
        if (this.isFallbackMode || !this.scene) return;
        if (!this.lightboxEl.hidden || !this.videoModalEl.hidden) return;
        e.preventDefault();
        this.scene.nudgeProgress(e.deltaY * 0.00038);
      },
      { passive: false }
    );

    let touchStartY = 0;
    let isDragging = false;
    const canvas = document.getElementById('webgl-canvas');

    canvas?.addEventListener('pointerdown', (e) => {
      if (this.isFallbackMode || !this.scene) return;
      isDragging = true;
      touchStartY = e.clientY;
    });

    window.addEventListener('pointermove', (e) => {
      if (!isDragging || this.isFallbackMode || !this.scene) return;
      const dy = touchStartY - e.clientY;
      touchStartY = e.clientY;
      this.scene.nudgeProgress(dy * 0.00085);
    });

    window.addEventListener('pointerup', () => {
      isDragging = false;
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
      if (this.isFallbackMode || !this.scene) return;

      if (['ArrowDown', 'ArrowRight', 'PageDown'].includes(e.key)) {
        e.preventDefault();
        this.scene.nudgeProgress(0.035);
      } else if (['ArrowUp', 'ArrowLeft', 'PageUp'].includes(e.key)) {
        e.preventDefault();
        this.scene.nudgeProgress(-0.035);
      } else if (e.key === 'Home') {
        e.preventDefault();
        this.navigateToRoom('capa');
      } else if (e.key === 'End') {
        e.preventDefault();
        this.navigateToRoom('contato');
      }
    });

    this.toggleModeBtn?.addEventListener('click', () => {
      this.setFallbackMode(!this.isFallbackMode);
    });

    this.toggleLowBtn?.addEventListener('click', () => {
      if (!this.scene) return;
      const next = !this.scene.modoLeve;
      this.scene.setLowMode(next);
      this.toggleLowBtn.textContent = next ? 'Modo Leve: Ativo' : 'Modo Leve';
      this.toggleLowBtn.setAttribute('aria-pressed', String(next));
    });
  }

  setFallbackMode(enabled) {
    this.isFallbackMode = Boolean(enabled);
    document.body.classList.toggle('mode-fallback', this.isFallbackMode);
    document.body.classList.toggle('mode-3d', !this.isFallbackMode);
    const canvas = document.getElementById('webgl-canvas');
    const overlay = document.getElementById('room-overlay');
    if (canvas) canvas.style.display = this.isFallbackMode ? 'none' : 'block';
    if (overlay) overlay.style.display = this.isFallbackMode ? 'none' : 'block';
    if (this.toggleModeBtn) {
      this.toggleModeBtn.textContent = this.isFallbackMode ? 'Entrar na Galeria 3D' : 'Modo Lista 2D';
    }
  }

  _bindHashRouting() {
    const goHash = () => {
      const id = window.location.hash.replace('#', '').trim();
      if (id) this.navigateToRoom(id);
    };
    window.addEventListener('hashchange', goHash);
    if (window.location.hash) {
      setTimeout(goHash, 300);
    }
  }

  _renderSemanticFallback() {
    if (!this.semanticGalleryEl) return;
    const sections = this.capitulos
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
              <p class="room-kicker">${cap.ordem} • ${cap.subtitulo}</p>
              <h2 class="room-title">${cap.titulo}</h2>
              <p class="room-desc">${cap.descricao}</p>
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
            <p class="room-kicker">${cap.ordem} • ${cap.subtitulo}</p>
            <h2 class="room-title">${cap.titulo}</h2>
            <p class="room-desc">${cap.descricao}</p>
            <div class="fallback-grid">${vCards}</div>
          </section>`;
      })
      .join('');

    const container = document.getElementById('semantic-dynamic-sections');
    if (container) {
      container.innerHTML = sections;
      container.querySelectorAll('[data-cap]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const cap = this.capitulos.find((c) => c.id === btn.dataset.cap);
          const idx = Number(btn.dataset.idx || 0);
          if (cap?.fotos) this.openPhotoLightbox(cap.fotos, idx);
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
}
