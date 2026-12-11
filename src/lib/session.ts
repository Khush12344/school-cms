/**
 * Signed session tokens for per-school admin logins and the /superadmin dashboard.
 * Uses Web Crypto (HMAC-SHA256) only, so it runs in both the Edge middleware
 * and Node server code. No database access in here.
 */

export const SESSION_COOKIE = "school_admin_session";
export const SUPERADMIN_COOKIE = "school_superadmin_session";
export const REMEMBER_ME_SECONDS = 30 * 24 * 60 * 60; // 30 days
export const SHORT_SESSION_SECONDS = 12 * 60 * 60; // 12 hours when "Remember Me" is off
export const SUPERADMIN_SESSION_SECONDS = 12 * 60 * 60;

export type SessionPayload = {
  /** AdminUser.id */
  uid: string;
  /** School.id - strictly binds this session to one tenant */
  sid: string;
  /** AdminUser.sessionVersion at login time */
  v: number;
  /** Expiry, seconds since epoch */
  exp: number;
};

export type SuperadminSessionPayload = {
  role: "superadmin";
  /** Short SHA-256 fingerprint of SUPERADMIN_PASSWORD so rotation invalidates old sessions */
  pf: string;
  exp: number;
};

const encoder = new TextEncoder();

function toBase64Url(bytes: Uint8Array): string {
  let binary = "";
  for (let i = 0; i < bytes.length; i++) binary += String.fromCharCode(bytes[i]);
  return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

function fromBase64Url(value: string) {
  const padded = value.replace(/-/g, "+").replace(/_/g, "/") + "===".slice((value.length + 3) % 4);
  const binary = atob(padded);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
  return bytes;
}

async function getKey(): Promise<CryptoKey> {
  const secret = process.env.SESSION_SECRET;
  if (!secret || secret.length < 32) {
    throw new Error("SESSION_SECRET must be set to a random string of at least 32 characters.");
  }
  return crypto.subtle.importKey("raw", encoder.encode(secret), { name: "HMAC", hash: "SHA-256" }, false, [
    "sign",
    "verify",
  ]);
}

async function signPayload(payload: unknown): Promise<string> {
  const body = toBase64Url(encoder.encode(JSON.stringify(payload)));
  const key = await getKey();
  const signature = new Uint8Array(await crypto.subtle.sign("HMAC", key, encoder.encode(body)));
  return `${body}.${toBase64Url(signature)}`;
}

async function verifySignedPayload<T>(token: string | undefined | null): Promise<T | null> {
  if (!token) return null;
  const [body, signature] = token.split(".");
  if (!body || !signature) return null;
  try {
    const key = await getKey();
    const valid = await crypto.subtle.verify("HMAC", key, fromBase64Url(signature), encoder.encode(body));
    if (!valid) return null;
    return JSON.parse(new TextDecoder().decode(fromBase64Url(body))) as T;
  } catch {
    return null;
  }
}

export async function signSession(payload: SessionPayload): Promise<string> {
  return signPayload(payload);
}

export async function verifySession(token: string | undefined | null): Promise<SessionPayload | null> {
  const payload = await verifySignedPayload<Partial<SessionPayload>>(token);
  if (!payload) return null;
  if (
    typeof payload.uid !== "string" ||
    typeof payload.sid !== "string" ||
    typeof payload.v !== "number" ||
    typeof payload.exp !== "number"
  ) {
    return null;
  }
  if (payload.exp * 1000 < Date.now()) return null;
  return { uid: payload.uid, sid: payload.sid, v: payload.v, exp: payload.exp };
}

export async function passwordFingerprint(password: string): Promise<string> {
  const digest = await crypto.subtle.digest("SHA-256", encoder.encode(password));
  return toBase64Url(new Uint8Array(digest)).slice(0, 16);
}

export async function signSuperadminSession(password: string): Promise<string> {
  const pf = await passwordFingerprint(password);
  const exp = Math.floor(Date.now() / 1000) + SUPERADMIN_SESSION_SECONDS;
  return signPayload({ role: "superadmin", pf, exp } satisfies SuperadminSessionPayload);
}

export async function verifySuperadminSession(token: string | undefined | null): Promise<boolean> {
  const configured = process.env.SUPERADMIN_PASSWORD;
  if (!configured || configured.length < 8) return false;
  const payload = await verifySignedPayload<Partial<SuperadminSessionPayload>>(token);
  if (!payload || payload.role !== "superadmin" || typeof payload.pf !== "string" || typeof payload.exp !== "number") {
    return false;
  }
  if (payload.exp * 1000 < Date.now()) return false;
  const expectedPf = await passwordFingerprint(configured);
  return payload.pf === expectedPf;
}
