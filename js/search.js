/* ==========================================================================
   RoomFinder SL – search.js
   Feature 3: live room search and filters.
   Typing in the search box or changing a filter re-draws the list straight
   away, updates the "N rooms found" count and the address bar, and shows a
   friendly message when nothing matches.
   Concepts: DOM manipulation, events, functions, conditions, arrays.
   ========================================================================== */
(function (RF) {
  'use strict';

  var form = RF.qs('#search-form');
  var list = RF.qs('#results');
  if (!form || !list) { return; }

  var fields = {
    q: RF.qs('#q'),
    price: RF.qs('#f-price'),
    area: RF.qs('#f-area'),
    type: RF.qs('#f-type'),
    facility: RF.qs('#f-fac'),
    sort: RF.qs('#f-sort')
  };
  var countEl = RF.qs('#results-count');
  var emptyEl = RF.qs('#no-results');
  var clearBtn = RF.qs('#clear-filters');

  /* Fill the "Area" menu from the data so it can never be out of date */
  function fillAreas() {
    var areas = RF.rooms.map(function (r) { return r.area; });
    areas.filter(function (a, i) { return areas.indexOf(a) === i; }).sort().forEach(function (area) {
      fields.area.append(RF.el('option', { value: area, text: area }));
    });
  }

  /* Set the controls from the address bar. The home page search sends
     location, max_price and room_type; this page uses q, price and type. */
  function readParams() {
    var p = RF.params;
    fields.q.value = p.get('q') || p.get('location') || '';
    setSelect(fields.price, p.get('price') || p.get('max_price'));
    setSelect(fields.area, p.get('area'));
    setSelect(fields.type, p.get('type') || p.get('room_type'));
    setSelect(fields.facility, p.get('facility'));
    setSelect(fields.sort, p.get('sort'));
  }

  /* Only accept a value the menu actually offers */
  function setSelect(select, value) {
    var offered = Array.from(select.options).some(function (o) { return o.value === value; });
    select.value = offered ? value : '';
  }

  function currentFilters() {
    return {
      q: fields.q.value.trim(),
      price: fields.price.value,
      area: fields.area.value,
      type: fields.type.value,
      facility: fields.facility.value,
      sort: fields.sort.value
    };
  }

  /* Does one room pass every active filter? */
  function matches(room, f) {
    if (f.price && room.price > Number(f.price)) { return false; }
    if (f.area && room.area !== f.area) { return false; }
    if (f.type && room.type !== f.type) { return false; }
    if (f.facility && !room.facilities[f.facility]) { return false; }

    if (f.q) {
      var haystack = [room.title, room.area, RF.typeLabels[room.type], room.travel.campus, room.travel.short]
        .join(' ').toLowerCase();
      /* "Brookfields, Lumley" means either place; words inside one phrase must all appear */
      var phrases = f.q.toLowerCase().split(',').map(function (s) { return s.trim(); }).filter(Boolean);
      var found = phrases.some(function (phrase) {
        return phrase.split(/\s+/).every(function (word) { return haystack.indexOf(word) !== -1; });
      });
      if (!found) { return false; }
    }
    return true;
  }

  function sortRooms(rooms, sort) {
    var copy = rooms.slice();
    if (sort === 'price-asc') { copy.sort(function (a, b) { return a.price - b.price; }); }
    if (sort === 'price-desc') { copy.sort(function (a, b) { return b.price - a.price; }); }
    if (sort === 'distance') { copy.sort(function (a, b) { return a.distanceKm - b.distanceKm; }); }
    return copy;
  }

  function render() {
    var f = currentFilters();
    var results = sortRooms(RF.rooms.filter(function (room) { return matches(room, f); }), f.sort);

    list.replaceChildren.apply(list, results.map(function (room) {
      return RF.el('li', {}, [RF.renderRoomCard(room)]);
    }));
    RF.saved.bindHearts(list);

    countEl.textContent = results.length + (results.length === 1 ? ' room found' : ' rooms found');
    emptyEl.hidden = results.length > 0;

    /* Highlight each menu that has a value chosen */
    ['price', 'area', 'type', 'facility', 'sort'].forEach(function (key) {
      fields[key].classList.toggle('chip--active', fields[key].value !== '');
    });
    clearBtn.hidden = !(f.q || f.price || f.area || f.type || f.facility);

    updateAddressBar(f);
  }

  /* Keep the URL shareable, e.g. search.html?area=Lumley&price=1500 */
  function updateAddressBar(f) {
    var query = new URLSearchParams();
    Object.keys(f).forEach(function (key) { if (f[key]) { query.set(key, f[key]); } });
    var text = query.toString();
    try { history.replaceState(null, '', text ? '?' + text : window.location.pathname); }
    catch (e) { /* some browsers refuse this for local files; the filters still work */ }
  }

  function clearFilters() {
    fields.q.value = '';
    ['price', 'area', 'type', 'facility', 'sort'].forEach(function (key) { fields[key].value = ''; });
    render();
    fields.q.focus();
  }

  /* ---- Wire up ---------------------------------------------------------- */
  fillAreas();
  readParams();
  render();

  fields.q.addEventListener('input', RF.debounce(render, 150));
  ['price', 'area', 'type', 'facility', 'sort'].forEach(function (key) {
    fields[key].addEventListener('change', render);
  });
  form.addEventListener('submit', function (event) { event.preventDefault(); render(); });
  clearBtn.addEventListener('click', clearFilters);
  RF.qs('#reset-from-empty').addEventListener('click', clearFilters);
})(window.RF);
