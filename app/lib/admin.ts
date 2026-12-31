import { createHash, createHmac, timingSafeEqual } from "node:crypto";
import { getIronSession } from "iron-session";
import { cookies } from "next/headers";

function adminConfig() {
  const password = process.env.ADMIN_PASSWORD;
  const secret = process.env.SESSION_SECRET;
  if (!password || password.trim().length < 8 || !secret || secret.length < 32) return null;
  return { password, secret };
}

export function adminConfigured() {
  return adminConfig() !== null;
}

export async function adminSession() {
  // Always read request cookies, even when secrets are only supplied at runtime.
  const store = await cookies();
  const config = adminConfig();
  if (!config) return null;
  // Bind cookies to both credentials so changing either one ends old sessions.
  const key = createHmac("sha256", config.secret).update(config.password).digest("hex");
  return getIronSession<{ admin?: boolean }>(store, {
    cookieName: "foxlune_session",
    password: key,
    ttl: 8 * 60 * 60,
    cookieOptions: {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "strict",
      path: "/",
    },
  });
}

export function validPassword(input: unknown) {
  const config = adminConfig();
  if (!config || typeof input !== "string") return false;
  const digest = (text: string) => createHash("sha256").update(text).digest();
  return timingSafeEqual(digest(config.password), digest(input));
}

export async function isAdmin() {
  return (await adminSession())?.admin === true;
}

export function unauthorized() {
  return Response.json({ error: "Sign in required" }, { status: 401 });
}
