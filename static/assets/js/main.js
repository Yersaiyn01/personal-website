// Progressive enhancement only: every page works without this file.
(function () {
  'use strict';

  var LANGS = ['kk', 'ru', 'en'];
  var KEY = 'lang';
  var doc = document.documentElement;
  var body = document.body;
  doc.classList.add('js');

  function saveLang(code) {
    try { if (LANGS.indexOf(code) !== -1) localStorage.setItem(KEY, code); } catch (e) { /* storage blocked: ignore */ }
  }
  function loadLang() {
    try { return localStorage.getItem(KEY); } catch (e) { return null; }
  }

  // ----- Root page: go to the saved language, otherwise the browser language, otherwise English (FR-08).
  if (body.hasAttribute('data-root')) {
    var lang = loadLang();
    if (LANGS.indexOf(lang) === -1) {
      var prefs = navigator.languages && navigator.languages.length ? navigator.languages : [navigator.language || ''];
      lang = 'en';
      for (var i = 0; i < prefs.length; i++) {
        var code = String(prefs[i]).slice(0, 2).toLowerCase();
        if (LANGS.indexOf(code) !== -1) { lang = code; break; }
      }
    }
    location.replace(lang + '/index.html');
    return;
  }

  // ----- Remember the language of the page the visitor is reading (FR-08).
  if (body.dataset.lang) saveLang(body.dataset.lang);
  document.addEventListener('click', function (e) {
    var link = e.target.closest && e.target.closest('a[data-lang]');
    if (link) saveLang(link.getAttribute('data-lang'));
  });

  // ----- Mobile menu (FR-12).
  var header = document.querySelector('.site-header');
  var toggle = document.querySelector('.menu-toggle');
  if (header && toggle) {
    var label = toggle.querySelector('.visually-hidden');
    var setOpen = function (open) {
      header.classList.toggle('menu-open', open);
      toggle.setAttribute('aria-expanded', String(open));
      label.textContent = toggle.getAttribute(open ? 'data-close-label' : 'data-open-label');
    };
    toggle.addEventListener('click', function () {
      setOpen(toggle.getAttribute('aria-expanded') !== 'true');
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && toggle.getAttribute('aria-expanded') === 'true') {
        setOpen(false);
        toggle.focus();
      }
    });
  }

  // ----- Reveal cards that start below the fold (respects reduced motion via CSS).
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if ('IntersectionObserver' in window && !reduce) {
    var first = true;
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.remove('pending');
          io.unobserve(entry.target);
        } else if (first) {
          entry.target.classList.add('pending');
        }
      });
      first = false;
    }, { rootMargin: '0px 0px -40px 0px' });
    document.querySelectorAll('.reveal').forEach(function (el) { io.observe(el); });
  }

  // ----- Contact form validation and mailto hand-off (FR-09, AC-07, AC-08).
  var form = document.getElementById('contact-form');
  if (form) {
    // Native validation stays on without JS; with JS we show localized inline messages instead (R-6).
    form.noValidate = true;
    var status = form.querySelector('.form-status');
    var EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

    var showError = function (input, message) {
      var error = document.getElementById(input.id + '-error');
      if (message) {
        input.setAttribute('aria-invalid', 'true');
        error.textContent = message;
        error.hidden = false;
      } else {
        input.removeAttribute('aria-invalid');
        error.textContent = '';
        error.hidden = true;
      }
    };

    var check = function (input) {
      var value = input.value.trim();
      var message = '';
      if (input.id === 'name' && value.length < 1) message = form.dataset.msgName;
      if (input.id === 'email' && !EMAIL.test(value)) message = form.dataset.msgEmail;
      if (input.id === 'message' && value.length < 10) message = form.dataset.msgMessage;
      showError(input, message);
      return !message;
    };

    var fields = ['name', 'email', 'message'].map(function (id) { return document.getElementById(id); });

    fields.forEach(function (input) {
      input.addEventListener('blur', function () { if (input.value) check(input); });
      input.addEventListener('input', function () { if (input.getAttribute('aria-invalid')) check(input); });
    });

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var invalid = fields.filter(function (input) { return !check(input); });
      if (invalid.length) {
        status.textContent = form.dataset.msgSummary;
        invalid[0].focus();
        return;
      }
      var to = form.dataset.to;
      var text = fields[2].value.trim() + '\n\n— ' + fields[0].value.trim() + ' <' + fields[1].value.trim() + '>';
      if (!to) return; // no contact address configured: never claim the mail app is opening (R-1)
      status.textContent = form.dataset.msgReady;
      {
        window.location.href = 'mailto:' + encodeURIComponent(to).replace('%40', '@') +
          '?subject=' + encodeURIComponent(form.dataset.subject) +
          '&body=' + encodeURIComponent(text);
      }
    });
  }
})();
