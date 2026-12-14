(() => {
  'use strict';

  const TOTAL_PAGES = 6;
  const MIN_FONT = 16;
  const MAX_FONT = 24;
  const DEFAULT_FONT = 18;

  const GALLERY_ITEMS = [
    {
      src: 'assets/images/moment-01.jpg',
      title: 'Tự Hào Tri Thức',
      desc: 'Anh Nguyễn Văn Diễn rạng rỡ trong lễ phục tốt nghiệp Trường Cao đẳng Y Dược & Kinh tế Công nghệ — biểu tượng của tinh thần học tập trọn đời.'
    },
    {
      src: 'assets/images/moment-02.jpg',
      title: 'Đại Biểu Chính — Cấp Bậc 4 Sao',
      desc: 'Anh Diễn đồng hành cùng Chương trình Khởi nghiệp Kinh doanh CareFor Việt Nam tại Vạn Phát Riverside, Thành phố Cần Thơ.'
    },
    {
      src: 'assets/images/moment-03.jpg',
      title: 'Hành Trình Vươn Mình',
      desc: 'Sự kiện Kick Off 11 “Hành Trình Vươn Mình — Chạm Đến Tương Lai” cùng Ban Lãnh đạo tại Trung tâm Hội nghị Claris Palace.'
    },
    {
      src: 'assets/images/moment-04.jpg',
      title: 'Đồng Lòng Chinh Phục',
      desc: 'Hội nghị lãnh đạo 3 Sao++ Care Love — Hành trình chinh phục cột mốc C15 & C20 với tinh thần gắn kết bền chặt.'
    },
    {
      src: 'assets/images/moment-05.jpg',
      title: 'Dấu Ấn Cộng Đồng',
      desc: 'Niềm tự hào tập thể Care For Việt Nam trong sự kiện Đại hội Hiệp hội toàn quốc nhiệm kỳ IV.'
    },
    {
      src: 'assets/images/moment-06.jpg',
      title: 'Tầm Nhìn & Nhận Thức',
      desc: '“Tầm nhìn đến đâu, con đường mở rộng đến đó. Nhận thức khác nhau, cuộc đời cũng khác nhau.”'
    },
    {
      src: 'assets/images/moment-07.jpg',
      title: 'Năng Lượng Tử Tế',
      desc: '“Thế giới này tràn đầy những người tốt. Nếu bạn không tìm thấy họ, hãy trở thành họ.”'
    }
  ];

  // DOM References
  const welcomeOverlay = document.getElementById('welcomeOverlay');
  const openGiftBtn = document.getElementById('openGiftBtn');
  const bgMusic = document.getElementById('bgMusic');
  const musicToggleBtn = document.getElementById('musicToggleBtn');
  const fontDecBtn = document.getElementById('fontDecBtn');
  const fontIncBtn = document.getElementById('fontIncBtn');
  const prevPageBtn = document.getElementById('prevPageBtn');
  const nextPageBtn = document.getElementById('nextPageBtn');
  const progressFill = document.getElementById('progressFill');
  const pageIndicatorText = document.getElementById('pageIndicatorText');
  const toastNotice = document.getElementById('toastNotice');

  const pages = Array.from(document.querySelectorAll('.loc-page'));
  const tabPills = Array.from(document.querySelectorAll('.tab-pill'));
  const dots = Array.from(document.querySelectorAll('.pager-dots .dot'));

  // Lightbox References
  const lightboxModal = document.getElementById('lightboxModal');
  const lightboxImg = document.getElementById('lightboxImg');
  const lightboxTitle = document.getElementById('lightboxTitle');
  const lightboxDesc = document.getElementById('lightboxDesc');
  const lightboxCounter = document.getElementById('lightboxCounter');
  const lightboxCloseBtn = document.getElementById('lightboxCloseBtn');
  const lightboxPrevBtn = document.getElementById('lightboxPrevBtn');
  const lightboxNextBtn = document.getElementById('lightboxNextBtn');

  let currentPage = 1;
  let currentLightboxIndex = 0;
  let toastTimer = null;
  let fadeTimer = null;

  /* -----------------------------------------------------------------------
     TOAST NOTIFICATION
     ----------------------------------------------------------------------- */
  function showToast(message) {
    if (!toastNotice) return;
    toastNotice.textContent = message;
    toastNotice.classList.add('is-visible');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toastNotice.classList.remove('is-visible');
    }, 2800);
  }

  /* -----------------------------------------------------------------------
     AUDIO ENGINE: "THỜI THANH NIÊN SÔI NỔI" (BẢN TIẾNG NGA GỐC)
     ----------------------------------------------------------------------- */
  function updateMusicUI(isPlaying) {
    if (!musicToggleBtn) return;
    musicToggleBtn.classList.toggle('is-playing', isPlaying);
    musicToggleBtn.setAttribute('aria-pressed', String(isPlaying));
  }

  function fadeAudioIn(targetVol = 0.78) {
    if (!bgMusic) return;
    clearInterval(fadeTimer);
    bgMusic.volume = 0.08;
    fadeTimer = setInterval(() => {
      if (bgMusic.paused) {
        clearInterval(fadeTimer);
        return;
      }
      const next = Math.min(targetVol, bgMusic.volume + 0.07);
      bgMusic.volume = next;
      if (next >= targetVol) clearInterval(fadeTimer);
    }, 90);
  }

  function startMusic(announce = false) {
    if (!bgMusic) return Promise.resolve(false);
    bgMusic.muted = false;
    const playPromise = bgMusic.play();
    if (playPromise && typeof playPromise.then === 'function') {
      return playPromise
        .then(() => {
          fadeAudioIn(0.78);
          updateMusicUI(true);
          if (announce) {
            showToast('Đang phát: Thời thanh niên sôi nổi (Tiếng Nga)');
          }
          return true;
        })
        .catch(() => {
          updateMusicUI(false);
          return false;
        });
    }
    updateMusicUI(!bgMusic.paused);
    return Promise.resolve(!bgMusic.paused);
  }

  function toggleMusic() {
    if (!bgMusic) return;
    if (bgMusic.paused) {
      startMusic(true);
    } else {
      clearInterval(fadeTimer);
      bgMusic.pause();
      updateMusicUI(false);
      showToast('Đã tạm dừng nhạc nền');
    }
  }

  if (musicToggleBtn) {
    musicToggleBtn.addEventListener('click', toggleMusic);
  }

  if (bgMusic) {
    bgMusic.addEventListener('play', () => updateMusicUI(true));
    bgMusic.addEventListener('pause', () => updateMusicUI(false));
  }

  /* -----------------------------------------------------------------------
     WELCOME OVERLAY (THIỆP MỞ ĐẦU)
     ----------------------------------------------------------------------- */
  if (openGiftBtn && welcomeOverlay) {
    openGiftBtn.addEventListener('click', () => {
      welcomeOverlay.classList.add('is-hidden');
      startMusic(true);
      setTimeout(() => {
        welcomeOverlay.setAttribute('aria-hidden', 'true');
      }, 900);
    });
  }

  /* -----------------------------------------------------------------------
     6 TRANG LỘC NAVIGATION (4D DIRECTIONAL TRANSITIONS)
     ----------------------------------------------------------------------- */
  function goToPage(targetPage) {
    const next = Math.max(1, Math.min(TOTAL_PAGES, Number(targetPage) || 1));
    if (next === currentPage) return;

    const isBackward = next < currentPage;
    currentPage = next;

    pages.forEach((sec) => {
      const pNum = Number(sec.dataset.page);
      sec.classList.remove('active', 'enter-backward');
      if (pNum === currentPage) {
        if (isBackward) sec.classList.add('enter-backward');
        // Force reflow so 4D animation plays cleanly every visit
        void sec.offsetWidth;
        sec.classList.add('active');
      }
    });

    tabPills.forEach((btn) => {
      const isAct = Number(btn.dataset.goto) === currentPage;
      btn.classList.toggle('active', isAct);
      if (isAct && window.innerWidth <= 767) {
        btn.scrollIntoView({ behavior: 'smooth', block: 'nearest', inline: 'center' });
      }
    });

    dots.forEach((dot) => {
      dot.classList.toggle('active', Number(dot.dataset.goto) === currentPage);
    });

    if (progressFill) {
      progressFill.style.width = `${(currentPage / TOTAL_PAGES) * 100}%`;
    }

    if (pageIndicatorText) {
      pageIndicatorText.textContent = `Trang 0${currentPage} / 0${TOTAL_PAGES}`;
    }

    if (prevPageBtn) prevPageBtn.disabled = currentPage === 1;
    if (nextPageBtn) nextPageBtn.disabled = currentPage === TOTAL_PAGES;

    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  document.querySelectorAll('[data-goto]').forEach((el) => {
    el.addEventListener('click', () => goToPage(el.dataset.goto));
  });

  if (prevPageBtn) {
    prevPageBtn.disabled = true;
    prevPageBtn.addEventListener('click', () => goToPage(currentPage - 1));
  }
  if (nextPageBtn) {
    nextPageBtn.addEventListener('click', () => goToPage(currentPage + 1));
  }

  // Keyboard Navigation
  document.addEventListener('keydown', (e) => {
    if (welcomeOverlay && !welcomeOverlay.classList.contains('is-hidden')) {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        openGiftBtn?.click();
      }
      return;
    }

    if (lightboxModal && !lightboxModal.hidden) {
      if (e.key === 'Escape') closeLightbox();
      if (e.key === 'ArrowRight') showLightbox(currentLightboxIndex + 1);
      if (e.key === 'ArrowLeft') showLightbox(currentLightboxIndex - 1);
      return;
    }

    if (e.key === 'ArrowRight') goToPage(currentPage + 1);
    if (e.key === 'ArrowLeft') goToPage(currentPage - 1);
  });

  // Touch Swipe Navigation on Mobile
  let touchStartX = 0;
  let touchStartY = 0;
  document.addEventListener('touchstart', (e) => {
    if (!e.touches || e.touches.length !== 1) return;
    touchStartX = e.touches[0].clientX;
    touchStartY = e.touches[0].clientY;
  }, { passive: true });

  document.addEventListener('touchend', (e) => {
    if (!e.changedTouches || e.changedTouches.length !== 1) return;
    if (welcomeOverlay && !welcomeOverlay.classList.contains('is-hidden')) return;
    if (lightboxModal && !lightboxModal.hidden) return;

    const dx = e.changedTouches[0].clientX - touchStartX;
    const dy = e.changedTouches[0].clientY - touchStartY;
    if (Math.abs(dx) > 65 && Math.abs(dx) > Math.abs(dy) * 1.4) {
      if (dx < 0) goToPage(currentPage + 1);
      else goToPage(currentPage - 1);
    }
  }, { passive: true });

  /* -----------------------------------------------------------------------
     ACCESSIBILITY: FONT SIZE STEPPER (A- / A+)
     ----------------------------------------------------------------------- */
  let currentFontSize = DEFAULT_FONT;
  try {
    const saved = Number(localStorage.getItem('anhdien_font_size'));
    if (saved >= MIN_FONT && saved <= MAX_FONT) currentFontSize = saved;
  } catch (_) {}

  function applyFontSize(size, notify = false) {
    currentFontSize = Math.max(MIN_FONT, Math.min(MAX_FONT, size));
    document.documentElement.style.setProperty('--base-font-size', `${currentFontSize}px`);
    try {
      localStorage.setItem('anhdien_font_size', String(currentFontSize));
    } catch (_) {}
    if (notify) showToast(`Cỡ chữ hiện tại: ${currentFontSize}px`);
  }

  applyFontSize(currentFontSize, false);
  if (fontDecBtn) fontDecBtn.addEventListener('click', () => applyFontSize(currentFontSize - 1, true));
  if (fontIncBtn) fontIncBtn.addEventListener('click', () => applyFontSize(currentFontSize + 1, true));

  /* -----------------------------------------------------------------------
     HD LIGHTBOX FOR GALLERY (PAGE 4)
     ----------------------------------------------------------------------- */
  function showLightbox(index) {
    if (!lightboxModal) return;
    const total = GALLERY_ITEMS.length;
    currentLightboxIndex = (index + total) % total;
    const item = GALLERY_ITEMS[currentLightboxIndex];
    lightboxImg.src = item.src;
    lightboxImg.alt = item.title;
    lightboxTitle.textContent = item.title;
    lightboxDesc.textContent = item.desc;
    lightboxCounter.textContent = `Khoảnh khắc 0${currentLightboxIndex + 1} / 0${total}`;
    lightboxModal.hidden = false;
    document.body.style.overflow = 'hidden';
  }

  function closeLightbox() {
    if (!lightboxModal) return;
    lightboxModal.hidden = true;
    document.body.style.overflow = '';
  }

  document.querySelectorAll('.gallery-card').forEach((card) => {
    const idx = Number(card.dataset.index) || 0;
    card.addEventListener('click', () => showLightbox(idx));
    card.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        showLightbox(idx);
      }
    });
  });

  if (lightboxCloseBtn) lightboxCloseBtn.addEventListener('click', closeLightbox);
  if (lightboxPrevBtn) lightboxPrevBtn.addEventListener('click', () => showLightbox(currentLightboxIndex - 1));
  if (lightboxNextBtn) lightboxNextBtn.addEventListener('click', () => showLightbox(currentLightboxIndex + 1));
  if (lightboxModal) {
    lightboxModal.addEventListener('click', (e) => {
      if (e.target && e.target.dataset && e.target.dataset.closeLightbox === 'true') {
        closeLightbox();
      }
    });
  }

  /* -----------------------------------------------------------------------
     COPY PHONE NUMBER (0902.65.2225)
     ----------------------------------------------------------------------- */
  function copyText(text) {
    if (navigator.clipboard && window.isSecureContext) {
      return navigator.clipboard.writeText(text);
    }
    return new Promise((resolve, reject) => {
      const ta = document.createElement('textarea');
      ta.value = text;
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      try {
        document.execCommand('copy');
        resolve();
      } catch (err) {
        reject(err);
      } finally {
        document.body.removeChild(ta);
      }
    });
  }

  document.querySelectorAll('.copy-phone-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      const phone = btn.dataset.phone || '0902.65.2225';
      copyText(phone)
        .then(() => showToast(`Đã sao chép số điện thoại: ${phone}`))
        .catch(() => showToast(`Số điện thoại: ${phone}`));
    });
  });

  /* -----------------------------------------------------------------------
     SUBTLE MOONLIT CHAMPAGNE PARTICLES (LOW CPU / PAUSES WHEN HIDDEN)
     ----------------------------------------------------------------------- */
  const canvas = document.getElementById('ambientCanvas');
  if (canvas && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    const ctx = canvas.getContext('2d');
    let particles = [];
    let rafId = null;

    function resize() {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
      const count = Math.min(26, Math.max(12, Math.floor(window.innerWidth / 55)));
      particles = Array.from({ length: count }, () => ({
        x: Math.random() * canvas.width,
        y: Math.random() * canvas.height,
        r: Math.random() * 1.9 + 0.7,
        vx: (Math.random() - 0.5) * 0.22,
        vy: -Math.random() * 0.28 - 0.08,
        a: Math.random() * 0.45 + 0.12
      }));
    }

    function draw() {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      for (const p of particles) {
        p.x += p.vx;
        p.y += p.vy;
        if (p.y < -8) { p.y = canvas.height + 8; p.x = Math.random() * canvas.width; }
        if (p.x < -8) p.x = canvas.width + 8;
        if (p.x > canvas.width + 8) p.x = -8;

        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(197, 155, 39, ${p.a})`;
        ctx.fill();
      }
      rafId = requestAnimationFrame(draw);
    }

    resize();
    draw();
    window.addEventListener('resize', resize);
    document.addEventListener('visibilitychange', () => {
      if (document.hidden && rafId) {
        cancelAnimationFrame(rafId);
        rafId = null;
      } else if (!document.hidden && !rafId) {
        draw();
      }
    });
  }
})();
