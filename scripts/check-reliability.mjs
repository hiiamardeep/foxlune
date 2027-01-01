// Run after npm run build. Only connects to a disposable local Postgres instance.
// The test starts a separate production server and never touches its parent's Next cache.
import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { randomUUID } from "node:crypto";
import { once } from "node:events";
import { cp, mkdtemp, readFile, rm, symlink } from "node:fs/promises";
import { createServer, connect } from "node:net";
import { Agent, get } from "node:http";
import { tmpdir } from "node:os";
import { resolve, join } from "node:path";
import { test } from "node:test";
import { setTimeout as wait } from "node:timers/promises";

const host = "127.0.0.1";
const pgPort = Number(process.env.TEST_PG_PORT);
assert.ok(
  Number.isInteger(pgPort) && pgPort > 0 && pgPort < 65536,
  "Provide TEST_PG_PORT for the disposable local postgres database",
);

async function listen(server) {
  server.listen(0, host);
  await once(server, "listening");
  return server.address().port;
}

test(
  "Production startup, safe retries, cache fallback, recovery and redacted logging",
  { timeout: 45000 },
  async (t) => {
    const dir = await mkdtemp(join(tmpdir(), "foxlune-test-"));

    await cp(".next", join(dir, ".next"), {
      recursive: true,
      filter: (source) => ![".next/cache", ".next/dev"].includes(source),
    });
    for (const name of ["node_modules", "public", "app", "package.json", "next.config.js"])
      await symlink(resolve(name), join(dir, name));
    const free = createServer();
    const port = await listen(free);
    await new Promise((done) => free.close(done));

    // Simulate a sleeping database without stopping or reconfiguring Postgres.
    const connections = new Set();
    let mode = "offline",
      attempts = 0;
    const gateway = createServer((client) => {
      attempts++;
      connections.add(client);
      client.on("error", () => client.destroy());
      client.on("close", () => connections.delete(client));
      if (mode === "slow") return;
      if (mode !== "online") {
        if (mode === "wake") mode = "online";
        client.destroy();
        return;
      }
      const upstream = connect(pgPort, host);
      upstream.on("error", () => client.destroy());
      upstream.on("close", () => client.destroy());
      client.on("close", () => upstream.destroy());
      client.pipe(upstream).pipe(client);
    });
    const gatewayPort = await listen(gateway);
    function disconnect(next) {
      mode = next;
      for (const conn of connections) conn.destroy();
    }
    const password = randomUUID(),
      secret = randomUUID(),
      privateValue = randomUUID();
    const database = "postgresql://postgres@" + host + ":" + gatewayPort + "/postgres";
    const { scripts } = JSON.parse(await readFile("package.json", "utf8"));
    const args = scripts.start.replace("0.0.0.0", host).split(" ");
    assert.equal(args.shift(), "next");
    const child = spawn(process.execPath, [resolve("node_modules/next/dist/bin/next"), ...args], {
      cwd: dir,
      env: {
        ...process.env,
        PORT: String(port),
        NODE_ENV: "production",
        DATABASE_URL: database,
        DIRECT_URL: database,
        ADMIN_PASSWORD: password,
        SESSION_SECRET: secret,
        RESEND_API_KEY: "",
        EMAIL_FROM: "",
        ENQUIRY_NOTIFY_TO: "",
      },
      stdio: ["ignore", "pipe", "pipe"],
    });
    let output = "";
    for (const stream of [child.stdout, child.stderr]) stream.on("data", (data) => (output += data));
    const agent = new Agent({ keepAlive: true, maxSockets: 1 });
    t.after(async () => {
      agent.destroy();
      if (child.exitCode === null && child.signalCode === null) {
        const exit = once(child, "exit");
        child.kill("SIGTERM");
        const limit = setTimeout(() => child.kill("SIGKILL"), 3000);
        await exit;
        clearTimeout(limit);
      }
      disconnect("offline");
      gateway.close();
      await rm(dir, { recursive: true, force: true });
    });
    const logs = () =>
      output
        .split("\n")
        .filter((line) => line.startsWith('{"app":"foxlune"'))
        .map((line) => JSON.parse(line));
    const id = "abcd1234-1234-4567";
    let cookie = "";
    async function call(path, status = 200, method = "GET", body, admin = false) {
      const binary = Buffer.isBuffer(body);
      const res = await fetch("http://" + host + ":" + port + path, {
        method,
        redirect: "manual",
        signal: AbortSignal.timeout(12000),
        headers: {
          connection: "close",
          "user-agent": "Twitterbot/1.0",
          "rndr-id": id,
          "content-type": binary ? "image/jpeg" : "application/json",
          ...(admin ? { cookie } : {}),
        },
        body: binary ? body : JSON.stringify(body),
      });
      assert.equal(res.status, status, method + " " + path.split("?")[0] + " returned " + res.status);
      return res;
    }
    const html = async (path) => (await call(path)).text();
    for (let i = 0; i < 120 && !output.includes("Ready in"); i++) await wait(100);
    assert.ok(output.includes("Ready in"), "Local Next server failed to start");
    async function probe() {
      const req = get({ host, port, path: "/health", agent });
      const [response] = await once(req, "response");
      assert.equal(response.statusCode, 200);
      assert.match(response.headers["keep-alive"] || "", /timeout=70\b/);
      response.resume();
      await once(response, "end");
      return req.reusedSocket;
    }
    assert.equal(await probe(), false);
    assert.equal(attempts, 0);
    const pages = await Promise.all(["/", "/pricing", "/about", "/login"].map(html));
    assert.ok(pages.every((page) => page.includes("Foxlune") && !page.includes("Application error")));
    assert.equal(attempts, 3, "Concurrent pages should share a single checkout and two retries");
    assert.ok(logs().some((e) => e.event === "cms.read.failed" && e.fallback === "bundled"));
    await html("/");
    assert.equal(attempts, 3, "Outage cooldown");
    mode = "wake";
    const session = await call("/api/session", 204, "POST", { password });
    cookie = session.headers.get("set-cookie").split(";")[0];
    assert.equal(attempts, 5, "Second login connection should succeed");
    const original = await (await call("/api/content", 200, "GET", undefined, true)).json();
    // Let the outage cooldown and the previous five-second keep-alive expire.
    await wait(6100);
    assert.equal(await probe(), true, "HTTP connection should remain reusable after six idle seconds");
    agent.destroy();
    const firstPublished = original.content.articles.find((a) => a.published);
    if (firstPublished)
      assert.ok(
        (await html("/blog")).includes("/blog/" + firstPublished.slug),
        "Automatic recovery after cold fallback",
      );
    let version = original.version;
    async function save(content) {
      const response = await call("/api/content", 200, "PUT", { version, content }, true);
      version = (await response.json()).version;
    }
    try {
      const image = await (
        await call("/api/content/image", 201, "POST", await readFile("public/images/cafe.jpg"), true)
      ).json();
      const media = "/media/" + image.key.slice(7);
      const content = structuredClone(original.content);
      content.work[0].art = image.key;
      content.work[0].visible = true;
      content.articles.unshift({
        ...content.articles[0],
        title: privateValue,
        slug: "test-draft",
        published: "",
      });
      content.seo = content.seo.filter((item) => item.path !== "/");
      content.seo.push({ path: "/", title: "Published reliability test", description: "Local data" });
      await save(content);
      assert.match(await html("/"), /Published reliability test/);
      const bytes = Buffer.from(await (await call(media)).arrayBuffer());
      assert.ok(bytes.length > 1024);
      assert.ok(!(await html("/blog")).includes(privateValue));

      // Invalidate the normal cache and interrupt the very next read. A successful
      // save must already be available, including when the database is slow.
      content.seo.at(-1).title = "Latest published title";
      await save(content);
      disconnect("slow");
      await wait(100);
      const started = Date.now();
      const page = await html("/");
      assert.match(page, /Latest published title/);
      assert.ok(Date.now() - started < 4000, "Public read did not respect the deadline");
      assert.ok(logs().some((e) => e.event === "cms.read.slow" && e.fallback === "published"));
      assert.deepEqual(Buffer.from(await (await call(media)).arrayBuffer()), bytes);
      assert.ok(!(await html("/blog")).includes(privateValue));
      disconnect("offline");
      await wait(1000);
      await call("/health");
      await call("/api/content", 503, "GET", undefined, true);
      const form = { name: "Test", email: "test@example.invalid", message: privateValue };
      await call("/api/enquiry?ref=" + privateValue, 503, "POST", form);
      assert.ok(
        logs().some(
          (e) =>
            e.event === "api.error" && e.status === 503 && e.requestId === id && e.route === "/api/enquiry",
        ),
      );
      assert.ok(logs().some((e) => e.event === "db.connect.retry"));
      for (const sensitive of [privateValue, secret, password, cookie, database, form.email])
        assert.ok(!output.includes(sensitive), "Log leaked sensitive data");
      mode = "wake";
      await call("/api/enquiry", 201, "POST", form);
      const { enquiries } = await (await call("/api/enquiry", 200, "GET", undefined, true)).json();
      assert.equal(enquiries.filter((l) => l.message === privateValue).length, 1);
      content.work[0].visible = false;
      await save(content);
      await call(media, 404);
      await call(media, 200, "GET", undefined, true);
    } finally {
      disconnect("online");
      await wait(120);
      if (version !== original.version) await save(original.content);
    }
    assert.ok(!(await html("/")).includes("Latest published title"));
  },
);
