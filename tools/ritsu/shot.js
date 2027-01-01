const { chromium } = require('playwright'), http = require('http'), fs = require('fs'), path = require('path');
const ROOT = path.join(__dirname, '../../ritsu'), MT = { html: 'text/html', js: 'text/javascript', css: 'text/css', jpg: 'image/jpeg' };
exports.open = async (o = {}) => {
  const srv = http.createServer((q, r) => { const f = path.join(ROOT, decodeURIComponent(q.url.split('?')[0]).replace(/\/$/, '/index.html')); fs.readFile(f, (e, b) => { if (e) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'content-type': MT[f.split('.').pop()] || 'text/plain' }); r.end(b); }); }).listen(0);
  const br = await chromium.launch({ args: o.nogl ? ['--disable-gpu', '--disable-3d-apis'] : ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const ctx = await br.newContext({ viewport: o.vp || { width: 1280, height: 800 }, deviceScaleFactor: 1, hasTouch: !!o.touch, isMobile: !!o.touch, reducedMotion: o.calm ? 'reduce' : 'no-preference' });
  const pg = await ctx.newPage(), err = []; pg.on('pageerror', e => err.push('ERR ' + e.message + (e.stack || '').split('\n')[1])); pg.on('console', m => { if (m.type() === 'error' && !/404|ERR_/.test(m.text())) err.push(m.text()); }); pg.on('requestfailed', r => err.push('NG ' + r.url().slice(0, 90)));
  pg.on('response', r => { if (r.status() === 404 && !/favicon/.test(r.url())) err.push('404 ' + r.url()); });
  await pg.goto(`http://localhost:${srv.address().port}/index.html`, { waitUntil: 'load' }); await pg.evaluate(() => document.fonts.ready);
  return { pg, ctx, err, close: async () => { await br.close(); srv.close(); } };
};
