document.addEventListener('DOMContentLoaded', () => {
  const book = document.getElementById('book-3d');
  const sheets = Array.from(document.querySelectorAll('.sheet'));
  const prevBtn = document.getElementById('book-prev');
  const nextBtn = document.getElementById('book-next');
  const pageIndicator = document.getElementById('page-indicator');
  const bookmarkBtns = Array.from(document.querySelectorAll('[data-goto-sheet]'));
  const openCoverBtn = document.getElementById('open-book-btn');
  const closeBookBtn = document.getElementById('close-book-btn');

  let currentLocation = 0;
  const maxLocation = sheets.length;

  function pauseAllVideos() {
    document.querySelectorAll('#book-3d video').forEach((v) => v.pause());
  }

  function updateBookState() {
    pauseAllVideos();

    if (book) {
      book.classList.toggle('is-closed', currentLocation === 0);
    }

    sheets.forEach((sheet, index) => {
      if (index < currentLocation) {
        sheet.classList.add('flipped');
        sheet.style.zIndex = index + 1;
      } else {
        sheet.classList.remove('flipped');
        sheet.style.zIndex = sheets.length - index + 10;
      }
    });

    if (prevBtn) {
      prevBtn.disabled = currentLocation === 0;
      prevBtn.classList.toggle('opacity-40', currentLocation === 0);
    }
    if (nextBtn) {
      nextBtn.disabled = currentLocation === maxLocation;
      nextBtn.classList.toggle('opacity-40', currentLocation === maxLocation);
    }

    if (pageIndicator) {
      pageIndicator.textContent = currentLocation === 0
        ? 'Capa'
        : `Página ${currentLocation} de ${maxLocation}`;
    }

    bookmarkBtns.forEach((btn) => {
      const target = Number(btn.getAttribute('data-goto-sheet'));
      btn.classList.toggle('active', target === currentLocation);
    });
  }

  function goNext() {
    if (currentLocation < maxLocation) {
      currentLocation++;
      updateBookState();
    }
  }

  function goPrev() {
    if (currentLocation > 0) {
      currentLocation--;
      updateBookState();
    }
  }

  function goToSheet(target) {
    currentLocation = Math.max(0, Math.min(maxLocation, target));
    updateBookState();
  }

  if (nextBtn) nextBtn.addEventListener('click', goNext);
  if (prevBtn) prevBtn.addEventListener('click', goPrev);
  if (openCoverBtn) openCoverBtn.addEventListener('click', () => goToSheet(1));
  if (closeBookBtn) closeBookBtn.addEventListener('click', () => goToSheet(0));

  bookmarkBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const target = Number(btn.getAttribute('data-goto-sheet'));
      goToSheet(target);
    });
  });

  // Teclado
  document.addEventListener('keydown', (e) => {
    const lb = document.getElementById('book-lightbox');
    const drawer = document.getElementById('chapter-drawer');
    if (lb && !lb.classList.contains('hidden')) return;
    if (drawer && !drawer.classList.contains('hidden')) return;
    if (e.key === 'ArrowRight') goNext();
    if (e.key === 'ArrowLeft') goPrev();
  });

  // Swipe
  let touchStartX = 0;
  if (book) {
    book.addEventListener('touchstart', (e) => {
      touchStartX = e.changedTouches[0].screenX;
    }, { passive: true });
    book.addEventListener('touchend', (e) => {
      const diff = e.changedTouches[0].screenX - touchStartX;
      if (diff < -50) goNext();
      if (diff > 50) goPrev();
    }, { passive: true });
  }

  // ===== EXPLORADOR DE CAPÍTULO COMPLETO DENTRO DO LIVRO =====
  const chapterData = {
    casamento: {
      title: 'Casamento',
      subtitle: '21 Fotografias',
      files: [
        'assets/img/casamento/sem título-14.jpg',
        'assets/img/casamento/sem título (1).jpg',
        'assets/img/casamento/sem título-6.jpg',
        'assets/img/casamento/sem título-3.jpg',
        'assets/img/casamento/sem título-18.jpg',
        'assets/img/casamento/sem título-9.jpg',
        'assets/img/casamento/sem título-2.jpg',
        'assets/img/casamento/sem título-12.jpg',
        'assets/img/casamento/sem título-15.jpg',
        'assets/img/casamento/sem título-19.jpg',
        'assets/img/casamento/sem título-5.jpg',
        'assets/img/casamento/sem título-8.jpg',
        'assets/img/casamento/Primeiro export.jpg',
        'assets/img/casamento/sem título-2 (1).jpg',
        'assets/img/casamento/sem título-4.jpg',
        'assets/img/casamento/sem título-7.jpg',
        'assets/img/casamento/sem título-10.jpg',
        'assets/img/casamento/sem título-11.jpg',
        'assets/img/casamento/sem título-13.jpg',
        'assets/img/casamento/sem título-17.jpg',
        'assets/img/casamento/sem título.jpg'
      ]
    },
    retrato: {
      title: 'Retrato',
      subtitle: '7 Fotografias',
      files: [
        'assets/img/retrato/IMG_9002.jpg',
        'assets/img/retrato/IMG_9011.jpg',
        'assets/img/retrato/IMG_9032.jpg',
        'assets/img/retrato/retrato-destaque.jpg',
        'assets/img/retrato/IMG_9159.jpg',
        'assets/img/retrato/IMG_9162.jpg',
        'assets/img/retrato/IMG_9166.jpg'
      ]
    },
    intervencao: {
      title: 'Intervenção Cultural',
      subtitle: '17 Fotografias',
      files: [
        'assets/img/intervencao/IMG_8777.jpg',
        'assets/img/intervencao/IMG_8748.jpg',
        'assets/img/intervencao/IMG_8786.jpg',
        'assets/img/intervencao/IMG_8809.jpg',
        'assets/img/intervencao/IMG_8823.jpg',
        'assets/img/intervencao/IMG_9013.jpg',
        'assets/img/intervencao/sem título-4.jpg',
        'assets/img/intervencao/sem título-5.jpg',
        'assets/img/intervencao/sem título-6.jpg',
        'assets/img/intervencao/sem título-8.jpg',
        'assets/img/intervencao/sem título.jpg',
        'assets/img/intervencao/IMG_9032.jpg',
        'assets/img/intervencao/IMG_8795.jpg',
        'assets/img/intervencao/IMG_8830.jpg',
        'assets/img/intervencao/sem título-2.jpg',
        'assets/img/intervencao/sem título-3.jpg',
        'assets/img/intervencao/sem título-7.jpg'
      ]
    },
    redbull: {
      title: 'Red Bull UnB',
      subtitle: '6 Fotografias',
      files: [
        'assets/img/redbull/IMG_8366.jpg',
        'assets/img/redbull/Picsart_25-09-10_21-05-41-254.jpg',
        'assets/img/redbull/Picsart_25-09-10_21-23-10-784.jpg',
        'assets/img/redbull/Picsart_25-09-10_21-30-30-973.jpg',
        'assets/img/redbull/Picsart_25-09-10_22-03-46-168.jpg',
        'assets/img/redbull/Picsart_25-09-10_21-03-06-969.jpg'
      ]
    },
    meskla: {
      title: 'Meskla 2026',
      subtitle: '27 Fotografias',
      files: [
        'assets/img/meskla/IMG_5774-1.jpg',
        'assets/img/meskla/IMG_5775-2.jpg',
        'assets/img/meskla/IMG_5905-13.jpg',
        'assets/img/meskla/IMG_5912-14.jpg',
        'assets/img/meskla/IMG_5915-15.jpg',
        'assets/img/meskla/IMG_5916-16.jpg',
        'assets/img/meskla/IMG_5921-18.jpg',
        'assets/img/meskla/IMG_5922-19.jpg',
        'assets/img/meskla/IMG_5924-21.jpg',
        'assets/img/meskla/IMG_5933-22.jpg',
        'assets/img/meskla/IMG_5965-24.jpg',
        'assets/img/meskla/IMG_6011-31.jpg',
        'assets/img/meskla/IMG_6031-36.jpg',
        'assets/img/meskla/IMG_6033-37.jpg',
        'assets/img/meskla/IMG_6065-38.jpg',
        'assets/img/meskla/IMG_6098-39.jpg',
        'assets/img/meskla/IMG_6102-40.jpg',
        'assets/img/meskla/IMG_6118-41.jpg',
        'assets/img/meskla/IMG_6119-42.jpg',
        'assets/img/meskla/IMG_6121-43.jpg',
        'assets/img/meskla/IMG_6122-44.jpg',
        'assets/img/meskla/IMG_6123-45.jpg',
        'assets/img/meskla/IMG_5821-7.jpg',
        'assets/img/meskla/IMG_5856-8.jpg',
        'assets/img/meskla/IMG_5920-17.jpg',
        'assets/img/meskla/IMG_5923-20.jpg',
        'assets/img/meskla/IMG_5939-23.jpg'
      ]
    }
  };

  const drawer = document.getElementById('chapter-drawer');
  const drawerTitle = document.getElementById('drawer-title');
  const drawerSub = document.getElementById('drawer-sub');
  const drawerGrid = document.getElementById('drawer-grid');
  const drawerClose = document.getElementById('drawer-close');

  // ===== LIGHTBOX =====
  const lightbox = document.getElementById('book-lightbox');
  const lbImg = document.getElementById('lb-img');
  const lbCaption = document.getElementById('lb-caption');
  const lbClose = document.getElementById('lb-close');
  const lbPrev = document.getElementById('lb-prev');
  const lbNext = document.getElementById('lb-next');

  let activeGalleryList = [];
  let lbIndex = 0;

  function openLightbox(list, idx) {
    if (!lightbox || !lbImg || !list.length) return;
    activeGalleryList = list;
    lbIndex = (idx + list.length) % list.length;
    lbImg.src = list[lbIndex].src;
    lbImg.alt = list[lbIndex].alt || '';
    if (lbCaption) lbCaption.textContent = `${lbIndex + 1} / ${list.length} — ${list[lbIndex].alt || ''}`;
    lightbox.classList.remove('hidden');
    lightbox.classList.add('flex');
  }

  function closeLightbox() {
    if (!lightbox) return;
    lightbox.classList.add('hidden');
    lightbox.classList.remove('flex');
  }

  // Fotos clicáveis dentro das páginas do livro
  const bookImgs = Array.from(document.querySelectorAll('.book-photo img')).map((el) => ({
    src: el.src,
    alt: el.alt,
    el
  }));
  bookImgs.forEach((item, idx) => {
    item.el.addEventListener('click', (e) => {
      e.stopPropagation();
      openLightbox(bookImgs, idx);
    });
  });

  // Abrir capítulo completo dentro do livro (sem sair do site)
  document.querySelectorAll('[data-open-chapter]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const key = btn.getAttribute('data-open-chapter');
      const data = chapterData[key];
      if (!data || !drawer || !drawerGrid) return;
      if (drawerTitle) drawerTitle.textContent = data.title;
      if (drawerSub) drawerSub.textContent = data.subtitle;
      drawerGrid.innerHTML = '';

      const chapterList = data.files.map((src, i) => ({
        src,
        alt: `${data.title} — ${i + 1}`
      }));

      chapterList.forEach((item, idx) => {
        const card = document.createElement('div');
        card.className = 'book-photo w-full h-56 sm:h-64 bg-white/30';
        const img = document.createElement('img');
        img.src = item.src;
        img.alt = item.alt;
        img.loading = idx < 6 ? 'eager' : 'lazy';
        img.className = 'w-full h-full object-cover';
        img.addEventListener('click', () => openLightbox(chapterList, idx));
        card.appendChild(img);
        drawerGrid.appendChild(card);
      });

      drawer.classList.remove('hidden');
      drawer.classList.add('flex');
      document.body.style.overflow = 'hidden';
    });
  });

  function closeDrawer() {
    if (!drawer) return;
    drawer.classList.add('hidden');
    drawer.classList.remove('flex');
    document.body.style.overflow = '';
  }

  if (drawerClose) drawerClose.addEventListener('click', closeDrawer);
  if (drawer) {
    drawer.addEventListener('click', (e) => {
      if (e.target === drawer) closeDrawer();
    });
  }

  if (lbClose) lbClose.addEventListener('click', closeLightbox);
  if (lbPrev) lbPrev.addEventListener('click', () => openLightbox(activeGalleryList, lbIndex - 1));
  if (lbNext) lbNext.addEventListener('click', () => openLightbox(activeGalleryList, lbIndex + 1));
  if (lightbox) {
    lightbox.addEventListener('click', (e) => {
      if (e.target === lightbox) closeLightbox();
    });
  }
  document.addEventListener('keydown', (e) => {
    if (lightbox && !lightbox.classList.contains('hidden')) {
      if (e.key === 'Escape') closeLightbox();
      if (e.key === 'ArrowRight') openLightbox(activeGalleryList, lbIndex + 1);
      if (e.key === 'ArrowLeft') openLightbox(activeGalleryList, lbIndex - 1);
      return;
    }
    if (drawer && !drawer.classList.contains('hidden') && e.key === 'Escape') {
      closeDrawer();
    }
  });

  updateBookState();
});
