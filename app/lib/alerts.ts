import { report } from "./diagnostics";
import { absolute } from "./origin";
import { after } from "next/server";
import { database } from "./db";

export function emailEnabled() {
  return Boolean(
    process.env.RESEND_API_KEY?.trim() &&
    process.env.EMAIL_FROM?.trim() &&
    /^[^\s,@]+@[^\s,@]+\.[^\s,@]+$/.test(process.env.ENQUIRY_NOTIFY_TO || ""),
  );
}

async function deliver() {
  const db = database();
  const alerts = await db.enquiryAlert.findMany({
    where: {
      acceptedAt: null,
      attempts: { lt: 4 },
      nextAttemptAt: { lte: new Date() },
      enquiry: { createdAt: { gt: new Date(Date.now() - 23 * 3600000) } },
    },
    orderBy: { nextAttemptAt: "asc" },
    take: 4,
  });
  for (const { enquiryId, attempts } of alerts) {
    const claimed = await db.enquiryAlert.updateMany({
      where: { enquiryId, attempts, acceptedAt: null },
      data: {
        attempts: { increment: 1 },
        nextAttemptAt: new Date(Date.now() + [1, 5, 30, 60][attempts] * 60000),
      },
    });
    if (!claimed.count) continue;
    // No customer data, notes or request-derived URLs leave the CRM.
    const dashboard = absolute("/dashboard");
    const response = await fetch("https://api.resend.com/emails", {
      method: "POST",
      signal: AbortSignal.timeout(8000),
      headers: {
        Authorization: "Bearer " + process.env.RESEND_API_KEY,
        "Content-Type": "application/json",
        "Idempotency-Key": "foxlune-enquiry-" + enquiryId,
      },
      body: JSON.stringify({
        from: process.env.EMAIL_FROM,
        to: [process.env.ENQUIRY_NOTIFY_TO],
        subject: "New enquiry · Foxlune",
        text:
          "You have a new website enquiry. Sign in to review it and schedule a follow-up.\n\n" + dashboard,
      }),
    }).catch((error) => {
      report("alert.delivery.failed", error);
      return null;
    });
    if (response && !response.ok) report("alert.delivery.rejected", undefined, { status: response.status });
    if (response?.ok)
      await db.enquiryAlert.update({ where: { enquiryId }, data: { acceptedAt: new Date() } });
  }
}

// The outbox survives service restarts. Retry on the next dashboard refresh or new enquiry.
export function processAlerts() {
  if (emailEnabled())
    after(async () => {
      try {
        await deliver();
      } catch (error) {
        report("alert.queue.failed", error);
      }
    });
}
