import { cookies } from "next/headers";
import { grantFor, json, portalCookie, portalOptions, problem, readInput } from "../../../lib/billing-server";

export async function POST(request: Request) {
  const input = await readInput(request);
  const store = await cookies();
  const grant = await grantFor(input?.token);
  if (!grant) {
    store.set(portalCookie, "", { ...portalOptions, maxAge: 0 });
    return problem("This link is invalid or expired. Ask Foxlune for a new link.", 401);
  }
  store.set(portalCookie, input.token, { ...portalOptions, expires: grant.expiresAt });
  return json({ ok: true });
}
export async function DELETE() {
  const store = await cookies();
  store.set(portalCookie, "", { ...portalOptions, maxAge: 0 });
  return json({ ok: true });
}
