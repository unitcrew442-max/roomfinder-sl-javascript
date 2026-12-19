/* ==========================================================================
   RoomFinder SL – details.js
   Fills the listing page from the room named in the address
   (listing-details.html?room=lumley) and starts the photo slider.
   Concepts: DOM manipulation, functions, conditions, arrays.
   ========================================================================== */
(function (RF) {
  'use strict';

  var page = RF.qs('#listing');
  if (!page) { return; }

  var requested = RF.params.get('room');
  var room = requested ? RF.getRoom(requested) : RF.rooms[0];

  /* Unknown room id: say so instead of showing the wrong room */
  if (!room) {
    page.hidden = true;
    RF.qs('#not-found').hidden = false;
    document.title = 'Room not found | RoomFinder SL';
    return;
  }

  function setText(selector, value) { RF.qs(selector).textContent = value; }

  function renderGallery() {
    var track = RF.qs('#gallery-track');
    track.replaceChildren.apply(track, room.images.map(function (photo) {
      return RF.el('li', { role: 'group', 'aria-roledescription': 'slide' }, [
        RF.el('img', { src: 'images/' + photo.src, alt: photo.alt, width: 900, height: 426 })
      ]);
    }));
    RF.initSlider(RF.qs('#gallery'));
  }

  function renderFacilities() {
    var grid = RF.qs('#facility-list');
    var items = Object.keys(RF.facilityMeta)
      .filter(function (key) { return room.facilities[key]; })
      .map(function (key) {
        var meta = RF.facilityMeta[key];
        return RF.el('li', { class: 'facility' }, [
          RF.el('span', { class: 'tile tile--' + meta.tile }, [RF.icon(meta.icon)]),
          RF.el('div', {}, [
            RF.el('strong', { text: meta.label }),
            RF.el('span', { text: room.facilities[key] })
          ])
        ]);
      });
    grid.replaceChildren.apply(grid, items);
  }

  function render() {
    var price = 'NLe ' + RF.formatPrice(room.price);

    document.title = room.title + ' | RoomFinder SL';
    RF.qs('meta[name="description"]').setAttribute('content',
      'Verified ' + RF.typeLabels[room.type].toLowerCase() + ' at ' + room.area + ', ' + price +
      ' a month, ' + RF.travelText(room) + '.');

    setText('#room-type', RF.typeLabels[room.type]);
    setText('#room-title', room.title);
    setText('#room-price', price + ' ');
    RF.qs('#room-price').append(RF.el('small', { text: '/ month' }));
    setText('#room-area', room.area);
    setText('#cta-price', price + ' ');
    RF.qs('#cta-price').append(RF.el('small', { text: '/ month' }));

    setText('#distance-km', room.distanceKm.toFixed(1) + ' km away');
    setText('#map-campus', room.travel.campus);
    RF.qs('#map-sketch').setAttribute('aria-label',
      'Sketch map: the room is about ' + room.distanceKm.toFixed(1) + ' kilometres from ' + room.travel.campus);
    setText('#travel-text', RF.travelText(room).replace(' to ' + room.travel.short, ' to ' + room.travel.campus));
    RF.qs('#travel-icon use').setAttribute('href', '#i-' + room.travel.mode);

    setText('#landlord-avatar', room.landlord.initials);
    setText('#landlord-name', room.landlord.name);
    setText('#landlord-reply', 'Verified landlord \u00b7 ' + room.landlord.reply);

    RF.qs('#book-link').setAttribute('href', 'book-viewing.html?room=' + room.id);
    var heart = RF.qs('#gallery .heart input');
    heart.dataset.room = room.id;
    heart.setAttribute('aria-label', 'Save ' + room.title);

    renderGallery();
    renderFacilities();
    RF.saved.bindHearts(page);
  }

  render();
})(window.RF);
