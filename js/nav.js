/* ==========================================================================
   RoomFinder SL – nav.js
   Feature 1: mobile navigation menu (hamburger button).
   Feature 2: dark mode toggle button.
   Concepts: DOM manipulation (hidden / aria attributes), events (click,
   keydown, media-query change), functions, conditions.
   ========================================================================== */
(function (RF) {
  'use strict';

  /* ---- Mobile menu ------------------------------------------------------ */
  function initMenu() {
    var button = RF.qs('.menu-toggle');
    var panel = RF.qs('#site-menu');
    if (!button || !panel) { return; }

    function setOpen(open) {
      panel.hidden = !open;
      button.setAttribute('aria-expanded', String(open));
      button.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    }

    button.addEventListener('click', function () { setOpen(panel.hidden); });

    /* A click anywhere else closes it */
    document.addEventListener('click', function (event) {
      var outside = !panel.contains(event.target) && !button.contains(event.target);
      if (!panel.hidden && outside) { setOpen(false); }
    });

    /* Escape closes it and returns focus to the button (keyboard users) */
    document.addEventListener('keydown', function (event) {
      if (event.key === 'Escape' && !panel.hidden) {
        setOpen(false);
        button.focus();
      }
    });

    /* Following a link also closes it */
    panel.addEventListener('click', function (event) {
      if (event.target.closest('a')) { setOpen(false); }
    });

    /* Growing the window to desktop size swaps to the full navigation */
    window.matchMedia('(min-width: 1024px)').addEventListener('change', function (event) {
      if (event.matches) { setOpen(false); }
    });
  }

  /* ---- Dark mode toggle ------------------------------------------------- */
  function initThemeToggle() {
    var buttons = RF.qsa('.theme-toggle');
    if (!buttons.length || !window.RFTheme) { return; }

    function refreshLabels() {
      var dark = window.RFTheme.get() === 'dark';
      buttons.forEach(function (btn) {
        btn.setAttribute('aria-label', dark ? 'Switch to light mode' : 'Switch to dark mode');
      });
    }

    buttons.forEach(function (btn) {
      btn.addEventListener('click', function () {
        var theme = window.RFTheme.toggle();
        refreshLabels();
        RF.toast(theme === 'dark' ? 'Dark mode on' : 'Light mode on');
      });
    });
    refreshLabels();
  }

  document.addEventListener('DOMContentLoaded', function () {
    initMenu();
    initThemeToggle();
  });
})(window.RF);
