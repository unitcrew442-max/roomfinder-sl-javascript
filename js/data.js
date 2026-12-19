/* ==========================================================================
   RoomFinder SL – data.js
   The room listings. The search page, listing page, booking page,
   confirmation page and saved page all read from this one list, so a room
   is described in exactly one place.  Add a new object to RF.rooms and it
   appears everywhere.
   ========================================================================== */
window.RF = window.RF || {};

(function (RF) {
  'use strict';

  /* Photo library: file name plus the alt text read out by screen readers */
  var photos = {
    hill:    { src: 'room-hill-station.jpg',      alt: 'Single room with a bed, clothes rail and a wooden study desk beside a sunny window' },
    hillWide:{ src: 'room-hill-station-wide.jpg', alt: 'Close view of the bed and the window with a view over the hills' },
    hillAlt: { src: 'room-wilberforce.jpg',       alt: 'Room with a bed, study desk and a window looking over the hills' },
    hillBed: { src: 'room-mount-aureol.jpg',      alt: 'Corner of the room with a bed, a clothes rail and a bedside table' },
    brook:   { src: 'room-brookfields.jpg',       alt: 'Tidy room with a double bed, a bookshelf and a desk by a large window' },
    brookAlt:{ src: 'room-lumley.jpg',            alt: 'Bright room with a bookshelf, a desk and a double bed' },
    brookBed:{ src: 'room-aberdeen.jpg',          alt: 'Double bed with striped cushions and a bookshelf beside it' }
  };

  RF.facilityMeta = {
    water:       { label: 'Water',       icon: 'droplet', tile: 'mint' },
    electricity: { label: 'Electricity', icon: 'zap',     tile: 'peach' },
    security:    { label: 'Security',    icon: 'shield',  tile: 'blue' },
    wifi:        { label: 'WiFi',        icon: 'wifi',    tile: 'mint' }
  };

  RF.typeLabels = {
    'single': 'Single Room',
    'shared': 'Shared Room',
    'self-contained': 'Self-contained',
    'hostel': 'Hostel Bed'
  };

  RF.rooms = [
    {
      id: 'hill-station', title: 'Bright Single Room near Hill Station', area: 'Hill Station',
      price: 1450, type: 'single', distanceKm: 1.8,
      travel: { mode: 'keke', minutes: 7, campus: 'Limkokwing University', short: 'Limkokwing' },
      facilities: { water: '24/7 tank', electricity: 'EDSA + solar', security: 'Gated yard', wifi: 'Included' },
      landlord: { name: 'Ibrahim Sesay', initials: 'IS', reply: 'Usually replies within 1 hr' },
      images: [photos.hill, photos.hillWide, photos.hillAlt]
    },
    {
      id: 'brookfields', title: 'Quiet Self-contained Room in Brookfields', area: 'Brookfields',
      price: 950, type: 'self-contained', distanceKm: 0.6,
      travel: { mode: 'walk', minutes: 8, campus: 'IPAM', short: 'IPAM' },
      facilities: { water: 'Borehole pump', electricity: 'EDSA', security: 'Night guard' },
      landlord: { name: 'Fatmata Turay', initials: 'FT', reply: 'Usually replies within 2 hrs' },
      images: [photos.brook, photos.brookAlt, photos.brookBed]
    },
    {
      id: 'lumley', title: 'Furnished Room in Lumley', area: 'Lumley',
      price: 1800, type: 'single', distanceKm: 3.2,
      travel: { mode: 'keke', minutes: 10, campus: 'COMAHS', short: 'COMAHS' },
      facilities: { water: 'Tank + mains', electricity: 'EDSA + generator', security: 'Gated + guard', wifi: 'Fibre included' },
      landlord: { name: 'Mohamed Jalloh', initials: 'MJ', reply: 'Usually replies within 1 hr' },
      images: [photos.brookAlt, photos.brook, photos.brookBed]
    },
    {
      id: 'wilberforce', title: 'Sunny Room in Wilberforce', area: 'Wilberforce',
      price: 1300, type: 'single', distanceKm: 4.0,
      travel: { mode: 'keke', minutes: 12, campus: 'Fourah Bay College', short: 'FBC' },
      facilities: { water: 'Mains supply', electricity: 'EDSA', security: 'Gated yard' },
      landlord: { name: 'Salamatu Bah', initials: 'SB', reply: 'Usually replies within 3 hrs' },
      images: [photos.hillAlt, photos.hill, photos.hillBed]
    },
    {
      id: 'mount-aureol', title: 'Shared Room near Mount Aureol', area: 'Mount Aureol',
      price: 1200, type: 'shared', distanceKm: 0.5,
      travel: { mode: 'walk', minutes: 6, campus: 'Fourah Bay College', short: 'FBC' },
      facilities: { water: '24/7 tank', electricity: 'EDSA + solar', security: 'Gated yard' },
      landlord: { name: 'Alusine Bangura', initials: 'AB', reply: 'Usually replies within 1 hr' },
      images: [photos.hillBed, photos.hill, photos.hillAlt]
    },
    {
      id: 'aberdeen', title: 'Hostel Bed in Aberdeen', area: 'Aberdeen',
      price: 700, type: 'hostel', distanceKm: 2.9,
      travel: { mode: 'keke', minutes: 9, campus: 'Limkokwing University', short: 'Limkokwing' },
      facilities: { water: 'Shared tank', electricity: 'EDSA', security: 'Night guard', wifi: 'Common room' },
      landlord: { name: 'Hawa Sillah', initials: 'HS', reply: 'Usually replies within 2 hrs' },
      images: [photos.brookBed, photos.brook, photos.brookAlt]
    }
  ];

  RF.getRoom = function (id) {
    return RF.rooms.find(function (room) { return room.id === id; }) || null;
  };

  /* "7 min keke to Limkokwing" */
  RF.travelText = function (room) {
    var mode = room.travel.mode === 'walk' ? 'walk' : 'keke';
    return room.travel.minutes + ' min ' + mode + ' to ' + room.travel.short;
  };
})(window.RF);
