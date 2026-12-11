// Daily preview image: a real screenshot of today's home page (the 3D view of today's asteroid),
// saved as public/og.jpg (link previews of the site and of the Bluesky post) + public/og.json (which asteroid, which day).
// Needs the site built in dist/ and Chrome (preinstalled on GitHub runners). Usage: node scripts/snapshot.mjs
import fs from 'fs';
import http from 'http';
import path from 'path';
import puppeteer from 'puppeteer-core';

const arch = JSON.parse(fs.readFileSync('data/archive.json', 'utf8')), e = arch[arch.length - 1];
const CHROME = process.env.CHROME_PATH || ['/usr/bin/google-chrome', '/usr/bin/google-chrome-stable', '/usr/bin/chromium', '/usr/bin/chromium-browser'].find(p => fs.existsSync(p));
if (!CHROME) { console.error('snapshot: no Chrome found'); process.exit(1); }

const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webp': 'image/webp', '.jpg': 'image/jpeg', '.png': 'image/png', '.woff2': 'font/woff2', '.svg': 'image/svg+xml', '.ico': 'image/x-icon' };
const server = http.createServer((req, res) => {
  let p = path.join('dist', decodeURIComponent(req.url.split('?')[0]));
  if (fs.existsSync(p) && fs.statSync(p).isDirectory()) p = path.join(p, 'index.html');
  if (!fs.existsSync(p)) { res.writeHead(404); return res.end(); }
  res.writeHead(200, { 'Content-Type': TYPES[path.extname(p)] || 'application/octet-stream' });
  fs.createReadStream(p).pipe(res);
}).listen(0);
const port = server.address().port;

const browser = await puppeteer.launch({ executablePath: CHROME, headless: true, args: ['--no-sandbox', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
try {
  const page = await browser.newPage();
  await page.setViewport({ width: 1200, height: 700, deviceScaleFactor: 1 }); // a bit taller: the ad strip at the bottom falls outside the 1200x630 picture
  // the outside world (ads, analytics) is not needed for the picture
  await page.setRequestInterception(true);
  page.on('request', r => (r.url().startsWith(`http://localhost:${port}`) || r.url().startsWith('data:') ? r.continue() : r.abort()));
  await page.goto(`http://localhost:${port}/`, { waitUntil: 'networkidle0', timeout: 60000 });
  await page.addStyleTag({ content: '#controls,#hint,#sitefoot,#more,#pad,header nav,#shareBtn,.heroabout{display:none!important}' });
  await page.waitForFunction(() => document.body.classList.contains('ready'), { timeout: 60000 });
  await new Promise(r => setTimeout(r, 8000)); // let textures and the asteroid finish drawing
  const shown = await page.evaluate(() => document.querySelector('#hero h1, #hero')?.textContent || '');
  if (!shown.includes(e.des)) throw new Error(`the page shows another asteroid than ${e.des}`);
  // the site's address written on the picture: on X the post carries no clickable link (a link costs 13 times more there)
  await page.evaluate(() => { const l = document.querySelector('a.logo'); if (l) l.textContent = 'closestasteroid.com'; });
  await page.screenshot({ path: 'public/og.jpg', type: 'jpeg', quality: 85, clip: { x: 0, y: 0, width: 1200, height: 630 } });
  fs.writeFileSync('public/og.json', JSON.stringify({ des: e.des, date: new Date().toISOString().slice(0, 10) }) + '\n');
  console.log('snapshot: public/og.jpg now shows', e.des);
} finally {
  await browser.close();
  server.close();
}
