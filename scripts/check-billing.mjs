// Synthetic data only. This check requires a disposable local database.
import { test } from "node:test";
import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { writeFile } from "node:fs/promises";
import { join } from "node:path";

const port = Number(process.env.CRM_TEST_PORT),
  password = process.env.CRM_TEST_PASSWORD;
assert(Number.isInteger(port) && port > 0 && port < 65536 && password);
async function call(path, cookie, body, status = 200, method = body ? "POST" : "GET") {
  const response = await fetch("http://127.0.0.1:" + port + "/api/" + path, {
    method,
    redirect: "manual",
    headers: { "Content-type": "application/json", ...(cookie ? { cookie } : {}) },
    body: JSON.stringify(body),
  });
  assert([status].flat().includes(response.status), method + " " + path + " returned " + response.status);
  return response;
}
function cookie(res) {
  const header = res.headers.get("set-cookie");
  assert(header.includes("HttpOnly"));
  return header.split(";")[0];
}
async function pdf(route, cookie, filename) {
  const res = await call(route, cookie);
  assert.match(res.headers.get("content-type"), /application\/pdf/);
  assert.match(res.headers.get("cache-control"), /no-store/);
  const file = Buffer.from(await res.arrayBuffer());
  assert.equal(file.subarray(0, 5).toString(), "%PDF-");
  assert(file.length > 5000);
  if (process.env.PDF_TEST_DIR) await writeFile(join(process.env.PDF_TEST_DIR, filename + ".pdf"), file);
}

test("Scoped access, quotation approval, conversion, billing lifecycle and private PDF exports", async () => {
  const admin = cookie(await call("session", null, { password }, 204));
  const secret = "Staff only " + randomUUID();
  const createLead = async (name) =>
    (
      await (
        await call(
          "enquiry",
          admin,
          {
            name,
            businessName: name + " Studio",
            email: "demo@example.invalid",
            message: randomUUID(),
            source: "Referral",
            serviceRequested: "mobile-app-development / Flutter App Development",
          },
          201,
        )
      ).json()
    ).enquiry;
  const lead = await createLead("Maya"),
    other = await createLead("Leela");
  await call(
    "enquiry/" + lead.id,
    admin,
    {
      status: "Won",
      projectName: "Booking app",
      projectStage: "In progress",
      targetDate: "2030-03-02",
      note: secret,
      dealValue: 30499,
    },
    200,
    "PATCH",
  );
  const access = async (enquiryId, action = "invite") =>
    (await call("billing/access", admin, { enquiryId, action })).json();
  const token = async (id) => new URL((await access(id)).link).hash.slice(1);
  const open = async (token) => cookie(await call("portal/session", null, { token }));
  const key = await token(lead.id),
    client = await open(key),
    second = await open(await token(other.id));
  const portal = async (client) => (await call("portal", client)).json();
  await call("billing", client, undefined, 401);
  await call("billing/access", client, { action: "invite", enquiryId: other.id }, 401);
  await call("portal", admin, undefined, 401);
  await call("portal/session", null, { token: lead.reference }, 401);
  const view = await portal(client);
  assert.equal(view.project.stage, "In progress");
  assert.equal(view.project.name, "Booking app");
  assert.deepEqual(Object.keys(view).sort(), ["businessName", "documents", "name", "project"]);
  assert(!JSON.stringify(view).includes(secret));
  const items = [
    { description: "Flutter prototype and booking journey", quantity: 1, rate: 1500000 },
    { description: "Android and iOS device checks", quantity: 2, rate: 250075 },
  ];
  const base = {
    action: "create",
    title: "Mobile booking app",
    enquiryId: lead.id,
    kind: "Quote",
    dueDate: "2030-03-31",
    notes: "Includes a review meeting and setup notes.\nDesign handover · കേരളം",
    items,
  };
  const submit = async (body, status = 200) =>
    (await (await call("billing", admin, body, status)).json()).document;
  const change = async (doc, action, status = 200) =>
    submit({ id: doc.id, version: doc.version, action }, status);
  await submit({ ...base, items: [{ ...items[0], rate: -1 }] }, 400);
  await submit({ ...base, items: [{ ...items[0], quantity: 1.3 }] }, 400);
  await submit({ ...base, dueDate: "2030-02-30" }, 400);
  await submit({ ...base, dueDate: "2020-03-31" }, 400);
  const draft = await submit({ ...base, status: "Issued", total: 1 }, 201);
  assert.equal(draft.status, "Draft");
  assert.equal((await portal(client)).documents.length, 0);
  const route = "portal/" + draft.id + "/pdf";
  await call(route, client, undefined, 404);
  await call("billing/" + draft.id + "/pdf", client, undefined, 401);
  const updated = await submit({
    ...base,
    action: "edit",
    title: "Court reservation app",
    id: draft.id,
    version: draft.version,
  });
  await change(draft, "issue", 409);
  const quote = await change(updated, "issue");
  await change(quote, "paid", 409);
  await change(quote, "convert", 409);
  await submit({ ...base, action: "edit", id: quote.id, version: quote.version }, 409);
  assert.equal((await portal(client)).documents[0].title, "Court reservation app");
  assert.equal((await portal(second)).documents.length, 0);
  await call(route, second, undefined, 404);
  await pdf(route, client, "quotation");
  const decision = { id: quote.id, version: quote.version, decision: "Accepted" };
  await call("portal", second, decision, 404);
  await call("portal", client, { ...decision, decision: "Paid" }, 400);
  await call("portal", client, decision);
  await call("portal", client, decision, 409);
  const accepted = (await portal(client)).documents[0];
  assert.equal(accepted.status, "Accepted");
  const invoice = await change(accepted, "convert", 201);
  await change(accepted, "convert", 409);
  assert.deepEqual(invoice.items, items);
  assert.equal((await portal(client)).documents.length, 1);
  const issued = await change(invoice, "issue");
  assert.equal(issued.kind, "Invoice");
  await call("portal", client, { ...decision, id: issued.id, version: issued.version }, 404);
  const paid = await change(issued, "paid");
  assert.equal((await portal(client)).documents[0].status, "Paid");
  await pdf("billing/" + paid.id + "/pdf", admin, "invoice");
  const reversed = await change(paid, "unpaid");
  assert.equal(reversed.paidAt, null);
  await change(reversed, "paid");
  const spare = await submit({ ...base, enquiryId: other.id }, 201);
  const declined = await change(spare, "issue");
  await call("portal", second, { id: declined.id, version: declined.version, decision: "Declined" });
  assert.equal((await portal(second)).documents[0].status, "Declined");
  const big = await submit(
    {
      ...base,
      items: Array.from({ length: 30 }, (_, i) => ({
        description: "Delivery " + (i + 1) + " · " + "Review, testing and submission planning. ".repeat(4),
        quantity: 3,
        rate: 110001,
      })),
      notes: "Further details. ".repeat(80),
    },
    201,
  );
  await pdf("billing/" + big.id + "/pdf", admin, "multipage");
  await change(big, "void");
  assert.equal((await portal(client)).documents.length, 2);
  const newer = await open(await token(lead.id));
  await call("portal", client, undefined, 401);
  await call("portal/session", null, { token: key }, 401);
  await call(route, newer);
  await access(lead.id, "revoke");
  await call(route, newer, undefined, 401);
  await call("portal", newer, undefined, 401);
  const overview = await (await call("billing", admin)).json();
  assert(!JSON.stringify(overview).includes("tokenHash"));
  await call("session", admin, undefined, 204, "DELETE");
});

test("Portal requests require one admin decision and a matching enquiry", async () => {
  const admin = cookie(await call("session", null, { password }, 204));
  const email = randomUUID() + "@example.invalid";
  const create = async (email) =>
    (
      await (
        await call(
          "enquiry",
          admin,
          {
            email,
            name: "Portal tester",
            source: "Referral",
            message: randomUUID(),
          },
          201,
        )
      ).json()
    ).enquiry;
  const lead = await create(email);
  const other = await create("different@example.invalid");
  const path = "portal/requests";
  const input = { name: lead.name, email: email.toUpperCase(), project: "Test project" };
  const submit = async (body) => {
    const response = await call(path, null, body, 202);
    assert.match(response.headers.get("cache-control"), /no-store/);
    assert.deepEqual(await response.json(), { received: true });
    assert(!response.headers.has("set-cookie"));
  };
  const queue = async () => (await (await call("enquiry", admin)).json()).portalRequests;
  const pending = async () => (await queue()).filter((row) => row.email === email);
  await call(path, null, { ...input, email: "bad" }, 400);
  await call(path, null, undefined, 405);
  await call("enquiry", null, undefined, 401);
  await submit(input);
  await submit({ ...input, name: "Duplicate" });
  const rows = await pending();
  assert.equal(rows.length, 1);
  assert.equal(rows[0].name, input.name);
  const endpoint = "billing/access";
  const approval = { action: "approve", requestId: rows[0].id, enquiryId: lead.id };
  await call(endpoint, null, approval, 401);
  await call(endpoint, null, { ...approval, action: "decline" }, 401);
  await call(endpoint, admin, { ...approval, enquiryId: other.id }, 400);
  assert.equal((await pending()).length, 1);
  const previous = await (await call(endpoint, admin, { action: "invite", enquiryId: lead.id })).json();
  const decisions = await Promise.all([1, 2].map(() => call(endpoint, admin, approval, [200, 409])));
  assert.deepEqual(decisions.map((r) => r.status).sort(), [200, 409]);
  const { link } = await decisions.find((r) => r.ok).json();
  assert.equal((await pending()).length, 0);
  await call("portal/session", null, { token: new URL(previous.link).hash.slice(1) }, 401);
  const client = cookie(await call("portal/session", null, { token: new URL(link).hash.slice(1) }));
  assert.equal((await (await call("portal", client)).json()).name, lead.name);
  await submit(input);
  const decline = { action: "decline", requestId: (await pending())[0].id };
  await call(endpoint, client, decline, 401);
  await call(endpoint, admin, decline);
  await call(endpoint, admin, { ...approval, requestId: decline.requestId }, 409);
  await call("portal", client);
  await call(endpoint, admin, { action: "revoke", enquiryId: lead.id });
  await call("portal", client, undefined, 401);
  const unknown = randomUUID() + "@example.invalid";
  await submit({ ...input, email: unknown });
  await call(endpoint, admin, {
    action: "decline",
    requestId: (await queue()).find((r) => r.email === unknown).id,
  });
  await call("session", admin, undefined, 204, "DELETE");
});
