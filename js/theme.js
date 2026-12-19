/* ==========================================================================
   RoomFinder SL – theme.js
   Dark mode. Loaded in <head> (no defer) so the saved theme is applied
   before the page paints, which avoids a flash of the wrong colours.
   Concepts: functions, conditions, events (toggle wired up in nav.js).
   ========================================================================== */
(function () {
  'use strict';

  var KEY = 'rfsl.theme';

  function storedTheme() {
    try { return localStorage.getItem(KEY); } catch (e) { return null; }
  }

  function systemPrefersDark() {
    return !!(window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches);
  }

  /* Priority: the visitor's saved choice, then the device setting, then light */
  function currentTheme() {
    var saved = storedTheme();
    if (saved === 'dark' || saved === 'light') { return saved; }
    return systemPrefersDark() ? 'dark' : 'light';
  }

  function applyTheme(theme) {
    document.documentElement.setAttribute('data-theme', theme);
    var meta = document.querySelector('meta[name="theme-color"]');
    if (meta) { meta.setAttribute('content', theme === 'dark' ? '#0d1624' : '#1F3A5F'); }
  }

  applyTheme(currentTheme());

  window.RFTheme = {
    get: currentTheme,
    set: function (theme) {
      try { localStorage.setItem(KEY, theme); } catch (e) { /* private mode: theme just won't persist */ }
      applyTheme(theme);
    },
    toggle: function () {
      var next = currentTheme() === 'dark' ? 'light' : 'dark';
      this.set(next);
      return next;
    }
  };
})();
