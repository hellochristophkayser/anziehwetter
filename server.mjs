// Google Cloud Run (Belgien, seit 02.12.2026): derselbe Worker wie auf Vercel/Cloudflare, als kleiner Node-Server.
// Wege wie vercel.json: / → JSON für TRMNL, /screen.svg → Bild, /preview → Vorschau.
import http from 'node:http';
import worker from './src/index.js';

const env = { DEFAULT_PLZ: process.env.DEFAULT_PLZ || '10245', RADAR: process.env.RADAR || 'on' };

http.createServer(async (req, res) => {
  try {
    const url = new URL(req.url, `https://${req.headers.host || 'localhost'}`);
    const r = await worker.fetch(new Request(url, { method: req.method, headers: req.headers }), env);
    res.writeHead(r.status, Object.fromEntries(r.headers));
    res.end(Buffer.from(await r.arrayBuffer()));
  } catch (e) {
    res.writeHead(500, { 'content-type': 'text/plain' });
    res.end('Fehler');
    console.error(e);
  }
}).listen(+(process.env.PORT || 8080));
