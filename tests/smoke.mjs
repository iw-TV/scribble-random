// Opens the demo in a real browser, scribbles and checks sum, language and layout.
import { chromium } from 'playwright';
import { createServer } from 'node:http';
import { mkdirSync, readFileSync } from 'node:fs';
const root = new URL('../', import.meta.url), shots = new URL('../test-results/', import.meta.url); mkdirSync(shots, { recursive: true });
const TYPE = { html: 'text/html', js: 'text/javascript', svg: 'image/svg+xml', woff2: 'font/woff2' };
const server = createServer((q, a) => { const f = new URL(q.url, 'http://x').pathname.slice(1) || 'index.html';
  try { const b = readFileSync(new URL(f, root)); a.writeHead(200, { 'content-type': TYPE[f.split('.').pop()] || 'text/plain' }); a.end(b); } catch { a.writeHead(404); a.end(); } }).listen(0);
await new Promise(r => server.once('listening', r));
const url = `http://localhost:${server.address().port}/`, failed = [];
const check = (name, ok, info = '') => { console.log(`${ok ? 'ok  ' : 'FAIL'} ${name}  ${info}`); if (!ok) failed.push(name); };
const browser = await chromium.launch({ executablePath: process.env.CHROMIUM || undefined });
for (const [width, height, locale, colorScheme] of [[360, 640, 'en-US', 'dark'], [393, 724, 'de-DE', 'light'], [1200, 800, 'de-DE', 'light']]) {
  const page = await (await browser.newContext({ viewport: { width, height }, locale, colorScheme })).newPage(), tag = `${width} ${locale}`;
  page.on('pageerror', e => check(`${tag}: no script error`, false, e.message));
  page.on('request', q => { if (!q.url().startsWith(url)) check(`${tag}: no request to others`, false, q.url()); });
  const fits = async view => { await page.waitForTimeout(350); const cut = await page.evaluate(() => [document.documentElement.scrollWidth > innerWidth ? 'page' : '', ...[...document.querySelectorAll('button,p,h1,h2,h3,a,span,b')].filter(e => { const r = e.getBoundingClientRect(); return r.width && (r.right > innerWidth + 1 || r.left < -1 || (e.clientWidth && e.scrollWidth > e.clientWidth + 1)); }).map(e => e.textContent)].filter(Boolean)); check(`${tag}: ${view} fits`, !cut.length, cut.join(', ')); await page.screenshot({ path: new URL(`${width}-${view}.png`, shots).pathname, fullPage: view !== 'imprint' }); };
  await page.goto(url); check(`${tag}: language from the device`, await page.evaluate(() => document.documentElement.lang) === locale.slice(0, 2)); await fits('start');
  for (const n of [2, 12, 6]) {
    await page.click(`#seg [data-n="${n}"]`); const r = await page.locator('#pad').boundingBox(), x = r.x + r.width / 2, y = r.y + r.height / 2, R = r.width;
    await page.mouse.move(x + R * .2, y); await page.mouse.down(); for (let i = 1; i < 14; i++) await page.mouse.move(x + R * .2 * Math.cos(i * .8), y + R * .17 * Math.sin(i * 1.1), { steps: 2 }); await page.mouse.up();
    await page.waitForSelector('#mid.big', { timeout: 20000 });
    const [a, b, c, v] = await page.evaluate(() => ['a', 'b', 'c', 'mid'].map(i => +document.getElementById(i).textContent));
    check(`${tag}: sum for ${n} fields`, a + b === c && (c - 1) % n + 1 === v && b >= 1 && b <= n, `${a} + ${b} = ${c}, field ${v}`);
  }
  await page.click('#run'); await page.waitForTimeout(600); await fits('result'); await page.click('#legal'); await fits('imprint'); await page.click('#done');
}
await browser.close(); server.close(); console.log(failed.length ? `${failed.length} failed` : 'All good'); process.exit(failed.length ? 1 : 0);
