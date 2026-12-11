// Page content. Prices, contact details and policies come from data/site.json.

const money = (n) => `$${n}`;

const bandRows = (s, h) =>
  s.lengthBands
    .map((b) => `<tr><th scope="row">${h.esc(b.label)}</th><td>${h.esc(b.examples)}</td><td class="num">${money(b.price)}</td></tr>`)
    .join('');

const otherRows = (s, h) =>
  s.otherServices
    .map((o) => `<tr><th scope="row">${h.esc(o.name)}</th><td>${h.esc(o.detail)}</td><td class="num">${h.esc(o.price)}</td></tr>`)
    .join('');

const contactLines = (s, h) => {
  const lines = [];
  if (h.contact.text) lines.push(`<p class="contact-line"><span>Text</span> ${h.contact.text}</p>`);
  if (h.contact.email) lines.push(`<p class="contact-line"><span>Email</span> ${h.contact.email} <button class="copy-btn" type="button" hidden data-copy="${h.esc(s.email)}">Copy</button></p>`);
  // Every other sharpener in town lists a phone number. There isn't one here, so say why
  // rather than leaving a gap where people look for it, and say how fast a reply comes —
  // the Book page already promises within a day and this page said nothing.
  lines.push(`<p class="contact-note">${s.phone ? 'I reply within a day.' : "Email is the surest way to reach me — I'm at a cutting board most of the day, and I reply within a day."}</p>`);
  return lines.join('');
};

// Where to drop knives off: a photo of the spot (or its frame until there is one), the
// address, and what the place is. Meeting a stranger "outside an address" is the part of
// drop-off people hesitate over; a picture of exactly where removes most of that.
const locationCard = (s, h) => `<div class="where">
  ${h.photo(s.dropOffPhoto, s.dropOffPhotoAlt, 'Photo of the drop-off spot', 'where-photo')}
  <div class="where-text">
    <p class="where-head">Drop-off</p>
    <p class="where-addr">Outside ${h.esc(s.dropOffPlace)}</p>
    ${s.dropOffNote ? `<p>${h.esc(s.dropOffNote)}</p>` : ''}
    <p><a href="${h.mapsHref}">Open in Maps</a></p>
  </div>
</div>`;

// One closing button. Every page used to end on the same pair, "Book sharpening" and "See
// prices", which made every page end the same way and the second button noise.
const ctaRow = (h) => `<p class="actions"><a class="btn" href="${h.bookHref}">Book sharpening</a></p>`;

const dropOffSteps = (s, h) => `
<ol class="steps">
  <li><strong>Book.</strong> <a href="${h.bookHref}">Book sharpening</a>: add your knives and pick a drop-off time.</li>
  <li><strong>Bring your knives.</strong> Meet me outside ${h.esc(s.dropOffPlace)} (<a href="${h.mapsHref}">map</a>). Wrap each blade in a towel or cardboard, or bring the knives in their sheaths. A quick wash first if they need it, so I can see the edge.</li>
  <li><strong>I text or email you when they're ready.</strong> Usually ${h.esc(s.turnaround)}.</li>
  <li><strong>Pick up and pay.</strong> Same place. Card or cash.</li>
</ol>`;

const pickupFee = (s) => `$${s.pickup.fee} per order on top of the sharpening, free for ${s.pickup.freeFromKnives} or more knives`;

const pickupSteps = (s, h) => `
<ol class="steps">
  <li><strong>Book.</strong> <a href="${h.bookHref}">Book sharpening</a>: pick a weekend window and tell me where to pick up from: ${h.esc(s.pickup.from)}. ${h.esc(s.pickup.area)} only for now.</li>
  <li><strong>Leave them ready.</strong> Every blade wrapped and reasonably clean, in a bag or box with your name and phone number on it.</li>
  <li><strong>I pick them up on the weekend.</strong> Pickups and returns happen on ${h.esc(s.pickup.days)} only.</li>
  <li><strong>I bring them back the same way.</strong> To the same spot or to you. Pay by card, or cash if we meet.</li>
</ol>
<p class="small">${pickupFee(s)}.</p>`;

const mailInSteps = (s, h) => `
<ol class="steps">
  <li><strong>Book.</strong> <a href="${h.mailInHref}">Book sharpening</a>${s.mailInUrl ? ', pay online,' : ''} and I'll reply with my shipping address${s.mailInUrl ? '' : ' and how to pay'}. Minimum ${s.mailIn.minimumKnives} knives.</li>
  <li><strong>Pack them safely.</strong> Wash and dry them first — they'll be in a box for days. Then cover every edge, tape it, and pad the box so nothing moves.</li>
  <li><strong>Ship them.</strong> Keep your tracking number.</li>
  <li><strong>Get them back.</strong> Insured USPS Priority Mail, with tracking sent to you.</li>
</ol>`;

// Twenty-one questions in four groups, dealt into two columns of roughly equal length.
// Which groups go where is worked out from how many questions each holds rather than fixed
// here, so adding or removing questions re-balances the page instead of lopsiding it. Each
// column is a block of its own, so opening a question lengthens that column and leaves the
// other one where it is — the thing a CSS multi-column layout gets wrong, where an answer
// opening can shunt a whole group into the next column under your thumb.
const faqColumns = (groups) => {
  const total = groups.reduce((n, g) => n + g[1].length, 0);
  const left = [];
  const right = [];
  let used = 0;
  for (const g of groups) {
    // Keep filling the first column while doing so leaves it nearer half than stopping would.
    const after = used + g[1].length;
    if (Math.abs(after - total / 2) <= Math.abs(used - total / 2) && !right.length) { left.push(g); used = after; }
    else right.push(g);
  }
  return right.length ? [left, right] : [left];
};

const faqGroups = (s) => [
  ['Sharpening', [
    ['How often should knives be sharpened?', 'For most home cooks, two to four times a year. A knife used for hours every day, like in a restaurant, needs it far more often. If it slides off a tomato skin instead of biting in, it\'s time.'],
    ['What\'s the difference between honing and sharpening?', 'Honing straightens an edge that has rolled over, and you can do it at home with a honing rod between sharpenings. Sharpening removes a little steel to make a new edge once honing stops helping.'],
    ['What do you sharpen with?', 'By hand, on a guided sharpening system \u2014 not a belt grinder and not a pull-through. Working by hand means the angle stays the same from heel to tip, and I take off only as much steel as the edge needs.'],
    ['Does sharpening wear the knife out?', 'Every sharpening removes a small amount of steel. Careful work removes very little, so a good knife lasts decades of regular sharpening.'],
  ]],
  ['What I take', [
    ['Do you sharpen serrated knives?', `Yes. Bread and steak knives are ${s.otherServices.find((o) => /serrated/i.test(o.name))?.price || 'on the prices page'}.`],
    ['Do you sharpen Japanese knives?', 'Yes, double-bevel and single-bevel. Single-bevel knives take more time, so they cost a little more. The prices page draws the difference if you are not sure which you have.'],
    ['Do you sharpen scissors?', `Kitchen shears and scissors, yes \u2014 ${s.otherServices.find((o) => /shears|scissor/i.test(o.name))?.price || 'see the prices page'} a pair. Garden and pruning shears are on the not-taken list for now.`],
    ['What don\'t you take?', s.notTaken.join('. ') + '.'],
    ['Will you sharpen an expensive knife?', `Yes. German and Japanese knives, carbon and stainless steel, cheap and costly alike. I check each one first and tell you before doing anything beyond a normal sharpening. If a knife is worth more than $${s.liabilityCapPerItem}, tell me what it's worth before you hand it over and I'll put that in writing — without it, the terms cap what I cover at $${s.liabilityCapPerItem} an item.`],
    ['Is my knife even worth sharpening?', 'Almost always, yes. Even an inexpensive stainless knife cuts beautifully once it is properly sharp, so don\'t write one off. The exceptions are ceramic blades and the rare knife too far gone to save. If yours is one of those, I\'ll tell you before you pay, not after.'],
    ['Can you fix a chipped edge or a broken tip?', `Small chips and bent or broken tips, yes, for ${s.otherServices.find((o) => /chip/i.test(o.name))?.price || 'a small extra charge'} per knife on top of the sharpening. Bigger repairs will come later.`],
    ['Do you work with restaurants?', `Yes. Regular pickup, volume pricing and one monthly invoice. Ask for a quote on the restaurants page${s.email ? ` or at ${s.email}` : ''}.`],
  ]],
  ['Getting them to me and back', [
    ['Do I need an appointment?', `Yes, so I'm there when you arrive. Book sharpening on the Book page and pick a time.`],
    ['Where do I drop knives off?', `Outside ${s.dropOffPlace}, at the time you book.`],
    ['How should I bring them?', 'Wrap each blade in a towel, a sheet of cardboard or its own guard, and carry them in a bag or box. Please don\'t hand over loose knives. A quick wash first if they have been sitting dirty, so I can see the edge I am working on. They come back wrapped the same way.'],
    ['Can you pick up my knives?', `Yes, from ${s.pickup.area} on ${s.pickup.days}. I can collect from ${s.pickup.from}, and bring them back the same way. Pickup costs $${s.pickup.fee} per order, free for ${s.pickup.freeFromKnives} or more knives.`],
    ['Can I mail knives from out of state?', `Yes, from anywhere in the US. Return shipping is $${s.mailIn.returnShipping}, insured, with a ${s.mailIn.minimumKnives}-knife minimum.`],
    ['How long does it take?', `Usually ${s.turnaround} from drop-off. Pickups come back on a weekend, and mail-in adds shipping time both ways. If you need them sooner than that, say so in the notes when you book and I'll tell you what's possible.`],
  ]],
  ['Paying, and if it isn\'t right', [
    ['How do I pay?', 'Drop-off and pickup orders are paid when your knives come back, by card or cash. For mail-in, you pay the sharpening and return shipping before you ship them. If I find a knife needs repair beyond sharpening, I tell you the price and wait for your yes before I start, and that part is billed separately.'],
    ['Is sales tax added?', 'Yes. Prices on this site are before sales tax, which is added when you pay.'],
    ['What if I\'m not happy with the edge?', `Bring the knife back within ${s.retouchDays} days and I'll redo it free. ${redoMailIn(s)}`],
  ]],
];

const faqItems = (s) => faqGroups(s).flatMap(([, items]) => items);

// The example beside "Times that suit you". The owner's own availability line wins if
// there is one; otherwise a weekday and a weekend example, since drop-off is either.
const timesHint = (s) => (s.availability ? 'e.g. ' + s.availability : 'e.g. Thu after 5, Sat morning');

// In the hero's facts, the number carries the weight and the unit word sits small beside it.
// turnaround comes from settings as one string ("2 to 4 days"), so split the trailing unit off.
const unitSplit = (value, h) => {
  const m = String(value).match(/^(.*\S)\s+(business days|days?|weeks?|hours?)$/i);
  return m ? `${h.esc(m[1])} <span>${h.esc(m[2])}</span>` : h.esc(value);
};

// The price list as schema.org Offers, used by both the home page's LocalBusiness
// and the prices page, so the two can never disagree. Add-ons are priced on top of a
// sharpening ("+$10"), not offered on their own, so they are left out.
// The free redo is easy to state for a knife handed over in person and easy to leave vague
// for one that arrived in a box, which is exactly where it would cost somebody money. Who
// pays the postage on a redo is the owner's call, so it is a setting: until it is set, the
// site promises the part that is certainly true (the work is free) and says the postage is
// agreed, rather than implying either answer.
// The terms page is written in the third person the rest of it uses; everywhere else the
// site speaks as a person. Same promise, two registers.
const redoMailIn = (s, formal) => {
  const v = s.mailIn && s.mailIn.redoShipping;
  if (v === 'owner') {
    return formal
      ? `For a mail-in order, mail the item back and ${s.name} pays the return shipping.`
      : `Mailed in? Mail it back and I'll cover the return shipping.`;
  }
  if (v === 'customer') {
    return formal
      ? 'For a mail-in order, the redo is free and you pay the postage in both directions.'
      : `Mailed in? Mail it back and I'll redo it free; you cover the postage each way.`;
  }
  return formal
    ? 'For a mail-in order, the redo itself is free and the return postage is agreed case by case.'
    : `Mailed in? The redo is free too — write to me and we'll agree the postage.`;
};

const offerList = (s) => [
  ...s.lengthBands.map((b) => {
    const name = `Knife sharpening, ${b.label.charAt(0).toLowerCase() + b.label.slice(1)}`;
    return { '@type': 'Offer', name, price: b.price, priceCurrency: 'USD',
      itemOffered: { '@type': 'Service', name, description: b.examples } };
  }),
  ...s.otherServices.filter((o) => !String(o.price).trim().startsWith('+')).map((o) => ({
    '@type': 'Offer', name: o.name, price: Number(String(o.price).replace(/[^0-9.]/g, '')), priceCurrency: 'USD',
    itemOffered: { '@type': 'Service', name: o.name, ...(o.detail ? { description: o.detail } : {}) },
  })),
];

const PRINT_ORDER = ['business-card', 'card-sheet', 'flyer', 'kitchen-sheet', 'price-list', 'blade-ruler', 'knife-tags', 'care-card', 'review-cards', 'mail-in-sheet', 'intake-log'];

export const pages = [
  // ---------------------------------------------------------------- home
  {
    slug: '',
    // Spectral 400 is on this page's first screen — the figures beside the hero, over the
    // ruler, or against the rows — so it is preloaded rather than swapped in late.
    serif400: true,
    title: (s, h) => `${s.name} | Knife sharpening in ${s.city}, ${s.region}`,
    description: (s, h) => `Knife sharpening in ${h.place}. Drop off, weekend pickup or mail-in from anywhere in the US. From $${Math.min(...s.lengthBands.map((b) => b.price))} a knife, usually back in ${s.turnaround}.`,
    head: (s, h) => {
      const ld = {
        '@context': 'https://schema.org',
        '@type': 'LocalBusiness',
        // A stable identifier for the business, so a search engine can tie the offers on the
        // prices page and the questions on the FAQ page to the same thing rather than
        // guessing they are related.
        '@id': `${s.url}/#business`,
        name: s.name,
        legalName: s.legalName,
        url: s.url,
        image: `${s.url}/assets/og-image.png`,
        logo: `${s.url}/assets/icon-512.png`,
        description: `Knife sharpening service in ${h.place}.`,
        areaServed: [{ '@type': 'City', name: h.place }, { '@type': 'Country', name: 'United States' }],
        ...((() => { const also = [...(s.instagram ? [`https://instagram.com/${s.instagram}`] : []), ...s.profiles]; return also.length ? { sameAs: also } : {}; })()),
        hasOfferCatalog: { '@type': 'OfferCatalog', name: 'Knife sharpening prices', url: `${s.url}/sharpening/`, itemListElement: offerList(s) },
        address: { '@type': 'PostalAddress', ...(s.dropOffStreet ? { streetAddress: s.dropOffStreet } : {}), ...(s.dropOffPostalCode ? { postalCode: s.dropOffPostalCode } : {}), addressLocality: s.city, addressRegion: s.region, addressCountry: 'US' },
        priceRange: `$${h.minPrice}–$${h.maxPrice}`,
        // Both stated on the site: card or cash on collection, and prices in dollars.
        paymentAccepted: 'Cash, Credit Card',
        currenciesAccepted: 'USD',
        ...(s.email ? { email: s.email } : {}),
        ...(s.phone ? { telephone: s.phone } : {}),
      };
      return `<script type="application/ld+json">${h.ld(ld)}</script>`;
    },
    body: (s, h) => `
<section class="hero">
  <div class="wrap hero-grid">
    <div class="hero-copy">
      <h1>Sharp enough for a real kitchen.</h1>
      <p class="lead">I'm a cook in ${h.esc(s.city)}. I sharpen kitchen knives so they bite into a tomato on the first pass and hold that edge through a long shift. Drop them off, have me pick them up on a weekend, or mail them in.</p>
      <dl class="hero-facts">
        <div><dt>From</dt><dd>${money(h.minPrice)} <span>a knife</span></dd></div>
        <div><dt>Back in</dt><dd>${unitSplit(s.turnaround, h)}</dd></div>
        <div><dt>Free redo</dt><dd>${s.retouchDays} <span>days</span></dd></div>
      </dl>
      <p class="actions"><a class="btn" href="${h.bookHref}">Book sharpening</a> <a class="btn btn-ghost-light" href="${h.link('sharpening')}">See prices</a></p>
    </div>
    ${h.heroKnife()}
  </div>
</section>

<section class="band">
  <div class="wrap">
    <h2>The work</h2>
    <div class="proof">
      ${h.photo(s.photos && s.photos.beforeAfter, s.photos && s.photos.beforeAfterAlt, 'Before and after: the same edge under a loupe', 'proof-main')}
      <div class="proof-side">
        ${(h.work.length ? h.work.slice(0, 2) : [{}, {}]).map((w, i) => w.image
          ? `<figure class="photo"><img src="${h.root}assets/work/${h.esc(w.image)}" alt="${h.esc(w.alt || w.caption)}" loading="lazy"><figcaption>${h.esc(w.caption)}</figcaption></figure>`
          : h.photo('', '', i ? 'A finished knife, wrapped for the trip home' : 'A knife on the guided system')).join('')}
      </div>
    </div>
    ${h.work.length > 2 ? `<p class="gap"><a href="${h.link('work')}">Recent work</a></p>` : ''}
  </div>
</section>

<section class="band band-grey">
  <div class="wrap">
    <h2>What it costs</h2>
    <div class="cost-strip">
      ${s.lengthBands.map((b) => `<div><p class="cs-price">${money(b.price)}</p><p class="cs-len">${h.esc(b.label)}</p><p class="cs-ex">${h.esc(b.examples)}</p></div>`).join('')}
    </div>
    <p class="after-ruler">Per knife, by blade length heel to tip, plus sales tax. Bread knives, shears and repairs: <a href="${h.link('sharpening')}">See prices</a>.</p>
  </div>
</section>

<section class="band">
  <div class="wrap">
    <h2>Three ways to get them to me</h2>
    <div class="ways">
      <div class="way">
        <svg class="way-icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21.5c4-4 7-7.2 7-11a7 7 0 0 0-14 0c0 3.8 3 7 7 11z"/><circle cx="12" cy="10" r="2.4"/></svg>
        <h3>Drop off</h3>
        <p>Outside ${h.esc(s.dropOffPlace)}, at the time you book.</p>
        <p class="way-cost">No extra cost</p>
      </div>
      <div class="way">
        <svg class="way-icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M1.5 5.5h12v11h-12z"/><path d="M13.5 8.5h4l3 3.2v4.8h-7z"/><circle cx="6" cy="18" r="2"/><circle cx="17" cy="18" r="2"/></svg>
        <h3>Weekend pickup</h3>
        <p>From your mailbox, mail room or door anywhere in ${h.esc(s.city)}, and back the same way.</p>
        <p class="way-cost">$${s.pickup.fee}, free for ${s.pickup.freeFromKnives}+ knives</p>
      </div>
      <div class="way">
        <svg class="way-icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3 21 7.5v9L12 21 3 16.5v-9z"/><path d="M3 7.5 12 12l9-4.5"/><path d="M12 12v9"/></svg>
        <h3>Mail in</h3>
        <p>From anywhere in the US. They come back insured, with tracking.</p>
        <p class="way-cost">$${s.mailIn.returnShipping} return shipping</p>
      </div>
    </div>
    <p class="gap-s"><a href="${h.link('how-it-works')}">How it works</a></p>
  </div>
</section>

<section class="band band-grey">
  <div class="wrap split">
    <div>
      <h2>A cook sharpens your knives</h2>
      <p class="lead-dark">I cook for a living, so I know the difference between an edge that looks sharp and one that stays sharp through a long shift.</p>
      <div class="byline">${s.portrait ? `<img class="byline-img" src="${h.root}assets/${h.esc(s.portrait)}" alt="" width="56" height="56">` : h.photo('', '', 'Portrait', 'byline-ph')}<p>J. Ledbetter, ${h.esc(s.city)}. <a href="${h.link('about')}">About</a></p></div>
    </div>
    <dl class="gets">
      <div><dt>Checked first</dt><dd>Chips, bends and old damage are noted, and anything you didn't ask for is agreed with you before I touch it.</dd></div>
      <div><dt>One even edge</dt><dd>Set by hand on a guided system, not a belt grinder, so the angle holds from heel to tip.</dd></div>
      <div><dt>Tested</dt><dd>Honed, then cut-tested before I call it finished.</dd></div>
      <div><dt>Redone free</dt><dd>Within ${s.retouchDays} days if the edge isn't right.</dd></div>
    </dl>
  </div>
</section>

<section class="closer">
  <div class="wrap">
    <h2>Ready when your knives are.</h2>
    <p class="actions"><a class="btn btn-light" href="${h.bookHref}">Book sharpening</a></p>
  </div>
</section>`,

  },

  // ---------------------------------------------------------------- prices
  {
    slug: 'sharpening',
    // Spectral 400 is on this page's first screen — the figures beside the hero, over the
    // ruler, or against the rows — so it is preloaded rather than swapped in late.
    serif400: true,
    title: (s) => `Knife sharpening prices in ${s.city}, ${s.region}`,
    head: (s, h) => `<script type="application/ld+json">${h.ld({
      '@context': 'https://schema.org',
      '@type': 'OfferCatalog',
      name: 'Knife sharpening prices',
      // Points at the business described on the home page, so these prices are understood
      // as Sotera Works' prices rather than a loose list.
      provider: { '@id': `${s.url}/#business` },
      itemListElement: offerList(s),
    })}</script>`,
    description: (s) => `Knife sharpening prices in ${s.city}, ${s.region}: ${money(Math.min(...s.lengthBands.map((b) => b.price)))} to ${money(Math.max(...s.lengthBands.map((b) => b.price)))} a knife by blade length, plus serrated knives, shears and small repairs.`,
    ruler: true,
    body: (s, h) => `
<section class="page-head">
  <div class="wrap">
    <h1>Prices</h1>
    <p class="lead">Per knife, by blade length. Every edge is set by hand on a guided system and cut-tested before it goes back.${s.salesTax ? ` ${h.esc(h.taxName)} (${s.salesTax.rate}%) is added to your total.` : ` Prices don't include sales tax.`}</p>
  </div>
</section>
<section class="band">
  <div class="wrap">
    ${h.ruler('ruler-prices')}
    <p class="small gap-s ruler-offer">No tape measure to hand? <a href="${h.link('print/blade-ruler')}">Print a paper ruler</a> — a real 9 in scale with these prices marked against it.</p>
    <div class="price-tables">
    <div>
    <h2>By blade length</h2>
    <table class="prices">
      <thead><tr><th scope="col">Blade</th><th scope="col">For example</th><th scope="col" class="num">Price</th></tr></thead>
      <tbody>${bandRows(s, h)}</tbody>
    </table>
    </div>
    ${s.otherServices.length ? `<div>
    <h2>Other work</h2>
    <table class="prices">
      <thead><tr><th scope="col">Service</th><th scope="col">Details</th><th scope="col" class="num">Price</th></tr></thead>
      <tbody>${otherRows(s, h)}</tbody>
    </table>
    </div>` : ''}
    </div>
  </div>
</section>
${s.otherServices.some((o) => /single.?bevel/i.test(o.name)) ? `<section class="band band-grey">
  <div class="wrap">
  <details class="sb-more">
  <summary>Not sure if your knife is single-bevel?</summary>
  <div class="sb-split">
    <div class="sb-copy">
    <p>One of the prices above only applies to single-bevel knives, and it's the one people
    get wrong about their own. Look at the blade end-on, from the spine down. A knife
    ground on both sides meets in the middle. A single-bevel knife is ground on one side
    only, so the back is flat all the way to the edge &mdash; usually a yanagiba, deba or
    usuba, and usually sold as such.</p>
    <p class="small">Still not sure? Leave it off and say so in the notes. I check every knife before
    I start, and I'll tell you before doing anything that costs more than you asked for.</p>
    </div>
    <div class="ef-pair">
      <div class="ef-panel">
        <svg viewBox="0 70 300 218" role="img" aria-labelledby="sb-a-t">
          <title id="sb-a-t">A knife edge seen end-on, tapering evenly from both sides to a point in the middle</title>
          <path class="ef-steel" d="M105,100 H195 V156 L150,263 L105,156 Z"/>
          <g class="ef-blade">
            <path d="M105,100 L105,156 L150,263" />
            <path d="M195,100 L195,156 L150,263" />
            <path d="M105,100 L195,100" />
          </g>
          <text class="ef-t" x="150" y="90" text-anchor="middle">Spine</text>
        </svg>
        <p class="ef-cap"><strong>Ground both sides</strong> Nearly every kitchen knife, Western or Japanese</p>
      </div>
      <div class="ef-panel">
        <svg viewBox="0 70 300 218" role="img" aria-labelledby="sb-b-t">
          <title id="sb-b-t">A knife edge seen end-on, flat down one side and tapering from the other to meet it</title>
          <path class="ef-steel" d="M105,100 H195 V156 L105,263 Z"/>
          <g class="ef-blade">
            <path d="M105,100 L105,263" />
            <path d="M195,100 L195,156 L105,263" />
            <path d="M105,100 L195,100" />
          </g>
          <text class="ef-t" x="150" y="90" text-anchor="middle">Spine</text>
        </svg>
        <p class="ef-cap"><strong>Ground one side</strong> Flat back to the edge &mdash; this is the one that costs more</p>
      </div>
    </div>
  </div>
  </details>
  </div>
</section>` : ''}
<section class="band band-grey">
  <div class="wrap two-col">
    <div>
      <h2>Good to know</h2>
      <ul class="plain">
        <li>Bring ${s.bundle.knives} or more knives and the sharpening is ${h.esc(s.bundle.discount)} off. The pickup fee and return shipping aren't discounted.</li>
        <li>Weekend pickup and return: ${pickupFee(s)}.</li>
        <li>Mail-in adds ${money(s.mailIn.returnShipping)} return shipping per box, with a ${s.mailIn.minimumKnives}-knife minimum.</li>
        <li>Not happy with an edge? Bring it back within ${s.retouchDays} days for a free redo. ${redoMailIn(s)}</li>
      </ul>
    </div>
    ${s.notTaken.length ? `<div>
      <h2>Not taken right now</h2>
      <ul class="plain">${s.notTaken.map((n) => `<li>${h.esc(n)}</li>`).join('')}</ul>
    </div>` : ''}
  </div>
  <div class="wrap"><p class="actions"><a class="btn" href="${h.bookHref}">Book sharpening</a></p></div>
</section>`,
  },

  // ---------------------------------------------------------------- how it works
  {
    slug: 'how-it-works',
    title: 'Knife sharpening: how it works',
    description: (s) => `Drop off your knives in ${s.city}, have them picked up on a weekend, or mail them in from anywhere in the US. Steps, packing and turnaround.`,
    body: (s, h) => `
<section class="page-head">
  <div class="wrap">
    <h1>How it works</h1>
    <p class="lead">Three ways to get your knives to me, and the same care for every one.</p>
  </div>
</section>
<section class="band">
  <div class="wrap three-col steps-cols">
    <div id="drop-off"><h2>Drop off in ${h.esc(s.city)}</h2>${dropOffSteps(s, h)}<p class="small">No extra cost.</p></div>
    <div id="pickup"><h2>Weekend pickup</h2>${pickupSteps(s, h)}</div>
    <div id="mail-in"><h2>Mail them in</h2>${mailInSteps(s, h)}<p class="small">${money(s.mailIn.returnShipping)} return shipping, from anywhere in the US.</p></div>
  </div>
</section>
<section class="band">
  <div class="wrap">
    <h2 id="what-i-do">What I do with each knife</h2>
    <ol class="stages">
      <li><strong>Tagged and checked.</strong> Each knife gets a tag with your name, and I note any damage before I start.</li>
      <li><strong>Sharpened.</strong> A new, even edge along the full length of the blade.</li>
      <li><strong>Honed and tested.</strong> I remove the burr, then cut-test the edge.</li>
      <li><strong>Cleaned and wrapped.</strong> Ready for pickup or the box home.</li>
    </ol>
  </div>
</section>
<section class="band band-grey">
  <div class="wrap">
    <div class="pack-split">
    <div>
    <h2 id="packing">Packing knives to mail</h2>
    <!-- Numbered because the order matters: washing after you have taped cardboard over
         every edge is no use, and the printed sheet in the box numbers them the same way. -->
    <ol class="steps">
      <li>Wash and dry each knife first. They'll be shut in a box for several days.</li>
      <li>Fold a piece of cardboard over each edge and tape it shut, or use the knife's own sheath.</li>
      <li>Tape the knives together or to a piece of cardboard so they can't slide.</li>
      <li>Fill the gaps in the box with paper or bubble wrap. Shake it: nothing should move.</li>
      <li>Put a note inside with your name and phone number, or the printable packing sheet.</li>
    </ol>
    <p>A loose blade can cut through a box. Wrapped knives arrive safely and so do the people handling them.</p>
    <p><a href="${h.link('print/mail-in-sheet')}">Print the packing sheet</a> and put it in the box.</p>
    </div>
    <figure class="pack-sheet">
      <a href="${h.link('print/mail-in-sheet')}"><img src="${h.root}print/mail-in-sheet/preview.png" width="278" height="360" alt="The printable packing sheet: the same five steps, the address to ship to, and a space for your name and what is in the box." loading="lazy" decoding="async"></a>
      <figcaption>The sheet that goes in the box. It repeats these steps and leaves room for your name, so the box can be matched to your booking at this end.</figcaption>
    </figure>
    </div>
  </div>
  <div class="wrap">
    <p class="actions"><a class="btn" href="${h.bookHref}">Book sharpening</a></p>
  </div>
</section>`,
  },

  // ---------------------------------------------------------------- about
  {
    slug: 'about',
    title: 'About the sharpener',
    description: (s, h) => `${s.name} is a one-person knife sharpening shop in ${h.place}, run by a cook.`,
    body: (s, h) => `
<section class="page-head">
  <div class="wrap">
    <h1>About ${h.esc(s.name)}</h1>
  </div>
</section>
<section class="band">
  <div class="wrap about-split prose">
    ${s.portrait ? `<figure class="portrait"><img src="${h.root}assets/${h.esc(s.portrait)}" alt="${h.esc(s.portraitAlt || 'J. Ledbetter')}" loading="lazy" width="900" height="1125"></figure>` : h.photo('', '', 'Portrait: you at the sharpening bench', 'portrait')}
    <div class="about-words">
    <p class="lead-dark">I'm J. Ledbetter, the cook behind ${h.esc(s.name)}, here in ${h.esc(s.city)}.</p>
    <p>Most of my day is spent at a cutting board, so I know what a kitchen knife goes through: hours of prep, hard boards, the odd trip through a dishwasher. I sharpen for an edge that holds up to that, not one that only looks good on the first tomato.</p>
    <p>Right now I do one thing, sharpening, and I take my time over it: by hand, on a guided system rather than a grinder. Every knife is checked before I start, and if it needs more than you asked for, I check with you before doing anything. Repairs and restoration will come later, once I can do them to the same standard.</p>
    <p>You can drop knives off with me outside ${h.esc(s.dropOffPlace)}, have me pick them up on a weekend if you're in ${h.esc(s.city)}, or mail them in from anywhere in the US.</p>
    <p class="fine">${h.esc(s.legalName)} is a registered ${h.esc(h.state)} limited liability company.</p>
    <p class="actions"><a class="btn" href="${h.bookHref}">Book sharpening</a></p>
    </div>
  </div>
</section>
<section class="band band-grey">
  <div class="wrap">
    <figure class="gs-fig">
      ${h.guidedSystem()}
      <figcaption>A guided system: the knife is clamped and the stone runs on a rod set to one angle, so the same angle meets the steel from heel to tip. A belt grinder is faster and takes that decision away from you.</figcaption>
    </figure>
  </div>
</section>`,
  },

  // ---------------------------------------------------------------- faq
  {
    slug: 'faq',
    title: 'Knife sharpening questions',
    description: (s) => `Answers about knife sharpening at ${s.name}: how often to sharpen, serrated and Japanese knives, turnaround, payment and more.`,
    head: (s, h) => `<script type="application/ld+json">${h.ld({
      '@context': 'https://schema.org',
      '@type': 'FAQPage',
      mainEntity: faqItems(s).map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })),
    })}</script>`,
    body: (s, h) => {
      const groups = faqGroups(s);
      // Answers are plain text so they can go straight into the FAQPage schema. One of
      // them ends with the email address, and a bare address on a page where every
      // other one is tappable is just a missing link, so linkify it on the way out.
      const withMail = (text) => (s.email ? text.split(h.esc(s.email)).join(h.contact.email) : text);
      const cols = faqColumns(groups);
      return `
<section class="page-head">
  <div class="wrap"><h1>Questions</h1><p class="lead">Prices, timing, what I take and how to pay. If yours isn't here, just ask.</p></div>
</section>
<section class="band">
  <div class="wrap ${cols.length > 1 ? 'faq-cols' : 'narrow'}">
    ${cols.map((col) => `<div class="faq-col">${col.map(([group, qa]) => `
    <h2 class="faq-group">${h.esc(group)}</h2>
    <div class="faq">
      ${qa.map(([q, a]) => `<details class="qa"><summary><h3>${h.esc(q)}</h3></summary><p>${withMail(h.esc(a))}</p></details>`).join('')}
    </div>`).join('')}</div>`).join('')}
  </div>
  <div class="wrap"><p class="gap">Something else? ${h.contact.email ? `Email ${h.contact.email}` : `<a href="${h.link('contact')}">Get in touch</a>`}.</p></div>
</section>`;
    },
  },

  // ---------------------------------------------------------------- contact
  {
    slug: 'contact',
    title: 'Contact',
    description: (s, h) => `Email ${s.name}, ask a question about knife sharpening, or find the drop-off spot in ${h.place}.`,
    body: (s, h) => `
<section class="page-head">
  <div class="wrap">
    <h1>Contact</h1>
    <p class="lead">Serving ${h.esc(s.serviceArea)}.</p>
  </div>
</section>
<section class="band">
  <div class="wrap two-col">
    <div>
      <h2>Get in touch</h2>
      ${contactLines(s, h)}
      ${locationCard(s, h)}
      ${s.email ? `
      <h2 class="gap">Ask a question</h2>
      <form class="quote" data-mailto="${h.esc(s.email)}" data-subject="Question" data-intro="Hello," data-kind="question" data-done="Sent. I reply within a day.">
        <div class="f"><label for="c-name">Name</label>
        <input type="text" id="c-name" name="name" autocomplete="name"></div>
        <div class="f"><label for="c-reach">Phone or email</label>
        <input type="text" id="c-reach" name="reach" required></div>
        <div class="f f-wide"><label for="c-question">Question</label>
        <textarea id="c-question" name="question" rows="4" required></textarea></div>
        <div class="od-trap" aria-hidden="true"><label for="c-website">Leave this empty</label><input type="text" id="c-website" name="website" tabindex="-1" autocomplete="off"></div>
        <button class="btn js-only" type="submit" hidden>Send question</button>
        ${s.bookingEndpoint ? '' : `<p class="small js-only" hidden>This opens your email app with your question filled in. Nothing is sent until you press send.</p>`}
        <p class="small no-js">Email me at <a href="mailto:${h.esc(s.email)}">${h.esc(s.email)}</a> and tell me what you'd like to know.</p>
        <p class="small quote-status" role="status" aria-live="polite"></p>
        <button class="btn btn-ghost quote-copy" type="button" hidden>Copy the details</button>
      </form>` : ''}
    </div>
    <div>
      <h2>Ready to send knives?</h2>
      <p>Drop off in ${h.esc(s.city)}, a weekend pickup, or mail them in from anywhere in the US.</p>
      <p class="actions"><a class="btn" href="${h.bookHref}">Book sharpening</a></p>
    </div>
  </div>
</section>`,
  },

  // ---------------------------------------------------------------- pay
  // A place to pay an invoice online, ready for the day there is a payment link. Until
  // "payUrl" is set it says plainly how to pay now; set, it becomes one button.
  {
    slug: 'pay',
    title: 'Pay an invoice',
    description: (s) => `Pay for knife sharpening from ${s.name}.`,
    body: (s, h) => `
<section class="page-head">
  <div class="wrap">
    <h1>Pay an invoice</h1>
    <p class="lead">For sharpening that's done. Your total and reference are in your booking confirmation.</p>
  </div>
</section>
<section class="band">
  <div class="wrap two-col">
    <div class="pay-card${s.payUrl ? '' : ' is-soon'}">
      <h2>${s.payUrl ? 'Pay online' : 'Online payment'}</h2>
      ${s.payUrl
        ? `<p>Put your booking reference (it starts SW-) in the note so I can match the payment.</p>
      <p class="actions"><a class="btn" href="${h.esc(s.payUrl)}">Pay online</a></p>`
        : `<p>Not set up yet. Until it is, pay in person, below.</p>
      <div class="pay-fields" aria-hidden="true"><span>Booking reference</span><span>Amount</span><span class="pay-btn">Pay</span></div>`}
    </div>
    <div>
      <h2>Pay in person</h2>
      <ul class="plain">
        <li>Drop-off: card or cash when you pick your knives up.</li>
        <li>Weekend pickup: card, or cash if we meet, when they come back.</li>
        <li>Mail-in: before you ship them, once I've confirmed the total by email.</li>
      </ul>
      <p class="small">Questions about a bill? <a href="${h.link('contact')}">Contact</a></p>
    </div>
  </div>
</section>`,
  },

  // ---------------------------------------------------------------- book
  {
    slug: 'book',
    // Spectral 400 is on this page's first screen — the figures beside the hero, over the
    // ruler, or against the rows — so it is preloaded rather than swapped in late.
    serif400: true,
    title: 'Book knife sharpening',
    description: (s) => `Book knife sharpening in ${s.city}: pick your knives, a time to drop off or a weekend pickup, or mail them in, and see the total with tax.`,
    order: true,
    body: (s, h) => `
<section class="page-head">
  <div class="wrap">
    <h1>Book sharpening</h1>
    <p class="lead">Add your knives, pick how and when to hand them over, and see the total before you book.</p>
  </div>
</section>
<section class="band">
  <div class="wrap">
    <div class="order" id="order" data-order="${h.esc(h.orderData())}">
      <div class="order-main">
        <p class="order-resumed" role="status" hidden><span data-started>This is the booking you started last time. Change anything you like, or <button type="button" class="link-btn" data-act="clear-resumed">start over</button>.</span><span data-sent hidden>You sent this booking on <b data-sent-day>a previous day</b>. No reply within a day? It may never have arrived: write to <a href="mailto:${h.esc(s.email)}">${h.esc(s.email)}</a>. Booking more knives? <button type="button" class="link-btn" data-act="clear-resumed">Start over</button>.</span></p>
        <h2 class="order-step"><span>1</span> Your knives</h2>
        <div class="order-rows" role="group" aria-label="Knives and extras">
          ${h.orderRows()}
        </div>
        <p class="small order-measure">Not sure of a length? Measure the edge heel to tip, or use the <a href="${h.link('sharpening')}">blade ruler on the prices page</a>.</p>
        <h2 class="order-step"><span>2</span> How and when</h2>
        <fieldset class="order-method">
          <legend class="spoken">How you'll hand them over</legend>
          <label id="drop-off"><input type="radio" name="method" value="drop-off" checked><span><b>Drop off</b><small>${h.esc(s.dropOffPlace.split(',')[0])}</small></span></label>
          <label id="pickup"><input type="radio" name="method" value="pickup"><span><b>Weekend pickup</b><small data-fee="pickup">${h.esc(s.city)} only. $${s.pickup.fee}, free for ${s.pickup.freeFromKnives}+ knives</small></span></label>
          <label id="mail-in"><input type="radio" name="method" value="mail-in"><span><b>Mail in</b><small data-fee="mail-in">From anywhere in the US</small></span></label>
        </fieldset>
        <fieldset class="order-when" data-show="drop-off pickup">
          <legend><span class="od-why" data-for="drop-off">Pick a drop-off time</span><span class="od-why" data-for="pickup">Pick a pickup window</span></legend>
          <div class="when-days" role="radiogroup" aria-label="Day"></div>
          <div class="when-times" role="radiogroup" aria-label="Time"></div>
          <p class="small when-note">None of these work? Pick the nearest one and say so in the notes.</p>
        </fieldset>
        <p class="when-mail small" data-show="mail-in">No time to pick. Once you book, ${s.shipTo ? `ship to <b>${h.esc(s.shipTo)}</b>` : `I send you the address to ship to`}, with the <a href="${h.link('print/mail-in-sheet')}">packing sheet</a> to put in the box.</p>
        <h2 class="order-step"><span>3</span> Your details</h2>
        <fieldset class="order-details">
          <legend class="spoken">Your details</legend>
          <div class="od-grid">
            <div><label for="od-name">Name</label><input type="text" id="od-name" name="name" autocomplete="name"></div>
            <div><label for="od-reach">Email or phone</label><input type="text" id="od-reach" name="reach" autocomplete="email" inputmode="email"></div>
            <div class="od-wide" data-show="pickup mail-in"><label for="od-address">Address <span class="od-why" data-for="pickup">to pick up from</span><span class="od-why" data-for="mail-in">for the return</span></label><input type="text" id="od-address" name="address" autocomplete="address-line1"></div>
            <div class="od-wide"><label for="od-notes">Anything I should know?</label><textarea id="od-notes" name="notes" rows="3" placeholder="A chip, a favorite knife, a finish you prefer"></textarea></div>
            <div class="od-trap" aria-hidden="true"><label for="od-website">Leave this empty</label><input type="text" id="od-website" name="website" tabindex="-1" autocomplete="off"></div>
          </div>
        </fieldset>
      </div>
      <p class="spoken" role="status" aria-live="polite" data-spoken></p>
      <aside class="order-side" id="order-summary" aria-label="Your booking">
        <h2>Your booking</h2>
        <div class="order-summary"><p class="order-empty">Add a knife to see your total.</p></div>
        <div class="order-actions">
          <a class="btn" data-act="book" href="#order">Book sharpening</a>
          <button class="btn btn-ghost" data-act="copy" type="button" data-fallback-only>Copy booking</button>
        </div>
        <p class="order-status small" role="status" aria-live="polite"></p>
        <div class="order-done" hidden tabindex="-1"></div>
        <p class="order-next">${s.bookingEndpoint ? `You get a confirmation by email. ` : `This opens your email app with the booking filled in; it's booked once I reply, within a day. `}You pay when your knives are ready${s.payUrl ? ', in person or online' : ', by card or cash'} &mdash; for mail-in, before you ship them. Repairs beyond sharpening are agreed with you first.</p>
        <button class="link-btn" data-act="clear" type="button">Start over</button>
        <p class="remind order-remind" hidden data-after-send><button class="link-btn" type="button" data-remind="90">Remind me in 3 months</button></p>
      </aside>
    </div>
    <div class="order-bar" hidden><span class="ob-text" aria-live="polite"></span><a class="btn" href="#order-summary">Review booking</a></div>
    <noscript><p>Booking needs JavaScript. Prices are on the <a href="${h.link('sharpening')}">prices page</a>; email ${h.contact.email || `<a href="${h.link('contact')}">me</a>`} to book.</p></noscript>
  </div>
</section>
<section class="band band-grey">
  <div class="wrap two-col">
    ${locationCard(s, h)}
    <div>
      <h2>Good to know</h2>
      <ul class="plain">
        <li>Weekend pickup is for ${h.esc(s.pickup.area)}: ${pickupFee(s)}.</li>
        <li>Mail-in works from anywhere in the US, minimum ${s.mailIn.minimumKnives} knives.</li>
        <li>If I damage a knife, I repair or replace it, up to $${s.liabilityCapPerItem} an item unless a higher value is agreed in writing first. <a href="${h.link('terms')}">Terms of service</a></li>
      </ul>
    </div>
  </div>
</section>`,
  },

  // ---------------------------------------------------------------- business
  {
    slug: 'business',
    quote: true,
    title: (s) => `Knife sharpening for ${s.city} restaurants`,
    description: (s) => `Regular knife sharpening for ${s.city} restaurants, caterers, butchers and kitchens. Scheduled pickup, volume pricing and monthly invoices.`,
    body: (s, h) => `
<section class="page-head hero">
  <!-- The kitchen sheet's QR code lands here, so for a chef this page is the front
       door and deserves the same opening as the home page rather than a column of
       type beside an empty half. -->
  <div class="wrap hero-grid">
    <div class="hero-copy">
      <h1>For restaurants</h1>
      <p class="lead">Dull knives slow the line, bruise your product, and slip more than sharp ones. I keep your rotation sharp on a schedule you set &mdash; collect and return the same day, bill once a month &mdash; so nobody on the crew ever reaches for a bad blade.</p>
      <p class="actions"><a class="btn" href="#quote">Ask for a quote</a></p>
    </div>
    ${h.heroKnife(11)}
  </div>
</section>
<section class="band band-grey">
  <div class="wrap">
    <h2>Why a kitchen keeps me on a schedule</h2>
    <div class="three-col">
      <div><h3>Never a dull line</h3><p>Same-day swap, so service never waits on a blade. Your sharp knives go back the same round I pick the dull ones up.</p></div>
      <div><h3>Less on the floor</h3><p>A clean edge means better yield and cleaner plates &mdash; thin, even cuts instead of crushed herbs and torn fish.</p></div>
      <div><h3>Safer on the board</h3><p>A dull knife has to be forced, and a forced knife skids. A sharp one goes where the cook points it. Fewer slips, fewer line cuts.</p></div>
    </div>
  </div>
</section>
<section class="band">
  <div class="wrap">
    <h2>How it works</h2>
    <ol class="steps steps-row">
        <li><strong>Tell me about your kitchen.</strong> How many knives, what kinds, and how often they need sharpening.</li>
        <li><strong>Get a quote.</strong> The estimate below prices a round at my published rates; I'll reply confirming a price for your volume and a pickup schedule.</li>
        <li><strong>Swap on schedule.</strong> I collect and return on the same day each round, so the line is never short.</li>
        <li><strong>One invoice a month.</strong> Itemized by round, paid by card or bank transfer.</li>
    </ol>
    <p class="small">Single knives: <a href="${h.link('sharpening')}">See prices</a>.</p>
  </div>
</section>
<section class="band band-grey" id="quote">
  <div class="wrap">
      <h2>Ask for a quote</h2>
      <div class="quote-split">
      ${h.estimator()}
      ${s.email ? `
      <form class="quote" data-mailto="${h.esc(s.email)}" data-subject="Sharpening quote" data-intro="Hello, I\u2019d like a quote for my kitchen:" data-kind="quote" data-done="Sent. I reply with a quote within a day.">
        <div class="f"><label for="q-business">Business name</label>
        <input type="text" id="q-business" name="business" autocomplete="organization" required></div>
        <div class="f"><label for="q-name">Your name</label>
        <input type="text" id="q-name" name="name" autocomplete="name" data-email-label="Name"></div>
        <div class="f"><label for="q-contact">Phone or email</label>
        <input type="text" id="q-contact" name="contact" required></div>
        <div class="f"><label for="q-knives">About how many knives?</label>
        <input type="text" id="q-knives" name="knives" inputmode="numeric"></div>
        <div class="f"><label for="q-often">How often?</label>
        <select id="q-often" name="often">
          <option value="">Choose one</option>
          <option>Every week</option>
          <option>Every two weeks</option>
          <option>Every month</option>
          <option>Just once for now</option>
        </select></div>
        <div class="f f-wide"><label for="q-notes">Anything else</label>
        <textarea id="q-notes" name="notes" rows="4"></textarea></div>
        <div class="od-trap" aria-hidden="true"><label for="q-website">Leave this empty</label><input type="text" id="q-website" name="website" tabindex="-1" autocomplete="off"></div>
        <button class="btn js-only" type="submit" hidden>Ask for a quote</button>
        ${s.bookingEndpoint ? '' : `<p class="small js-only" hidden>This opens your email app with the details filled in. Nothing is sent until you press send.</p>`}
        <p class="small no-js">Email me at <a href="mailto:${h.esc(s.email)}">${h.esc(s.email)}</a> with how many knives you have and how often, and I'll send a quote.</p>
        <p class="small quote-status" role="status" aria-live="polite"></p>
        <button class="btn btn-ghost quote-copy" type="button" hidden>Copy the details</button>
      </form>` : `<p><a href="${h.link('contact')}">Get in touch</a> for a quote.</p>`}
      </div>
  </div>
</section>`,
  },

  // ---------------------------------------------------------------- care
  {
    slug: 'care',
    title: 'Knife care: keep kitchen knives sharp longer',
    description: 'How to keep kitchen knives sharp longer: honing, cutting boards, washing, storage, and how to tell when a knife needs sharpening.',
    body: (s, h) => `
<section class="page-head">
  <div class="wrap">
    <h1>Knife care</h1>
    <p class="lead">A sharp edge lasts much longer with a few habits. None of them take more than a minute.</p>
  </div>
</section>
<section class="band band-grey care-short">
  <div class="wrap">
    <h2>The short version</h2>
    <ol class="short-list">
      <li><span><a href="#boards">Cut on wood or plastic</a>, never glass, stone or a plate.</span></li>
      <li><span><a href="#washing">Wash by hand and dry it right away.</a> No dishwasher, no soaking.</span></li>
      <li><span><a href="#storage">Store it in a block, on a strip, or in a guard.</a></span></li>
      <li><span><a href="#honing">Hone it often;</a> <a href="#how-often">sharpen it</a> two to four times a year.</span></li>
    </ol>
  </div>
</section>
<section class="band">
  <div class="wrap prose care-split">
    <div class="care-pair">
    <div class="care-item">
    <h2 id="dull">How to tell a knife is dull</h2>
    <p>Try slicing a ripe tomato with no downward pressure. A sharp knife bites into the skin right away. A dull one slides, then squashes. Another test: hold a sheet of printer paper by one corner and slice down through it. A sharp edge cuts cleanly; a dull one tears or snags.</p>
    </div>
    <div class="care-item">
    <h2 id="honing">Honing is not sharpening</h2>
    <p>With use, the very edge of a knife bends over slightly. A honing rod pushes it back into line. Hone often, before each cooking session if you like: a few light strokes per side, at the same angle as the edge, from heel to tip.</p>
    </div>
    </div>
    <figure class="edge-fig">
      <div class="ef-pair">
        <div class="ef-panel">
          <svg viewBox="0 70 300 218" role="img" aria-labelledby="ef-a-t">
            <title id="ef-a-t">A knife edge seen end-on, with the very tip bent over to one side</title>
            <g class="ef-blade">
              <path d="M105,100 L105,156 L141,255 Q144,261 150,263" />
              <path d="M105,100 L195,100 L195,156 L159,255 Q156,263 168,268 L177,276" />
            </g>
            <path class="ef-roll" d="M150,263 Q159,276 177,276" />
            <text class="ef-t" x="150" y="90" text-anchor="middle">Spine</text>
          </svg>
          <p class="ef-cap"><strong>Edge rolled over</strong> Feels dull, still has metal to work with</p>
        </div>
        <div class="ef-panel">
          <svg viewBox="0 70 300 218" role="img" aria-labelledby="ef-b-t">
            <title id="ef-b-t">The same edge after honing, running straight to a point</title>
            <g class="ef-blade">
              <path d="M105,100 L105,156 L150,278" />
              <path d="M105,100 L195,100 L195,156 L150,278" />
            </g>
            <path class="ef-angle" d="M150,278 L150,195" />
            <path class="ef-arc" d="M150,218 A60,60 0 0 1 171,221" />
            <text class="ef-t" x="186" y="228">15 to 20&#176;</text>
          </svg>
          <p class="ef-cap"><strong>Straight again</strong> After honing, or a new edge if worn</p>
        </div>
      </div>
      <figcaption id="edge-fig-cap">A knife edge seen end-on. Use bends the thin edge over; honing pushes it back into line. Most Western kitchen knives are sharpened at about 15 to 20 degrees each side.</figcaption>
    </figure>
    <p class="care-after">When honing stops bringing the edge back, the knife needs sharpening. That removes a little steel to make a new edge.</p>

    <h2 id="methods" class="care-head">What sharpening actually is</h2>
    <div class="care-pair care-flow">
    <div class="care-item">
    <p>Every way of sharpening a knife does the same thing: takes steel off until two surfaces
    meet in a clean line. They differ in how much steel comes off, how hot the edge gets, and
    who decides the angle.</p>
    <p>A pull-through sharpener scrapes the edge between two hard wheels set at a fixed angle.
    It takes seconds and it cuts again afterwards. It also takes a lot of steel for the work it
    does, leaves a rough edge, and puts the slot's angle on your knife whatever angle the knife
    was ground at.</p>
    </div>
    <div class="care-item">
    <p>A belt grinder is fast and makes a very sharp edge in practiced hands. It removes more
    steel than a stone does, and a belt moving quickly makes heat, which a thin tip has nowhere
    to lose.</p>
    <p>A stone, or a stone held at a set angle on a guided system, is the slow one. It takes the
    least steel off, it stays cool, and the angle is the one you choose rather than the one the
    tool was built around. That is what I use, and it is most of why a knife costs more than a
    few dollars to sharpen here.</p>
    </div>
    </div>

    <div class="care-pair">
    <div class="care-item">
    <h2 id="boards">Cut on wood or plastic</h2>
    <p>Wood and plastic boards give a little under the edge. Glass, stone, slate, marble and plates don't, and they dull a knife in a few cuts. Scrape food off the board with the spine, not the edge.</p>
    </div>
    <div class="care-item">
    <h2 id="washing">Wash by hand, dry right away</h2>
    <p>Dishwashers knock knives against other things and the heat and detergent are hard on handles. Wash by hand with soap, rinse, and dry right away. Never leave knives soaking in a sink: under the suds you can't see them, and neither can the next person to reach in.</p>
    </div>
    <div class="care-item">
    <h2 id="storage">Store the edge safely</h2>
    <p>A block, a magnetic strip, or a guard on each blade. Loose in a drawer, edges chip against each other and against your fingers.</p>
    </div>
    <div class="care-item">
    <h2 id="carbon">Carbon steel knives</h2>
    <p>Carbon steel rusts if left wet. Dry it as soon as you're done and wipe on a thin film of food-safe oil now and then. A gray or blue patina is normal and protects the blade.</p>
    </div>
    <div class="care-item">
    <h2 id="how-often">How often to sharpen</h2>
    <p>For most home cooks, two to four times a year, with regular honing in between. Professional kitchens need it far more often.</p>
    <p class="remind" hidden><button class="btn btn-ghost" type="button" data-remind="90">Remind me in 3 months</button> <span class="small">Adds a reminder to your phone's calendar.</span></p>
    </div>
    </div>
    ${ctaRow(h)}
  </div>
</section>`,
  },

  // ---------------------------------------------------------------- work (appears once data/work.json has photos)
  {
    slug: 'work',
    title: 'Recent work',
    description: (s, h) => `Before and after photos of knives sharpened by ${s.name} in ${h.place}.`,
    when: (s, work) => work.length > 0,
    body: (s, h) => `
<section class="page-head">
  <div class="wrap">
    <h1>Recent work</h1>
    <p class="lead">Knives I've sharpened, before and after.</p>
  </div>
</section>
<section class="band">
  <div class="wrap">
    <div class="gallery">
      ${h.work.map((w) => `
      <figure>
        <a href="${h.root}assets/work/${h.esc(w.image)}"><img src="${h.root}assets/work/${h.esc(w.image)}" alt="${h.esc(w.alt || w.caption)}" loading="lazy"></a>
        <figcaption>${h.esc(w.caption)}</figcaption>
      </figure>`).join('')}
    </div>
    ${ctaRow(h)}
  </div>
</section>`,
  },

  // ---------------------------------------------------------------- review link (QR codes on cards point here)
  {
    slug: 'review',
    title: 'Leave a review',
    description: (s) => `Leave a review for ${s.name}.`,
    noindex: true,
    redirect: (s) => s.googleReviewUrl || null,
    when: () => true,
    body: (s, h) => `
<section class="page-head">
  <div class="wrap">
    <h1>Thanks for coming in.</h1>
    ${s.googleReviewUrl
      ? `<p class="lead">Taking you to the review page. <a href="${h.esc(s.googleReviewUrl)}">Tap here if nothing happens</a>.</p>`
      : `<p class="lead">There's nowhere public to leave a review yet. If the edge is right, telling me directly is the next best thing — and telling someone who cooks is better still.</p>`}
  </div>
</section>
${s.googleReviewUrl ? '' : `
<section class="band">
  <div class="wrap narrow">
    <h2>Three things you can do</h2>
    <ol class="rev-do">
      <li>
        <strong>Tell me how it cut.</strong>
        <p>A couple of lines is plenty: what you had sharpened and how it went. It is the only way I find out whether the edge held, and with your say-so I'd quote you once there's somewhere to put it.</p>
        <p><a class="btn" href="mailto:${h.esc(s.email)}?subject=${encodeURIComponent('How the knives turned out')}&amp;body=${encodeURIComponent('What I had sharpened:\n\nHow it cut:\n\nAnything that could be better:\n')}">Write me two lines</a></p>
      </li>
      <li>
        <strong>Keep the edge you paid for.</strong>
        <p>Most of what dulls a knife happens between sharpenings — the board, the sink, the drawer.</p>
        <p><a href="${h.link('care')}">Knife care</a></p>
      </li>
      <li>
        <strong>Catch it before it goes dull again.</strong>
        <p class="remind" hidden><button class="btn btn-ghost" type="button" data-remind="90">Remind me in 3 months</button> <span class="small">Adds a reminder to your phone's calendar. Nothing is sent anywhere.</span></p>
        <p class="remind-fallback">Most home kitchens are ready again in three or four months.</p>
      </li>
    </ol>
  </div>
</section>`}`,
  },

  // ---------------------------------------------------------------- accessibility
  {
    slug: 'accessibility',
    title: 'Accessibility',
    description: (s) => `Accessibility statement for the ${s.name} website.`,
    body: (s, h) => `
<section class="page-head"><div class="wrap"><h1>Accessibility</h1><p class="lead">How this site is built to be usable, and how to tell me if something gets in your way.</p></div></section>
<section class="band">
  <div class="wrap narrow prose">
    <p>This site aims to meet the Web Content Accessibility Guidelines (WCAG) 2.2 at level AA. Rather than leave that as a claim, here is what is actually tested, every time anything on the site changes.</p>
    <h2>What gets checked</h2>
    <ul>
      <li>Every page is run through axe, an accessibility testing tool, at phone width and at laptop width.</li>
      <li>Text enlarges to 200% with nothing cut off, overlapped or pushed off the side.</li>
      <li>Everything can be reached and used with a keyboard alone, and the thing you are on is always visibly outlined.</li>
      <li>Every page still works with JavaScript switched off, and on a browser too old to run it: anything that needs scripting is hidden until the page has checked it can run, with a plain alternative in its place.</li>
      <li>Nothing relies on color alone to make its point, and text meets the contrast levels the guidelines set.</li>
      <li>The order builder says its running total out loud as you change it, so the figure that matters isn't something you have to go and look for.</li>
      <li>If your system is set to ask for more contrast, the grays used for secondary text darken to meet the guidelines\u2019 strictest level rather than their minimum.</li>
    </ul>
    <h2>What that doesn't cover</h2>
    <p>Automated testing catches a fraction of what matters. It can tell you a button has a name; it can't tell you the name makes sense. The site hasn't been tested by someone who uses a screen reader daily, and that is the gap I'd most like to close.</p>
    <p>If something here is hard to use, or you'd rather book another way, write to ${h.contact.email || 'me through the contact page'} and tell me what got in your way. Booking by email always works.</p>
  </div>
</section>`,
  },

  // ---------------------------------------------------------------- terms
  {
    slug: 'terms',
    title: 'Terms of service',
    description: (s) => `Terms of service for knife sharpening by ${s.legalName}.`,
    body: (s, h) => `
<section class="page-head"><div class="wrap"><h1>Terms of service</h1><p class="lead">The plain terms for leaving a knife with me to sharpen.</p></div></section>
<section class="band">
  <div class="wrap narrow prose">
    <p>These terms apply to every knife or tool left with ${h.esc(s.legalName)} (“${h.esc(s.name)}”) for sharpening, whether it's dropped off, collected on a weekend pickup, or mailed in.</p>
    <h2>Inspection</h2>
    <p>Every item is inspected before work starts. Existing damage, such as chips, cracks, bends, rust or loose handles, is noted. If an item needs more work than was booked, you are contacted first and nothing extra is done or charged without your approval.</p>
    <h2>The work</h2>
    <p>Sharpening removes a small amount of steel. Very old, thin or previously damaged blades can chip or crack during normal sharpening. ${h.esc(s.name)} may decline any item it judges unsafe or unsuitable to sharpen. Nothing is decided about a declined item without contacting you first.</p>
    <h2>Liability</h2>
    <p>${h.esc(s.name)} takes care with every item. If an item is damaged through the fault of ${h.esc(s.name)}, that liability is limited to the cost of repair or a replacement of similar make and condition, up to $${s.liabilityCapPerItem} per item, unless a higher value was declared and accepted in writing before work started. ${h.esc(s.name)} is not responsible for damage existing before drop-off, or for sentimental value.</p>
    <h2>Mail-in orders</h2>
    <p>You are responsible for packing and insuring knives sent in. Return shipping is by insured USPS Priority Mail. Mail-in is available from anywhere in the US.</p>
    <h2>Weekend pickup</h2>
    <p>Pickup is available for ${h.esc(s.pickup.area)} only. Pickups and returns happen on ${h.esc(s.pickup.days)} only. Knives left in a mailbox or mail room for collection are your responsibility until they are collected, and are returned to the same place at your risk unless you ask for an in-person handover.</p>
    <h2>Payment</h2>
    <p>Drop-off orders are paid when you pick them up. Weekend pickup orders are paid when the knives are returned. Mail-in orders are paid before you ship the knives, once the final total is confirmed. Prices are shown before sales tax, which is added at payment.</p>
    <h2>Redo guarantee</h2>
    <p>If you're not satisfied with an edge, return the item within ${s.retouchDays} days of getting it back for a free redo. ${redoMailIn(s, true)} Refunds are given only for work that wasn't done.</p>
    <h2>Unclaimed items</h2>
    <p>If finished work isn't picked up within 60 days, ${h.esc(s.name)} will contact you at least twice using the details you gave. Items unclaimed 90 days after completion may be disposed of or sold to cover the cost of the work.</p>
    <h2>Contact</h2>
    <p>Questions about these terms: ${h.contact.email || 'see the contact page'}.</p>
  </div>
</section>`,
  },

  // ---------------------------------------------------------------- privacy
  {
    slug: 'privacy',
    title: 'Privacy',
    description: (s) => `How ${s.legalName} handles your personal information.`,
    body: (s, h) => `
<section class="page-head"><div class="wrap"><h1>Privacy</h1><p class="lead">What I collect to do the work, and nothing more.</p></div></section>
<section class="band">
  <div class="wrap narrow prose">
    <h2>What I collect</h2>
    <p>Your name, and a phone number or email so I can tell you when your knives are ready. For a weekend pickup or a mail-in booking, the address to pick up from or return to. Whatever you choose to put in the times and notes boxes when you send an order, which comes to me in your own email. Nothing else.</p>
    <h2>How it's used</h2>
    <p>Only to do the work you asked for and to contact you about it. I don't sell or share your information, and I don't send marketing messages unless you ask for them.</p>
    <h2>Payments</h2>
    <p>Card payments are handled by a payment processor. I never see or store your full card number.</p>
    <h2>This website</h2>
    <p>This site doesn't use advertising trackers or set cookies. The booking form on the Book page, and the Add to booking button beside the ruler, remember what you added, how you chose to hand the knives over, and the day you sent the order, all on your own phone or computer, so you don't lose them if you leave the page. The name, contact and notes boxes are not kept. Nothing you type there reaches me until you send the email yourself.</p>
    <h2>Your information</h2>
    <p>To see, correct or delete what I hold about you, contact ${h.contact.email || 'me through the contact page'}.</p>
  </div>
</section>`,
  },

  // ---------------------------------------------------------------- printables (not linked in the menu, not indexed)
  {
    slug: 'print/mail-in-sheet',
    title: 'Mail-in packing sheet',
    print: true,
    hint: 'Print on plain Letter paper and put it in the box with your knives.',
    pageCss: `@page { size: letter; margin: 0; }
.head { display: flex; justify-content: space-between; align-items: flex-end; border-bottom: 2pt solid #000; padding-bottom: 0.15in; }
.head img { height: 0.55in; width: auto; }
.sheet-title { font: 300 26pt/1 'Spectral', Georgia, serif; margin: 0.22in 0 0.07in; }
h2:not(.sheet-title) { font: 600 10.5pt/1.2 'Hanken Grotesk', sans-serif; margin: 0.17in 0 0.07in; }
.grid { display: grid; grid-template-columns: 1fr 1fr; gap: 0.12in 0.35in; }
.grid .full { grid-column: 1 / -1; }
ol { margin: 0; padding-left: 0.25in; } li { margin-bottom: 0.035in; }
.box { border: 1.5pt solid #000; padding: 0.13in 0.18in; margin-top: 0.18in; }
.notes { height: 0.5in; border: 1pt solid #000; }
.mi-value { display: block; margin-top: 0.08in; color: #333; }
.foot { position: absolute; left: 0.5in; right: 0.5in; bottom: 0.3in; font-size: 8.5pt; display: flex; justify-content: space-between; }`,
    body: (s, h) => `
<div class="sheet">
  <div class="head"><img src="${h.root}assets/logo-on-white.svg" alt="${h.esc(s.name)}"><span>Knife sharpening, ${h.esc(h.place)}</span></div>
  <h2 class="sheet-title">Mail-in packing sheet</h2>
  <p>Fill this in and put it inside the box, on top of the knives.</p>
  <h2>About you</h2>
  <div class="grid">
    <div><div class="line"></div><span class="label">Name</span></div>
    <div><div class="line"></div><span class="label">Date you booked</span></div>
    <div><div class="line"></div><span class="label">Phone</span></div>
    <div><div class="line"></div><span class="label">Email</span></div>
    <div class="full"><div class="line"></div><span class="label">Return address</span></div>
    <div class="full"><div class="line"></div><span class="label">City, state, ZIP</span></div>
    <div><div class="line"></div><span class="label">Number of knives in this box</span></div>
    <div><div class="line"></div><span class="label">Serrated knives / scissors (count)</span></div>
  </div>
  <h2>Anything I should know?</h2>
  <div class="notes"></div>
  <span class="label">Chips, a sentimental knife, a finish you prefer</span>
  <h2>Before you seal the box</h2>
  <ol>
    <li>Wash and dry each knife. They will be in the box for several days.</li>
    <li>Fold cardboard over every edge and tape it shut, or use the knife's sheath.</li>
    <li>Tape the knives together or to a piece of cardboard so they can't slide.</li>
    <li>Fill the gaps with paper or bubble wrap. Shake the box: nothing should move.</li>
    <li>Put this sheet on top, inside the box.</li>
  </ol>
  <div class="box">
    <strong>Ship to:</strong> ${s.shipTo ? h.esc(s.shipTo) : 'the address I sent you when I confirmed your booking.'}
    Keep your tracking number. Your knives come back by insured USPS Priority Mail.
    <span class="mi-value"><b>Please don't send:</b> ${h.esc(s.notTaken.map((t) => t.replace(/\s*\(ask first\)/, '').replace(/, for now$/, '')).join('; ').toLowerCase())}. If one turns up I'll sharpen the rest and write to you about it.</span>
    <span class="mi-value">Worth more than $${s.liabilityCapPerItem}? Tell me before you send it, so the value goes in writing. Without that the terms cover up to $${s.liabilityCapPerItem} an item.</span>
  </div>
  <div class="foot"><span>${h.esc(s.legalName)}</span><span>${h.esc(s.email)}${s.phone ? ' · ' + h.esc(s.phone) : ''}</span><span>${h.esc(h.host)}</span></div>
</div>`,
  },

  {
    // A paper ruler, because the one on the website only helps someone holding a phone
    // next to the knife. Landscape, because the $14/$18 line falls at 9 inches and a
    // portrait sheet cannot hold a 9 inch scale once the heading and the bands are on
    // it. Everything is in inches, so the sheet is exact when it prints at 100%.
    slug: 'print/blade-ruler',
    title: 'Blade ruler',
    print: true,
    hint: 'A paper ruler for measuring a blade, with the prices marked against it. Print at actual size (100%), not "fit to page" — there is a check square on the sheet.',
    pageCss: `@page { size: letter landscape; margin: 0; }
.sheet { width: 11in; height: 8.5in; padding: 0.5in; box-sizing: border-box; }
.br-head { display: flex; justify-content: space-between; align-items: flex-end; border-bottom: 1.5pt solid #000; padding-bottom: 0.12in; }
.br-head img { height: 0.5in; width: auto; }
.br-head span { font-size: 9.5pt; text-align: right; line-height: 1.5; }
.br-title { font: 300 28pt/1 'Spectral', Georgia, serif; margin: 0.2in 0 0.06in; }
.br-lead { font-size: 11pt; line-height: 1.45; margin: 0; max-width: 6.6in; }
.br-scale { position: relative; width: 10in; height: 1.85in; margin: 0.2in 0 0; transform: translateX(0.14in); }
.br-band { position: absolute; top: 0; height: 0.8in; border-left: 1.5pt solid #000; padding: 0 0 0 0.1in; box-sizing: border-box; }
.br-band b { display: block; font: 400 19pt/1 'Spectral', Georgia, serif; }
.br-band span { font-size: 9.5pt; line-height: 1.3; display: block; margin-top: 0.03in; }
.br-band.is-open b::after { content: ' \\2192'; }
/* The rule is exactly 0 to 9 in, and its frame is drawn 0.14in wider at each end: a numeral
   centred under the first or last tick then sits inside the frame instead of across it. */
.br-rule { position: absolute; left: 0; top: 0.9in; width: 9in; height: 0.95in; }
.br-rule::before { content: ''; position: absolute; top: 0; bottom: 0; left: -0.14in; right: -0.14in; border: 1pt dashed #777; box-sizing: border-box; }
.br-tick { position: absolute; top: 0; width: 0; border-left: 0.75pt solid #000; }
.br-num { position: absolute; top: 0.62in; font-size: 10pt; font-style: normal; line-height: 1; transform: translateX(-50%); }
.br-rule2 .br-num { top: 0.54in; }
.br-legend { display: flex; gap: 0.25in; font-size: 9.5pt; line-height: 1.35; margin-top: 0.1in; border-top: 0.75pt solid #bbb; padding-top: 0.08in; }
/* The legend runs one entry per price band, so a fourth band makes it taller and the cut-out
   strip below walks into the footer. Close the sheet up a little when the list grows. */
.br.is-tight .br-title { font-size: 25pt; margin: 0.14in 0 0.05in; }
.br.is-tight .br-scale { margin-top: 0.14in; }
.br.is-tight .br-legend { font-size: 9pt; margin-top: 0.07in; padding-top: 0.06in; }
.br-legend span { flex: 1 1 0; }
.br-legend b { font-weight: 600; }
.br-bottom { display: flex; gap: 0.4in; align-items: flex-start; margin-top: 0.16in; }
.br-bottom p { margin: 0 0 0.1in; font-size: 10pt; line-height: 1.45; max-width: 3.6in; }
.br-check { width: 1in; height: 1in; border: 1pt solid #000; box-sizing: border-box; flex: 0 0 auto; }
.br-checkcap { font-size: 9pt; line-height: 1.35; width: 1.5in; flex: 0 0 auto; }
.br-foot { position: absolute; left: 0.5in; right: 0.5in; bottom: 0.3in; border-top: 1pt solid #000; padding-top: 0.1in; display: flex; justify-content: space-between; font-size: 9pt; }
/* An 11in sheet is 1056px on screen, so on a phone the preview would scroll sideways.
   Printing is unaffected: this only applies to screens. */
.br-cut { margin-top: 0.16in; border-top: 1pt dashed #777; padding-top: 0.1in; }
.br-cutlabel { font-size: 8.5pt; color: #444; display: block; margin-bottom: 0.08in; }
.br-strip { position: relative; width: 9.6in; height: 1.05in; transform: translateX(0.14in); }
.br-mark { position: absolute; top: 0; transform: translateX(-50%); font: 400 13pt 'Spectral', Georgia, serif; }
.br-mark.is-end { transform: translateX(-100%); }
.br-rule2 { top: 0.26in; height: 0.78in; }
.br-rule2::before { border-style: solid; border-color: #000; }
.br-strip-id { position: absolute; left: -0.14in; top: 0.06in; font-size: 8pt; color: #333; white-space: nowrap; }
@media screen and (max-width: 860px) { .sheet.br { zoom: 0.34; } }`,
    body: (s, h) => {
      // The scale runs to the last boundary, 9in, and the top band hangs off the end
      // with an arrow: "over 9 in" has no right-hand edge to draw. Examples go in a
      // legend under the rule, because the last band is far too narrow to hold them.
      const MAX = 9;
      let ticks = '';
      for (let q = 0; q <= MAX * 4; q++) {
        const inch = q / 4;
        const hgt = q % 4 === 0 ? 0.4 : q % 2 === 0 ? 0.26 : 0.15;
        ticks += `<i class="br-tick" style="left:${inch}in;height:${hgt}in"></i>`;
        if (q % 4 === 0) ticks += `<i class="br-num" style="left:${inch}in">${inch}</i>`;
      }
      let from = 0;
      const bands = s.lengthBands.map((b, i) => {
        const left = from, last = i === s.lengthBands.length - 1;
        const right = last ? MAX + 1 : Math.min(b.to, MAX);
        from = b.to;
        return `<div class="br-band${last ? ' is-open' : ''}" style="left:${left}in;width:${right - left}in">
          <b>$${b.price}</b><span>${h.esc(b.label)}</span>
        </div>`;
      }).join('');
      const legend = s.lengthBands.map((b) => `<span><b>$${b.price}</b> ${h.esc(b.examples)}</span>`).join('');
      // The same prices again on the cut-out strip, each sitting over the middle of its
      // own run of inches so the strip reads on its own once it leaves the sheet.
      let m0 = 0;
      const marks = s.lengthBands.map((b, i) => {
        const last = i === s.lengthBands.length - 1;
        const left = m0, right = last ? MAX : Math.min(b.to, MAX);
        m0 = b.to;
        // The open band has no width to sit in the middle of, so it tucks inside the
        // right-hand end of the rule instead of straddling it.
        return `<span class="br-mark${last ? ' is-end' : ''}" style="left:${last ? MAX : (left + right) / 2}in">$${b.price}${last ? '+' : ''}</span>`;
      }).join('');
      return `<div class="sheet br${s.lengthBands.length > 3 ? ' is-tight' : ''}">
  <div class="br-head"><img src="${h.root}assets/logo-on-white.svg" alt="${h.esc(s.name)}"><span>Knife sharpening, ${h.esc(h.place)}<br>${h.esc(h.host)}</span></div>
  <p class="br-title">Blade ruler</p>
  <p class="br-lead">Lay the blade along the strip with the heel at 0 and read the price above the tip. Measure the blade only, not the handle.</p>
  <div class="br-scale">
    ${bands}
    <div class="br-rule">${ticks}</div>
  </div>
  <div class="br-legend">${legend}</div>
  <div class="br-bottom">
    <div>
      <p><b>Print at actual size.</b> Choose 100% or "actual size", not "fit to page", or every measurement on this sheet will be wrong.</p>
      <p>Close to a line? Book anyway and I'll confirm the price when I see the knife.</p>
    </div>
    <div class="br-check"></div>
    <div class="br-checkcap">This square is one inch on each side. If yours isn't, the page printed at the wrong size.</div>
  </div>
  <div class="br-cut">
    <span class="br-cutlabel">Cut along this line and keep the strip in a drawer</span>
    <div class="br-strip">
      ${marks}
      <div class="br-rule br-rule2">${ticks}</div>
      <span class="br-strip-id">${h.esc(h.host)}</span>
    </div>
  </div>
  <div class="br-foot"><span>${h.esc(s.legalName)}</span><span>${h.esc(s.email)}</span><span>${h.esc(h.host)}/sharpening</span></div>
</div>`;
    },
  },

  {
    slug: 'print/knife-tags',
    title: 'Knife intake tags',
    print: true,
    hint: 'Print on card stock, cut along the dashed lines, punch the circle, and tie a tag to each knife. Circle how it goes back — D drop-off, P pickup, M mail-in — the same letters the intake log uses. The date in matters: the free redo runs from the day the knife goes back, and the log sheet wants the same two dates.',
    pageCss: `@page { size: letter; margin: 0; }
.sheet { padding: 0.5in 0.55in; display: grid; grid-template-columns: repeat(2, 3.7in); grid-template-rows: repeat(4, 2.5in); }
.tag { border: 1px dashed #777; padding: 0.16in 0.2in 0.16in 0.55in; position: relative; font-size: 8.5pt; }
.hole { position: absolute; left: 0.18in; top: 50%; width: 0.2in; height: 0.2in; margin-top: -0.1in; border: 1pt solid #000; border-radius: 50%; }
.tag-head { display: flex; justify-content: space-between; align-items: baseline; margin-bottom: 0.04in; }
.tag-head .serif { font-size: 12pt; }
/* How it goes back, circled: the same D / P / M the intake log uses. Finishing a knife and
   not knowing whether it waits on a shelf or goes in a box is a question the tag can answer. */
.tag-head .how b { display: inline-block; width: 0.17in; height: 0.17in; line-height: 0.17in; text-align: center; border: 0.75pt solid #000; border-radius: 50%; font-weight: 500; }
.row { display: flex; gap: 0.15in; }
.f { flex: 1; }
.f .line { height: 0.27in; }
.checks { display: flex; gap: 0.18in; margin-top: 0.1in; }
.checks span::before { content: ''; display: inline-block; width: 0.11in; height: 0.11in; border: 1pt solid #000; margin-right: 0.05in; vertical-align: -1px; }`,
    body: (s, h) => {
      const tag = `<div class="tag"><span class="hole"></span>
        <div class="tag-head"><span class="serif">${h.esc(s.name)}</span><span class="how">How <b>D</b> &middot; <b>P</b> &middot; <b>M</b> &nbsp; No. ______</span></div>
        <div class="row"><div class="f"><div class="line"></div><span class="label">Name</span></div><div class="f"><div class="line"></div><span class="label">Phone or email</span></div></div>
        <div class="row"><div class="f"><div class="line"></div><span class="label">Knife (type, length)</span></div><div class="f" style="flex:.55"><div class="line"></div><span class="label">Price</span></div></div>
        <div class="row"><div class="f"><div class="line"></div><span class="label">Condition at intake</span></div><div class="f" style="flex:.45"><div class="line"></div><span class="label">In</span></div><div class="f" style="flex:.45"><div class="line"></div><span class="label">Back by</span></div></div>
        <div class="checks"><span>Done</span><span>Told ready</span><span>Paid</span><span>Picked up</span></div>
      </div>`;
      return `<div class="sheet">${tag.repeat(8)}</div>`;
    },
  },

  {
    slug: 'print/review-cards',
    title: 'Review cards',
    print: true,
    hint: 'Print on card stock and cut along the dashed lines. Put one in with every finished order. The code works once your Google review link is added to the site.',
    pageCss: `@page { size: letter; margin: 0; }
.sheet { padding: 0.5in 0.75in; display: grid; grid-template-columns: repeat(2, 3.5in); grid-template-rows: repeat(5, 2in); }
.rc { border: 1px dashed #999; padding: 0.2in 0.22in; display: grid; grid-template-columns: 1fr 1.05in; gap: 0.15in; align-items: center; }
.rc h2 { font: 400 15pt/1.05 'Spectral', Georgia, serif; margin: 0 0 0.08in; }
.rc p { margin: 0; font-size: 8pt; line-height: 1.35; }
.rc img.qr { width: 1.05in; height: 1.05in; }
.rc .url { font-size: 7pt; margin-top: 0.06in; }`,
    body: (s, h) => {
      // The card has to promise what the page actually delivers. Until there is a review page
      // to forward to, scanning this lands somewhere that asks for a word by email instead, so
      // the card asks for that. Set googleReviewUrl and both change together.
      const ask = s.googleReviewUrl
        ? `If you're happy with the edge, a short review helps a small shop more than anything. Scan the code.`
        : `If you're happy with the edge, tell me — it's how I find out whether it held. Scan the code.`;
      const card = `<div class="rc"><div><h2>Your knives are sharp.</h2><p>${h.esc(ask)}</p><p class="url">${h.esc(h.host)}/review</p></div><img class="qr" src="${h.root}assets/qr/review.svg" alt="QR code for ${h.esc(h.host)}/review"></div>`;
      return `<div class="sheet">${card.repeat(10)}</div>`;
    },
  },

  {
    slug: 'print/business-card',
    title: 'Business card',
    print: true,
    hint: 'Two pages: front, then back. Each is 3.75 x 2.25 in, which is a 3.5 x 2 in card plus 1/8 in bleed on every side. Upload this PDF to any print shop.',
    pageCss: `@page { size: 3.75in 2.25in; margin: 0; }
.card { width: 3.75in; height: 2.25in; position: relative; overflow: hidden; page-break-after: always; break-after: page; }
.front { background: #000; display: flex; align-items: center; justify-content: center; }
.front img { width: 1.7in; height: auto; }
.back { padding: 0.32in 0.34in; display: grid; grid-template-columns: 1fr 0.8in; gap: 0.15in; align-items: center; }
.back .serif { font-size: 17pt; line-height: 1; margin: 0 0 0.06in; }
.back p { margin: 0; font-size: 8pt; line-height: 1.45; }
.back .what { margin-bottom: 0.05in; }
/* The two things anyone wants off a card: what it costs and how long it takes. */
.back .terms { margin-bottom: 0.16in; }
.back img { width: 0.8in; height: 0.8in; }`,
    body: (s, h) => `<div class="card front"><img src="${h.root}assets/logo.svg" alt="${h.esc(s.name)}"></div>
<div class="card back">
  <div>
    <p class="serif">${h.esc(s.name)}</p>
    <p class="what">Knife sharpening in ${h.esc(h.place)}</p>
    <p class="terms">From $${h.minPrice} a knife, back in ${h.esc(s.turnaround)}</p>
    ${s.phone ? `<p>Text ${h.esc(s.phone)}</p>` : ''}
    <p>${h.esc(s.email)}</p>
    <p>${h.esc(h.host)}</p>
  </div>
  <img src="${h.root}assets/qr/site.svg" alt="QR code for ${h.esc(h.host)}">
</div>`,
  },

  {
    // The press-ready card is right for a print shop and useless on a Tuesday night. This
    // is ten cards on a sheet of Letter card stock, one side only, because a home printer
    // cannot line up the back of a sheet closely enough to trust a cut through both.
    slug: 'print/card-sheet',
    title: 'Business cards, ten to a sheet',
    print: true,
    hint: 'Ten cards on one Letter sheet, printed on one side. Print on card stock at actual size (100%), then cut along the lines — a guillotine if you have one, a steel rule and a knife if not. For properly printed cards, send a shop the press-ready file above instead.',
    pageCss: `@page { size: letter; margin: 0; }
.sheet { padding: 0.5in 0.75in; }
.cards { display: grid; grid-template-columns: repeat(2, 3.5in); grid-template-rows: repeat(5, 2in); }
.cs { border: 0.5pt dashed #999; padding: 0.2in 0.24in; display: grid; grid-template-columns: 1fr 0.72in; gap: 0.12in; align-items: center; overflow: hidden; }
.cs img.mark { width: auto; height: 0.3in; display: block; margin-bottom: 0.08in; }
.cs .serif { font: 400 14pt/1 'Spectral', Georgia, serif; margin: 0 0 0.05in; }
.cs p { margin: 0; font-size: 7.5pt; line-height: 1.42; }
.cs .what { margin-bottom: 0.04in; }
.cs .terms { margin-bottom: 0.12in; }
.cs img { width: 0.72in; height: 0.72in; }
.cs-note { margin: 0.18in 0 0; font-size: 8pt; color: #555; text-align: center; }`,
    body: (s, h) => {
      const card = `<div class="cs">
      <div>
        <img class="mark" src="${h.root}assets/logo-on-white.svg" alt="">
        <p class="serif">${h.esc(s.name)}</p>
        <p class="what">Knife sharpening in ${h.esc(h.place)}</p>
        <p class="terms">From $${h.minPrice} a knife, back in ${h.esc(s.turnaround)}</p>
        ${s.phone ? `<p>Text ${h.esc(s.phone)}</p>` : ''}
        <p>${h.esc(s.email)}</p>
        <p>${h.esc(h.host)}</p>
      </div>
      <img src="${h.root}assets/qr/site.svg" alt="QR code for ${h.esc(h.host)}">
    </div>`;
      return `<div class="sheet">
  <div class="cards">${card.repeat(10)}</div>
  <p class="cs-note">Each card is 3.5 &times; 2 in, the standard size. Print at 100%, not "fit to page".</p>
</div>`;
    },
  },

  {
    slug: 'print/flyer',
    title: 'Flyer with tear-off tabs',
    print: true,
    hint: 'Print on plain Letter paper, cut along the dashed lines between the tabs at the bottom, and pin it up: your building, laundry rooms, coffee shops, the staff room at work.',
    pageCss: `@page { size: letter; margin: 0; }
.sheet { display: flex; flex-direction: column; padding: 0.6in 0.6in 0; }
.fl-top { display: flex; justify-content: space-between; align-items: flex-start; }
.fl-top img.logo { height: 0.9in; width: auto; }
.fl-top img.qr { width: 1.3in; height: 1.3in; }
.fl .fl-title { font: 300 var(--fl-title, 50pt)/0.98 'Spectral', Georgia, serif; margin: 0.22in 0 0.16in; letter-spacing: -0.01em; }
.fl .lead { font-size: 15pt; line-height: 1.4; margin: 0 0 0.19in; max-width: 6.2in; }
.fl-prices { display: grid; grid-template-columns: repeat(var(--bands, 3), minmax(0, 1fr)); border-top: 1.5pt solid #000; border-bottom: 1pt solid #000; }
.fl-prices div { padding: 0.14in 0.1in 0.16in 0; }
.fl-prices b { display: block; font: 400 30pt/1 'Spectral', Georgia, serif; }
.fl-prices span { font-size: 10pt; }
.fl-claim { font-size: 11.5pt; line-height: 1.45; margin: 0.13in 0 0; max-width: 6.4in; }
.fl-ways { display: grid; grid-template-columns: repeat(3, 1fr); gap: 0.25in; margin-top: 0.22in; font-size: var(--fl-ways, 10.5pt); line-height: 1.4; }
.fl-ways strong { display: block; font-size: 11.5pt; margin-bottom: 0.04in; }
.fl-book { margin-top: 0.18in; font-size: var(--fl-book, 12pt); }
.fl-knife { width: 100%; height: auto; max-height: 1.18in; display: block; margin: auto 0 0.12in; flex: 0 0 auto; }
/* With long settings the bands, the ways and the tear-off tabs all grow, and the knife is
   the one thing on the sheet that can give room back. */
.fl.is-tight .fl-knife { max-height: 0.78in; }
/* One sheet, fixed height, and several things on it grow with the words in the settings.
   Rather than shave each one separately, the flyer has a tighter setting it switches to
   when the copy is long: a smaller mark and code, and less air between the blocks. */
.fl.is-tight .fl-top img.logo { height: 0.72in; }
.fl.is-tight .fl-top img.qr { width: 1.1in; height: 1.1in; }
.fl.is-tight .lead { margin-bottom: 0.14in; }
.fl.is-tight .fl-prices div { padding: 0.1in 0.1in 0.12in 0; }
.fl.is-tight .fl-claim { margin-top: 0.1in; }
.fl.is-tight .fl-ways { margin-top: 0.15in; }
.fl.is-tight .fl-book { margin-top: 0.13in; }
.tabs { display: grid; grid-template-columns: repeat(8, 1fr); height: 2.24in; border-top: 0.75pt dashed #666; margin-left: -0.3in; margin-right: -0.3in; }
.tab { border-right: 0.75pt dashed #666; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 0.05in; padding-bottom: 0.04in; }
.tab-qr { width: 0.70in; height: 0.70in; padding: 0.04in; background: #fff; }
.tab:last-child { border-right: 0; }
/* Set sideways, a line's length is its height on the sheet, so the longest line decides
   whether the tabs fit the paper. Everything may wrap onto a second sideways line except
   the web address, which has to stay in one piece to be typed. */
.tab p { writing-mode: vertical-rl; transform: rotate(180deg); margin: 0; font-size: var(--tab-pt, 9pt); line-height: 1.25; text-align: center; white-space: normal; max-height: 1.38in; }
.tab p .url { white-space: nowrap; }
.tab p b { font: 400 11pt 'Spectral', Georgia, serif; }`,
    body: (s, h) => {
      const host = h.host;
      // A torn-off tab is useless if it has to be typed out later, so each one carries the
      // booking code as well as the address. The padding around it is the quiet zone a
      // scanner needs; without it a code this small often will not read.
      // The price is the reason somebody tore the tab off, so it goes on the tab: name,
      // what, how much, where. Four lines, nothing to look up later. Each line is set
      // sideways, so a long one runs off the bottom of the tab — the price gets its own
      // short line rather than lengthening "Knife sharpening".
      // Each line is set sideways, so a line's *length* is its height on the sheet, and the
      // longest of them decides whether the tab fits. A business name or a domain a few
      // characters longer than today's runs the QR code off the bottom of the page.
      // Measured on this typeface at 9pt: about 6.0 units of height per character for the
      // plain lines and 7.2 for the name, which is set bold. The tab leaves roughly 146 of
      // those units once the code and the padding have taken theirs.
      const tabRun = Math.max(s.name.length * 7.2, ...['Knife sharpening', `From $${h.minPrice}`, `${host}/book`].map((t) => t.length * 6.0));
      // The budget below is the length of sideways text a tab has room for. The QR code under it
      // grew — a 0.44mm module doesn't survive a photocopy — so the text has less of the tab
      // than it used to, and long settings have to step down a size sooner.
      const tabPt = Math.max(6.5, Math.min(9, Math.floor((9 * 132 / tabRun) * 2) / 2));
      const tab = `<div class="tab" style="--tab-pt:${tabPt}pt"><p><b>${h.esc(s.name)}</b><br>Knife sharpening<br>From $${h.minPrice}<br><span class="url">${h.esc(host)}</span></p><img class="tab-qr" src="${h.root}assets/qr/book.svg" alt=""></div>`;
      const tight = `back in ${s.turnaround}.`.length > 32 || `Outside ${s.dropOffPlace}, at a time we agree.`.length > 62;
      return `<div class="sheet fl${tight ? ' is-tight' : ''}">
  <div class="fl-top"><img class="logo" src="${h.root}assets/logo-on-white.svg" alt="${h.esc(s.name)}"><img class="qr" src="${h.root}assets/qr/book.svg" alt="QR code for ${h.esc(h.host)}/book"></div>
  ${(() => {
    // The sheet fits because this line is short. "2 to 4 days" is eleven characters;
    // "3 to 5 working days, longer around holidays" is forty-three, and at 50pt that
    // headline runs to four lines and pushes the tear-off tabs 1.7 inches off the paper.
    // Step the size down as the words get longer, so a change in the settings reflows
    // rather than breaking the flyer.
    const n = `back in ${s.turnaround}.`.length;
    const pt = n <= 24 ? 50 : n <= 32 ? 42 : n <= 44 ? 34 : 28;
    return `<p class="fl-title" style="--fl-title:${pt}pt">Sharp knives,<br>back in ${h.esc(s.turnaround)}.</p>`;
  })()}
  <p class="lead">I sharpen kitchen knives for home cooks and kitchens around ${h.esc(s.city)}. Scan the code to see your total and book.</p>
  <div class="fl-prices" style="--bands:${s.lengthBands.length}">${s.lengthBands.map((b) => `<div><b>$${b.price}</b><span>${h.esc(b.label)}</span></div>`).join('')}</div>
  <p class="fl-claim">Set by hand on a guided system, not a belt grinder, so the angle holds from heel to tip. Free redo within ${h.esc(s.retouchDays)} days if the edge isn't right.</p>
  <div class="fl-ways" style="--fl-ways:${`Outside ${s.dropOffPlace}, at a time we agree.`.length > 62 ? '9pt' : '10.5pt'}">
    <div><strong>Drop off</strong>Outside ${h.esc(s.dropOffPlace)}, at a time we agree.</div>
    <div><strong>Weekend pickup</strong>From your mailbox, mail room or door. ${h.esc(s.city)} only.</div>
    <div><strong>Mail in</strong>From anywhere in the US, insured on the way back.</div>
  </div>
  ${(() => {
    // Domain, address and perhaps a phone number on one line: long enough and it wraps,
    // and a wrapped line here costs the tear-off tabs their place on the paper.
    const line = `${host}   ${s.email}${s.phone ? `   Text ${s.phone}` : ''}`;
    const pt = line.length <= 52 ? 12 : line.length <= 64 ? 10.5 : 9.5;
    return `<p class="fl-book" style="--fl-book:${pt}pt">${h.esc(host)} &nbsp; ${h.esc(s.email)}${s.phone ? ` &nbsp; Text ${h.esc(s.phone)}` : ''}</p>`;
  })()}
  ${h.printKnife()}
  <div class="tabs">${tab.repeat(8)}</div>
</div>`;
    },
  },

  {
    // Something to leave with a chef. The flyer is written for a home cook — tear-off tabs,
    // mail your knives in — which is the wrong pitch for a kitchen, where the argument is
    // the line never waits and nobody reaches for a dull blade.
    slug: 'print/kitchen-sheet',
    title: 'Sheet for kitchens',
    print: true,
    hint: 'One page to leave with a chef or kitchen manager. Print on plain Letter paper.',
    pageCss: `@page { size: letter; margin: 0; }
.sheet { padding: 0.62in 0.7in 0.45in; display: flex; flex-direction: column; min-height: 11in; box-sizing: border-box; }
.ks-head { display: flex; justify-content: space-between; align-items: flex-start; border-bottom: 1.5pt solid #000; padding-bottom: 0.16in; }
.ks-head img.logo { height: 0.62in; width: auto; }
.ks-head .who { text-align: right; font-size: 9.5pt; line-height: 1.5; }
.ks .ks-title { font: 300 38pt/1.02 'Spectral', Georgia, serif; margin: 0.16in 0 0.12in; letter-spacing: -0.01em; }
.ks .lead { font-size: 13pt; line-height: 1.45; margin: 0 0 0.14in; max-width: 6.1in; }
.ks-prices { display: grid; grid-template-columns: repeat(var(--bands, 3), minmax(0, 1fr)) 2.5in; align-items: baseline; gap: 0.2in; border-top: 1.5pt solid #000; padding: 0.11in 0 0.13in; }
.ks-prices b { font: 400 21pt/1 'Spectral', Georgia, serif; }
.ks-prices span { display: block; font-size: 9.5pt; }
/* The volume line ran to three lines with the last of them holding one number, which is
     the kind of thing that makes a sheet look thrown together. Wide enough for the sentence,
     and balanced where the browser can do it. */
.ks-prices .ks-vol { font-size: 10pt; line-height: 1.4; text-align: right; text-wrap: pretty; }
.ks-why { display: grid; grid-template-columns: repeat(3, 1fr); gap: 0.28in; border-top: 1pt solid #000; border-bottom: 1pt solid #000; padding: 0.17in 0; }
.ks-why strong { display: block; font: 400 13pt 'Spectral', Georgia, serif; margin-bottom: 0.05in; }
.ks-why p { margin: 0; font-size: 10pt; line-height: 1.38; }
.ks-how { display: grid; grid-template-columns: 1fr 2.1in; gap: 0.4in; margin-top: 0.2in; }
.ks-how h2 { font: 400 15pt 'Spectral', Georgia, serif; margin: 0 0 0.12in; }
.ks-how ol { margin: 0; padding-left: 0.26in; font-size: 10.5pt; line-height: 1.42; }
.ks-how li { margin-bottom: 0.05in; }
.ks-how li b { font-weight: 600; }
.ks-method { font-size: 11pt; line-height: 1.45; margin: 0 0 0.2in; max-width: 6.3in; }
.ks-quote { text-align: center; }
.ks-quote img { width: 1.55in; height: 1.55in; }
.ks-quote p { margin: 0.08in 0 0; font-size: 9.5pt; line-height: 1.4; }
.ks-foot { margin-top: auto; border-top: 1pt solid #000; padding-top: 0.14in; display: flex; justify-content: space-between; font-size: 10pt; }
.ks-knife { width: 100%; height: auto; display: block; margin: auto 0 0.1in; flex: 0 0 auto; }`,
    body: (s, h) => `<div class="sheet ks">
  <div class="ks-head">
    <img class="logo" src="${h.root}assets/logo-on-white.svg" alt="${h.esc(s.name)}">
    <div class="who">Knife sharpening in ${h.esc(h.place)}<br>${h.esc(s.email)}</div>
  </div>
  <p class="ks-title">Your rotation, sharp<br>on a schedule you set.</p>
  <p class="lead">Dull knives slow the line, bruise your product, and slip more than sharp ones. I collect and return the same day, so the line is never short a blade, and bill once a month.</p>
  <p class="ks-method">Every edge is set by hand on a guided system, not a belt grinder, so the angle holds from heel to tip and only as much steel comes off as the edge needs.</p>
  <div class="ks-prices" style="--bands:${s.lengthBands.length}">
    ${s.lengthBands.map((band) => `<div><b>$${band.price}</b><span>${h.esc(band.label)}</span></div>`).join('')}
    <p class="ks-vol">Per knife, before tax.<br>${h.esc(s.bundle.discount)} off from ${s.bundle.knives}, pickup free from ${s.pickup.freeFromKnives}.</p>
  </div>
  <div class="ks-why">
    <div><strong>Never a dull line</strong><p>Same-day swap. Your sharp knives go back the same round I pick the dull ones up, so service never waits on a blade.</p></div>
    <div><strong>Less on the floor</strong><p>A clean edge means better yield and cleaner plates — thin, even cuts instead of crushed herbs and torn fish.</p></div>
    <div><strong>Safer on the board</strong><p>A dull knife has to be forced, and a forced knife skids. A sharp one goes where the cook points it.</p></div>
  </div>
  <div class="ks-how">
    <div>
      <h2>How it works</h2>
      <ol>
        <li><b>Tell me about your kitchen.</b> How many knives, what kinds, and how often they need sharpening.</li>
        <li><b>Get a quote.</b> Scan the code to price a round yourself; I'll confirm a price for your volume and a pickup schedule.</li>
        <li><b>Swap on schedule.</b> I collect and return on the same day each round.</li>
        <li><b>One invoice a month.</b> Itemized by round, paid by card or bank transfer.</li>
      </ol>
    </div>
    <div class="ks-quote">
      <img src="${h.root}assets/qr/business.svg" alt="QR code for ${h.esc(h.host)}/business">
      <p>Scan for a quote<br>${h.esc(h.host)}/business</p>
    </div>
  </div>
  ${h.printKnife('ks-knife')}
  <div class="ks-foot"><span>${h.esc(s.name)} LLC</span><span>${h.esc(s.email)}</span><span>${h.esc(h.host)}</span></div>
</div>`,
  },

  {
    slug: 'print/price-list',
    title: 'Price list',
    print: true,
    hint: 'A one-page price list to hand out, pin up, or keep at the drop-off spot.',
    pageCss: `@page { size: letter; margin: 0; }
.sheet { padding: 0.7in; }
.pl-head { display: flex; justify-content: space-between; align-items: flex-end; border-bottom: 1.5pt solid #000; padding-bottom: 0.15in; }
.pl-head img { height: 0.6in; width: auto; }
.pl .pl-title { font: 300 32pt/1 'Spectral', Georgia, serif; margin: 0.35in 0 0.05in; }
.pl .sub { margin: 0 0 0.3in; color: #333; }
.pl h2 { font: 600 11pt/1.2 'Hanken Grotesk', sans-serif; margin: 0.3in 0 0.06in; }
.pl table { width: 100%; border-collapse: collapse; font-size: 11pt; }
.pl td { padding: 0.09in 0; border-bottom: 0.75pt solid #bbb; vertical-align: baseline; }
.pl td.note { color: #444; font-size: 9.5pt; }
.pl td.p { text-align: right; font: 400 15pt 'Spectral', Georgia, serif; white-space: nowrap; }
.pl ul { margin: 0.05in 0 0; padding-left: 0.2in; font-size: 10.5pt; line-height: 1.5; }
.pl-foot { position: absolute; left: 0.7in; right: 0.7in; bottom: 0.55in; display: flex; justify-content: space-between; align-items: flex-end; font-size: 9.5pt; }
/* One page, and the lists on it grow with the settings: a few more services or a longer
   not-taken list and the rows walk into the footer. Below a certain number nothing
   changes; above it the sheet closes up rather than spilling. */
.pl.is-tight .pl-title { font-size: 26pt; margin-top: 0.18in; }
.pl.is-tight .sub { margin-bottom: 0.16in; }
.pl.is-tight h2 { margin-top: 0.16in; }
.pl.is-tight table { font-size: 10pt; }
.pl.is-tight td { padding: 0.05in 0; }
.pl.is-tight td.note { font-size: 9pt; }
.pl.is-tight td.p { font-size: 13pt; }
.pl.is-tight ul { font-size: 9.5pt; line-height: 1.35; }
.pl-foot img { width: 0.9in; height: 0.9in; }`,
    body: (s, h) => {
      // Rows on the sheet: the bands, the other work, and the not-taken list.
      const rows = s.lengthBands.length + s.otherServices.length + s.notTaken.length;
      return `<div class="sheet pl${rows > 10 ? ' is-tight' : ''}">
  <div class="pl-head"><img src="${h.root}assets/logo-on-white.svg" alt="${h.esc(s.name)}"><span>Knife sharpening, ${h.esc(h.place)}</span></div>
  <p class="pl-title">Prices</p>
  <p class="sub">Per knife, before sales tax. Usually back in ${h.esc(s.turnaround)}.</p>
  <h2>By blade length, heel to tip</h2>
  <table><tbody>${s.lengthBands.map((b) => `<tr><td>${h.esc(b.label)}</td><td class="note">${h.esc(b.examples)}</td><td class="p">$${b.price}</td></tr>`).join('')}</tbody></table>
  <h2>Other work</h2>
  <table><tbody>${s.otherServices.map((o) => `<tr><td>${h.esc(o.name)}</td><td class="note">${h.esc(o.detail)}</td><td class="p">${h.esc(o.price)}</td></tr>`).join('')}</tbody></table>
  <h2>Good to know</h2>
  <ul>
    <li>${s.bundle.knives} or more knives: ${h.esc(s.bundle.discount)} off the sharpening.</li>
    <li>Drop-off outside ${h.esc(s.dropOffPlace)}, by arrangement. No extra cost.</li>
    <li>Weekend pickup, ${h.esc(s.city)} only: $${s.pickup.fee}, free for ${s.pickup.freeFromKnives} or more knives.</li>
    <li>Mail-in from anywhere in the US: $${s.mailIn.returnShipping} insured return shipping, ${s.mailIn.minimumKnives}-knife minimum.</li>
    <li>Free redo within ${s.retouchDays} days if an edge isn't right.</li>
  </ul>
  <div class="pl-foot"><span>${h.esc(h.host)}<br>${h.esc(s.email)}${s.phone ? `<br>Text ${h.esc(s.phone)}` : ''}</span><img src="${h.root}assets/qr/book.svg" alt="QR code for ${h.esc(h.host)}/book"></div>
</div>`;
    },
  },

  {
    slug: 'print/care-card',
    title: 'Care cards',
    print: true,
    hint: 'Four cards per Letter sheet. Print on card stock, cut on the dashed lines, and put one in with every finished order.',
    pageCss: `@page { size: letter; margin: 0; }
.sheet { padding: 0; display: grid; grid-template-columns: 1fr 1fr; grid-template-rows: 1fr 1fr; }
.cc { border-right: 1px dashed #999; border-bottom: 1px dashed #999; padding: 0.34in 0.4in 0.3in; display: flex; flex-direction: column; }
.cc:nth-child(2n) { border-right: 0; }
.cc:nth-child(n+3) { border-bottom: 0; }
.cc img.logo { height: 0.42in; width: auto; align-self: flex-start; }
.cc h2 { font: 300 20pt/1.05 'Spectral', Georgia, serif; margin: 0.15in 0 0.1in; }
.cc ul { margin: 0; padding-left: 0.18in; font-size: 11pt; line-height: 1.45; }
.cc li { margin-bottom: 0.05in; }
.cc-redo { margin: 0.13in 0 0; font-size: 10pt; line-height: 1.4; border-top: 0.75pt solid #000; padding-top: 0.1in; }
.cc .next { margin-top: auto; display: flex; justify-content: space-between; align-items: flex-end; gap: 0.2in; font-size: 9pt; }
.cc .next .line { width: 1.6in; height: 0.3in; }
.cc img.qr { width: 0.78in; height: 0.78in; }`,
    body: (s, h) => {
      const card = `<div class="cc">
  <img class="logo" src="${h.root}assets/logo-on-white.svg" alt="${h.esc(s.name)}">
  <h2>Keep that edge.</h2>
  <ul>
    <li>Cut on wood or plastic, never glass, stone or plates.</li>
    <li>Wash by hand and dry right away. No dishwasher.</li>
    <li>Store it in a block, on a magnet or in a guard, not loose in a drawer.</li>
    <li>A few light strokes on a honing rod before cooking keeps it sharp for longer.</li>
  </ul>
  <p class="cc-redo">Not cutting the way you expected? Bring it back within ${s.retouchDays} days and I'll redo it free.</p>
  <div class="next"><div><div class="line"></div><span class="label">Next sharpening, around</span></div><div style="text-align:right"><img class="qr" src="${h.root}assets/qr/book.svg" alt="QR code for ${h.esc(h.host)}/book"><br>${h.esc(h.host)}</div></div>
</div>`;
      return `<div class="sheet">${card.repeat(4)}</div>`;
    },
  },

  {
    slug: 'print/intake-log',
    title: 'Intake log',
    print: true,
    hint: 'For you, not customers. One landscape sheet with a row per order: who, how it came in, what, the price, and when it went back. Keep one on a clipboard by the door.',
    pageCss: `@page { size: letter landscape; margin: 0; }
.sheet { width: 11in; height: 8.5in; padding: 0.5in 0.5in 0.45in; }
.il-head { display: flex; justify-content: space-between; align-items: flex-end; margin-bottom: 0.14in; }
.il-head h2 { font: 300 22pt/1 'Spectral', Georgia, serif; margin: 0; }
.il-head span { font-size: 9pt; color: #333; }
.il table { width: 100%; border-collapse: collapse; table-layout: fixed; font-size: 8.5pt; }
.il th { text-align: left; font-weight: 600; padding: 0 0.05in 0.05in; border-bottom: 1.2pt solid #000; vertical-align: bottom; }
.il td { height: 0.4in; border-bottom: 0.6pt solid #999; border-right: 0.6pt solid #ddd; padding: 0 0.05in; }
.il td:last-child { border-right: 0; }
.il .key { margin-top: 0.12in; font-size: 8.5pt; color: #333; }
@media screen and (max-width: 860px) { .sheet.il { zoom: 0.34; } }`,
    body: (s, h) => {
      // The first column is the number written on the knife tag, which is what ties a
      // row here to the knives on the bench. Widths add up to the 10in of usable paper.
      const cols = [['No.', 0.4], ['Date in', 0.7], ['Name', 1.45], ['Phone or email', 1.55], ['How', 0.7], ['Knives', 0.55], ['Notes: chips, tips, add-ons', 2.55], ['Total', 0.65], ['Paid', 0.45], ['Back on', 0.7]];
      const head = cols.map(([c, w]) => `<th style="width:${w}in">${h.esc(c)}</th>`).join('');
      const row = `<tr>${cols.map(() => '<td></td>').join('')}</tr>`;
      return `<div class="sheet il">
  <div class="il-head"><h2>Intake log</h2><span>${h.esc(s.name)} &nbsp; Sheet ____ of ____</span></div>
  <table><thead><tr>${head}</tr></thead><tbody>${row.repeat(17)}</tbody></table>
  <p class="key">How: D drop-off, P pickup ($${s.pickup.fee}, free for ${s.pickup.freeFromKnives}+, ${h.esc(s.city)} only), M mail-in ($${s.mailIn.returnShipping} return, ${s.mailIn.minimumKnives}+ knives). ${s.bundle.knives}+ knives: ${h.esc(s.bundle.discount)} off the sharpening. Check with the customer before any chip or tip repair.</p>
</div>`;
    },
  },

  // ---------------------------------------------------------------- printables index (owner's page, not linked for customers)
  {
    slug: 'print',
    title: 'Printables',
    description: (s) => `Every printable for ${s.name} in one place: business cards, flyers, price list, tags, cards and sheets, each as a PDF.`,
    noindex: true,
    body: (s, h) => `
<section class="page-head">
  <div class="wrap">
    <h1>Printables</h1>
    <p class="lead">Everything to print, in one place. Tap a PDF to print it from your phone or send it to a print shop. They update on their own when a price or detail changes.</p>
  </div>
</section>
${(() => {
  // A note to myself: settings that aren't filled in yet change what these sheets say.
  const todo = [];
  if (!s.googleReviewUrl) todo.push('The review cards point at <b>' + h.esc(h.host) + '/review</b>. With no review page to send people to, that page asks them to write to you instead, points them at the care guide and offers a reminder. Add <b>googleReviewUrl</b> in <b>data/site.json</b> and it hands them straight to Google instead.');
  if (!s.phone) todo.push('No phone number is set, so every sheet gives the email address only. Add <b>phone</b> in <b>data/site.json</b> to put a number on them.');
  return todo.length
    ? `<section class="band"><div class="wrap"><div class="owner-note"><h2>Before you print these</h2><ul>${todo.map((t) => `<li>${t}</li>`).join('')}</ul><p class="fine">Only you see this note. It disappears once both are filled in.</p></div></div></section>`
    : '';
})()}
<section class="band">
  <div class="wrap">
    <ul class="print-index">
      ${pages.filter((p) => p.print)
        // Most-used first: what goes out into the world, then what goes in with orders, then the owner's sheet.
        .sort((a, b) => PRINT_ORDER.indexOf(a.slug.split('/').pop()) - PRINT_ORDER.indexOf(b.slug.split('/').pop()))
        .map((p) => {
        const name = p.slug.split('/').pop();
        return `<li><a class="print-shot" href="${h.link(p.slug)}" tabindex="-1" aria-hidden="true"><img src="${h.root}${p.slug}/preview.png" alt="" loading="lazy" decoding="async"></a><h2>${h.esc(p.title)}</h2><p>${h.esc(p.hint || '')}</p><p class="print-index-links"><a class="btn" href="${h.root}${p.slug}/sotera-works-${name}.pdf" download>Download PDF</a> <a href="${h.link(p.slug)}">See it first</a></p></li>`;
      }).join('')}
    </ul>
  </div>
</section>`,
  },

  // ---------------------------------------------------------------- 404
  {
    slug: '404',
    title: 'Page not found',
    description: (s, h) => `This page does not exist. Find knife sharpening prices and booking for ${s.name} in ${h.place}.`,
    body: (s, h) => `
<section class="page-head">
  <div class="wrap">
    <h1>That page doesn't exist.</h1>
    <p class="lead">The link may be old or mistyped.</p>
  </div>
</section>
<section class="band">
  <div class="wrap narrow">
    <h2>Where most people are headed</h2>
    <ul class="plain nf-list">
      <li><a href="${h.link('sharpening')}">Prices</a> — $${h.minPrice} to $${h.maxPrice} a knife by blade length, with a ruler to measure yours against.</li>
      <li><a href="${h.bookHref}">Book sharpening</a> — add your knives, pick a time, see the total.</li>
      <li><a href="${h.link('how-it-works')}">How it works</a> — drop off in ${h.esc(s.city)}, weekend pickup, or mail them in.</li>
      <li><a href="${h.link('care')}">Knife care</a> — how to keep an edge between sharpenings.</li>
      <li><a href="${h.link('contact')}">Contact</a> — email me and I'll point you at the right page.</li>
    </ul>
    ${ctaRow(h)}
  </div>
</section>`,
  },
];
