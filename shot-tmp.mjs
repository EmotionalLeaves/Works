import { chromium } from 'playwright';
const b = await chromium.launch();
const ctx = await b.newContext({ viewport: { width: 1280, height: 900 } });
const pg = await ctx.newPage();
await pg.goto('file:///home/claude/works/dist-offline/404.html');
await pg.waitForTimeout(300);
await pg.screenshot({ path: '/tmp/404.jpg', type: 'jpeg', quality: 76, fullPage: true });
await b.close();
