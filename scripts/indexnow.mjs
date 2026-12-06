// Tells Bing, Yandex, Seznam, Naver (IndexNow) which pages changed today. Google does not use IndexNow: it reads sitemap.xml.
import fs from 'fs';
const KEY = '535bdbc5274d5af149bf39ad409d67eb', HOST = 'closestasteroid.com', SITE = 'https://' + HOST;
const slug = d => d.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const arch = JSON.parse(fs.readFileSync('data/archive.json', 'utf8')), e = arch[arch.length - 1];
const des = [...new Set([e.des, e.ca && e.ca.des].filter(Boolean))];
let urls = ['/', '/fr/', '/archive/', '/fr/archives/', '/flybys/', '/fr/passages/', ...des.flatMap(d => ['/asteroid/' + slug(d) + '/', '/fr/asteroide/' + slug(d) + '/'])].map(u => SITE + u);
if (process.argv[2] === 'all') urls = [...fs.readFileSync('dist/sitemap.xml', 'utf8').matchAll(/<loc>([^<]+)<\/loc>/g)].map(m => m[1]); // whole site (manual run)
const res = await fetch('https://api.indexnow.org/indexnow', { method: 'POST', headers: { 'Content-Type': 'application/json; charset=utf-8' },
  body: JSON.stringify({ host: HOST, key: KEY, keyLocation: SITE + '/' + KEY + '.txt', urlList: urls }) });
console.log('IndexNow', res.status, urls.length, 'URLs');
