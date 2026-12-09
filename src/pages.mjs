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
  if (h.contact.email) lines.push(`<p class="contact-line"><span>Email</span> ${h.contact.email}</p>`);
  return lines.join('');
};

const ctaRow = (h, second = ['sharpening', 'See all prices']) =>
  `<p class="actions"><a class="btn" href="${h.bookHref}">Book a drop-off</a> <a class="btn btn-ghost" href="${h.link(second[0])}">${second[1]}</a></p>`;

const dropOffSteps = (s, h) => `
<ol class="steps">
  <li><strong>Book a time.</strong> Pick a drop-off slot <a href="${h.bookHref}">online</a>. ${h.esc(s.dropOff)}</li>
  <li><strong>Bring your knives.</strong> Wrap each blade in a towel or cardboard, or bring them in their sheaths.</li>
  <li><strong>Get a text when they're ready.</strong> Usually ${h.esc(s.turnaround)}.</li>
  <li><strong>Pick up and pay.</strong> Card or cash.</li>
</ol>`;

const mailInSteps = (s, h) => `
<ol class="steps">
  <li><strong>Order online.</strong> <a href="${h.mailInHref}">Pay for your knives</a> and the ${money(s.mailIn.returnShipping)} return shipping. Minimum ${s.mailIn.minimumKnives} knives.</li>
  <li><strong>Pack them safely.</strong> Cover every edge, tape it, and pad the box so nothing moves.</li>
  <li><strong>Ship them.</strong> Use the address on your receipt and keep your tracking number.</li>
  <li><strong>Get them back.</strong> Insured USPS Priority Mail, with tracking texted or emailed to you.</li>
</ol>`;

export const pages = [
  // ---------------------------------------------------------------- home
  {
    slug: '',
    title: 'Sotera Works | Knife sharpening in Lincoln, NE',
    description: 'Knife sharpening in Lincoln, Nebraska. Drop off or mail in your kitchen knives; back sharp in a few days, from $10 a knife.',
    ruler: true,
    head: (s, h) => {
      const ld = {
        '@context': 'https://schema.org',
        '@type': 'LocalBusiness',
        name: s.name,
        legalName: s.legalName,
        url: s.url,
        image: `${s.url}/assets/og-image.png`,
        logo: `${s.url}/assets/icon-512.png`,
        description: 'Knife sharpening service in Lincoln, Nebraska.',
        areaServed: { '@type': 'City', name: 'Lincoln, Nebraska' },
        address: { '@type': 'PostalAddress', addressLocality: s.city, addressRegion: s.region, addressCountry: 'US' },
        priceRange: `$${h.minPrice}–$${h.maxPrice}`,
        ...(s.email ? { email: s.email } : {}),
        ...(s.phone ? { telephone: s.phone } : {}),
      };
      return `<script type="application/ld+json">${JSON.stringify(ld)}</script>`;
    },
    body: (s, h) => `
<section class="hero">
  <div class="wrap">
    <h1>Knife sharpening in Lincoln.</h1>
    <p class="lead">Drop your knives off or mail them in. They come back sharp in ${h.esc(s.turnaround)}, from ${money(h.minPrice)} a knife.</p>
    <p class="actions"><a class="btn btn-light" href="${h.bookHref}">Book a drop-off</a> <a class="btn btn-ghost-light" href="${h.link('sharpening')}">See prices</a></p>
  </div>
</section>

<section class="band">
  <div class="wrap">
    <h2>What it costs</h2>
    <p class="intro">Measure along the edge, from the heel to the tip. Set the slider to your blade's length.</p>
    ${h.ruler('ruler-home')}
    <p class="after-ruler">Bread knife, shears or a chipped tip? <a href="${h.link('sharpening')}">See every price</a>.</p>
  </div>
</section>

<section class="band band-grey">
  <div class="wrap">
    <h2>Two ways to hand them over</h2>
    <div class="two-col">
      <div><h3>Drop off in Lincoln</h3>${dropOffSteps(s, h)}</div>
      <div><h3>Mail them in</h3>${mailInSteps(s, h)}<p class="small">Mail-in is open to ${h.esc(s.mailInArea)} addresses for now.</p></div>
    </div>
  </div>
</section>

<section class="band">
  <div class="wrap narrow">
    <h2>What every knife gets</h2>
    <ul class="checks">
      <li>An inspection before any work starts. Chips, bends and old damage are noted, and you get a text before anything extra is done.</li>
      <li>A clean, even edge along the whole blade, heel to tip.</li>
      <li>Honing and a cut test before it's called finished.</li>
      <li>A wipe-down, and a wrapped edge for the trip home.</li>
    </ul>
    <h2 class="gap">Not right? Bring it back.</h2>
    <p>If an edge isn't what you expected, bring the knife back within ${s.retouchDays} days and it gets redone free.</p>
    ${ctaRow(h, ['how-it-works', 'How it works'])}
  </div>
</section>`,
  },

  // ---------------------------------------------------------------- prices
  {
    slug: 'sharpening',
    title: 'Knife sharpening prices',
    description: `Knife sharpening prices in Lincoln, NE: ${money(10)} to ${money(18)} a knife by blade length, plus serrated knives, shears and small repairs.`,
    ruler: true,
    body: (s, h) => `
<section class="page-head">
  <div class="wrap">
    <h1>Prices</h1>
    <p class="lead">Priced per knife by blade length. Prices don't include sales tax.</p>
  </div>
</section>
<section class="band">
  <div class="wrap">
    ${h.ruler('ruler-prices')}
    <h2 class="gap">By blade length</h2>
    <table class="prices">
      <thead><tr><th scope="col">Blade</th><th scope="col">For example</th><th scope="col" class="num">Price</th></tr></thead>
      <tbody>${bandRows(s, h)}</tbody>
    </table>
    <h2 class="gap">Other work</h2>
    <table class="prices">
      <thead><tr><th scope="col">Service</th><th scope="col">Details</th><th scope="col" class="num">Price</th></tr></thead>
      <tbody>${otherRows(s, h)}</tbody>
    </table>
  </div>
</section>
<section class="band band-grey">
  <div class="wrap two-col">
    <div>
      <h2>Good to know</h2>
      <ul class="plain">
        <li>Bring ${s.bundle.knives} or more knives and the whole order is ${h.esc(s.bundle.discount)} off.</li>
        <li>Every knife is inspected first. If it needs more than you booked, you get a text before any extra work.</li>
        <li>Mail-in orders add ${money(s.mailIn.returnShipping)} return shipping per box, with a ${s.mailIn.minimumKnives}-knife minimum.</li>
        <li>Not happy with an edge? Bring it back within ${s.retouchDays} days for a free redo.</li>
      </ul>
    </div>
    <div>
      <h2>Not taken right now</h2>
      <ul class="plain">${s.notTaken.map((n) => `<li>${h.esc(n)}</li>`).join('')}</ul>
    </div>
  </div>
  <div class="wrap">${ctaRow(h, ['how-it-works', 'How it works'])}</div>
</section>`,
  },

  // ---------------------------------------------------------------- how it works
  {
    slug: 'how-it-works',
    title: 'How it works',
    description: 'Drop off your knives in Lincoln or mail them in from anywhere in Nebraska. Steps, packing rules and turnaround.',
    body: (s, h) => `
<section class="page-head">
  <div class="wrap">
    <h1>How it works</h1>
    <p class="lead">Two ways in, the same work on every knife, back in ${h.esc(s.turnaround)}.</p>
  </div>
</section>
<section class="band">
  <div class="wrap two-col">
    <div id="drop-off"><h2>Drop off in Lincoln</h2>${dropOffSteps(s, h)}</div>
    <div id="mail-in"><h2>Mail them in</h2>${mailInSteps(s, h)}<p class="small">Open to ${h.esc(s.mailInArea)} addresses for now.</p></div>
  </div>
</section>
<section class="band band-grey">
  <div class="wrap narrow">
    <h2>Packing knives to mail</h2>
    <ul class="plain">
      <li>Fold a piece of cardboard over each edge and tape it shut, or use the knife's own sheath.</li>
      <li>Tape the knives together or to a piece of cardboard so they can't slide.</li>
      <li>Fill the gaps in the box with paper or bubble wrap. Shake it: nothing should move.</li>
      <li>Put a note inside with your name, phone number and order number.</li>
    </ul>
    <p>A loose blade can cut through a box. Wrapped knives arrive safely and so do the people handling them.</p>
  </div>
</section>
<section class="band">
  <div class="wrap narrow">
    <h2>What happens at the bench</h2>
    <ol class="steps">
      <li><strong>Tagged and inspected.</strong> Each knife gets a tag with your name. Damage is noted before any work.</li>
      <li><strong>Sharpened.</strong> A new, even edge along the full length of the blade.</li>
      <li><strong>Honed and tested.</strong> Burr removed, then a cut test.</li>
      <li><strong>Cleaned and wrapped.</strong> Ready for pickup or the box home.</li>
    </ol>
    ${ctaRow(h)}
  </div>
</section>`,
  },

  // ---------------------------------------------------------------- about
  {
    slug: 'about',
    title: 'About',
    description: 'Sotera Works is a knife sharpening shop in Lincoln, Nebraska, run by a working cook.',
    body: (s, h) => `
<section class="page-head">
  <div class="wrap">
    <h1>About Sotera Works</h1>
  </div>
</section>
<section class="band">
  <div class="wrap narrow prose">
    <p class="lead-dark">Sotera Works is a knife sharpening shop in Lincoln, Nebraska, run by a working cook.</p>
    <p>That shapes how the work is done. A kitchen knife lives a hard life: hours of prep, hard boards, the occasional trip through a dishwasher. The goal is an edge that holds up to that, not one that only looks good on the first cut.</p>
    <p>For now the shop does one thing: sharpening. Repairs and restoration will come later, once they can be done to the same standard.</p>
    <p>${h.esc(s.legalName)} is a registered Nebraska limited liability company.</p>
    ${ctaRow(h)}
  </div>
</section>`,
  },

  // ---------------------------------------------------------------- faq
  {
    slug: 'faq',
    title: 'Questions',
    description: 'Answers about knife sharpening at Sotera Works: how often to sharpen, serrated and Japanese knives, turnaround, payment and more.',
    body: (s, h) => {
      const qa = [
        ['How often should knives be sharpened?', 'For most home cooks, two to four times a year. A knife used every day for hours, like in a restaurant, needs it far more often. If it slides off a tomato skin instead of biting in, it\'s time.'],
        ['What\'s the difference between honing and sharpening?', 'Honing straightens an edge that has rolled over, and you can do it at home with a honing rod between sharpenings. Sharpening removes a little steel to make a new edge once honing stops helping.'],
        ['Does sharpening wear the knife out?', 'Every sharpening removes a small amount of steel. Careful work removes very little, so a good knife lasts decades of regular sharpening.'],
        ['Do you sharpen serrated knives?', `Yes. Bread and steak knives are ${s.otherServices.find((o) => /serrated/i.test(o.name))?.price || 'listed on the prices page'}.`],
        ['Do you sharpen Japanese knives?', 'Yes, both double-bevel and single-bevel. Single-bevel knives take more time and are priced a little higher.'],
        ['What don\'t you take?', s.notTaken.join('. ') + '.'],
        ['How long does it take?', `Usually ${s.turnaround} from drop-off. Mail-in orders add shipping time both ways.`],
        ['How do I pay?', 'Drop-off orders are paid at pickup, by card or cash. Mail-in orders are paid online when you order.'],
        ['Is sales tax added?', 'Yes. Prices on this site are before sales tax, which is added when you pay.'],
        ['What if I\'m not happy with the edge?', `Bring the knife back within ${s.retouchDays} days and it gets redone free.`],
        ['Do you work with restaurants?', `Yes, ask about regular pickup and volume pricing${s.email ? ` at ${s.email}` : ''}.`],
      ];
      return `
<section class="page-head">
  <div class="wrap"><h1>Questions</h1></div>
</section>
<section class="band">
  <div class="wrap narrow">
    <div class="faq">
      ${qa.map(([q, a]) => `<div class="qa"><h2>${h.esc(q)}</h2><p>${h.esc(a)}</p></div>`).join('')}
    </div>
    <p class="gap">Something else? ${h.contact.email ? `Email ${h.contact.email}` : `<a href="${h.link('contact')}">Get in touch</a>`}.</p>
  </div>
</section>`;
    },
  },

  // ---------------------------------------------------------------- contact
  {
    slug: 'contact',
    title: 'Contact and booking',
    description: 'Contact Sotera Works in Lincoln, Nebraska to book a knife drop-off or arrange a mail-in order.',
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
    </div>
    <div>
      <h2 id="book">Book a drop-off</h2>
      ${s.bookingUrl
        ? `<p>Pick a time that suits you. ${h.esc(s.dropOff)}</p><p class="actions"><a class="btn" href="${h.esc(s.bookingUrl)}">Choose a time</a></p>`
        : `<p>Send a message with how many knives you have and two or three times that suit you. You'll get a drop-off time and place back.</p>
           ${s.email ? `<p class="actions"><a class="btn" href="mailto:${h.esc(s.email)}?subject=${encodeURIComponent('Knife drop-off')}&amp;body=${encodeURIComponent('Number of knives:\nTimes that suit me:\n')}">Email to book</a></p>` : ''}`}
      <h2 id="mail-in" class="gap">Mail-in order</h2>
      ${s.mailInUrl
        ? `<p>Pay online for your knives and return shipping, then pack and post them.</p><p class="actions"><a class="btn" href="${h.esc(s.mailInUrl)}">Start a mail-in order</a></p>`
        : `<p>Send a message with how many knives you'd like to mail and you'll get the payment link and shipping address.</p>
           ${s.email ? `<p class="actions"><a class="btn btn-ghost" href="mailto:${h.esc(s.email)}?subject=${encodeURIComponent('Mail-in order')}">Email about mail-in</a></p>` : ''}`}
    </div>
  </div>
</section>`,
  },

  // ---------------------------------------------------------------- terms
  {
    slug: 'terms',
    title: 'Terms of service',
    description: 'Terms of service for knife sharpening by Sotera Works LLC.',
    body: (s, h) => `
<section class="page-head"><div class="wrap"><h1>Terms of service</h1></div></section>
<section class="band">
  <div class="wrap narrow prose">
    <p>These terms apply to every knife or tool left with ${h.esc(s.legalName)} ("Sotera Works") for sharpening, whether dropped off or mailed in.</p>
    <h2>Inspection</h2>
    <p>Every item is inspected before work starts. Existing damage, such as chips, cracks, bends, rust or loose handles, is noted. If an item needs more work than was booked, you are contacted first and nothing extra is done or charged without your approval.</p>
    <h2>The work</h2>
    <p>Sharpening removes a small amount of steel. Very old, thin or previously damaged blades can chip or crack during normal sharpening. Sotera Works may decline any item it judges unsafe or unsuitable to sharpen.</p>
    <h2>Liability</h2>
    <p>Sotera Works takes care with every item. If an item is damaged through our fault, our liability is limited to the cost of repair or a replacement of similar make and condition, up to $150 per item, unless a higher value was declared and accepted in writing before work started. We are not responsible for damage existing before drop-off, or for sentimental value.</p>
    <h2>Mail-in orders</h2>
    <p>You are responsible for packing and insuring knives sent to us. Return shipping is by insured USPS Priority Mail. Mail-in is available to ${h.esc(s.mailInArea)} addresses.</p>
    <h2>Payment</h2>
    <p>Drop-off orders are paid at pickup. Mail-in orders are paid when ordered. Prices are shown before sales tax, which is added at payment.</p>
    <h2>Redo guarantee</h2>
    <p>If you're not satisfied with an edge, return the item within ${s.retouchDays} days of pickup or delivery for a free redo. Refunds are given only for work that wasn't done.</p>
    <h2>Unclaimed items</h2>
    <p>If finished work isn't picked up within 60 days, we will contact you at least twice using the details you gave us. Items unclaimed 90 days after completion may be disposed of or sold to cover the cost of the work.</p>
    <h2>Contact</h2>
    <p>Questions about these terms: ${h.contact.email || 'see the contact page'}.</p>
  </div>
</section>`,
  },

  // ---------------------------------------------------------------- privacy
  {
    slug: 'privacy',
    title: 'Privacy',
    description: 'How Sotera Works LLC handles your personal information.',
    body: (s, h) => `
<section class="page-head"><div class="wrap"><h1>Privacy</h1></div></section>
<section class="band">
  <div class="wrap narrow prose">
    <h2>What we collect</h2>
    <p>Your name, phone number and email so we can tell you when your knives are ready, and your mailing address for mail-in orders. Nothing else.</p>
    <h2>How it's used</h2>
    <p>Only to do the work you asked for and to contact you about it. We don't sell or share your information, and we don't send marketing messages unless you ask for them.</p>
    <h2>Payments</h2>
    <p>Card payments are handled by our payment processor. We never see or store your full card number.</p>
    <h2>This website</h2>
    <p>This site doesn't use advertising trackers or set cookies.</p>
    <h2>Your information</h2>
    <p>To see, correct or delete what we hold about you, contact ${h.contact.email || 'us through the contact page'}.</p>
  </div>
</section>`,
  },

  // ---------------------------------------------------------------- 404
  {
    slug: '404',
    title: 'Page not found',
    description: 'This page does not exist.',
    body: (s, h) => `
<section class="page-head">
  <div class="wrap">
    <h1>That page doesn't exist.</h1>
    <p class="lead">Try the <a href="${h.link('')}">home page</a> or the <a href="${h.link('sharpening')}">prices</a>.</p>
  </div>
</section>`,
  },
];
