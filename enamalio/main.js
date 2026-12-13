/* Enamalio marketing site — nav, reveals, FAQ and odontogram demo */
(function () {
  'use strict';

  /* Sticky header shadow */
  var header = document.querySelector('.site-header');
  var onScroll = function () {
    if (header) header.classList.toggle('scrolled', window.scrollY > 8);
  };
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* Mobile navigation */
  var navToggle = document.getElementById('navToggle');
  var navLinks = document.getElementById('navLinks');

  function closeNav() {
    if (!navLinks || !navToggle) return;
    navLinks.classList.remove('open');
    navToggle.setAttribute('aria-expanded', 'false');
    navToggle.setAttribute('aria-label', 'Open menu');
  }

  if (navToggle && navLinks) {
    navToggle.addEventListener('click', function () {
      var open = navLinks.classList.toggle('open');
      navToggle.setAttribute('aria-expanded', String(open));
      navToggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    });

    navLinks.addEventListener('click', function (event) {
      if (event.target.closest('a')) closeNav();
    });

    document.addEventListener('keydown', function (event) {
      if (event.key === 'Escape') closeNav();
    });

    document.addEventListener('click', function (event) {
      if (!navLinks.classList.contains('open')) return;
      if (!navLinks.contains(event.target) && !navToggle.contains(event.target)) closeNav();
    });

    window.addEventListener('resize', function () {
      if (window.innerWidth > 980) closeNav();
    });
  }

  /* Scroll reveal */
  var reveals = document.querySelectorAll('.reveal');
  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  if (!reduceMotion && 'IntersectionObserver' in window) {
    var revealObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('in');
          revealObserver.unobserve(entry.target);
        }
      });
    }, { threshold: 0.1, rootMargin: '0px 0px -36px 0px' });

    reveals.forEach(function (el) { revealObserver.observe(el); });
  } else {
    reveals.forEach(function (el) { el.classList.add('in'); });
  }

  /* Active navigation link */
  var spySections = document.querySelectorAll('main section[id]');
  var spyLinks = Array.prototype.slice.call(document.querySelectorAll('.nav-links a[href^="#"]'));

  if ('IntersectionObserver' in window) {
    var spy = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        var hash = '#' + entry.target.id;
        spyLinks.forEach(function (link) {
          link.classList.toggle('active', link.getAttribute('href') === hash);
        });
      });
    }, { rootMargin: '-35% 0px -55% 0px', threshold: 0 });

    spySections.forEach(function (section) { spy.observe(section); });
  }

  /* FAQ accordion */
  var faqItems = document.querySelectorAll('.faq-item');
  faqItems.forEach(function (item) {
    var question = item.querySelector('.faq-question');
    if (!question) return;
    question.setAttribute('aria-expanded', item.classList.contains('open') ? 'true' : 'false');

    question.addEventListener('click', function () {
      var isOpen = item.classList.contains('open');
      faqItems.forEach(function (other) {
        other.classList.remove('open');
        var otherQuestion = other.querySelector('.faq-question');
        if (otherQuestion) otherQuestion.setAttribute('aria-expanded', 'false');
      });
      if (!isOpen) {
        item.classList.add('open');
        question.setAttribute('aria-expanded', 'true');
      }
    });
  });

  /* Interactive odontogram */
  var teeth = Array.prototype.slice.call(document.querySelectorAll('.tooth'));
  var toothNumber = document.getElementById('toothNumber');
  var conditionBadge = document.getElementById('conditionBadge');
  var toothHistory = document.getElementById('toothHistory');
  var conditionChips = Array.prototype.slice.call(document.querySelectorAll('.condition-chip'));
  var conditionClasses = ['healthy', 'caries', 'filling', 'crown', 'rct', 'implant', 'missing'];
  var conditionLabels = {
    healthy: 'Healthy',
    caries: 'Caries',
    filling: 'Filling',
    crown: 'Crown',
    rct: 'Root canal',
    implant: 'Implant',
    missing: 'Missing'
  };
  var historyCopy = {
    healthy: 'Today · No active findings recorded · Dr. Sharma',
    caries: '14 Nov 2025 · Caries recorded on occlusal surface · Dr. Sharma',
    filling: '02 Oct 2025 · Composite filling placed · Dr. Sharma',
    crown: '18 Sep 2025 · Zirconia crown fitted · Dr. Sharma',
    rct: '22 Aug 2025 · Root canal completed · Dr. Sharma',
    implant: '11 Jul 2025 · Implant placed · Dr. Sharma',
    missing: '04 Jun 2025 · Tooth extracted · Dr. Sharma'
  };
  var selectedTooth = 16;

  function toothEl(number) {
    return teeth.find(function (t) { return Number(t.getAttribute('data-tooth')) === number; });
  }

  function conditionOf(el) {
    for (var i = 0; i < conditionClasses.length; i += 1) {
      if (el.classList.contains(conditionClasses[i])) return conditionClasses[i];
    }
    return 'healthy';
  }

  function renderToothPanel(changed) {
    var el = toothEl(selectedTooth);
    if (!el) return;
    var condition = conditionOf(el);

    if (toothNumber) toothNumber.textContent = 'Tooth ' + selectedTooth;
    if (conditionBadge) {
      conditionBadge.textContent = conditionLabels[condition];
      conditionBadge.className = 'condition-badge' + (condition === 'healthy' ? ' healthy' : ' ' + condition);
    }
    conditionChips.forEach(function (chip) {
      chip.classList.toggle('active', chip.getAttribute('data-condition') === condition);
      chip.setAttribute('aria-pressed', String(chip.getAttribute('data-condition') === condition));
    });
    if (toothHistory) {
      toothHistory.textContent = changed
        ? 'Just now · ' + conditionLabels[condition] + ' recorded in this live demo · saved to the chart'
        : historyCopy[condition];
    }
  }

  function selectTooth(el) {
    selectedTooth = Number(el.getAttribute('data-tooth'));
    teeth.forEach(function (t) { t.classList.toggle('selected', t === el); });
    renderToothPanel(false);
  }

  teeth.forEach(function (tooth) {
    tooth.classList.toggle('selected', Number(tooth.getAttribute('data-tooth')) === selectedTooth);
    tooth.addEventListener('click', function () { selectTooth(tooth); });
  });

  conditionChips.forEach(function (chip) {
    chip.addEventListener('click', function () {
      var next = chip.getAttribute('data-condition');
      var el = toothEl(selectedTooth);
      if (!el) return;
      conditionClasses.forEach(function (name) { el.classList.remove(name); });
      if (next !== 'healthy') el.classList.add(next);
      el.setAttribute('aria-label', 'Tooth ' + selectedTooth + ', ' + conditionLabels[next].toLowerCase());
      renderToothPanel(true);
    });
  });

  if (toothNumber) {
    var panel = document.querySelector('.tooth-panel');
    if (panel) panel.setAttribute('aria-live', 'polite');
    renderToothPanel(false);
  }
})();
