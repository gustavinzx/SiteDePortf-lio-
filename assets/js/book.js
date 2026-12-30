document.addEventListener('DOMContentLoaded', () => {
  const book = document.getElementById('book-3d');
  const sheets = Array.from(document.querySelectorAll('.sheet'));
  const prevBtn = document.getElementById('book-prev');
  const nextBtn = document.getElementById('book-next');
  const pageIndicator = document.getElementById('page-indicator');
  const bookmarkBtns = Array.from(document.querySelectorAll('[data-goto-sheet]'));
  const openCoverBtn = document.getElementById('open-book-btn');
  const closeBookBtn = document.getElementById('close-book-btn');

  let currentLocation = 0; // 0 = fechado na capa; N = última folha virada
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

  // Navegação por teclado (setas esquerda/direita)
  document.addEventListener('keydown', (e) => {
    const lb = document.getElementById('book-lightbox');
    if (lb && !lb.classList.contains('hidden')) return;
    if (e.key === 'ArrowRight') goNext();
    if (e.key === 'ArrowLeft') goPrev();
  });

  // Swipe no celular/tablet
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

  // Lightbox para todas as fotos clicáveis do livro
  const lightbox = document.getElementById('book-lightbox');
  const lbImg = document.getElementById('lb-img');
  const lbCaption = document.getElementById('lb-caption');
  const lbClose = document.getElementById('lb-close');
  const lbPrev = document.getElementById('lb-prev');
  const lbNext = document.getElementById('lb-next');
  const bookPhotos = Array.from(document.querySelectorAll('.book-photo img'));
  let lbIndex = 0;

  function openLightbox(idx) {
    if (!lightbox || !lbImg || bookPhotos.length === 0) return;
    lbIndex = (idx + bookPhotos.length) % bookPhotos.length;
    lbImg.src = bookPhotos[lbIndex].src;
    lbImg.alt = bookPhotos[lbIndex].alt;
    if (lbCaption) lbCaption.textContent = bookPhotos[lbIndex].alt || '';
    lightbox.classList.remove('hidden');
    lightbox.classList.add('flex');
  }

  function closeLightbox() {
    if (!lightbox) return;
    lightbox.classList.add('hidden');
    lightbox.classList.remove('flex');
  }

  bookPhotos.forEach((img, idx) => {
    img.addEventListener('click', (e) => {
      e.stopPropagation();
      openLightbox(idx);
    });
  });

  if (lbClose) lbClose.addEventListener('click', closeLightbox);
  if (lbPrev) lbPrev.addEventListener('click', () => openLightbox(lbIndex - 1));
  if (lbNext) lbNext.addEventListener('click', () => openLightbox(lbIndex + 1));
  if (lightbox) {
    lightbox.addEventListener('click', (e) => {
      if (e.target === lightbox) closeLightbox();
    });
  }
  document.addEventListener('keydown', (e) => {
    if (!lightbox || lightbox.classList.contains('hidden')) return;
    if (e.key === 'Escape') closeLightbox();
    if (e.key === 'ArrowRight') openLightbox(lbIndex + 1);
    if (e.key === 'ArrowLeft') openLightbox(lbIndex - 1);
  });

  updateBookState();
});
