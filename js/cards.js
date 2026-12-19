/* ==========================================================================
   RoomFinder SL – cards.js
   Builds a room card (the same markup the static pages use) from a room
   object. Used by the search page and the saved page.
   Concepts: functions, DOM manipulation.
   ========================================================================== */
(function (RF) {
  'use strict';

  RF.renderRoomCard = function (room) {
    var photo = room.images[0];

    var media = RF.el('div', { class: 'room-card__media' }, [
      RF.el('img', { src: 'images/' + photo.src, alt: photo.alt, width: 900, height: 426, loading: 'lazy' }),
      RF.el('span', { class: 'badge-verified room-card__badge' }, [RF.icon('verified'), 'Verified']),
      RF.el('label', { class: 'heart' }, [
        RF.el('input', { type: 'checkbox', 'data-room': room.id, 'aria-label': 'Save ' + room.title }),
        RF.icon('heart')
      ])
    ]);

    var link = RF.el('a', { href: 'listing-details.html?room=' + room.id }, [
      RF.el('span', { class: 'visually-hidden', text: room.title + ', ' }),
      'NLe ' + RF.formatPrice(room.price) + '/mo'
    ]);

    var facilities = RF.el('ul', { class: 'room-card__facilities', 'aria-label': 'Facilities' });
    Object.keys(RF.facilityMeta).forEach(function (key) {
      if (room.facilities[key]) {
        var meta = RF.facilityMeta[key];
        facilities.append(RF.el('li', {}, [RF.icon(meta.icon), meta.label]));
      }
    });

    var body = RF.el('div', { class: 'room-card__body' }, [
      RF.el('div', { class: 'room-card__row' }, [
        RF.el('h3', { class: 'room-card__price' }, [link]),
        RF.el('p', { class: 'room-card__area', text: room.area })
      ]),
      RF.el('p', { class: 'room-card__meta' }, [RF.icon(room.travel.mode, 'icon--sm'), RF.travelText(room)]),
      facilities
    ]);

    return RF.el('article', { class: 'room-card' }, [media, body]);
  };
})(window.RF);
