import type { Enquiry, EnquiryActivity, EnquiryAlert, PortalRequest } from "@prisma/client";

export const stages = ["New", "Contacted", "Interested", "Proposal Sent", "Negotiation", "Won", "Lost"];
export const projects = ["Planned", "In progress", "In review", "Delivered", "On hold"];
export const sources = ["Referral", "Phone", "Walk-in", "Email", "Social media", "Other"];
export const closed = (stage: string) => stage === "Won" || stage === "Lost";
type Wire<T> = {
  [K in keyof T]: T[K] extends Date | null ? (null extends T[K] ? string | null : string) : T[K];
};
export type Lead = Wire<Enquiry> & { alert: Wire<EnquiryAlert> | null };
export type AccessRequest = Wire<PortalRequest>;
export type Detail = Lead & { activity: Wire<EnquiryActivity>[] };

export const money = (amount: number) => "₹" + amount.toLocaleString("en-IN");
export const ist = (time: string | number) =>
  new Date(new Date(time).getTime() + 330 * 60000).toISOString().slice(0, 16);
export const stamp = (time: string | number, clock = false) =>
  new Date(time).toLocaleString("en-IN", {
    timeZone: "Asia/Kolkata",
    day: "numeric",
    month: "short",
    year: "numeric",
    ...(clock ? { hour: "numeric", minute: "2-digit", hour12: true } : {}),
  });
export const due = (l: Lead, now: number) => !!l.followUpAt && Date.parse(l.followUpAt) <= now;
export const serviceName = (value: string | null) =>
  value
    ?.split(" / ")
    .map((s, i) =>
      i === 0
        ? s
            .replaceAll("-", " ")
            .replace(/\b\w/g, (c) => c.toUpperCase())
            .replace(/^It /, "IT ")
        : s,
    )
    .join(" · ") || "Unspecified";
