import { cookies } from "next/headers";
import type { BillingDocument, Prisma } from "@prisma/client";
import { database } from "./db";
import { digest } from "./admin";
import { type Bill, type Line, day, total } from "./billing";

export const privateHeaders = {
  "Cache-Control": "private, no-store",
  "X-Robots-Tag": "noindex, nofollow",
  "Referrer-Policy": "no-referrer",
};
export const json = (body: unknown, status = 200) => Response.json(body, { status, headers: privateHeaders });
export const problem = (error: string, status = 400) => json({ error }, status);
export const conflict = () => problem("This document changed. Refresh and try again.", 409);
export const missing = () => problem("Document not found.", 404);
export async function readInput(request: Request) {
  const h = request.headers;
  if (h.has("sec-fetch-site") && h.get("sec-fetch-site") !== "same-origin") return null;
  if (!h.get("content-type")?.startsWith("application/json") || Number(h.get("content-length")) > 32768)
    return null;
  const value = await request.json().catch(() => null);
  return value && typeof value === "object" && !Array.isArray(value) ? value : null;
}

export function toBill(d: BillingDocument): Bill {
  return {
    id: d.id,
    number: d.number,
    kind: d.kind,
    title: d.title,
    status: d.status,
    version: d.version,
    notes: d.notes,
    items: d.items as Line[],
    dueDate: d.dueDate.toISOString().slice(0, 10),
    issuedAt: d.issuedAt?.toISOString() ?? null,
    paidAt: d.paidAt?.toISOString() ?? null,
    decidedAt: d.decidedAt?.toISOString() ?? null,
  };
}
export function draftData(body: Record<string, unknown>) {
  const { title, items, notes = "", dueDate } = body;
  if (
    typeof title !== "string" ||
    !title.trim() ||
    title.length > 150 ||
    typeof notes !== "string" ||
    notes.length > 1500 ||
    !Array.isArray(items) ||
    !items.length ||
    items.length > 30 ||
    typeof dueDate !== "string" ||
    !/^\d{4}-\d\d-\d\d$/.test(dueDate) ||
    dueDate < day() ||
    !Number.isFinite(Date.parse(dueDate)) ||
    new Date(dueDate).toISOString().slice(0, 10) !== dueDate
  )
    return null;
  const lines: Line[] = [];
  for (const item of items) {
    const { description, rate, quantity } = item ?? {};
    if (
      typeof description !== "string" ||
      !description.trim() ||
      description.length > 180 ||
      !Number.isSafeInteger(quantity) ||
      quantity < 1 ||
      quantity > 9999 ||
      !Number.isSafeInteger(rate) ||
      rate < 1 ||
      rate > 9999999999
    )
      return null;
    lines.push({ description: description.trim().replace(/\s+/g, " "), quantity, rate });
  }
  if (total(lines) > 99999999999) return null;
  return {
    title: title.trim().replace(/\s+/g, " "),
    notes: notes
      .trim()
      .replace(/\r\n?/g, "\n")
      .replace(/\n{3,}/g, "\n\n"),
    items: lines,
    dueDate: new Date(dueDate),
  };
}
export function log(tx: Prisma.TransactionClient, enquiryId: string, body: string) {
  return tx.enquiryActivity.create({ data: { enquiryId, kind: "billing", body } });
}
export const portalCookie = "foxlune_client";
export const portalOptions = {
  httpOnly: true,
  secure: process.env.NODE_ENV === "production",
  sameSite: "strict" as const,
  path: "/api/portal",
};
export async function grantFor(token: unknown) {
  if (typeof token !== "string" || !/^[-_a-zA-Z0-9]{43}$/.test(token)) return null;
  return database().clientAccess.findUnique({
    where: { tokenHash: digest(token).toString("hex"), expiresAt: { gt: new Date() } },
    select: { enquiryId: true, expiresAt: true },
  });
}
export async function portalGrant() {
  return grantFor((await cookies()).get(portalCookie)?.value);
}
export const sharedDocs = { issuedAt: { not: null }, status: { not: "Draft" as const } };
