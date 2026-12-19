/* ==========================================================================
   RoomFinder SL – utils.js
   Small helpers shared by every page. Everything lives on one global
   namespace, `RF`, so the scripts work when index.html is opened straight
   from a folder (ES modules would be blocked by the browser there).
   ========================================================================== */
window.RF = window.RF || {};

(function (RF) {
  'use strict';

  /* ---- DOM shortcuts ---------------------------------------------------- */
  RF.qs = function (selector, root) { return (root || document).querySelector(selector); };
  RF.qsa = function (selector, root) { return Array.from((root || document).querySelectorAll(selector)); };
  RF.params = new URLSearchParams(window.location.search);

  /* Build an element without innerHTML, so user-supplied text can never be
     interpreted as markup.  RF.el('p', { class: 'note', text: 'Hi' }, [child]) */
  RF.el = function (tag, attrs, children) {
    var node = document.createElement(tag);
    Object.keys(attrs || {}).forEach(function (key) {
      var value = attrs[key];
      if (value === false || value === null || value === undefined) { return; }
      if (key === 'text') { node.textContent = value; }
      else if (key === 'class') { node.className = value; }
      else { node.setAttribute(key, value === true ? '' : value); }
    });
    [].concat(children || []).forEach(function (child) {
      if (child !== null && child !== undefined) { node.append(child); }
    });
    return node;
  };

  /* Inline SVG icon that points at the sprite at the top of each page */
  var SVG_NS = 'http://www.w3.org/2000/svg';
  RF.icon = function (name, extraClass) {
    var svg = document.createElementNS(SVG_NS, 'svg');
    svg.setAttribute('class', ('icon ' + (extraClass || '')).trim());
    svg.setAttribute('aria-hidden', 'true');
    svg.setAttribute('focusable', 'false');
    var use = document.createElementNS(SVG_NS, 'use');
    use.setAttribute('href', '#i-' + name);
    svg.appendChild(use);
    return svg;
  };

  /* ---- Storage (localStorage wrapped so a blocked store never crashes) -- */
  RF.store = {
    get: function (key, fallback) {
      try {
        var raw = localStorage.getItem(key);
        return raw === null ? fallback : JSON.parse(raw);
      } catch (e) { return fallback; }
    },
    set: function (key, value) {
      try { localStorage.setItem(key, JSON.stringify(value)); return true; }
      catch (e) { return false; }
    }
  };

  /* ---- Formatting ------------------------------------------------------- */
  RF.formatPrice = function (n) { return Number(n).toLocaleString('en-GB'); };
  RF.pad = function (n) { return String(n).padStart(2, '0'); };

  RF.toIsoDate = function (date) {
    return date.getFullYear() + '-' + RF.pad(date.getMonth() + 1) + '-' + RF.pad(date.getDate());
  };
  RF.parseIsoDate = function (iso) {
    var p = iso.split('-').map(Number);
    return new Date(p[0], p[1] - 1, p[2]);
  };
  /* Day and month names are written out here (not taken from the browser's
     language settings) so every browser prints exactly the same wording. */
  var DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  var MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
  RF.dayName = function (date, short) { var n = DAYS[date.getDay()]; return short ? n.slice(0, 3) : n; };
  RF.monthName = function (date, short) { var n = MONTHS[date.getMonth()]; return short ? n.slice(0, 3) : n; };
  RF.formatLongDate = function (iso) {
    var d = RF.parseIsoDate(iso);
    return RF.dayName(d) + ' ' + d.getDate() + ' ' + RF.monthName(d) + ' ' + d.getFullYear();
  };
  RF.formatTime = function (hhmm) {
    var p = hhmm.split(':').map(Number);
    return (((p[0] + 11) % 12) + 1) + ':' + RF.pad(p[1]) + ' ' + (p[0] >= 12 ? 'PM' : 'AM');
  };

  RF.debounce = function (fn, wait) {
    var timer;
    return function () {
      var args = arguments;
      clearTimeout(timer);
      timer = setTimeout(function () { fn.apply(null, args); }, wait);
    };
  };

  /* Short message at the bottom of the screen, announced to screen readers */
  RF.toast = function (message) {
    var region = RF.qs('#toast-region');
    if (!region) {
      region = RF.el('div', { id: 'toast-region', class: 'toast-region', role: 'status', 'aria-live': 'polite' });
      document.body.append(region);
    }
    var toast = RF.el('p', { class: 'toast', text: message });
    region.append(toast);
    setTimeout(function () { toast.remove(); }, 2600);
  };
})(window.RF);
