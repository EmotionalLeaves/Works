import { chromium } from 'playwright';
const b = await chromium.launch();
const ctx = await b.newContext({ viewport: { width: 816, height: 1056 } });
const pg = await ctx.newPage();
await pg.goto('file:///home/claude/works/dist-offline/sharpening/index.html');
await pg.emulateMedia({ media: 'print' });
await pg.waitForTimeout(400);
await pg.screenshot({ path: '/tmp/print-prices.jpg', type: 'jpeg', quality: 72, fullPage: true });
await b.close();
