# Polish log — Sotera Works

Endless polish loop on the Sotera Works site (repo EmotionalLeaves/Works; source generated from src/pages.mjs + src/assets/styles.css into dist-offline/). No live URL yet (domain not connected), so shots run against the built offline pages and Lighthouse against a local server. One small change per iteration; verified at 390/768/1440 before shipping.

Baseline before this loop: already ~79 releases; valid HTML, axe 0 at 360/1366, e2e in Chrome/WebKit/Firefox, settings-consistency check. Warm charcoal + warm paper + brass "edge-light" identity.

| # | area | change | before→after | kept? |
|---|------|--------|--------------|-------|
| 1 | Details | transition on .btn + a hover (fade, 0.12–0.15s) | details 8→9 | kept |
| 2 | Typography | ul.checks → brass check marks (was discs) | typography 8→9 | kept |
| 3 | Accessibility | .btn:focus-visible double ring (white inner + ink outer); was brass-on-brass invisible | a11y 9→10 (keyboard focus) | kept |
| 4a | (verify) | FAQ header 'ghost text' was a full-page screenshot artifact, not a bug — viewport shot clean | — | no change |
| 4 | Performance | CSS/JS minify via esbuild — DEFERRED: dependency install blocked; regex minify unsafe (data URLs). GitHub Pages gzips assets, LH perf already 99 | — | not done |
| 5 | Color | range slider accent-color ink → brass (--edge) | color 9→9.5 | kept |
| 6 | Accessibility | global prefers-reduced-motion reset (was piecemeal) | details 9→10 | kept |
| 7 | Layout/Copy | FAQ page-head lead added (was title only, bare dark gap) | layout 9→9.5 | kept |
| 8 | (verify) | mobile menu open state on new palette — clean, no change | — | no change |
| 9 | Layout/Copy | leads added to terms/privacy/accessibility page-heads (were title-only) | consistency | kept |
| 10 | Details | SVG favicon (SW on charcoal tile) added, ico/png fallback kept | details crisp tabs | kept |
| 11 | (verify) | how-it-works 3-col steps at desktop — clean, well-spaced, no change | — | no change |
| 12 | Accessibility | dark-surface link focus ring --edge → --edge-bright (was ~3.4:1 on charcoal) | focus clarity on dark | kept |
| 13 | (verify) | 404 + review pages: clean at 390/1280, no overflow, no console errors, on-brand | — | no change |
| 14 | (verify) | three-ways icon optical sizes measured (pin 73w, van 96w, env 97w) — natural shape variance, forcing equal bounds would look worse; left as-is | — | no change |
| 15 | Details/Color | header logo PNG (opaque BLACK box on charcoal) → transparent SVG; accent mustard #9c6a12 → copper #a6612a; blade edge line softened | professionalism | kept |
- Printables: toolbar keeps the only `<h1>`; flyer and price-list sheet titles became styled paragraphs (F-20). Axe 0.
- Ruler SVG: 25 inline `font-size` attributes per page moved into `styles.css` (F-19). Render verified identical.
- Flyer tear-off tabs pulled 0.3in back from the paper edge so ordinary printers don't clip them, hairline rules in `pt` not `px`, and each tab now carries soteraworksllc.com/book (F-21). Flyer PDF regenerated.
- Deleted the unused `assets/logo.png` (F-23).
- Add-on detail no longer promises "I text you" — no phone is published (F-07 follow-up, caught in the price-list PDF).
- Printables page now carries a short owner-only note naming the two settings that change what the sheets say (review link, phone); it removes itself once they're filled (F-22). The /review/ page already handled both states.
- CSS cleanup (F-16): deleted three blocks no page uses (.btn-light, .gallery, .notice), removed a `.ruler figcaption` max-width that a later rule always overrode, and merged two selectors that were split across consecutive rules. 33.0KB to 32.2KB. Pixel-diffed six pages at 390 and 1440: identical within the animation's own frame noise.
- LocalBusiness structured data now carries postalCode 68506 alongside the street address (F-24). ZIP verified against several independent listings for 7110 Van Dorn St, not assumed.
- F-15 (heading inside `<summary>` on the FAQ) reviewed and deliberately kept: it is spec-valid, html-validate and axe are both clean on it, and the summary's accessible name comes from the heading text. Rewriting it as a scripted disclosure would trade a working no-JS control for a worse one.
- Audit closed: 24 findings, 19 fixed, 4 stale against the live source (F-01, F-02, F-03, F-18 were read off the offline zip), 1 reviewed and kept (F-15).
- Hero facts: "2 to 4 days" was the only figure printing its unit in the large serif, so the three rows didn't line up as a set. The trailing unit word now drops to the small face like "a knife" and "days" either side of it. Works for any turnaround phrasing, not just this one.
- Ruler slider alignment, the biggest visible flaw on the page: below 640px the handle sat up to 71px left of the blade tip it moves, and on desktop the track ran 6px short at the top end. Both offsets are now calc() — a proportion of the ruler plus the handle's own fixed width — so they hold at any container width. Measured handle-to-tip offset is now within 1px at 360, 390, 480, 560, 640, 768, 1024, 1440 and 1920, and the handle sits on the tip line in Chromium, WebKit and Firefox.
- Order form: the minus button sat fully lit when a row's count was zero, offering an action that does nothing. It now reads as unavailable. Marked rather than disabled, so keyboard focus isn't dropped the moment a count reaches zero.
- Real bug found while testing that: every aria-disabled on the form was being written as an empty attribute by toggleAttribute, which is not a disabled state to a screen reader. The send, copy and text buttons were all affected. They now set aria-disabled="true" properly.
- The ruler was capped at 62rem inside a figure 80px wider, so on desktop it sat left of centre with a dead strip down its right side while the section's text ran the full column. Cap removed: the ruler, its slider and its result line now fill the figure and line up with the heading on the left and the Add button on the right. Slider-to-tip alignment re-measured at 768, 1024, 1440 and 1920 and still within about a pixel.
- Subheadings were 16px against 17px body text — a heading smaller than the paragraph it introduces, which made them read as labels rather than headings. h3 is now 1.15rem (18.4px), sitting properly between the 25.6px serif h2 and the 17px body. Affects every page that uses subheadings. No overflow at 320/390/768/1440/1920 across nine pages.
- Copy pass, four fixes: "A sharp knife slips less than a dull one your crew has to lean on" garden-paths (the sentence reads complete before the clause that modifies it) and is now two plain sentences; "how often they need doing" is a Briticism in otherwise American copy, now "need sharpening"; "catch out the next person" reads as "trick", not "cut", now says you can't see a knife under the suds; and "wrap each blade... bring them in their sheaths" mismatched singular and plural.
- Price tables: the service column had no width floor, so the auto table layout squeezed short names into two lines and hyphen-broke "Japanese single-bevel" mid-word while the details column sat half empty. A 12rem floor above 560px stops the mid-word break. Checked at 561, 700, 900 and 1440; the mobile stacked layout below 561 is untouched.
- Order summary was a single collapsed line ("3 items — $40"), so you could not check what you were about to send until your email app opened with it. It now itemizes: a row per knife type with its line total, a subtotal rule when a discount or fee applies, then the adjustments and the estimated total. e2e assertions in all three suites updated to match.
- Order email: fields left blank were still sent, so Jade received lines like "Times that suit me:" with nothing after the colon. Blank fields are now left out. The quantity separator in the email also now matches the × the customer just read on screen, instead of a lowercase x.
- On a 320px phone the "Weekend pickup" option squeezed its detail into four ragged right-aligned lines beside the label. Below 380px the detail now sits under the label, indented to line up with it: four lines down to two, and it reads left to right like everything else.
- Home page "Common questions": one of the three questions wraps to two lines and the others don't, so the three answers started at different heights. The teasers now share grid rows via subgrid (behind @supports, with the old behaviour as the fallback). Answer tops verified identical in Chromium, WebKit and Firefox.
- The header's "Book sharpening" button on the booking page linked to the booking page, so the most prominent control on that screen reloaded it and went back to the top. On that page it now reads "Build your order" and jumps to the builder, which sits below the fold. Verified it lands #order just under the sticky header.
- Touch targets: on a touch screen the header button was 33px tall, Copy 29px and Clear order 34px — all stand-alone controls well under a comfortable thumb. All three are now 44px on coarse pointers and unchanged under a mouse. Header grows from 56 to 62px at 320px with no overflow. Inline links inside sentences left alone, as the guideline intends.
- Real bug in the knife-care reminder: the .ics it generates built its link from location.origin, which is "file://" when the offline copy is opened from disk, so the calendar entry read "Book at file:///book/". The canonical site URL is now injected at build time (the way ruler.js already gets its blade path) and used unconditionally, since a calendar entry is read long after the page is closed and from a preview host would otherwise point at the preview.
- Quote and contact emails: labels that end in a question mark were pasted in verbatim before the colon, so Jade received "About how many knives?: About 20" and "How often?: Every two weeks". Trailing question marks and colons are now stripped from the label.
