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

      mascotCard.style.transform = `perspective(900px) rotateY(${x * 16}deg) rotateX(${-y * 12}deg) translate3d(${x * 12}px, ${y * 10}px, 0)`;
      if (floatingCam) {
        floatingCam.style.transform = `perspective(900px) rotateY(${-x * 20}deg) rotateX(${y * 16}deg) translate3d(${-x * 18}px, ${-y * 14}px, 0)`;
      }
    });

    heroStage.addEventListener('mouseleave', () => {
      mascotCard.style.transform = 'perspective(900px) rotateY(0deg) rotateX(0deg) translate3d(0,0,0)';
      if (floatingCam) {
        floatingCam.style.transform = 'perspective(900px) rotateY(0deg) rotateX(0deg) translate3d(0,0,0)';
      }
    });
  }

  // 3. Interação ao clicar na Bonequinha 3D (Flash + Corações + Balão de Fala)
  const avatarTrigger = document.getElementById('avatar-interactive-trigger');
  const speechBubble = document.getElementById('avatar-speech');
  const speeches = [
    'Oi! Vamos eternizar o seu momento? ✨',
    'Click! 📸 Câmera pronta para o seu evento!',
    'Explore meus Reels e galerias aqui embaixo 💜',
    'Fotografia, Real Time & Social Media 🎀'
  ];
  let speechIndex = 0;

  if (avatarTrigger) {
    avatarTrigger.addEventListener('click', (e) => {
      // Flash suave
      const flash = document.createElement('div');
      flash.className = 'camera-flash-overlay';
      document.body.appendChild(flash);
      setTimeout(() => flash.remove(), 550);

      // Partículas de coração/brilho
      const icons = ['💖', '✨', '📸', '💜'];
      for (let i = 0; i < 6; i++) {
        const p = document.createElement('span');
        p.className = 'pop-particle text-xl select-none';
        p.textContent = icons[i % icons.length];
        const offsetX = (Math.random() - 0.5) * 110;
        const offsetY = (Math.random() - 0.5) * 40;
        p.style.left = `${e.clientX + offsetX}px`;
        p.style.top = `${e.clientY + offsetY}px`;
        document.body.appendChild(p);
        setTimeout(() => p.remove(), 950);
      }

      // Atualiza balão de fala
      if (speechBubble) {
        speechIndex = (speechIndex + 1) % speeches.length;
        speechBubble.textContent = speeches[speechIndex];
        speechBubble.classList.add('scale-105');
        setTimeout(() => speechBubble.classList.remove('scale-105'), 220);
      }
    });
  }

  // 4. Tilt 3D nos Bento Cards (desktop)
  if (window.matchMedia('(pointer: fine)').matches) {
    document.querySelectorAll('.tilt-card').forEach((card) => {
      card.addEventListener('mousemove', (e) => {
        const rect = card.getBoundingClientRect();
        const x = (e.clientX - rect.left) / rect.width - 0.5;
        const y = (e.clientY - rect.top) / rect.height - 0.5;
        card.style.transform = `perspective(1000px) rotateX(${-y * 6}deg) rotateY(${x * 6}deg) translateY(-4px)`;
      });
      card.addEventListener('mouseleave', () => {
        card.style.transform = '';
      });
    });
  }

  // 5. Filtros de Categoria do Portfólio (Home)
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

  // 6. Modal Player de Vídeo (Reels, Real Time & Vinheta)
  const videoModal = document.getElementById('video-modal');
  const modalPlayer = document.getElementById('modal-video-player');
  const modalTitle = document.getElementById('modal-video-title');
  const modalCategory = document.getElementById('modal-video-category');
  const modalDesc = document.getElementById('modal-video-desc');
  const closeModalBtn = document.getElementById('close-video-modal');

  function openVideoModal({ src, title, category, desc }) {
    if (!videoModal || !modalPlayer) return;
    modalPlayer.src = src;
    if (modalTitle) modalTitle.textContent = title || 'Vídeo';
    if (modalCategory) modalCategory.textContent = category || 'Audiovisual';
    if (modalDesc) modalDesc.textContent = desc || '';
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

  document.querySelectorAll('[data-video-src]').forEach((trigger) => {
    trigger.addEventListener('click', () => {
      openVideoModal({
        src: trigger.getAttribute('data-video-src'),
        title: trigger.getAttribute('data-video-title'),
        category: trigger.getAttribute('data-video-category'),
        desc: trigger.getAttribute('data-video-desc')
      });
    });
  });

  if (closeModalBtn) closeModalBtn.addEventListener('click', closeVideoModal);
  if (videoModal) {
    videoModal.addEventListener('click', (e) => {
      if (e.target === videoModal) closeVideoModal();
    });
  }
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && videoModal && !videoModal.classList.contains('hidden')) {
      closeVideoModal();
    }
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
});
