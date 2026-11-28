function setSize(px) {
  document.documentElement.style.fontSize = px + 'px';
}

/* Home Page: Greeting & Live Clock */
(function () {
  var greetingEl = document.getElementById('greeting');
  var clockEl = document.getElementById('clock');
  if (!greetingEl || !clockEl) return;

  var h = new Date().getHours();
  greetingEl.textContent = h < 12 ? 'Good morning' : h < 18 ? 'Good afternoon' : 'Good evening';

  function tick() {
    var d = new Date();
    clockEl.textContent =
      d.toLocaleDateString('en-MY', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }) +
      ' \u00B7 ' +
      d.toLocaleTimeString('en-MY');
  }
  tick();
  setInterval(tick, 1000);
})();

/* Biodata Page: Things That I Love Coverflow */
(function () {
  var cards = document.querySelectorAll('#favoriteStage .cf-card');
  var dotsBox = document.getElementById('favoriteDots');
  if (!cards.length || !dotsBox) return;

  var total = cards.length;
  var current = 0;

  cards.forEach(function (_, idx) {
    var dot = document.createElement('button');
    dot.type = 'button';
    dot.className = 'cf-dot';
    dot.setAttribute('aria-label', 'Show favourite ' + (idx + 1));
    dot.onclick = function () {
      selectFavorite(idx);
    };
    dotsBox.appendChild(dot);
  });

  var dots = dotsBox.querySelectorAll('.cf-dot');

  function renderCoverflow() {
    cards.forEach(function (card, idx) {
      card.classList.remove('is-center', 'is-left', 'is-right', 'is-hidden');
      var diff = (idx - current + total) % total;
      var vid = card.querySelector('video');
      if (diff === 0) {
        card.classList.add('is-center');
      } else {
        if (vid && !vid.paused) vid.pause();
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
      dot.classList.toggle('active', idx === current);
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

  renderCoverflow();
})();