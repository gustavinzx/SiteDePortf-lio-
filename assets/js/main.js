document.addEventListener('DOMContentLoaded', () => {
  // 1. Mobile Menu Toggle
  const menuToggle = document.getElementById('menu-toggle');
  const mobileMenu = document.getElementById('mobile-menu');
  const menuIcon = document.getElementById('menu-icon');

  if (menuToggle && mobileMenu && menuIcon) {
    menuToggle.addEventListener('click', () => {
      const isHidden = mobileMenu.classList.contains('hidden');
      mobileMenu.classList.toggle('hidden');
      menuIcon.className = isHidden ? 'fa-solid fa-xmark text-lg' : 'fa-solid fa-bars text-lg';
      menuToggle.setAttribute('aria-expanded', String(isHidden));
    });

    mobileMenu.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', () => {
        mobileMenu.classList.add('hidden');
        menuIcon.className = 'fa-solid fa-bars text-lg';
        menuToggle.setAttribute('aria-expanded', 'false');
      });
    });
  }

  // 2. Interação com a Bonequinha 3D (acena ao clicar e alterna mensagem de boas-vindas)
  const canvas3d = document.getElementById('giovanna-3d-canvas');
  const speechBubble = document.getElementById('avatar-speech');
  const speeches = [
    'Oi! Tudo bem? Venha conhecer meu trabalho.',
    'Gire o modelo em 360 graus e explore o portfólio.',
    'Clique em "Fazer Tour Guiado" para eu te mostrar cada seção.',
    'Fotografia, Real Time, Retratos e Social Media.'
  ];
  let speechIndex = 0;

  if (canvas3d && speechBubble) {
    canvas3d.addEventListener('click', () => {
      speechIndex = (speechIndex + 1) % speeches.length;
      speechBubble.textContent = speeches[speechIndex];
    });
  }

  // 3. Tour Guiado Interativo
  const tourDock = document.getElementById('tour-dock');
  const tourText = document.getElementById('tour-dock-text');
  const tourStepBadge = document.getElementById('tour-step-badge');
  const tourStartBtn = document.getElementById('start-tour-btn');
  const tourStartHeroBtn = document.getElementById('hero-tour-btn');
  const tourNextBtn = document.getElementById('tour-next-btn');
  const tourPrevBtn = document.getElementById('tour-prev-btn');
  const tourCloseBtn = document.getElementById('tour-close-btn');
  const tourActionsIntro = document.getElementById('tour-actions-intro');
  const tourActionsNav = document.getElementById('tour-actions-nav');

  const tourSteps = [
    {
      targetId: 'trabalhos',
      badge: 'Passo 1 de 4',
      text: 'Aqui ficam os destaques: Showreel e Coberturas Real Time feitas ao vivo para Stories.'
    },
    {
      targetId: 'videos',
      badge: 'Passo 2 de 4',
      text: 'Nessa vitrine estão os Vídeos e Reels para redes sociais. Passe o mouse ou clique para assistir.'
    },
    {
      targetId: 'galerias',
      badge: 'Passo 3 de 4',
      text: 'Aqui você acessa todas as galerias de fotografia: Casamento, Retratos, Cultura e Eventos.'
    },
    {
      targetId: 'orcamento',
      badge: 'Passo 4 de 4',
      text: 'Gostou do trabalho? Monte seu orçamento rápido aqui e envie direto para o WhatsApp.'
    }
  ];

  let currentTourStep = -1;

  function clearTourHighlights() {
    document.querySelectorAll('.tour-highlight').forEach((el) => el.classList.remove('tour-highlight'));
  }

  function showTourStep(idx) {
    if (!tourDock || !tourText || !tourStepBadge) return;
    clearTourHighlights();

    if (idx < 0 || idx >= tourSteps.length) {
      tourDock.classList.add('hidden');
      currentTourStep = -1;
      return;
    }

    currentTourStep = idx;
    const step = tourSteps[idx];
    const target = document.getElementById(step.targetId);

    tourDock.classList.remove('hidden');
    if (tourActionsIntro) tourActionsIntro.classList.add('hidden');
    if (tourActionsNav) tourActionsNav.classList.remove('hidden');

    tourStepBadge.textContent = step.badge;
    tourText.textContent = step.text;

    if (tourNextBtn) {
      tourNextBtn.textContent = idx === tourSteps.length - 1 ? 'Concluir' : 'Próximo';
    }
    if (tourPrevBtn) {
      tourPrevBtn.disabled = idx === 0;
      tourPrevBtn.classList.toggle('opacity-40', idx === 0);
    }

    if (target) {
      target.classList.add('tour-highlight');
      target.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  }

  function startTour() {
    if (typeof window.triggerGiovannaWave === 'function') window.triggerGiovannaWave();
    showTourStep(0);
  }

  if (tourStartBtn) tourStartBtn.addEventListener('click', startTour);
  if (tourStartHeroBtn) tourStartHeroBtn.addEventListener('click', startTour);
  if (tourNextBtn) {
    tourNextBtn.addEventListener('click', () => {
      if (currentTourStep >= tourSteps.length - 1) {
        clearTourHighlights();
        if (tourDock) tourDock.classList.add('hidden');
      } else {
        showTourStep(currentTourStep + 1);
      }
    });
  }
  if (tourPrevBtn) {
    tourPrevBtn.addEventListener('click', () => {
      if (currentTourStep > 0) showTourStep(currentTourStep - 1);
    });
  }
  if (tourCloseBtn) {
    tourCloseBtn.addEventListener('click', () => {
      clearTourHighlights();
      if (tourDock) tourDock.classList.add('hidden');
    });
  }

  // 4. Filtros de Categoria do Portfólio
  const filterButtons = document.querySelectorAll('.filter-btn');
  const filterItems = document.querySelectorAll('[data-category]');

  filterButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      const target = btn.getAttribute('data-filter');
      filterButtons.forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');

      filterItems.forEach((item) => {
        const categories = (item.getAttribute('data-category') || '').split(' ');
        if (target === 'all' || categories.includes(target)) {
          item.classList.remove('hidden');
        } else {
          item.classList.add('hidden');
        }
      });
    });
  });

  // 5. Carrossel "Favoritos" com setas e curtida
  const favCarousel = document.getElementById('favorites-carousel');
  const favPrev = document.getElementById('fav-prev');
  const favNext = document.getElementById('fav-next');

  if (favCarousel && favPrev && favNext) {
    favPrev.addEventListener('click', () => {
      favCarousel.scrollBy({ left: -320, behavior: 'smooth' });
    });
    favNext.addEventListener('click', () => {
      favCarousel.scrollBy({ left: 320, behavior: 'smooth' });
    });
  }

  document.querySelectorAll('.like-btn').forEach((btn) => {
    const key = `gl_like_${btn.getAttribute('data-like-id')}`;
    const icon = btn.querySelector('i');
    if (localStorage.getItem(key) === '1' && icon) {
      icon.className = 'fa-solid fa-heart text-pink-400';
    }
    btn.addEventListener('click', (e) => {
      e.preventDefault();
      e.stopPropagation();
      const liked = localStorage.getItem(key) === '1';
      if (liked) {
        localStorage.removeItem(key);
        if (icon) icon.className = 'fa-regular fa-heart text-white/80';
      } else {
        localStorage.setItem(key, '1');
        if (icon) icon.className = 'fa-solid fa-heart text-pink-400 scale-125 transition-transform';
      }
    });
  });

  // 6. Modal Player de Vídeo com Próximo / Anterior
  const videoModal = document.getElementById('video-modal');
  const modalPlayer = document.getElementById('modal-video-player');
  const modalTitle = document.getElementById('modal-video-title');
  const modalCategory = document.getElementById('modal-video-category');
  const modalDesc = document.getElementById('modal-video-desc');
  const closeModalBtn = document.getElementById('close-video-modal');
  const prevVideoBtn = document.getElementById('modal-video-prev');
  const nextVideoBtn = document.getElementById('modal-video-next');

  const videoTriggers = Array.from(document.querySelectorAll('[data-video-src]'));
  let currentVideoIdx = -1;

  function loadVideoByIndex(idx) {
    if (!videoModal || !modalPlayer || videoTriggers.length === 0) return;
    currentVideoIdx = (idx + videoTriggers.length) % videoTriggers.length;
    const el = videoTriggers[currentVideoIdx];
    modalPlayer.src = el.getAttribute('data-video-src');
    if (modalTitle) modalTitle.textContent = el.getAttribute('data-video-title') || 'Vídeo';
    if (modalCategory) modalCategory.textContent = el.getAttribute('data-video-category') || 'Audiovisual';
    if (modalDesc) modalDesc.textContent = el.getAttribute('data-video-desc') || '';
    videoModal.classList.remove('hidden');
    videoModal.classList.add('flex');
    document.body.style.overflow = 'hidden';
    modalPlayer.play().catch(() => {});
  }

  function closeVideoModal() {
    if (!videoModal || !modalPlayer) return;
    modalPlayer.pause();
    modalPlayer.removeAttribute('src');
    modalPlayer.load();
    videoModal.classList.add('hidden');
    videoModal.classList.remove('flex');
    document.body.style.overflow = '';
  }

  videoTriggers.forEach((trigger, i) => {
    trigger.addEventListener('click', () => loadVideoByIndex(i));
  });

  if (prevVideoBtn) prevVideoBtn.addEventListener('click', () => loadVideoByIndex(currentVideoIdx - 1));
  if (nextVideoBtn) nextVideoBtn.addEventListener('click', () => loadVideoByIndex(currentVideoIdx + 1));
  if (closeModalBtn) closeModalBtn.addEventListener('click', closeVideoModal);

  if (videoModal) {
    videoModal.addEventListener('click', (e) => {
      if (e.target === videoModal) closeVideoModal();
    });
  }
  document.addEventListener('keydown', (e) => {
    if (!videoModal || videoModal.classList.contains('hidden')) return;
    if (e.key === 'Escape') closeVideoModal();
    if (e.key === 'ArrowRight') loadVideoByIndex(currentVideoIdx + 1);
    if (e.key === 'ArrowLeft') loadVideoByIndex(currentVideoIdx - 1);
  });

  // 7. Preview mudo ao passar o mouse nos cards de vídeo
  document.querySelectorAll('.video-hover-preview').forEach((video) => {
    const parent = video.closest('[data-video-src]');
    if (!parent) return;
    parent.addEventListener('mouseenter', () => {
      video.play().catch(() => {});
    });
    parent.addEventListener('mouseleave', () => {
      video.pause();
    });
  });

  // 8. Simulador de Orçamento Rápido -> WhatsApp
  const quoteForm = document.getElementById('quote-form');
  if (quoteForm) {
    quoteForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const service = document.getElementById('quote-service')?.value || 'Fotografia / Audiovisual';
      const name = document.getElementById('quote-name')?.value?.trim() || 'Visitante';
      const details = document.getElementById('quote-details')?.value?.trim() || '';
      const msg = `Oi Giovanna! Meu nome é ${name}. Vim pelo seu portfólio e gostaria de conversar sobre: *${service}*.${details ? `\nDetalhes: ${details}` : ''}`;
      window.open(`https://wa.me/5561994088137?text=${encodeURIComponent(msg)}`, '_blank');
    });
  }
});
