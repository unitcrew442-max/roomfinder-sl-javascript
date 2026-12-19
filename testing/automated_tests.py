"""
RoomFinder SL - automated browser tests (Assignment 3)

Runs every interactive feature in a real browser, records pass/fail, and
saves a screenshot for the key steps.

How to run (needs Python and the "playwright" package with Chromium):
    python3 testing/automated_tests.py

Output:
    testing/screenshots/*.png     evidence screenshots
    testing/automated-results.md  the results table used in TESTING.md
"""
import re
import sys
import traceback
from datetime import datetime
from pathlib import Path

from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parent.parent
SHOTS = ROOT / "testing" / "screenshots"
SHOTS.mkdir(parents=True, exist_ok=True)
BASE = ROOT.as_uri() + "/"
PAGES = ["index", "search", "listing-details", "book-viewing", "confirmation", "about", "services", "contact", "saved"]
MOBILE = {"width": 390, "height": 844}
DESKTOP = {"width": 1366, "height": 800}

RESULTS = []
BROWSER = None
BROWSER_NAME = "Chromium"


def new_page(viewport=MOBILE, scheme="light", fixed_time=None):
    """A fresh browser context = empty localStorage, like a first-time visitor."""
    ctx = BROWSER.new_context(viewport=viewport, color_scheme=scheme)
    if fixed_time:
        ctx.clock.set_fixed_time(fixed_time)
    page = ctx.new_page()
    page.errors = []
    page.on("pageerror", lambda e: page.errors.append(str(e)))
    return page


def go(page, name, query=""):
    page.goto(BASE + name + ".html" + query)
    page.wait_for_load_state("load")


def shot(page, name, full=False):
    """Save a screenshot. `full` uses a tall window so fixed bars stay at the bottom."""
    if full:
        page.set_viewport_size({"width": page.viewport_size["width"], "height": 1500})
        page.wait_for_timeout(150)
    page.wait_for_timeout(250)          # let colour transitions finish
    page.screenshot(path=str(SHOTS / f"{name}.png"))


def count_cards(page):
    return page.locator("#results .room-card").count()


def results_text(page):
    return page.inner_text("#results-count").strip()


def case(test_id, area, title, expected):
    def wrap(fn):
        RESULTS.append(dict(id=test_id, area=area, title=title, expected=expected, fn=fn))
        return fn
    return wrap


# ----------------------------------------------------------------- NAVIGATION
@case("N1", "Mobile navigation", "Tap the hamburger button on a phone", "Menu panel opens, button reports aria-expanded=true")
def _(b):
    p = new_page(); go(p, "index")
    assert not p.is_visible("#site-menu"), "menu should start closed"
    p.click(".menu-toggle")
    assert p.is_visible("#site-menu"), "menu did not open"
    assert p.get_attribute(".menu-toggle", "aria-expanded") == "true"
    shot(p, "N1-menu-open")
    return "Menu opened and aria-expanded became true"


@case("N2", "Mobile navigation", "Press Escape while the menu is open", "Menu closes and focus returns to the hamburger button")
def _(b):
    p = new_page(); go(p, "index"); p.click(".menu-toggle")
    p.keyboard.press("Escape")
    assert not p.is_visible("#site-menu"), "menu still open"
    assert p.evaluate("document.activeElement.classList.contains('menu-toggle')"), "focus not returned"
    return "Menu closed; focus back on the button"


@case("N3", "Mobile navigation", "Tap outside the open menu", "Menu closes")
def _(b):
    p = new_page(); go(p, "index"); p.click(".menu-toggle")
    p.mouse.click(40, 600)
    assert not p.is_visible("#site-menu")
    return "Menu closed after tapping the page"


@case("N4", "Mobile navigation", "Choose 'Services' in the menu", "Services page opens and the menu is closed")
def _(b):
    p = new_page(); go(p, "index"); p.click(".menu-toggle")
    p.click("#site-menu >> text=Services")
    p.wait_for_load_state()
    assert p.url.endswith("services.html"), p.url
    assert not p.is_visible("#site-menu")
    return "Navigated to services.html with the menu closed"


@case("N5", "Mobile navigation", "Open the site on a 1366px desktop window", "Hamburger hidden, full navigation bar visible")
def _(b):
    p = new_page(DESKTOP); go(p, "index")
    assert not p.is_visible(".menu-toggle"), "hamburger should be hidden"
    assert p.is_visible(".nav-desktop"), "desktop nav missing"
    shot(p, "N5-desktop-nav")
    return "Hamburger hidden; desktop navigation visible"


# ------------------------------------------------------------------ DARK MODE
@case("D1", "Dark mode", "Press the moon button", "<html> gets data-theme=dark and the page background darkens")
def _(b):
    p = new_page(); go(p, "index")
    before = p.evaluate("getComputedStyle(document.body).backgroundColor")
    p.click(".theme-toggle")
    assert p.get_attribute("html", "data-theme") == "dark"
    after = p.evaluate("getComputedStyle(document.body).backgroundColor")
    assert before != after, "background did not change"
    shot(p, "D1-dark-home")
    return f"Background changed from {before} to {after}"


@case("D2", "Dark mode", "Switch to dark, then reload the page", "Dark mode is remembered (localStorage)")
def _(b):
    p = new_page(); go(p, "index"); p.click(".theme-toggle"); p.reload()
    assert p.get_attribute("html", "data-theme") == "dark"
    assert p.evaluate("localStorage.getItem('rfsl.theme')") == "dark"
    return "Still dark after reload; localStorage holds 'dark'"


@case("D3", "Dark mode", "Press the toggle twice", "Returns to light mode and the button label updates")
def _(b):
    p = new_page(); go(p, "index"); p.click(".theme-toggle"); p.click(".theme-toggle")
    assert p.get_attribute("html", "data-theme") == "light"
    assert "dark" in p.get_attribute(".theme-toggle", "aria-label")
    return "Back to light; label reads 'Switch to dark mode'"


@case("D4", "Dark mode", "First visit on a device set to dark mode", "Site starts in dark mode without any click")
def _(b):
    p = new_page(scheme="dark"); go(p, "index")
    assert p.get_attribute("html", "data-theme") == "dark"
    return "Followed the device setting (prefers-color-scheme: dark)"


@case("D5", "Dark mode", "Open every page in dark mode and look for unreadable text", "Text colour differs strongly from background on all pages")
def _(b):
    p = new_page(); go(p, "index"); p.click(".theme-toggle")
    bad = []
    for name in PAGES:
        go(p, name)
        ratio = p.evaluate("""() => {
          const lum = c => { const [r,g,b] = c.match(/\\d+/g).slice(0,3).map(Number).map(v => { v/=255; return v<=0.03928 ? v/12.92 : Math.pow((v+0.055)/1.055,2.4); }); return 0.2126*r+0.7152*g+0.0722*b; };
          const t = lum(getComputedStyle(document.querySelector('main h1, main h2')).color);
          const bg = lum(getComputedStyle(document.body).backgroundColor);
          const [hi, lo] = t > bg ? [t, bg] : [bg, t];
          return (hi + 0.05) / (lo + 0.05);
        }""")
        if ratio < 4.5:
            bad.append(f"{name}: {ratio:.1f}")
    assert not bad, "Low contrast: " + ", ".join(bad)
    go(p, "search"); shot(p, "D5-dark-search")
    return "Heading/background contrast is at least 4.5:1 on all 9 pages"


# --------------------------------------------------------------------- SEARCH
@case("S1", "Room search & filters", "Open the search page", "All 6 rooms are listed")
def _(b):
    p = new_page(); go(p, "search")
    assert count_cards(p) == 6 and results_text(p) == "6 rooms found", results_text(p)
    shot(p, "S1-search-all")
    return "6 cards; heading '6 rooms found'"


@case("S2", "Room search & filters", "Type 'lumley' in the search box", "Only the Lumley room remains; heading says '1 room found'")
def _(b):
    p = new_page(); go(p, "search"); p.fill("#q", "lumley"); p.wait_for_timeout(300)
    assert count_cards(p) == 1 and results_text(p) == "1 room found"
    shot(p, "S2-search-lumley")
    return "1 card (Lumley); heading '1 room found'"


@case("S3", "Room search & filters", "Type 'brookfields, lumley'", "Rooms from either place (2)")
def _(b):
    p = new_page(); go(p, "search"); p.fill("#q", "brookfields, lumley"); p.wait_for_timeout(300)
    assert count_cards(p) == 2, count_cards(p)
    return "2 cards"


@case("S4", "Room search & filters", "Search by campus name 'FBC'", "Rooms near Fourah Bay College (Wilberforce and Mount Aureol)")
def _(b):
    p = new_page(); go(p, "search"); p.fill("#q", "FBC"); p.wait_for_timeout(300)
    areas = p.locator("#results .room-card__area").all_inner_texts()
    assert sorted(areas) == ["Mount Aureol", "Wilberforce"], areas
    return "Found: " + ", ".join(areas)


@case("S5", "Room search & filters", "Choose 'Up to NLe 1,000'", "Only rooms at or below NLe 1,000 (2)")
def _(b):
    p = new_page(); go(p, "search"); p.select_option("#f-price", "1000")
    assert count_cards(p) == 2
    prices = p.locator("#results .room-card__price").all_inner_texts()
    assert all(int(re.search(r"NLe ([\d,]+)", t).group(1).replace(",", "")) <= 1000 for t in prices), prices
    shot(p, "S5-filter-price")
    return "2 cards, all NLe 1,000 or less"


@case("S6", "Room search & filters", "Choose Area = 'Hill Station'", "1 room")
def _(b):
    p = new_page(); go(p, "search"); p.select_option("#f-area", "Hill Station")
    assert count_cards(p) == 1
    return "1 card"


@case("S7", "Room search & filters", "Choose Room type = 'Hostel Bed'", "1 room (Aberdeen)")
def _(b):
    p = new_page(); go(p, "search"); p.select_option("#f-type", "hostel")
    assert count_cards(p) == 1 and "Aberdeen" in p.inner_text("#results")
    return "1 card (Aberdeen)"


@case("S8", "Room search & filters", "Choose Facilities = 'WiFi'", "3 rooms that list WiFi")
def _(b):
    p = new_page(); go(p, "search"); p.select_option("#f-fac", "wifi")
    assert count_cards(p) == 3, count_cards(p)
    return "3 cards"


@case("S9", "Room search & filters", "Combine 'Up to NLe 1,500' + 'Single Room'", "2 rooms (Hill Station, Wilberforce)")
def _(b):
    p = new_page(); go(p, "search"); p.select_option("#f-price", "1500"); p.select_option("#f-type", "single")
    areas = sorted(p.locator("#results .room-card__area").all_inner_texts())
    assert areas == ["Hill Station", "Wilberforce"], areas
    shot(p, "S9-filter-combined")
    return "Hill Station and Wilberforce"


@case("S10", "Room search & filters", "Search for 'zzz' (nothing matches)", "0 rooms, friendly empty-state message shown")
def _(b):
    p = new_page(); go(p, "search"); p.fill("#q", "zzz"); p.wait_for_timeout(300)
    assert count_cards(p) == 0 and results_text(p) == "0 rooms found"
    assert p.is_visible("#no-results")
    shot(p, "S10-empty-state")
    return "Empty-state panel visible; heading '0 rooms found'"


@case("S11", "Room search & filters", "Press 'Reset search' in the empty state", "All 6 rooms return and the box is cleared")
def _(b):
    p = new_page(); go(p, "search"); p.fill("#q", "zzz"); p.wait_for_timeout(300)
    p.click("#reset-from-empty")
    assert count_cards(p) == 6 and p.input_value("#q") == "" and not p.is_visible("#no-results")
    return "6 cards, search box empty"


@case("S12", "Room search & filters", "Apply a filter, then press 'Clear filters'", "Button appears with a filter active; clears everything")
def _(b):
    p = new_page(); go(p, "search")
    assert not p.is_visible("#clear-filters")
    p.select_option("#f-area", "Lumley")
    assert p.is_visible("#clear-filters")
    p.click("#clear-filters")
    assert count_cards(p) == 6 and p.input_value("#f-area") == ""
    return "Clear button shown only while filtering; reset to 6 rooms"


@case("S13", "Room search & filters", "Sort by 'Price: low to high'", "First card is the cheapest (NLe 700)")
def _(b):
    p = new_page(); go(p, "search"); p.select_option("#f-sort", "price-asc")
    first = p.locator("#results .room-card__price").first.inner_text()
    last = p.locator("#results .room-card__price").last.inner_text()
    assert "700" in first and "1,800" in last, (first, last)
    return f"First: {first.strip()}; last: {last.strip()}"


@case("S14", "Room search & filters", "Open search.html?location=Lumley&max_price=2000&room_type=single (link from the home form)", "Controls pre-filled, 1 room shown")
def _(b):
    p = new_page(); go(p, "search", "?location=Lumley&max_price=2000&room_type=single")
    assert p.input_value("#q") == "Lumley" and p.input_value("#f-price") == "2000" and p.input_value("#f-type") == "single"
    assert count_cards(p) == 1
    return "Search box 'Lumley', price 2000, type single; 1 card"


@case("S15", "Room search & filters", "Use the search form on the home page (default NLe 1,500)", "Search page opens showing the 5 rooms at NLe 1,500 or less")
def _(b):
    p = new_page(); go(p, "index"); p.click("form.search-card button[type=submit]"); p.wait_for_load_state()
    assert p.url.split("/")[-1].startswith("search.html")
    assert count_cards(p) == 5, count_cards(p)
    return "5 cards (Lumley at NLe 1,800 excluded)"


# --------------------------------------------------------------------- SLIDER
@case("L1", "Image slider", "Open a room page", "Shows 3 photos, counter '1 / 3', 3 dots, first dot current")
def _(b):
    p = new_page(); go(p, "listing-details", "?room=hill-station")
    assert p.locator("#gallery-track > li").count() == 3
    assert p.inner_text(".slider__count") == "1 / 3"
    assert p.locator(".slider__dot").count() == 3
    assert p.get_attribute(".slider__dot >> nth=0", "aria-current") == "true"
    shot(p, "L1-slider-first")
    return "3 slides, counter '1 / 3'"


@case("L2", "Image slider", "Press the 'next' arrow", "Counter '2 / 3' and the second dot becomes current")
def _(b):
    p = new_page(); go(p, "listing-details", "?room=hill-station"); p.click(".slider__btn--next"); p.wait_for_timeout(600)
    assert p.inner_text(".slider__count") == "2 / 3"
    assert p.get_attribute(".slider__dot >> nth=1", "aria-current") == "true"
    shot(p, "L2-slider-second")
    return "Moved to photo 2"


@case("L3", "Image slider", "Press 'previous' on the first photo", "Wraps round to the last photo (3 / 3)")
def _(b):
    p = new_page(); go(p, "listing-details", "?room=hill-station"); p.click(".slider__btn--prev"); p.wait_for_timeout(600)
    assert p.inner_text(".slider__count") == "3 / 3"
    return "Wrapped to photo 3"


@case("L4", "Image slider", "Focus the photos and press the right arrow key", "Moves to photo 2")
def _(b):
    p = new_page(); go(p, "listing-details", "?room=hill-station"); p.focus("#gallery-track"); p.keyboard.press("ArrowRight"); p.wait_for_timeout(600)
    assert p.inner_text(".slider__count") == "2 / 3"
    return "Keyboard arrow worked"


@case("L5", "Image slider", "Tap the third dot", "Jumps to photo 3")
def _(b):
    p = new_page(); go(p, "listing-details", "?room=hill-station"); p.click(".slider__dot >> nth=2"); p.wait_for_timeout(600)
    assert p.inner_text(".slider__count") == "3 / 3"
    return "Jumped to photo 3"


@case("L6", "Image slider", "Open the Lumley room page", "Page shows Lumley's title, price, area and landlord", )
def _(b):
    p = new_page(); go(p, "listing-details", "?room=lumley")
    assert p.inner_text("#room-title") == "Furnished Room in Lumley"
    assert "1,800" in p.inner_text("#room-price") and p.inner_text("#room-area") == "Lumley"
    assert p.inner_text("#landlord-name") == "Mohamed Jalloh"
    assert "Furnished Room in Lumley" in p.title()
    assert p.get_attribute("#book-link", "href") == "book-viewing.html?room=lumley"
    shot(p, "L6-details-lumley", full=True)
    return "Title, price NLe 1,800, landlord and booking link all match Lumley"


@case("L7", "Image slider", "Open a room page with an unknown id (?room=nope)", "'Room not found' message instead of a wrong room")
def _(b):
    p = new_page(); go(p, "listing-details", "?room=nope")
    assert p.is_visible("#not-found") and not p.is_visible("#listing")
    shot(p, "L7-room-not-found")
    return "Not-found panel shown; listing hidden"


@case("L8", "Image slider", "Open a room page on a 1366px desktop window", "Slider with arrows on the left, sticky booking card on the right")
def _(b):
    p = new_page(DESKTOP); go(p, "listing-details", "?room=hill-station")
    assert p.is_visible(".slider__btn--next") and p.is_visible(".book-cta")
    box_slider = p.locator(".slider").bounding_box(); box_cta = p.locator(".book-cta").bounding_box()
    assert box_cta["x"] > box_slider["x"] + box_slider["width"], "booking card should sit beside the slider"
    assert p.evaluate("getComputedStyle(document.querySelector('.book-cta')).position") == "sticky"
    shot(p, "L8-details-desktop")
    return "Two-column layout; booking card is sticky"


# ---------------------------------------------------------------- SAVED ROOMS
@case("V1", "Saved rooms", "Tap the heart on a search result", "Saved-count badge shows 1 and a toast appears; survives reload")
def _(b):
    p = new_page(); go(p, "search"); p.click("#results .heart >> nth=0")
    assert p.is_visible(".toast")
    assert p.inner_text(".tab__badge") == "1"
    p.reload()
    assert p.is_checked("#results .heart input >> nth=0")
    assert p.inner_text(".tab__badge") == "1"
    shot(p, "V1-saved-heart")
    return "Badge '1'; heart still filled after reload"


@case("V2", "Saved rooms", "Open the Saved page after saving a room", "The saved room is listed with a summary line")
def _(b):
    p = new_page(); go(p, "search"); p.click("#results .heart >> nth=1"); go(p, "saved")
    assert p.locator("#saved-list .room-card").count() == 1
    assert p.inner_text("#saved-summary") == "1 room saved"
    shot(p, "V2-saved-page")
    return "1 card, '1 room saved'"


@case("V3", "Saved rooms", "Un-heart the room on the Saved page", "Card disappears and the empty state appears")
def _(b):
    p = new_page(); go(p, "search"); p.click("#results .heart >> nth=0"); go(p, "saved")
    p.click("#saved-list .heart")
    assert p.locator("#saved-list .room-card").count() == 0 and p.is_visible("#saved-empty")
    shot(p, "V3-saved-empty")
    return "Empty state shown"


@case("V4", "Saved rooms", "Visit Saved with nothing saved", "Empty state with a 'Browse rooms' button")
def _(b):
    p = new_page(); go(p, "saved")
    assert p.is_visible("#saved-empty") and p.inner_text("#saved-summary") == "You have not saved any rooms yet."
    return "Empty state shown"


@case("V5", "Saved rooms", "Heart a room on its own details page", "Saved list contains that room")
def _(b):
    p = new_page(); go(p, "listing-details", "?room=aberdeen"); p.click("#gallery .heart")
    go(p, "saved")
    assert "Aberdeen" in p.inner_text("#saved-list")
    return "Aberdeen appears on the Saved page"


# ------------------------------------------------------------ BOOKING FORM
def fill_valid(p, name="Mariama Kamara", phone="+232 76 123 456", time="11:00"):
    p.fill("#fullname", name); p.fill("#phone", phone)
    p.check(f"#time-options input[value='{time}']", force=True)


@case("B1", "Booking form validation", "Press 'Confirm Booking' with nothing filled in", "3 errors (time, name, phone), summary message, focus on first problem")
def _(b):
    p = new_page(fixed_time=datetime(2026, 12, 18, 7, 0)); go(p, "book-viewing", "?room=hill-station")
    p.click("button[type=submit]")
    assert p.inner_text("[data-form-status]") == "Please fix 3 problems below."
    for eid in ("time-error", "name-error", "phone-error"):
        assert p.is_visible("#" + eid), eid + " not shown"
    assert not p.is_visible("#date-error"), "a default date is preselected"
    assert p.evaluate("document.activeElement.name") == "time"
    shot(p, "B1-booking-errors", full=True)
    return "Three inline errors, summary 'Please fix 3 problems below.', focus on time slot"


@case("B2", "Booking form validation", "Enter name '1234'", "Error: letters only")
def _(b):
    p = new_page(); go(p, "book-viewing"); p.fill("#fullname", "1234"); p.press("#fullname", "Tab")
    assert "letters only" in p.inner_text("#name-error").lower()
    assert p.get_attribute("#fullname", "aria-invalid") == "true"
    return p.inner_text("#name-error")


@case("B3", "Booking form validation", "Enter name 'Al' (too short)", "Error: at least 3 characters")
def _(b):
    p = new_page(); go(p, "book-viewing"); p.fill("#fullname", "Al"); p.press("#fullname", "Tab")
    assert "at least 3" in p.inner_text("#name-error")
    return p.inner_text("#name-error")


@case("B4", "Booking form validation", "Enter phone '123'", "Error: enter a Sierra Leone number")
def _(b):
    p = new_page(); go(p, "book-viewing"); p.fill("#phone", "123"); p.press("#phone", "Tab")
    assert "Sierra Leone" in p.inner_text("#phone-error")
    return p.inner_text("#phone-error")


@case("B5", "Booking form validation", "Enter valid phones: '+232 76 123 456', '076 123 456', '76123456'", "No error for any of them")
def _(b):
    p = new_page(); go(p, "book-viewing")
    for number in ("+232 76 123 456", "076 123 456", "76123456"):
        p.fill("#phone", number); p.press("#phone", "Tab")
        assert not p.is_visible("#phone-error"), number
    return "All three formats accepted"


@case("B6", "Booking form validation", "Type 301 characters in the message box", "Error: keep to 300 characters; counter reads 301 / 300")
def _(b):
    p = new_page(); go(p, "book-viewing"); p.fill("#note", "a" * 301); p.press("#note", "Tab")
    assert p.inner_text("#note-count") == "301 / 300" and "300" in p.inner_text("#note-error")
    return "Counter '301 / 300' and error shown"


@case("B7", "Booking form validation", "Fix a wrong field after seeing its error", "Error disappears as soon as the value becomes valid")
def _(b):
    p = new_page(); go(p, "book-viewing"); p.fill("#phone", "12"); p.press("#phone", "Tab")
    assert p.is_visible("#phone-error")
    p.fill("#phone", "076123456")
    assert not p.is_visible("#phone-error") and p.get_attribute("#phone", "aria-invalid") is None
    return "Error cleared while typing"


@case("B8", "Booking form validation", "Open booking page at 07:00 on 18 Dec 2026", "7 dates starting today; the 9am slot is available")
def _(b):
    p = new_page(fixed_time=datetime(2026, 12, 18, 7, 0)); go(p, "book-viewing")
    dates = p.locator("#date-options input").evaluate_all("els => els.map(e => e.value)")
    assert len(dates) == 7 and dates[0] == "2026-12-18" and dates[-1] == "2026-12-24", dates
    assert p.is_enabled("#t-09")
    shot(p, "B8-booking-dates")
    return f"Dates {dates[0]} to {dates[-1]}; all slots enabled"


@case("B9", "Booking form validation", "Open booking page at 13:30 (today's earlier slots have passed)", "9am, 11am and 2pm disabled today; 4pm enabled; other days all enabled")
def _(b):
    p = new_page(fixed_time=datetime(2026, 12, 18, 13, 30)); go(p, "book-viewing")
    state = {t: p.is_enabled(f"#t-{t}") for t in ("09", "11", "14", "16")}
    assert state == {"09": False, "11": False, "14": False, "16": True}, state
    shot(p, "B9-slots-disabled")
    p.check("#d-1", force=True)
    assert all(p.is_enabled(f"#t-{t}") for t in ("09", "11", "14", "16"))
    return "Today: 9, 11, 2pm disabled; tomorrow: all enabled"


@case("B10", "Booking form validation", "Open booking page at 17:00 (after the last slot)", "First date offered is tomorrow")
def _(b):
    p = new_page(fixed_time=datetime(2026, 12, 18, 17, 0)); go(p, "book-viewing")
    first = p.locator("#date-options input").first.get_attribute("value")
    assert first == "2026-12-19", first
    return "First date 2026-12-19"


@case("B11", "Booking form validation", "Fill the form correctly and submit", "Confirmation page opens with the room, date, time, name and a reference")
def _(b):
    p = new_page(fixed_time=datetime(2026, 12, 18, 7, 0)); go(p, "book-viewing", "?room=lumley")
    fill_valid(p); p.check("#d-2", force=True)
    p.click("button[type=submit]"); p.wait_for_url(re.compile(r"confirmation\.html\?booking=BK"))
    assert "Furnished Room in Lumley" in p.inner_text("#sum-title")
    assert "Sunday 20 December 2026 at 11:00 AM" in p.inner_text("#appointment-when"), p.inner_text("#appointment-when")
    assert "Mariama Kamara" in p.inner_text("#appointment-who")
    assert p.inner_text("#booking-ref").startswith("Reference: BK")
    shot(p, "B11-confirmation")
    return p.inner_text("#appointment-when") + "; " + p.inner_text("#booking-ref")


@case("B12", "Booking form validation", "Book the same room, date and time twice", "Second attempt is refused with a clear message")
def _(b):
    p = new_page(fixed_time=datetime(2026, 12, 18, 7, 0))
    for attempt in (1, 2):
        go(p, "book-viewing", "?room=lumley"); fill_valid(p); p.click("button[type=submit]")
        if attempt == 1:
            p.wait_for_url(re.compile(r"confirmation"))
    assert p.is_visible("#time-error") and "already asked" in p.inner_text("#time-error")
    assert "book-viewing" in p.url
    shot(p, "B12-duplicate-booking", full=True)
    return p.inner_text("#time-error")


@case("B13", "Booking form validation", "Open the confirmation page directly with no booking", "'No booking found' message and a Browse rooms button")
def _(b):
    p = new_page(); go(p, "confirmation")
    assert p.inner_text("#confirm-heading") == "No booking found" and p.is_visible("#no-booking")
    assert not p.is_visible("#booking-details")
    return "Fallback message shown"


# --------------------------------------------------------------- CONTACT FORM
@case("C1", "Contact form validation", "Press 'Send' with an empty form", "3 errors and 'Please fix 3 problems below.'")
def _(b):
    p = new_page(); go(p, "contact"); p.click("#contact-form button[type=submit]")
    assert p.inner_text("#contact-form [data-form-status]") == "Please fix 3 problems below."
    assert all(p.is_visible("#" + i) for i in ("c-name-error", "c-email-error", "c-message-error"))
    shot(p, "C1-contact-errors", full=True)
    return "Three inline errors"


@case("C2", "Contact form validation", "Enter email 'abc' and 'a@b'", "Error: email does not look right")
def _(b):
    p = new_page(); go(p, "contact")
    for bad in ("abc", "a@b"):
        p.fill("#c-email", bad); p.press("#c-email", "Tab")
        assert "does not look right" in p.inner_text("#c-email-error"), bad
    p.fill("#c-email", "student@university.edu.sl"); p.press("#c-email", "Tab")
    assert not p.is_visible("#c-email-error")
    return "Both bad emails rejected; a good one accepted"


@case("C3", "Contact form validation", "Enter message 'Hi there' (under 10 characters)", "Error: at least 10 characters")
def _(b):
    p = new_page(); go(p, "contact"); p.fill("#c-message", "Hi there"); p.press("#c-message", "Tab")
    assert "at least 10" in p.inner_text("#c-message-error")
    return p.inner_text("#c-message-error")


@case("C4", "Contact form validation", "Submit a correct message", "Thank-you panel replaces the form, message stored")
def _(b):
    p = new_page(); go(p, "contact")
    p.fill("#c-name", "Mariama Kamara"); p.fill("#c-email", "mariama@university.edu.sl")
    p.fill("#c-message", "Is the Hill Station room still available for January?")
    p.click("#contact-form button[type=submit]")
    assert p.is_visible("#contact-success") and not p.is_visible("#contact-form")
    assert p.inner_text("#thanks-name") == "Mariama" and p.inner_text("#thanks-email") == "mariama@university.edu.sl"
    assert len(p.evaluate("JSON.parse(localStorage.getItem('rfsl.messages'))")) == 1
    shot(p, "C4-contact-success")
    return "Success panel shown for 'Mariama'; 1 message stored"


@case("C5", "Contact form validation", "Press 'Send another message'", "Empty form returns")
def _(b):
    p = new_page(); go(p, "contact")
    p.fill("#c-name", "Mariama Kamara"); p.fill("#c-email", "m@uni.edu.sl"); p.fill("#c-message", "A long enough message here.")
    p.click("#contact-form button[type=submit]"); p.click("#send-another")
    assert p.is_visible("#contact-form") and p.input_value("#c-name") == ""
    return "Form visible and cleared"


# ----------------------------------------------------------- QUALITY CHECKS
@case("Q1", "Quality & stability", "Visit all 9 pages and watch for JavaScript errors", "No uncaught errors on any page")
def _(b):
    p = new_page()
    for name in PAGES:
        go(p, name)
    assert not p.errors, p.errors
    return "0 JavaScript errors on 9 pages"


@case("Q2", "Quality & stability", "Check every page at 390px, 820px and 1366px wide", "No sideways scrolling at any size")
def _(b):
    bad = []
    for label, vp in (("phone", MOBILE), ("tablet", {"width": 820, "height": 1180}), ("desktop", DESKTOP)):
        p = new_page(vp)
        for name in PAGES:
            go(p, name)
            if p.evaluate("document.documentElement.scrollWidth") > vp["width"]:
                bad.append(f"{name}@{label}")
    assert not bad, bad
    return "No horizontal overflow on 27 page/size combinations"


@case("Q3", "Quality & stability", "Check every image on every page", "Every image has alt text and actually loads")
def _(b):
    p = new_page(); problems = []
    for name in PAGES:
        go(p, name); p.wait_for_timeout(200)
        problems += p.evaluate("""(page) => Array.from(document.images).filter(i => i.getAttribute('alt') === null || (i.complete && i.naturalWidth === 0)).map(i => page + ': ' + i.getAttribute('src'))""", name)
    assert not problems, problems
    return "All images have alt text and load"


@case("Q4", "Quality & stability", "Every page has exactly one <h1> after the scripts run", "One h1 per page")
def _(b):
    p = new_page(); wrong = []
    for name in PAGES:
        go(p, name)
        n = p.locator("h1:visible, h1.visually-hidden").count()
        if n != 1:
            wrong.append(f"{name}={n}")
    assert not wrong, wrong
    return "Exactly one h1 on all 9 pages"


@case("Q5", "Quality & stability", "Use the site with storage blocked (private-mode behaviour)", "Pages still work; saving just does not persist, no crash")
def _(b):
    ctx = BROWSER.new_context(viewport=MOBILE)
    ctx.add_init_script("Object.defineProperty(window, 'localStorage', { get() { throw new Error('blocked'); } });")
    p = ctx.new_page(); errors = []; p.on("pageerror", lambda e: errors.append(str(e)))
    go(p, "search"); p.click("#results .heart >> nth=0"); p.select_option("#f-area", "Lumley"); go(p, "saved")
    assert not errors, errors
    return "No errors with localStorage blocked"


# -------------------------------------------------------------------- RUNNER
def main():
    global BROWSER
    with sync_playwright() as pw:
        BROWSER = pw.chromium.launch()
        version = BROWSER.version
        for r in RESULTS:
            try:
                r["actual"] = r["fn"](BROWSER)
                r["status"] = "Pass"
            except Exception as exc:  # noqa: BLE001 - report any failure
                r["status"] = "FAIL"
                r["actual"] = (str(exc).splitlines() or [repr(exc)])[0][:200]
                traceback.print_exc(limit=2)
            print(f'{r["status"]:4}  {r["id"]:4} {r["title"]}')
        BROWSER.close()

    passed = sum(r["status"] == "Pass" for r in RESULTS)
    lines = [f"Run on Chromium {version} on {datetime.now():%d %b %Y}. **{passed} of {len(RESULTS)} tests passed.**", "",
             "| ID | Feature | Test action | Expected result | Actual result | Result |",
             "|----|---------|-------------|-----------------|---------------|--------|"]
    for r in RESULTS:
        esc = lambda s: str(s).replace("|", "\\|").replace("\n", " ")
        lines.append(f'| {r["id"]} | {esc(r["area"])} | {esc(r["title"])} | {esc(r["expected"])} | {esc(r["actual"])} | {r["status"]} |')
    (ROOT / "testing" / "automated-results.md").write_text("\n".join(lines) + "\n", encoding="utf-8")
    print(f"\n{passed}/{len(RESULTS)} passed")
    sys.exit(0 if passed == len(RESULTS) else 1)


if __name__ == "__main__":
    main()
