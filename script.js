/* A Little Piece of My Heart — The Midnight Edition
   Plain JavaScript, no dependencies, nothing sent anywhere. */
(function () {
  'use strict';

  var slice = Array.prototype.slice;
  var body = document.body;
  var screens = slice.call(document.querySelectorAll('.screen'));
  var dots = slice.call(document.querySelectorAll('#progress li'));
  var reducedMotion = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);

  var chapter = document.getElementById('chapter');
  var current = 1;
  var transitioning = false;
  var swapTimer = null;

  /* ---------- Moving between screens ---------- */

  function show(number) {
    screens.forEach(function (screen, index) {
      var active = index + 1 === number;
      screen.classList.remove('is-leaving');
      if (!active) {
        screen.classList.remove('is-active');
        screen.hidden = true;
      }
    });

    var next = screens[number - 1];
    next.hidden = false;
    void next.offsetWidth;            /* restart the entrance animations */
    next.classList.add('is-active');

    dots.forEach(function (dot, index) {
      dot.classList.toggle('is-done', index + 1 < number);
      dot.classList.toggle('is-current', index + 1 === number);
    });

    body.setAttribute('data-screen', String(number));
    if (chapter) { chapter.textContent = '0' + number; }
    current = number;

    if (number === 2) { resetInvite(); }
    if (number === 3) { prepareLetter(); }
    if (number === 4) { renderReasons(); }

    window.scrollTo(0, 0);
    updateRails();

    var heading = next.querySelector('[tabindex="-1"]');
    if (heading) {
      try { heading.focus({ preventScroll: true }); } catch (error) { heading.focus(); }
    }
  }

  function go(number) {
    if (transitioning || number === current) { return; }
    clearTimeout(inviteTimer);

    if (reducedMotion) { show(number); return; }

    transitioning = true;
    screens[current - 1].classList.add('is-leaving');
    swapTimer = setTimeout(function () {
      transitioning = false;
      show(number);
    }, 460);
  }

  document.addEventListener('click', function (event) {
    var trigger = event.target.closest ? event.target.closest('[data-go]') : null;
    if (trigger) { go(Number(trigger.getAttribute('data-go'))); }
  });

  /* ---------- Screen 2: the sealed letter ---------- */

  var invite = document.getElementById('invite');
  var openButton = document.getElementById('open-letter');
  var inviteTimer = null;

  function resetInvite() {
    invite.classList.remove('is-open');
    screens[1].classList.remove('is-opening');
    invite.disabled = false;
    openButton.disabled = false;
  }

  function openInvite() {
    if (transitioning || invite.classList.contains('is-open')) { return; }
    invite.classList.add('is-open');
    screens[1].classList.add('is-opening');
    invite.disabled = true;
    openButton.disabled = true;
    inviteTimer = setTimeout(function () { go(3); }, reducedMotion ? 300 : 1750);
  }

  invite.addEventListener('click', openInvite);
  openButton.addEventListener('click', openInvite);

  /* ---------- Screen 3: the letter surfaces as it is read ---------- */

  var letter = document.getElementById('letter');
  var letterObserver = null;

  function prepareLetter() {
    if (reducedMotion || !('IntersectionObserver' in window)) { return; }

    var parts = slice.call(letter.children);
    if (letterObserver) { letterObserver.disconnect(); }

    parts.forEach(function (part) {
      part.classList.remove('is-in');
      part.style.transitionDelay = '';
    });
    letter.classList.add('js-reveal');

    letterObserver = new IntersectionObserver(function (entries) {
      var order = 0;
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) { return; }
        entry.target.style.transitionDelay = (0.35 + order * 0.16).toFixed(2) + 's';
        entry.target.classList.add('is-in');
        letterObserver.unobserve(entry.target);
        order += 1;
      });
    }, { rootMargin: '0px 0px -6% 0px' });

    parts.forEach(function (part) { letterObserver.observe(part); });
  }

  /* Reading progress: both rails fill from top to bottom as the letter is scrolled */

  var railFills = slice.call(document.querySelectorAll('.rail-fill'));
  var railTips = slice.call(document.querySelectorAll('.rail-tip'));
  var railFrame = null;

  function updateRails() {
    railFrame = null;
    if (current !== 3) { return; }
    var root = document.documentElement;
    var distance = root.scrollHeight - window.innerHeight;
    var scrolled = window.pageYOffset || root.scrollTop || 0;
    var progress = distance > 0 ? Math.min(1, Math.max(0, scrolled / distance)) : 1;
    railFills.forEach(function (fill) { fill.style.transform = 'scaleY(' + progress.toFixed(4) + ')'; });
    railTips.forEach(function (tip) { tip.style.transform = 'translateY(' + (progress * 100).toFixed(2) + '%)'; });
  }

  var rails = document.querySelector('.rails');
  var movingTimer = null;

  function queueRails() {
    if (current === 3 && rails) {
      rails.classList.add('is-moving');
      clearTimeout(movingTimer);
      movingTimer = setTimeout(function () { rails.classList.remove('is-moving'); }, 320);
    }
    if (railFrame === null && current === 3) {
      railFrame = window.requestAnimationFrame ? window.requestAnimationFrame(updateRails) : setTimeout(updateRails, 16);
    }
  }

  window.addEventListener('scroll', queueRails, { passive: true });
  window.addEventListener('resize', queueRails);

  /* ---------- Screen 4: ten reasons, one at a time ---------- */

  var reasons = slice.call(document.querySelectorAll('#reasons .reason'));
  var ticks = slice.call(document.querySelectorAll('#reason-ticks li'));
  var reasonNext = document.getElementById('reason-next');
  var reasonBack = document.getElementById('reason-back');
  var lastReason = reasons.length - 1;       /* the closing line after the tenth */
  var reasonIndex = 0;
  var revealed = [];

  function renderReasons() {
    reasons.forEach(function (item, index) {
      var isCurrent = index === reasonIndex;
      var isRevealed = !!revealed[index];
      var button = item.querySelector('.reason-reveal');
      var text = item.querySelector('.reason-text');

      item.classList.toggle('is-current', isCurrent);
      item.classList.toggle('is-revealed', isRevealed);
      item.setAttribute('aria-hidden', isCurrent ? 'false' : 'true');
      if (button) {
        button.setAttribute('aria-expanded', isRevealed ? 'true' : 'false');
        button.tabIndex = isCurrent && !isRevealed ? 0 : -1;
      }
      if (text) { text.setAttribute('aria-hidden', isRevealed ? 'false' : 'true'); }
    });

    ticks.forEach(function (tick, index) {
      tick.classList.toggle('is-done', index < reasonIndex || (reasonIndex === lastReason));
      tick.classList.toggle('is-current', index === reasonIndex && reasonIndex !== lastReason);
    });

    if (reasonIndex === lastReason) {
      reasonNext.textContent = 'Continue';
    } else if (!revealed[reasonIndex]) {
      reasonNext.textContent = 'Reveal';
    } else {
      reasonNext.textContent = reasonIndex === lastReason - 1 ? 'Next' : 'Next reason';
    }
  }

  function revealReason() {
    if (reasonIndex === lastReason || revealed[reasonIndex]) { return; }
    revealed[reasonIndex] = true;
    renderReasons();
  }

  reasons.forEach(function (item, index) {
    var button = item.querySelector('.reason-reveal');
    if (!button) { return; }
    button.addEventListener('click', function () {
      if (index === reasonIndex) { revealReason(); }
    });
  });

  reasonNext.addEventListener('click', function () {
    if (reasonIndex === lastReason) { go(5); return; }
    if (!revealed[reasonIndex]) { revealReason(); return; }
    reasonIndex += 1;
    renderReasons();
  });

  reasonBack.addEventListener('click', function () {
    if (reasonIndex === 0) { go(3); return; }
    reasonIndex -= 1;
    renderReasons();
  });

  function resetReasons() {
    reasonIndex = 0;
    revealed = [];
    renderReasons();
  }

  /* ---------- Screen 5: comfort corner ---------- */

  var lights = slice.call(document.querySelectorAll('#lights .light'));
  var comfort = document.getElementById('comfort');
  var comfortMessages = slice.call(comfort.querySelectorAll('.comfort-msg'));

  function selectLight(chosen) {
    lights.forEach(function (light, index) {
      var active = index === chosen;
      if (active) { light.classList.add('is-lit'); }
      light.classList.toggle('is-active', active);
      light.setAttribute('aria-expanded', active ? 'true' : 'false');
    });

    comfortMessages.forEach(function (message, index) {
      var shown = index === chosen;
      message.classList.toggle('is-shown', shown);
      message.setAttribute('aria-hidden', shown ? 'false' : 'true');
    });

    comfort.classList.toggle('has-selection', chosen >= 0);
    body.style.setProperty('--warmth', String(document.querySelectorAll('#lights .is-lit').length));

    if (chosen >= 0 && comfort.scrollIntoView) {
      comfort.scrollIntoView({ behavior: reducedMotion ? 'auto' : 'smooth', block: 'nearest' });
    }
  }

  lights.forEach(function (light, index) {
    light.addEventListener('click', function () { selectLight(index); });
  });

  function resetComfort() {
    lights.forEach(function (light) { light.classList.remove('is-lit'); });
    selectLight(-1);
  }

  /* ---------- Screen 6: the final moment ---------- */

  var kissButton = document.getElementById('kiss');
  var kissActions = document.getElementById('kiss-actions');
  var closing = document.getElementById('closing');
  var finale = document.getElementById('finale');
  var finaleText = document.getElementById('finale-text');
  var replayButton = document.getElementById('replay');

  function showFinale() {
    kissActions.hidden = true;
    closing.classList.add('is-dimmed');
    finale.hidden = false;

    try { finaleText.focus({ preventScroll: true }); } catch (error) { finaleText.focus(); }
    if (finale.scrollIntoView) {
      finale.scrollIntoView({ behavior: reducedMotion ? 'auto' : 'smooth', block: 'nearest' });
    }
  }

  function resetFinale() {
    finale.hidden = true;
    kissActions.hidden = false;
    closing.classList.remove('is-dimmed');
  }

  kissButton.addEventListener('click', showFinale);

  replayButton.addEventListener('click', function () {
    if (transitioning) { return; }
    go(1);
    setTimeout(function () {
      resetReasons();
      resetComfort();
      resetFinale();
      resetInvite();
    }, reducedMotion ? 0 : 480);
  });

  /* ---------- Start ---------- */

  resetReasons();
  resetComfort();
  dots.forEach(function (dot, index) { dot.classList.toggle('is-current', index === 0); });
})();
