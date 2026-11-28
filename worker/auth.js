// Password hashing, signed session tokens and cookies. Web Crypto only, so the
// same code runs in Cloudflare Workers and in Node for tests.

const te = new TextEncoder();

// Workers caps PBKDF2 at 100,000 iterations.
export const ITERATIONS = 100000;
export const SESSION_DAYS = 30;
export const COOKIE = "__Host-epr_session";
export const MIN_PASSWORD = 10;
export const MAX_PASSWORD = 200;

export function b64u(bytes) {
  let binary = "";
  for (const b of new Uint8Array(bytes)) binary += String.fromCharCode(b);
  return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}
export function fromB64u(text) {
  const padded = text.replace(/-/g, "+").replace(/_/g, "/") + "===".slice((text.length + 3) % 4);
  return Uint8Array.from(atob(padded), c => c.charCodeAt(0));
}

export function randomBytes(n) {
  return crypto.getRandomValues(new Uint8Array(n));
}
export const randomToken = (n = 32) => b64u(randomBytes(n));

// Temporary passwords skip look-alike characters (0/O, 1/l/I).
const PW_CHARS = "abcdefghijkmnpqrstuvwxyzABCDEFGHJKLMNPQRSTUVWXYZ23456789";
export function randomPassword(length = 14) {
  const out = [];
  // Rejection sampling keeps every character equally likely.
  while (out.length < length) {
    for (const b of randomBytes(length * 2)) {
      if (b < 256 - (256 % PW_CHARS.length) && out.length < length) out.push(PW_CHARS[b % PW_CHARS.length]);
    }
  }
  return out.join("");
}

// Comparison whose time does not depend on where the inputs differ.
export function timingSafeEqual(a, b) {
  const x = te.encode(String(a));
  const y = te.encode(String(b));
  let diff = x.length ^ y.length;
  for (let i = 0; i < Math.max(x.length, y.length); i++) diff |= (x[i] ?? 0) ^ (y[i] ?? 0);
  return diff === 0;
}

export async function hashPassword(password, salt, iterations = ITERATIONS) {
  const key = await crypto.subtle.importKey("raw", te.encode(password), "PBKDF2", false, ["deriveBits"]);
  const bits = await crypto.subtle.deriveBits({ name: "PBKDF2", hash: "SHA-256", salt, iterations }, key, 256);
  return b64u(bits);
}

export async function newPasswordRecord(password) {
  const salt = randomBytes(16);
  return { hash: await hashPassword(password, salt), salt: b64u(salt), iterations: ITERATIONS };
}

export async function verifyPassword(password, record) {
  const hash = await hashPassword(password, fromB64u(record.salt), record.iterations);
  return timingSafeEqual(hash, record.hash);
}

// Used when the username does not exist, so a failed sign-in takes the same
// time either way and does not reveal which usernames are real.
const DUMMY = { salt: "AAAAAAAAAAAAAAAAAAAAAA", hash: "x", iterations: ITERATIONS };
export const burnPasswordCheck = password => verifyPassword(password, DUMMY).then(() => false);

export function passwordProblem(password, { username = "" } = {}) {
  if (typeof password !== "string" || password.length < MIN_PASSWORD) return "Use at least " + MIN_PASSWORD + " characters.";
  if (password.length > MAX_PASSWORD) return "Use at most " + MAX_PASSWORD + " characters.";
  if (username && password.toLowerCase().includes(username.toLowerCase())) return "Don't include your username in the password.";
  if (/^(.)\1+$/.test(password)) return "Choose a password that isn't one repeated character.";
  return null;
}

// ---------- Session tokens: base64url(JSON payload) + "." + HMAC-SHA256 ----------

const keyCache = new Map();
async function hmacKey(secret) {
  if (!secret || secret.length < 32) throw Error("SESSION_SECRET must be set (32+ characters).");
  if (!keyCache.has(secret)) {
    keyCache.set(secret, await crypto.subtle.importKey("raw", te.encode(secret), { name: "HMAC", hash: "SHA-256" }, false, ["sign", "verify"]));
  }
  return keyCache.get(secret);
}

export async function signSession(secret, { userId, version, role }, now = Date.now()) {
  const payload = b64u(te.encode(JSON.stringify({ u: userId, v: version, r: role, e: now + SESSION_DAYS * 864e5 })));
  const signature = b64u(await crypto.subtle.sign("HMAC", await hmacKey(secret), te.encode(payload)));
  return payload + "." + signature;
}

export async function verifySession(secret, token, now = Date.now()) {
  if (typeof token !== "string" || token.length > 600) return null;
  const [payload, signature, extra] = token.split(".");
  if (!payload || !signature || extra !== undefined) return null;
  let ok = false;
  try {
    ok = await crypto.subtle.verify("HMAC", await hmacKey(secret), fromB64u(signature), te.encode(payload));
  } catch {
    return null;
  }
  if (!ok) return null;
  try {
    const data = JSON.parse(new TextDecoder().decode(fromB64u(payload)));
    if (!Number.isInteger(data.u) || !Number.isInteger(data.v) || typeof data.e !== "number" || data.e < now) return null;
    return { userId: data.u, version: data.v, role: data.r, expires: data.e };
  } catch {
    return null;
  }
}

// ---------- Cookies ----------

export function readCookie(request, name = COOKIE) {
  const header = request.headers.get("Cookie") ?? "";
  for (const part of header.split(";")) {
    const index = part.indexOf("=");
    if (index > -1 && part.slice(0, index).trim() === name) return part.slice(index + 1).trim();
  }
  return null;
}

export const sessionCookie = token =>
  COOKIE + "=" + token + "; Path=/; Secure; HttpOnly; SameSite=Lax; Max-Age=" + SESSION_DAYS * 86400;
export const clearedCookie = () => COOKIE + "=; Path=/; Secure; HttpOnly; SameSite=Lax; Max-Age=0";
