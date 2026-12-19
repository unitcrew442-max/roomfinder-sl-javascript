/* ==========================================================================
   RoomFinder SL – slider.js
   Feature 4: image slider for the room photos.
   Previous / next buttons, dot indicators, a "2 / 3" counter, swiping on
   touch screens (native scroll-snap) and the left / right arrow keys.
   Concepts: DOM manipulation, events, functions, conditions.
   ========================================================================== */
(function (RF) {
  'use strict';

  RF.initSlider = function (slider) {
    var track = RF.qs('.slider__track', slider);
    var slides = RF.qsa('.slider__track > li', slider);
    var prev = RF.qs('.slider__btn--prev', slider);
    var next = RF.qs('.slider__btn--next', slider);
    var dotsBox = RF.qs('.slider__dots', slider);
    var counter = RF.qs('.slider__count', slider);
    var index = 0;
    var ticking = false;

    var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    var multiple = slides.length > 1;

    /* Dots: one button per photo */
    dotsBox.replaceChildren();
    var dots = slides.map(function (slide, i) {
      var dot = RF.el('button', { type: 'button', class: 'slider__dot', 'aria-label': 'Show photo ' + (i + 1) });
      dot.addEventListener('click', function () { goTo(i); });
      dotsBox.append(dot);
      slide.setAttribute('aria-label', (i + 1) + ' of ' + slides.length);
      return dot;
    });

    function update() {
      dots.forEach(function (dot, i) {
        if (i === index) { dot.setAttribute('aria-current', 'true'); }
        else { dot.removeAttribute('aria-current'); }
      });
      counter.textContent = (index + 1) + ' / ' + slides.length;
    }

    function goTo(target) {
      /* Wrap around at both ends */
      index = (target + slides.length) % slides.length;
      track.scrollTo({ left: index * track.clientWidth, behavior: reduceMotion ? 'auto' : 'smooth' });
      update();
    }

    prev.addEventListener('click', function () { goTo(index - 1); });
    next.addEventListener('click', function () { goTo(index + 1); });

    /* Keep the dots right when the visitor swipes or scrolls the photos */
    track.addEventListener('scroll', function () {
      if (ticking) { return; }
      ticking = true;
      window.requestAnimationFrame(function () {
        var nearest = Math.round(track.scrollLeft / track.clientWidth);
        if (nearest !== index) { index = nearest; update(); }
        ticking = false;
      });
    });

    track.addEventListener('keydown', function (event) {
      if (event.key === 'ArrowRight') { event.preventDefault(); goTo(index + 1); }
      if (event.key === 'ArrowLeft') { event.preventDefault(); goTo(index - 1); }
    });

    /* Keep the current photo in view if the window is resized */
    window.addEventListener('resize', RF.debounce(function () {
      track.scrollTo({ left: index * track.clientWidth, behavior: 'auto' });
    }, 150));

    prev.hidden = next.hidden = dotsBox.hidden = counter.hidden = !multiple;
    update();
    return { goTo: goTo };
  };
})(window.RF);
