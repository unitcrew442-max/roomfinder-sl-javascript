# RoomFinder SL (Assignment 3: Interactive Website)

RoomFinder SL is a verified student accommodation finder for Freetown, Sierra Leone. This is the **JavaScript version** of the Assignment 2 site, for **MULT214 Web Technology, Assignment 3: Interactive Responsive Website** (Limkokwing University of Creative Technology, Sierra Leone).

- **Live site:** _add your GitHub Pages link here after publishing_
- **Repository:** _add your GitHub repository link here_
- **Technology:** HTML5, CSS3 and plain JavaScript (no frameworks, no libraries)

## Interactive features

The brief asks for at least four. This site has seven.

| # | Feature | Where to try it | Code |
|---|---------|-----------------|------|
| 1 | **Mobile navigation menu**: hamburger button, closes with Escape, outside click or a link | Any page on a phone-sized window | `js/nav.js` |
| 2 | **Live room search and filters**: text search, price, area, room type, facilities, sorting, shareable URL, empty state | `search.html` | `js/search.js` |
| 3 | **Form validation**: booking form and contact form with inline error messages | `book-viewing.html`, `contact.html` | `js/validate.js`, `booking.js`, `contact.js` |
| 4 | **Image slider**: previous/next buttons, dots, counter, swipe, arrow keys | `listing-details.html?room=hill-station` | `js/slider.js` |
| 5 | **Dark mode**: follows the device setting, remembers the visitor's choice | Moon/sun button in the header | `js/theme.js`, `js/nav.js` |
| 6 | **Saved rooms**: heart a room, see a live count, view the list later | Hearts on cards, `saved.html` | `js/saved.js`, `js/saved-page.js` |
| 7 | **Dynamic room pages and booking**: one page template shows any room; dates are built from today's date; past time slots are disabled; duplicate bookings are refused; the confirmation page reads the saved booking | `listing-details.html`, `book-viewing.html`, `confirmation.html` | `js/details.js`, `booking.js`, `confirmation.js` |

## The four required JavaScript concepts

| Concept | Examples in this project |
|---------|--------------------------|
| **DOM manipulation** | `search.js` redraws the results list; `details.js` fills the room page; `booking.js` builds the date buttons; `RF.el()` in `utils.js` creates elements safely without `innerHTML` |
| **Events** | `click`, `input`, `change`, `blur`, `submit`, `keydown`, `scroll`, a media-query `change` listener and a custom `rf:saved-changed` event (`nav.js`, `search.js`, `validate.js`, `slider.js`, `saved.js`) |
| **Functions** | Small named functions throughout, a reusable rule-based validator (`validate.js`), a card builder (`cards.js`) and shared helpers (`utils.js`) |
| **Conditions** | Filtering rules in `search.js`; validation rules; "too late to book today" and "slot already passed" logic in `booking.js`; unknown room and empty-list handling |

## Folder structure

```
roomfinder-sl-a3/
├── index.html  search.html  listing-details.html  book-viewing.html
├── confirmation.html  about.html  services.html  contact.html  saved.html
├── css/style.css            one stylesheet (sections 21-22 are new: components + dark theme)
├── js/
│   ├── theme.js             dark mode (loaded in <head> to avoid a flash)
│   ├── utils.js             helpers shared by all pages
│   ├── data.js              the room listings (single source of truth)
│   ├── saved.js             saved-rooms store and heart buttons
│   ├── nav.js               mobile menu and theme button
│   ├── cards.js             builds a room card
│   ├── search.js            search page
│   ├── slider.js            photo slider
│   ├── details.js           listing page
│   ├── validate.js          form validation engine
│   ├── booking.js           booking form
│   ├── confirmation.js      confirmation page
│   ├── contact.js           contact form
│   └── saved-page.js        saved rooms page
├── images/
├── testing/                 test report, automated tests, screenshots
└── README.md
```

## How it works

- `js/data.js` holds every room once. The search page, room page, booking page, confirmation page and saved page all read from it, so adding a room means adding one object.
- Pages are linked with the room id in the address, for example `listing-details.html?room=lumley` and `book-viewing.html?room=lumley`.
- Saved rooms, bookings, contact messages and the theme are stored in the browser's `localStorage`. There is no server, so nothing leaves the visitor's device.
- Scripts are plain `<script>` files that share one `RF` object, so the site works when `index.html` is opened straight from a folder.
- The HTML pages still contain useful fallback content (for example the room list) if JavaScript is switched off.

## Running it

No build step. Open `index.html` in a browser, or serve the folder (for example with the VS Code "Live Server" extension).

## Testing

See [`testing/TESTING.md`](testing/TESTING.md): 61 automated tests (all passing in Chromium), a bug log, a manual cross-browser checklist and screenshot evidence.

## Credits

Interface designs and room photos were generated with Google Stitch for Assignment 1. Several listings reuse differently cropped versions of the same photos. Icons are inline SVG.
