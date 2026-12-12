(function () {
  'use strict';

  document.documentElement.classList.add('js');

  function setUpCopyButtons() {
    var buttons = document.querySelectorAll('[data-copy]');
    Array.prototype.forEach.call(buttons, function (button) {
      button.addEventListener('click', function () {
        var text = button.getAttribute('data-copy');
        var label = button.textContent;
        var done = function () {
          button.textContent = 'Copied';
          window.setTimeout(function () {
            button.textContent = label;
          }, 1400);
        };
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(text).then(done, function () {});
          return;
        }
        var area = document.createElement('textarea');
        area.value = text;
        area.setAttribute('readonly', '');
        area.style.position = 'absolute';
        area.style.left = '-9999px';
        document.body.appendChild(area);
        area.select();
        try {
          document.execCommand('copy');
          done();
        } catch (error) {
          /* the command is on screen either way */
        }
        document.body.removeChild(area);
      });
    });
  }

  function setUpReveal() {
    var items = document.querySelectorAll('.reveal');
    if (!items.length) {
      return;
    }
    var reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
    if (reduced.matches || !('IntersectionObserver' in window)) {
      Array.prototype.forEach.call(items, function (item) {
        item.classList.add('is-visible');
      });
      return;
    }
    var observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          observer.unobserve(entry.target);
        }
      });
    }, { rootMargin: '0px 0px -10% 0px' });
    Array.prototype.forEach.call(items, function (item) {
      observer.observe(item);
    });
  }

  function setUpYear() {
    var node = document.querySelector('[data-year]');
    if (node) {
      node.textContent = String(new Date().getFullYear());
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', function () {
      setUpCopyButtons();
      setUpReveal();
      setUpYear();
    });
  } else {
    setUpCopyButtons();
    setUpReveal();
    setUpYear();
  }
})();
