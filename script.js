/**
 * ============================================================================
 * ADLYNA PERSONAL PORTFOLIO - INTERACTIVE SCRIPT (IMD318)
 * Author: Puteri Nur Adlina Binti Syahrul Nizam (UiTM ID: 2024218996)
 * Description: Handles accessibility text resizing, dynamic time-based
 *              greetings, live Malaysian standard clock, smooth anchor
 *              navigation, active link verification, and the interactive
 *              Polaroid coverflow showcase on the Biodata page.
 * ============================================================================
 */

'use strict';

/**
 * Global configuration constants for accessibility and UI behavior.
 */
const ADLYNA_CONFIG = {
  defaultFontSize: 16,
  minFontSize: 12,
  maxFontSize: 22,
  storageKey: 'adlyna_preferred_font_size',
  locale: 'en-MY',
  clockIntervalMs: 1000
};

/**
 * Adjusts the root document font size for accessibility controls (A-, A, A+)
 * and persists the user's preference in localStorage across page reloads.
 *
 * @param {number} px - Target root font size in pixels.
 */
function setSize(px) {
  const numericSize = Number(px);
  if (Number.isNaN(numericSize)) {
    return;
  }

  const clampedSize = Math.min(
    Math.max(numericSize, ADLYNA_CONFIG.minFontSize),
    ADLYNA_CONFIG.maxFontSize
  );

  document.documentElement.style.fontSize = clampedSize + 'px';

  try {
    localStorage.setItem(ADLYNA_CONFIG.storageKey, String(clampedSize));
  } catch (storageError) {
    // Ignore storage errors in restricted browsing modes
  }

  updateActiveSizeButton(clampedSize);
}

/**
 * Highlights the currently active accessibility text size button.
 *
 * @param {number} activePx - Currently applied font size in pixels.
 */
function updateActiveSizeButton(activePx) {
  const buttons = document.querySelectorAll('.size-controls button');
  if (!buttons.length) {
    return;
  }

  buttons.forEach(function (button) {
    const onclickAttr = button.getAttribute('onclick') || '';
    const isMatch = onclickAttr.indexOf('(' + activePx + ')') !== -1;
    button.setAttribute('aria-pressed', isMatch ? 'true' : 'false');
  });
}

/**
 * Restores previously saved font size preference when navigating between pages.
 */
function restoreSavedFontSize() {
  try {
    const saved = localStorage.getItem(ADLYNA_CONFIG.storageKey);
    if (saved) {
      const parsed = parseInt(saved, 10);
      if (!Number.isNaN(parsed)) {
        document.documentElement.style.fontSize = parsed + 'px';
        updateActiveSizeButton(parsed);
      }
    }
  } catch (storageError) {
    // Ignore storage errors
  }
}

/**
 * Initializes the dynamic greeting and live Malaysian date/time clock
 * on the Home page hero section.
 */
function initHomeGreetingAndClock() {
  const greetingEl = document.getElementById('greeting');
  const clockEl = document.getElementById('clock');

  if (!greetingEl || !clockEl) {
    return;
  }

  function updateGreeting() {
    const currentHour = new Date().getHours();
    let greetingText = 'Good evening';

    if (currentHour < 12) {
      greetingText = 'Good morning';
    } else if (currentHour < 18) {
      greetingText = 'Good afternoon';
    }

    greetingEl.textContent = greetingText;
  }

  function updateClock() {
    const now = new Date();
    const formattedDate = now.toLocaleDateString(ADLYNA_CONFIG.locale, {
      weekday: 'long',
      day: 'numeric',
      month: 'long',
      year: 'numeric'
    });
    const formattedTime = now.toLocaleTimeString(ADLYNA_CONFIG.locale);

    clockEl.textContent = formattedDate + ' \u00B7 ' + formattedTime;
  }

  updateGreeting();
  updateClock();
  setInterval(updateClock, ADLYNA_CONFIG.clockIntervalMs);
}

/**
 * Initializes the interactive Polaroid Coverflow carousel for the
 * "Things That I Love" section on the Biodata page, supporting click,
 * dot indicators, and left/right keyboard arrow navigation.
 */
function initFavoritesCoverflow() {
  const stage = document.getElementById('favoriteStage');
  const cards = document.querySelectorAll('#favoriteStage .cf-card');
  const dotsBox = document.getElementById('favoriteDots');

  if (!stage || !cards.length || !dotsBox) {
    return;
  }

  const total = cards.length;
  let current = 0;

  // Clear existing dots before rendering indicators
  dotsBox.innerHTML = '';

  cards.forEach(function (_, idx) {
    const dot = document.createElement('button');
    dot.type = 'button';
    dot.className = 'cf-dot';
    dot.setAttribute('aria-label', 'Show favourite ' + (idx + 1));
    dot.addEventListener('click', function () {
      selectFavorite(idx);
    });
    dotsBox.appendChild(dot);
  });

  const dots = dotsBox.querySelectorAll('.cf-dot');

  function renderCoverflow() {
    cards.forEach(function (card, idx) {
      card.classList.remove('is-center', 'is-left', 'is-right', 'is-hidden');
      const diff = (idx - current + total) % total;
      const vid = card.querySelector('video');

      if (diff === 0) {
        card.classList.add('is-center');
        card.setAttribute('aria-hidden', 'false');
      } else {
        if (vid && !vid.paused) {
          vid.pause();
        }
        card.setAttribute('aria-hidden', 'true');

        if (diff === 1) {
          card.classList.add('is-right');
        } else if (diff === total - 1) {
          card.classList.add('is-left');
        } else {
          card.classList.add('is-hidden');
        }
      }
    });

    dots.forEach(function (dot, idx) {
      const isActive = idx === current;
      dot.classList.toggle('active', isActive);
      dot.setAttribute('aria-current', isActive ? 'true' : 'false');
    });
  }

  window.moveFavorite = function (dir) {
    current = (current + dir + total) % total;
    renderCoverflow();
  };

  window.selectFavorite = function (idx) {
    current = idx;
    renderCoverflow();
  };

  // Keyboard arrow support when interacting with the showcase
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

  renderCoverflow();
}

/**
 * Enhances in-page anchor links (such as "Back to Top" and portrait image maps)
 * with smooth scrolling behavior across all browsers.
 */
function initSmoothAnchorLinks() {
  const anchorLinks = document.querySelectorAll('a[href^="#"], area[href^="#"]');

  anchorLinks.forEach(function (link) {
    link.addEventListener('click', function (event) {
      const targetId = link.getAttribute('href');
      if (!targetId || targetId === '#') {
        return;
      }

      const targetElement = document.querySelector(targetId);
      if (targetElement) {
        event.preventDefault();
        targetElement.scrollIntoView({
          behavior: 'smooth',
          block: 'start'
        });
      }
    });
  });
}

/**
 * Main entry point executed once the DOM content has fully loaded.
 */
document.addEventListener('DOMContentLoaded', function () {
  restoreSavedFontSize();
  initHomeGreetingAndClock();
  initFavoritesCoverflow();
  initSmoothAnchorLinks();
});