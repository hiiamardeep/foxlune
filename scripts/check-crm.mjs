// Run against an isolated local Foxlune instance. This creates synthetic leads.
import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { test } from "node:test";

const port = Number(process.env.CRM_TEST_PORT);
const password = process.env.CRM_TEST_PASSWORD;
assert.ok(
  Number.isInteger(port) && port > 0 && port < 65536 && password,
  "Pass CRM_TEST_PORT and CRM_TEST_PASSWORD for the isolated local preview.",
);

async function api(route, status, method = "GET", body, cookie) {
  const res = await fetch("http://127.0.0.1:" + port + "/api/" + route, {
    method,
    redirect: "manual",
    body: JSON.stringify(body),
    headers: { "Content-Type": "application/json", ...(cookie ? { cookie } : {}) },
  });
  assert.equal(res.status, status, method + " " + route);
  return res;
}

test("CRM capture, follow-ups, private notes, conversion and export", async () => {
  const login = await api("session", 204, "POST", { password });
  const cookie = login.headers.get("set-cookie")?.split(";")[0];
  assert.ok(cookie);
  const inbox = async () => (await api("enquiry", 200, "GET", undefined, cookie)).json();
  assert.equal((await inbox()).emailEnabled, false, "Email delivery must be disabled during tests");
  const message = "Isolated test " + randomUUID();
  const input = {
    name: "CRM Test",
    email: "lead@example.invalid",
    message,
    serviceRequested: "web-development",
    status: "Won",
    dealValue: 500,
  };
  await api("enquiry", 401);
  await api("enquiry", 401, "POST", { ...input, source: "Referral" });
  const receipt = await (await api("enquiry", 201, "POST", input)).json();
  assert.deepEqual(Object.keys(receipt).sort(), ["reference", "success"]);
  await api("enquiry", 409, "POST", input);
  const lead = (await inbox()).enquiries.find((l) => l.reference === receipt.reference);
  assert.equal(lead.status, "New");
  assert.equal(lead.dealValue, null);
  assert.equal(lead.alert, null);
  assert.ok(Math.abs(Date.parse(lead.followUpAt) - Date.now() - 86400000) < 30000);
  const route = "enquiry/" + lead.id;
  const patch = async (body, status = 200) => (await api(route, status, "PATCH", body, cookie)).json();
  await api(route, 401);
  await api(route, 401, "PATCH", { status: "Lost" });
  await api("enquiry/export-csv", 401);
  await patch({ dealValue: -1 }, 400);
  await patch({ followUpAt: "2026-02-30T12:00:00.000Z" }, 400);
  await patch({ status: "Invalid" }, 400);
  const note = "Private " + randomUUID();
  const { enquiry: edited } = await patch({
    updatedAt: lead.updatedAt,
    status: "Contacted",
    dealValue: 27000,
    note,
  });
  assert.ok(edited.activity.some((event) => event.body === note));
  await patch({ updatedAt: lead.updatedAt, status: "Lost" }, 409);
  await patch({
    updatedAt: edited.updatedAt,
    status: "Won",
    projectName: "Sample launch",
    projectStage: "In review",
    targetDate: "2030-03-02",
  });
  const { enquiry: won } = await (await api(route, 200, "GET", undefined, cookie)).json();
  assert.equal(won.followUpAt, null);
  assert.equal(won.projectName, "Sample launch");
  assert.ok(won.wonAt && won.dealValue === 27000);
  const csv = await (await api("enquiry/export-csv", 200, "GET", undefined, cookie)).text();
  assert.ok(csv.includes(won.reference) && csv.includes("Sample launch") && !csv.includes(note));
  await api("session", 204, "DELETE", undefined, cookie);
});
