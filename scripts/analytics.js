// Google Analytics events. Names, emails, and messages are never sent, only which
// form, package, and page language were used.
(() => {
  'use strict';
  const language = document.documentElement.lang || 'en';
  const track = (name, params = {}) => {
    if (typeof window.gtag === 'function') window.gtag('event', name, { page_language: language, ...params });
  };
  window.addEventListener('twinlakes:inquiry-submitted', event => {
    track('generate_lead', { form_type: event.detail?.form || 'unknown', package_name: event.detail?.package || 'not_selected' });
  });
  document.addEventListener('click', event => {
    const pack = event.target.closest('a[data-package]');
    if (pack) track('select_package', { package_name: pack.dataset.package });
    const toggle = event.target.closest('.lang-toggle');
    if (toggle) track('language_switch', { to_language: toggle.hreflang });
  });
})();
