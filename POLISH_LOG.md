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
- Share card rebuilt around the hero knife instead of the monogram: the same SVG and the same .hk-* rules are lifted out of the built home page and the stylesheet at generation time, so the card can't drift from the site. The animated glint is stripped (a static shot would catch it mid-sweep) and the lit copper edge carries it instead. Logo moved to a corner mark; headline unchanged.
- Sitemap lastmod was the build date, so every release told search engines all twelve pages had just changed — including releases that only touched the stylesheet. It now comes from the last commit that touched the content sources (site.json, work.json, pages.mjs), falling back to today where git history isn't available.
- The order form's status line sat two elements below the buttons that write to it, past a five-line paragraph and the Clear order link, so "Order copied" and "Add at least one knife first" appeared about 250px from the control you just pressed. It now sits directly under the buttons — measured 10px below them instead of 252px.
- Two page titles ran past where search results cut them off: how-it-works at 70 characters and the restaurants page at 61. Now 45 and 55, keeping "knife sharpening" in both and adding "Lincoln" to the restaurants one. check.mjs now fails on any title over 60 characters, so this can't drift back — verified by feeding it a 77-character title.
- Caught and fixed a regression I introduced earlier today. The CSS cleanup deleted .gallery and .notice as dead, but both render only conditionally — .gallery once data/work.json has photos, .notice once a notice is set in settings — so scanning the built output called them unused. Both restored, with a comment on each saying when it renders. .btn-light really was dead and stays deleted.
- To stop that class of mistake: the build takes a WORK_JSON override, and check-settings now does its fully-filled build with four sample work entries, so the "Recent work" gallery and the /work/ page get the same link, heading, title and alt-text checks as every other page. Verified by blanking the gallery's alt text and watching the check fail.
- Audited the site against the patterns that read as templated: no arrows appended to link text, no all-caps eyebrow labels, no identical rounded cards with soft shadows, border-radius is a restrained 2px throughout. The one decorative instance was the share card's "Drop-off · weekend pickup · mail-in", a dot-joined meta string; it now reads "Drop it off, have it picked up, or mail it in". The two remaining middle dots are compact separators in the pinned order bar and a print footer, where they do a job.
- Chased a 1-point mobile Lighthouse deficit and found it wasn't real: the top "opportunity" was text compression, which the plain python test server doesn't do and GitHub Pages does. Added scripts/serve.mjs, a dependency-free static server that gzips text the way Pages does. Against it, mobile is 100/100/100/100 across three consecutive runs with the compression saving reported as 0ms and LCP down from 2.1s to 1.7s. Worth recording so a future pass doesn't try to minify CSS for a gain that doesn't exist in production.
- Last unguarded texting promise: the intake log's footer legend read "Text before any chip or tip repair" although no phone number is published. Now "Check with the customer before any chip or tip repair." Swept the rest of the source — every other mention of texting is already behind a check that a phone number exists.
- Voice sweep for first-person plural. The mail-in packing sheet asked "Anything we should know?" while the identical field in the order builder asks "Anything I should know?" — the printed sheet now matches. An accessibility-page fallback said "contact us through the contact page"; now "me". Deliberately left the terms and privacy pages in the plural: there the speaker is Sotera Works LLC, which is both conventional and more accurate for a registered company, and that text is flagged in the owner guide for a lawyer to read.
- Owner supplied the missing fact: sharpening is done by hand on a guided system. Added as an FAQ answer ("What do you sharpen with?" — by hand, guided system, not a belt grinder and not a pull-through, so the angle holds heel to tip and only as much steel comes off as the edge needs) and as a clause on the About page. It also lands in the FAQPage structured data automatically. Left the cost of the setup out: it would read as boasting and the owner said the price isn't the point.
- Knife tags: the "Texted" checkbox is now "Told", and the contact field is "Phone or email" to match what the booking form actually collects — the site publishes no phone number.
- Owner called the ruler knife dorky, and it was: a rounded rectangle handle with three dots, a single flat-filled blob for a blade, and a tip sitting two thirds of the way down the blade. Redrawn with the hero knife's construction — tapered handle with a rounded butt, bolster, steel gradient, a grind line, and the copper lit edge — and a proper chef's profile with the tip high on the spine. Blade depth raised from 73 to 91 units, about 1:5.4 at an 8 in blade instead of 1:6.8. The bevel and edge are redrawn client-side with the blade, so the whole knife stays right as the slider moves. Checked at 2, 5, 8 and 14 inches on both the wide and narrow rulers, no console errors.
- Type scale. The site uses two typefaces, which is right, but it had 22 distinct body-range sizes with nine of them crammed between 0.82rem and 1.05rem — differences nobody can see individually but that collectively make a page look like nothing was decided. Collapsed onto 11 steps on a 16px grid (0.8125, 0.875, 0.9375, 1, 1.0625, 1.125, 1.25, 1.375, 1.5, 1.6, 1.9rem). Fluid display sizes left on their own clamp scale. Verified by snapshotting all twelve pages at 390, 768 and 1440 before and after: no page moved more than 44px in height, no horizontal overflow at any of nine widths from 320 to 1920, and side-by-side crops are indistinguishable.
- Second pass on the ruler knife after the owner said it was still mid. Two things were wrong. First, a stale `.r-blade { fill: #eceef0 }` rule from the old drawing was overriding the new gradient, so the blade had been rendering as a pale cutout the whole time — CSS beats an SVG presentation attribute. Second, once that was fixed and it rendered as the hero's dark steel, it was obviously wrong in this context: a near-black slab on warm paper, a different register pasted into a widget made of thin black line-work.
  Settled on drawing the knife in the ruler's own hand: 1.25 line weight to match the ruler body and ticks, solid ink handle with paper rivets, white blade, grey grind line, and the copper reserved for the cutting edge — the one thing the page is actually about. The knife and the ruler now read as one instrument.
- Blade depth also scales with length now, so a 2 in blade is a paring knife and a 12 in is a slicer, with the handle riding on the heel as it moves. Checked at 2, 4, 8 and 14 inches on both rulers, no console errors.
- Swept the stylesheet for more rules of the kind that caused the pale-blade bug: a declaration that a later rule always overrides, left behind when the approach changed. Found five. Four grids (.three-col, .ways, .faq-teaser, .price-tables) still carried their original auto-fit column rule even though a later top-level rule forces a single column and the real column counts come from the breakpoints underneath; .qa:first-child was declared twice with the same padding. Removed the dead declarations only. Pixel-identical across twelve pages at 390, 768 and 1440, and no overflow at eight widths around the breakpoints.
- The gleam on the hero knife had an animation that was doing almost nothing: a 2.5-wide spark covering 9% of the edge, measurably only about 250 pixels of difference between frames. It is now a proper single sweep on load — a white-hot core inside a blurred copper glow, travelling heel to tip once and fading. Frames at 0.7, 1.0, 1.3, 1.7 and 2.1 seconds show it clearly moving. Still fully off under prefers-reduced-motion, verified with the browser set to reduce.
- The share-card generator stripped the animated glint by exact class name, so the new glow layer slipped through and the card would have caught it mid-sweep. Matches any hk-glint layer now; card regenerated and the edge reads as the steady lit edge again.
- The ruler blade was filled pure white on near-white paper: neither a fill nor an absence, which reads as a mistake. Filled with the paper colour instead, so it is unambiguously a line drawing and the outline does the work.
- Tried making the hero knife bigger (138%) for more presence. Measured it and threw it away: the tip ran off the right edge at 1241 to about 1500px, which is most laptops. Reverted.
- That measurement turned up a real bug that was already there. At the existing 118% the tip is clipped from 1241px to 1330px — the media query that drops the knife to 100% stopped at 1240, about 90px too early, and 1280 is one of the commonest laptop widths. Breakpoint extended to 1330px. Swept every width from 900 to 2560: the whole knife is now visible everywhere.
- Added scripts/check-graphics.mjs and wired it into the release: it opens the built pages at eighteen widths from 320 to 2560 and fails if any part of the knives or the ruler runs off the side. This is the one class of layout bug the existing checks are blind to, because overflow:hidden keeps scrollWidth clean while the drawing is quietly cut off. Verified by putting the 1240px breakpoint back and watching it report the clipping at 1241 and 1280.
- The domain was typed into eight places across the printables (review cards, care card, price list, mail-in sheet, business card, three QR alt strings) while the flyer and business card had been switched to read it from settings. If the owner ever changed the URL, half the printed material would have said the old one. All of it now comes from one place.
- Made check-settings prove it: its throwaway build now changes the site URL and the email address too, and fails if either real value still appears anywhere. That immediately caught one more hardcode I had missed — the calendar reminder's UID domain, buried in the .ics generator — which is now derived as well.
- Decoded the three QR images to confirm what they actually point at: soteraworksllc.com, /book/ and /review/. All correct. But they are static files with the address baked in, so changing the site URL would leave printed cards silently pointing at the old domain — the worst kind of error, invisible until a customer scans one. src/assets/qr/encoded.json now records the decoded URL of each image and check.mjs fails the build if settings and codes disagree, naming the file and both addresses. Verified by changing the URL and watching all three report. Skipped for the synthetic-settings build, where a mismatch proves nothing. Noted in the owner guide.
- Moved the QR manifest from src/assets to data/, so it isn't copied into the published site — it's a build-time record, not something visitors should be served.
- The check for missing printable PDFs now explains itself. Building without regenerating them produces sixteen "broken link" errors that look alarming and have one cause; if every error is a missing PDF, the check now says so and names the command to run. I have tripped over this repeatedly today.
- Button pairs with long labels wrapped into a ragged left-aligned column on phones ("Build your order" at 165px above "How each one works" at 200px). Stacked buttons now stretch to the full width, while pairs that still fit on one row keep sharing it — flex: 1 1 auto rather than forcing 100%, so the hero's shorter pair doesn't gain a row it doesn't need. Checked at 320, 360, 390, 480 and 481.
- Looked at the favicon at tab size and thought it was mush, so rebuilt the 16/32/48 icon from a tighter rendering of the mark. Compared the new 16px frame against the old one side by side at 14x and it was worse, not better: the existing 16px icon already drops the rounded corners and runs the monogram edge to edge, which is exactly the right call at that size, and my version spent pixels on a rounded background. Reverted. Whoever cut those icons had already solved it.
- Two gaps in what GitHub actually checks on a push, which matters because the owner edits this from a phone and CI is the only safety net. The new clipping check wasn't wired into CI at all, and nothing anywhere tested the interactive parts — the order builder could have started producing wrong totals and every check would still have passed.
  Added scripts/check-flow.mjs: it drives the blade ruler and the order builder in a real browser and fails if the band readout, the bundle discount, the pickup fee and its free threshold, the mail-in minimum, the add-ons-alone rule, the order email's contents and subject, the eight printable PDFs or the quote form stop behaving — and repeats the order builder with browser storage blocked, as in private browsing. Proved it by doubling every line total and watching it report the wrong figures. Both checks now run in CI and on release.
- The accessibility page claims WCAG 2.2 AA and says the site "keeps text readable at large sizes". It didn't. At 200% text every single page pushed sideways — the FAQ, terms and privacy by 181px — which is a straight 1.4.4 failure under a published claim of conformance. Four causes, all fixed and each measured:
  the header row couldn't wrap; email addresses have no spaces and so nowhere to break; the ready-by date and the booking method's detail line were held on one line; and "Accessibility" is a single word wider than a phone at that size with no break allowed. Also stopped the closed menu laying its links out in a row off-screen, which is correct in itself though it turned out not to be what caused the overflow.
  All fourteen pages now reflow cleanly at 100%, 125%, 150% and 200% text on a 390px phone. Checked the page's other claim too: no prose link anywhere relies on colour alone, they are all underlined.
- Added that to check-graphics.mjs so it can't come back, and proved it by removing the heading fix and watching it report the accessibility page 66px too wide.
- The LocalBusiness structured data advertised an offer catalogue with nothing in it — a name and a link, no items, which tells a search engine nothing. It now lists the five real services with their prices and descriptions, built from data/site.json so it can never drift from the page. The two add-ons are left out on purpose: they are priced on top of a sharpening, not offered on their own.
- The price list now exists once in the code and feeds both the home page's LocalBusiness catalogue and the prices page's own, which previously had two near-identical builders that happened to agree. Verified the two outputs are byte-for-byte identical.
- Latent bug in the "ready by" date on the booking page: it pulled the largest number out of the turnaround setting and treated it as days, ignoring the unit. Change the setting to "2 to 3 weeks" and the page would have promised a date three days away. It now only computes a date when the turnaround is actually stated in days, and the line people see without JavaScript quotes the real turnaround instead of a hardcoded "in a few days" that would also have been wrong.
- The notice bar — the feature the owner is most likely to use, for announcing time away — had never actually been looked at. Built the site with one set and checked it on a phone and a desktop: it reads clearly as a light band between the dark header and the dark hero, wraps properly, and axe reports no problems on that build. Nothing to change.
- Removed the last inline URL derivation in favour of the shared helper, so the owner note on the printables page gets its address the same way as everything else.
- The web manifest declared pure black as the theme and background colour, a colour that appears nowhere on this site, while the page's own theme-color meta tag said warm charcoal. On an Android home screen the two would have disagreed. Both now come from one constant: charcoal for the theme, paper for the background. Added a description and a language while there, both of which installers show.
- The home-screen icons were pure black with no maskable variant. Two problems: pure black is not a colour this site uses anywhere (the brand is #16171b, which the manifest now declares), and Android crops a non-maskable icon to its own shape, which would have cut the S and the knife off the monogram. All three icons regenerated on brand charcoal, plus a maskable 512 with the mark pulled inside the safe zone and declared purpose: "maskable". Checked the maskable one against Android's circular crop: the whole monogram clears it.
- Every printable PDF was embedding the sans typeface as a Type 3 font — Chromium can't put a variable font in a PDF, so it rasterises each glyph instead. Type 3 is the kind of thing that makes a print shop's RIP misbehave, and it is most of the text on the price list, flyer and cards. Cut static 400, 500 and 600 instances from the same variable font with fontTools (so it is the same typeface, not a substitute) and pointed print.css at those. All eight PDFs now embed proper CID TrueType with no Type 3 anywhere, text still extracts and searches, and the public site is untouched — it still loads the one variable font.
- Guarded the PDF font fix: check-flow now scans each generated PDF for a Type 3 font and fails if it finds one, with no extra dependency — it just looks for the marker in the bytes. Proved it by putting the variable font back in print.css and watching all eight PDFs report.
- Extended the same fix to ordinary pages. Anyone who prints the prices page, or saves it as a PDF, was getting the rasterised sans too. The static cuts are now declared inside the main stylesheet's print block, so they are fetched only when something is printed — confirmed by watching the network on a normal page load, which still pulls just the three original fonts. A printed prices page now embeds Spectral Light, Spectral Regular, Hanken Regular, Medium and SemiBold as real TrueType, with no Type 3 anywhere.
- My own mistake, found by actually opening the offline zip: every release today ran with ZIP=1, and the script treated that as the output path, so it wrote a 921KB file called "1.zip" inside dist-offline instead of refreshing the zip the owner downloads. The offline copy had been three hours stale and each new zip was swallowing the previous one. The script now treats anything that isn't a path as "use the default place", writes outside the build directory, excludes any stray zip from the archive, and prints where it put it and how big it is.
- Hardened that zip step rather than trusting it twice: the output path is now plain string arithmetic on the repo root instead of a subshell that could land anywhere, and the release stops with a loud error if the zip is missing or empty afterwards instead of printing a reassuring line over a stale download. It now reports the size and the file count, so a truncated archive is obvious at a glance.
- Chased the stale offline download to its real cause, which was not the one I first assumed. Info-ZIP's zip reads the environment variable ZIP as default command-line options, and every release today ran with ZIP=1, so zip was being told to name its archive "1". It dutifully wrote a 921KB 1.zip inside the build folder, returned success, and the download the owner actually gets had not been refreshed in hours. The flag is now called OFFLINE_ZIP, the release clears ZIP and ZIPOPT before calling zip so a stray one in the environment cannot do this again, it verifies the archive exists and is non-empty afterwards, prints the size and file count, and stops with zip's own words if anything went wrong. The comment above it records why the name matters, so nobody renames it back.
- Trimmed the offline download. The offline build embeds all six font files directly in its CSS so they work from a plain folder, but it was also shipping the loose .woff2 files, which nothing referenced — 132KB of the archive, about 15% of it, was the same fonts a second time. The offline build now deletes them after inlining and keeps the two OFL licence files, since the fonts are still there, just embedded. The hosted copy is untouched and still serves real font files.
- Redrew the knife on the price ruler to the proportions of a real one. Two things were wrong. The blade was 5.4 times longer than it was deep where a chef's knife is about 4.4, and the handle was a fifth of its proper length next to the blade — about 5.6:1 where a real knife is 1.8:1 — which is why the drawing read as a surfboard with a grip stuck on it. The ruler's zero now sits a quarter of the way across so the handle has room, the figure is 16px taller so the blade has depth, the tip sits higher on the spine, and the price bands reach the edges of the drawing, which is also more correct: everything left of the 5 in mark is the "up to 5 in" band.
- The slider handle has to sit under the blade tip it moves, and its offsets were hand-measured numbers in the stylesheet, which is how they drifted by 71px once before. The build now works them out from the ruler's own geometry and passes them to CSS, so moving the zero or the scale can never put them out of step again. Measured across sixteen window widths from 320 to 2560: worst error 0.02px, where the hand-measured version drifted to 5px on mid-size phones. A new check asserts it, and I broke the alignment on purpose to confirm the check fails.
- The phone ruler was marked in quarter inches, 8px apart, which reads as hatching rather than a scale. It is marked in half inches now.
- Fixed the end-to-end tests in all three browsers: they tapped the ruler at a position hardcoded from the old geometry, so they were measuring a stale assumption rather than the page. They read the ruler's own geometry now.
- Fixed the lead paragraph's line breaks. It carried text-wrap: balance, which evens line lengths — right for a heading, wrong for a paragraph: on a phone it pulled the four-line lead in to a measure the rest of the column did not share and split phrases to make the lengths match ("and one that / stays sharp"). Balancing is now for headings only. The lead fills 340px of a 350px column where it had been noticeably short of the paragraph directly beneath it.
- Fixed two bits of copy in the order box that pointed the wrong way. It said "Add your name and a phone or email below", but on a phone those fields are above the box, and on a computer they are in the other column — so the word was wrong in both layouts, in different ways. It now names the section, "under Your details", which is right wherever the box lands. The empty state said "Add knives above" for the same reason; it says "Pick your knives to see your total." Measured both layouts rather than guessing: on a phone the fields sit 500px above the box, on a laptop they are in the left column while the box is pinned right.
- Put the knife on the flyer. The sheet had a band of nothing about an inch and a quarter deep between the contact line and the tear-off tabs, which made it look like a page that ran out of things to say. It now carries the same knife the price ruler draws, as line art across the full width — no tone, no fill to speak of, so it costs nothing to print and holds up on a copier in black and white. It is the same drawing rather than a second one, because a flyer and a website showing two different knives looks like two different businesses.
- Each tear-off tab on the flyer now carries the booking QR code as well as the address. A tab is torn off precisely so it can be acted on later, and a line of text to retype is a poor thing to hand someone. Sized it as large as an eighth of a Letter page allows, 0.63in with a 0.045in quiet zone, then checked it rather than assuming: rendered the PDF at print resolution and decoded all eight, individually and together — 8/8 read back the right booking URL. Below about 300dpi of capture the small code stops decoding, which is why it is as large as the tab permits; the full-size code at the top of the sheet still reads at 110dpi for anyone photographing the flyer from across a room.
- Loosened one check that was wrong rather than strict: it treated alt="" as a missing alt. An empty alt is the spec's way of marking an image decorative, which is right for these QR codes, since the address they encode is printed beside them and eight screen-reader announcements of the same link would be noise. The check now flags a missing alt attribute, which is the real fault. Confirmed it still catches one by stripping the alt from the logo. My first attempt required alt="" alongside aria-hidden; html-validate was right to reject it, because an empty alt already makes the image presentational.
- The back of the business card said who I am but not what it costs or how long it takes, which are the two things anyone wants off a card. It now carries "From $10 a knife, back in 2 to 4 days", drawn from the settings file like everything else, so it cannot drift from the prices on the site.
- Added "In" and "Back by" to the knife tag. The tag travels with the knife and had no date on it anywhere, while the log sheet back at the bench has both — and the free redo runs for thirty days, which you cannot honor from a tag that does not say when the knife went back. The two dates now sit beside the condition note, and the page's instructions say why they matter.
- Added a sheet to leave with a kitchen. Everything printable so far was written for a home cook — a flyer with tear-off tabs, a sheet about mailing knives in — which is the wrong pitch to hand a chef, where the argument is that the line never waits and nobody reaches for a dull blade. The new one-pager carries that case, the four steps of how a standing rotation works, a QR straight to the quote form, and the same knife drawing. Generated a QR for the quote page in the same style as the others, decoded it to confirm where it points, recorded it in the QR manifest and taught the check to expect it, so it is covered by the same guard that catches a code aimed at an old domain. Decoded it again off the rendered sheet at print resolution.
- Two tests counted the printables by a number typed into them, so adding a ninth sheet failed them. They count the folders the build made now. That is the third hardcoded assumption this session that broke on a legitimate change; the fix each time is to read the real thing instead.
- The knife at the top of the home page was a separate hand-drawn path from the one on the price ruler, and the two had drifted into different knives: the hero was 3.8 times longer than deep with a rounded nose, nearer a santoku, where the ruler's is 4.4 with a defined point. Someone looking at the page saw one knife at the top and a different one a screen below. It is drawn from the same geometry now — steel and wood rather than line art, same silhouette — so the home page, the price ruler, the flyer and the kitchen sheet all show one knife. Three drawings from one source beats three drawings.
- The review page was a dead end, and it is the one page every review card and its QR code point at. Someone scanned a card at the moment they were most willing to act and landed on two sentences saying reviews were opening soon. It still redirects the moment there is a Google listing to send people to, but until then it offers three things worth doing: a prepared email so a happy customer can send two lines about how the knives cut, the care page so the edge they paid for lasts, and the calendar reminder for three months out. The email is the useful one — it is the only way to find out whether an edge held, and it collects words that can become a quoted review later with the customer's say-so.
- That page needs no scripting to work: the calendar button is hidden until the script can build the file, and a plain sentence in its place says the same thing when it cannot. A check now asserts all three actions are there, and that the sentence gets out of the way once the button works.
- Swept every page with JavaScript switched off and found three dead controls: a Copy button beside the email address on two pages, and the "Write the email" button on both the contact form and the kitchen quote form. A button you can see and press that does nothing is worse than no button — it reads as a broken site, and it was sitting on the page where a restaurant asks for a quote. They now ship hidden, the way the calendar reminder already did, with a plain sentence in their place giving the email address and what to say; the script reveals the buttons and removes the sentence. Checked both halves on all 24 pages: no dead buttons with scripting off, no leftover stand-in text with it on, and a check now does that sweep every release.
- Updated the note on the printables page that still described the review page as saying "reviews are opening soon", which stopped being true an hour ago.
- Filled two gaps in the structured data a search engine reads. The business now carries that it takes card or cash and prices in dollars — both already stated on the site, neither machine-readable — and it has a stable identifier, which the price list on the prices page now points at. Without that link the offers were a loose list of prices with nothing saying whose they are.
- Closed a hole in the free redo. Three places promised a free redo within thirty days and all three said "bring the knife back", which a mail-in customer two states away cannot do — and none of them said who pays the postage on a redo. That is a real cost sitting undefined: somebody reads it as free return shipping, and either the customer is disappointed or the shop is out $25 a time. All three now carry the same sentence, written once so they cannot drift apart, and it is driven by a new mailIn.redoShipping setting with three states. Left unset it promises only what is certainly true — the work is free, the postage is agreed — rather than implying an answer the owner has not chosen. Set it to "owner" or "customer" and the sentence becomes definite. Verified all three wordings build.
- Caught my own slip from the change before: the sentence I added about mail-in redos said "write to me" on the terms page, which is written in the third person throughout — "Sotera Works", "we", "you are responsible" — while the rest of the site speaks as a person. Same promise, two registers now, from the same source so they still cannot say different things.
- The owner's two documents had gone stale within the hour: neither listed the kitchen sheet, and neither mentioned the new setting for who pays postage on a mail-in redo. Both updated, and the redo decision is now a checkbox on her setup list with the $25 spelled out, since it is a choice only she can make. Added a check that every printable the build produces is named in both documents — a sheet nobody is told about may as well not exist, and that is exactly how the kitchen sheet nearly shipped. Confirmed the check fails by deleting the line again.
- The reply templates are what gets pasted into real emails, and they quoted $15, $25, $8 and thirty days as plain text with nothing tying them to the settings file. Change a price and the owner quotes the old one to a customer's face. A check now reads the figures out of data/site.json and fails if the templates have drifted, naming the figure and where it came from; proved it by raising the pickup fee and the redo window and watching it catch both. Also gave the templates a separate review ask for mail-in orders, since the existing one said "bring it back", which was the same hole I closed on the site an hour ago and it was still open here.
- The accessibility pass only existed as a script on my machine, so it ran when I remembered and would have stopped running the moment I did. It is scripts/check-a11y.mjs in the repo now: axe-core over every built page at 360px and 1366px, failing on any violation, any page that scrolls sideways, or any script error. It covers the 404 page too, which the old one missed because it only looked for index.html. axe-core is fetched at run time rather than added to package.json, so installing the project stays as light as it was. Broke a form label on purpose to confirm it catches one.
- I could not add it to the GitHub workflow myself — editing the file that decides which checks gate a push is exactly the kind of change I should not be making unsupervised, and the guard that stopped me is right. The README now carries the five lines to paste in, and until then I run it before every release.
- The link-preview card — what shows up when somebody texts or posts the site's address — was still showing the old knife, because the script that draws it was a "run this after a design change" job and I had not run it. Regenerated, and added to the release so it cannot fall behind again: build, draw the card from the built page, build again so the card is included. Confirmed the drawing is byte-identical across runs, so this adds nothing to the repository on a release that did not change the look.
- The multi-knife discount said "the whole order is 10% off" in three places and in the nudge the order builder shows when you are one knife short. The arithmetic takes 10% off the sharpening, not off the $15 pickup fee or the $25 return shipping — which is the sensible way round, but it is not what the words promised, and a mail-in customer with five knives would have been working out a total that never arrived. The copy says the sharpening now, and the prices page spells out that travel and postage aren't discounted. The sum on the screen hasn't changed; the sentence describing it has.
- The contact and quote forms produced an email that opened straight into "Business name: ..." — a bare list of labelled fields. The person filling the form in sees that draft in their mail app before they press send, and it reads like a data dump rather than a message from them. Each form now supplies its own opening line: "Hello, I'd like a quote for my kitchen:" on the restaurant form, plain "Hello," on the contact one. Renamed two labels on the contact form while I was there, because "Your question: Do you sharpen a mandoline blade?" reads as if it were the recipient's question once it is a line in an email.
- The review cards asked for "a short review" and the page they scan to now says there is nowhere public to leave one. The card promised something the page could not deliver — the same mismatch I had just fixed between the page and the owner's note. The card's line now follows the same setting: without a review page it asks the customer to tell me how the edge held, which is what the page offers; add googleReviewUrl and both go back to asking for a review, together. Checked both wordings build.
- Reading the site's copy end to end turned up a sentence I had split in two earlier today without noticing. The empty order box says "Pick your knives to see your total." — except that sentence lives in two places, the markup and the script that replaces it, and I had only reworded the script's copy. Anyone with the page open before the script ran saw the old wording. Both say the same thing now, and a check compares them: it reads the markup's version out of the built file rather than the page, because by the time a browser has loaded the page the script has already overwritten it — my first attempt at the check compared the script's text with itself and passed happily while the two were different. Confirmed it fails on a deliberate mismatch.
- Tested what happens if the site goes up on GitHub Pages before the domain is pointed at it, since that is the obvious first step and nobody had tried it. Good news: all fourteen pages work at emotionalleaves.github.io/Works/ — every in-site link is relative. The exception is the "page not found" page, which loses its stylesheet and its links there, because a 404 is served for any mistyped URL at any depth and so has to link from the site root. That is correct for the real domain and only wrong on the temporary address, so I wrote it down in both documents rather than making the page cleverer than it needs to be.
- The sitemap told search engines that all twelve pages changed on the same day, every release, because the date came from the last commit touching any content file. That is not what lastmod means, and a sitemap that cries new every time is one a crawler learns to discount. Each page now carries its own date, kept in data/page-dates.json against a hash of that page's markup, so a date moves only when that page's own HTML does. Proved both halves: backdated every page, changed only the stylesheet, and all twelve stayed put; then changed one sentence on the privacy page and watched that page alone move. The offline build and the settings check are locked out of writing the file, since they produce different markup and would scribble over it.
- Two sections of the how-it-works page had no anchor, so there was no way to send somebody straight to them. The three ways of handing knives over already had anchors; "Packing knives to mail" and "What I do with each knife" now do too. Put the packing one to work in the mail-in reply template, which previously offered only the printable sheet — a customer who just wants to know how to pack a box does not want to print anything first.
- Built the Recent work gallery three test photos — wide, tall and square — to see what happens when the owner adds one, since nobody had tried it with real images. It holds up: the tiles crop to 4:3 so any shape sits in the grid, the aspect ratio is set in CSS so nothing jumps as the photos load, and the footer link appears on its own. The hole was weight. Nothing resizes a picture, and one straight off a phone is three to five megabytes — on a page meant to show off the work, downloaded over mobile data. A check now fails on any work photo over 800KB and says what to save it at; tried it with a genuine 8.5MB camera-roll-sized file. The README says the same thing where the photos are explained.
- Looked up what sharpening actually costs in Lincoln, which nobody had checked. Tamayta charges $2.50 to $7.25 by blade length, DeGuns charges $10 a blade flat, and the going rate quoted for the trade is $5 to $10 a knife. Sotera Works charges $10 to $18, so it is at the top of the local market, and the site showed those numbers with no reason beside them — the nearest justification was three screens further down and a click away in the questions. The line about working by hand on a guided system rather than a belt grinder now sits directly under the price on the home page and in the first paragraph of the prices page. It is the honest argument for the difference and it belongs where somebody is comparing.
- Then fixed how that line landed. It had been bolted onto the front of the "bread knife, shears or a chipped tip?" sentence, so a claim about the work and a link to another page ran together as one paragraph, and the link dangled onto a second line. They are two paragraphs now. The claim also wrapped with "to tip." alone on the second line at laptop width, so I measured the sentence rather than guessing — 763px against a 736px limit — and shortened it to fit on one line with room to spare. Checked it holds as one line in all three browser engines.
- Asked people to bring their knives clean, which the site had never mentioned and which every other sharpener in Lincoln asks for — one of them charges a surcharge when they arrive filthy. No surcharge here, just the request, in the three places that tell somebody how to hand knives over, with the reason attached: you cannot judge an edge you cannot see. Dried food on a blade is a real thing to receive and it was silently the owner's problem to deal with.
- Carried the same request through the mail-in path, where it matters more: a knife posted dirty is shut in a box for several days. It is now step one of the packing instructions on the site and step one on the printed packing sheet that goes in the box, with the reason stated. Checked the sheet still fits on one page with the extra step.
- Shipped a contrast failure and have now fixed it. The new line on the contact page used the site's quiet grey, which is fine behind a rule or a large numeral but only reaches 3.6:1 against the paper at body size, where 4.5:1 is the floor. There is now a second, darker grey for body-sized muted text at 4.9:1, and the line uses it.
- The reason it shipped is worth writing down too: I ran the checks and the release in one shell line, and the heredoc I was appending to this log ended the chain, so the release ran even though the accessibility check had just failed. The check did its job; I had wired it so its answer could not stop anything. Checks and release go in one chain from here.
- Followed that contrast fix through to two places the checker cannot reach. axe does not test generated content, so the numerals beside the three things to do on the review page and the markers on the checklists were never going to be flagged — and both were the quiet grey at body size, 3.6:1 where 4.5 is needed. Both darkened. The one remaining use of that grey for text is a 24px numeral, which counts as large text and clears its lower threshold at 3.6.
- Closed the gap the last two fixes exposed. axe cannot test counters, list markers or anything else the stylesheet draws, so a grey that fails at reading size can sit there unflagged — which is exactly what happened twice today. A check now reads the stylesheet: any rule painting text with the quiet grey must declare a size, and that size must be 24px or more, which is where its 3.6:1 is allowed. Below that it has to use the darker grey. Put the old colour back on the list markers to watch the check catch it.
- Found a speck of rubbish in the logo. The mark was traced from an image rather than drawn, and the trace left a detached 26x24 fragment of the blade sitting on its own near the S — in logo.svg, logo-on-white.svg and favicon.svg, which means on every page, every printed sheet and the browser tab. Invisible at header size, a mark on the page at flyer size. Removed from all three, and checked the knife and letters are untouched: the blade path's bounding box went from 1454 units wide to 225, which is the blade and nothing else.
- Deleted a 200px PNG of the logo that nothing had linked to since the experiment that produced it was abandoned weeks ago. It was in the repository, in both builds and in the offline copy people download. Added a check that lists any asset in the build that no page, stylesheet, script or manifest names — the two font licences are the one exception, shipped because the licence says to, not because anything points at them. My first attempt at the check only read the HTML and so accused the fonts and the app icons, which are named in the stylesheet and the manifest; it reads everything that can carry a link now. Confirmed it catches a planted orphan.
- Checked what happens to an order somebody builds and abandons. Two ways it could go wrong, both tested for real rather than reasoned about: raise every price by $7 and reopen a saved order, and it re-prices — $28 becomes $42, no stale total. Delete a service from the price list while it sits in somebody's saved order, and that line drops out cleanly with the total corrected and no errors. The reason both work is that storage holds counts and nothing else, so there is no money in it to go stale, and a check now asserts exactly that: none of the prices on the page may appear in what gets saved, and neither may anything typed into the contact fields. Made the builder save its prices on purpose to watch the check catch it.
- The ruler invited a misreading. The page said "measure heel to tip, or slide the ruler to your knife's length", and that "or" offers the drawing as an alternative to measuring. It is a selector, not a scale: on a 27in monitor fourteen ruler inches come out about ten and a half real ones, so a knife held against the screen reads a third too long and lands in the wrong price band. Both places now say measure the blade, then set the ruler to match.
- Put every check behind one command. There were eight to remember, and earlier today I released with a failing one because I had run them as a shell chain that a heredoc quietly broke. scripts/check-all.sh now builds both copies, redraws the link-preview card, makes the PDFs and runs all six checks plus the HTML validator, with a single exit code — and the release script calls it rather than listing the steps itself, so a release and a check by hand cannot run a different set. The accessibility pass skips loudly with the command to fix it when axe-core is not where it expects, rather than passing in silence.
- The cross-browser testing only existed as three Python scripts on my machine, which meant it would have gone when I did. The behavioural check in the repo can now be pointed at any engine — ENGINE=webkit, ENGINE=firefox — and the one-command run does all three where their browsers are installed, skipping with the install command where they are not, since CI only has Chromium. Folded in the one thing those scripts tested that the repo's check did not: tapping the ruler itself rather than dragging the slider, reading where four inches falls from the ruler's own geometry. Two real things turned up doing it: my new tap left the ruler at 4in for the section that followed, which had been quietly relying on the previous one's state, so each section now sets its own; and WebKit logs a cross-origin error for every file it reads off a folder, which is an artefact of checking a build rather than a served site, so that one noise pattern is filtered for WebKit only.
- The privacy page said it collects your name, phone and email, plus an address for pickups and mail-in, and then "Nothing else" — which was not true. The order form also asks what times suit you and whether there is anything about the knives worth knowing, and whatever you type goes in the email. A privacy statement is the one page that has to be exact, so it now lists those too. Also fixed the page talking about itself in two voices: the heading said "What we collect" under a lead that said "What I collect".
- Rewrote the accessibility statement to say what is actually tested instead of claiming a standard. It now lists the five things checked on every change — axe at two widths, 200% text, keyboard reach with a visible focus ring, the whole site working with scripting off, and contrast — and then says plainly what that does not cover: automated testing can tell you a button has a name, not that the name makes sense, and nobody who uses a screen reader daily has tried this site. A statement that admits its gap is worth more than one that asserts a level.
- Verified the keyboard claim before making it, since a lot has moved today. Every interactive element on the booking, quote and review pages is reachable, and every one shows a focus ring. Two radio buttons looked unreachable until I checked why: a radio group is meant to be a single tab stop with the arrow keys moving inside it, and the arrows do move through drop-off, pickup and mail-in with the total updating. That is the correct behaviour, not a gap.
- Gave the owner's guide a "start here" at the top: five things in the order they matter, with everything else marked as reference. It had sections but no sense of what to do first, which on a phone means reading the lot to find out.
- Added the one piece of advice the competitive research produced that costs nothing: claim a free Google Business Profile. Every sharpener in Lincoln has one, it is how people find a sharpener nearby, and the site is already built to use it — the review cards and the review page both switch over the moment a review link goes in the settings. Nothing in either document had mentioned it.
- The map link searched for "7110 Van Dorn St, Lincoln, NE" without the postal code, and Van Dorn runs most of the way across Lincoln with addresses in two ZIPs — there is a 1400, a 3340 and a 5501 Van Dorn in 68502 and 68506 alike. The link now carries 68506, which the settings already held and nothing was using. Checked the address against public records while I was there: 7110 Van Dorn St is in 68506, in Lancaster County, which matches what the site says.
- 7110 Van Dorn St is a large apartment complex, which the site handled as "meet me outside, at a time we agree" — a time but no place. Somebody who has driven over and is standing in the parking lot with a bag of knives needs to know where. Both the site and the drop-off reply template now promise and prompt for a meeting spot: the site says the confirmation will say exactly where, and the template has a slot for it with a note on why it matters. An address is enough for a map and not enough for a person.
- Tested the three-month calendar reminder, which had no check and had once written "Book at file:///book/" into the entry because it read the address off the page's own location. It is correct now — proper calendar structure, the real https address, CRLF line endings as the format requires, and the date ninety days out with a weekend finish rolled to the Monday — and a check asserts all four. Putting the old bug back confirmed it fails. Getting the date assertion right took two goes: my first version compared against UTC while the page works in local time, which is a day out for six hours of every day.
- Noted in the guide that the drop-off spot is just a setting and can be anywhere that suits — a parking lot, a coffee shop, outside work — not only home, and that changing it updates the site, the flyer, the price list and the map link together.
- Chased the skip link and did not find the bug I expected, which is worth writing down as carefully as a fix. Activating "Skip to content" left document.activeElement on the body, which is the classic broken skip link — the next Tab goes back into the header, the very thing being skipped. So I made main focusable with tabindex="-1", the standard fix, and then checked whether it had actually been broken: it had not. All three engines now implement the sequential focus navigation starting point, so Tab continued into the content either way. Kept the tabindex, because it states the intent rather than leaning on browser behaviour and it helps older Safari and some screen readers announce the landing, and suppressed the focus ring it would otherwise draw round the whole page. Kept the new check too, because it asserts what a keyboard user actually experiences — where focus lands after skipping, on three pages in three engines — rather than that the link exists. But this was hardening, not a repair, and the changelog says so.
- Checked every script in the project still runs and is written down. They all run: the preview server gzips the way GitHub Pages does and serves the real 404 page with a 404 status, so local testing matches production, and the screenshot tool still works. Two were undocumented — the screenshot tool, and the script that draws the link-preview card, which is the one that quietly fell a redesign behind earlier today. Both are in the README now, and a check fails if a script in the folder is not mentioned there, because a script nobody has written down is a script nobody knows to run.
- Surfaced a protection the business already offers and nobody would ever find. The terms cap what is covered at $150 an item unless a higher value is agreed in writing beforehand — which is a genuinely useful option if you are handing over a $400 gyuto, and it was buried on the one page people read last. The question about expensive knives now says it plainly: tell me what it is worth before you hand it over and I will put that in writing. Made the figure a setting rather than typing it twice, so the terms and the answer cannot drift apart; checked by rebuilding with the cap at $400 and watching both move.
- Audited heading order across all 24 pages, since that outline is how anyone using a screen reader moves around, and found it clean: every page starts at h1 and never skips a level. My first pass accused the six printable sheets of starting at h2, which was my own scoping mistake — their h1 sits in the toolbar above the sheet, outside the element I was reading. Added it as a check anyway: it costs nothing, it catches the level-skip that creeps in when a section is pasted from elsewhere, and it is one of the few accessibility rules that can be settled without a browser. Put an h4 under an h2 to confirm it fails.
- Checked every setting in the settings file against the two documents and found ten the README never mentioned, including the one for a banner across the top of every page — exactly what you want for "closed December 24 to January 2", a fortnight before Christmas, and useless if nobody knows it is there. Tested it: it renders a readable band between the header and the hero on both phone and laptop. The README's table is complete now, the guide gained the handful the owner would actually reach for, and a check fails if a setting exists that the README does not name, because a setting nobody has written down is a setting that never gets used.
- Made the About page ready for a photo of the owner, which is the single thing that would do most for a one-person shop and the thing the page most obviously lacks: at laptop width its words occupied the left 45% and the rest was empty. Set a portrait in the settings and the page becomes words beside photo, filling that space; leave it empty and the page is exactly as it was. Two things turned up building it. The grid was being squeezed to a third of the width because the prose class caps the measure at 40rem, which is right for one column and wrong for two. And stacked on a phone a 4:5 portrait at full width ate half the screen before a word was readable, so it is capped at 40% of the viewport there — the face still comes first, the words still start above the fold. The photo-size check covers the portrait too, and says so if the setting names a file that is not there.
- My own new check immediately caught the two settings I had just added as undocumented, which is the most satisfying way to find out a check works.
- Added an availability setting, because the site never said when anyone could actually meet. It promised a time would be agreed, and a customer who works nine to five had no way of knowing whether an evening was possible — they had to ask, which is a step that loses people. Filled in, it appears in the drop-off steps, in the Book page's notes, and as the example in the "times that suit you" box, which currently guesses. Left empty, none of it appears and nothing changes. The owner's guide says why it is worth filling in.
- Pulled the empty settings into one section of the guide, in rough order of what each is worth, with a sentence on why. They had accumulated across the document as I added them, which meant the most useful thing on the list — saying when you are free to meet — was a bullet in a reference list of twenty. Nothing breaks while they are empty; the site just leaves out what they would have said. The point is that she can see all of them at once and pick.
- A page printed from the site carried no way of reaching anybody. Printing hides the header and the footer, which is right — nobody wants a navigation bar on paper — but it also took the email and the web address with them, so a price list stuck on somebody's fridge was a dead end. Every page now ends with one printed line: the name, what it is, the email and the address. It is hidden on screen and only ever appears on paper. Checked by printing the prices page to PDF and reading the text back out of it.
- Lined up the three columns on the how-it-works page so they can be compared rather than read in full. Each one ends in a note, and the three notes were saying different kinds of thing: pickup gave its fee, mail-in gave its coverage area, and drop-off gave nothing at all — so the free one was the only one that never said it was free. All three now state the cost, the way the three cards on the home page already did, and the steps above them say what happens rather than repeating a price. The $25 moved out of the mail-in steps into its note, so it appears once per column instead of twice.
- Numbered the packing instructions, which were bulleted. They are a sequence and the order matters — washing a knife after you have taped cardboard over every edge is no use — and the printed sheet that goes in the box has always numbered them. Same steps, same order, same look in both places now.

58. **Two-column sections held together until there is room.** `.two-col` used
    `minmax(min(100%, 20rem), 1fr)`, so it split in two at about 768px, giving each
    column 330px — roughly 38 characters a line once the numbered steps' 3rem indent
    is taken off, while `.three-col` right below it was still stacked. Raised the floor
    to 26rem: one 496px column up to 960px, two 382px columns from 1000px. Measured at
    700/768/834/880/900/960/1000/1100/1280.

59. **The knife leads on a phone.** The hero is a two-column grid that stacks under
    900px, which put the knife after the text — below both buttons, where nothing but
    type filled the first screen. Under 760px it is now `order: -1` at 88% width:
    knife, headline, lead, facts, buttons, with the first three inside one 844px
    screen. Checked 320/480/600/759/761/900 for overflow and order.

60. **Prices top-aligned on phones.** `.prices .num` spanned both grid rows with
    `align-self: center`, so beside a two-line description the number landed level with
    the middle of the text. Changed to `align-self: start` with `padding-top: 0.19rem`,
    chosen by measuring with a zero-width strut: the price's baseline now matches the
    service name's to within 0px, instead of sitting a line and a half below it.

61. **Restaurants page re-laid out.** "How it works" and "Ask for a quote" shared a
    `.two-col`, so the four steps ran out 600px above the form and left a column of
    dead space. Split into two bands: the steps in a new `.steps-row` (one column, then
    two from 620px — four across was tried and gave each step 27 characters a line),
    then the form on a grey band with its fields in two columns from 760px, each field
    wrapped in `.f`. All 24 pages still pass axe and html-validate.

62. **Honing diagram redrawn at a readable size.** Both edges shared one 700-unit
    viewBox, so on a 390px phone each blade was about 30px across and the rolled tip
    about 9px — the one thing the drawing exists to show. Split into two 300-unit
    drawings in a `.ef-pair` grid that stacks below 560px, cropped the viewBox to the
    edge (`0 70 300 218`), and moved the labels and notes out of the SVG into HTML so
    they scale with the page instead of rendering at 9px.

63. **Questions grouped.** Twenty questions ran as one flat accordion. `faqItems` is
    now derived from a new `faqGroups`, so the schema.org FAQPage and the home-page
    teaser are unchanged while the page renders four labelled groups. Questions moved
    from h2 to h3 under the group h2, which keeps the heading order check happy.

64. **Times example follows the method.** The order's label and email line read
    "Weekend times" for a pickup while the placeholder still offered "Thursday after
    5". The input now carries `data-ph` and `data-ph-pickup` and the render swaps them;
    the owner's own `availability` line, if set, still wins for both. check-flow reads
    both placeholders and fails if the pickup one names a weekday.

65. **Flyer makes the case.** It listed prices and the three ways to hand knives over
    but never said what distinguishes the work. Added a line under the price band for
    the hand-set edge and the free redo (`retouchDays`, so it tracks the settings).
    Tightened five vertical margins to pay for it: the knife is a flex item and had
    been squeezed to about half width by the extra two lines. Still one Letter page.

66. **Logo trimmed from 24KB to 5KB.** Each of logo.svg, logo-on-white.svg and
    favicon.svg held ~23KB of one- and two-unit segments from the original trace — on a
    1560-unit canvas drawn 110px wide, a unit is 0.07px. Wrote `scripts/simplify-svg.mjs`
    (path parser covering M/L/H/V/C/S/Q/A/Z, curve and arc flattening, Ramer-Douglas-
    Peucker) and ran it at tolerance 1.6. Verified by rendering original against new at
    110, 300 and 1200px: differences are confined to edge antialiasing, and at 1500px
    the two are indistinguishable from each other's trace noise. Home page 180KB -> 161KB.

67. **Comments stay in the source.** styles.css is 44KB, about a fifth of it notes on
    why a rule exists. The build now strips whole-line comment blocks from the copied
    stylesheets — only line-start blocks, so a "/*" inside a value is untouchable —
    taking the served file to 35KB and 11.8KB to 7.9KB over the wire. Also deleted
    `.ef-label` and `.ef-note`, dead since the diagram's labels moved into HTML; a
    scan for class names that appear in no page or script now reports only the five
    that wait on owner content (portrait, gallery, notice).

68. **Phone menu reads as a panel.** `.menu[open] nav` is absolutely positioned over
    the hero and used `background: var(--ink)` — the hero's own colour — with only a
    top border. Measured: the panel covers 62-368px, exactly where the knife (103-215)
    and the h1 (227-360) are, so opening the menu looked like the top of the page had
    disappeared. Gave it #202127, a bottom rule and a drop shadow, and dropped the
    last item's divider. Native `<details>`, so Escape and outside clicks already
    closed it; both re-verified.

69. **Slider label aligned on phones.** The track is indented so its handle sits under
    the blade tip; the wide layout indents the label to match, but the narrow one reset
    it to `margin-left: 0`, leaving the caption at the far left and the track floating
    a third of the way in. Applied the narrow offset to the label too and measured at
    320/360/390/430/560/620/700: same left edge, nothing past the viewport. check-flow
    now asserts both for the narrow and wide layouts.

70. **Phone price bands say what they cover.** The narrow ruler had `label: 0` — the
    ranges were dropped after an earlier attempt rendered them at about 8px, which left
    three bare prices with no way to tell which applied. Gave the narrow layout its own
    sizes (price 44 -> 38 units, label 23 units) so the range lands near 13px at 390px
    and 11px at 320px. Measured each label against its band: the tightest, "5½ to 9 in",
    is 62px in a 73px band at 390 and 50 in 59 at 320.

71. **Guard for the band labels.** check-graphics now measures every visible band's
    range against its own rect at all 18 widths. Proved it bites: forcing the narrow
    label to 44px produces 24 failures naming the text, its width and the band's.

72. **Four stage plates on How it works.** The page was four numbered lists and no
    image. "What I do with each knife" was also buried in the right half of a two-column
    band, which left it 110px a column. Moved it to a full-width band of its own above
    the packing steps, and added `stageKnife()` in build.mjs: the same hero/flyer blade
    geometry with a different overlay each time — a paper tag and a dashed ring over the
    edge; a flat guided abrasive at the grinding angle; a sheet parted by the blade, with
    the knife drawn in front of the paper for that one; and a wrap folded over the blade
    with the tip showing. One column, two from 620px, four from 1040. check-graphics now
    compares each plate's bounds with its viewBox at all 18 widths — proved by shifting
    the tag 90 units left, which produces 18 failures.

73. **Printables index shows the sheets.** Nine printables were listed by name and a
    sentence each; picking one meant opening it. pdfs.mjs now saves a `preview.png`
    beside each PDF, drawn from the same page zoomed to 0.34 so a Letter sheet is about
    20KB instead of 60. The business card has no `.sheet`, just two faces, so that one
    clips to the union of the two card boxes. check.mjs treats a missing preview the
    same way it treats a missing PDF under NO_PDFS, since check-settings rebuilds
    without running pdfs.mjs.

74. **Contact form regression, caught and fenced.** Giving the restaurants quote form
    two columns (release 61) also hit the contact form, which shares `.quote` but had no
    `.f` wrappers: at 1280px its three labels sat in the left column and its three boxes
    in the right. Wrapped its fields, scoped the two-column rule to `.quote:has(> .f)`,
    and added a check over the three form pages at 390 and 1280 that every `label[for]`
    sits above its control and shares its left edge. Proved it: with the wrappers
    removed and the guard off it reports four failures naming the labels.

75. **Honing diagram follows its explanation.** It sat directly under the heading,
    before the sentence that says what it shows.

76. **Fine print in the owner's voice.** Terms and privacy used "we/our/us" for a
    one-person business, while every other page says "I" — and the terms page mixed
    both ("Sotera Works may decline" next to "our fault"). Terms now names the company
    throughout, privacy says "I", and the "we" that means you-and-me ("at a time we
    agree") is untouched. No change to what either page promises.

77. **Voice check.** check.mjs now strips tags from every built page and fails on
    "we/our/ours/us", with three phrases allowed by name because they mean you-and-me:
    "we'll agree", "if we meet", "a time we agree". Proved it by putting one "We" back
    into the privacy page, which it reports with the sentence around it.

78. **The unfilled settings now get checked.** check-settings already built a variant
    with phone, Instagram, the review link and a notice set; `availability`, `shipTo`
    and `portrait`/`portraitAlt` were missing, so the About page's two-column photo
    layout — a grid with a sticky 20rem column — had never been rendered by anything.
    Added all three, with a stub image file written next to the work-gallery stubs.
    Rendered it by hand too, at 390 and 1280: the layout holds.

79. **Three details.** `::selection` in `--edge-bright` with ink on top, which measures
    8.34:1 and reads the same over paper and over the dark bands; a faint copper
    `-webkit-tap-highlight-color` in place of the default grey-blue flash; and
    `scroll-padding-top: 2rem` so a linked heading isn't flush against the window edge
    (the phone header already set 4.5rem for its sticky bar).

80. **Kitchen sheet says how the work is done,** the same line the flyer gained, since
    a chef choosing a sharpener cares most about belt grinder versus hand. Found while
    doing it that `printKnife()` hardcoded `class="fl-knife"`, so the kitchen sheet's
    own `.ks-knife` rule had never matched anything — it takes a class now. Tightened
    four margins to pay for the extra line, and check-graphics measures both sheets'
    knives against the usable width of the page, failing under 85%. Proved at 60%.

81. **Free redo on the care card.** The card in every finished order listed four care
    habits and a date line, but never mentioned the guarantee — so someone who thought
    an edge was off had no reason to believe bringing it back was free. Added under a
    rule, driven by `retouchDays`. Still four to a Letter sheet, one page.

82. **Home page links to the stage drawings.** "What every knife gets" lists the five
    things in words; the four plates on How it works show them. Added "See each step
    drawn out" under the list, anchored at #what-i-do, which lands the heading 32px
    below the top thanks to the new scroll-padding.

83. **Mail-in icon is a box.** It was an envelope, next to copy that tells people to
    pack each edge in cardboard and pad a box so nothing moves. Drew four parcel
    variants and compared them at 92px and 30px: a box with a lid seam and a single
    centre join reads as a parcel at both sizes, where versions with two flap lines
    read as a drawer.

84. **Knife tag checkbox named.** "Told · Done · Paid · Picked up" put an ambiguous
    box first: the site describes two moments of telling — approval for extra work,
    which happens sometimes, and "ready", which happens on every order. The box now
    tracks the one that always happens, reads "Told ready", and follows "Done".

85. **Intake log gets the tag number.** Each knife tag carries "No. ___" and the log
    had no column for it, so the two sheets couldn't be matched. Added a 0.4in No.
    column and trimmed five others by 0.05in each; the widths still total the 10in of
    usable paper and the sheet is still one landscape page.

86. **Declared value on the packing sheet.** The terms cap liability at $150 an item
    unless a higher value is agreed in writing beforehand — the one printable where
    that matters most said nothing about it. Added inside the "Ship to" box, driven by
    `liabilityCapPerItem`. It pushed the box under the absolutely positioned footer, so
    the notes field lost 0.38in, and check-graphics now requires 8px of clearance
    between a sheet's last block and its pinned footer. Proved at -29px.

87. **Every address is a link.** Two were not: the Book page's no-script fallback,
    where email is the only route left, and the restaurants answer on the questions
    page. FAQ answers are plain text so they can go straight into the FAQPage schema,
    so the page now linkifies the address on the way out and the schema stays plain.
    check.mjs fails on a bare address in any page outside print/, where paper is the
    point. Proved by taking the linkifier back out.

88. **A way through for someone in a hurry.** The site answered "how long does it
    take" with a range and nothing else, so a cook with a job tomorrow had no next
    step. The answer now tells them to say so with their order. No rush service or
    price is promised — that is the owner's to decide — only that asking is the way.

89. **Reply template for a rush.** The questions page now invites the question, so
    the owner has an answer ready, written so that "no, the soonest is Thursday" is
    as easy to send as a yes, with a note to settle the policy once rather than per
    customer.

90. **404 page earns its place.** Dark head straight into dark footer, with three
    buttons floating in between and nothing to read. Now the head states the problem
    and a paper band lists the five pages people actually want with a line each,
    prices pulled from settings, ending in the usual pair of buttons.

91. **Hand-over cards stay on one row.** `.order` split into list and sidebar at 900px,
    but the left column only fits the three 10.5rem cards from about 1010px, so every
    width in between showed them two-and-one. Moved the split to 1000px, matching
    `.two-col`. Swept 640 to 1500 in 20px steps: one row everywhere above 640. check-flow
    asserts it at eight widths.

92. **Blade ruler printable.** The ruler on the site helps someone holding a phone
    beside the knife; this does the same job on a counter. Landscape, because the
    $14/$18 line is at 9 in and a portrait sheet cannot hold a 9 in scale under the
    heading — the first attempt ran 2.3 in off the bottom. Everything is in `in` units
    so it is exact at 100%; the top band hangs past the end of the rule with an arrow,
    since "over 9 in" has no right edge; examples sit in a legend because the last band
    is half an inch wide. A one-inch check square catches a page printed to fit.

93. **Paper ruler offered where it's needed.** The printables page is for the owner,
    so the new blade ruler was invisible to customers. Linked under the on-screen ruler
    on the prices page, where someone has just been asked to measure a blade.

94. **Printable previews stay inside a phone.** The blade ruler is a landscape sheet,
    1056px wide on screen, and its preview page scrolled 85px sideways on a 390px
    phone. Added the screen-only zoom the intake log already had, and check-graphics
    now walks every folder under print/ and fails on any sideways scroll at 390px —
    so the next sheet can't repeat it. Proved by removing the rule.

95. **Cut-out strip on the ruler sheet.** The bottom two inches were blank, so the
    sheet now ends in a dashed cut line and a second 9 in rule carrying the three
    prices and the domain — a ruler to keep once the sheet is thrown away. The open
    band tucks inside the right end rather than straddling it, since it has no width
    to be centred in. The footer-clearance check now walks every folder under print/,
    which is how the first two versions of this strip were caught sitting on the footer.

96. **The ruler's scale is checked.** Rendered the PDF at 300dpi and measured the tick
    columns: 19 half-inch ticks spanning 2700px, which is 9.0000in, every gap exactly
    150px. A CSS inch is 96px and Chrome carries that into the PDF, so check-graphics
    now measures the first and last tick of both rules in the browser and fails outside
    9in ± 0.01, and on a tick count other than 37. Proved by letting the phone zoom rule
    escape its media query: 8.100in, caught twice.

97. **The quote email is checked.** The order builder's email had line-by-line checks;
    the restaurants quote had only "the status message appeared". A mailto navigation
    can't be observed, so check-flow now reads the Copy button's clipboard, which is
    built from the same lines: it asserts the opening sentence, the business name, and
    that no label is left with an empty value. It also asserts the form's first input
    is the business name, since the subject line is built from it. Firefox doesn't know
    the clipboard permission by that name, so the permission and the three assertions
    are Chromium-only.

98. **README caught up with the checks.** check-graphics has grown from "nothing runs
    off the side" to seven measurements; the README still described the first. Rewrote
    that passage to list what it actually covers, so the next person changing a layout
    knows what will stop them.

99. **Tablets open on the knife as well.** The knife-first rule stopped at 760px, but
    the hero's two halves stack from 900, so 768 — a tablet held upright — still opened
    on type with the knife below the buttons. Moved the rule to the same 900px. A
    check-flow pass at eight widths now fails if the hero is stacked and the headline
    comes first. Proved by removing the order.

100. **A floor under type and tap targets.** Scanned every page at 390px: no visible
     text under 12px and no pointer target under 24x24 anywhere. Both now run inside
     check-a11y at 360 and 1366 — axe tests neither by default, and the phone ruler's
     band labels had already gone wrong once at 8px. Links inside running text are
     skipped, as WCAG 2.5.8 exempts them, and printables are skipped because they are
     paper shown at a screen scale. Proved by shrinking the Copy button: 18 failures.

101. **Restaurants page opens properly.** It is the page the kitchen sheet's QR code
     lands on, so for a chef it is the front door, but its head was a column of type
     next to an empty half with no call to action at all — the quote form was two
     bands down. Rebuilt it on the home page's `.hero-grid` with the same knife, and
     added "Ask for a quote" (anchored at the form) and "Single-knife prices". On a
     phone it opens on the knife, like the home page.

102. **Thousands separator in the order total.** 99 chef's knives came to "$1247.40",
     which reads like a part number — and a kitchen pricing its whole rotation is
     exactly who gets there. The formatter groups the whole part and still drops the
     cents when there are none. check-flow adds 99 knives and requires the comma.

103. **Mail-in shipping names its unit.** The prices page says "$25 return shipping
     per box"; the order builder's line just said "Insured return shipping" and was
     added once however many knives were in the order, so a kitchen pricing thirty of
     them would read an estimate that one box could never cover. The line now says
     "one box" — the figure is unchanged and the owner still confirms on sight.

104. **The ruler announces its price.** The slider had a label but no `aria-valuetext`,
     so a screen reader read "9.5" and the thing the slider exists to show — the price
     and the kind of knife — stayed in the caption below it. It now sets the valuetext
     on every change, from the same band data the caption uses. check-flow sets 11 in
     and requires the announcement to carry both the length and $18.

105. **Print the prices page and the ruler offer goes with the ruler.** Printing
     /sharpening/ gave a clean two-page sheet — nav, footer and the interactive ruler
     all correctly hidden — except for the new line inviting you to print a paper
     ruler, which is odd on a page you have just printed. Added to the print-hidden
     list beside `.ruler`.

106. **Printed pages are legible.** Printing turns the dark bands white and leaves
     their text pale: the hero's three facts went to paper at #b8b2a6 on white, 1.9:1,
     and the Book page's ready-by line at 1.6:1 — both effectively blank. Forced them,
     the closer band and the facts' dividers to ink in `@media print`. check-graphics
     now emulates print on six pages and fails on any text colour under 4.5:1 against
     white, since every print background resolves light. It found the Book page's line
     on its first run.

107. **Buttons survive the printer.** Widened the print-contrast check from six pages
     to all fourteen and it found two more: "Download PDF" on the printables index and
     "Write me two lines" on the review page, both white text that only shows if the
     reader has background printing switched on, which is off by default. `.btn` now
     prints as dark text in a hairline outline.

108. **Scissors get an answer.** Kitchen shears were priced on two pages but absent
     from the twenty questions, so someone searching for scissor sharpening found
     nothing — and the FAQPage schema carried no such term either. Added under "What
     I take", with the price pulled from `otherServices` and the garden-shears
     exclusion taken from `notTaken`, so both track the settings.

109. **A gap the site can't close on its own.** Every example is a kitchen knife, and
     `notTaken` doesn't mention hunting or fixed-blade knives — so someone holding one
     gets no answer either way, and in Nebraska that is a different customer base from
     cooks. Added to the owner's pre-launch checklist with both routes spelled out
     (add to the first band's examples, or add to `notTaken`). Not something to decide
     for them.

## 110 — the Book page stops jumping as it loads

Measured layout shift on a phone, cold, and the Book page scored **0.70** on Google's
scale where 0.1 is "good": the order builder's controls were hidden until the scripts ran
(`.is-live`), and the knife rows were built in JavaScript into an empty container. Both
arrived around 110ms and shoved everything below them down the page — a thumb already
heading for "Mail in" could land on "Your details".

Two fixes:

- An inline script in `<head>` adds a `js` class to `<html>` before anything is painted, and
  the four gates became `html:not(.js) …`. The page now arrives with its controls in place
  instead of revealing them a moment later.
- `orderRows()` in `build.mjs` renders the eight rows into the HTML at build time; the client
  finds each row by `data-id` and wires up its buttons. Without scripting the steppers stay
  hidden (`html:not(.js) .stepper`), so the page degrades to a clean price list.

Book 0.70 → 0.00–0.06, prices 0.10 → 0.00–0.03. The residue is the font swap and it moves
around between runs. `check-graphics` now measures five pages part-scrolled at 390px and
fails over 0.25, Google's "poor" line — proven by a late 700px insert (0.48, caught).

## 111 — a kitchen can see the number before it writes to you

The For kitchens page asked a chef to fill in a form and wait. Step two of its own "How it
works" said *I'll send a price per knife for your volume* — so the one thing a kitchen
decides on, whether this is worth a conversation, was the one thing the page withheld.

Added **What a round costs** above the quote form: a count per price band, plus serrated
and shears, and a figure for one round. It is not a new rate card. It takes `lengthBands`,
`otherServices`, `bundle` and `pickup.freeFromKnives` straight out of `data/site.json`, so
it can only ever quote the published prices — the discount from 5 knives and the free
pickup from 10 are applied, and the note under it says the real quote still comes by mail.
Picking a frequency in the form below adds a monthly figure (a fortnightly kitchen is 26
rounds a year, not 24), and the knife count drops into the form's own field unless the
chef has typed one.

Two things it taught me about the rest of the page:

- My own label-alignment check fired on it five times. The first draft put each label beside
  its box, and at 1280px that left "Serrated knives" 534px from the box it named — the same
  defect the check was written for, so the check was right and the layout was wrong. Labels
  now sit above their boxes, three across, like every other form on the site.
- The rows are rendered at build time and the whole block is behind the `html:not(.js)`
  gate, so it costs nothing in layout shift and degrades to nothing.

`check-flow` proves the arithmetic against `data/site.json` rather than against itself:
the pickup fee under the threshold, the discount and free pickup at it, the 26-round year,
and the two directions of the form prefill. Proved by setting a fortnightly year to 24
rounds (caught: $252 where $273 was due).

## 112 — a promise the settings can't keep

Reading the mail-in steps as a customer: *"I'll reply with my shipping address and a
payment link."* There is no payment link. `mailInUrl` is empty, Square isn't set up, and
the sentence only appears **because** it's empty — the Square branch of that line says
"pay online" instead. So the one state where the owner has nothing to send is the state
where the page promises to send it. The packing sheet repeated it: *ship to the address I
sent with your payment link.*

Now "and how to pay", and "the address I sent you when I confirmed your order" — true
whether or not Square is ever connected. The reply template and the owner guide follow.

`check-settings` grew a rule for the class of mistake rather than the instance: build the
site from the **real** settings and fail if a page says "pay online", "payment link",
"book online" or "checkout" while both Square links are empty. Proved by putting the old
wording back (caught). I tried the same rule for the review link and the phone number and
took both out again: the review page's "nowhere public to leave a review yet" is honesty
about a missing setting, not a promise, and a shared script file carries strings it only
ever shows once the setting exists. A check that needs an exception on its first run is
measuring the wrong thing.

Also: step 2 of "How it works" on the For kitchens page still said *I'll send a price per
knife for your volume* — written before the page could price a round itself. It now points
at the estimate above it.

## 113 — half the care cards were missing their QR code

Put the price on the flyer's tear-off tabs — "From $10", the reason anyone tears one off,
on its own line because each line is set sideways and a longer one runs off the bottom.
Then checked the result and found "$10" clipped, which meant the tab box was already
holding more than it could show. Which meant the sheet was worth measuring properly.

Added to `check-graphics`: on every printable, no element may hang off the `.sheet` it
sits on. It found two defects that had been shipping for weeks, neither visible on screen:

- **The care card.** Four to a Letter sheet, and the bottom two ran 0.53in past the paper.
  Printed, the lower pair lost their QR code and the whole "Next sharpening, around ____ ·
  soteraworksllc.com" line. Half of every sheet Jade cut up would have been unusable.
  Trimmed the padding, the heading margins, the bullet spacing and the QR, and all four
  now sit inside the page.
- **The flyer's tabs**, 0.22in past the bottom, so the QR codes were cut by the page edge.
  Fixing it needed both directions at once: the tabs block had to end at the paper edge
  *and* the box had to be tall enough for four sideways lines plus a QR. Shrinking the box
  alone made it worse — the content is centred, so it spilled out both ends instead. Took
  0.14in out of the title and book-line margins to buy the height back.

Checked both as rendered PDFs rather than as HTML. The check reports the worst three
elements per sheet, so one layout mistake doesn't bury the rest.

## 114 — the sheet you leave in a kitchen now has a price on it

The kitchen sheet made the whole argument — the line never waits, better yield, safer
board, same-day swap, one invoice — and never said what any of it costs. A chef who likes
it has to scan a code before they know whether to care. The flyer for home cooks has had
$10 / $14 / $18 across it since the start.

Added the same three bands to the kitchen sheet, with one line beside them: published
rates per knife, 10% off from 5, pickup free from 10. Every figure comes out of
`data/site.json`, so it can only say what the site says. Step 2 of "How it works" now
reads *Scan the code to price a round yourself*, which the For kitchens page can now
actually do.

Adding a band to a full sheet pushed the knife and the footer off the bottom — caught by
yesterday's rule, which named `.ks-foot` and the 36px. Took it back out of the title size,
the band paddings, the step list's leading and the sheet's own margins rather than cutting
any copy. Checked as a rendered PDF.

## 115 — an empty setting is not a valid setting

The settings file is checked on every save, which is what keeps a phone edit from taking
the site down. It checks types. It did not check that anything was actually there.

Clearing `email` built 25 pages without complaint: no address anywhere, no contact form,
no order links — and the contact page still saying *Email is the surest way to reach me*.
A business with no way to reach it, green tick and all. The same was true of `name`,
`url` (every canonical link, the sitemap and all four QR codes are built from it), `city`,
`turnaround` and `dropOffPlace`.

Nine settings are now required, each with a message saying what it's for rather than what
type it should be: *"url" is empty. It's the address of the site — the canonical links, the
sitemap and all the QR codes are built from it, so the site can't go out without it.*
Two format rules went in beside them, since both of those settings are only ever used as
links: an email that isn't an address, a url without https://.

Everything genuinely optional — the phone, the Square links, the notice, the review link,
the portrait — stays optional on purpose, and the pages that use it still disappear
quietly until it's filled in. The owner guide now has a short section on reading a failed
run.

## 116 — a way to say "this site and that listing are the same business"

Looked up who else sharpens knives in Lincoln. Nearly all of them exist online as a BBB
entry with a phone number — Prairie Sharpening, Just Wright, Platinum, Drake. The one
local competitor with a real web presence charges a flat $10 a blade and sharpens by
machine. Nobody offers weekend pickup or lets you build an order. So the site's position
is already the right one and needed no new copy; what it needed was a way to be found.

New optional setting, `profiles`: a list of links to the business elsewhere — a Google
Business Profile, a BBB listing, a Facebook page. They go into the business record as
`sameAs`, which is how a search engine knows soteraworksllc.com and the listing are one
business rather than two. Empty by default, validated as full https:// addresses, and
`check-settings` now builds a variant with one so the branch is covered.

The owner guide gained a **Getting found** section, written against Google's own
documentation rather than from memory. The part that matters for this business: a profile
showing its address is supposed to have permanent signage with the business name at that
address, and meeting people outside a house has none — so it registers as a service-area
business with the address hidden and Lincoln as the area. Google also takes service areas
as places, up to 20 of them, and says not to list a state or a country, so nationwide
mail-in belongs in the description and not in the area.

## 117 — the two places a restaurant reads a price didn't mention tax

The prices page, the price list, the questions page and the terms all say prices are
before sales tax, and every order email ends "plus sales tax". The two newest surfaces —
the kitchen estimator and the price band I put on the kitchen sheet last round — said
nothing, and those are exactly the two a chef quotes from when comparing sharpeners. Both
now say it.

Adding three words to the kitchen sheet wrapped its volume line onto a third line and
pushed the footer 19px off the paper. Caught before it was printed, by the rule written
two rounds ago for precisely this. Shortened the line and widened the column it sits in.

Also tidied an overlap I made myself: "Start here" step 3 was explaining Google Business
Profile, and so was the new "Getting found" section, with more accurate advice. Step 3 now
points at it instead of competing with it.

## 118 — the price people get wrong about their own knife

"Japanese single-bevel knives +$10" sits in the price table with a one-line detail, and
the questions page says single-bevel takes longer. Neither helps anyone work out which
they own — so the add-on gets left off, the knife arrives, and the first thing that
happens is a conversation about money. That is the worst possible first conversation for
a business whose whole promise is nothing costs more without asking.

New band on the prices page, **Single-bevel, or not?**: two edge cross-sections drawn end
on, the same way the care page draws a rolled edge against a straight one. One tapers from
both sides to a point in the middle; the other is flat down one side all the way to the
edge. Captions name what each is, and the second says plainly that it's the one that costs
more. Underneath: leave it off if you're unsure, say so in the notes, and I'll tell you
before doing anything that costs more than you asked for — which is what the site already
promises everywhere else, said at the moment it matters.

The questions page now points at it.

## 119 — the three ways now price the order in front of you

The hand-over cards said what each way costs in general: *$15, free for 10+ knives*, *From
anywhere in the US*. True, and no use at the moment of choosing, because the thing you
want to know is what it costs for **your** order. Somebody with ten knives had to pick
weekend pickup before finding out it was free for them.

The cards now read the current count: *$15 for this order*, *Free for this order*, and for
mail-in either *$25 return* or *3 knives minimum* — which is the first time that minimum
appears before you commit to mail-in rather than after. At zero knives they go back to the
general wording, which is also what somebody without scripting reads.

Every number comes from the same `data-order` the totals use, and `check-flow` now asserts
the free-at-threshold and return-shipping wording.

One thing it taught me: `check-settings` failed the first attempt because the comment I
wrote above the code quoted an example fee. A literal price in a shipped script is exactly
what that check exists to stop, comment or not — the next person to change the fee would
leave a stale number in the file. Reworded it to describe the shapes instead of quoting
one.

## 120 — the Book page asked the wrong question first

The order builder opened with *How you'll hand them over*, then the knives, then your
details. How, then what, then who. But the summary beside it has always said **"Pick your
knives to see your total"** — the page was contradicting its own first instruction, and
asking a question nobody has an answer to yet. You don't know whether weekend pickup is
worth $15 until you know how many knives you're sending.

Knives first now, then the hand-over, then your details: what, how, who. The ruler hint
moved up with the rows it belongs to. It matters more since last round, because the
hand-over cards now price the order — scroll down after adding ten knives and weekend
pickup already says *Free for this order* rather than making you pick it to find out.

Nothing else moved: the `#drop-off`, `#pickup` and `#mail-in` anchors still land on their
cards, so a link like `book/#mail-in` opens the builder on mail-in exactly as before.

## 121 — a promise the accessibility page makes, and I had just broken

The accessibility page says: *Every page still works with JavaScript switched off. Anything
that needs it is hidden until it works, with a plain alternative in its place.* Two
releases ago I put the kitchen estimator behind that gate and wrote no alternative. With
scripting off, a chef got a heading, a form, and no prices at all — the page quietly lost
the thing the round was for, and the statement two clicks away said that couldn't happen.

There is now a stand-in that appears exactly when the estimator doesn't: the published
rates in a sentence, the discount and the free-pickup thresholds, and "send the form below
with your counts and I'll do the arithmetic". It's drawn from `data/site.json` like
everything else, so it can't drift from the figures the estimator uses, and it's a pure
CSS swap on the same `html:not(.js)` gate — no script has to run to put it there, which is
the point.

`check-flow` now checks the swap in both directions, with scripting off and on. Proved by
hiding the stand-in (caught).

Also dropped a line that was saying the same thing twice: when an order has one kind of
knife on it and a discount applies, the summary printed the line item and then a subtotal
identical to it. The subtotal is there to show what a discount is applied to; with one
line that's already on screen.

## 122 — every apostrophe on the site was a typewriter apostrophe

Counted them: 118 apostrophes across the pages and the printables, every one a straight
ASCII `'`, and the handful of quotation marks all straight too. The site already uses real
em dashes, sets its headlines in Spectral at 50pt on the flyer, and had a round spent on
which typefaces to use — and then rendered "don't" and "isn't" with the mark that says
word processor. At that size it is the most visible unforced error on the page.

The build now curls them on the way out. It walks the finished HTML and only touches the
text between tags, so attributes, URLs, the JSON-LD business record and the order data
keep their plain quotes, and `<script>` and `<style>` are skipped whole. It handles the
escaped forms too, since hints and captions arrive as `&quot;` and `&#39;` rather than as
characters — which is why the print index kept its straight quotes on the first attempt.

`check.mjs` now fails any page with a typed quote mark left in its rendered text, so a new
string read back out of an attribute can't quietly reintroduce one. Proved by putting one
back (caught).

The voice check needed a line too: its allowed phrases are written with plain apostrophes
("we'll agree", "a time we agree"), so once the pages were typeset they stopped matching
and it flagged its own exemptions. It now normalises before testing — that check is about
the voice, not the punctuation.

## 123 — cards you can have tonight

The business card printable is press-ready: 3.75 × 2.25 in with an eighth of an inch of
bleed on every side, front and back, and a hint that says upload it to a print shop. It is
the right file and it is no use at all on a Tuesday evening to somebody who wants a card
to hand someone on Thursday.

New printable: **Business cards, ten to a sheet**. Ten 3.5 × 2 in cards on one Letter
sheet with cut lines, the mark, the name, what the business does, from-price and
turnaround, email, domain and the site QR code. One side only, deliberately — a home
printer cannot register the back of a sheet closely enough to trust a cut through both,
and a card with a blank back is better than ten cards cut crooked.

Both stay. The press-ready file is listed first and the sheet second, and the owner guide
says plainly which is which: this is the one to use tonight; the other is for when you're
ready to have cards properly printed.

A check I'd forgotten about caught the documentation before I did — the build fails if a
printable exists that the README and the owner guide don't mention.

## 124 — printing the questions page gave questions and no answers

People print price lists, so I printed one. The prices page came out with "Single-bevel,
or not?" alone at the foot of sheet one and its section overleaf, and "Not taken right
now" doing the same at the foot of sheet two. Added the print rules that keep a heading
with what follows it, a figure and a table row whole across a fold, a table's header on
every sheet, and two lines minimum either side of a break.

Then wrote a check for it — paginate four pages for real and fail if a sheet ends on one
of that page's own headings — and it found something worse that I had not thought to look
for. **The questions page printed as a list of questions with no answers.** Each one is a
collapsed `<details>`, and a browser keeps the contents of a closed one out of the printed
page. No stylesheet can bring it back; I tried, in a scratch file, before believing it.

So the page now opens every question when the browser says it is about to print, and
closes again afterwards — the menu excepted, since the print stylesheet drops the header
anyway. Four sheets of questions and answers where there were two sheets of questions.

The check had to learn the same thing: `page.pdf()` never fires the event a real browser
fires before it paginates, so it dispatches it first. A check that measured a page a real
printer would never produce would have been worth nothing.

## 125 — the one number that was never spoken

Every stepper on the Book page announces its own count: an `<output>` with `aria-live`,
so tapping + says "two". The total is in the summary beside them, and the summary is not a
live region. So somebody using the page by ear heard one, two, three — and never heard
what it cost. The number the whole page exists to produce was the one number they had to
go hunting for, and axe can't see that, which is the gap the accessibility page already
admits in writing.

There is now a clipped, never-shown `role="status"` carrying one sentence, rewritten on
every change: *5 knives, $78 estimated total, weekend pickup*. Short on purpose — making
the whole summary a live region would read the entire list of lines back on every tap,
which is worse than silence. It says the hand-over method too, because that is the other
thing that moves the figure and the cards that show it sit further down the page.

`check-flow` asserts both halves of the sentence, and the accessibility page gained a line
saying it, since that page is a list of what is actually tested rather than a claim.

## 126 — "Copied" that only a sighted person could tell

The copy buttons — the email address on the contact page, the order on the Book page —
work by relabelling themselves: the word on the button becomes "Copied" for two seconds.
Clear to look at. A screen reader is under no obligation to re-read the control you are
already standing on, so pressing it could be silence, and the one thing you need to know
is whether it worked.

The same words now also go to a shared status line that is announced and never shown. It
is created once, on demand, and emptied before each message so two identical ones in a row
are both heard. The order copy was already doing this through its own status line; this is
the rest of them.

Writing it caught a real bug on the way: the helper started life inside the copy-button
block, and the contact form's own copy handler lives in a different one — it would have
thrown on the first click. Hoisted it. The check I added then found a second mistake,
mine: it navigated the shared page away from the review page in the middle of the run, so
two later checks failed on a page that was no longer there. Moved it to where it does no
harm. Both are the same lesson as last time: a sequential test script is a flow, not a
pile of independent assertions.

## 127 — knives in the list that nobody put there this time

The builder saves what you picked and puts it back when you return — which is right, and
was silent. Come back on Thursday to an order you started on Monday and the page shows
three knives already counted, with nothing to say where they came from. The two readings
available are "this is broken" and "I already sent this", and the second one loses an
order.

A line above the list now says it: *This is the order you started last time. Change
anything you like, or start again.* It appears only when something was actually restored,
and "start again" empties the list and forgets it. It's a `role="status"`, so it is
announced as well as shown.

`check-flow` runs the whole scenario in a context of its own — build an order, reload,
assert the note, start again, assert it's gone — and asserts the note stays away on a
first visit, which is the half that would rot quietly.

## 128 — and whether you already sent it

Last round's note covers the half-finished order. The other half is worse: an order that
already went out, sitting in the builder, looking exactly like one that didn't. The
expensive mistake there isn't confusion, it's sending the same three knives twice and both
of you working out later which order was real.

The builder now remembers the day an order went — on the email button, the copy button and
the text button alike, since all three are ways of sending it — and says so when you come
back: *You sent this order on December 10. If you're sending more knives, start a new one
— otherwise there's nothing to do here.* That last clause is the point. The page's job at
that moment is to tell you to stop.

Two things that only showed up by running it: the second "start again" button needed
wiring too (one `querySelector` found the first and left the other dead), and the test
itself had to learn that contact details aren't stored between visits — so the send it was
trying to perform was silently refused for missing details, and nothing was ever marked
sent. The check now fills them after the reload, the way a person would.

## 129 — the check that only worked on my machine

Four releases went out with a red tick I hadn't gone back to look at. The printed-page
check reads a PDF back with `pdfinfo` and `pdftotext`, which are installed here and are
not on the GitHub runner, so every build since has died on `spawnSync pdfinfo ENOENT`
while `check-all` passed locally every time.

Two things wrong, and only one of them is the missing tool. The workflow that installs
things isn't mine to edit, so the check now asks whether poppler is there and stands down
with a printed line when it isn't — a check that can't run is not a build failure. The
other is that I shipped four releases without reading CI once. Green locally is not green.

The versions in between are all fine; nothing was broken in the site. The builds were
failing on the checker, not on what it checks.

## 130 — what you get if you print the page you built your order on

Tried it. Three sheets of stepper buttons: a minus, a count, a plus, for every row
including the five with nothing in them, and no total anywhere, because the print
stylesheet hid the summary along with the rest of the furniture. Anyone printing their
order to put in the box with their knives — the obvious thing to do for a mail-in — got
a picture of a web form.

It prints as an order slip now. The controls go, the rows nobody touched go, the two
hand-over methods you didn't choose go, the "add one more knife and it's 10% off" prompt
goes, and the counts stay as **× 3** beside each line. The fields you filled in print as
underlined values rather than as boxes. The summary comes back and takes the rest of the
sheet: every line, the shipping, the total, and the paragraph about what happens next.
Two sheets, and the second one carries the drop-off address and the mail-in minimum.

The ready-by date was printing in near-white on white, invisible, which the earlier print
contrast fix had missed because it set the colour on the paragraph and the date sits in a
`<time>` inside it.

The mail-in line on the Book page now mentions it: printing the page gives you the order
itself to go in the box. `check-graphics` asserts the slip under print media — no
steppers, no empty rows, summary present — and I proved it by turning the rule off.

## 131 — paper is a browser with scripting switched off

Printed every page to see what came out. The For kitchens page printed a dropdown reading
**Choose one** and a row of empty boxes: a web form, on paper, where nobody can type.

The fix was already written. Every interactive piece on this site has a sentence behind it
for somebody without scripting — the estimator has the published rates, the quote form has
"email me with how many knives you have" — and paper is exactly that case. So in print,
the controls give way to the sentences. The pages come out as what they are on paper: a
pitch with the rates on it and an address to write to.

Which meant rewriting those sentences, because they explained themselves: *"This form
writes the email for you, which needs JavaScript. With it switched off…"*. True in a
browser, nonsense on a sheet of paper, and the explanation was never the useful part. They
now say what to do and nothing about why: *Email me at … with how many knives you have and
how often, and I'll send a quote.* Better for the no-scripting reader too, who did not
need a lecture on their own browser.

The printed contact page is now a decent one-page contact sheet — email, drop-off address,
map link, and the three ways to send knives.

## 132 — the situation nobody had written down

Read the reply templates against the site as it now stands and found two gaps, one of them
expensive.

**Single-bevel.** The prices page now teaches the difference because people get it wrong
about their own knives — which means more of them will get it wrong in a way that only
surfaces when the knife is already on the bench. There's a template for that now, and it
says the thing that matters: ask first, every time, never sharpen at the higher price and
bill afterwards.

**Something arrives that isn't sharpened here.** A ceramic blade, a regrind, something off
the not-taken list, in a mail-in box from Omaha. The terms say Sotera Works may decline an
item and stop there. They don't say who posts it back, which is the only part anyone
actually needs to know, and it's the one case where somebody has already paid to send you
something you can't work on.

That's a business decision, not something to invent on the owner's behalf, so it goes on
the checklist beside the mail-in redo postage — the other promise the site deliberately
leaves open. The template carries all three answers in brackets, and a line saying to pick
one and give the same answer every time, in the same message as the good news about the
rest of the batch.

## 133 — the last moment to stop a ceramic knife going in the box

Having written the reply for when something unsharpenable arrives, the obvious next
question is where it could have been prevented. The mail-in packing sheet: the one page
somebody is holding while the box is still open. It told them how to wash, wrap, tape and
pad, what to do about a knife worth more than $150, and nothing at all about what not to
send.

It now carries the not-taken list, drawn from `data/site.json` so it can never disagree
with the prices page, and the line that follows it: if one turns up I'll sharpen the rest
and write to you about it. Three words of warning on a sheet somebody is already reading
beats the best reply template.

Three extra lines of type pushed the sheet's content under its pinned footer — caught, as
usual, by the check that measures it. Took the space back out of the title, the heading
margins, the step spacing and the notes box, none of which anybody will notice.

The terms gained one sentence too. They said Sotera Works may decline an item and stopped
there. They now add that nothing is decided about a declined item without contacting you
first — which promises nothing about postage, the part that's still the owner's to settle,
and matches what the rest of the site says about never doing anything unasked.

## 134 — the question you ask holding a finished knife

The intake log has a **How** column — D for drop-off, P for pickup, M for mail-in — and
the tag tied to the knife did not. So the moment a knife is finished, the one thing you
need to know about it (does this wait on a shelf, or go in a box, or get driven across
Lincoln on Saturday) is on a sheet of paper somewhere else, and you have to match a number
to find out.

The tag now carries the same three letters in circles, to be ringed at intake, with the
legend in the hint above the sheet. Same letters as the log, deliberately: two different
codes for the same thing would be worse than none.

First attempt labelled them "Back by", which is already the name of a date field further
down the same tag. Renamed to match the log's own column heading.

## 135 — nobody had ever scanned the QR codes

Four QR images sit in the repo. They are on the flyer, on each of its eight tear-off tabs,
on the business cards, the home-printed card sheet, the kitchen sheet, the price list, the
care cards and the review cards. Everything checked about them was a line in
`data/qr-encoded.json` saying what each was *meant* to contain, compared against
`data/site.json`. Two files agreeing about a third file nobody has read.

So I tried to read one. OpenCV is installed and could not decode any of the four, at any
scale, with or without a quiet zone — which proves nothing either way, because its QR
detector is poor on crisp synthetic codes, but it is not the answer you want.

Installing a real decoder isn't permitted here, so I wrote one: parse the SVG path back
into a module grid, read the format information, unmask, walk the data in the zigzag
order, unpick the interleaved blocks and read the byte-mode payload. Three decoded first
go. The fourth, the Book code, came out as noise — it is error-correction level Q, which
splits its data across two blocks, and my first attempt read them in the order they are
written rather than the order they belong in. With that fixed:

```
book.svg       v3-Q scans as https://soteraworksllc.com/book/
business.svg   v3-M scans as https://soteraworksllc.com/business/
review.svg     v3-M scans as https://soteraworksllc.com/review/
site.svg       v2-M scans as https://soteraworksllc.com
```

All four correct. The decoder is now `scripts/check-qr.mjs`, in the suite, comparing what
each code actually scans as against `data/site.json` — so the day the address changes and
somebody regenerates three of the four, the fourth says so. Proved by shortening one run
of modules by a single square: *site.svg: could not be read as a QR code*.

## 136 — the fonts are in the file, and now that's checked

Same question as the QR codes, asked of the other thing that is only ever wrong on paper.
The print stylesheet carries static cuts of both typefaces for one reason, written in a
comment: Chromium rasterises a variable font into a PDF glyph by glyph, and a sheet set
that way comes back from a print shop looking like something else. There was already a
check that no Type 3 font appears, which catches exactly that.

It does not catch the other half. A PDF can name a typeface it does not carry, and then
the shop's machine substitutes whatever it has. So every printable is now also checked for
carrying the fonts it names — count the `/BaseFont` names, count the embedded font files,
fail if there are fewer files than names. All eleven are clean: four fonts named and four
carried on the flyer and the kitchen sheet, two on the cards, and so on. Proved by
breaking one embedded file's name: *4 named, 3 embedded*.

It reads the PDF bytes directly rather than shelling out, so unlike the printed-page check
it runs everywhere, including on the build runner.

## 137 — pictures that say what size they are

Two more claims nobody had read back. The manifest tells a phone that
`assets/icon-512.png` is 512 pixels square, and the home page tells every chat app and
search engine that the link-preview card is 1200 by 630. Both are numbers typed next to a
file, and both are only ever wrong somewhere you can't see: an install prompt that never
appears, a preview cropped in somebody else's message thread.

Checked now, by reading the dimensions out of the PNG headers and comparing. All five
correct — 192, 512, maskable 512, and the card at 1200 by 630 — and they stay that way.
Proved by telling the manifest an icon was 256: *the manifest says 256x256 and the file is
192x192 — a phone will refuse it*.

Cost me a minute of my own making: the new block used the directory variable by the name
the other checkers use, and this one calls it something else. Ran it, read the error,
fixed it. Which is the argument for running every check you write before you believe it.

## 138 — the one thing nobody opened

Until the domain is connected, the zip *is* the site: it is what the owner has, what the
printables come out of, what gets opened on a phone to check a price. Every build is
checked twice over, in three browsers. The zip was weighed — size and file count — and
never opened.

`check-zip.mjs` now unzips it somewhere temporary and uses it the way a person does:
double-click `index.html`, see whether it is styled, whether the type is the real type or
the system fallback, whether the drawing is there, then click through to the Book page and
the prices page from the links on the home page rather than opening those files by name —
which is what catches a path written for a web server and not for a folder. It also checks
one printable really is a PDF, and fails on any console error or any request that never
loaded.

`release.sh` runs it on the zip it has just written, so a broken copy can't be announced
as a good one. Proved by deleting the stylesheet from a zip: four problems, including the
page opening unstyled and nothing loading called styles.css.

First run failed for a reason worth keeping: the click-through found the Prices link
inside the collapsed phone menu, which exists in the markup and isn't visible. Told it to
click what a person can see.

## 139 — the sitemap and the pages had never been introduced

Nothing checked the sitemap. Not that it was complete, not that what it listed existed,
not that it agreed with the pages about which of them are public.

Every page on this site is one of two things: public, and in `sitemap.xml`, or private,
and marked noindex — the printables and the review page. A page that is neither is built,
crawlable and invisible to search for no reason at all. A page that is both is a private
tool advertised to the world. Neither can be seen by looking at the site, and both are one
careless flag away.

That invariant is now checked in both directions, along with the sitemap listing nothing
the build doesn't make, and `robots.txt` pointing at the sitemap's real address. All
twenty-six pages agree today: twelve public and listed, fourteen private and marked.
Proved by un-marking the flyer (*nothing tells search engines to skip it and it isn't in
sitemap.xml*) and by inventing a URL (*sitemap.xml lists …/ghost/, which the build doesn't
make*).

## 140 — the flyer only fitted because the words were short

Built the site with settings an owner could plausibly type — "3 to 5 working days, longer
around holidays" instead of "2 to 4 days", a drop-off address with a building name in it —
and the flyer's tear-off tabs went **1.7 inches off the bottom of the paper**. Nothing in
the suite would have caught it, because every check measured the site with the eleven
characters that happen to be in `data/site.json` today.

Every number in those sheets has been checked against the settings for months. The
*lengths* never were. A price going from $14 to $140 changes nothing about a layout; a
turnaround going from three words to seven changes everything about a flyer.

The flyer now steps its headline down as the sentence grows — 50pt, 42, 34, 28 — and the
three hand-over columns drop a point and a half when the drop-off address is long. The
same sheet, reflowed, rather than a sheet that only works with today's words.

And `check-graphics` now builds a second copy with those longer settings and measures
every printable against its sheet again. Proved by pinning the headline back at 50pt: *the
tabs hang 150px off the sheet — an owner changing the turnaround or the drop-off address
would break this sheet*.

## 141 — "5½ to 9 inches" instead of "5½ to 9 in"

Extended the longer-settings build from the printed sheets to the screen pages, at four
widths, and pushed on the one string that sits in a box it cannot grow: the price band
labels on the blade ruler. Writing *inches* where the settings say *in* — four characters
— and on a phone the middle band's label runs over the divider into the band next door.

The ruler now measures each label against the band it has to live in and, where the words
are too long, hands the browser the width they must occupy and lets it tighten the letter
spacing to fit. Below that threshold nothing changes at all: today's labels render exactly
as they did, because the fix only engages when it is needed.

Getting the clearance right took one iteration. The first attempt fitted the label to the
band's drawn rectangle and left four pixels of air, which on a 320px phone is a label
touching its own box edge — correct arithmetic, wrong answer. Widened the margin.

Both halves are now checked: the printables and the screen pages, built a second time with
longer settings, at 320, 390, 768 and 1280.

## 142 — a longer business name, and the tabs fall off the page

Pushed the longer-settings build further: a business name with a word more in it, a longer
email address. The flyer's tear-off tabs went off the bottom of the paper again, and this
one took four attempts to understand, which is the interesting part.

The tab's lines are set sideways. A line's **length is its height** on the sheet, so the
longest line decides whether the tabs fit, and the longest line was the business name,
which is set bold and therefore wider per character than the web address beside it. My
first fix sized the type by character count and got the arithmetic wrong because it
counted bold and plain the same. The second measured the real character widths and still
did nothing, because the paragraph's height was not following the font size at all.

The answer was not a smaller size. Those lines had `white-space: nowrap`, so a long name
had nowhere to go but down the page; the tab had plenty of room across. They may now wrap
onto a second sideways line — except the web address, which stays in one piece because a
broken URL is one somebody has to guess at. The flyer as it stands is untouched: four
lines, full address, whole QR code on every tab.

And since "it fits" can be bought by cutting letters off, the check now also fails if any
tab's text is clipped rather than wrapped. Proved by squeezing the box: *a tear-off tab
has text cut off to make it fit*.

## 143 — what happens if there are four prices instead of three

The settings hold a list of price bands. There are three. Both the flyer and the kitchen
sheet laid them out in a grid with the number three typed into it, so adding a band — "I
want something under three inches" is a perfectly ordinary thing for an owner to decide —
wrapped the prices onto a second row and pushed the flyer's tear-off tabs and the kitchen
sheet's footer clean off the paper. 79px and 65px.

Both rows now take their column count from the list itself. Two bands, three, four: one
row either way, the cells sharing the width.

The alternative build the checks already make now carries four bands with longer labels,
so this is measured on every run rather than being something I happened to try. Proved by
typing the three back in: the tabs hang 29px off the sheet.

## 144 — more services, a longer "not taken" list, and a fourth band

Kept pushing the alternative build: three more services, three more things not taken, on
top of the fourth price band. The price list ran its last list 69px into the footer pinned
to the bottom of the sheet, and the blade ruler's cut-out strip overlapped its footer by
six — the ruler draws one legend entry per band, so a fourth band made that row taller.

Both sheets now close up when their lists grow, the way the flyer already did: smaller
heading, tighter rows, less air, same content. Below the threshold nothing changes, and
the sheets as they stand today are byte-for-byte what they were.

The more useful outcome is in the checks. The alternative build was only measured for
things hanging off the edge of a sheet, and a pinned footer is a different failure: the
content walks into it without anything leaving the paper, so nothing saw it. Footer
clearance is now measured in that build too — which is what turned up the blade ruler,
a sheet I wasn't even looking at. Proved by switching the price list's tight mode off:
*.UL comes within -138px of the pinned footer*.

## 145 — a page that explains a price it doesn't charge

The other direction: a list an owner empties rather than extends. Took the extras and the
not-taken list out of the settings — a plausible way to start, sharpening only — and the
prices page kept its furniture. An **Other work** heading over a table with a header row
and nothing beneath it. A **Not taken right now** heading over nothing at all. And, worst
of the three, the whole **Single-bevel, or not?** band still there, opening with "one of
the prices above only applies to single-bevel knives" when none of them did any more.

That last one is the real lesson. The first two look careless; the third is the page
telling a customer something untrue about what they will be charged. A section that
explains a price has to disappear with the price.

All three are conditional now, and the single-bevel band appears only when a single-bevel
service is actually in the settings. `check-settings` builds a third copy with both lists
emptied and fails on any of the three headings surviving. Proved by pinning one of them
open.

## 146 — a box reading -5 beside a figure worked out from 0

The kitchen estimator is the one place on the site where somebody types a number rather
than tapping a button, so it is the one place that can be given something silly. It
clamped properly — nothing broke, no negative totals, 9999 knives became 999 — but it
clamped *silently*. The box went on reading -5, or 9999, or 3.7, next to a figure worked
out from 0, 999 and 3. The page disagreeing with itself in two places a foot apart.

It now writes back the number it actually used. Type -5 and the box says 0; type 9999 and
it says 999; type 3.7 and it says 3. Only when the two differ, so nothing fights you while
you are still typing.

`check-flow` types all three and checks what is left in the box.

## 147 — sharp again by 12月14日月曜日

The Book page turns the turnaround into a real date: *they're usually sharp again by
Monday, December 14*. It asked the browser to format that date and the browser answers in
whatever language it is set to — so a visitor whose phone is in German reads "by Montag,
14. Dezember", and one whose phone is in Japanese reads "by 12月14日月曜日", in the middle
of an otherwise English sentence, on a page that declares itself English.

Lincoln is a refugee resettlement city. A browser set to another language is not a
hypothetical here; it is a neighbour.

Both dates — the ready-by line and the day an order was sent — now take their language
from the page rather than the browser, so the whole sentence is in one language, and if
the site is ever written in another the dates follow it without anything else changing.

`check-flow` loads the Book page in a Japanese locale and fails on a date that isn't the
page's language. Proved by asking for the browser's again.

## 148 — Chef's in one place, Chef’s in the other

Looked at the prices page in a dark-mode browser, which is how I noticed something that
had nothing to do with dark mode: the blade ruler's caption read **Chef's**, with a
typewriter apostrophe, while the table a few inches below it read **Chef’s**.

The typesetting pass walks the finished markup and leaves attributes alone on purpose —
they hold URLs, JSON, the order data. But the ruler reads its examples out of a data
attribute and writes them onto the page, and so does the order builder, and so does the
kitchen estimator. Everything those three put on screen had escaped the pass. The check
that guards it reads static HTML, so it could never have seen this.

The human-readable strings inside those attributes are now typeset at build time: band
labels and examples, service names and details, the drop-off line, the pickup area. Not
the addresses, the links or the email — those are machine strings and are left exactly as
the owner typed them.

`check-flow` now works the ruler and the order builder and fails on a typewriter
apostrophe in what they wrote. Proved by leaving the examples untouched: *the ruler writes
typeset apostrophes: 6 in blade: $14 Chef's…*

## 149 — telling the browser the site is light

The design is light: paper, with a near-black header over it. The stylesheet never said so,
and a browser that isn't told draws the parts it owns — a dropdown's list of options, a
scrollbar, the spinners on a number field — from its own palette. In dark mode that means
a dark popup hanging off a light control. Chrome on Android goes further and may invert
the whole page with its automatic dark theme, which to a site built around one dark band
and one light one does nothing good.

One line, `color-scheme: light`, and a check that it is still there. The page's
`theme-color` and the manifest's colours were already set and already match.

Worth saying what this isn't: it is not a refusal to have a dark version. If the site ever
gets one, this line changes to name both.

## 150 — for anyone who has asked for more contrast

The greys this design uses for secondary prose clear the guidelines' AA floor of 4.5:1 and
sit short of the AAA bar of 7:1 — which is a reasonable place for a design to live, until
somebody turns on "increase contrast" in their system settings and the page carries on
exactly as before.

It doesn't now. Under `prefers-contrast: more` the muted greys go to about 9:1 on paper and
8.5:1 on the grey bands, the lighter grey on the dark bands goes nearly to white, and the
footer's legal line comes up with them. Nothing moves and nothing is recoloured in the
brand sense: the copper, the ink and the paper are untouched.

Two things worth keeping from building it:

- The thirteen hardcoded copies of that grey are now one named token, which is why the
  override is three lines instead of thirteen.
- My first attempt did nothing at all, and the check said so. A media query can only
  override rules written before it, and I had put the block near the top of the stylesheet.
  Moved to the end.

The check measures every piece of text against the background actually behind it and
requires AAA, with the guidelines' lower bar for large text so the signature on the home
page isn't failed for being a signature. The accessibility page gained a line, since it is
a list of what is tested rather than a list of intentions.

## 151 — the cut test that wasn't cutting anything

Four small drawings on the how-it-works page show what happens to a knife: tagged and
checked, sharpened on the stone, honed and cut-tested, cleaned and wrapped. Looked at the
third one on a phone and it was two white rectangles floating past the tip of the blade,
touching nothing. The caption said the edge was being cut-tested; the picture showed a
knife beside some paper.

Redrawn so the sheet crosses the middle of the blade and the edge plainly goes through it:
the top half still held, the lower half already dropped and tilted, both halves sharing
the cut line — which is the thing that makes an eye read one sheet in two pieces rather
than two rectangles. The blade stays in front of the paper, as it would be.

The other three were fine and are untouched. Checked at the width the four sit side by
side and at the width they stack on a phone.

## 152 — the icon that could have been a window

Three icons mark the three ways to hand knives over: a map pin, a truck, and — for mail-in
— a rectangle with a horizontal line near the top and a short vertical one above it.
Blown up six times it is obviously meant to be a taped box. At the size it actually
appears, it is a rectangle with lines in it, and a window or a drawer front are as good a
reading as a parcel.

First attempt made it worse in an instructive way: adding a small chevron above the lid to
suggest the flaps turned it into a **gift box with a ribbon**, which is both wrong and
something this business is explicitly not offering yet.

It is now an isometric parcel — top face, two side faces, the join down the front — which
is the one drawing of a box nobody has to think about. Slightly different projection from
the flat pin and truck beside it, which I went back and forth on; the set still holds
together on stroke weight, colour and grid, and being understood beats being consistent
about an axis.

## 153 — sixteen pixels is a size, not a scale factor

The favicon is a mark that works beautifully at 512 pixels and was being handed to browser
tabs, which are 16. The `.ico` held a single 48px frame, so every tab showed a shrunk
version of it: the S and the W ran together into a dark lozenge and the little knife
flourish became a stray light pixel.

Two things were wrong, and only one was the size. The mark is drawn with a tenth of the
square as padding and a 300-unit corner radius — proportions that read as poise at 512 and
as wasted pixels at 16, where a rounded corner costs a quarter of the letterform's width.

So the small frames are drawn differently: less corner rounding, the mark at 0.92 instead
of 0.8, filling the square. The `.ico` now carries 16, 32 and 48, each rendered at its own
size rather than resampled from one. The 32px PNG beside it was redrawn the same way.

`check.mjs` reads the icon's directory and requires the small frames to be in it. Proved by
saving a single-frame file: *has no 16px frame (it holds 48), so a browser tab shows a
shrunk-down version of a larger one*.

## 154 — a check that matches nothing passes

Went looking for checks that had quietly stopped checking. Every one in this suite finds
its subject with a selector, and a selector that matches nothing doesn't fail — the loop
runs zero times and the run comes back green. Rename a class and the check is switched
off, silently, with a tick beside it.

Audited all seventeen of the selectors the suite leans on against the built pages. All
seventeen still find something, between one and seventy-four of them, so nothing had
rotted. That was the answer I wanted and not one I could have assumed.

The audit is now part of the run, which is the actual point: the list sits in
`check-graphics` and each selector has to match at least once. Proved by renaming one
class: *nothing matches ".order-resumed" any more, so whichever check looks for it is now
passing without looking at anything.*

## 155 — the last typewriter apostrophes on the site

Two rounds ago the pages were typeset and the data attributes followed. What neither
touched was the prose written inside the scripts themselves: *Hello, I'd like to book this
order*, at the top of every order email a customer sends, and the lines that appear after
they press the button — *If it doesn't, use Copy order*, *Copy didn't work here*.

So an order email arrived with a typewriter apostrophe in its first line and typeset ones
in the knife names three lines below. Eight strings, all now the same mark as the rest of
the site.

`check-flow` reads the email the Book page builds and fails on a typewriter apostrophe in
it, alongside the ruler and the summary it already checked.

## 156 — a page nobody links to

Built the link graph and walked it from the home page to see how far away each page is.
Every public page is one click: prices, how it works, restaurants, care, questions, book,
about, contact, accessibility, terms, privacy. Nothing buried, nothing two deep.

The unreachable ones are all deliberate — the printables index and the sheets under it,
and the review page, which is reached by scanning a card rather than by clicking. Each one
is marked noindex, which is exactly what tells the two apart: a page is either linked and
public, or unlinked and told not to be indexed.

That invariant is now checked. The sitemap check added a while back makes sure a page is
either listed or marked private; this one makes sure a listed page can actually be
reached. Between them, a new page can't be published into a corner where nothing points
at it. Proved by pointing the one link to the accessibility page somewhere else:
*accessibility: no link anywhere leads to it, and it isn't marked noindex — it is
published and unfindable.*

It failed on the first run, and rightly: it only understood links written as folders
(`./sharpening/`), which is how the web copy writes them. The offline copy writes
`./sharpening/index.html`, so against that build it declared most of the site unreachable.
A check that only works on one of the two copies is worse than none, because the two are
supposed to be the same site.

## 157 — the guide had fallen behind the site

Read the owner guide end to end against the site as it now is, which is a different site
from the one the guide was written for. Three gaps, all of them things the owner would
otherwise meet for the first time in a customer's email.

- The **`profiles`** setting wasn't in the list of things worth filling in, even though
  the section on getting found explains what it does.
- **Printing the Book page now produces an order slip**, and the mail-in steps point at
  it, so boxes will start arriving with one inside. Worth knowing before one does.
- **The prices page teaches the single-bevel difference**, which means more customers get
  it right and the ones who don't need the same answer every time. The guide now says so
  and points at the reply waiting for it.

Documentation drift is the quiet kind of rot: nothing fails, the owner just reads
something that was true in November.

## 158 — the check that only read half the documentation

Having just found that the owner guide had fallen behind, the obvious question was why
nothing had said so. There *was* a check: every setting in `data/site.json` has to be
mentioned in the documentation. It read the README and stopped there.

The README is the reference. The owner guide is the one the owner actually opens on a
phone at the kitchen table. `profiles` was in the first and not the second, so the check
passed while the only document that matters was silent about a setting that existed.

It now reads both, separately, and says which one is missing the setting. Proved by adding
a `rushFee` setting to the settings file: two messages, one per document.

While in there I removed a near-duplicate check I had written a few minutes earlier, which
would have reported the same problem twice in different words. Two checks for one defect
is one check too many: the second one only teaches you to skim.

## 159 — "scripting is on" is not the same as "scripting works"

Three of the four client scripts are written in careful old-fashioned JavaScript. The
fourth, the blade ruler, is not — it reuses the drawing code the build itself uses, which
is modern, and a browser too old to parse an arrow function fails the whole file.

That is a different failure from scripting being switched off, and a worse one. The page
had already announced that scripting worked and revealed the controls, so what an old
browser showed was a slider that does not move and an Add button that does nothing: the
exact state the site goes to some trouble to avoid everywhere else.

The line in the head that makes that announcement now tries to parse an arrow function
first and only claims scripting works if it can. An old browser never gets the class, the
controls stay hidden, and it gets the plain version it can actually use — a price table, a
form, an address to write to.

`check-flow` pretends to be such a browser and fails if the slider, the Add button or the
steppers are visible to it. Proved by putting the old line back: three dead controls.

The accessibility page says it now, since the claim it was making — "works with
JavaScript switched off" — was narrower than what it needed to be true.

## 160 — The one word the settings didn't control

The city is a setting. The state was typed out by hand in sixteen places: the home page
title, five meta descriptions, the footer on every page, the header of six printables, the
app manifest, and the machine-readable business card at the top of the home page that tells
a search engine where this business is.

So changing `city` moved the shop halfway. The pages a person reads would say Dubuque while
the description a search result shows said Lincoln, Nebraska — and that is the worst kind of
wrong, because nobody looking at the site can see it.

The state now comes from the two-letter code already in the address, through one table of
all fifty states and DC. An unrecognised code is printed as given rather than guessed at, so
a typo reads as a typo instead of reading as some other state. The city name itself was
hardcoded in nineteen more places, including two page titles and four descriptions; those
follow the setting now too.

`check-settings` has a fourth build that moves the shop to Dubuque, Iowa and fails if the
word Lincoln or the word Nebraska survives anywhere in the HTML, the sitemap or the manifest
— and fails too if the new name never arrives, in case a line gets deleted instead of wired
up. Proved by putting one "Nebraska" back: it named the file and the sentence.

Titles may now be functions of the settings, as descriptions already could, and both are
resolved once per page instead of three times.

## 161 — The part of the site nobody can see

Three pages carry a schema.org block in the head: the home page describes the business, the
prices page lists the offers, the FAQ page lists the questions. That is what a search engine
reads to decide what this business is, where it is and what it charges. Nothing checked any
of it, and nothing on screen would show it wrong.

Two real faults came out of writing the check.

A setting containing `</script>` closed the block early and spilled the rest into the page as
markup — proved by putting `</script><b>oops</b>` in the business name and watching a bold
"oops" land in the document. `JSON.stringify` leaves `<` alone, which is fine in a file and
not fine inside a script tag. The owner edits these settings by hand on github.com, so the
realistic version of this is a typo that quietly wrecks the head of all 26 pages. Everything
in those blocks now goes through one helper that escapes `<`, `>`, `&` and the two line
separators that are legal in JSON and illegal in JavaScript. Same JSON to a parser, inert to
a browser.

The home page also said "Knife sharpening service in Lincoln, Nebraska" in the block while
listing the whole United States as the area served — the city was typed in. Fixed by the
place-name work above; now checked so it stays fixed.

`check-jsonld.mjs` compares every block with `data/site.json`: name, legal name, URL, email,
phone, the street address, the price range, the area served, the profile links, and every
offer against the price the settings give. An offer not in the settings fails; a settings
price missing from the catalog fails. Each FAQ answer is compared with what the page actually
says — Google drops a FAQ whose answers are not on the page — in both directions, so a
question added to the page but not the data is caught too. Every `@id` reference has to
resolve to something the site defines.

Sabotage proved each rule: a build checked against altered settings named six specific
disagreements, and reverting the escaping helper produced an unparseable block, a missing
business and a dangling reference.

## 162 — The company's own terms named a company

Same fault as the city, one field over. The business name was typed into the About page's
heading, eight meta descriptions and four paragraphs of the terms of service — including the
sentence that defines what the name means in the rest of the document. Renaming the company
in settings would have left its terms of service naming a company that no longer existed,
its privacy policy describing a different entity's handling of your data, and the About page
introducing a business by its old name.

Nine of those are now the `name` setting and three the `legalName`, which is the one the
terms and the privacy policy should use anyway: a legal document naming the trading name
where it means the LLC is a document saying something slightly different from what it means.

The fourth build in `check-settings` renames the business to Keen Edge LLC as well as moving
it to Iowa, and fails if either old name survives anywhere — or if the new one never shows
up. Proved by putting the About heading back: it named the file and quoted the heading.

## 163 — The blade didn't look like steel

The headline says sharp enough for a real kitchen and the picture beside it was a flat dark
grey shape with a thin copper line down one side. At phone size it read as a smudge; at
desktop it read as clip art. The one picture on the page that has to look like a real object
was the one thing on the page that didn't.

It is drawn as a photograph of a knife reads, not as a shaded silhouette:

- a specular band angled across the flat of the blade, clipped to the blade's outline. A
  horizontal gradient reads as shading; a slanted bright band reads as a reflection, and
  that single change is most of the difference.
- a dark spine, the grind brightening again towards the edge, and a hard thin highlight
  along the top of the blade. A flat-ground spine catches light as a line, not a gradient.
- a polished bolster: near-white at the top through mid grey to almost black, which is how a
  round piece of steel sits under one light.
- rivets as metal discs with their own highlight. They were black circles with a light ring,
  which reads as three holes punched through the handle.
- a handle with a narrow lit top and a much darker body, so it reads as a rounded scale
  rather than a brown bar.

The lit edge, the edge glow and the glint that travels down the edge on load are unchanged —
they were already the best part, and they land harder now there is steel under them.

## 164 — Three columns, three ragged bottoms

On How it works, the three ways to get knives to me run side by side, and each one ends with
what it costs: no extra cost, $15 per order, $25 return shipping. Those are the three facts
someone is comparing, and they sat at three different heights because the three sets of
steps are three different lengths. The eye had to hunt for the number it came to find.

Each column now spans three rows of the section's grid and borrows the grid's row sizes, so
the headings sit on one line, the steps all start on another, and the cost notes line up
with a rule above them — the same way the same three facts are set on the home page. Because
the rows are shared, a note that wraps to two lines sets the height and the other two follow;
nothing has to be guessed at or hardcoded.

Where subgrid isn't supported the column falls back to a flex column with the note pushed to
the bottom, which lines the rules up whenever the notes run to the same number of lines —
the arrangement this replaces, kept as the floor rather than lost.

On a phone the three stack, and the rule reads as the line between one method and the next.

## 165 — The cross-sections had the band to themselves

The prices page explains which knives the single-bevel price applies to, with two drawings of
a blade seen end-on. The explanation sat in a narrow reading column with the drawings under
it, which left the right half of the band empty and the drawings smaller than the thing they
had to make obvious.

Words left, drawings right. The band is one thing now instead of a column of text with an
illustration beneath it, and the sections are large enough to compare at a glance — which is
the entire job, since this is the price people get wrong about their own knives.

The sections are also filled now rather than drawn as outlines. Two outlines on a page read
as two shapes; two filled sections read as two blades cut across, which is what they are.

Also in this release: the GitHub build has been failing since this morning for a reason that
has nothing to do with the site. `ubuntu-latest` moved to Ubuntu 26.04, where the font
packages `playwright install --with-deps` asks for no longer exist, so every run stops before
it builds anything. The fix is one line in the workflow, which I can't edit; it is written out
in the README under "The build broke without a change to the site", and the owner has been
told. The full suite still runs here, and it is green.

## 166 — Knife care was a column down one side

Seven short habits, each two or three sentences, set in one reading column pinned to the
left. On a laptop that left the right half of the page empty for its whole length and made
the page twice as long as it needed to be — and these are not a continuous argument, they
are seven independent things you can do, which is exactly the content a column of one reads
worst.

Two columns now, in two groups, with the end-on drawing across the middle between them.
Putting the drawing under the honing it explains was the obvious move and the wrong one: it
left the column beside it with a hole the height of a knife. Across the middle it reads as
what it is — the one picture on the page — and it is large enough to actually see the rolled
edge, which was the point of drawing it. The caption and the line about when honing stops
working keep their own measure underneath.

One column on a phone, where the page was right all along.

## 167 — One data point is not a pattern

Yesterday's note said the GitHub build was broken for good by the Ubuntu 26.04 rollout and
told the owner to go and edit the workflow. The next two runs passed. The failure was a
single run that landed on a half-migrated image: 26 seconds, dead at the Playwright
installer, `Unable to locate package fonts-unifont`.

The note now describes the symptom — a failure in well under a minute, before anything is
built, naming a missing package — keeps the one-line fix ready for when the rollout does
finish, and adds that pinning an image is a note to come back to rather than an answer. The
owner has been told they need do nothing.

Calling it permanent on one data point was one more conclusion than the evidence carried.

## 168 — Twenty-one questions down the left-hand side

The Questions page was the same fault as Knife care and the worst case of it: twenty-one
collapsed rows in a column down the left of the screen, with the right half empty from the
header to the footer, and the page nearly three screens long on a laptop.

The four groups are now dealt into two columns. Which groups go where is worked out at build
time from how many questions each holds — fill the first column while doing so leaves it
nearer half than stopping would — so adding or removing questions re-balances the page
instead of lopsiding it. Today that puts Sharpening and What I take on the left, twelve
questions, and Getting them to me and Paying on the right, nine. If the groups can't be
split at all, the page goes back to one reading column rather than leaving a column empty.

Each column is a block of its own, which is the reason for doing this in the build rather
than with CSS columns: in a multi-column layout, opening an answer re-flows both columns and
can shunt a whole group sideways under your thumb. Here an answer only ever lengthens the
column it is in.

One column on a phone, as before.

## 169 — "Print the packing sheet" without showing the sheet

The last step of packing a box for mail-in is to put a sheet inside with your name on it, and
the page ended by linking to it. A link is a promise that something exists; it doesn't tell
you what you are about to print, or why it is worth the paper.

The sheet is beside the steps now — the same preview the printables index uses — with a line
saying what it is for: it repeats these steps and leaves room for your name, so a box that
arrives can be matched to the order that was emailed. That is the question the link couldn't
answer, and it happens to be the question that decides whether anyone prints it.

It also fills the half of the band that the five steps had to themselves. The image carries
its own width and height so nothing moves as it loads, and it is lazy — it is most of a
screen down.

## 170 — The shared link said where, not what it costs

The link-preview card — what shows up when the owner sends the site to someone, or posts it
— said "Knife sharpening in Lincoln, Nebraska" and "Drop it off, have it picked up, or mail
it in". Both true, neither the thing that decides whether a stranger taps.

It now carries the two facts that do: from $10 a knife, back in 2 to 4 days. Both read from
the settings, so a price change reaches the card the next time it is built, and so does a
change of city — the card had "Lincoln, Nebraska" typed into it, the last place on the whole
site that did.

The knife on the card is lifted from the built home page, so it picked up the new steel on
its own.

## 171 — The claim nobody outside the trade can picture

Three pages say the edge is set by hand on a guided system rather than a belt grinder, and
that this is why the angle holds from heel to tip. It is the sentence that justifies the
price, and for most people it is a sentence about equipment they have never seen.

The About page now draws it: a knife clamped flat with its edge up, a stone on a rod that
pivots from a post, meeting the edge at one angle, with the angle marked. Nothing in it is a
particular make or model — a clamp, a rod, a pivot, a stone on one angle is what every guided
system is. The caption says what it buys you, and what a belt grinder takes away: the same
angle from heel to tip, rather than whatever the belt and the hand give you.

It also fixes the About page, which had the right half of the screen empty because the
portrait setting is empty. The layout was built for a portrait and fell apart without one —
every paragraph became a grid item of its own, scattered across two columns with gaps
between them. The words are one block now and the right column holds the portrait when there
is one and this drawing when there isn't.

## 172 — The check that would have caught yesterday's page

The About page came apart because its layout was built around a portrait and the portrait
setting is empty. Every paragraph became a grid item of its own. All the text was there, in
the right order, nothing overflowed, nothing was clipped, nothing scrolled sideways, every
contrast ratio held — and the page was a scatter of paragraphs with a hundred and fifty
pixels of nothing between them. Eleven checks passed over a page that was obviously broken to
anyone looking at it, which is the kind of gap worth closing properly.

`check-graphics` now measures the symptom rather than the cause: two paragraphs that follow
each other, in the same column, should not be more than three and a half lines of their own
text apart. The widest gap on the site on purpose is two and a half lines, where a card
pushes its price to the bottom, so there is room above it without room for a scatter.

Proved by putting the bug back: "about/index.html at 1280px: 9 lines of nothing after 'I'm
J. Ledbetter, the cook behind Sotera…'".

This is the general version of a lesson this project keeps relearning — a layout that only
holds together when an optional setting is filled in will come apart when it isn't.

## 173 — A white knife on white paper

The flyer and the kitchen sheet both carry a drawing of a chef's knife, and on paper the
blade was pure white with a hairline around it. On a screen that reads as a clean diagram;
pinned to a noticeboard it reads as a colouring book.

The blade now carries a light tint with the sheen left white through it. Flat tone and one
white stroke — no gradient, nothing a home printer or a copy shop will band or blotch, and
light enough that it costs almost no ink. Under the flat bevel line it reads as steel, which
is the whole subject of the sheet.

The handle stays solid black and the bolster mid-grey: on a flyer that is being photocopied
or faxed around a staff room, the contrast between the three has to survive being halved.

## 174 — A line with one number on it

On the kitchen sheet — the one for restaurant kitchens, the sheet most likely to be read by
someone deciding whether to put a supplier on a monthly invoice — the volume line ran to
three lines and the third held nothing but "10." A sheet that is otherwise set carefully
looks thrown together the moment it does that.

The column it sits in is wide enough for the sentence now, and asks the browser to balance
the break where it can.

I also wrote a check for this and threw it away. A widow is easy to measure — the last line
of a paragraph against the width of its own characters — but the sheets legitimately end
paragraphs on "plates.", "round." and "wrong.", which are six characters, and the line I was
catching was three. A rule with two characters between a real fault and good copy is a rule
that will nag about good copy, so it isn't worth having. The rotated tear-off tabs on the
flyer flagged as well, because a rotated line measures as a narrow box.

## 175 — The highest-value page had the worst layout

A restaurant is worth twenty home cooks, and the restaurants page ends with the two things
that turn one into a customer: a calculator that prices a round at the published rates, and
the form that asks for a quote. They sat one under the other in the left half of the band,
with the right half empty for most of a screen, so the form was below the fold on a laptop.

Side by side now: what a round costs on the left, the form that asks about it on the right.
The band is half as tall and both halves are visible at once, which is the point — the
figure is the reason to fill the form in.

The note under the calculator said "send the form below". The form is below it on a phone
and beside it on a computer, so "below" was wrong half the time — the same trap the order
builder avoided by naming its sections instead of pointing at them. It names the form now.

## 176 — The first job, written down once

Every piece of the day-to-day exists: the order email arrives itemized with a total, there
are reply templates for each stage, an intake log, knife tags, a care card, review cards.
Nothing walked through them in order, so the first job means working out from scratch which
of eleven printables and twelve templates applies when.

The owner's guide now has one numbered walkthrough of a single order, from the email landing
to asking for a review ten days later. Nothing in it is new — every step points at something
already built — and every claim in it was checked against the thing it describes: the subject
line was read off a real generated order, the log's columns against the printed sheet, the
tags' D/P/M marks against the log's key, the sharpening steps against the list the home page
gives a customer, and the payment timing against what the Book page promises.

It ends by naming the three steps that are easy to skip on a busy day and expensive to skip
twice: write it in the log, tag the knives, put a care card in the bag.

## 177 — In Windows high contrast the header had no logo in it

Forced colours — the Windows high contrast setting, used by people who need it — replaces a
page's colours with the system's own and leaves images alone. The logo is drawn for the
site's black bar: white letters, a pale grey knife. On the system's forced white background
nothing in it reached 3:1, so the header had a blank space where the mark should be.

Everything else held up, which was worth finding out: the order builder, its steppers, the
summary box, the prices and the buttons are all readable and usable with colours forced.

The stylesheet now swaps in the dark version of the logo, which the build already makes for
printing, and the path resolves against the stylesheet so it is the same file from every
page.

`check.mjs` fails on any SVG image in the header whose strongest colour manages less than
3:1 against white unless the stylesheet swaps it under forced colours — 3:1 being the line
WCAG draws for things that are not text. Proved by taking the rule out: "its strongest
colour manages 2.1:1".

## 178 — The biggest hole is the one I can't fill

Everything on this site is drawn. There are no photographs, because there are none to use,
and a sharpening business is judged on what the steel looks like afterwards. Four good
before-and-after pairs would do more for it than anything I have shipped this week.

The guide's photo section was three lines: daylight, dark surface, before and after. It is
now the specific advice the job actually needs, because a blade is a mirror and that is what
makes it hard — no flash, soft window light rather than sun, a matte dark surface, wipe the
fingerprints off, check your own reflection isn't in the steel, fill the frame on the
diagonal and shoot slightly from above so the whole edge holds focus. And the one that makes
a pair worth anything: shoot before and after from the same place, same height, same light,
so the knife is the only thing that changed.

Landscape, because the gallery crops to 4:3 across and a portrait photo loses its ends.

It also documents the `alt` field, which the page has always supported and the example never
showed: what is in the picture, for someone who can't see it, as opposed to what the job was.

## 179 — Three pages used the words and none of them explained them

"Set by hand on a guided system, not a belt grinder" appears on the home page, the prices
page and the flyer. The FAQ answers "what do you sharpen with?" with "not a belt grinder and
not a pull-through". Those are the words that justify charging $14 to sharpen a knife, and
nothing on the site said what any of them do to a knife.

The knife care page now explains it, because that is the page people read when they are
deciding whether this is worth paying for. Every way of sharpening does the same thing —
takes steel off until two surfaces meet in a line — and they differ in how much comes off,
how hot the edge gets, and who picks the angle. A pull-through: seconds, a lot of steel, a
rough edge, and the slot's angle rather than the knife's. A belt grinder: fast, very sharp in
practised hands, more steel than a stone, and a moving belt makes heat a thin tip can't shed.
A stone on a guided system: slowest, least steel, stays cool, your angle.

It ranks nothing and calls nothing bad, because a belt grinder in good hands is a fine tool
and saying otherwise would be false. It states what each one does and leaves the reader to
draw the obvious conclusion, which is stronger than being told.

Set across both columns under its own heading: it is an explainer, not one of the six
one-minute habits around it, and running it down a single column left a four-hundred-pixel
hole beside it.

Also removed two print rules for elements that have never existed — `.readyby b` and
`.readyby strong`, left over from before that line used a `<time>`. An audit of all 252
selectors in the stylesheet found nothing else dead, which is a better result than finding a
pile of it.

## 180 — The build checks less than I do

Every release this week has been verified against the full suite here and then pushed to a
GitHub workflow that runs a subset of it. The three it leaves out are, between them, the
checks for mistakes nobody can see: a QR code that scans to the wrong address, structured
data that disagrees with the settings or the page it sits on, and an accessibility failure.

All three are plain Node or need only the axe file the workflow can download, so there is
nothing to install. I can't edit workflow files, so the README now carries the block to
paste in, next to the one that was already there for the accessibility step.

Until that is pasted in, a change that broke a QR code or the business card a search engine
reads would go green on GitHub and only fail here — which is the wrong way round, since the
one that matters is the one that decides whether the site goes out.

## 181 — Nine inches long is not the same as nine inches of inches

The paper ruler was already checked end to end: first tick to last, nine inches, thirty-seven
ticks. A scale that runs nine inches and divides them unevenly passes that, and a customer
laying a blade on it would be quoted off the wrong mark.

Three more things now have to hold. Every inch mark sits exactly one inch from the last, on
the sheet's ruler and on the cut-out strip — the strip carries its own copy, and measuring it
meant scoping each ruler to its own element rather than to a selector that quietly matched
both and reported gaps of zero. The check square, which is the only way to tell that a
printer shrank the page, is exactly an inch on both sides. And each price band drawn along
the scale ends on the blade length that band ends at in `data/site.json`, with the last one
only required to reach the end of the ruler, since it runs off the paper.

Measured as it stands: every inch is 96.00px, the square is 96 by 96, and the bands break at
5.00 and 9.00 in against settings that say 5 and 9.

Proved by moving every inch mark 3% in: eighteen failures, starting "0 in to 1 in measures
0.970 in on paper".

## 182 — The one mistake here that costs money to find out about

Everything else on this site is wrong on a screen and fixed in a minute. A business card PDF
with the wrong page size is wrong in a box of five hundred, after money has changed hands,
and a print shop will have trimmed exactly what the file told it to.

The docs promise a print shop a 3.5 x 2in card with an eighth of an inch of bleed on every
side. That is 3.75 x 2.25in, two pages. The PDF is now checked against that, by reading the
page box out of the PDF itself — no tool to install, so it runs everywhere the rest does.
Every other printable is checked against the paper its own sheet asks for.

The card sheet, the one to print on card stock tonight and cut up with scissors, has to be
ten cards of 3.5 x 2in. A grid that drifted an eighth of an inch would give the owner ten
cards that don't sit in a card holder, and the only way to find that out is to cut one out.

Both proved by breaking them: shrinking the card's page size reported the wrong dimensions
and that the content had spilled to four pages; narrowing the grid reported "a card is 3.400
x 2.000 in".

## 183 — Two pages that have to be exactly true

The terms and the privacy page are the two where "close enough" is the wrong standard, and
both had a line that wasn't quite right.

The terms said mail-in orders are "paid before the knives are shipped", which can be read in
either direction — before the customer posts them, or before they come back. The Book page
and the mail-in steps both mean the first, so the terms say it: paid before you post them,
once the final total is confirmed. That is not a new policy, it is the one the rest of the
site already states, written down where it has to be unambiguous.

The privacy page said the order builder "remembers your knife counts". It keeps three things
— what you added, how you chose to hand them over, and the day you sent the order — and the
ruler's Add to my order button writes to the same store from two other pages. It says all of
that now, and says what is not kept: the name, contact and notes boxes never leave the page
until the email is sent.

Read against the code rather than against the old sentence, which is the only way a privacy
page is worth anything.

Also looked hard at the logo and decided against redrawing it. Its knife is a hand-drawn
sketch and the site's other knives are a rendering and a technical outline; three registers,
each right where it is. The letters are traced from handwriting, and a crisp geometric knife
beside them would read worse, not better. It is the owner's own mark, and changing it is
theirs to ask for.

## 184 — Six figures in the hero, drawn twice

The home page preloads two font files. Its first screen is set in three. The third —
Spectral at 400 — is what the figures beside the headline are set in: $10 a knife, 2 to 4
days, 30 days, and the three prices over the ruler. Six pieces of text, all of them numbers
someone came to read, drawn first in a fallback serif and redrawn when the real file arrived
a round trip later.

It is preloaded now on the three pages whose first screen uses it: the home page, the prices
page and the Book page. Not on the other seven, where it is below the fold and a preload
would be a high-priority fetch for text nobody has scrolled to.

`check-graphics` now compares the two directly — the faces the first screen actually uses at
390 and 1280 against the files the page preloads — and fails in both directions. Proved both
ways: dropping the preload reported the home page jumping, and adding one to the care page
reported a file fetched at priority for nothing.

While measuring this I checked something I had assumed: the three static Hanken Grotesk
weights sitting next to the variable file. A browser that understands variable fonts never
fetches them — they are the fallback for one that doesn't, which is the reason they are in
the offline copy too. Nothing to remove.

## 185 — "Email it to me instead" is no use when the order is inside the page

The Copy order button had a failure path: if the clipboard refused, it said copy didn't work
and gave the email address. Which leaves someone holding a phone, looking at a total they
can't take anywhere, being told to write it out themselves from memory.

That is not a hypothetical browser. Browsers inside other apps often have no clipboard API
at all, and a flyer's QR code lands in one about as often as it lands in Safari or Chrome —
which is the whole point of putting a QR code on a flyer.

When the clipboard is missing or refuses, the order now appears in a box, selected, with
"press and hold to copy it, then email it to…". The order was always there; it just had
nowhere to be.

`check-flow` now runs the Book page in a browser with no `navigator.clipboard`, clicks Copy
order and fails unless the box appears holding the whole order, name and total included.
Proved by taking the box away: "with no clipboard, the order is shown to copy by hand".

## 186 — The same button, on the page worth the most

The restaurants page composes a quote from the form and offers to copy it. Without a
clipboard the button did nothing at all: no box, no message, no change to the label. A chef
tapping it twice and giving up is the most expensive version of this fault on the site.

Same fix as the order: the message appears in a box, selected, with where to send it. The
button says why.

Two things came out of testing it in three engines. The site is fine in all three — but
Playwright's click is swallowed in Firefox after the form sets `window.location` to a
`mailto:`, because the driver is still waiting on a navigation that will never finish. The
check dispatches the click from inside the page instead, which exercises the same handler
through the same event without the driver's navigation machinery in the way. Worth writing
down: the first reading of that failure was "the site is broken in Firefox", and the second
was "the test can't click in Firefox", and only the second was true.

## 187 — A button that said it had done something it couldn't check

"Remind me in 3 months" builds a calendar file and hands it to the browser, then said
"Reminder created". It had no way of knowing. A browser inside another app can refuse the
download without a word, and the button would sit there claiming a reminder existed for a
date it never mentioned.

It now says what actually happened, and the date either way. The file saved: "Reminder file
saved" and, in the line beside it, "Open it to put March 10 in your calendar." The file
refused: "Couldn't make the file here" and "Set yourself a reminder for March 10 instead."
Both are announced, and both reuse the line that was already beside the button saying what
it does — once it has been pressed, what it did is the more useful thing for it to say.

The date is the point. It survives whatever the browser decides about downloads.

`check-flow` runs it with `URL.createObjectURL` throwing and fails unless the result names a
date and no longer claims a reminder was created.

## 188 — Telling someone their order went when it may not have

Coming back to the Book page after sending, the note said: "You sent this order on December
10. If you're sending more knives, start a new one — otherwise there's nothing to do here."

The page doesn't know the order was sent. It knows the Email button was tapped. If the mail
app never opened, or the draft was abandoned, the site was telling someone their order was
with me and that there was nothing more for them to do — and the first either of us would
know is that it never came.

The note keeps its job, which is to stop the same order going twice, and loses the part that
could cost an order: "If it never arrived — some phones don't open a mail app — send it
again. Sending more knives? Start a new one."

That is three buttons in two days that claimed something they had no way to check. The
pattern is worth naming: anything this page says happened outside the browser is a guess,
and the honest version of a guess is to say what to do if it was wrong.

## 189 — Every knife on the site is now the knife in the mark

Asked for, and right. The logo's knife and the site's knives were two different knives: the
mark holds a blade that tapers the whole way from heel to tip, with a flat edge and a round
nose, and every drawing on the site held a Western chef's knife — parallel sides, a belly,
a point.

One profile now, taken off the mark:

- the spine runs straight for a quarter of the blade and then sweeps down the whole way, so
  the blade narrows from heel to tip instead of running parallel and then stopping;
- the edge stays flat on its line to nine tenths of the length — the logo's edge is straight
  and that is what makes it read as that knife;
- the tip is a soft asymmetric nose rather than a point;
- the blade is deeper: 26% of its length against 22.5%, which is the proportion in the mark
  and most of why the old one didn't look like it.

Every knife comes through the same geometry, so all of them changed together: the hero, the
one on the ruler, the four on How it works, the one on the flyer and the kitchen sheet, the
one on the link-preview card. The guided-system drawing on the About page is hand-drawn and
was redrawn to match by hand. The bevel line, the sheen and the lit edge follow the new
shape rather than sitting across it.

Two things it broke, both caught: the depth is written out in four places, three of them in
`build.mjs` where the hero and the printed knife size their own boxes, so the printed blade
came out with its spine cut off until all four agreed. And a deeper blade is a taller
drawing, which pushed the flyer's tear-off tabs six pixels past the bottom of the paper —
the check that has been catching that since the beginning caught it again. The flyer caps
the drawing's height now.

## 190 — A QR code that carries the right address and can't be read

`check-qr` decodes every code on every sheet and proves it scans to the address the settings
give. It says nothing about whether a phone can read it off paper, and the smallest one on
the site was the one most likely to be scanned: the tear-off tab on the flyer, pulled out of
a pocket days later, often off a photocopy.

Measured, those codes were 12.7mm across. Twenty-nine modules in 12.7mm is 0.44mm a module,
under the half a millimetre a phone camera wants and the first thing a cheap printer's dot
gain takes away.

The tab's longest line was what set its height, so the code couldn't grow until the line
shrank. "soteraworksllc.com/book" became "soteraworksllc.com": the code goes to the Book page
anyway, and the domain on its own still lands on a page with a Book button on it. That bought
the room for a 15.7mm code — 0.54mm a module, half as big again in area.

`check-graphics` now measures every QR on every sheet against the module count in its own
SVG and fails under 0.5mm. The rest were already clear: the business card at 0.63mm, the care
card 0.61, the card sheet 0.56, the kitchen sheet 1.3.

Getting there cost four goes at the flyer, because a sheet of that density has five things
competing for the same inch: the tabs overflowed their own row by six pixels under the
longer-settings build, and the thing actually pinning them was a `max-height` on the rotated
text from an earlier fix, not the font stepping I kept adjusting. Measure the part that isn't
moving.

## 191 — A hairline hanging off the tip

Reshaping the blade left one mark behind. The spine highlight — the thin bright line along
the top of the blade, which is most of what makes it read as steel — was drawn as a straight
horizontal line, because until this morning the spine was straight. The new blade tapers from
a quarter of the way along, so the line carried on while the steel fell away beneath it, and
a hairline floated off the tip of the knife on the first screen of the home page.

Everything passed. Nothing was clipped, nothing overflowed, no contrast failed, no text
moved. I found it by looking at the phone screenshot.

The highlight is now the blade's own top edge, from the same geometry the blade is cut from,
so it can't come apart from it again.

And a check that would have caught it: each of the four marks drawn on the blade — spine,
sheen, grind line, lit edge — is sampled at forty points along its length, and every point
has to be inside the blade's outline or on it. Proved by putting the straight line back:
".hk-spine runs up to 11.5 units outside the blade it is drawn on".

This is the second time today that a change passed every check and was obviously wrong to
look at. Both times the answer was the same: write the check that measures what my eye just
did.

## 192 — The same rule, on the other two knives

The check written yesterday for the hero knife now covers the other two the site draws: the
one on the ruler, whose blade changes length every time the slider moves, and the four on
How it works, which are the same drawing with a tag, a stone, a sheet of paper and a wrap
laid over them. Each knife's grind line and lit edge are sampled along their length and have
to sit on the blade.

Proved on all three at once by moving the grind line above the spine in the shared geometry:
the hero, the ruler and the stages each reported it.

They share one geometry, so this is three readings of the same instrument rather than three
independent checks — but they are drawn at three sizes, with three sets of overlays, and the
ruler's redraws itself in the browser from code the build stringifies into a separate file.
That last one is the reason to check it where it is drawn rather than where it is written.

## 193 — The card a link turns into

The link-preview card — the thing anyone sees before they see the site, when the owner sends
it to a chef or posts it — is built by a script that lifts the hero knife out of the built
home page and positions it by hand. The knife's shape is not positioned by hand: it comes
from the geometry everything else is drawn from. So reshaping the blade pushed it off the
card, and nothing said so, because the card is a PNG and a PNG always looks like a PNG.

The script measures it now. If the knife runs past any edge of the 1200x630 card it refuses
to write the file and says which edge and by how much. It caught 22 pixels of handle hanging
off the bottom — not the clipped tip I thought I was looking at, which is the usual reward
for measuring instead of squinting.

A knife cropped flat at the point is the one crop that reads as a mistake, and this is the
most-seen image on the site.

## 194 — A guard with nothing holding it

The sitemap tells a search engine when each page last changed, and it is honest about it:
the build keeps a hash of every page in `data/page-dates.json` and only moves a page's date
when that page's own markup changes. It is a nice piece of work and it rests on one
condition in one `if`.

The checks make four throwaway builds with invented settings — a shop in Dubuque, prices
with a hundred added to them, every optional field filled, the lists emptied. Each produces
different markup for every page. If any of them wrote to that record, the next real build
would see every hash changed and date the whole site to today, and would go on doing that
for ever. The sitemap would say "all of it, just now", which is the same as saying nothing.

The condition was already there, with a comment explaining this exact risk. What was missing
was anything holding it: `check-settings` now reads the file before its builds and fails if
it differs after, putting the original back so a failure doesn't leave the damage behind.

Proved by loosening the condition to what it would be if someone simplified it: "a build
with invented settings wrote to data/page-dates.json".

## 195 — The photos aren't here yet and the build should still have an opinion

Adding before-and-after photos is two steps on a phone: upload the files, then list their
names in `data/work.json`. They are done minutes apart in different parts of github.com, and
the usual slip is a name that doesn't match — a capital letter, `.jpeg` for `.jpg`, a `2`
that should be a `3`.

`data/site.json` has been checked line by line for a while: a missing field, a price with a
dollar sign in it, an address that isn't one, each caught with a sentence saying what to
change. `data/work.json` was read and used.

It gets the same treatment now, and the message names the file it couldn't find and lists
what is actually in the folder, because when the answer is a typo the fix is obvious the
moment you can see both. An entry with no caption is caught too: the caption is what gets
read aloud to someone who can't see the photo if no `alt` is written.

The page this protects is the one about how the work comes out. A broken photo there is
worse than no page at all, and it would have gone out live, on a page nobody would think to
check, because the only person who would notice is the person who already knows what the
photo was meant to be.

## 196 — Four photos off a phone is twenty megabytes

The owner works from a phone. A photo straight off one is three to six megabytes, and
nothing in the chain resizes it: upload, list the name, it goes out at full size. Four
before-and-after pairs on the Recent work page would come to twenty megabytes, on the page
whose entire job is to be looked at, by someone who is probably on mobile data and probably
deciding whether this is worth $14.

Over 4MB the build now stops and says how to shrink it on a phone — share to Files or Mail
and pick a smaller size, or crop; about 1600px across is plenty. Between one and four
megabytes it builds and leaves a note.

I can't resize them in the build: it has no image library and can't be given one. So the
next best thing is to say so at the moment it matters, in the place the mistake is made,
with the fix in the sentence.

## 197 — I read the logo's knife backwards

The owner's verdict on release 189 was that it was one messed-up looking knife, and it was.
I had the logo's blade the wrong way up: I took its straight side for the edge and its
curved side for the spine, and drew a flat-edged blade with a blunt round nose — a putty
knife. The heel gives it away: the side that drops below the handle is the edge, so the
straight side is the spine and the long curve is the belly.

Redrawn as what the mark actually holds: a straight spine running to the tip, a deep heel,
an edge that is flat near the heel and rises in one long belly to a point. The depth stays
at 26% of the length, which was the one thing 189 got right.

Also in this release: a broken edit to `src/pages.mjs` now reports the line and quotes it
instead of printing a stack trace.

## 198 — The knife is traced from the logo, not drawn from a description of it

Twice I described the logo's knife in words and drew the description. The owner's answer
to 197: "that is definitely not the same knife". Right again: the blade was close, but the
logo's knife has no bolster, a grey handle level with the spine that swells, pinches and
ends in a hook, ringed rivets, and a pointed heel with a notch behind it. Mine had a dark
tapered handle centred on the blade behind a bolster.

This time the logo image itself was measured: the blade and handle were masked out, turned
so the spine lies level, and the outline sampled every ten pixels. The geometry now follows
those numbers (depth 0.31 of length, spine straight to 55% then dropping to a tip 30% down,
neck 0.42 of the depth, rivets at 12/48/84% of the handle) and was laid over the trace to
confirm it sits on it. Bolster removed everywhere; handles are grey with ringed rivets on
the site, the ruler, the stages, the printed sheets and the link-preview card.

The pale handle covered the last line on the link-preview card, which no check looked for:
`scripts/og.mjs` now refuses to write the card if the knife overlaps any line of text
(proved by putting the old size back).

## 199 — A check that the knife is still the logo's knife

Two wrong knives got through every check the site has, because none of them knew what the
knife was supposed to look like. The trace taken for 198 is now a fixture
(`scripts/fixtures/logo-knife.json`), and `scripts/check-knife.mjs` measures the blade and
handle against it: blade within 8% of its depth (the trace's own JPEG fuzz is about 4%),
handle within 0.30 neck-heights (its trace is the fill inside a dark outline), three
rivets, no bolster, lit edge and spine highlight on the outline. Proved against release
197's geometry, which fails on all of blade (25%), handle (0.98) and bolster. The heel
notch was refitted while writing it: the check found it 7% out. Runs first in
`check-all.sh`; the README's paste-in CI block carries it too.

## 200 — Two pages hung off the edge of the window, not the edge of the page

Looking at the About page for the new knife: its words started 64px left of the logo above
them at 1280px, and 384px left at 1920px. Knife care did the same. Both sections widen the
prose measure for a two-column layout and did it with `max-width: none`, which also threw
away the page width. Nothing overflowed and nothing was clipped, so no check saw it.

Both now use the page width. `check-graphics.mjs` measures every section of every page at
1280 and 1920px against the logo's left edge and fails if one starts anywhere else; it
failed on both pages before the fix.

Also: the owner guide now says what a broken edit to `src/pages.mjs` looks like in the
Actions tab (the message itself shipped in 197), and that the drawn knife is traced from
the logo.

## 201 — A paring knife's handle is not a stick

On the price ruler the handle scaled with the blade, so at 2 in it was 20 units deep and
233 long: a rod with rivets. Real short knives keep a full-size handle — about as deep as
the blade itself. The neck now stops shrinking at 28 units, and the heel's curve is kept
from dipping below the edge line when the neck is nearly the whole blade. Knives of 5 in
and over are unchanged; the logo check still passes at the same figures.

## 202 — The phone's ruler drew a block with a hook on it

The phone's ruler is drawn at 32 units to the inch with a 146-unit handle; the desktop's
at 52 with 233. The handle's depth followed the blade's depth in units, capped at 48 for
both, so on the phone a long knife got a handle 3 times as long as it was deep where the
logo's is 5.4. The neck's limits are now in inches at the drawing's own scale (0.54 to
0.92), so both rulers, the stages and the printed sheets draw the same handle. The logo
check now measures a 7 in knife at the desktop ruler's scale, the longest one where no
limit applies.

## 203 — The guided-system drawing showed an angle against nothing

The About page's one picture drew the blade side-on as a flat bar with the stone lying
along it. The angle it labelled was the angle between a stone and a bar, and "one fixed
angle" ran through the post. It is now drawn from the tip, like the edge drawings on the
care page: the blade is a wedge held by its spine, the stone comes down a rod from the
pivot and meets the edge, and the angle marked is the one between the stone and the
blade's own centre line. Labels sit clear of every line.

## 204 — The ruler's zero is the heel, as the words beside it say

The page says "measure the blade heel to tip". The logo's knife has a neck between the
handle and the heel, and since 198 the drawing put the ruler's zero where the steel leaves
the handle: on an 8 in knife the heel sat at about 0.7 in. Anyone measuring the way the
picture showed would read their knife as longer than the way the words asked, which near
5 in or 9 in is the next price up. The heel is now on zero, the neck runs back from it into
the space the handle had, and the handle is that much shorter. The outline is unchanged:
the logo check passes at the same figures, with its own maths moved to the heel.

## 205 — The heel staying on zero is now checked

204 moved the heel onto the ruler's zero by hand. `check-knife.mjs` now fails if the
cutting edge starts anywhere else or the tip lands anywhere but one blade length along
(proved by starting the edge half an inch late). Writing it found the path sampler in the
same script stopping one step short of the end of every curve; it now reaches the end.

## 206 — The handle was the brightest thing on the home page

The logo's handle is a pale grey, and drawn that pale beside dark steel it out-shone the
blade whose gleam is the point of the picture. The handle's greys are two steps darker
and its outline matches the blade's, so the eye lands on the edge first. Shape untouched.

## 207 — "Heel" is said five times and was shown nowhere

The price depends on measuring "heel to tip", and heel is a cook's word: a customer who
doesn't know it has to guess where to start. The ruler drawing now has the word at its
zero, on the number row where a 0 would be, directly under the drawn knife's heel. One
word, both ruler sizes, no change to anything that moves.

## 208 — The printed ruler's numbers were slanted and two of them sat on its border

Looking at the blade-ruler sheet after naming the heel: every numeral was italic (they are
written in an element browsers slant by default), the 0 and the 9 were centred on the
rule's two ends and so cut by its border, and on the cut-out strip the whole row touched
the bottom line. Numerals are upright, the rule's frame is drawn a little wider than 0 to 9 so the end
two sit inside it while staying centred under their ticks (nudging them inward failed the
existing check that every numeral is under its own inch), and the strip's row is lifted clear. `check-graphics.mjs` now fails if any numeral crosses the rule's border or is
slanted.

## 209 — A long knife's spine sat 5 units under the prices

With the handle now level with the spine, an 8 in or longer knife ran a straight line the
whole width of the drawing 5 units below the price bands, and read as touching them. The
bands had 18 units of nothing above them; they now sit at the top of the drawing, which
leaves 19 between them and the tallest knife. Nothing else moves.

## 210 — The four stage drawings had a stub for a handle

Moving the heel onto the ruler's zero (204) took the neck out of the handle's space on
every drawing. The ruler, the home page and the printed knife had room to spare; the four
small stage drawings on How it works did not, and their handle came out 3.1 times as long
as deep with the rivets crowded together, where the logo's is 5.4 and the rest of the
site's is about 4.3. They now have the same proportion as the others.

## 211 — Every drawing's handle is measured against the logo's proportion

210 was found by looking. `check-graphics.mjs` now measures the handle on the home page,
both rulers, the stage drawings and the flyer, and fails if any is outside 2.4 to 3.8
times as wide as tall (the logo's is about 3.5). Put back at 210's old size, the stage
drawings fail at 2.1.

## 212 — A two-line hole in the middle of an explanation, on phones only

"What sharpening actually is" on the care page is four paragraphs under one heading, set
in two columns on a wide screen. Each column's first paragraph carried a heading's top
margin: on a desktop the text started 30px under its own heading, and on a phone, where
the columns stack, a 46px gap opened between the second paragraph and the third. Columns
of running text now start flush, and the four paragraphs are 16px apart everywhere.

`check-graphics.mjs` measures the gap between consecutive like paragraphs in one run of
text on every page at 390 and 1280px, including across a column seam, and fails on more
than a paragraph's gap. It fails on the care page as it was and passes on every other page.

## 213 — The new check failed on GitHub and passed here; and one heading sat 4px off

212's paragraph-gap check failed on GitHub's runner on the Questions page. Its Chromium is
newer than the one here and keeps a closed answer's paragraphs laid out with a height, so
the check measured between answers nobody can see. It now skips anything inside a closed
`<details>` by name. (Pushed on its own first so the build went green.)

Measuring the gap under every section heading on every page to look for the next thing:
all headings on the care page sit 8px above their text except the one fixed in 212, which
I had set to 12. Now 8.

## 214 — Three pages started 30 to 36px lower than the rest

Measured the room above the first line of every section on every page. The standard is the
section's own padding: 102px on a desktop, 56 on a phone. Privacy, Prices and Knife care
started 36, 32 and 30px below that, because their first heading or figure brought its own
top margin. A first heading or figure in a section now has none, and
`check-graphics.mjs` fails if any section's content starts more than 6px below its
padding. It failed on those three pages, at both widths, before the fix.

## 215 — Form fields were three different heights

Tallied every button, field and heading on every page. Buttons and headings fall into the
sizes the stylesheet names. Fields did not: 51.6px on the order form, 53.3 on the contact
and quote forms, and 48.4 for the quote form's "How often?" select, which sat visibly
shorter than the inputs on either side of it. The order form's fields were set one pixel
size smaller than the page's text for no reason that survives; the select was given its own
line height by the browser. All are 53.3px now, and `check-graphics.mjs` fails if any
text field or select on the three forms is more than 1px off the others.

## 216 — The select fix was right in one browser

215 gave the quote form's select a minimum height and checked it in Chromium. In Safari's
engine the select came out 56.4px against the fields' 53.3: taller instead of shorter. It
has an exact height now and is 53.3px in all three engines, and the field-height check
runs in every engine installed (it failed in WebKit before the fix). GitHub's workflow
only installs Chromium, so that part runs here, not there.

Also: the quote form's empty status line no longer holds 24px of margin open under the
form before anything has been sent.

## 217 — Two lines of 97 and 109 characters, and a radio Safari sized its own way

Compared every page's layout in Safari's and Firefox's engines against Chrome's, element by
element. One difference: the invisible radio buttons behind the three hand-over cards on
the order form fill their card in Chrome and Firefox and are 12px square in Safari. The
card is a label, so tapping it worked either way, but the input now has an explicit size
and is the same in all three.

Then measured line length. Everything is under 90 characters except two lines on the care
page, in the block widened to hold the edge drawing: its caption (109) and the sentence
under it (97). Both keep the drawing's left edge and stop at a readable measure.
`check-graphics.mjs` fails on any running text over about 92 characters a line, on every
page at 1280 and 1920px; it failed on those two before the fix.

## 218 — The same button said "See prices" on three pages and "See all prices" on two

Tallied every button by where it goes. The prices page was reached by "See prices" from
Home, Knife care and the review page and by "See all prices" from About and How it works:
one button, two names. It is "See prices" everywhere. ("Single-knife prices" on the
restaurants page stays: there it is distinguishing itself from the quote.) Also walked the
order form by keyboard: focus runs down the form and then to the summary beside it, in the
order it reads.

## 219 — A printed order had no name at the top

Printed the Book page with an order on it, the way a mail-in customer is told to. The
header is navigation and doesn't print, so the slip that goes in the box with the knives
opened with the word "Book"; the business's name was only in the small print at the foot.
Every printed page now starts with one line, on paper only: the name, the site and the
email. The "Rather write it yourself?" block, which is an alternative to the order the
customer has just built, no longer prints under it.

## 220 — Printed pages wasted sheets: Prices on four, Terms ending on a blank one

Printed every page of the site to Letter, the way a customer would, and looked at the
sheets. Prices came out on four: the first half-empty, the last holding one line of footer.
Three causes, three fixes:

- Page sections laid out as grids can't be split across sheets, so a column that didn't fit
  was moved whole and left a hole behind it. On paper they are single columns anyway; they
  print as ordinary blocks now.
- The price tables kept the 56px gap that sits under the ruler on screen. The ruler
  doesn't print; the gap no longer does either, and "Other work" fits on the first sheet.
- The footer line that printed last went onto a sheet of its own whenever the text ended
  within a line of the foot (Terms, Prices). The one-line header added in 219 carries the
  same name, site and email at the top of the first sheet, so the footer is gone. Then
  Terms still printed a blank third sheet from 16px of trailing padding; that is gone too.

Prices is three full sheets, Terms two, Contact one. `check-graphics.mjs` prints every page
and fails if a last sheet holds fewer than 40 characters (where the PDF tools exist, which
is here and not on GitHub's runner).

## 221 — How it works printed a picture of a sheet you could print

On paper the page showed the packing sheet's thumbnail: an invitation to print, on a
printout, and an empty box whenever the image hadn't loaded before printing. It no longer
prints (the sentence linking to the sheet still does). The page is three sheets instead
of four.

## 222 — A hint that stopped half-way on a small phone

Looked at six pages at 320px wide. Everything holds except the order form's "Times that
suit you" field, whose hint read "e.g. Thursday after 5, Saturday m". It is now
"e.g. Thu after 5, Sat morning", which fits. `check-graphics.mjs` measures every
single-line field's hint against the field at 320px and fails if it doesn't fit, which
also covers an owner's own `availability` wording, since that replaces the hint.

## 223 — The email address broke before "com" on small phones

At 320px the address on the Contact and Book pages wrapped as
"soteraworks@soteraworksllc." / "com". It is the one line on the site a customer copies by
eye, and a full stop at a line end is easy to take for the end of it. The line's size now
eases down with the screen below 373px (18.9px at 320, unchanged from 373 up), and the
address sits on one line at 320, 360 and 390.

## 224 — The line under eight page titles ended on one stranded word

Measured the last line of every heading and lead paragraph at 320, 390 and 1280px.
Headings are fine. The sentence under the page title was not: "…if yours isn't here,
just / ask." on Questions, "…the same care for every / one." on How it works, and six
more across the three widths. Those few lines are now set as a block of even lines.

## 225 — Stranded last words on the printed sheets

Ran the same last-line measurement over the eleven printed sheets. Five paragraphs ended
on one short word: "…will be / wrong." on the blade ruler, "…or / plates." on the care
card, two steps on the kitchen sheet and the value note on the mail-in sheet. On paper
that is permanent. Short paragraphs and list items on the sheets are now set in even
lines; every sheet still fits its page (all sheet checks pass) and the flyer, kitchen
sheet, mail-in sheet and price list were looked at after the change.

Also read the order email as it arrives, for a mail-in and a drop-off order: subject,
items, total, how, name, contact and notes all read cleanly. Nothing to change.

## 226 — Two places a renamed, moved business would still say Sotera Works and Lincoln

Read the calendar reminder file as a phone shows it. Its title was "Get your knives
sharpened", with nothing to say whose reminder it was three months later, and the file
named its maker as "Sotera Works" in a script, not from the settings. The title is now
"Knives due for sharpening (Sotera Works)", with the name taken from `data/site.json`.

The check that rebuilds the site as a renamed business in another city only read pages,
not scripts, which is how that got through. Widened to scripts and styles, it found a
second one straight away: the order form's pickup card says "Lincoln only" from a script
with the city typed in. Both now follow the settings, and the check covers every script.

## 227 — The estimate a kitchen built never reached the quote email

Read the quote email as it arrives. A chef who counts 2 small and 10 chef's knives on the
restaurants page sees "$144 a round" with the discount and the monthly figure worked out,
sends the form beside it, and the email said: "About how many knives: 12". The count by
size and the figure they were shown were thrown away, so the reply would have had to ask
again. The email now ends with what was counted and the site's estimate, exactly as shown:

    Counted on the site:
    - 2 × Knives, up to 5 in
    - 10 × Knives, 5½ to 9 in
    Site estimate: $144 a round ($16 off at 5+, pickup free at 10+, about $312 a month)

Also in the email: "Your name: Ana" is now "Name: Ana" (the label was written for the
person filling in the form, not the one reading it), and the apostrophe matches the order
email's. `check-flow.mjs` asserts that the count and the figure on screen are both in what
will be sent.

## 228 — The About drawing's labels were 9px tall on a phone

Looked at the remaining pages at 320px (Knife care, Questions with answers open, About,
Review, Terms, 404). All hold. The About page's drawing did not read: its labels came out
about 9px tall, under 50px of empty space that was part of the drawing itself. The empty
top is cropped (on every screen) and the labels are 19 units on phones, which is 13 to
14px as drawn.

Also read, with nothing to change: the contact form's email, a weekend-pickup order's
email, what the Book page says after sending and when the order is resumed.

## 229 — The owner guide described the quote email as it used to be

Read the owner guide against releases 198 to 228. Three places were behind: it said the
quote email carries only a knife count (it now ends with the count by size and the figure
the chef was shown, quoted in the guide so the owner knows what to expect); it quoted the
estimator's small print in wording that changed some releases ago; and it described the
printed order slip without the name line it now opens with. The README lists the
consistency measurements `check-graphics.mjs` has gained since 200.

## 230 — One dead style rule, and the reply template now knows about the estimate

Audited the stylesheet's 222 class names against every page and script after the last
thirty releases: one is unused (`.gs-end`, left behind when the About drawing was redrawn),
now removed. The restaurant-quote reply template gains a note that the customer's email
ends with the figure the site showed them, so the reply should match or beat it.

## 231 — A returning customer could get this week's page with last week's stylesheet

Looked at how the web build loads. Pages asked for `assets/styles.css` and the scripts by
plain name. A browser (and the host) keeps those for a while, so after a release a
returning visitor can be served new markup with the old rules: exactly the kind of
half-styled page nobody can reproduce afterwards. With 230 releases, most of them touching
the stylesheet, that matters the day the site goes live.

Every stylesheet and script reference in the web build now carries a short hash of the
file (`styles.css?v=e7563dea`), so a changed file has a new address and an unchanged one
stays cached. The page's own recorded date ignores the stamp, so the sitemap's dates still
move only when a page's content does. The offline copy is unchanged. `check.mjs` fails if
a reference has no stamp or one that doesn't match the file as built (proved by removing
one). Sitemap and robots were compared with the page list: correct.

## 232 — With scripting off, two forms could be filled in and not sent

Looked at the Book, restaurants and prices pages with JavaScript switched off. The Book
page and the estimator step aside properly for a sentence. The quote form and the contact
form did not: their fields stayed on the page with no button under them, because the
button is the part that needs a script. Six boxes to fill in, then nothing. Without
scripting the fields now give way too, leaving the sentence that was already there:
"Email me at … with how many knives you have and how often, and I'll send a quote."

`check-flow.mjs` already failed on a visible button that does nothing without scripting;
it now also fails on visible fields in a form with no visible way to send it, on every
page. It failed on both forms before the fix.

## 233 — Read every promise on the site against every other; one needs the owner

Gathered every sentence about payment, postage, the redo, timing, minimums and fees from
all pages and all eleven printed sheets and read them side by side. They agree: when each
kind of order is paid, who pays what postage, 30 days, 2 to 4 days, $15 and free from 10,
$25 and 3 knives, 10% from 5. Nothing contradicts and nothing needed changing.

One promise stands apart rather than contradicting: the restaurants page and the kitchen
sheet say "collect and return the same day" where everything else says 2 to 4 days. That
may be exactly the service intended for kitchens, but it was on the going-live checklist
only as "collect on a schedule". The checklist item now names the promise and what it
commits to. Not changed on the site: it is the owner's to confirm, not mine to rewrite.

## 234 — The site told Nebraskans to "post" their knives

Scanned every page and sheet for spelling and punctuation. Punctuation is clean (no straight
quotes but one, no doubled spaces or words). The spelling is American throughout except
where I had written British: customers were asked to pay "before you post them", the
packing sheet said "Please don't post:" and "Tell me before you post it", the terms said
"before you post the knives", the care page had "practised hands" and the accessibility
page "greys". In Lincoln a knife is shipped or mailed. All now are, on the pages, the
mail-in sheet and the owner guide, and the one straight apostrophe is curled. Every alt
text and label was read as a list: they say what the thing is.

## 235 — A paring knife is not a small chef's knife, and the ruler now glides between them

The owner: "I want the transition from paring size to the long size to be smoother and the
blade/handle should change." Until now the ruler drew one knife, the logo's chef's knife,
scaled: at 3 in it was a miniature chef's knife, and moving the slider snapped it from one
size to the next, with the depth hitting its ceiling at one length and the handle its limits
at another.

Every proportion is now a blended function of length (`knifeShape()` in
`src/ruler-geometry.mjs`), with nothing switching at a threshold:

- up to 3 in it is a paring knife: slim (0.24 as deep as long), almost no heel, the point
  about half-way down the blade, a shorter and plainer handle with only a hint of the
  logo's swell and hook;
- by 6 in it is exactly the logo's knife, still held to the traced outline by the check;
- past that the blade keeps lengthening while its depth eases into the ceiling instead of
  hitting it, so a 12 in knife reads as a slicer.

And the drawing glides: the slider still moves in half inches, but the knife eases from one
setting to the next over about a third of a second (not at all for anyone who has asked
their device for less motion). The price and the readout change at once, as before.

`check-knife.mjs` sweeps the whole range in twentieths of an inch at both ruler scales and
fails if any proportion jumps, and fails if a 3 in knife is drawn like a small chef's
knife. The flow check waits for the glide before measuring the drawing.

## 236 — The phone's ruler drew a 12 in knife as a cleaver

Looking at 235 on a phone: the blade's depth ceiling was 114 units on every drawing, which
is 2.2 in on the desktop ruler and 3.6 in on the phone's, so the phone drew long knives
half as tall again as the desktop did. The ceiling is now 2.19 in at each drawing's own
scale. The desktop ruler and the printed knife are unchanged; the phone's ruler, the four
stage drawings and the home page's knife now draw the same proportions as they do.

## 237 — A few more phrases an American wouldn't say

Second pass over my own wording, after "post". "Dry straight away" (a heading, the care
card, and one sentence) is "right away" in Nebraska; "paid when you collect them" and "I
collect them on the weekend" are "pick them up", which is also what the service is called
on every page. Left alone where it reads naturally in American English ("for collection",
"what I collect" on the privacy page, and the kitchens promise the owner has been asked
about).

Also checked after 235: at every length from 2 to 13 in, in quarter inches, at both ruler
scales, the grind line and the highlight stay inside the blade and the rivets inside the
handle; and the in-between knives from 3 to 5.5 in were looked at one by one.

## 238 — "They don't all look like knives, and it doesn't feel smooth"

The owner, on 235. Both true.

The small knives had a blunt, beaked nose: the spine ran flat almost to the end and
dropped, and the edge barely rose. A paring knife comes to a point. The spine now starts
falling at 38% of the blade and the edge rises to meet it, so the tip is an acute point;
the paring handle keeps the logo handle's character at a lower amplitude instead of
flattening into lumps. Ten lengths from 2 to 13 in were drawn side by side and looked at.

It did not feel smooth because the slider moved in half inches and each step set off a
short animation, so a drag was a string of small catch-ups. Under a finger or a mouse the
drawing now follows the pointer exactly: the slider counts in twentieths of an inch while
it is being dragged (the thumb moves with the finger, not in hops), dragging on the
drawing does the same, and letting go settles on the nearest half inch. Keys and screen
readers still move in half inches and glide. Measured with a real pointer in Chrome,
Safari's and Firefox's engines: 40 pointer moves give 40 distinct knives, and release
lands on a half inch with the price to match.

Also in this release, held back by the interruption: the wording changes from 237
("right away", "pick them up").

## 239 — "Tear it to shreds", then fix it

The owner asked for every user-side problem, got 51, and asked for most of them fixed.

- **Real booking.** The Book page is three numbered steps: knives, how and when, details.
  Drop-off and weekend pickup now pick a day and a time from chips; mail-in needs none.
  With `bookingEndpoint` set, "Book sharpening" books directly through `backend/Code.gs`
  (a Google Apps Script on a Google Sheet): the booking is a row, the owner and customer
  are both emailed, a time can't go to two people, and the page shows "Booked" with a
  reference. Without it, it opens the email app as before. The times in `hours` are
  placeholders built around the owner's work hours, marked `confirmed: false`.
- **One action, one name.** "Book sharpening" everywhere, for what used to be called five
  different things. check.mjs now fails a build where two buttons to the same place
  carry different labels, or where any button still says "order".
- **Sales tax.** 7.25% (5.5% Nebraska plus 1.75% Lincoln) on every total, stated on the
  prices page.
- **Placeholders, clearly marked**, for the before-and-after photo, the work photos, the
  portrait and the drop-off spot, each with what goes there; a location card with an
  Open in Maps link; a Pay an invoice page whose online box says it isn't set up yet.
- **The look.** Black, white and steel, with a temper blue for the edge; the copper and
  cream are gone. Headings at Spectral 400, not 300. Buttons are solid. The hero knife
  is drawn flat. The footer is two short lines instead of 600px.
- **Shorter pages.** Home lost the full ruler, the questions teaser and one of its two
  "careful" sections; prices are a three-band strip there. Pages end on one button,
  not the same pair everywhere. The Book page lost the "ready by Tuesday" line and the
  "write it yourself" block; Contact lost its duplicated restaurants section.
- **Prices.** The price zones sit on the ruler itself under the inches they cover. The
  single-bevel explainer folds away. Single-bevel and polished finish are two lines.
  "Add to booking" says it opens the booking.
- **Elsewhere.** How it works lost its four abstract drawings; Knife care opens with the
  short version; the restaurants page shows a long slicer and a two-column estimator on
  phones; the About diagram has heavier lines and darker labels; the phone calendar
  reminder opens Google Calendar on Android instead of downloading a file.

Checked: a new end-to-end test books through the real backend code twice for the same
time and the second is turned away; check-backend.mjs runs the backend alone.
