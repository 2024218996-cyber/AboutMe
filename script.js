'use strict';

const ADLYNA_APP = {
  config: {
    defaultFontSize: 16,
    minFontSize: 12,
    maxFontSize: 22,
    storageKeyFont: 'adlyna_pref_font_size',
    storageKeyVisits: 'adlyna_page_visits',
    storageKeyThemeHint: 'adlyna_last_page',
    locale: 'en-MY',
    clockInterval: 1000
  },

  quotes: [
    'Living quietly, learning daily, and growing with purpose.',
    'Every experience strengthens practical skills and readiness for the future.',
    'Six hearts, one home, and endless gratitude.',
    'Capturing everyday moments, friendships, and cherished memories.'
  ],

  pageTitles: {
    'index.html': 'Home',
    'biodata.html': 'Biodata',
    'experience.html': 'Experience',
    'education.html': 'Education',
    'family.html': 'Family',
    'gallery.html': 'Gallery',
    'contact.html': 'Contact'
  },

  setFontSize: function (px) {
    const parsed = Number(px);
    if (Number.isNaN(parsed)) {
      return;
    }

    const clamped = Math.min(
      Math.max(parsed, this.config.minFontSize),
      this.config.maxFontSize
    );

    document.documentElement.style.fontSize = clamped + 'px';

    try {
      localStorage.setItem(this.config.storageKeyFont, String(clamped));
    } catch (e) {
      console.warn('Storage unavailable');
    }

    this.syncFontButtons(clamped);
  },

  syncFontButtons: function (activeSize) {
    const buttons = document.querySelectorAll('.size-controls button');
    if (!buttons.length) {
      return;
    }

    buttons.forEach(function (button) {
      const action = button.getAttribute('onclick') || '';
      const active = action.indexOf('(' + activeSize + ')') !== -1;
      button.setAttribute('aria-pressed', active ? 'true' : 'false');
    });
  },

  restoreFontSize: function () {
    try {
      const saved = localStorage.getItem(this.config.storageKeyFont);
      if (saved) {
        const numeric = parseInt(saved, 10);
        if (!Number.isNaN(numeric)) {
          document.documentElement.style.fontSize = numeric + 'px';
          this.syncFontButtons(numeric);
        }
      }
    } catch (e) {
      console.warn('Unable to restore font preference');
    }
  },

  trackPageVisit: function () {
    const path = window.location.pathname.split('/').pop() || 'index.html';
    try {
      const raw = localStorage.getItem(this.config.storageKeyVisits);
      const stats = raw ? JSON.parse(raw) : {};
      stats[path] = (stats[path] || 0) + 1;
      localStorage.setItem(this.config.storageKeyVisits, JSON.stringify(stats));
      localStorage.setItem(this.config.storageKeyThemeHint, path);
    } catch (e) {
      console.warn('Visit tracking skipped');
    }
  },

  highlightCurrentNavigation: function () {
    const currentFile = (window.location.pathname.split('/').pop() || 'index.html').toLowerCase();
    const navLinks = document.querySelectorAll('header.site nav a');

    navLinks.forEach(function (link) {
      const href = (link.getAttribute('href') || '').toLowerCase();
      if (href === currentFile) {
        link.setAttribute('aria-current', 'page');
      } else {
        link.removeAttribute('aria-current');
      }
    });
  },

  initGreetingAndClock: function () {
    const greetingEl = document.getElementById('greeting');
    const clockEl = document.getElementById('clock');

    if (!greetingEl || !clockEl) {
      return;
    }

    const locale = this.config.locale;

    function updateGreeting() {
      const hour = new Date().getHours();
      let greeting = 'Good evening';

      if (hour < 12) {
        greeting = 'Good morning';
      } else if (hour < 18) {
        greeting = 'Good afternoon';
      }

      greetingEl.textContent = greeting;
    }

    function updateClock() {
      const now = new Date();
      const dateStr = now.toLocaleDateString(locale, {
        weekday: 'long',
        day: 'numeric',
        month: 'long',
        year: 'numeric'
      });
      const timeStr = now.toLocaleTimeString(locale);
      clockEl.textContent = dateStr + ' \u00B7 ' + timeStr;
    }

    updateGreeting();
    updateClock();
    setInterval(updateClock, this.config.clockInterval);
  },

  initFavoritesCoverflow: function () {
    const stage = document.getElementById('favoriteStage');
    const cards = document.querySelectorAll('#favoriteStage .cf-card');
    const dotsContainer = document.getElementById('favoriteDots');

    if (!stage || !cards.length || !dotsContainer) {
      return;
    }

    const total = cards.length;
    let currentIndex = 0;

    dotsContainer.innerHTML = '';

    cards.forEach(function (_, index) {
      const dotBtn = document.createElement('button');
      dotBtn.type = 'button';
      dotBtn.className = 'cf-dot';
      dotBtn.setAttribute('aria-label', 'Show favourite ' + (index + 1));
      dotBtn.addEventListener('click', function () {
        selectFavorite(index);
      });
      dotsContainer.appendChild(dotBtn);
    });

    const dots = dotsContainer.querySelectorAll('.cf-dot');

    function updateCards() {
      cards.forEach(function (card, index) {
        card.classList.remove('is-center', 'is-left', 'is-right', 'is-hidden');
        const offset = (index - currentIndex + total) % total;
        const videoEl = card.querySelector('video');

        if (offset === 0) {
          card.classList.add('is-center');
          card.setAttribute('aria-hidden', 'false');
        } else {
          if (videoEl && !videoEl.paused) {
            videoEl.pause();
          }
          card.setAttribute('aria-hidden', 'true');

          if (offset === 1) {
            card.classList.add('is-right');
          } else if (offset === total - 1) {
            card.classList.add('is-left');
          } else {
            card.classList.add('is-hidden');
          }
        }
      });

      dots.forEach(function (dot, index) {
        const active = index === currentIndex;
        dot.classList.toggle('active', active);
        dot.setAttribute('aria-current', active ? 'true' : 'false');
      });
    }

    window.moveFavorite = function (step) {
      currentIndex = (currentIndex + step + total) % total;
      updateCards();
    };

    window.selectFavorite = function (targetIndex) {
      currentIndex = targetIndex;
      updateCards();
    };

    stage.setAttribute('tabindex', '0');
    stage.addEventListener('keydown', function (event) {
      if (event.key === 'ArrowLeft') {
        event.preventDefault();
        window.moveFavorite(-1);
      } else if (event.key === 'ArrowRight') {
        event.preventDefault();
        window.moveFavorite(1);
      }
    });

    let touchStartX = 0;
    stage.addEventListener('touchstart', function (event) {
      if (event.changedTouches && event.changedTouches.length) {
        touchStartX = event.changedTouches[0].screenX;
      }
    }, { passive: true });

    stage.addEventListener('touchend', function (event) {
      if (event.changedTouches && event.changedTouches.length) {
        const touchEndX = event.changedTouches[0].screenX;
        const deltaX = touchEndX - touchStartX;
        if (Math.abs(deltaX) > 40) {
          window.moveFavorite(deltaX < 0 ? 1 : -1);
        }
      }
    }, { passive: true });

    updateCards();
  },

  initSmoothAnchorScroll: function () {
    const anchorElements = document.querySelectorAll('a[href^="#"], area[href^="#"]');

    anchorElements.forEach(function (el) {
      el.addEventListener('click', function (event) {
        const targetHash = el.getAttribute('href');
        if (!targetHash || targetHash === '#') {
          return;
        }

        const destination = document.querySelector(targetHash);
        if (destination) {
          event.preventDefault();
          destination.scrollIntoView({
            behavior: 'smooth',
            block: 'start'
          });
        }
      });
    });
  },

  initExternalLinkSecurity: function () {
    const externalLinks = document.querySelectorAll('a[target="_blank"]');

    externalLinks.forEach(function (link) {
      const existingRel = link.getAttribute('rel') || '';
      if (existingRel.indexOf('noopener') === -1) {
        link.setAttribute('rel', (existingRel + ' noopener noreferrer').trim());
      }
    });
  },

  initKeyboardAccessibility: function () {
    document.addEventListener('keydown', function (event) {
      if (event.altKey && event.key === '=') {
        event.preventDefault();
        setSize(18);
      } else if (event.altKey && event.key === '-') {
        event.preventDefault();
        setSize(14);
      } else if (event.altKey && event.key === '0') {
        event.preventDefault();
        setSize(16);
      }
    });
  },

  init: function () {
    this.restoreFontSize();
    this.trackPageVisit();
    this.highlightCurrentNavigation();
    this.initGreetingAndClock();
    this.initFavoritesCoverflow();
    this.initSmoothAnchorScroll();
    this.initExternalLinkSecurity();
    this.initKeyboardAccessibility();
  }
};

function setSize(px) {
  ADLYNA_APP.setFontSize(px);
}

document.addEventListener('DOMContentLoaded', function () {
  ADLYNA_APP.init();
});