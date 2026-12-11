# Sotera Works website

**Running the site from your phone:** see [OWNER-GUIDE.md](OWNER-GUIDE.md). **Replying to customers:** see [REPLY-TEMPLATES.md](REPLY-TEMPLATES.md).

The site for Sotera Works LLC, knife sharpening in Lincoln, Nebraska: [soteraworksllc.com](https://soteraworksllc.com).

Plain HTML and CSS, built by a small Node script with no dependencies, hosted free on GitHub Pages. Every push to `main` rebuilds and publishes the site.

## Changing prices, contact details or hours

Everything that changes lives in **`data/site.json`**. On a phone: open the file on github.com, tap the pencil, edit, and commit. The site updates in about a minute.

Change a price and three places follow it on their own: the price list, the order builder
on the Book page, and the kitchen estimator on the Restaurants page, which works out what
a restaurant's round costs from those same figures. You never type a price twice.

| Field | What it does |
| --- | --- |
| `name`, `legalName` | "Sotera Works" and "Sotera Works LLC". The short one is used everywhere; the legal one in the footer, the terms and the structured data |
| `url` | The site's own address. Canonical links, the sitemap and the QR codes are all built from it — change it and regenerate the QR images |
| `city`, `region`, `serviceArea` | Lincoln / NE / "Lincoln, Nebraska", used in titles, descriptions and the business record search engines read |
| `notice` | One line shown in a band at the top of every page — holiday closures, a backlog, anything time-limited. Set it back to `""` to take it down |
| `dropOffPlace` | Where drop-off happens, as people read it ("7110 Van Dorn St, Lincoln"). Shown on the site, the flyer and the price list |
| `dropOffStreet`, `dropOffPostalCode` | The same address split up, for the business record and the map link. Keep all three in step |
| `email` | Contact email shown across the site. Required — the forms and every order link are built from it, so the build stops if it's empty or malformed |
| `phone` | Text number. Leave empty to hide it |
| `profiles` | A list of links to the business elsewhere — Google Business Profile, BBB, Facebook. They go into the business record as `sameAs`, so search engines treat the site and the listings as one business. Leave it `[]` until the links are real |
| `bookingUrl` | Square booking page. While empty, "Book sharpening" goes to the site's own Book page |
| `bookingEndpoint` | The web address of the booking backend (`backend/Code.gs`, a Google Apps Script bound to a Google Sheet). Set it and the Book page books directly: the booking lands in the sheet, you and the customer both get an email, and a time can't be taken twice. Empty, the Book page opens the customer's email app with the booking filled in instead. Setup is in OWNER-GUIDE.md, "Turning on booking" |
| `payUrl` | A payment link for invoices. Empty, the Pay an invoice page shows the online box as "coming soon" and lists the ways to pay in person |
| `salesTax` | `rate` (percent), e.g. 7.25, and optionally `name` for the line on the bill (otherwise it reads "Lincoln sales tax", from `city`). Added on the Book page's total and stated on the prices page |
| `hours` | The times offered on the Book page: `drop-off` and `pickup` are lists of `{days, times}` with days as 0 (Sunday) to 6 (Saturday); `daysAhead` is how far ahead people can book; `pickupPerWindow` how many pickups fit in one window. `confirmed: false` marks them as placeholders still to check |
| `dropOffNote`, `dropOffPhoto`, `dropOffPhotoAlt` | One line on finding the drop-off spot, and a photo of it (a file in `src/assets/photos/`) with a description for screen readers. Shown on the Book and Contact pages; while empty, a marked placeholder frame stands in |
| `photos` | `beforeAfter` and `beforeAfterAlt`: a close-up of an edge before and after, for the home page (file in `src/assets/photos/`). Empty, a marked placeholder frame stands in |
| `mailInUrl` | Square checkout link for mail-in orders. While empty, mail-in goes to the Book page |
| `shipTo` | Address customers mail knives to, printed on the packing sheet. Leave empty to say "the address on your receipt" |
| `googleReviewUrl` | Your Google review link. Once set, soteraworksllc.com/review (the QR code on the review cards) forwards there |
| `instagram` | Instagram handle, without the @ |
| `turnaround` | e.g. "2 to 4 days" |
| `dropOff` | One line on where drop-off happens |
| `pickup` | Weekend pickup: fee, knife count where it becomes free, days, and where you collect from |
| `retouchDays` | Days for a free redo |
| `liabilityCapPerItem` | What's covered per item if something goes wrong, in the terms and in the question about expensive knives |
| `lengthBands` | Prices by blade length. `to` is the longest blade (inches) in that band |
| `otherServices` | Serrated, shears, add-ons |
| `mailIn` | Return shipping price, minimum knife count, and `redoShipping`: who pays postage on a mail-in redo (`"owner"`, `"customer"`, or omit to say it's agreed case by case) |
| `bundle` | Multi-knife discount |
| `notTaken` | What isn't accepted |

| `availability` | When you can usually meet, e.g. `"weekday evenings after 5 and most of the weekend"`. Appears in the drop-off steps, in the Book page's notes, and as the example in the "times that suit you" box. Leave it empty and none of that appears |
| `portrait`, `portraitAlt` | A photo of you for the About page: the filename inside `src/assets/`, and a short description of it for screen readers. Set it and the page becomes two columns, words beside the photo; leave it empty and the page is exactly as it is now |

## Photos of your work

Put photos in `src/assets/work/` and list them in `data/work.json`:

```json
[
  { "image": "chef-knife.jpg", "caption": "8 in chef's knife, chipped edge fixed and resharpened" }
]
```

The Recent work page and its footer link appear as soon as the list has an entry.

The same goes for the About-page portrait: `check.mjs` holds it to the same 800KB, and tells you if `portrait` names a file that isn't there. A tall photo suits it — the page crops to 4:5 — and on a phone it is capped at 40% of the screen so the words still start above the fold.

Save photos about 1600px across before adding them — the page never shows one larger, and a picture straight off a phone is three to five megabytes, which everyone who opens the page would download. `check.mjs` fails on anything over 800KB and says so. Tiles are cropped to 4:3, so any shape of photo sits in the grid without shifting the layout; a before-and-after pair of the same knife reads best.

## Printables

Not linked from the menu and hidden from search engines. Open them and print, or save as PDF:

- `/print/flyer/`: a Letter-size flyer with tear-off tabs, each carrying the booking QR code
- `/print/kitchen-sheet/`: a one-page leave-behind for restaurants, with a QR code to the quote form
- `/print/price-list/`: a one-page price list with a QR code to the Book page
- `/print/blade-ruler/`: a landscape sheet with a real 9 in scale and the price bands drawn against it, for someone measuring a blade on a counter. It only works printed at 100%, so the sheet carries a one-inch check square
- `/print/care-card/`: four knife-care cards per sheet, to put in with finished orders
- `/print/intake-log/`: a landscape log sheet for you, one row per order (who, how, what, price, paid, back on)
- `/print/mail-in-sheet/`: packing sheet customers put in the box (linked from the mail-in steps)
- `/print/knife-tags/`: 8 intake tags per Letter sheet
- `/print/review-cards/`: 10 business-card-size review cards with a QR code to `/review/`
- `/print/business-card/`: front and back, 3.5 x 2 in with 1/8 in bleed, for a print shop
- `/print/card-sheet/`: the same card ten to a Letter sheet, one side only, for printing on card stock at home and cutting up

One check needs a tool the GitHub runner doesn't have: the printed-page check paginates a
few pages for real and reads the result back with `pdfinfo` and `pdftotext` (poppler). It
runs wherever those are installed and prints a line saying it stood down where they
aren't, so a missing utility can never fail a build.

Page wording is in `src/pages.mjs`; the look is in `src/assets/styles.css`.

`data/page-dates.json` records a hash of each page's markup and the date it last changed, which is what the sitemap's `lastmod` uses. It's written by the build; commit it along with whatever you changed. Without it every page would claim to be new whenever anything was released, which is not what `lastmod` means.

## Releasing a change

```
scripts/release.sh "Title" "What visitors will notice"
```

Builds both copies, runs `scripts/check.mjs` (broken links, missing titles, descriptions, alt text, headings, structured data), adds a line to `CHANGELOG.md`, commits and pushes. The **Check site** workflow runs the same checks on GitHub for every push.

## Going live

Publishing is manual until you're ready: turn on GitHub Pages (Settings > Pages > Source: GitHub Actions), then run **Deploy site** from the Actions tab.

Served from a project subpath (`emotionalleaves.github.io/Works/`) every page works, because in-site links are relative. The one exception is `404.html`, which has to link from the site root — a 404 is served for any URL at any depth, so relative links there would resolve against whatever the visitor mistyped. On the subpath it loses its stylesheet and its links; on the custom domain it is correct. Verified by serving `dist` under `/Works/` and following every link.

## Building locally

```
node src/build.mjs
```

Output goes to `dist/`. `OFFLINE=1 node src/build.mjs` builds `dist-offline/`, a copy that opens straight from a folder with no server.

To look at the built site: `node scripts/serve.mjs` then open http://localhost:8137. It gzips text files the way GitHub Pages does, so a Lighthouse run against it matches what visitors actually get. A plain static server doesn't compress, which costs a point on performance and reports a saving that doesn't exist in production.

Checks: `node scripts/check.mjs dist` (links, titles, alt text, structured data), `node scripts/check-settings.mjs`, which rebuilds with every price changed and fails if any old value is still typed into a page, and `node scripts/check-graphics.mjs`, which opens the built pages at eighteen widths and measures the drawings. It began as a check that nothing ran off the side, because the hero sets `overflow: hidden` and a knife with its tip cut off still reports a clean scrollWidth — which hid a real bug between 1241 and 1330px. It has since grown to cover everything else that is wrong only when measured: a price band's label spilling past its box, a stage drawing leaving its frame, a form's labels landing beside its boxes instead of above them, a printable's content sliding under the footer pinned to the bottom of the sheet, a printable scrolling sideways on a phone, the knife on the flyer or kitchen sheet being squeezed by a line of copy added above it, and the blade ruler measuring anything other than nine inches end to end, with evenly divided inches, an exactly one-inch check square, and each price band ending on the blade length its band ends at in the settings, and the ten cards on the card sheet measuring 3.5 x 2in each. `check-graphics.mjs` also keeps an eye on the suite itself. Every check finds its subject It also compares each page's font preloads with the faces its first screen actually uses, at 390 and 1280: a face used and not preloaded draws in a fallback and jumps when the real one lands, and a face preloaded and not used is a high-priority fetch for text nobody has scrolled to. The Hanken weights all come from one variable file, so it compares files rather than faces. Every QR code on every sheet is measured against the half-millimetre module a phone camera needs, and every mark drawn on the hero knife — the spine highlight, the sheen, the grind line, the lit edge — has to lie inside the blade it is drawn on, which is how a straight spine highlight left hanging in the air by a tapered blade gets caught.

`check.mjs` also checks the header logo against Windows high contrast. Forced colours replace the page's colours with the system's own and leave images alone, so the logo — white letters and a pale grey knife, drawn for the site's black bar — sat on the system's white background with nothing in it reaching 3:1. The stylesheet swaps in the dark version already built for printing; the check fails if an image with nothing above 3:1 on white has no such swap.

It also measures prose that drifts apart: two paragraphs that follow each other, in the same column, more than three and a half lines of their own text apart. The About page's layout was built around a portrait, and with no portrait set every paragraph became a grid item of its own — all the text, in the right order, nothing clipped and nothing overflowing, so every other check passed, and the page was a scatter of paragraphs with a hundred and fifty pixels of nothing between them. The widest gap the site has on purpose is two and a half lines.
with a selector, and a selector that matches nothing passes quietly — the loop runs zero
times and the run comes back green — so renaming a class can switch a check off without
anyone noticing. The selectors the rest of the suite depends on are listed there and each
one has to find something.

Each printable PDF is compared with the page size its sheet asks for, and the business card PDF has to be two pages of 3.75 x 2.25in — a 3.5 x 2in card with the eighth-inch bleed the docs promise a print shop, since a print run is the one mistake here that costs money to find out about. `node scripts/check-qr.mjs` reads each QR image back and decodes it — it is a small QR decoder, because none is installed here — and fails if one scans as anything other than the address `data/site.json` gives. The codes are on the flyer and its tear-off tabs, the business cards, the kitchen sheet, the price list, the care cards and the review cards: a wrong one is wrong on paper, in somebody's hand, and nothing on a screen would ever show it. Finally `node scripts/check-flow.mjs`, which drives the blade ruler and the order builder in a real browser and fails if the arithmetic, the rules (mail-in minimum, add-ons alone), the order email or the quote form stop behaving — including with browser storage blocked, as in private browsing. All of these run on every push. `ENGINE=webkit` or `ENGINE=firefox` runs the same behavioural checks in those engines; `check-all.sh` does all three when their browsers are installed, and says so when they aren't.

`check-graphics.mjs` also measures consistency, page by page, because these are the faults
nobody sees until they are pointed out: every section starts on the logo's left edge and
at its own padding; like paragraphs in one run of text are evenly spaced; no line of
running text is longer than about 92 characters; text fields are one height on every form,
in each browser engine installed; a field's hint fits the field at 320px; every drawn
handle keeps the logo's proportion; the printed ruler's numerals sit inside its frame; and
a page printed by a customer never ends on a blank or near-blank sheet (needs the PDF
tools, so that one runs here and not on GitHub).

`node scripts/check-backend.mjs` runs the booking backend (`backend/Code.gs`) inside a fake
Google Sheet and mail service, `scripts/backend-sim.mjs`, and checks that it records a
booking, emails both sides, never gives the same time to two people, and refuses junk. Run
it after any change to `Code.gs`; it needs nothing installed.

`node scripts/check-knife.mjs` holds every drawn knife to the knife in the logo. The
logo's knife was traced into `scripts/fixtures/logo-knife.json`, and the blade and handle in
`src/ruler-geometry.mjs` have to sit on that outline, with three rivets and no bolster, and
the heel has to sit on the ruler's zero with the tip exactly one blade length along. It
needs no build and no browser. If the logo's knife is ever redrawn, the fixture has to be
traced again from the new one, and the geometry fitted to it.

`node scripts/check-jsonld.mjs dist` reads the schema.org blocks — the machine-readable
business card on the home page, the offer catalog on the prices page, the questions on the
FAQ page — and fails if any of them disagrees with `data/site.json` or with the page it sits
on. Prices, the address, the email, the price range, the service area and every FAQ answer
are compared, each `@id` reference has to resolve, and any raw `<` in a block is a failure,
since a setting containing `</script>` would otherwise close the block and spill into the
page. These blocks are the one part of the site nobody can see, so nothing else would catch
a mistake in them.

`node scripts/check-zip.mjs <file>` unzips the offline copy somewhere temporary and opens
it in a browser the way the owner does — double-click `index.html`, click through to the
Book and prices pages — and fails if the stylesheet didn't apply, the fonts didn't load, a
file is missing or a link only works over http. `release.sh` runs it on the zip it has
just written, because until the domain is connected that zip is the site, and it was the
one thing nothing ever opened.

**Everything at once: `scripts/check-all.sh`.** It builds both copies, redraws the link-preview card, makes the PDFs and runs every check below, with one exit code. `scripts/release.sh` calls it, so a release and a check by hand can never run a different set — which matters, because they once didn't.

The link-preview card — the picture that appears when someone texts or posts the site's address — is drawn from the built home page by `node scripts/og.mjs`, which writes `src/assets/og-image.png`. `release.sh` runs it on every release (build, draw the card, build again so the card is included), because as a run-it-yourself script it fell a redesign behind without anyone noticing.

Screenshots while working on the look: `node scripts/shot.js [page] [tag]` writes full-page shots at phone, tablet and desktop widths to `/tmp/shots/` and reports any console errors. `node scripts/shot.js book before` takes the Book page; with no arguments it takes the home page.

Accessibility: `node scripts/check-a11y.mjs dist` runs axe-core over every built page at 360px and 1366px and fails on any violation, a page that scrolls sideways, or a script error. It also checks two things axe leaves alone: no visible text under 12px, and no pointer target under 24x24 (WCAG 2.2, 2.5.8), skipping links inside running text, which that rule exempts. axe-core isn't a dependency — point `AXE` at an `axe.min.js`. To run it on every push too, add this step to `.github/workflows/check.yml` after the check-flow step:

```yaml
      - name: Accessibility, at phone and laptop widths
        run: |
          curl -fsSL https://cdn.jsdelivr.net/npm/axe-core@4/axe.min.js -o /tmp/axe.min.js
          AXE=/tmp/axe.min.js node scripts/check-a11y.mjs dist
```

### Four checks CI doesn't run yet

Not every check in `scripts/check-all.sh` is in `.github/workflows/check.yml`. The
four it misses are the ones that catch mistakes nobody can see, or that only the owner
would: a QR code that scans to the wrong address, structured data that disagrees with the
settings, an accessibility failure, and a drawn knife that has drifted away from the one in
the logo. All four run on a GitHub runner with no extra setup beyond the axe download above.
Paste this after the check-flow step to bring the two in line:

```yaml
      - name: The drawn knife is the knife in the logo
        run: node scripts/check-knife.mjs
      - name: Every QR code scans to the right address
        run: node scripts/check-qr.mjs
      - name: The structured data matches the settings and the page
        run: |
          node scripts/check-jsonld.mjs dist
          node scripts/check-jsonld.mjs dist-offline
      - name: Accessibility, at phone and laptop widths
        run: |
          curl -fsSL https://cdn.jsdelivr.net/npm/axe-core@4/axe.min.js -o /tmp/axe.min.js
          AXE=/tmp/axe.min.js node scripts/check-a11y.mjs dist
```

(The last step is the same one as above — paste the block once, not twice.)

### If the build fails without a change to the site

On 10 Dec 2026 one run died in 26 seconds at `npx playwright install --with-deps chromium`
with `Unable to locate package fonts-unifont`: GitHub was rolling `ubuntu-latest` over to
Ubuntu 26.04, where the font packages that installer asks for are named differently or gone.
The next run passed, so it was caught mid-rollout rather than broken for good — but the
rollout finishes eventually, and when it does every run will stop there.

The sign is a failure in well under a minute, before anything is built, naming a package.
Nothing in the repo is wrong and nothing here can fix it, because this file can't change the
workflow. Open `.github/workflows/check.yml` on github.com (pencil icon) and change one
line:

```yaml
    runs-on: ubuntu-latest      # change this line
    runs-on: ubuntu-24.04       # to this
```

That pins the runner to the image the project was green on. The alternative is to drop
`--with-deps` from the Playwright line, which usually works on GitHub's images because the
libraries are already there, but pinning is the smaller change and the certain one.

A pinned image goes out of support eventually, so this is a note to come back to, not a
permanent answer.

The logo is a trace of handwriting, so each of its three SVGs started as 24 KB of one- and two-unit segments — 24 KB on every page, for a mark 110px wide in the header. `node scripts/simplify-svg.mjs src/assets/logo.svg 1.6` flattens the curves and drops points that sit within 1.6 units of the line between their neighbours, which took each file to about 5 KB. At the sizes the mark is actually used, the before and after are indistinguishable; run it again only after replacing a logo file, and compare the two renderings before keeping the result.

Printable PDFs: `npm ci && npx playwright install chromium` once, then `node scripts/pdfs.mjs dist` after building. GitHub does this on every run. The same script also saves a `preview.png` of each sheet next to its PDF, which is what the printables index shows; they are drawn from the page zoomed to about a third, so nine of them come to around 180KB rather than most of a megabyte.

Fonts: Spectral and Hanken Grotesk, both under the SIL Open Font License (see `src/assets/fonts`).
