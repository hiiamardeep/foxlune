// Writes synthetic data. Use only with a disposable local database.
import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { readFile } from "node:fs/promises";
import { test } from "node:test";

const port = Number(process.env.CRM_TEST_PORT);
const password = process.env.CRM_TEST_PASSWORD;
assert.ok(Number.isInteger(port) && port > 0 && port < 65536 && password);
const base = "http://127.0.0.1:" + port;
let cookie = "";
async function call(path, status = 200, method = "GET", body, admin = true) {
  const image = Buffer.isBuffer(body);
  const response = await fetch(base + path, {
    method,
    redirect: "manual",
    headers: {
      "User-Agent": "Twitterbot/1.0",
      "Content-Type": image ? "image/jpeg" : "application/json",
      ...(admin && cookie ? { cookie } : {}),
    },
    body: image ? body : JSON.stringify(body),
  });
  if (response.status !== status)
    assert.fail(
      method +
        " " +
        path +
        " expected " +
        status +
        " got " +
        response.status +
        " " +
        (await response.text()).slice(0, 200),
    );
  return response;
}
const api = async (...args) => (await call(...args)).json();
const page = async (path, status = 200) => (await call(path, status, "GET", undefined, false)).text();
test("Admin access, stage changes, costs and calendar", async () => {
  for (const path of ["/api/content", "/api/meetings"]) await call(path, 401);
  await call("/api/content", 401, "PUT", {});
  await call("/api/content/image", 401, "POST", Buffer.from("invalid"));
  await call("/api/meetings", 401, "POST", {});
  const login = await call("/api/session", 204, "POST", { password });
  cookie = login.headers.get("set-cookie").split(";")[0];
  assert.equal((await api("/api/enquiry")).emailEnabled, false);
  const { enquiry: lead } = await api("/api/enquiry", 201, "POST", {
    name: "Harbour Studio",
    email: "preview@example.invalid",
    businessName: "Harbour Studio",
    source: "Referral",
    message: randomUUID(),
    serviceRequested: "web-development / Business Websites",
  });
  const url = "/api/enquiry/" + lead.id;
  await call(url, 400, "PATCH", { deliveryCost: -1 });
  const { enquiry: won } = await api(url, 200, "PATCH", {
    updatedAt: lead.updatedAt,
    status: "Won",
    dealValue: 25000,
  });
  assert.equal(won.projectStage, "Planned");
  assert.equal(won.followUpAt, null);
  await call(url, 409, "PATCH", { updatedAt: lead.updatedAt, projectStage: "In review" });
  const { enquiry: project } = await api(url, 200, "PATCH", {
    updatedAt: won.updatedAt,
    projectStage: "In progress",
    targetDate: "2030-04-05",
    projectName: "New booking website",
    deliveryCost: 3500,
  });
  assert.equal(project.deliveryCost, 3500);
  assert.equal(project.projectStage, "In progress");
  assert.ok(project.activity.some((e) => e.body.includes("Delivery cost")));
  const bill = async (data, status = 200) => (await api("/api/billing", status, "POST", data)).document;
  const makeInvoice = async (title, rate) => {
    const draft = await bill(
      {
        action: "create",
        kind: "Invoice",
        enquiryId: lead.id,
        title,
        items: [{ description: title, quantity: 1, rate }],
        dueDate: "2030-04-05",
      },
      201,
    );
    return bill({ action: "issue", id: draft.id, version: draft.version });
  };
  const paid = await makeInvoice("Design deposit", 1000000);
  await bill({ action: "paid", id: paid.id, version: paid.version });
  await makeInvoice("Final payment", 1500000);
  const path = "/api/meetings";
  const input = { title: "Kickoff", startsAt: "2030-04-02T03:30:00.000Z", minutes: 45, enquiryId: lead.id };
  await call(path, 400, "POST", { ...input, minutes: 0 });
  const m = await api(path, 201, "POST", input);
  const edited = await api(path, 200, "PATCH", { ...m, title: "Revised kickoff" });
  assert.equal(edited.enquiryId, lead.id);
  assert.ok((await api(path)).some((x) => x.id === m.id && x.title === edited.title));
  await call(path, 409, "DELETE", m);
  await call(path, 204, "DELETE", edited);
  assert.ok(!(await api(path)).some((x) => x.id === m.id));
});
test("Versioned CMS, public pages, uploads, drafts and SEO", async () => {
  assert.ok(cookie);
  const endpoint = "/api/content";
  const original = await api(endpoint);
  let version = original.version;
  const c = structuredClone(original.content);
  async function update(content) {
    const next = await api(endpoint, 200, "PUT", { version, content });
    assert.equal(next.version, version + 1);
    version = next.version;
    return next;
  }
  const sample = await readFile("public/images/cafe.jpg");
  await call(endpoint + "/image", 400, "POST", Buffer.from("invalid"));
  const { key } = await api(endpoint + "/image", 201, "POST", sample);
  const media = "/media/" + key.slice(7);
  await page(media, 404);
  assert.equal((await call(media)).headers.get("content-type"), "image/jpeg");
  const service = {
    ...c.services[0],
    name: "Preview Service",
    slug: "preview-service",
    offerings: [],
    faq: [["Test question", "Test answer"]],
  };
  c.services.push(service);
  c.marketingPlans[0].price = "11234";
  c.websites[0].price = "12345";
  c.testimonials.push({ name: "Preview", company: "", quote: "Sample quote for tests", visible: true });
  c.pricingFaq.push(["Updated pricing question", "Updated pricing answer"]);
  c.work.unshift({
    ...c.work[0],
    slug: "preview-work",
    art: key,
    name: "Preview project",
    service: service.slug,
    visible: false,
    concept: false,
  });
  c.articles.unshift({
    ...c.articles[0],
    title: "Preview article",
    slug: "preview-article",
    published: "",
    image: key,
    service: service.slug,
    offering: "",
  });
  c.seo.push({ path: "/about", title: "Custom preview metadata", description: "Custom search text." });
  await call(endpoint, 400, "PUT", { version, content: { ...c, services: c.services.concat(service) } });
  for (const social of [
    { whatsapp: "0000000000" },
    { instagram: "https://instagram.com.example.invalid/test" },
    { facebook: "https://www.facebook.com/l.php?u=invalid" },
    { linkedin: "javascript:alert(1)" },
    { x: "https://x.com/account/status/123" },
    { youtube: "https://example.invalid/@test" },
  ]) {
    await call(endpoint, 400, "PUT", { version, content: { ...c, social } });
  }
  c.social = {
    whatsapp: "+1 (202) 555-0101",
    instagram: "https://instagram.com/sample.studio/?igsh=private-code",
    facebook: "sample.studio",
    linkedin: "https://www.linkedin.com/company/sample-studio/",
    youtube: "@sample-studio",
    x: "https://twitter.com/sample_studio",
  };
  try {
    await update(c);
    await call(endpoint, 409, "PUT", original);
    const contact = await page("/contact");
    const profiles = [
      "https://www.instagram.com/sample.studio/",
      "https://www.facebook.com/sample.studio",
      "https://www.linkedin.com/company/sample-studio",
      "https://www.youtube.com/@sample-studio",
      "https://x.com/sample_studio",
    ];
    for (const href of ["https://wa.me/12025550101", ...profiles]) {
      const anchors = [...contact.matchAll(/<a [^>]*>/g)].filter(([a]) => a.includes('href="' + href + '"'));
      assert.equal(anchors.length, 2, href + " in contact and footer");
      assert.ok(
        anchors.every(([a]) => a.includes('target="_blank"') && a.includes('rel="noopener noreferrer"')),
      );
    }
    assert.ok(!contact.includes("private-code"));
    const graph = JSON.parse(contact.match(/<script type="application\/ld\+json">(.*?)<\/script>/s)[1]);
    assert.deepEqual(graph["@graph"].find((item) => item["@type"] === "Organization").sameAs, profiles);
    assert.ok((await page("/about")).includes('aria-label="Chat on WhatsApp"'));
    assert.ok((await page("/")).includes("Sample quote for tests"));
    assert.ok((await page("/about")).includes("Custom preview metadata | Foxlune"));
    const pricing = await page("/pricing");
    for (const match of ["11,234", "12,345", "Updated pricing answer", "Preview Service"])
      assert.ok(pricing.includes(match), match);
    assert.ok((await page("/services/preview-service")).includes("Test answer"));
    assert.ok((await page("/contact?service=preview-service")).includes("Preview Service"));
    await page("/blog/preview-article", 404);
    await page("/portfolio/preview-work", 404);
    await page(media, 404);
    assert.ok(!(await page("/sitemap.xml")).includes("preview-article"));
    c.work[0].visible = true;
    c.articles[0].published = "2026-12-31";
    c.testimonials.at(-1).visible = false;
    c.social = { whatsapp: "wa.me/12025550102", instagram: "  " };
    await update(c);
    const changed = await page("/contact");
    assert.ok(changed.includes('href="https://wa.me/12025550102"'));
    assert.ok(!changed.includes("wa.me/12025550101") && !changed.includes("sample.studio"));
    c.social = { whatsapp: "" };
    await update(c);
    assert.ok(!(await page("/contact")).includes('class="social-links"'));
    assert.ok(!(await page("/")).includes("Sample quote for tests"));
    for (const path of ["/blog/preview-article", "/portfolio/preview-work"]) {
      assert.ok((await page("/sitemap.xml")).includes(path));
      assert.ok((await page(path)).includes(media));
    }
    assert.equal((await call(media, 200, "GET", undefined, false)).headers.get("content-type"), "image/jpeg");
    assert.equal(
      (await call("/share/blog--preview-article.png", 200, "GET", undefined, false)).headers.get(
        "content-type",
      ),
      "image/png",
    );
  } finally {
    if (version !== original.version) await update(original.content);
  }
  assert.ok(!(await page("/sitemap.xml")).includes("preview-article"));
  await page(media, 404);
});
