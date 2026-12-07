(() => {
  'use strict';

  const body = document.body;
  const header = document.querySelector('[data-header]');
  const menu = document.querySelector('[data-mobile-menu]');
  const overlay = document.querySelector('[data-menu-overlay]');
  const toggle = document.querySelector('[data-menu-toggle]');
  const closeButton = document.querySelector('[data-menu-close]');
  let previousFocus = null;

  const focusableSelector = 'summary,a[href],button:not([disabled]),input:not([disabled]),select:not([disabled]),textarea:not([disabled]),[tabindex]:not([tabindex="-1"])';
  const sections = [...document.querySelectorAll('[data-nav-section]')];
  const desktopNav = document.querySelector('.desktop-nav');
  const desktopBreakpoint = window.matchMedia('(min-width: 1121px)');

  function setMenu(open, restoreFocus = true) {
    if (!menu || !overlay || !toggle) return;
    if (open) previousFocus = document.activeElement;
    menu.classList.toggle('open', open);
    overlay.classList.toggle('open', open);
    body.classList.toggle('menu-open', open);
    menu.inert = !open;
    menu.setAttribute('aria-hidden', String(!open));
    toggle.setAttribute('aria-expanded', String(open));
    toggle.setAttribute('aria-label', open ? (toggle.dataset.closeLabel || 'Cerrar menú') : (toggle.dataset.openLabel || 'Abrir menú'));
    if (open) {
      closeButton?.focus();
    } else {
      menu.querySelectorAll('details[open]').forEach(section => { section.open = false; });
      if (restoreFocus && previousFocus instanceof HTMLElement) previousFocus.focus({preventScroll:true});
      previousFocus = null;
    }
  }

  sections.forEach(section => {
    section.addEventListener('toggle', () => {
      if (!section.open) return;
      sections.filter(other => other !== section && other.closest('nav') === section.closest('nav'))
        .forEach(other => { other.open = false; });
    });
  });

  function closeDesktop() {
    desktopNav?.querySelectorAll('details[open]').forEach(section => { section.open = false; });
  }
  document.addEventListener('click', event => {
    if (!desktopNav?.contains(event.target) || event.target.closest('a')) closeDesktop();
  });
  desktopNav?.addEventListener('focusout', event => {
    if (event.relatedTarget && !desktopNav.contains(event.relatedTarget)) closeDesktop();
  });
  desktopBreakpoint.addEventListener('change', () => {
    if (menu?.classList.contains('open')) setMenu(false, false);
    closeDesktop();
  });

  toggle?.addEventListener('click', () => setMenu(toggle.getAttribute('aria-expanded') !== 'true'));
  closeButton?.addEventListener('click', () => setMenu(false));
  overlay?.addEventListener('click', () => setMenu(false));
  menu?.querySelectorAll('a').forEach(link => link.addEventListener('click', () => setMenu(false, false)));

  document.addEventListener('keydown', event => {
    const menuOpen = menu?.classList.contains('open');
    if (event.key === 'Escape') {
      if (menuOpen) { event.preventDefault(); setMenu(false); return; }
      const section = desktopNav?.querySelector('details[open]');
      if (section) { section.open = false; section.querySelector('summary')?.focus(); }
      return;
    }
    if (event.key !== 'Tab' || !menuOpen) return;
    const focusable = [...menu.querySelectorAll(focusableSelector)].filter(el => el.getClientRects().length && getComputedStyle(el).visibility === 'visible');
    if (!focusable.length) return;
    const [first, last] = [focusable[0], focusable.at(-1)];
    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault(); last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault(); first.focus();
    }
  });

  const backTop = document.querySelector('[data-back-top]');
  const onScroll = () => {
    header?.classList.toggle('scrolled', window.scrollY > 20);
    backTop?.classList.toggle('visible', window.scrollY > 700);
  };
  onScroll();
  window.addEventListener('scroll', onScroll, { passive: true });
  backTop?.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));

  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const revealElements = document.querySelectorAll('.reveal');
  if (reducedMotion || !('IntersectionObserver' in window)) {
    revealElements.forEach((element) => element.classList.add('visible'));
  } else {
    const observer = new IntersectionObserver((entries, instance) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('visible');
        instance.unobserve(entry.target);
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -36px' });
    revealElements.forEach((element) => observer.observe(element));
  }

  document.querySelectorAll('.faq-list').forEach((list) => {
    list.addEventListener('toggle', (event) => {
      const current = event.target;
      if (!(current instanceof HTMLDetailsElement) || !current.open) return;
      list.querySelectorAll('details[open]').forEach((item) => {
        if (item !== current) item.open = false;
      });
    }, true);
  });

  const track = (eventName, params = {}) => {
    if (typeof window.gtag === 'function') window.gtag('event', eventName, params);
  };

  document.querySelectorAll('[data-track]').forEach((element) => {
    element.addEventListener('click', () => track(element.dataset.track, {
      page_path: window.location.pathname,
      link_url: element.href || ''
    }));
  });

  const form = document.querySelector('[data-contact-form]');
  form?.addEventListener('submit', (event) => {
    event.preventDefault();
    const status = form.querySelector('.form-status');
    const english = document.documentElement.lang === 'en';
    if (!form.checkValidity()) {
      form.reportValidity();
      if (status) status.textContent = english ? 'Complete the required fields to continue.' : 'Completa los campos obligatorios para continuar.';
      return;
    }
    const data = new FormData(form);
    const text = (english ? [
      'Hi Edevis, I would like to discuss a web project.', '',
      `Name: ${data.get('name')}`, `Email: ${data.get('email')}`,
      `Country: ${data.get('country') || 'Not provided'}`, `Project: ${data.get('project')}`,
      `Details: ${data.get('message')}`
    ] : [
      'Hola Edevis, quiero conversar contigo sobre un proyecto.',
      '',
      `Nombre: ${data.get('name')}`,
      `Correo: ${data.get('email')}`,
      `País: ${data.get('country') || 'No indicado'}`,
      `Tipo de proyecto: ${data.get('project')}`,
      `Detalles: ${data.get('message')}`
    ]).join('\n');
    const number = form.dataset.whatsapp;
    track(english ? 'whatsapp_form_open' : 'generate_lead', { method: 'whatsapp_form', project_type: String(data.get('project')), page_path: location.pathname });
    if (status) status.textContent = english ? 'Opening WhatsApp with your project summary…' : 'Abriendo WhatsApp con el resumen de tu solicitud…';
    window.open(`https://wa.me/${number}?text=${encodeURIComponent(text)}`, '_blank', 'noopener,noreferrer');
  });

  document.querySelectorAll('[data-current-year]').forEach((item) => {
    item.textContent = String(new Date().getFullYear());
  });
})();
