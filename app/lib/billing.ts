import type { BillingDocument, DocumentKind } from "@prisma/client";
import { ist } from "./crm";

export type Line = { description: string; quantity: number; rate: number }; // rate in paise
export type Kind = DocumentKind;
export type Bill = Pick<
  BillingDocument,
  "id" | "number" | "kind" | "status" | "version" | "title" | "notes"
> & {
  items: Line[];
  dueDate: string;
  issuedAt: string | null;
  paidAt: string | null;
  decidedAt: string | null;
};
export type AdminBill = Bill & { enquiryId: string; quoteId: string | null };
export type BillingData = { documents: AdminBill[]; access: { enquiryId: string; expiresAt: string }[] };
export type PortalData = {
  name: string;
  businessName: string | null;
  project: { name: string; stage: string; target: string | null } | null;
  documents: Bill[];
};
export function billNumber(doc: Pick<Bill, "kind" | "number">) {
  return "FX-" + (doc.kind === "Quote" ? "Q" : "I") + "-" + String(doc.number).padStart(5, "0");
}
export const day = (offset = 0) => ist(Date.now() + offset * 86400000).slice(0, 10);
export const total = (items: Line[]) => items.reduce((sum, i) => sum + i.quantity * i.rate, 0);
export const amount = (value: number) =>
  (value / 100).toLocaleString("en-IN", {
    style: "currency",
    currency: "INR",
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
export function state(doc: Bill) {
  if (doc.status === "Issued" && doc.dueDate < day()) return doc.kind === "Invoice" ? "Overdue" : "Expired";
  return doc.status;
}
export function paise(value: string) {
  if (!/^\d{1,8}(\.\d{1,2})?$/.test(value)) return 0;
  const [whole, fraction = ""] = value.split(".");
  return Number(whole) * 100 + Number(fraction.padEnd(2, "0"));
}
