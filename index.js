/* AIDIALOG landing — поведение страницы (vanilla JS, без зависимостей) */
(function () {
  'use strict';

  var doc = document;
  var $ = function (sel, root) { return (root || doc).querySelector(sel); };
  var $$ = function (sel, root) { return Array.prototype.slice.call((root || doc).querySelectorAll(sel)); };

  var CONTACT_EMAIL = 'a@aidialog.online';

  /* ---------- Год в подвале ---------- */
  var year = $('#year');
  if (year) { year.textContent = new Date().getFullYear(); }

  /* ---------- Тень шапки при прокрутке ---------- */
  var header = $('#header');
  function onScroll() {
    if (!header) return;
    var y = window.pageYOffset || doc.documentElement.scrollTop || 0;
    if (y > 8) { header.classList.add('is-scrolled'); } else { header.classList.remove('is-scrolled'); }
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* ---------- Мобильное меню ---------- */
  var burger = $('#burger');
  var nav = $('#nav');
  function setMenu(open) {
    if (!burger || !nav) return;
    burger.setAttribute('aria-expanded', open ? 'true' : 'false');
    burger.setAttribute('aria-label', open ? 'Закрыть меню' : 'Открыть меню');
    if (open) { nav.classList.add('is-open'); } else { nav.classList.remove('is-open'); }
  }
  if (burger && nav) {
    burger.addEventListener('click', function () {
      setMenu(burger.getAttribute('aria-expanded') !== 'true');
    });
    $$('a', nav).forEach(function (a) {
      a.addEventListener('click', function () { setMenu(false); });
    });
    doc.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' || e.keyCode === 27) { setMenu(false); }
    });
    window.addEventListener('resize', function () {
      if (window.innerWidth > 980) { setMenu(false); }
    });
  }

  /* ---------- Плавная прокрутка (для браузеров без scroll-behavior) ---------- */
  var smoothNative = 'scrollBehavior' in doc.documentElement.style;
  if (!smoothNative) {
    $$('a[href^="#"]').forEach(function (a) {
      a.addEventListener('click', function (e) {
        var id = a.getAttribute('href');
        if (id.length < 2) return;
        var target = $(id);
        if (!target) return;
        e.preventDefault();
        var top = target.getBoundingClientRect().top + (window.pageYOffset || 0) - 64;
        window.scrollTo(0, top);
      });
    });
  }

  /* ---------- Подсветка активного пункта меню ---------- */
  var navLinks = $$('.nav a[href^="#"]').filter(function (a) { return !a.classList.contains('btn'); });
  var sections = navLinks.map(function (a) { return $(a.getAttribute('href')); }).filter(Boolean);
  function markActive() {
    var pos = (window.pageYOffset || 0) + 120;
    var current = null;
    sections.forEach(function (s) { if (s.offsetTop <= pos) { current = s; } });
    navLinks.forEach(function (a) {
      var on = current && a.getAttribute('href') === '#' + current.id;
      if (on) { a.classList.add('is-active'); } else { a.classList.remove('is-active'); }
    });
  }
  window.addEventListener('scroll', markActive, { passive: true });
  markActive();

  /* ---------- Появление блоков при прокрутке ---------- */
  var reveals = $$('.reveal');
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) {
          en.target.classList.add('is-in');
          io.unobserve(en.target);
        }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
    reveals.forEach(function (el, i) {
      el.style.transitionDelay = ((i % 4) * 70) + 'ms';
      io.observe(el);
    });
  } else {
    reveals.forEach(function (el) { el.classList.add('is-in'); });
  }

  /* ---------- Фото: заглушка, если i.png не загрузилась ---------- */
  var img = $('#portrait');
  var photo = $('.photo');
  function noImg() { if (photo) { photo.classList.add('no-img'); } }
  if (img) {
    img.addEventListener('error', noImg);
    if (img.complete && img.naturalWidth === 0) { noImg(); }
  }

  /* ---------- Тост ---------- */
  var toast = $('#toast');
  var toastTimer = null;
  function showToast(text) {
    if (!toast) return;
    toast.textContent = text;
    toast.classList.add('is-show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { toast.classList.remove('is-show'); }, 2600);
  }

  /* ---------- Копирование (WhatsApp) ---------- */
  function fallbackCopy(text) {
    var ta = doc.createElement('textarea');
    ta.value = text;
    ta.setAttribute('readonly', '');
    ta.style.position = 'fixed';
    ta.style.top = '-1000px';
    doc.body.appendChild(ta);
    ta.select();
    var ok = false;
    try { ok = doc.execCommand('copy'); } catch (e) { ok = false; }
    doc.body.removeChild(ta);
    return ok;
  }
  $$('.copy').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var text = btn.getAttribute('data-copy') || '';
      var done = function (ok) {
        showToast(ok ? 'Скопировано: ' + text : 'Не удалось скопировать: ' + text);
      };
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).then(function () { done(true); }, function () { done(fallbackCopy(text)); });
      } else {
        done(fallbackCopy(text));
      }
    });
  });

  /* ---------- Форма: формирует письмо (mailto) ---------- */
  var form = $('#leadForm');
  if (form) {
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var name = form.elements['name'];
      var wrap = name ? name.parentNode : null;
      if (name && !name.value.replace(/\s+/g, '')) {
        if (wrap) { wrap.classList.add('is-error'); }
        name.focus();
        showToast('Укажите, как к вам обращаться');
        return;
      }
      if (wrap) { wrap.classList.remove('is-error'); }

      var topics = $$('input[name="topic"]:checked', form).map(function (c) { return c.value; });
      var lines = [
        'Имя: ' + name.value,
        'Организация: ' + (form.elements['org'].value || '—'),
        'Кто мы: ' + form.elements['type'].value,
        'Интересует: ' + (topics.length ? topics.join('; ') : '—'),
        '',
        'Задача и пожелания:',
        form.elements['msg'].value || '—'
      ];
      var subject = 'Запрос на ИИ-обучение с aidialog.online';
      var href = 'mailto:' + CONTACT_EMAIL +
        '?subject=' + encodeURIComponent(subject) +
        '&body=' + encodeURIComponent(lines.join('\r\n'));
      window.location.href = href;
      showToast('Открываю письмо…');
    });
    var nameField = form.elements['name'];
    if (nameField) {
      nameField.addEventListener('input', function () {
        if (nameField.parentNode) { nameField.parentNode.classList.remove('is-error'); }
      });
    }
  }
})();
