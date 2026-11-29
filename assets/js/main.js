/**
 * Sushil Kumar - Portfolio Interactions
 * Senior Full Stack Developer & GenAI Engineer
 */

document.addEventListener('DOMContentLoaded', () => {
  initSpotlight();
  initBannerCarousel();
  initScrollSpy();
  initSmoothScroll();
  initModals();
  initToast();
  initArchitectureTabs();
  initLegalModal();
});

/* 1. Cursor Radial Glow Spotlight */
function initSpotlight() {
  const spotlight = document.getElementById('spotlight');
  if (!spotlight) return;

  // Track cursor on desktop
  window.addEventListener('mousemove', (e) => {
    const x = e.clientX;
    const y = e.clientY;
    spotlight.style.background = `radial-gradient(600px at ${x}px ${y}px, rgba(29, 78, 216, 0.15), transparent 80%)`;
  });
}

/* 2. ScrollSpy Navigation Indicator */
function initScrollSpy() {
  const sections = Array.from(document.querySelectorAll('section[id]'));
  const navLinks = Array.from(document.querySelectorAll('.nav-link'));
  const topNavLinks = Array.from(document.querySelectorAll('.top-nav-link'));

  if (!sections.length || (!navLinks.length && !topNavLinks.length)) return;

  function updateActiveSection() {
    const scrollPosition = window.scrollY + 220;
    
    // Check if scrolled near the bottom (for skills section)
    if ((window.innerHeight + window.scrollY) >= document.body.offsetHeight - 80) {
      const lastSection = sections[sections.length - 1];
      if (lastSection) {
        setActiveNavLink(lastSection.id);
        return;
      }
    }

    let currentSectionId = sections[0].id;
    for (const section of sections) {
      const sectionTop = section.offsetTop;
      if (scrollPosition >= sectionTop) {
        currentSectionId = section.id;
      }
    }
    setActiveNavLink(currentSectionId);
  }

  window.addEventListener('scroll', updateActiveSection, { passive: true });
  window.addEventListener('resize', updateActiveSection);
  updateActiveSection();

  function setActiveNavLink(id) {
    // Update left sidebar nav links
    navLinks.forEach((link) => {
      const href = link.getAttribute('href');
      const indicator = link.querySelector('.nav-indicator');
      const text = link.querySelector('.nav-text');

      if (href === `#${id}`) {
        link.classList.add('active');
        if (indicator) {
          indicator.classList.remove('w-8', 'bg-slate-600');
          indicator.classList.add('w-16', 'bg-slate-200');
        }
        if (text) {
          text.classList.remove('text-slate-500');
          text.classList.add('text-slate-200');
        }
      } else {
        link.classList.remove('active');
        if (indicator) {
          indicator.classList.remove('w-16', 'bg-slate-200');
          indicator.classList.add('w-8', 'bg-slate-600');
        }
        if (text) {
          text.classList.remove('text-slate-200');
          text.classList.add('text-slate-500');
        }
      }
    });

    // Update top navbar links
    topNavLinks.forEach((topLink) => {
      const href = topLink.getAttribute('href');
      if (href === `#${id}`) {
        topLink.classList.add('text-teal-300', 'bg-slate-800/90', 'font-semibold', 'border', 'border-teal-500/20');
        topLink.classList.remove('text-slate-400');
        
        // Auto-center the active tab in mobile horizontal scrollbar
        if (window.innerWidth < 1024) {
          topLink.scrollIntoView({ behavior: 'smooth', inline: 'center', block: 'nearest' });
        }
      } else {
        topLink.classList.remove('text-teal-300', 'bg-slate-800/90', 'font-semibold', 'border', 'border-teal-500/20');
        topLink.classList.add('text-slate-400');
      }
    });
  }
}

/* 3. Smooth Direct Jump to exact section block */
function initSmoothScroll() {
  document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function(e) {
      const targetId = this.getAttribute('href');
      if (!targetId || targetId === '#') return;
      const targetEl = document.querySelector(targetId);
      if (targetEl) {
        e.preventDefault();
        const headerOffset = 75;
        const elementPosition = targetEl.getBoundingClientRect().top;
        const offsetPosition = elementPosition + window.pageYOffset - headerOffset;
        window.scrollTo({
          top: offsetPosition,
          behavior: 'smooth'
        });
      }
    });
  });
}

/* 3. Modals for Architecture Deep-Dive & Resume */
function initModals() {
  // Resume Modal
  const resumeModal = document.getElementById('resume-modal');
  const openResumeBtns = document.querySelectorAll('.open-resume-btn');
  const closeResumeBtns = document.querySelectorAll('.close-resume-btn');

  openResumeBtns.forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.preventDefault();
      if (resumeModal) {
        resumeModal.classList.remove('hidden');
        document.body.style.overflow = 'hidden';
      }
    });
  });

  closeResumeBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      if (resumeModal) {
        resumeModal.classList.add('hidden');
        document.body.style.overflow = '';
      }
    });
  });

  // Architecture Modal
  const archModal = document.getElementById('arch-modal');
  const openArchBtns = document.querySelectorAll('.open-arch-btn');
  const closeArchBtns = document.querySelectorAll('.close-arch-btn');

  openArchBtns.forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.preventDefault();
      if (archModal) {
        archModal.classList.remove('hidden');
        document.body.style.overflow = 'hidden';

        const targetTab = btn.getAttribute('data-tab-target') || 'tab-topology';
        const tabBtn = document.querySelector(`.arch-tab-btn[data-tab="${targetTab}"]`);
        if (tabBtn) tabBtn.click();
      }
    });
  });

  closeArchBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      if (archModal) {
        archModal.classList.add('hidden');
        document.body.style.overflow = '';
      }
    });
  });

  const gameModal = document.getElementById('game-modal');
  const legalModal = document.getElementById('legal-modal');

  // Close modals on clicking backdrop
  [resumeModal, archModal, gameModal, legalModal].forEach(modal => {
    if (!modal) return;
    modal.addEventListener('click', (e) => {
      if (e.target === modal) {
        modal.classList.add('hidden');
        document.body.style.overflow = '';
      }
    });
  });

  // Close modals on ESC key
  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      if (resumeModal && !resumeModal.classList.contains('hidden')) {
        resumeModal.classList.add('hidden');
        document.body.style.overflow = '';
      }
      if (archModal && !archModal.classList.contains('hidden')) {
        archModal.classList.add('hidden');
        document.body.style.overflow = '';
      }
      if (gameModal && !gameModal.classList.contains('hidden')) {
        gameModal.classList.add('hidden');
        document.body.style.overflow = '';
      }
      if (legalModal && !legalModal.classList.contains('hidden')) {
        legalModal.classList.add('hidden');
        document.body.style.overflow = '';
      }
    }
  });
}

/* 3.1 Razorpay Legal & Compliance Modal */
function initLegalModal() {
  const legalModal = document.getElementById('legal-modal');
  const openLegalBtns = document.querySelectorAll('.open-legal-btn');
  const closeLegalBtns = document.querySelectorAll('.close-legal-btn');
  const legalTabBtns = document.querySelectorAll('.legal-tab-btn');
  const legalTabPanes = document.querySelectorAll('.legal-tab-pane');

  if (!legalModal) return;

  function switchLegalTab(tabId) {
    legalTabBtns.forEach(btn => {
      if (btn.getAttribute('data-legal') === tabId) {
        btn.classList.add('border-teal-400', 'text-teal-300', 'font-semibold');
        btn.classList.remove('border-transparent', 'text-slate-400');
      } else {
        btn.classList.remove('border-teal-400', 'text-teal-300', 'font-semibold');
        btn.classList.add('border-transparent', 'text-slate-400');
      }
    });

    legalTabPanes.forEach(pane => {
      if (pane.id === tabId) {
        pane.classList.remove('hidden');
      } else {
        pane.classList.add('hidden');
      }
    });
  }

  openLegalBtns.forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.preventDefault();
      legalModal.classList.remove('hidden');
      document.body.style.overflow = 'hidden';

      const targetTab = btn.getAttribute('data-legal-tab') || 'legal-terms';
      switchLegalTab(targetTab);
    });
  });

  closeLegalBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      legalModal.classList.add('hidden');
      document.body.style.overflow = '';
    });
  });

  legalTabBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      const tabId = btn.getAttribute('data-legal');
      if (tabId) switchLegalTab(tabId);
    });
  });
}

/* 4. Architecture Deep Dive Tabs */
function initArchitectureTabs() {
  const tabBtns = document.querySelectorAll('.arch-tab-btn');
  const tabPanes = document.querySelectorAll('.arch-tab-pane');
  const modalTitle = document.getElementById('arch-modal-title');
  const modalSubtitle = document.getElementById('arch-modal-subtitle');

  const tabMeta = {
    'tab-topology': {
      badge: 'WEACE MICROSERVICES PLATFORM // V2.0 MONOREPO',
      title: 'WeAce Monorepo Microservices Platform',
    },
    'tab-calendar': {
      badge: 'CORE ALGORITHM // TIMEZONE RESILIENCE & DST HANDLING',
      title: 'Global Timezone & Calendar Slot Conflict Engine',
    },
    'tab-security': {
      badge: 'SECURITY & ACCESS CONTROL // ZERO-TRUST GATEWAY',
      title: 'AWS Cognito Auth, 11 Personas & 7-Stage Request Lifecycle',
    },
    'tab-resilience': {
      badge: 'PRODUCTION RESILIENCE // OBSERVABILITY & SELF-HEALING',
      title: 'Teams Webhook Backoffs, Crons & Payment Idempotency',
    },
    'tab-vpn': {
      badge: 'ZERO-TRACE PRIVACY // HIGH-ADVERSARY MESH ARCHITECTURE',
      title: 'Falcon VPN: 3-Hop Multi-Jurisdiction Cascade & WFP Kill Switch',
    }
  };

  tabBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      const targetId = btn.getAttribute('data-tab');

      tabBtns.forEach(b => {
        b.classList.remove('border-teal-300', 'text-teal-300', 'bg-teal-950/30');
        b.classList.add('border-transparent', 'text-slate-400');
      });

      btn.classList.add('border-teal-300', 'text-teal-300', 'bg-teal-950/30');
      btn.classList.remove('border-transparent', 'text-slate-400');

      tabPanes.forEach(pane => {
        if (pane.id === targetId) {
          pane.classList.remove('hidden');
        } else {
          pane.classList.add('hidden');
        }
      });

      // Dynamically update the modal header title and category badge
      if (tabMeta[targetId]) {
        if (modalTitle) modalTitle.textContent = tabMeta[targetId].title;
        if (modalSubtitle) modalSubtitle.textContent = tabMeta[targetId].badge;
      }
    });
  });
}

/* 5. Copy Toast Notification */
function initToast() {
  const toast = document.getElementById('toast');
  const copyButtons = document.querySelectorAll('[data-copy]');

  copyButtons.forEach(btn => {
    btn.addEventListener('click', () => {
      const textToCopy = btn.getAttribute('data-copy');
      if (!textToCopy) return;

      navigator.clipboard.writeText(textToCopy).then(() => {
        showToast(`Copied to clipboard: ${textToCopy}`);
      }).catch(() => {
        showToast('Failed to copy to clipboard');
      });
    });
  });

  function showToast(message) {
    if (!toast) return;
    toast.textContent = message;
    toast.classList.remove('opacity-0', 'pointer-events-none', 'translate-y-2');
    toast.classList.add('opacity-100', 'translate-y-0');

    setTimeout(() => {
      toast.classList.remove('opacity-100', 'translate-y-0');
      toast.classList.add('opacity-0', 'pointer-events-none', 'translate-y-2');
    }, 3000);
  }
}

/* 6. Technical Banner Carousel */
function initBannerCarousel() {
  const container = document.getElementById('banner-carousel');
  if (!container) return;

  const slides = Array.from(container.querySelectorAll('.carousel-slide'));
  const dots = Array.from(container.querySelectorAll('.carousel-dot'));
  const prevBtn = document.getElementById('carousel-prev');
  const nextBtn = document.getElementById('carousel-next');

  if (!slides.length) return;

  let currentIndex = 0;
  let timer = null;

  function goToSlide(index) {
    if (index < 0) index = slides.length - 1;
    if (index >= slides.length) index = 0;

    slides.forEach((slide, i) => {
      if (i === index) {
        slide.classList.add('active');
      } else {
        slide.classList.remove('active');
      }
    });

    dots.forEach((dot, i) => {
      if (i === index) {
        dot.classList.add('active');
        dot.classList.remove('bg-slate-700', 'bg-teal-400');
      } else {
        dot.classList.remove('active', 'bg-teal-400');
        dot.classList.add('bg-slate-700');
      }
    });

    currentIndex = index;
  }

  function nextSlide() {
    goToSlide(currentIndex + 1);
  }

  function prevSlide() {
    goToSlide(currentIndex - 1);
  }

  function startAutoplay() {
    stopAutoplay();
    timer = setInterval(nextSlide, 6000);
  }

  function stopAutoplay() {
    if (timer) clearInterval(timer);
  }

  if (nextBtn) nextBtn.addEventListener('click', () => { nextSlide(); startAutoplay(); });
  if (prevBtn) prevBtn.addEventListener('click', () => { prevSlide(); startAutoplay(); });

  dots.forEach((dot, i) => {
    dot.addEventListener('click', () => { goToSlide(i); startAutoplay(); });
  });

  container.addEventListener('mouseenter', stopAutoplay);
  container.addEventListener('mouseleave', startAutoplay);

  // Mobile swipe gestures
  let touchStartX = 0;
  let touchEndX = 0;
  container.addEventListener('touchstart', (e) => {
    touchStartX = e.changedTouches[0].screenX;
  }, { passive: true });

  container.addEventListener('touchend', (e) => {
    touchEndX = e.changedTouches[0].screenX;
    if (touchStartX - touchEndX > 50) {
      nextSlide();
      startAutoplay();
    } else if (touchEndX - touchStartX > 50) {
      prevSlide();
      startAutoplay();
    }
  }, { passive: true });

  startAutoplay();
}
