/* Shared helpers for the API. Files starting with "_" are not exposed as routes by Vercel. */
const crypto = require('crypto');
const { OAuth2Client } = require('google-auth-library');
const { Redis } = require('@upstash/redis');

const FIELDS = ['name', 'email', 'address', 'phone', 'surprise', 'hobby', 'food', 'fun', 'never', 'notes', 'sizes'];
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

let _redis, _oauth;
const redis = () => (_redis ||= new Redis({
  url: process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL,
  token: process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN,
}));
const oauth = () => (_oauth ||= new OAuth2Client());

const normEmail = (e) => String(e || '').trim().toLowerCase();
const adminEmails = () => (process.env.ADMIN_EMAILS || '').split(',').map(normEmail).filter(Boolean);

/* Verifies the Google ID token sent as "Authorization: Bearer <token>". Returns {email, name} or null. */
async function authenticate(req) {
  const h = req.headers.authorization || '';
  const token = h.startsWith('Bearer ') ? h.slice(7) : '';
  if (!token || !process.env.GOOGLE_CLIENT_ID) return null;
  try {
    const ticket = await oauth().verifyIdToken({ idToken: token, audience: process.env.GOOGLE_CLIENT_ID });
    const p = ticket.getPayload();
    if (!p || !p.email || !p.email_verified) return null;
    return { email: normEmail(p.email), name: p.name || '' };
  } catch (e) {
    return null;
  }
}

const isAdmin = (u) => adminEmails().includes(u.email);
const strip = (p) => { if (!p) return null; const o = {}; FIELDS.forEach((k) => { if (p[k]) o[k] = p[k]; }); return o; };
const clean = (v, n) => String(v == null ? '' : v).trim().slice(0, n);

/* nobody draws themselves or an exclusion, and no two people draw each other */
function pairing(ids, excluded) {
  const n = ids.length;
  for (let t = 0; t < 20000; t++) {
    const p = ids.map((_, i) => i);
    for (let i = n - 1; i > 0; i--) { const j = crypto.randomInt(i + 1); [p[i], p[j]] = [p[j], p[i]]; }
    if (p.every((g, i) => g !== i && !excluded(ids[i], ids[g]) && p[g] !== i)) return p;
  }
  return null;
}

function send(res, status, body) {
  res.statusCode = status;
  res.setHeader('Content-Type', 'application/json');
  res.setHeader('Cache-Control', 'no-store');
  res.end(JSON.stringify(body));
}

module.exports = { FIELDS, EMAIL_RE, redis, normEmail, authenticate, isAdmin, strip, clean, pairing, send };
