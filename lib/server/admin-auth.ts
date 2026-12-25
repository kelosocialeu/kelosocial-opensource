import crypto from "node:crypto";

export function isAdminDid(did: string): boolean {
  return (process.env.ADMIN_DIDS || "").split(",").map((value) => value.trim()).filter(Boolean).includes(did);
}

function requiredSecret(name: string): string {
  const value = process.env[name] || "";
  if (value.length < 32) throw new Error(`${name} doit contenir au moins 32 caractères.`);
  return value;
}

function safeEqual(left: string, right: string): boolean {
  const a = Buffer.from(left); const b = Buffer.from(right);
  return a.length === b.length && crypto.timingSafeEqual(a, b);
}

export function verifyAdminPassword(value: string): boolean {
  const expected = process.env.ADMIN_PASSWORD || "";
  return Boolean(expected && value && safeEqual(value, expected));
}

function decodeBase32(value: string): Buffer {
  const alphabet = "ABCDEFGHIJKLMNOPQRSTUVWXYZ234567";
  const normalized = value.toUpperCase().replace(/=+$/g, "").replace(/\s/g, "");
  let bits = "";
  for (const char of normalized) {
    const index = alphabet.indexOf(char);
    if (index < 0) throw new Error("ADMIN_TOTP_SECRET doit être une clé Base32 valide.");
    bits += index.toString(2).padStart(5, "0");
  }
  const bytes: number[] = [];
  for (let i = 0; i + 8 <= bits.length; i += 8) bytes.push(parseInt(bits.slice(i, i + 8), 2));
  return Buffer.from(bytes);
}

function totpAt(secret: string, counter: number): string {
  const message = Buffer.alloc(8); message.writeBigUInt64BE(BigInt(counter));
  const digest = crypto.createHmac("sha1", decodeBase32(secret)).update(message).digest();
  const offset = digest[digest.length - 1] & 0x0f;
  const binary = digest.readUInt32BE(offset) & 0x7fffffff;
  return String(binary % 1_000_000).padStart(6, "0");
}

export function verifyAdminTotp(code: string): boolean {
  const secret = process.env.ADMIN_TOTP_SECRET || "";
  if (!secret || !/^\d{6}$/.test(code)) return false;
  const counter = Math.floor(Date.now() / 30_000);
  for (const drift of [-1, 0, 1]) if (safeEqual(totpAt(secret, counter + drift), code)) return true;
  return false;
}

function sign(payload: string): string {
  return crypto.createHmac("sha256", requiredSecret("ADMIN_SESSION_SECRET")).update(payload).digest("base64url");
}

export function createAdminToken(did: string, ttlSeconds: number): string {
  const expires = Math.floor(Date.now() / 1000) + ttlSeconds;
  const payload = `${did}:${expires}`;
  return `${expires}.${sign(payload)}`;
}

export function verifyAdminToken(token: string | undefined, did: string): boolean {
  if (!token) return false;
  const [expiresText, signature, extra] = token.split(".");
  if (!expiresText || !signature || extra) return false;
  const expires = Number(expiresText);
  if (!Number.isSafeInteger(expires) || expires <= Math.floor(Date.now() / 1000)) return false;
  try { return safeEqual(signature, sign(`${did}:${expires}`)); } catch { return false; }
}