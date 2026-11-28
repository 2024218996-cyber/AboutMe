'use strict';

const ADLYNA_PORTFOLIO = {
  settings: {
    defaultFontSize: 16,
    minFontSize: 12,
    maxFontSize: 22,
    fontStep: 2,
    storageFontKey: 'adlyna_imd318_font_size',
    storageVisitKey: 'adlyna_imd318_visit_log',
    storageLastPageKey: 'adlyna_imd318_last_page',
    storageFavoriteKey: 'adlyna_imd318_favorite_idx',
    locale: 'en-MY',
    clockRefreshMs: 1000
  },

  siteStructure: [
    { file: 'index.html', title: 'Home', section: 'Introduction & Overview' },
    { file: 'biodata.html', title: 'Biodata', section: 'Personal Profile & Interests' },
    { file: 'experience.html', title: 'Experience', section: 'Achievements & Career' },
    { file: 'education.html', title: 'Education', section: 'Academic Timeline' },
    { file: 'family.html', title: 'Family', section: 'The Syahazlinda Family' },
    { file: 'gallery.html', title: 'Gallery', section: 'Visual Journal & Memories' },
    { file: 'contact.html', title: 'Contact', section: 'Direct Communication Channels' }
  ],

  dailyAffirmations: [
    'Living quietly, learning daily, and growing with purpose.',
    'Every workplace experience strengthens practical skills and professionalism.',
    'Six hearts, one home, and endless gratitude.',
    'A visual journal of everyday moments, friendships, and memories.'
  ],

  applyRootFontSize: function (targetPx) {
    const numericPx = Number(targetPx);
    if (Number.isNaN(numericPx)) {
      return;
    }

    const boundedPx = Math.min(
      Math.max(numericPx, this.settings.minFontSize),
      this.settings.maxFontSize
    );

    document.documentElement.style.fontSize = boundedPx + 'px';

    try {
      window.localStorage.setItem(this.settings.storageFontKey, String(boundedPx));
    } catch (storageError) {
      this.handleStorageWarning(storageError);
    }

    this.updateAccessibilityButtons(boundedPx);
  },

  updateAccessibilityButtons: function (currentPx) {
    const controlButtons = document.querySelectorAll('.size-controls button');
    if (!controlButtons.length) {
      return;
    }

    controlButtons.forEach(function (button) {
      const handlerText = button.getAttribute('onclick') || '';
      const isSelected = handlerText.indexOf('(' + currentPx + ')') !== -1;
      button.setAttribute('aria-pressed', isSelected ? 'true' : 'false');
    });
  },

  restoreAccessibilityPreference: function () {
    try {
      const savedValue = window.localStorage.getItem(this.settings.storageFontKey);
      if (savedValue !== null) {
        const parsedPx = parseInt(savedValue, 10);
        if (!Number.isNaN(parsedPx)) {
          document.documentElement.style.fontSize = parsedPx + 'px';
          this.updateAccessibilityButtons(parsedPx);
        }
      }
    } catch (storageError) {
      this.handleStorageWarning(storageError);
    }
  },

  handleStorageWarning: function (err) {
    if (err && err.name) {
      return err.name;
    }
    return 'StorageUnavailable';
  },

  getCurrentPageFilename: function () {
    const rawPath = window.location.pathname || '';
    const segments = rawPath.split('/');
    const lastSegment = segments.pop() || 'index.html';
    return lastSegment.toLowerCase();
  },

  synchronizeNavigationState: function () {
    const activeFile = this.getCurrentPageFilename();
    const navigationLinks = document.querySelectorAll('header.site nav a');

    navigationLinks.forEach(function (anchor) {
      const targetHref = (anchor.getAttribute('href') || '').toLowerCase();
      if (targetHref === activeFile) {
        anchor.setAttribute('aria-current', 'page');
      } else {
        anchor.removeAttribute('aria-current');
      }
    });
  },

  recordSessionNavigation: function () {
    const activeFile = this.getCurrentPageFilename();
    try {
      const existingData = window.localStorage.getItem(this.settings.storageVisitKey);
      const visitCounter = existingData ? JSON.parse(existingData) : {};
      visitCounter[activeFile] = (visitCounter[activeFile] || 0) + 1;

      window.localStorage.setItem(this.settings.storageVisitKey, JSON.stringify(visitCounter));
      window.localStorage.setItem(this.settings.storageLastPageKey, activeFile);
    } catch (storageError) {
      this.handleStorageWarning(storageError);
    }
  },

  resolveTimeGreeting: function (hourOfDay) {
    if (hourOfDay >= 5 && hourOfDay < 12) {
      return 'Good morning';
    }
    if (hourOfDay >= 12 && hourOfDay < 18) {
      return 'Good afternoon';
    }
    return 'Good evening';
  },

  formatMalaysianDateTime: function (dateInstance) {
    const formattedDate = dateInstance.toLocaleDateString(this.settings.locale, {
      weekday: 'long',
      day: 'numeric',
      month: 'long',
      year: 'numeric'
    });
    const formattedTime = dateInstance.toLocaleTimeString(this.settings.locale);
    return formattedDate + ' \u00B7 ' + formattedTime;
  },

  initHeroGreetingAndClock: function () {
    const greetingNode = document.getElementById('greeting');
    const clockNode = document.getElementById('clock');

    if (!greetingNode || !clockNode) {
      return;
    }

    const self = this;

    function refreshHeroClock() {
      const now = new Date();
      greetingNode.textContent = self.resolveTimeGreeting(now.getHours());
      clockNode.textContent = self.formatMalaysianDateTime(now);
    }

    refreshHeroClock();
    window.setInterval(refreshHeroClock, this.settings.clockRefreshMs);
  },

  initBiodataCoverflowShowcase: function () {
    const stageElement = document.getElementById('favoriteStage');
    const cardNodes = document.querySelectorAll('#favoriteStage .cf-card');
    const indicatorBar = document.getElementById('favoriteDots');

    if (!stageElement || !cardNodes.length || !indicatorBar) {
      return;
    }

    const self = this;
    const totalCards = cardNodes.length;
    let activeCardIndex = 0;

    try {
      const savedSlide = window.sessionStorage.getItem(this.settings.storageFavoriteKey);
      if (savedSlide !== null) {
        const parsedSlide = parseInt(savedSlide, 10);
        if (!Number.isNaN(parsedSlide) && parsedSlide >= 0 && parsedSlide < totalCards) {
          activeCardIndex = parsedSlide;
        }
      }
    } catch (storageError) {
      this.handleStorageWarning(storageError);
    }

    indicatorBar.innerHTML = '';

    cardNodes.forEach(function (_, cardIdx) {
      const dotButton = document.createElement('button');
      dotButton.type = 'button';
      dotButton.className = 'cf-dot';
      dotButton.setAttribute('aria-label', 'Show favourite ' + (cardIdx + 1));
      dotButton.addEventListener('click', function () {
        selectFavorite(cardIdx);
      });
      indicatorBar.appendChild(dotButton);
    });

    const dotButtons = indicatorBar.querySelectorAll('.cf-dot');

    function renderSlidePositions() {
      cardNodes.forEach(function (card, idx) {
        card.classList.remove('is-center', 'is-left', 'is-right', 'is-hidden');
        const relativeOffset = (idx - activeCardIndex + totalCards) % totalCards;
        const embeddedVideo = card.querySelector('video');

        if (relativeOffset === 0) {
          card.classList.add('is-center');
          card.setAttribute('aria-hidden', 'false');
        } else {
          if (embeddedVideo && !embeddedVideo.paused) {
            embeddedVideo.pause();
          }
          card.setAttribute('aria-hidden', 'true');

          if (relativeOffset === 1) {
            card.classList.add('is-right');
          } else if (relativeOffset === totalCards - 1) {
            card.classList.add('is-left');
          } else {
            card.classList.add('is-hidden');
          }
        }
      });

      dotButtons.forEach(function (dot, idx) {
        const isCurrent = idx === activeCardIndex;
        dot.classList.toggle('active', isCurrent);
        dot.setAttribute('aria-current', isCurrent ? 'true' : 'false');
      });

      try {
        window.sessionStorage.setItem(self.settings.storageFavoriteKey, String(activeCardIndex));
      } catch (storageError) {
        self.handleStorageWarning(storageError);
      }
    }

    window.moveFavorite = function (direction) {
      activeCardIndex = (activeCardIndex + direction + totalCards) % totalCards;
      renderSlidePositions();
    };

    window.selectFavorite = function (targetIdx) {
      if (targetIdx >= 0 && targetIdx < totalCards) {
        activeCardIndex = targetIdx;
        renderSlidePositions();
      }
    };

    stageElement.setAttribute('tabindex', '0');
    stageElement.addEventListener('keydown', function (event) {
      if (event.key === 'ArrowLeft') {
        event.preventDefault();
        window.moveFavorite(-1);
      } else if (event.key === 'ArrowRight') {
        event.preventDefault();
        window.moveFavorite(1);
      }
    });

    let pointerStartX = 0;
    let pointerEndX = 0;

    stageElement.addEventListener('touchstart', function (event) {
      if (event.changedTouches && event.changedTouches.length > 0) {
        pointerStartX = event.changedTouches[0].screenX;
      }
    }, { passive: true });

    stageElement.addEventListener('touchend', function (event) {
      if (event.changedTouches && event.changedTouches.length > 0) {
        pointerEndX = event.changedTouches[0].screenX;
        const swipeDistance = pointerEndX - pointerStartX;
        if (Math.abs(swipeDistance) > 40) {
          window.moveFavorite(swipeDistance < 0 ? 1 : -1);
        }
      }
    }, { passive: true });

    renderSlidePositions();
  },

  initSmoothSectionScrolling: function () {
    const hashTriggers = document.querySelectorAll('a[href^="#"], area[href^="#"]');

    hashTriggers.forEach(function (trigger) {
      trigger.addEventListener('click', function (event) {
        const hashTarget = trigger.getAttribute('href');
        if (!hashTarget || hashTarget === '#') {
          return;
        }

        const destinationNode = document.querySelector(hashTarget);
        if (destinationNode) {
          event.preventDefault();
          destinationNode.scrollIntoView({
            behavior: 'smooth',
            block: 'start'
          });
        }
      });
    });
  },

  initKeyboardAccessibilityShortcuts: function () {
    const self = this;

    document.addEventListener('keydown', function (event) {
      if (!event.altKey) {
        return;
      }

      if (event.key === '=' || event.key === '+') {
        event.preventDefault();
        self.applyRootFontSize(18);
      } else if (event.key === '-') {
        event.preventDefault();
        self.applyRootFontSize(14);
      } else if (event.key === '0') {
        event.preventDefault();
        self.applyRootFontSize(16);
      }
    });
  },

  initExternalLinkAttributes: function () {
    const externalAnchors = document.querySelectorAll('a[target="_blank"]');

    externalAnchors.forEach(function (anchor) {
      const currentRel = anchor.getAttribute('rel') || '';
      if (currentRel.indexOf('noopener') === -1) {
        anchor.setAttribute('rel', (currentRel + ' noopener noreferrer').trim());
      }
    });
  },

  initMediaFallbackProtection: function () {
    const allImages = document.querySelectorAll('img');

    allImages.forEach(function (imgElement) {
      imgElement.addEventListener('error', function () {
        imgElement.style.display = 'none';
      });
    });
  },

  bootstrap: function () {
    this.restoreAccessibilityPreference();
    this.synchronizeNavigationState();
    this.recordSessionNavigation();
    this.initHeroGreetingAndClock();
    this.initBiodataCoverflowShowcase();
    this.initSmoothSectionScrolling();
    this.initKeyboardAccessibilityShortcuts();
    this.initExternalLinkAttributes();
    this.initMediaFallbackProtection();
  }
};

function setSize(px) {
  ADLYNA_PORTFOLIO.applyRootFontSize(px);
}

document.addEventListener('DOMContentLoaded', function () {
  ADLYNA_PORTFOLIO.bootstrap();
});