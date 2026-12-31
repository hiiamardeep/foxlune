import { createHash, createHmac, randomBytes, scrypt, timingSafeEqual } from "node:crypto";
import { getIronSession } from "iron-session";
import { cookies } from "next/headers";
import { database } from "./db";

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
  const store = await cookies();
  const config = adminConfig();
  if (!config) return null;
  const key = createHmac("sha256", config.secret).update(config.password).digest("hex");
  return getIronSession<{ admin?: boolean; version?: string }>(store, {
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

export function credential() {
  return database().adminCredential.findUnique({ where: { id: "primary" } });
}

function derive(password: string, salt: string) {
  return new Promise<Buffer>((resolve, reject) => {
    scrypt(password, salt, 64, { N: 32768, r: 8, p: 3, maxmem: 64 * 1024 * 1024 }, (err, hash) =>
      err ? reject(err) : resolve(hash),
    );
  });
}

export async function passwordHash(password: string) {
  const salt = randomBytes(16).toString("hex");
  return salt + ":" + (await derive(password, salt)).toString("hex");
}

export const digest = (text: string) => createHash("sha256").update(text).digest();

export async function validPassword(input: unknown, hash?: string | null) {
  const config = adminConfig();
  if (!config || typeof input !== "string" || input.length > 1024) return false;
  if (!hash) return timingSafeEqual(digest(config.password), digest(input));
  const [salt, saved] = hash.split(":");
  return timingSafeEqual(Buffer.from(saved, "hex"), await derive(input, salt));
}

export async function isAdmin() {
  const session = await adminSession();
  if (!session?.admin) return false;
  return session.version === (await credential())?.version;
}

export function unauthorized() {
  return Response.json({ error: "Sign in required" }, { status: 401 });
}
