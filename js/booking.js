/* ==========================================================================
   RoomFinder SL – booking.js
   Book-a-viewing form:
   - shows the room being booked (from ?room=...)
   - builds the next seven dates from today's date, so they never go stale
   - disables time slots that have already passed today
   - validates name, phone, date, time and message
   - refuses a duplicate booking for the same room, day and time
   - saves the booking in localStorage and moves on to the confirmation page
   Concepts: DOM manipulation, events, functions, conditions, loops, Date.
   ========================================================================== */
(function (RF) {
  'use strict';

  var form = RF.qs('#booking-form');
  if (!form) { return; }

  var BOOKINGS_KEY = 'rfsl.bookings';
  var LAST_SLOT_HOUR = 16;               // the latest viewing starts at 4 pm
  var room = RF.getRoom(RF.params.get('room')) || RF.rooms[0];

  /* ---- Room summary ----------------------------------------------------- */
  function renderSummary() {
    var img = RF.qs('#sum-img');
    img.src = 'images/' + room.images[0].src;
    img.alt = 'Photo of ' + room.title;
    RF.qs('#sum-price').textContent = 'NLe ' + RF.formatPrice(room.price) + '/mo';
    RF.qs('#sum-title').textContent = room.title;
    RF.qs('#sum-meta').textContent = room.area + ' \u00b7 Landlord: ' + room.landlord.name;
    RF.qs('#back-link').setAttribute('href', 'listing-details.html?room=' + room.id);
    form.elements.room.value = room.id;
  }

  /* ---- Dates: today (if a slot is still left) plus the next six days ------ */
  function buildDates() {
    var box = RF.qs('#date-options');
    var now = new Date();
    var first = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    if (now.getHours() >= LAST_SLOT_HOUR) { first.setDate(first.getDate() + 1); }   // too late today

    var options = [];
    for (var i = 0; i < 7; i++) {
      var day = new Date(first.getFullYear(), first.getMonth(), first.getDate() + i);
      var id = 'd-' + i;
      options.push(RF.el('div', { class: 'choice choice--date' }, [
        RF.el('input', { type: 'radio', name: 'date', id: id, value: RF.toIsoDate(day) }),
        RF.el('label', { for: id }, [
          RF.el('span', { class: 'dow', text: RF.dayName(day, true) }),
          RF.el('span', { class: 'day', text: String(day.getDate()) }),
          RF.el('span', { class: 'mon', text: RF.monthName(day, true) })
        ])
      ]));
    }
    box.replaceChildren.apply(box, options);
    box.firstElementChild.firstElementChild.checked = true;     // first date selected by default
  }

  /* ---- Time slots: grey out the ones that have gone for today ------------ */
  function refreshTimes() {
    var chosen = form.elements.date.value;
    var now = new Date();
    var isToday = chosen === RF.toIsoDate(now);
    var minutesNow = now.getHours() * 60 + now.getMinutes();

    RF.qsa('#time-options input').forEach(function (input) {
      var startMinutes = Number(input.value.split(':')[0]) * 60;
      var passed = isToday && startMinutes <= minutesNow + 60;    // need at least an hour's notice
      input.disabled = passed;
      if (passed && input.checked) { input.checked = false; }
    });
  }

  /* ---- Message counter ---------------------------------------------------- */
  var note = RF.qs('#note');
  var noteCount = RF.qs('#note-count');
  function updateCount() { noteCount.textContent = note.value.length + ' / 300'; }
  note.addEventListener('input', updateCount);

  /* ---- Start-up: the controls must exist before validation is attached ----- */
  renderSummary();
  buildDates();
  refreshTimes();
  updateCount();
  form.addEventListener('change', function (event) {
    if (event.target.name === 'date') { refreshTimes(); }
  });

  /* ---- Validation --------------------------------------------------------- */
  var v = RF.validate.rules;
  var validator = RF.validate.attach(form, [
    { name: 'date', errorId: 'date-error', rules: [v.required('Please choose a date for your viewing.')] },
    { name: 'time', errorId: 'time-error', rules: [v.required('Please choose a time slot.')] },
    { name: 'fullname', errorId: 'name-error', rules: [
      v.required('Please enter your full name.'),
      v.minLength(3, 'Your name should be at least 3 characters.'),
      v.maxLength(60, 'Your name should be 60 characters or fewer.'),
      v.pattern(/^[A-Za-z][A-Za-z .'-]*$/, 'Use letters only. Spaces, hyphens and apostrophes are fine.')
    ] },
    { name: 'phone', errorId: 'phone-error', rules: [
      v.required('Please enter a phone number so the landlord can reach you.'),
      v.phone('Enter a Sierra Leone number, for example +232 76 123 456 or 076 123 456.')
    ] },
    { name: 'note', errorId: 'note-error', rules: [
      v.maxLength(300, 'Please keep your message to 300 characters or fewer.')
    ] }
  ], save);

  /* ---- Save and continue -------------------------------------------------- */
  function save() {
    var booking = {
      id: 'BK' + Date.now().toString(36).toUpperCase(),
      roomId: room.id,
      date: form.elements.date.value,
      time: form.elements.time.value,
      name: form.elements.fullname.value.trim(),
      phone: form.elements.phone.value.trim(),
      note: form.elements.note.value.trim(),
      createdAt: new Date().toISOString()
    };

    var all = RF.store.get(BOOKINGS_KEY, []);
    var duplicate = all.some(function (b) {
      return b.roomId === booking.roomId && b.date === booking.date && b.time === booking.time;
    });
    if (duplicate) {
      validator.fail('time', 'You have already asked to view this room at that time. Please pick another slot.');
      return;
    }

    all.push(booking);
    if (!RF.store.set(BOOKINGS_KEY, all)) {
      RF.toast('Could not save your booking in this browser. Please allow site storage and try again.');
      return;
    }
    RF.store.set('rfsl.lastBooking', booking.id);
    window.location.href = 'confirmation.html?booking=' + encodeURIComponent(booking.id);
  }

})(window.RF);
