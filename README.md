# Sotera Works website

The site for Sotera Works LLC, knife sharpening in Lincoln, Nebraska: [soteraworksllc.com](https://soteraworksllc.com).

Plain HTML and CSS, built by a small Node script with no dependencies, hosted free on GitHub Pages. Every push to `main` rebuilds and publishes the site.

## Changing prices, contact details or hours

Everything that changes lives in **`data/site.json`**. On a phone: open the file on github.com, tap the pencil, edit, and commit. The site updates in about a minute.

| Field | What it does |
| --- | --- |
| `email` | Contact email shown across the site |
| `phone` | Text number. Leave empty to hide it |
| `bookingUrl` | Square booking page. While empty, "Book a drop-off" goes to the Book page, which asks people to email |
| `mailInUrl` | Square checkout link for mail-in orders. While empty, mail-in goes to the Book page |
| `shipTo` | Address customers mail knives to, printed on the packing sheet. Leave empty to say "the address on your receipt" |
| `googleReviewUrl` | Your Google review link. Once set, soteraworksllc.com/review (the QR code on the review cards) forwards there |
| `instagram` | Instagram handle, without the @ |
| `turnaround` | e.g. "2 to 4 days" |
| `dropOff` | One line on where drop-off happens |
| `pickup` | Weekend pickup: fee, knife count where it becomes free, days, and where you collect from |
| `retouchDays` | Days for a free redo |
| `lengthBands` | Prices by blade length. `to` is the longest blade (inches) in that band |
| `otherServices` | Serrated, shears, add-ons |
| `mailIn` | Return shipping price and minimum knife count |
| `bundle` | Multi-knife discount |
| `notTaken` | What isn't accepted |

## Photos of your work

Put photos in `src/assets/work/` and list them in `data/work.json`:

```json
[
  { "image": "chef-knife.jpg", "caption": "8 in chef's knife, chipped edge fixed and resharpened" }
]
```

The Recent work page and its footer link appear as soon as the list has an entry.

## Printables

Not linked from the menu and hidden from search engines. Open them and print, or save as PDF:

- `/print/mail-in-sheet/`: packing sheet customers put in the box (linked from the mail-in steps)
- `/print/knife-tags/`: 8 intake tags per Letter sheet
- `/print/review-cards/`: 10 business-card-size review cards with a QR code to `/review/`
- `/print/business-card/`: front and back, 3.5 x 2 in with 1/8 in bleed, for a print shop

Page wording is in `src/pages.mjs`; the look is in `src/assets/styles.css`.

## Building locally

```
node src/build.mjs
```

Output goes to `dist/`.

Fonts: Spectral and Hanken Grotesk, both under the SIL Open Font License (see `src/assets/fonts`).
