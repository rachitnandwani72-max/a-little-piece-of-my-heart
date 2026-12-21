/* A Little Piece of My Heart — interactions
   Plain JavaScript, no dependencies, nothing sent anywhere. */
(function () {
  'use strict';

  var screens = Array.prototype.slice.call(document.querySelectorAll('.screen'));
  var dots = Array.prototype.slice.call(document.querySelectorAll('#progress li'));
  var reducedMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  var envelope = document.getElementById('envelope');
  var openButton = document.getElementById('open-letter');
  var envelopeHint = document.getElementById('envelope-hint');
  var envelopeTimer = null;

  var flips = Array.prototype.slice.call(document.querySelectorAll('.flip'));

  var kissButton = document.getElementById('kiss');
  var kissActions = document.getElementById('kiss-actions');
  var finale = document.getElementById('finale');
  var finaleText = document.getElementById('finale-text');
  var burst = document.getElementById('burst');
  var replayButton = document.getElementById('replay');

  /* ---------- Moving between screens ---------- */

  function go(number) {
    clearTimeout(envelopeTimer);

    screens.forEach(function (screen, index) {
      var active = index + 1 === number;
      screen.hidden = !active;
      screen.classList.toggle('is-active', active);
    });

    dots.forEach(function (dot, index) {
      dot.classList.toggle('is-done', index + 1 < number);
      dot.classList.toggle('is-current', index + 1 === number);
    });

    if (number === 2) { resetEnvelope(); }

    window.scrollTo(0, 0);

    var heading = screens[number - 1].querySelector('[tabindex="-1"]');
    if (heading) {
      try { heading.focus({ preventScroll: true }); } catch (error) { heading.focus(); }
    }
  }

  document.addEventListener('click', function (event) {
    var trigger = event.target.closest ? event.target.closest('[data-go]') : null;
    if (trigger) { go(Number(trigger.getAttribute('data-go'))); }
  });

  /* ---------- Envelope ---------- */

  function resetEnvelope() {
    envelope.classList.remove('is-open');
    envelope.disabled = false;
    openButton.disabled = false;
    envelopeHint.textContent = 'Tap the seal to open it';
  }

  function openEnvelope() {
    if (envelope.classList.contains('is-open')) { return; }
    envelope.classList.add('is-open');
    envelope.disabled = true;
    openButton.disabled = true;
    envelopeHint.textContent = 'Opening…';
    envelopeTimer = setTimeout(function () { go(3); }, reducedMotion ? 350 : 2300);
  }

  envelope.addEventListener('click', openEnvelope);
  openButton.addEventListener('click', openEnvelope);

  /* ---------- Flip cards ---------- */

  function setFlip(card, open) {
    card.setAttribute('aria-pressed', open ? 'true' : 'false');
    card.querySelector('.flip-front').setAttribute('aria-hidden', open ? 'true' : 'false');
    card.querySelector('.flip-back').setAttribute('aria-hidden', open ? 'false' : 'true');
  }

  flips.forEach(function (card) {
    setFlip(card, false);
    card.addEventListener('click', function () {
      setFlip(card, card.getAttribute('aria-pressed') !== 'true');
    });
  });

  /* ---------- Final message ---------- */

  function heartMarkup(size) {
    return '<svg width="' + size + '" height="' + size + '" viewBox="0 0 32 32"><use href="#heart"/></svg>';
  }

  function showFinale() {
    kissActions.hidden = true;
    finale.hidden = false;

    var markup = '';
    for (var i = 0; i < 14; i++) {
      var size = 14 + Math.round(Math.random() * 14);
      var dx = Math.round((Math.random() - 0.5) * 260);
      var dy = -Math.round(90 + Math.random() * 170);
      var rot = Math.round((Math.random() - 0.5) * 60);
      var delay = (Math.random() * 0.35).toFixed(2);
      markup += heartMarkup(size).replace('<svg ', '<svg style="--dx:' + dx + 'px;--dy:' + dy + 'px;--rot:' + rot + 'deg;animation-delay:' + delay + 's" ');
    }
    burst.innerHTML = markup;

    try { finaleText.focus({ preventScroll: true }); } catch (error) { finaleText.focus(); }
    if (finale.scrollIntoView) {
      finale.scrollIntoView({ behavior: reducedMotion ? 'auto' : 'smooth', block: 'nearest' });
    }
  }

  function resetFinale() {
    finale.hidden = true;
    kissActions.hidden = false;
    burst.innerHTML = '';
  }

  kissButton.addEventListener('click', showFinale);

  replayButton.addEventListener('click', function () {
    flips.forEach(function (card) { setFlip(card, false); });
    resetFinale();
    resetEnvelope();
    go(1);
  });

  /* ---------- Floating hearts and sparkles ---------- */

  function buildAmbient() {
    var layer = document.getElementById('ambient');
    if (!layer || reducedMotion) { return; }

    var markup = '';
    var i;

    for (i = 0; i < 12; i++) {
      var size = 10 + Math.round(Math.random() * 12);
      var left = Math.round(Math.random() * 96);
      var duration = (16 + Math.random() * 14).toFixed(1);
      var delay = (-Math.random() * 30).toFixed(1);
      var peak = (0.18 + Math.random() * 0.22).toFixed(2);
      markup += '<svg class="float-heart' + (i % 4 === 0 ? ' is-deep' : '') + '" width="' + size + '" height="' + size +
        '" viewBox="0 0 32 32" style="left:' + left + '%;--peak:' + peak + ';animation-duration:' + duration +
        's;animation-delay:' + delay + 's"><use href="#heart"/></svg>';
    }

    for (i = 0; i < 10; i++) {
      var sparkleSize = 6 + Math.round(Math.random() * 7);
      markup += '<span class="sparkle" style="left:' + Math.round(Math.random() * 96) + '%;top:' +
        Math.round(Math.random() * 94) + '%;width:' + sparkleSize + 'px;height:' + sparkleSize +
        'px;animation-duration:' + (3.5 + Math.random() * 4).toFixed(1) + 's;animation-delay:' +
        (-Math.random() * 6).toFixed(1) + 's"></span>';
    }

    layer.innerHTML = markup;
  }

  buildAmbient();
  go(1);
})();
