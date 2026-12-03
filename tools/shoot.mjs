// Takes one real screenshot of a page with the system's Chrome.
//   node tools/shoot.mjs <url> <out.png|out.jpg> [width=768] [height=480] [dpr=1.6667] [waitMs=900]
// The game frame is 768x480 logical px; at dpr 5/3 the capture is 1280x800.
// Prints any console error the page raised, so a broken module is seen at once.
import { createRequire } from 'node:module';
const require = createRequire('/Users/zay/makefun/zai/node_modules/');
const { chromium } = require('playwright-core');

const [url, out, w = '768', h = '480', dpr = '1.6667', wait = '900'] = process.argv.slice(2);
if (!url || !out) { console.error('usage: node tools/shoot.mjs <url> <out> [w] [h] [dpr] [waitMs]'); process.exit(2); }

const browser = await chromium.launch({ channel: 'chrome', headless: true });
const page = await browser.newPage({ viewport: { width: Number(w), height: Number(h) }, deviceScaleFactor: Number(dpr) });
const errors = [];
page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
page.on('pageerror', (e) => errors.push(String(e)));
await page.goto(url, { waitUntil: 'load' });
await page.evaluate(() => document.fonts && document.fonts.ready);
await page.waitForTimeout(Number(wait));
await page.screenshot({ path: out, type: out.endsWith('.png') ? 'png' : 'jpeg', ...(out.endsWith('.png') ? {} : { quality: 88 }) });
await browser.close();
if (errors.length) { console.log('PAGE ERRORS:\n' + errors.slice(0, 12).join('\n')); process.exitCode = 1; }
else console.log('ok', out);
