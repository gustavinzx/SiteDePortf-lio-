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

  // 1b. Alternância suave entre a pose dando oizinho e segurando a câmera
  const poseWaving = document.getElementById('avatar-pose-waving');
  const poseCamera = document.getElementById('avatar-pose-camera');
  const poseToggle = document.getElementById('avatar-pose-toggle');

  if (poseWaving && poseCamera) {
    let showingWave = true;
    const swapPose = () => {
      showingWave = !showingWave;
      poseWaving.classList.toggle('opacity-100', showingWave);
      poseWaving.classList.toggle('opacity-0', !showingWave);
      poseCamera.classList.toggle('opacity-100', !showingWave);
      poseCamera.classList.toggle('opacity-0', showingWave);
    };
    setInterval(swapPose, 4000);
    if (poseToggle) poseToggle.addEventListener('click', swapPose);
  }

  // 2. Filtros de Vídeos (Todos / Real Time / Redes Sociais)
  const vfilterBtns = document.querySelectorAll('.vfilter-btn');
  const vItems = document.querySelectorAll('[data-vcat]');

  vfilterBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const target = btn.getAttribute('data-video-filter');
      vfilterBtns.forEach((b) => {
        b.classList.remove('active', 'bg-gradient-to-r', 'from-pink-500', 'to-purple-600', 'text-white');
        b.classList.add('text-[#4a355e]');
      });
      btn.classList.add('active', 'bg-gradient-to-r', 'from-pink-500', 'to-purple-600', 'text-white');
      btn.classList.remove('text-[#4a355e]');

      vItems.forEach((item) => {
        const cat = item.getAttribute('data-vcat');
        if (target === 'all' || cat === target) {
          item.classList.remove('hidden');
        } else {
          item.classList.add('hidden');
        }
      });
    });
  });

  // Inicializa botão ativo
  const initialActive = document.querySelector('.vfilter-btn.active');
  if (initialActive) {
    initialActive.classList.add('bg-gradient-to-r', 'from-pink-500', 'to-purple-600', 'text-white');
  }

  // 3. Modal Player de Vídeo com Próximo / Anterior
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

  // 4. Preview mudo ao passar o mouse nos cards de vídeo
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
