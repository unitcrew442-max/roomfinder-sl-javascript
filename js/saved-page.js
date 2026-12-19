/* ==========================================================================
   RoomFinder SL – saved-page.js
   Draws the rooms the visitor has saved, and an empty state when there are
   none. Un-hearting a room removes it from the page straight away.
   Concepts: DOM manipulation, events, arrays, conditions.
   ========================================================================== */
(function (RF) {
  'use strict';

  var list = RF.qs('#saved-list');
  if (!list) { return; }

  var empty = RF.qs('#saved-empty');
  var tip = RF.qs('#saved-tip');
  var summary = RF.qs('#saved-summary');

  function render() {
    var rooms = RF.saved.all()
      .map(function (id) { return RF.getRoom(id); })
      .filter(Boolean);                                   // ignore ids that no longer exist

    list.replaceChildren.apply(list, rooms.map(function (room) {
      return RF.el('li', {}, [RF.renderRoomCard(room)]);
    }));
    RF.saved.bindHearts(list);

    empty.hidden = rooms.length > 0;
    tip.hidden = rooms.length === 0;
    summary.textContent = rooms.length === 0
      ? 'You have not saved any rooms yet.'
      : rooms.length + (rooms.length === 1 ? ' room saved' : ' rooms saved');
  }

  document.addEventListener('rf:saved-changed', render);
  render();
})(window.RF);
