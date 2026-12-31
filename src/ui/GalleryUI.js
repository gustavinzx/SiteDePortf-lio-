const TOTAL_SPREADS = 6;

const SPREAD_FOLIO_LABELS = [
  'Capa',
  '01 / 06 — Índice & Trajetória',
  '02 / 06 — Casamento',
  '03 / 06 — Retrato & Documentário',
  '04 / 06 — Red Bull & Meskla 2026',
  '05 / 06 — Cobertura Real Time & Vídeos',
  '06 / 06 — Contato',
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

const PAGE_KEY_TO_CAP = {
  s0f: 'sobre',
  s0b: 'casamento',
  s1f: 'casamento',
  s1b: 'retrato',
  s2f: 'intervencao',
  s2b: 'redbull',
  s3f: 'meskla',
  s3b: 'videos',
  s4f: 'videos',
  s4b: 'contato',
  s5f: 'contato',
};

const SPREAD_DEFAULT_CAP = ['sobre', 'sobre', 'casamento', 'retrato', 'redbull', 'videos', 'contato'];

export class GalleryUI {
  constructor({ capitulos, perfil, videos, scene, music }) {
    this.capitulos = capitulos;
    this.perfil = perfil;
    this.videos = videos;
    this.scene = scene;
    this.music = music;

    this.brandHomeBtn = document.getElementById('brand-home');
    this.hudChapterEl = document.getElementById('hud-chapter');
    this.spreadIndicatorEl = document.getElementById('spread-indicator');

    this.openBtn = document.getElementById('open-book');
    this.zoomBtn = document.getElementById('zoom-page');
    this.prevBtn = document.getElementById('prev-page');
    this.nextBtn = document.getElementById('next-page');
    this.flashEl = document.getElementById('flash');

    this.soundBtn = document.getElementById('sound-toggle');

    this.readerEl = document.getElementById('page-reader');
    this.readerKicker = document.getElementById('reader-kicker');
    this.readerTitle = document.getElementById('reader-title');
    this.readerSub = document.getElementById('reader-subtitle');
    this.readerBody = document.getElementById('reader-body');
    this.readerPageNum = document.getElementById('reader-page-num');
    this.readerClose = document.getElementById('reader-close');
    this.readerPrev = document.getElementById('reader-prev');
    this.readerNext = document.getElementById('reader-next');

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

    this.currentSpread = 0;
    this.readerCapIndex = 1;
    this.activeGalleryPhotos = [];
    this.activePhotoIndex = 0;
    this.isFallbackMode = !this.scene;
    this.lastFocusedEl = null;

    this.soundBtn?.addEventListener('click', () => {
      this.music?.toggle();
    });

    this._renderSemanticFallback();
    this._bindBookEvents();
    this._bindModalEvents();
    this._bindHashRouting();
    this.updateSpreadUI(0, false, 0);
  }

  triggerFlash() {
    if (!this.flashEl) return;
    this.flashEl.classList.remove('go');
    void this.flashEl.offsetWidth;
    this.flashEl.classList.add('go');
  }

  _playFoleyForTransition(prev, next) {
    if (prev === next) return;
    if ((prev === 0 && next > 0) || (prev > 0 && next === 0)) {
      this.music?.playBookOpen();
    } else {
      this.music?.playPageTurn();
    }
  }

  goToSpread(n, silent = false) {
    const next = Math.max(0, Math.min(TOTAL_SPREADS, n));
    if (this.currentSpread === next) return;
    if (this.scene) {
      this.scene.setSpread(next, false, silent);
    } else {
      this.updateSpreadUI(next, this.currentSpread === 0 && next > 0, silent);
    }
  }

  updateSpreadUI(s, shouldFlash = false, silent = false) {
    const prev = this.currentSpread;
    if (prev !== s && !silent) {
      this._playFoleyForTransition(prev, s);
    }
    if (shouldFlash || (prev === 0 && s > 0)) this.triggerFlash();
    this.currentSpread = s;

    if (this.hudChapterEl) {
      this.hudChapterEl.textContent = SPREAD_FOLIO_LABELS[s] || SPREAD_FOLIO_LABELS[0];
    }
    if (this.spreadIndicatorEl) {
      this.spreadIndicatorEl.hidden = s === 0;
      this.spreadIndicatorEl.textContent = `0${s} / 0${TOTAL_SPREADS}`;
    }

    if (this.openBtn) this.openBtn.hidden = s > 0;
    if (this.zoomBtn) this.zoomBtn.hidden = s === 0;
    if (this.prevBtn) {
      this.prevBtn.hidden = s === 0;
      this.prevBtn.disabled = false;
    }
    if (this.nextBtn) {
      this.nextBtn.hidden = s === 0;
      this.nextBtn.disabled = s >= TOTAL_SPREADS;
      this.nextBtn.textContent = s >= TOTAL_SPREADS ? 'Fim do livro' : 'Próxima →';
    }
  }

  _bindBookEvents() {
    this.brandHomeBtn?.addEventListener('click', () => this.goToSpread(0));
    this.openBtn?.addEventListener('click', () => this.goToSpread(1));
    this.zoomBtn?.addEventListener('click', () => {
      const capId = SPREAD_DEFAULT_CAP[this.currentSpread] || 'sobre';
      this.openPageReaderByCap(capId);
    });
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
      if (this.readerEl && !this.readerEl.hidden) {
        if (e.key === 'Escape') this.closePageReader();
        if (e.key === 'ArrowLeft') this.stepPageReader(-1);
        if (e.key === 'ArrowRight') this.stepPageReader(1);
        return;
      }
      if (this.isFallbackMode) return;
      if (e.key === 'ArrowRight') this.goToSpread(this.currentSpread === 0 ? 1 : this.currentSpread + 1);
      if (e.key === 'ArrowLeft') this.goToSpread(this.currentSpread - 1);
      if (e.key === 'Enter' && this.currentSpread === 0) this.goToSpread(1);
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
    this.music?.setDucked(true);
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
    this.music?.setDucked(false);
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

    this.readerClose?.addEventListener('click', () => this.closePageReader());
    this.readerPrev?.addEventListener('click', () => this.stepPageReader(-1));
    this.readerNext?.addEventListener('click', () => this.stepPageReader(1));
    this.readerEl?.addEventListener('click', (e) => {
      if (e.target === this.readerEl) this.closePageReader();
    });
  }

  openPageReaderByKey(pageKey) {
    const capId = PAGE_KEY_TO_CAP[pageKey] || 'sobre';
    this.openPageReaderByCap(capId);
  }

  openPageReaderByCap(capId) {
    const idx = Math.max(1, this.capitulos.findIndex((c) => c.id === capId));
    this.readerCapIndex = idx;
    this.lastFocusedEl = document.activeElement;
    this.music?.playPageTurn();
    this._renderPageReader();
    if (this.readerEl) {
      this.readerEl.hidden = false;
      this.readerClose?.focus();
    }
  }

  stepPageReader(delta) {
    const minIdx = 1;
    const maxIdx = this.capitulos.length - 1;
    const nextIdx = Math.max(minIdx, Math.min(maxIdx, this.readerCapIndex + delta));
    if (nextIdx === this.readerCapIndex) return;
    this.readerCapIndex = nextIdx;
    this.music?.playPageTurn();
    const cap = this.capitulos[this.readerCapIndex];
    if (cap && cap.id in HASH_TO_SPREAD) {
      this.goToSpread(HASH_TO_SPREAD[cap.id], true);
    }
    this._renderPageReader();
  }

  closePageReader() {
    if (!this.readerEl || this.readerEl.hidden) return;
    this.readerEl.hidden = true;
    this.lastFocusedEl?.focus?.();
  }

  _renderPageReader() {
    const cap = this.capitulos[this.readerCapIndex];
    if (!cap || !this.readerBody) return;

    this.readerKicker.textContent = `CAPÍTULO ${cap.ordem}`;
    this.readerTitle.textContent = cap.titulo;
    this.readerSub.textContent = cap.subtitulo;
    this.readerPageNum.textContent = `0${this.readerCapIndex} / 0${this.capitulos.length - 1}`;
    if (this.readerPrev) this.readerPrev.disabled = this.readerCapIndex <= 1;
    if (this.readerNext) this.readerNext.disabled = this.readerCapIndex >= this.capitulos.length - 1;

    this.readerBody.innerHTML = '';

    if (cap.tipo === 'sobre') {
      const wrap = document.createElement('div');
      wrap.className = 'reader-sobre-layout';
      wrap.innerHTML = `
        <img class="reader-sobre-img" src="${this.perfil.sobreFoto?.w1024 || this.perfil.sobreFoto?.w512}" alt="${this.perfil.sobreFoto?.alt || ''}" />
        <div>
          <p class="reader-text" style="margin-bottom:1rem;">${this.perfil.bioCurta}</p>
          <p class="reader-text" style="font-style:italic;color:var(--accent);">“${this.perfil.fraseDestaque}”</p>
          <ul class="structured-list">
            <li><span>Formação Técnica</span><strong>IFB — Áudio e Vídeo</strong></li>
            <li><span>Graduação</span><strong>UnB — Comunicação Social · Audiovisual</strong></li>
            <li><span>Empresa Júnior</span><strong>Pupila Audiovisual (UnB)</strong></li>
            <li><span>Base de Atuação</span><strong>Brasília, DF</strong></li>
          </ul>
        </div>
      `;
      this.readerBody.appendChild(wrap);
    } else if (cap.tipo === 'galeria' && cap.fotos?.length) {
      const desc = document.createElement('p');
      desc.className = 'reader-text';
      desc.textContent = `${cap.descricao} Série composta por ${cap.fotos.length} fotografias.`;
      const masonry = document.createElement('div');
      masonry.className = 'reader-masonry';
      cap.fotos.forEach((f, idx) => {
        const b = document.createElement('button');
        b.type = 'button';
        b.className = 'reader-photo-btn';
        b.setAttribute('aria-label', `Abrir fotografia ${idx + 1} de ${cap.titulo}`);
        b.innerHTML = `<img src="${f.w1024 || f.w512}" alt="${f.alt}" loading="lazy" />`;
        b.addEventListener('click', () => this.openPhotoLightbox(cap.fotos, idx));
        masonry.appendChild(b);
      });
      this.readerBody.append(desc, masonry);
    } else if (cap.tipo === 'videos' && cap.videos?.length) {
      const desc = document.createElement('p');
      desc.className = 'reader-text';
      desc.textContent = cap.descricao;
      const grid = document.createElement('div');
      grid.className = 'reader-video-grid';
      cap.videos.forEach((v) => {
        const b = document.createElement('button');
        b.type = 'button';
        b.className = 'reader-video-card';
        b.setAttribute('aria-label', `Reproduzir vídeo ${v.titulo}`);
        b.innerHTML = `
          <img src="${v.poster?.w1024 || v.poster?.w512 || ''}" alt="${v.titulo}" loading="lazy" />
          <div class="reader-video-overlay">
            <span class="reader-play-tag">Assistir ▶</span>
            <span style="font-size:0.85rem;line-height:1.3;">${v.titulo}</span>
          </div>
        `;
        b.addEventListener('click', () => this.openVideoModal(v));
        grid.appendChild(b);
      });
      this.readerBody.append(desc, grid);
    } else if (cap.tipo === 'contato') {
      const p = document.createElement('p');
      p.className = 'reader-text';
      p.textContent = 'Canais diretos para consulta de datas, propostas comerciais, ensaios e cobertura de eventos em Brasília-DF:';
      const table = document.createElement('div');
      table.className = 'contact-table';
      table.innerHTML = `
        <a href="${this.perfil.contatos.whatsappUrl}" target="_blank" rel="noopener noreferrer">
          <span>WhatsApp Direto</span>
          <strong>${this.perfil.contatos.whatsappNumero} ↗</strong>
        </a>
        <a href="${this.perfil.contatos.instagramUrl}" target="_blank" rel="noopener noreferrer">
          <span>Instagram</span>
          <strong>${this.perfil.contatos.instagramHandle} ↗</strong>
        </a>
        <a href="${this.perfil.contatos.linkedinUrl}" target="_blank" rel="noopener noreferrer">
          <span>LinkedIn</span>
          <strong>Giovanna Caridade ↗</strong>
        </a>
        <a href="mailto:${this.perfil.contatos.email}">
          <span>E-mail</span>
          <strong>${this.perfil.contatos.email}</strong>
        </a>
      `;
      this.readerBody.append(p, table);
    }
  }

  _bindHashRouting() {
    const goHash = () => {
      const id = window.location.hash.replace('#', '').trim();
      if (!id) return;
      if (this.isFallbackMode) {
        document.getElementById(`sec-${id}`)?.scrollIntoView({ behavior: 'smooth' });
      } else if (id in HASH_TO_SPREAD) {
        this.goToSpread(HASH_TO_SPREAD[id], true);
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
              <p class="reader-kicker">CAPÍTULO ${cap.ordem}</p>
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
            <p class="reader-kicker">CAPÍTULO ${cap.ordem}</p>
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
