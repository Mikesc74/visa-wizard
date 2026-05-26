/* visa-wizard · site scripts (nav, year, share) */
(function () {
  'use strict';

  // Set footer year automatically
  const yearEl = document.querySelector('[data-year]');
  if (yearEl) yearEl.textContent = String(new Date().getFullYear());

  // Mobile nav toggle
  const navToggle = document.getElementById('pbNavToggle');
  const drawer = document.getElementById('pbDrawer');
  const scrim = document.getElementById('pbScrim');
  if (navToggle && drawer) {
    const open = function () {
      document.body.classList.add('pb-nav-open');
      navToggle.setAttribute('aria-expanded', 'true');
      drawer.setAttribute('aria-hidden', 'false');
    };
    const close = function () {
      document.body.classList.remove('pb-nav-open');
      navToggle.setAttribute('aria-expanded', 'false');
      drawer.setAttribute('aria-hidden', 'true');
    };
    navToggle.addEventListener('click', function () {
      document.body.classList.contains('pb-nav-open') ? close() : open();
    });
    if (scrim) scrim.addEventListener('click', close);
    document.querySelectorAll('[data-pb-close]').forEach(function (el) {
      el.addEventListener('click', close);
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && document.body.classList.contains('pb-nav-open')) close();
    });
  }

  // Mark active nav item by URL match
  const here = location.pathname.replace(/\/$/, '');
  document.querySelectorAll('a[data-nav]').forEach(function (a) {
    const href = a.getAttribute('href').replace(/\/$/, '');
    if (href === here) a.classList.add('active');
  });

})();
