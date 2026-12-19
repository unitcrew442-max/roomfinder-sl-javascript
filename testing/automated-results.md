Run on Chromium 158.0.8127.107 on 18 Dec 2026. **61 of 61 tests passed.**

| ID | Feature | Test action | Expected result | Actual result | Result |
|----|---------|-------------|-----------------|---------------|--------|
| N1 | Mobile navigation | Tap the hamburger button on a phone | Menu panel opens, button reports aria-expanded=true | Menu opened and aria-expanded became true | Pass |
| N2 | Mobile navigation | Press Escape while the menu is open | Menu closes and focus returns to the hamburger button | Menu closed; focus back on the button | Pass |
| N3 | Mobile navigation | Tap outside the open menu | Menu closes | Menu closed after tapping the page | Pass |
| N4 | Mobile navigation | Choose 'Services' in the menu | Services page opens and the menu is closed | Navigated to services.html with the menu closed | Pass |
| N5 | Mobile navigation | Open the site on a 1366px desktop window | Hamburger hidden, full navigation bar visible | Hamburger hidden; desktop navigation visible | Pass |
| D1 | Dark mode | Press the moon button | <html> gets data-theme=dark and the page background darkens | Background changed from rgb(247, 250, 252) to rgb(13, 22, 36) | Pass |
| D2 | Dark mode | Switch to dark, then reload the page | Dark mode is remembered (localStorage) | Still dark after reload; localStorage holds 'dark' | Pass |
| D3 | Dark mode | Press the toggle twice | Returns to light mode and the button label updates | Back to light; label reads 'Switch to dark mode' | Pass |
| D4 | Dark mode | First visit on a device set to dark mode | Site starts in dark mode without any click | Followed the device setting (prefers-color-scheme: dark) | Pass |
| D5 | Dark mode | Open every page in dark mode and look for unreadable text | Text colour differs strongly from background on all pages | Heading/background contrast is at least 4.5:1 on all 9 pages | Pass |
| S1 | Room search & filters | Open the search page | All 6 rooms are listed | 6 cards; heading '6 rooms found' | Pass |
| S2 | Room search & filters | Type 'lumley' in the search box | Only the Lumley room remains; heading says '1 room found' | 1 card (Lumley); heading '1 room found' | Pass |
| S3 | Room search & filters | Type 'brookfields, lumley' | Rooms from either place (2) | 2 cards | Pass |
| S4 | Room search & filters | Search by campus name 'FBC' | Rooms near Fourah Bay College (Wilberforce and Mount Aureol) | Found: Wilberforce, Mount Aureol | Pass |
| S5 | Room search & filters | Choose 'Up to NLe 1,000' | Only rooms at or below NLe 1,000 (2) | 2 cards, all NLe 1,000 or less | Pass |
| S6 | Room search & filters | Choose Area = 'Hill Station' | 1 room | 1 card | Pass |
| S7 | Room search & filters | Choose Room type = 'Hostel Bed' | 1 room (Aberdeen) | 1 card (Aberdeen) | Pass |
| S8 | Room search & filters | Choose Facilities = 'WiFi' | 3 rooms that list WiFi | 3 cards | Pass |
| S9 | Room search & filters | Combine 'Up to NLe 1,500' + 'Single Room' | 2 rooms (Hill Station, Wilberforce) | Hill Station and Wilberforce | Pass |
| S10 | Room search & filters | Search for 'zzz' (nothing matches) | 0 rooms, friendly empty-state message shown | Empty-state panel visible; heading '0 rooms found' | Pass |
| S11 | Room search & filters | Press 'Reset search' in the empty state | All 6 rooms return and the box is cleared | 6 cards, search box empty | Pass |
| S12 | Room search & filters | Apply a filter, then press 'Clear filters' | Button appears with a filter active; clears everything | Clear button shown only while filtering; reset to 6 rooms | Pass |
| S13 | Room search & filters | Sort by 'Price: low to high' | First card is the cheapest (NLe 700) | First: Hostel Bed in Aberdeen, NLe 700/mo; last: Furnished Room in Lumley, NLe 1,800/mo | Pass |
| S14 | Room search & filters | Open search.html?location=Lumley&max_price=2000&room_type=single (link from the home form) | Controls pre-filled, 1 room shown | Search box 'Lumley', price 2000, type single; 1 card | Pass |
| S15 | Room search & filters | Use the search form on the home page (default NLe 1,500) | Search page opens showing the 5 rooms at NLe 1,500 or less | 5 cards (Lumley at NLe 1,800 excluded) | Pass |
| L1 | Image slider | Open a room page | Shows 3 photos, counter '1 / 3', 3 dots, first dot current | 3 slides, counter '1 / 3' | Pass |
| L2 | Image slider | Press the 'next' arrow | Counter '2 / 3' and the second dot becomes current | Moved to photo 2 | Pass |
| L3 | Image slider | Press 'previous' on the first photo | Wraps round to the last photo (3 / 3) | Wrapped to photo 3 | Pass |
| L4 | Image slider | Focus the photos and press the right arrow key | Moves to photo 2 | Keyboard arrow worked | Pass |
| L5 | Image slider | Tap the third dot | Jumps to photo 3 | Jumped to photo 3 | Pass |
| L6 | Image slider | Open the Lumley room page | Page shows Lumley's title, price, area and landlord | Title, price NLe 1,800, landlord and booking link all match Lumley | Pass |
| L7 | Image slider | Open a room page with an unknown id (?room=nope) | 'Room not found' message instead of a wrong room | Not-found panel shown; listing hidden | Pass |
| L8 | Image slider | Open a room page on a 1366px desktop window | Slider with arrows on the left, sticky booking card on the right | Two-column layout; booking card is sticky | Pass |
| V1 | Saved rooms | Tap the heart on a search result | Saved-count badge shows 1 and a toast appears; survives reload | Badge '1'; heart still filled after reload | Pass |
| V2 | Saved rooms | Open the Saved page after saving a room | The saved room is listed with a summary line | 1 card, '1 room saved' | Pass |
| V3 | Saved rooms | Un-heart the room on the Saved page | Card disappears and the empty state appears | Empty state shown | Pass |
| V4 | Saved rooms | Visit Saved with nothing saved | Empty state with a 'Browse rooms' button | Empty state shown | Pass |
| V5 | Saved rooms | Heart a room on its own details page | Saved list contains that room | Aberdeen appears on the Saved page | Pass |
| B1 | Booking form validation | Press 'Confirm Booking' with nothing filled in | 3 errors (time, name, phone), summary message, focus on first problem | Three inline errors, summary 'Please fix 3 problems below.', focus on time slot | Pass |
| B2 | Booking form validation | Enter name '1234' | Error: letters only | Use letters only. Spaces, hyphens and apostrophes are fine. | Pass |
| B3 | Booking form validation | Enter name 'Al' (too short) | Error: at least 3 characters | Your name should be at least 3 characters. | Pass |
| B4 | Booking form validation | Enter phone '123' | Error: enter a Sierra Leone number | Enter a Sierra Leone number, for example +232 76 123 456 or 076 123 456. | Pass |
| B5 | Booking form validation | Enter valid phones: '+232 76 123 456', '076 123 456', '76123456' | No error for any of them | All three formats accepted | Pass |
| B6 | Booking form validation | Type 301 characters in the message box | Error: keep to 300 characters; counter reads 301 / 300 | Counter '301 / 300' and error shown | Pass |
| B7 | Booking form validation | Fix a wrong field after seeing its error | Error disappears as soon as the value becomes valid | Error cleared while typing | Pass |
| B8 | Booking form validation | Open booking page at 07:00 on 18 Dec 2026 | 7 dates starting today; the 9am slot is available | Dates 2026-12-18 to 2026-12-24; all slots enabled | Pass |
| B9 | Booking form validation | Open booking page at 13:30 (today's earlier slots have passed) | 9am, 11am and 2pm disabled today; 4pm enabled; other days all enabled | Today: 9, 11, 2pm disabled; tomorrow: all enabled | Pass |
| B10 | Booking form validation | Open booking page at 17:00 (after the last slot) | First date offered is tomorrow | First date 2026-12-19 | Pass |
| B11 | Booking form validation | Fill the form correctly and submit | Confirmation page opens with the room, date, time, name and a reference | Sunday 20 December 2026 at 11:00 AM; Reference: BKMXSN1WG0 | Pass |
| B12 | Booking form validation | Book the same room, date and time twice | Second attempt is refused with a clear message | You have already asked to view this room at that time. Please pick another slot. | Pass |
| B13 | Booking form validation | Open the confirmation page directly with no booking | 'No booking found' message and a Browse rooms button | Fallback message shown | Pass |
| C1 | Contact form validation | Press 'Send' with an empty form | 3 errors and 'Please fix 3 problems below.' | Three inline errors | Pass |
| C2 | Contact form validation | Enter email 'abc' and 'a@b' | Error: email does not look right | Both bad emails rejected; a good one accepted | Pass |
| C3 | Contact form validation | Enter message 'Hi there' (under 10 characters) | Error: at least 10 characters | Please write at least 10 characters so we understand your question. | Pass |
| C4 | Contact form validation | Submit a correct message | Thank-you panel replaces the form, message stored | Success panel shown for 'Mariama'; 1 message stored | Pass |
| C5 | Contact form validation | Press 'Send another message' | Empty form returns | Form visible and cleared | Pass |
| Q1 | Quality & stability | Visit all 9 pages and watch for JavaScript errors | No uncaught errors on any page | 0 JavaScript errors on 9 pages | Pass |
| Q2 | Quality & stability | Check every page at 390px, 820px and 1366px wide | No sideways scrolling at any size | No horizontal overflow on 27 page/size combinations | Pass |
| Q3 | Quality & stability | Check every image on every page | Every image has alt text and actually loads | All images have alt text and load | Pass |
| Q4 | Quality & stability | Every page has exactly one <h1> after the scripts run | One h1 per page | Exactly one h1 on all 9 pages | Pass |
| Q5 | Quality & stability | Use the site with storage blocked (private-mode behaviour) | Pages still work; saving just does not persist, no crash | No errors with localStorage blocked | Pass |
