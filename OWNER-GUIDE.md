# Running the Sotera Works site from your phone

Replying to orders? Copy-and-paste replies are in [REPLY-TEMPLATES.md](REPLY-TEMPLATES.md).

Everything here works in a phone browser at github.com, signed in as EmotionalLeaves. Every change you save is checked automatically (the **Check site** run in the Actions tab); a green tick means it's fine.

## Start here

In order. Everything below this is reference for when you need it.

1. **Work through the checklist in the next section** and fix anything that isn't right. The site states all of it as fact.
2. **Decide who pays postage on a mail-in redo** (`mailIn.redoShipping` — it's in the checklist). It's the one promise the site is deliberately vague about, because it's yours to make.
3. **Claim a free Google Business Profile.** It's how most people find a sharpener nearby, and every other sharpener in town has one. There are two settings worth getting right when you sign up — see "Getting found once you're live" below. Once it's live, put your review link in `googleReviewUrl` and the review cards start sending people straight there instead of to a page asking them to email you.
4. **Go live** — see "Going live on soteraworksllc.com" below.
5. **Print things.** Business cards to a print shop; a flyer for noticeboards; a kitchen sheet to leave with a chef. All at soteraworksllc.com/print/ once the site is up, and in the offline copy before that.

## Check these before going live

The site states these as facts. Each one was a reasonable guess; change any that aren't right.

- [ ] Prices: $10 / $14 / $18 by blade length, serrated $16, shears $12, extras +$10 and +$8 (`data/site.json`)
- [ ] Turnaround: "2 to 4 days" (`turnaround`)
- [ ] Weekend pickup: $15 per order, free for 10 or more knives, Lincoln only (`pickup`)
- [ ] Mail-in: $25 insured return shipping, 3-knife minimum (`mailIn`)
- [ ] 10% off for 5 or more knives (`bundle`)
- [ ] Free redo within 30 days (`retouchDays`)
- [ ] **Who pays postage on a mail-in redo** (`mailIn.redoShipping`). Unset, the site says the redo is free and the postage is agreed. Set it to `"owner"` and the site promises you'll cover the return shipping — that's $25 of your money each time. Set it to `"customer"` and they pay both ways.
- [ ] Not taken: ceramic, regrinds, swords, axes, garden tools (`notTaken`)
- [ ] **What you do when something you don't sharpen arrives in a mail-in box.** The terms say you may decline an item; they don't say what happens next, because that's yours to decide. Send it back in the same box for nothing? Send it back and charge the extra postage? Hold it to collect? Pick one, and there's a reply template waiting for it in [REPLY-TEMPLATES.md](REPLY-TEMPLATES.md). It is the one case where somebody has already paid to ship you something you can't work on
- [ ] **Hunting and pocket knives.** Every example on the site is a kitchen knife, because that is how you described the work. Nothing says you won't take a hunting knife, and nothing says you will — so somebody in Nebraska holding one has no way to tell. If you do take them, say so: add them to the examples for the first band in `lengthBands` and the questions page follows. If you don't, add them to `notTaken`. Either answer is better than silence, and it is a different set of customers from cooks.
- [ ] **When a mail-in customer pays.** The site says they pay before shipping the knives, once you've confirmed the final total — so the money is in before the knives leave their house. The terms used to be vague about it and now say it outright. If you'd rather they paid when the knives are ready to come back, change both: the Payment section of the terms and the note under the order summary on the Book page (`src/pages.mjs`, search "before you post").
- [ ] Payment "by card or cash": you'll need a card reader (Square's free app with a reader, for example) to take cards
- [ ] Terms of service: $150 per-item liability cap (`liabilityCapPerItem`), unclaimed items kept 90 days. Worth one look from a lawyer (`src/pages.mjs`, search "Liability")
- [ ] About page: "run by a cook" and "most of my day is spent at a cutting board"
- [ ] **Restaurants page and kitchen sheet: "collect and return the same day".** This is the biggest promise on the site and the one most at odds with everything else, which says 2 to 4 days. It means a kitchen's knives leave and come back sharp within one day, every round. If you'd run it another way (a spare set that swaps, or back the next morning), say so and the wording changes on the page and the printed sheet together. Also there: one monthly invoice, paid by card or bank transfer
- [ ] What every knife gets: "honing and a cut test" and "a wrapped edge for the trip home" (home page), and the questions page answer on wrapping knives to bring them
- [ ] Mail-in return by "insured USPS Priority Mail" with tracking
- [ ] **Booking times** (`hours`). The Book page offers drop-off on weekday evenings 4:30 to 6 and Saturday mornings 10 to 11:30, and weekend pickup windows of 9 to noon and 1 to 4. **These are placeholders**: change them to the times you can really meet, then set `confirmed` to `true`. Your work hours were the guide (you finish at 3:30 on weekdays)
- [ ] Sales tax: 7.25% Lincoln sales tax (5.5% state plus 1.75% city), added to every booking total (`salesTax`). Nebraska charges tax where the customer receives the knives, so a mail-in customer outside Lincoln may owe a different rate; the Book page says so. Worth one question to an accountant

Booking emails from the Book page arrive with a subject like "Booking: 3 knives, weekend pickup (Sam Lee)", so you can search your inbox for "Booking".

## If a change stops the site building

Every save is checked. A red X in the Actions tab means the site didn't go out, and the
old one is still up — nothing is broken for a customer. Open the run and read the first
red line; it names the setting and what's wrong with it in plain words, for example:

> "email" is empty. It's the only way customers can reach you — the forms and every order
> link are built from it, so the site can't go out without it.

Nine settings can't be left empty: `name`, `legalName`, `url`, `city`, `region`,
`serviceArea`, `email`, `turnaround` and `dropOffPlace`. Everything else can be, and the
pages that use it quietly disappear until you fill it in.

A broken edit to the wording file, `src/pages.mjs`, reads differently: the red line starts
"Problem in src/pages.mjs", gives the line number and quotes the line. It is almost always
a quote mark, backtick or bracket that was deleted along with the words around it. Put the
line back the way the one above or below it is punctuated and save again.

The knife drawn across the site is traced from the one in your logo. If you ever change the
logo's knife, say so: the drawings have to be traced again to match, and a check
(`scripts/check-knife.mjs`) will hold them to the old one until they are.

## Worth filling in

These are all empty. Nothing breaks while they are — the site simply leaves out whatever they would have said — but each one does real work. Roughly in order of what it's worth.

- **`availability`** — when you can usually meet, in your own words. Somebody who works nine to five has no way of knowing whether you can do an evening, so right now they have to ask, and asking loses people. Appears in the drop-off steps, the Book page notes, and as the example in the "times that suit you" box.
- **`portrait`** (and `portraitAlt`) — a photo of you on the About page. A face does more for a one-person shop than anything else on the site, and that half of the page is currently empty. See "Add a photo of yourself".
- **`googleReviewUrl`** — once your Google Business Profile exists. The review cards and the review page both switch over the moment it's set.
- **`notice`** — one line across the top of every page. Holiday closures, a backlog, "away this week". Set it back to `""` to take it down.
- **`phone`** — every other sharpener in Lincoln lists a number, and some people will always ring rather than email. Set it and it appears across the site and on the printed sheets. Left empty, the contact page explains that email is the surest way to reach you, so the absence doesn't read as an oversight.
- **`instagram`** — your handle, without the @.
- **`profiles`** — links to the business elsewhere: your Google Business Profile, a BBB listing, a Facebook page. They go into the business record search engines read, which is how Google knows the site and the listing are one business. See "Getting found once you're live".
- **`shipTo`** — the address mail-in customers ship to, printed on the packing sheet. Until it's set, the sheet says "the address I sent you when I confirmed your order".
- **`bookingUrl`, `mailInUrl`** — Square links, if you ever set Square up. Until then, both buttons go to the Book page, which works.
- **`bookingEndpoint`** — turns the Book page into real booking. See "Turning on booking" below.
- **`payUrl`** — a payment link for invoices, when you have one. Until then the Pay an invoice page says online payment is coming and lists the ways to pay in person.
- **`dropOffPhoto`** (and `dropOffPhotoAlt`, `dropOffNote`) — a photo of exactly where to stand at the drop-off spot, and one line on finding it ("by the mailbox, not the front door"). Shown on the Book and Contact pages. Put the photo in `src/assets/photos/` and give its filename.
- **`photos`**: `beforeAfter` (and `beforeAfterAlt`). The home page has a big frame for a before-and-after close-up of an edge. It's the single best proof the work is good. Same folder.

## Change a price, the turnaround, or contact details

1. Open the repo, then `data/site.json`.
2. Tap the pencil (Edit).
3. Change the value between the quotes or the number, for example `"price": 14` to `"price": 15`.
4. Tap **Commit changes**.

Keep the quotes, commas and brackets exactly as they are. If the **Check site** run turns red, the file has a typo: open the run to see the line.

Common fields:

- `notice`: a one-line message shown at the top of every page, for example `"Away Dec 24 to 28. Orders placed now will be ready Dec 31."` Set it back to `""` to remove it.

- `availability`: when you can usually meet people, in your own words — "weekday evenings after 5 and most of the weekend". Worth filling in: somebody who works nine to five has no way of knowing whether you can do an evening, and right now they have to ask.
- `turnaround`: "2 to 4 days"
- `email`, `phone` (leave `""` to hide)
- `lengthBands`: the three blade-length prices
- `otherServices`: serrated, shears, extras (an extra's price starts with `+`)
- `dropOffPlace`, `dropOffStreet`, `dropOffPostalCode`: the drop-off address, as people read it and split up for the map link and the business record. Change all three together.
- `shipTo`: the address mail-in customers ship to, printed on the packing sheet. Left empty, the sheet says "the address I sent you when I confirmed your order" instead.
- `instagram`: your handle without the @. Adds a link; leave empty and nothing appears.
- `dropOff`: where drop-off happens. It is a plain setting, so it can be anywhere that suits you — a parking lot, a coffee shop, outside work — not only home. Change it here and the site, the flyer, the price list and the map link all follow.
- `pickup`: `fee`, `freeFromKnives`, `days`, `from`
- `mailIn`: `returnShipping`, `minimumKnives`, `redoShipping` (`"owner"`, `"customer"` or leave it out)
- `bundle`: `knives` and `discount`

## What a restaurant sees before they write to you

The Restaurants page now does the arithmetic for them. A chef types how many knives of
each kind they'd hand over in one round, and the page shows what that round costs at your
published rates, with the discount from five knives and the free pickup from ten already
taken off, plus a rough monthly figure once they pick how often. Their knife count then
drops into the quote form, and the email you get ends with exactly what they counted and
what the page told them:

    Counted on the site:
    - 2 × Knives, up to 5 in
    - 10 × Knives, 5½ to 9 in
    Site estimate: $144 a round ($16 off at 5+, pickup free at 10+, about $312 a month)

So you know the figure they are expecting before you reply.

Two things worth knowing:

- **It can only ever quote your published prices.** It has no separate rate card. If you
  want to charge a kitchen less than the list, the figure they see is the ceiling, and your
  reply beats it — which is a good position to be in.
- **The page says so.** Underneath the figure: "Send the quote form and I'll confirm a
  price for your volume and schedule." Nothing on the page is a binding quote.

If you'd rather kitchens didn't see a number at all, say so and it comes out.

## Your first order, start to finish

Everything you need for this already exists; nothing here is new work. It is written down
in one place because the first time is the only time it is hard.

1. **The order email arrives.** Subject: "Sharpening order: 3 knives, weekend pickup (Sam
   Lee)". The body lists every knife, the extras, the estimated total, how they want to hand
   them over, and their name and number. You don't have to ask for any of that.
2. **Reply with a time.** "Confirm a drop-off", "Confirm a weekend pickup" or "Mail-in:
   address and payment" in [REPLY-TEMPLATES.md](REPLY-TEMPLATES.md), depending on what they
   picked. This is the only reply you owe them before you see the knives.
3. **Write the order in the intake log** (`/print/intake-log/`) when the knives are in your
   hands: date, name, how, how many, the total, and the day you said they'd be back. One row
   per order, not per knife. The log is the thing that stops two bags of knives becoming one
   bag of knives.
4. **Tag each knife** (`/print/knife-tags/`) with their name as you take it. The tags carry
   the same D / P / M marks the log uses for drop-off, pickup and mail-in.
5. **Check before you start.** If a knife needs more than they booked — a chip, a tip, a
   single bevel — stop and write to them: "Something extra came up during the check". The
   site promises twice that you do this, so it is not optional.
6. **Sharpen, hone, cut-test, wipe down, wrap.** That is the list the home page gives, in
   that order, and it is what they have been told to expect.
7. **Tell them they're ready**: "Your knives are ready".
8. **Hand them over and take payment.** Card or cash in person, before they ship for mail-in.
   Put a care card (`/print/care-card/`) in with them and write a date on the "next
   sharpening, around" line — three months out for a home cook.
9. **Mark the log paid**, and the day they went back.
10. **A few days later, ask for a review**: "After drop-off or pickup: ask for a review".
    Until you have a Google Business Profile this points at soteraworksllc.com/review/,
    which asks them to write to you and to tell someone who cooks. Once the profile is live
    and `googleReviewUrl` is set, the same cards send them straight there.

Steps 3, 4 and 8 are the three that are easy to skip on a busy day and expensive to skip
twice.

## Turning on booking

Right now "Book sharpening" opens the customer's email app with the booking filled in, and it's booked once you reply. To make the Book page book for real (pick a time, press Book, get a reference number, and you get an email), you need a free Google Sheet with a small script attached. About fifteen minutes, all from a phone browser in desktop mode:

1. Make a new Google Sheet. Name it "Sotera Works bookings".
2. In the sheet: Extensions, Apps Script. Delete what's there and paste in everything from `backend/Code.gs` in this repo. Save.
3. Leave `OWNER_EMAIL` at the top empty to get emails at the Google account you use here, or put soteraworks@soteraworksllc.com in it.
4. Deploy, New deployment, type "Web app". Execute as: Me. Who has access: Anyone. Deploy, and allow it to send email as you.
5. Copy the web app address it gives you (it ends in `/exec`) into `bookingEndpoint` in `data/site.json`, and commit.

From then on every booking lands as a row in the "Bookings" tab, questions and kitchen quotes in "Messages", and both you and the customer get an email. A time slot can't be booked twice (pickup windows take up to 4 bookings each, `hours.pickupPerWindow`). To cancel a booking, type "Cancelled" in its Status cell and the time opens up again. If the script is ever unreachable, the Book page falls back to the email way on its own, so no booking is lost.

Nothing here costs money. Google's free limit is about 100 emails a day.

## Two things customers can do that you should know about

**They can print their own order.** Printing the Book page with an order built on it gives
a clean slip: your business name, site and email across the top, then the knives they
chose with counts, how they're handing them over, their details and the full total. The mail-in steps point at it, so expect some boxes to arrive
with one inside. Nothing to set up; it is just what that page prints.

**They can work out which knife is which.** The prices page draws the difference between a
knife ground on both sides and a single-bevel one, because that surcharge is the one people
get wrong about their own knives. If one still arrives unbooked, there's a reply waiting in
[REPLY-TEMPLATES.md](REPLY-TEMPLATES.md) — ask first, every time.

## Add a photo of yourself

The About page has room for one beside the words, and a face does more for a one-person shop than anything else on the site.

1. Take a portrait-shaped photo — taller than wide. In the kitchen, at the bench, holding a knife: anything that looks like you at work.
2. Save it about 1600px on the long side (under 800KB) and put it in `src/assets/`.
3. Set `portrait` in `data/site.json` to the filename, and `portraitAlt` to a short description of what's in it, for people using a screen reader.

Leave `portrait` empty and the page stays exactly as it is.

## Add photos of your work

This is the biggest thing missing from the site. Everything on it is drawn, because there
are no photographs yet, and a sharpening business is judged on what the steel looks like
afterwards. Four good pairs would do more for it than anything else on this list.

**Taking them.** A blade is a mirror, which is what makes it hard and what makes it worth
doing properly.

- Near a window, out of direct sun. Soft daylight gives an even sheen; hard sun gives a
  white stripe where the edge should be.
- No flash. It blows out the edge and puts a hotspot in the middle of the blade.
- A dark, matte surface underneath — a dark board, dark cloth, a slate placemat. Anything
  shiny ends up in the reflection.
- The blade reflects whatever is above it, including you. Check the picture before you move
  on; a phone and a face in the steel is the usual spoiled shot.
- Wipe the blade first. Fingerprints and water spots read as a dirty knife, not a sharp one.
- Fill the frame with the knife, on the diagonal, shot slightly from above rather than
  end-on, so the whole edge stays in focus.
- **Shoot before and after from the same place.** Same height, same angle, same distance,
  same light. Mark where the phone was. A pair only says anything if the knife is the only
  thing that changed between the two.
- Landscape, not portrait: the gallery crops to 4:3 across, so a portrait photo loses its
  ends.
- An "after" that shows the edge doing something — through a tomato skin, through a sheet of
  paper — is read by people who know nothing about knives. A close-up of a shiny edge is
  read by people who already do.

**Putting them on the site.**

1. **Shrink them first.** A photo straight off a phone is three to six megabytes; four of
   those is a page that costs someone on mobile data more than a sharpening does. Share the
   photo to Files or Mail and pick a smaller size, or crop it — about 1600px across is
   plenty. Over 4MB the build stops and says so; over about a megabyte it still builds and
   leaves a note in the log.
2. In the repo, open `src/assets/work/` (create it with **Add file > Upload files** if it
   isn't there) and upload the photos. Use simple names like `chef-knife-1.jpg`.
3. Edit `data/work.json` and list them:

```json
[
  {
    "image": "chef-knife-1.jpg",
    "caption": "8 in chef's knife, chipped edge fixed and resharpened",
    "alt": "An 8 inch chef's knife on a dark board, the chip at the heel gone and the edge even from heel to tip"
  }
]
```

`caption` is what people read under the photo. `alt` is what gets read aloud to someone who
can't see it, and what shows if the photo fails to load — describe what is in the picture,
not what the job was. Leave `alt` out and the caption is used for both, which is better than
nothing and worse than a sentence written for the job.

If a name in `data/work.json` doesn't match a file you uploaded, the build stops and tells
you which name it couldn't find and what is actually in the folder — it won't put a broken
photo on a page about how the work comes out. Same for an entry with no caption.

The **Recent work** page and its footer link appear automatically once there is one entry.

## If you ever change the web address

The QR codes on the printables are images with the address baked into them. Change `url` in `data/site.json` and the build will stop with a message telling you the codes still point at the old address — regenerate them and update `data/qr-encoded.json` to match. Everything else on the printed material reads the address from settings and updates on its own.

## When you set up Square

Paste the links into `data/site.json`:

- `bookingUrl`: your Square booking page. The order builder shows a **Pick a time** button for drop-off and pickup orders.
- `mailInUrl`: a Square payment link for mail-in orders. The order builder shows a **Pay for mail-in online** button.
- `googleReviewUrl`: your Google review link. The QR code on the review cards starts working.

## Going live on soteraworksllc.com

Do these in order, once you're happy with the site.

1. **Turn on hosting.** Repo > Settings > Pages > Source: **GitHub Actions**.
2. **Publish.** Actions tab > **Deploy site** > **Run workflow**. A preview appears at emotionalleaves.github.io/Works/.
   Every page works there, but the "page not found" page will look plain and its links won't go anywhere until step 3. That page has to use links from the site root, which only exist once the domain is pointed here. Nothing else is affected, and I checked the other fourteen pages at that address.
3. **Point the domain.** Settings > Pages > Custom domain: `soteraworksllc.com` > Save. Then in Squarespace > Domains > soteraworksllc.com > DNS settings, remove Squarespace's default website records and add:
   - four **A** records for `@`: `185.199.108.153`, `185.199.109.153`, `185.199.110.153`, `185.199.111.153`
   - one **CNAME** record: `www` pointing to `emotionalleaves.github.io`
4. When GitHub says the domain is ready, tick **Enforce HTTPS**.
5. **Publish on every change from now on:** edit `.github/workflows/deploy.yml` and add `push: branches: [main]` under `on:`.

## Getting found once you're live

A site nobody links to is a site nobody finds. These are free and matter more than
anything on the page itself for a local trade.

**Google Business Profile** is the big one — it's what fills the map pack when somebody in
Lincoln searches "knife sharpening near me". Two things to get right when you sign up:

- **Register as a service-area business, not a storefront.** Google's rule is that a
  business showing its address should have permanent fixed signage with its name at that
  address. You meet people outside 7110 Van Dorn St; there's no sign. So hide the address
  and list your service area instead — Google then shows the area rather than where you
  live, which is the safer arrangement anyway.
- **Set the service area by place, not by radius.** Google takes up to 20 cities or ZIP
  codes, and says not to list a whole state or country. So: Lincoln, and any nearby towns
  you'd actually drive to. Mail-in is nationwide, but that belongs in your description,
  not in the service area.

Google's own page on this: https://support.google.com/business/answer/9157481

Then, in rough order of effort to reward: **Bing Places**, **Apple Business Connect** (how
you appear in Apple Maps), **Nextdoor** (neighbours asking for recommendations is exactly
how this trade spreads), and a **BBB** listing — most of the Lincoln sharpeners already
there are BBB listings with a phone number and nothing else, which is a low bar to clear.

**Tell the site about each one.** Add the public link to `profiles` in `data/site.json`:

```json
"profiles": [
  "https://g.page/your-listing",
  "https://www.bbb.org/your-listing"
]
```

That puts them in the business record search engines read, as `sameAs` — which is how
Google knows soteraworksllc.com and the listing are one business and not two. Leave the
list empty until you have real links; a wrong one is worse than none.

## Email

The site shows soteraworks@soteraworksllc.com. In Squarespace > Domains > soteraworksllc.com > Email, set up forwarding to your Gmail. If it says you can't add forwarding because of MX records, delete the default MX record first.

## Logo files

`brand/` holds the logo as vector files (SVG) that print sharp at any size: `sotera-works-logo-on-black.svg` and `sotera-works-logo-on-white.svg`. Give these to a print shop or sign maker instead of the photo of the logo.

## Printables

All of them are listed at **soteraworksllc.com/print/** (bookmark it once the site is live). It isn't linked from the site or shown to search engines.

Open these on the site. Each one has a **Download the PDF** button at the top: tap it on your phone, then print from the share sheet or send the file to a print shop (the business card PDF is already sized with bleed for one). The PDFs are remade on every change, so new prices show up in them automatically.

- `/print/business-card/`: front and back, with print-shop bleed
- `/print/card-sheet/`: ten cards on one Letter sheet, one side only. This is the one to use tonight — card stock, print at 100%, cut along the lines. The file above is for when you're ready to have cards properly printed
- `/print/knife-tags/`: 8 intake tags per sheet
- `/print/review-cards/`: 10 review cards per sheet
- `/print/flyer/`: a Letter-size flyer with tear-off tabs, for bulletin boards. Each tab has the booking QR code on it, so nobody has to type the address
- `/print/kitchen-sheet/`: one page to leave with a chef or kitchen manager. Different argument from the flyer — the line never waits, nobody reaches for a dull blade — with a code that opens the quote form
- `/print/price-list/`: a one-page price list with a QR code to the Book page
- `/print/blade-ruler/`: a landscape sheet with a real 9 in scale and the price bands drawn against it, for someone measuring a blade on a counter. It only works printed at 100%, so the sheet carries a one-inch check square
- `/print/care-card/`: four knife-care cards per sheet, to put in with finished orders
- `/print/intake-log/`: a landscape log sheet for you, one row per order (who, how, what, price, paid, back on)
- `/print/mail-in-sheet/`: the sheet mail-in customers put in the box
