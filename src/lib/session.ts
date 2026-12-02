import { createHash, createHmac, timingSafeEqual } from 'node:crypto';

// Admin session: `<expiry ms>.<HMAC of expiry>` in an httpOnly cookie. No state on the server;
// changing ADMIN_SECRET logs every admin out.
export const SESSION_COOKIE = 'vg_admin';
export const SESSION_TTL_MS = 8 * 60 * 60 * 1000;

function secret() {
  const s = process.env.ADMIN_SECRET;
  if (!s || s.length < 32) throw new Error('ADMIN_SECRET is missing or shorter than 32 characters (see .env.example)');
  return s;
}
const hmac = (v: string) => createHmac('sha256', secret()).update(v).digest('base64url');
const sha = (v: string) => createHash('sha256').update(v).digest();
const same = (a: Buffer, b: Buffer) => a.length === b.length && timingSafeEqual(a, b);

export const signSession = (now = Date.now()) => { const exp = String(now + SESSION_TTL_MS); return `${exp}.${hmac(exp)}`; };

export function verifySession(value: string | undefined, now = Date.now()) {
  if (!value) return false;
  const [exp, sig] = value.split('.');
  if (!exp || !sig || !/^\d+$/.test(exp) || Number(exp) < now) return false;
  try { return same(Buffer.from(sig), Buffer.from(hmac(exp))); }
  catch (e) { console.error(String(e)); return false; } // unconfigured secret: nobody is an admin, the site keeps working
}

export const adminConfigured = () => !!process.env.ADMIN_PASSWORD && (process.env.ADMIN_SECRET?.length ?? 0) >= 32;

/** Constant-time compare (hashing first makes both sides the same length). */
export function checkPassword(given: string) {
  const real = process.env.ADMIN_PASSWORD;
  return !!real && same(sha(given), sha(real));
}
