import { cookies } from "next/headers";
import { createHash, timingSafeEqual } from "node:crypto";
import { SignJWT, jwtVerify } from "jose";

export const ADMIN_COOKIE_NAME = "webnext_admin_session";
const SESSION_SECONDS = 60 * 60 * 8;

function getSessionKey() {
  const secret = process.env.SESSION_SECRET;
  if (!secret || secret.length < 32) return null;
  return new TextEncoder().encode(secret);
}

function safeEqual(left: string, right: string) {
  const a = createHash("sha256").update(left, "utf8").digest();
  const b = createHash("sha256").update(right, "utf8").digest();
  return timingSafeEqual(a, b);
}

export function isAdminConfigReady() {
  return Boolean(
    process.env.ADMIN_EMAIL?.trim() &&
    process.env.ADMIN_PASSWORD &&
    getSessionKey()
  );
}

export async function verifyAdminCredentials(email: string, password: string) {
  const expectedEmail = process.env.ADMIN_EMAIL?.trim().toLowerCase();
  const expectedPassword = process.env.ADMIN_PASSWORD;

  if (!expectedEmail || !expectedPassword || !getSessionKey()) return false;

  const emailMatches = safeEqual(email.trim().toLowerCase(), expectedEmail);
  const passwordMatches = safeEqual(password, expectedPassword);
  return emailMatches && passwordMatches;
}

export async function createAdminToken(email: string) {
  const key = getSessionKey();
  if (!key) throw new Error("SESSION_SECRET must contain at least 32 characters.");

  return new SignJWT({ role: "admin", email })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime("8h")
    .sign(key);
}

export async function getAdminSession(): Promise<{ email: string } | null> {
  const key = getSessionKey();
  if (!key) return null;

  const store = await cookies();
  const token = store.get(ADMIN_COOKIE_NAME)?.value;
  if (!token) return null;

  try {
    const verified = await jwtVerify(token, key, { algorithms: ["HS256"] });
    if (verified.payload.role !== "admin" || typeof verified.payload.email !== "string") {
      return null;
    }
    return { email: verified.payload.email };
  } catch {
    return null;
  }
}

export const ADMIN_SESSION_SECONDS = SESSION_SECONDS;
