/* ==========================================================================
   RoomFinder SL – saved.js
   "Saved rooms" feature. The list of saved room ids is kept in
   localStorage, so it survives page reloads and works on every page.
   Concepts: functions, conditions, events (a custom event keeps the badge
   counts and the Saved page in step).
   ========================================================================== */
(function (RF) {
  'use strict';

  var KEY = 'rfsl.saved';

  function read() { return RF.store.get(KEY, []); }

  RF.saved = {
    all: read,
    count: function () { return read().length; },
    has: function (id) { return read().indexOf(id) !== -1; },

    /* Add the room if it is not saved yet, otherwise remove it. Returns the new state. */
    toggle: function (id) {
      var list = read();
      var position = list.indexOf(id);
      var nowSaved;
      if (position === -1) { list.push(id); nowSaved = true; }
      else { list.splice(position, 1); nowSaved = false; }
      RF.store.set(KEY, list);
      document.dispatchEvent(new CustomEvent('rf:saved-changed', { detail: { id: id, saved: nowSaved } }));
      return nowSaved;
    },

    /* Make every heart checkbox inside `root` reflect and update the saved list */
    bindHearts: function (root) {
      var self = this;
      RF.qsa('.heart input[data-room]', root).forEach(function (input) {
        input.checked = self.has(input.dataset.room);
        if (input.dataset.bound) { return; }
        input.dataset.bound = 'true';
        input.addEventListener('change', function () {
          var nowSaved = self.toggle(input.dataset.room);
          input.checked = nowSaved;
          RF.toast(nowSaved ? 'Saved to your list' : 'Removed from saved rooms');
        });
      });
    }
  };

  function updateBadges() {
    var count = RF.saved.count();
    RF.qsa('[data-saved-count]').forEach(function (badge) {
      badge.textContent = count;
      badge.hidden = count === 0;
    });
  }

  document.addEventListener('rf:saved-changed', updateBadges);
  document.addEventListener('DOMContentLoaded', function () {
    RF.saved.bindHearts(document);
    updateBadges();
  });
})(window.RF);
