import { createHash, timingSafeEqual } from "node:crypto";
import { getIronSession } from "iron-session";
import { cookies } from "next/headers";

export async function adminSession() {
  const password = process.env.ADMIN_PASSWORD;
  if (!password || password.length < 32) return null;
  return getIronSession<{ admin?: boolean }>(await cookies(), {
    cookieName: "foxlune_session",
    password: createHash("sha256").update("foxlune-session:").update(password).digest("hex"),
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
  const password = process.env.ADMIN_PASSWORD;
  if (!password || password.length < 32 || typeof input !== "string") return false;
  const digest = (text: string) => createHash("sha256").update(text).digest();
  return timingSafeEqual(digest(password), digest(input));
}

export async function isAdmin() {
  return (await adminSession())?.admin === true;
}

export function unauthorized() {
  return Response.json({ error: "Sign in required" }, { status: 401 });
}
