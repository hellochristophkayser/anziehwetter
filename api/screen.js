// Vercel-Variante: dieselbe Logik wie der Cloudflare Worker.
// Ohne KV-Speicher: aufgelöste PLZ werden im Speicher der Funktion gehalten.
import worker from '../src/index.js';

export const config = { runtime: 'edge' };

export default function handler(request) {
  const env = {
    DEFAULT_PLZ: process.env.DEFAULT_PLZ || '10245',
    RADAR: process.env.RADAR || 'on',
  };
  return worker.fetch(request, env);
}
