/* ==========================================================================
   Ncrypt Ventures — Motion, Interaction & UI Engine
   ========================================================================== */

(function () {
  'use strict';

  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* 1. Sticky Header & Scroll Progress Bar */
  const header = document.querySelector('.site-header');
  const progressBar = document.querySelector('.scroll-progress__bar');

  function handleScroll() {
    const scrollY = window.scrollY || window.pageYOffset;
    if (header) {
      header.classList.toggle('is-scrolled', scrollY > 24);
    }
    if (progressBar) {
      const docHeight = document.documentElement.scrollHeight - window.innerHeight;
      const pct = docHeight > 0 ? Math.min(100, Math.max(0, (scrollY / docHeight) * 100)) : 0;
      progressBar.style.width = pct + '%';
    }
  }
  window.addEventListener('scroll', handleScroll, { passive: true });
  handleScroll();

  /* 2. Mobile Navigation Drawer */
  const navToggle = document.querySelector('.nav-toggle');
  const mobileDrawer = document.querySelector('.mobile-drawer');

  function setDrawerOpen(open) {
    if (!navToggle || !mobileDrawer) return;
    navToggle.setAttribute('aria-expanded', String(open));
    mobileDrawer.classList.toggle('is-open', open);
    mobileDrawer.setAttribute('aria-hidden', String(!open));
    document.body.style.overflow = open ? 'hidden' : '';
  }

  if (navToggle && mobileDrawer) {
    navToggle.addEventListener('click', () => {
      const isOpen = navToggle.getAttribute('aria-expanded') === 'true';
      setDrawerOpen(!isOpen);
    });
    mobileDrawer.addEventListener('click', (e) => {
      if (e.target === mobileDrawer) setDrawerOpen(false);
    });
    mobileDrawer.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', () => setDrawerOpen(false));
    });
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') setDrawerOpen(false);
    });
  }

  /* 3. Scroll-Triggered Reveal Animations */
  const revealEls = document.querySelectorAll('[data-reveal]');
  if (revealEls.length) {
    if (prefersReducedMotion || !('IntersectionObserver' in window)) {
      revealEls.forEach((el) => el.classList.add('is-revealed'));
    } else {
      const revealObserver = new IntersectionObserver(
        (entries, obs) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              const delay = entry.target.getAttribute('data-reveal-delay');
              if (delay) {
                entry.target.style.transitionDelay = delay + 'ms';
              }
              entry.target.classList.add('is-revealed');
              obs.unobserve(entry.target);
            }
          });
        },
        { threshold: 0.12, rootMargin: '0px 0px -40px 0px' }
      );
      revealEls.forEach((el) => revealObserver.observe(el));
    }
  }

  /* 4. Animated Stat Counters */
  const counters = document.querySelectorAll('[data-counter]');
  if (counters.length) {
    const animateCounter = (el) => {
      const target = parseFloat(el.getAttribute('data-counter'));
      const suffix = el.getAttribute('data-suffix') || '';
      const decimals = parseInt(el.getAttribute('data-decimals') || '0', 10);

      if (prefersReducedMotion) {
        el.textContent = target.toFixed(decimals) + suffix;
        return;
      }

      const duration = 1600;
      const startTime = performance.now();

      function tick(now) {
        const elapsed = now - startTime;
        const progress = Math.min(1, elapsed / duration);
        const eased = 1 - Math.pow(1 - progress, 4);
        const current = target * eased;
        el.textContent = current.toFixed(decimals) + suffix;
        if (progress < 1) {
          requestAnimationFrame(tick);
        } else {
          el.textContent = target.toFixed(decimals) + suffix;
        }
      }
      requestAnimationFrame(tick);
    };

    if ('IntersectionObserver' in window) {
      const counterObserver = new IntersectionObserver(
        (entries, obs) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              animateCounter(entry.target);
              obs.unobserve(entry.target);
            }
          });
        },
        { threshold: 0.35 }
      );
      counters.forEach((c) => counterObserver.observe(c));
    } else {
      counters.forEach(animateCounter);
    }
  }

  /* 5. Interactive Card Spotlight Glow */
  if (!prefersReducedMotion && window.matchMedia('(pointer: fine)').matches) {
    document.querySelectorAll('.service-card').forEach((card) => {
      card.addEventListener('mousemove', (e) => {
        const rect = card.getBoundingClientRect();
        card.style.setProperty('--mx', e.clientX - rect.left + 'px');
        card.style.setProperty('--my', e.clientY - rect.top + 'px');
      });
    });

    /* Subtle Hero Visual Parallax */
    const heroVisual = document.querySelector('.hero__visual');
    if (heroVisual) {
      window.addEventListener(
        'mousemove',
        (e) => {
          const x = (e.clientX / window.innerWidth - 0.5) * 10;
          const y = (e.clientY / window.innerHeight - 0.5) * 10;
          heroVisual.style.transform = `translate3d(${x * -0.5}px, ${y * -0.5}px, 0)`;
        },
        { passive: true }
      );
    }
  }

  /* 6. FAQ Accordion */
  document.querySelectorAll('.faq-trigger').forEach((trigger) => {
    trigger.addEventListener('click', () => {
      const item = trigger.closest('.faq-item');
      const isOpen = item.classList.contains('is-open');

      document.querySelectorAll('.faq-item.is-open').forEach((openItem) => {
        openItem.classList.remove('is-open');
        const btn = openItem.querySelector('.faq-trigger');
        if (btn) btn.setAttribute('aria-expanded', 'false');
      });

      if (!isOpen) {
        item.classList.add('is-open');
        trigger.setAttribute('aria-expanded', 'true');
      }
    });
  });

  /* 7. Legal Page TOC Scrollspy */
  const tocLinks = document.querySelectorAll('.legal-toc__list a');
  const legalSections = document.querySelectorAll('.legal-section[id]');
  if (tocLinks.length && legalSections.length && 'IntersectionObserver' in window) {
    const tocObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const id = entry.target.getAttribute('id');
            tocLinks.forEach((link) => {
              link.classList.toggle('is-active', link.getAttribute('href') === '#' + id);
            });
          }
        });
      },
      { rootMargin: '-20% 0px -65% 0px' }
    );
    legalSections.forEach((sec) => tocObserver.observe(sec));
  }

  /* 8. Contact Form Validation, Service Pre-Select & Interactive Brief Submission */
  const contactForm = document.getElementById('ncrypt-contact-form');
  const formSuccess = document.getElementById('contact-form-success');

  if (contactForm && formSuccess) {
    const params = new URLSearchParams(window.location.search);
    const presetService = params.get('service');
    if (presetService) {
      const targetChip = contactForm.querySelector(`input[data-service-key="${presetService}"]`);
      if (targetChip) targetChip.checked = true;
    }

    const mailtoFallback = document.getElementById('mailto-fallback-link');
    const resetBtn = document.getElementById('reset-inquiry-btn');

    contactForm.addEventListener('submit', (e) => {
      e.preventDefault();

      let valid = true;
      const nameInput = contactForm.querySelector('#full-name');
      const emailInput = contactForm.querySelector('#work-email');
      const briefInput = contactForm.querySelector('#project-brief');
      const consentInput = contactForm.querySelector('#privacy-consent');

      const toggleErr = (input, errId, condition) => {
        const errEl = document.getElementById(errId);
        if (condition) {
          input.classList.remove('is-invalid');
          if (errEl) errEl.classList.remove('is-visible');
        } else {
          input.classList.add('is-invalid');
          if (errEl) errEl.classList.add('is-visible');
          valid = false;
        }
      };

      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      toggleErr(nameInput, 'err-name', nameInput.value.trim().length >= 2);
      toggleErr(emailInput, 'err-email', emailRegex.test(emailInput.value.trim()));
      toggleErr(briefInput, 'err-brief', briefInput.value.trim().length >= 20);
      toggleErr(consentInput, 'err-consent', consentInput.checked);

      if (!valid) {
        const firstInvalid = contactForm.querySelector('.is-invalid');
        if (firstInvalid) firstInvalid.focus();
        return;
      }

      const selectedServices = Array.from(
        contactForm.querySelectorAll('input[name="services"]:checked')
      ).map((cb) => cb.value);

      const companyVal = contactForm.querySelector('#company-name').value.trim() || 'Not specified';
      const budgetVal = contactForm.querySelector('#budget-range').value || 'To be discussed';

      const subject = encodeURIComponent(
        `New Agency Inquiry — ${nameInput.value.trim()} (${companyVal})`
      );
      const body = encodeURIComponent(
        `Name: ${nameInput.value.trim()}\n` +
          `Email: ${emailInput.value.trim()}\n` +
          `Organization: ${companyVal}\n` +
          `Services Requested: ${selectedServices.length ? selectedServices.join(', ') : 'General Consultation'}\n` +
          `Estimated Investment: ${budgetVal}\n\n` +
          `Project Brief:\n${briefInput.value.trim()}\n`
      );

      if (mailtoFallback) {
        mailtoFallback.setAttribute('href', `mailto:info@ncryptventures.website?subject=${subject}&body=${body}`);
      }

      contactForm.style.display = 'none';
      formSuccess.classList.add('is-visible');
      formSuccess.scrollIntoView({ behavior: prefersReducedMotion ? 'auto' : 'smooth', block: 'center' });
    });

    if (resetBtn) {
      resetBtn.addEventListener('click', () => {
        contactForm.reset();
        contactForm.style.display = 'block';
        formSuccess.classList.remove('is-visible');
      });
    }
  }
})();
