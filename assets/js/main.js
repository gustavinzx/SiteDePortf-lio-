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

  // 2. Parallax 3D na Bonequinha da Giovanna + Câmera Glass
  const heroStage = document.getElementById('hero-3d-stage');
  const mascotCard = document.getElementById('giovanna-mascot');
  const floatingCam = document.getElementById('floating-glass-cam');

  if (heroStage && mascotCard) {
    heroStage.addEventListener('mousemove', (e) => {
      const rect = heroStage.getBoundingClientRect();
      const x = (e.clientX - rect.left) / rect.width - 0.5;
      const y = (e.clientY - rect.top) / rect.height - 0.5;

      mascotCard.style.transform = `perspective(900px) rotateY(${x * 16}deg) rotateX(${-y * 12}deg) translate3d(${x * 10}px, ${y * 8}px, 0)`;
      if (floatingCam) {
        floatingCam.style.transform = `perspective(900px) rotateY(${-x * 22}deg) rotateX(${y * 16}deg) translate3d(${-x * 18}px, ${-y * 14}px, 0)`;
      }
    });

    heroStage.addEventListener('mouseleave', () => {
      mascotCard.style.transform = 'perspective(900px) rotateY(0deg) rotateX(0deg) translate3d(0,0,0)';
      if (floatingCam) {
        floatingCam.style.transform = 'perspective(900px) rotateY(0deg) rotateX(0deg) translate3d(0,0,0)';
      }
    });
  }

  // 3. Efeito de Flash + Corações ao clicar no Avatar 3D
  function triggerAvatarSparkle(clientX, clientY) {
    const flash = document.createElement('div');
    flash.className = 'camera-flash-overlay';
    document.body.appendChild(flash);
    setTimeout(() => flash.remove(), 550);

    const icons = ['💖', '✨', '📸', '💜'];
    for (let i = 0; i < 7; i++) {
      const p = document.createElement('span');
      p.className = 'pop-particle text-xl select-none';
      p.textContent = icons[i % icons.length];
      const offsetX = (Math.random() - 0.5) * 120;
      const offsetY = (Math.random() - 0.5) * 45;
      p.style.left = `${clientX + offsetX}px`;
      p.style.top = `${clientY + offsetY}px`;
      document.body.appendChild(p);
      setTimeout(() => p.remove(), 950);
    }
  }

  const avatarTrigger = document.getElementById('avatar-interactive-trigger');
  const speechBubble = document.getElementById('avatar-speech');
  const speeches = [
    'Oi! Tudo bem? Venha conhecer meu trabalho ✨',
    'Click! 📸 Câmera pronta para eternizar o seu momento!',
    'Quer fazer um tour rápido comigo pelo portfólio? 💜',
    'Fotografia, Real Time, Retratos & Social Media 🎀'
  ];
  let speechIndex = 0;

  if (avatarTrigger) {
    avatarTrigger.addEventListener('click', (e) => {
      triggerAvatarSparkle(e.clientX, e.clientY);
      if (speechBubble) {
        speechIndex = (speechIndex + 1) % speeches.length;
        speechBubble.textContent = speeches[speechIndex];
      }
    });
  }

  // 4. Tour Guiado Interativo com a Bonequinha 3D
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
      text: 'Aqui ficam meus destaques: Showreel e Coberturas Real Time feitas ao vivo para Stories! ⚡'
    },
    {
      targetId: 'videos',
      badge: 'Passo 2 de 4',
      text: 'Nessa vitrine estão meus Vídeos & Reels para redes sociais. Passe o mouse ou clique para assistir! 🎬'
    },
    {
      targetId: 'galerias',
      badge: 'Passo 3 de 4',
      text: 'Aqui você navega pelas minhas galerias de fotografia: Casamentos, Retratos, Cultura e Eventos! 📸'
    },
    {
      targetId: 'orcamento',
      badge: 'Passo 4 de 4',
      text: 'Gostou? Monte seu orçamento rápido aqui e já me chama direto no WhatsApp! 💖'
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
      tourNextBtn.textContent = idx === tourSteps.length - 1 ? 'Concluir ✨' : 'Próximo →';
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

  // 5. Tilt 3D nos Bento Cards (desktop)
  if (window.matchMedia('(pointer: fine)').matches) {
    document.querySelectorAll('.tilt-card').forEach((card) => {
      card.addEventListener('mousemove', (e) => {
        const rect = card.getBoundingClientRect();
        const x = (e.clientX - rect.left) / rect.width - 0.5;
        const y = (e.clientY - rect.top) / rect.height - 0.5;
        card.style.transform = `perspective(1000px) rotateX(${-y * 5}deg) rotateY(${x * 5}deg) translateY(-4px)`;
      });
      card.addEventListener('mouseleave', () => {
        card.style.transform = '';
      });
    });
  }

  // 6. Filtros de Categoria do Portfólio (Home)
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

  // 7. Carrossel MODOA ("Favoritos") com setas < > e botão de curtir ❤️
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
      icon.className = 'fa-solid fa-heart text-pink-500';
    }
    btn.addEventListener('click', (e) => {
      e.preventDefault();
      e.stopPropagation();
      const liked = localStorage.getItem(key) === '1';
      if (liked) {
        localStorage.removeItem(key);
        if (icon) icon.className = 'fa-regular fa-heart text-plum';
      } else {
        localStorage.setItem(key, '1');
        if (icon) icon.className = 'fa-solid fa-heart text-pink-500 scale-125 transition-transform';
      }
    });
  });

  // 8. Modal Player de Vídeo com Próximo / Anterior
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

  // 9. Preview mudo ao passar o mouse nos cards de vídeo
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

  // 10. Simulador de Orçamento Rápido -> WhatsApp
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
