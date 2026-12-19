/* ==========================================================================
   RoomFinder SL – confirmation.js
   Shows the booking that was just made (read back from localStorage using
   the reference in the address, falling back to the latest booking).
   Concepts: DOM manipulation, conditions, functions.
   ========================================================================== */
(function (RF) {
  'use strict';

  var details = RF.qs('#booking-details');
  if (!details) { return; }

  var all = RF.store.get('rfsl.bookings', []);
  var wanted = RF.params.get('booking') || RF.store.get('rfsl.lastBooking', '');
  var booking = all.filter(function (b) { return b.id === wanted; })[0];
  var room = booking ? RF.getRoom(booking.roomId) : null;

  if (!booking || !room) {
    details.hidden = true;
    RF.qs('#no-booking').hidden = false;
    RF.qs('#confirm-heading').textContent = 'No booking found';
    RF.qs('#confirm-lead').textContent = 'We could not find a recent viewing request in this browser.';
    RF.qs('#confirm-check').hidden = true;
    return;
  }

  // Helper to safely build image src URLs
  function getSafeImageSrc(src) {
    // Allow only simple filenames with safe extensions
    var allowed = /^[a-zA-Z0-9_\-]+\.(jpg|jpeg|png|gif|webp)$/i;
    if (allowed.test(src)) {
      return 'images/' + src;
    }
    // Fallback to a known safe placeholder image
    return 'images/placeholder.png';
  }

  var img = RF.qs('#sum-img');
  img.src = getSafeImageSrc(room.images[0].src);
  img.alt = 'Photo of ' + room.title;
  RF.qs('#sum-price').textContent = 'NLe ' + RF.formatPrice(room.price) + '/mo';
  RF.qs('#sum-title').textContent = room.title;
  RF.qs('#sum-meta').textContent = room.area + ' \u00b7 Landlord: ' + room.landlord.name;

  RF.qs('#appointment-when').textContent = RF.formatLongDate(booking.date) + ' at ' + RF.formatTime(booking.time);
  RF.qs('#appointment-who').textContent =
    'Requested by ' + booking.name + '. ' + room.landlord.name + ' will confirm by phone on ' + booking.phone + '.';
  RF.qs('#booking-ref').textContent = 'Reference: ' + booking.id;
  document.title = 'Viewing requested for ' + room.area + ' | RoomFinder SL';
})(window.RF);
