import 'dotenv/config';
import express from 'express';
import jwt from 'jsonwebtoken';
import { OAuth2Client } from 'google-auth-library';
import { timingSafeEqual, randomBytes, scryptSync } from 'node:crypto';
import { users } from './users-db.js';

const app = express();
const port = Number(process.env.PORT || 4000);
const clientId = process.env.GOOGLE_CLIENT_ID;
const sessionSecret = process.env.SESSION_SECRET;
const googleClient = new OAuth2Client(clientId);
const cookieName = 'careerflow_session';
const failedAuth = new Map();

app.disable('x-powered-by');
app.use(express.json({ limit: '12kb', type: 'application/json' }));

function rateLimitAuth(req, res, next) {
  const now = Date.now();
  const key = req.ip || 'unknown';
  const current = failedAuth.get(key);
  if (!current || now - current.startedAt > 15 * 60 * 1000) {
    failedAuth.set(key, { startedAt: now, count: 0 });
  }
  const bucket = failedAuth.get(key);
  if (bucket.count >= 20) return res.status(429).json({ error: 'Too many sign-in attempts. Please wait and try again.' });
  req.authAttempt = () => { bucket.count += 1; };
  next();
}

function setSession(res, user) {
  const token = jwt.sign(user, sessionSecret, { expiresIn: '7d', issuer: 'careerflow-ai' });
  const secure = process.env.NODE_ENV === 'production' ? '; Secure' : '';
  res.setHeader('Set-Cookie', `${cookieName}=${encodeURIComponent(token)}; HttpOnly; SameSite=Lax; Path=/; Max-Age=604800${secure}`);
}

function readSession(req) {
  const raw = req.headers.cookie?.split(';').map(part => part.trim()).find(part => part.startsWith(`${cookieName}=`));
  if (!raw || !sessionSecret) return null;
  try { return jwt.verify(decodeURIComponent(raw.slice(cookieName.length + 1)), sessionSecret, { issuer: 'careerflow-ai' }); }
  catch { return null; }
}

function publicUser(row) {
  return { id: row.id, email: row.email, name: row.name, picture: row.picture || '' };
}

function validEmail(email) {
  return typeof email === 'string' && email.length <= 254 && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

function passwordHash(password, salt = randomBytes(16).toString('hex')) {
  const hash = scryptSync(password, salt, 64).toString('hex');
  return `scrypt$${salt}$${hash}`;
}

function passwordMatches(password, stored) {
  if (!stored) return false;
  const [scheme, salt, expectedHex] = stored.split('$');
  if (scheme !== 'scrypt' || !salt || !expectedHex) return false;
  const actual = scryptSync(password, salt, 64);
  const expected = Buffer.from(expectedHex, 'hex');
  return actual.length === expected.length && timingSafeEqual(actual, expected);
}

function issueSession(res, row) {
  const user = publicUser(row);
  setSession(res, user);
  return user;
}

app.post('/api/auth/signup', rateLimitAuth, (req, res) => {
  if (!sessionSecret) return res.status(503).json({ error: 'Account sessions are not configured on the server.' });
  const name = typeof req.body?.name === 'string' ? req.body.name.trim().slice(0, 100) : '';
  const email = typeof req.body?.email === 'string' ? req.body.email.trim().toLowerCase() : '';
  const password = req.body?.password;
  if (name.length < 2) return res.status(400).json({ error: 'Enter your name to create an account.' });
  if (!validEmail(email)) return res.status(400).json({ error: 'Enter a valid email address.' });
  if (typeof password !== 'string' || password.length < 8 || password.length > 128) return res.status(400).json({ error: 'Password must be between 8 and 128 characters.' });
  try {
    const result = users.insertEmailUser.run(name, email, passwordHash(password), new Date().toISOString());
    const row = users.findById.get(Number(result.lastInsertRowid));
    return res.status(201).json({ user: issueSession(res, row) });
  } catch (error) {
    if (String(error.code).includes('CONSTRAINT') || /UNIQUE constraint failed/i.test(error.message || '')) return res.status(409).json({ error: 'An account with this email already exists. Sign in instead.' });
    console.error('Account creation failed:', error.message);
    return res.status(500).json({ error: 'Could not create your account right now.' });
  }
});

app.post('/api/auth/login', rateLimitAuth, (req, res) => {
  if (!sessionSecret) return res.status(503).json({ error: 'Account sessions are not configured on the server.' });
  const email = typeof req.body?.email === 'string' ? req.body.email.trim().toLowerCase() : '';
  const password = req.body?.password;
  if (!validEmail(email) || typeof password !== 'string' || password.length > 128) {
    req.authAttempt();
    return res.status(401).json({ error: 'Email or password is incorrect.' });
  }
  const row = users.findByEmail.get(email);
  if (!row || !passwordMatches(password, row.password_hash)) {
    req.authAttempt();
    return res.status(401).json({ error: 'Email or password is incorrect.' });
  }
  users.updateLastLogin.run(new Date().toISOString(), row.id);
  return res.json({ user: issueSession(res, row) });
});

app.post('/api/auth/google', rateLimitAuth, async (req, res) => {
  if (!clientId || !sessionSecret) return res.status(503).json({ error: 'Google sign-in is not configured on the server.' });
  const credential = req.body?.credential;
  if (typeof credential !== 'string' || credential.length > 10000) return res.status(400).json({ error: 'A valid Google credential is required.' });
  try {
    const ticket = await googleClient.verifyIdToken({ idToken: credential, audience: clientId });
    const payload = ticket.getPayload();
    if (!payload?.sub || !payload.email || !payload.email_verified) return res.status(401).json({ error: 'Google did not return a verified account.' });
    const email = payload.email.toLowerCase();
    let row = users.findByGoogleSub.get(payload.sub);
    if (!row) {
      const existing = users.findByEmail.get(email);
      if (existing) {
        if (existing.google_sub && existing.google_sub !== payload.sub) return res.status(409).json({ error: 'This email is connected to a different Google account.' });
        users.linkGoogleAccount.run(payload.sub, payload.picture || '', new Date().toISOString(), existing.id);
        row = users.findById.get(existing.id);
      } else {
        const result = users.insertGoogleUser.run(payload.name || email.split('@')[0], email, payload.sub, payload.picture || '', new Date().toISOString());
        row = users.findById.get(Number(result.lastInsertRowid));
      }
    } else {
      users.updateLastLogin.run(new Date().toISOString(), row.id);
    }
    return res.json({ user: issueSession(res, row) });
  } catch (error) {
    if (String(error.code).includes('CONSTRAINT') || /UNIQUE constraint failed/i.test(error.message || '')) return res.status(409).json({ error: 'This Google account could not be linked to the existing account.' });
    req.authAttempt();
    return res.status(401).json({ error: 'Google sign-in could not be verified. Please try again.' });
  }
});

app.get('/api/auth/me', (req, res) => {
  const session = readSession(req);
  if (!session) return res.status(401).json({ error: 'Not signed in.' });
  const row = users.findById.get(session.id);
  if (!row) return res.status(401).json({ error: 'Not signed in.' });
  return res.json({ user: publicUser(row) });
});

app.post('/api/auth/logout', (_req, res) => {
  res.setHeader('Set-Cookie', `${cookieName}=; HttpOnly; SameSite=Lax; Path=/; Max-Age=0${process.env.NODE_ENV === 'production' ? '; Secure' : ''}`);
  res.status(204).end();
});

app.use((error, _req, res, _next) => {
  if (error instanceof SyntaxError && 'body' in error) return res.status(400).json({ error: 'The request body must be valid JSON.' });
  console.error('Auth API error:', error.message);
  return res.status(500).json({ error: 'The authentication service could not complete the request.' });
});

app.listen(port, () => console.log(`Careerflow auth API listening on http://localhost:${port}`));
