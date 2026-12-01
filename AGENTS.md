# AGENTS.md: project memory for the Harsh & Aditi wedding invitation

Read this before changing anything. Facts were checked against the code on 1 December 2026.
If you change behaviour or the owner makes a new decision, update this file in the same task.
If this file and the code disagree, the code is what runs: check which one is right, then fix the other.

## What this is

A one-page animated wedding invitation. The same build shows different content depending on the URL query.

- Live site: `https://wedding.arcanumspace.com/` (Hostinger, with its hcdn CDN)
- Stack: React 19, Vite 8, plain CSS, Lenis for smooth scrolling. No backend, no router, no test suite.
- Not a git repository. Be careful with destructive edits: there is no history to restore from.
- Developed on Windows (Node 20).

## Commands

```bash
npm run dev       # http://localhost:5173
npm run lint
npm run build     # output in dist/
npm run preview   # serves dist/
```

## Working with the owner

- Writes in Hinglish (Hindi in Latin script). Reply the same way, short and plain.
- Reports design problems with screenshots, usually from a phone-sized screen.
- When asked for an opinion ("tumhara opinion kya hai", "kya ye sahi rahega"), recommend and wait. Do not change code until they confirm.
- If a request can be read two ways and one reading changes nothing or is easy to undo, take that one and say so.
- After changes: run lint and build, check the affected links in a browser, and say what was not checked.

## Links: the expected behaviour

Any change must keep this table true.

| URL query | Functions | Names order | Phones | Photos section | Line above names |
|---|---|---|---|---|---|
| none (common) | Engagement, Wedding | Aditi & Harsh | bride's 1 | yes | With the blessings of our families |
| `?v=family` | 3 family cards + Baraat note | Harsh & Aditi | groom's 2 | no | With the blessings of our families |
| `?wh=wed&cel=wed` | Wedding only | Aditi & Harsh | bride's 1 | no | With the blessings of our families |
| `?v=bride` | Engagement, Wedding | Aditi & Harsh | bride's 1 | no | With the blessings of our family |
| `?v=groom` | 3 family cards + Baraat note | Harsh & Aditi | groom's 2 | yes | With the blessings of our family |

Phone numbers are `EVENT.phone` (groom, two numbers) and `EVENT.bridePhone` in `src/data/invite.js`.

### All query parameters

| Parameter | Effect |
|---|---|
| `v` | Only `bride`, `groom`, `family` are accepted. Anything else is ignored. The keys `common` and `wedding` in `VARIANTS` are picked automatically and must not be reachable through `v`. |
| `wh`, `cel` | Show one function: `wed` (or `wedding`) or `engagement`. `wh` wins if both are valid. Without a valid `v`, `wed` selects the bride's wedding page. `?cel=engagement` alone is the common page filtered to the engagement. `haldi` cannot be selected; Vidai is no longer included. |
| `mom=y` | Adds the photos ("moments") section to any link, for example `?v=bride&mom=y`. |
| `g` | Guest name: `?g=Sharma%20Family` shows "Dear Sharma Family". Replaces the line above the names. |
| `debug=1` | On-screen video diagnostics, for testing on phones. |

Variant and function logic: `src/utils/variant.js` (which page) and `src/utils/occasion.js` (what that page contains).
To add a new `v` value, add it to `VARIANTS` and to the accepted list in `variant.js`, then check `occasion.js` for its phones and cards.

## Where to change things

| Change | File |
|---|---|
| Dates, phones, venues, card text, letter text, wishes | `src/data/invite.js` |
| Cards for common and bride pages | `CELEBRATIONS`, `VENUES` |
| Cards for family and groom pages | `GROOM_CELEBRATIONS`, `GROOM_CELEBRATION_NOTE`, `GROOM_VENUES` |
| Couple photos in the moments section | `src/components/PerspectiveTunnel.jsx` (`DEFAULT_IMAGES`, `img1`–`img7.jpeg`) |
| Media files | `public/assets/media/` |
| Browser tab title | `src/App.jsx` (uses `OCCASION_EVENT.title`); fallback in `index.html` |
| WhatsApp preview tags | `index.html` (preview picture: `og.png`) |
| Caching and server rules | `public/.htaccess` |

Dates are repeated in several places (`EVENT`, `COUPLE`, `OCCASIONS`, both card lists, `index.html`, `og.png`). Change them together.

## Decisions already made (do not undo without being asked)

- Names are Harsh first on the family and groom links. The common link and the two bride pages use Aditi first.
- Family cards follow the printed invitation card:
  - Engagement & Shubh Tilak, 29 Jan: Hotel Bobina, Nepal Road, Jatashankar, Gorakhpur
  - Shubh Haldi, 31 Jan: "At our residence" plus the home address. The owner kept this wording over "Own residence".
  - Shubh Vivah & Preetibhoj, 2 Feb: Shipra Lawn, Nepal Road, Gorakhpur (from the Baraat note, never "residence")
  - Milan & Vidai was removed from both family and groom links at the owner's request.
  - Do not add times or descriptions that are not on the card. The only time is the Baraat at 6 PM in the note.
- The site text is in English.
- Phone numbers appear in both the "Contact" card and the footer, with no underline, and a number never breaks across lines.
- "Save the date" shows the date only. "Add to my calendar" creates an all-day event.
- The countdown ends at midnight Indian time at the start of the function day (2 Feb, or 29 Jan on an engagement-only link). Party poppers show during that day. "Thank you for celebrating with us" starts the next day.
- On first reaching the calendar, scrolling pauses until the circle around the date is drawn. It does not auto-advance and does not pause a second time.
- Scrolling back up plays the section animations in reverse: the letter goes back into its envelope, function cards and fade-ins hide again once they leave through the bottom of the screen, and replay on the way down. The opening film does not replay.
- `LINKS.md` (Hinglish, for the owner) lists every link and its content. Update it when links or content change.
- The wedding link stays `?wh=wed&cel=wed`. A `wed=y&cer=y` form was discussed and not adopted. The old `?wh=wedding&cel=wedding` keeps working because it may have been shared.

## Things that break easily

- **Asset versions are automatic.** `vite.config.js` hashes every file in `public/` and adds `?v=<hash>`. In JS always load public files through `asset('assets/...')`. In CSS and `index.html` write `/assets/...` without `?v=`. Replacing a file takes effect only after a new build and upload, not by editing it on the server. The server caches media for a year.
- **Calendar pause:** `RING_MS` in `Calendar.jsx` must stay longer than the `.ring path` transition in `invite.css`. The pause lives in `holdScroll()` in `useSmoothScroll.js` and the `html.is-hold` rule.
- **Celebrations layout** depends on the number of cards: 1 = single, 2 = pinned two columns, 3 or more = flowing list. A card may have `items: []`, and `time` or `text` may be empty. Check all of these after changing `Celebrations.jsx` or its CSS.
- **Where section:** a single venue has its own sizing so nothing hides under the lace of the neighbouring sections. Headings break after `&`, and "Get directions" buttons match the photo width and stay level in two columns.
- **Show/hide on scroll** (`useInView.js`, `Letter.jsx`, the 3+ card list in `Celebrations.jsx`) uses two different lines for showing and hiding. Keep that gap, or items flicker. Hide only when an item leaves through the bottom.
- **Reduced motion** (a phone setting) turns off smooth scrolling, the calendar pause and the poppers.
- The splash and intro film must finish before the page can scroll (`html.is-intro`).

## How to check changes

1. `npm run lint` and `npm run build`.
2. Open every link in the table above at phone width (about 375px) and desktop width, plus one with `mom=y`.
3. Check cards, names, phones (card and footer), photos, no sideways scrolling, no console errors, no missing files.

Notes for automated browser checks (headless Chrome or Edge):

- Click `.splash.is-ready`, then wait until `html` loses the class `is-intro`.
- Emulating reduced motion makes sections show at once, but disables the poppers and the calendar pause.
- To test the countdown and poppers, override `Date.now` before the page loads.
- Simulate swipes with touch events (`Input.dispatchTouchEvent`). `Input.synthesizeScrollGesture` did not scroll the page.
- A console notice that `navigator.vibrate` was blocked is expected, because the test does not tap like a person.

## Deploy

1. `npm run build`
2. Upload the **contents** of `dist/` to the site root on Hostinger, including the hidden `.htaccess`.
3. If the old page still shows, clear the cache in the Hostinger panel.

Uploading is done by the owner. As of 26 November 2026 the live site was still an older build; check what is live before assuming either way.
The CDN re-compresses JPG and PNG files, so live and local file sizes differ even for the same picture. Compare the pictures, not the sizes.
WhatsApp keeps its own copy of a link preview for links already sent.

## Open points

- The browser tab title follows the active link's name order. WhatsApp previews remain the static "Aditi & Harsh" because crawlers use `index.html` and do not run the app.
- The calendar pause has been tested only in a desktop test browser, not on a real phone (iPhone swipe momentum in particular).
- `README.md` is the unchanged Vite template. `DETAILS-CHAHIYE.md` is outdated (old sample venue, dates, photo count and line numbers). Trust the code and this file.
- Unused leftovers: `VENUE_HOW` in `invite.js`; `music1.mp3`, `table-red.jpg`, `fabric-pearls.jpg`, `fabric-sequins.jpg` in media. Ask before deleting.
