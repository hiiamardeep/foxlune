import { cache } from "react";
import { unstable_cache } from "next/cache";
import { connection } from "next/server";
import { database } from "./db";
import { defaults, visibleContent, type Catalogue } from "./catalogue";
import { report } from "./diagnostics";

// The editor must read the current revision or fail. Never edit a fallback.
export async function readEdition() {
  const row = await database().siteEdition.findUnique({ where: { id: "main" } });
  if (!row) return { version: 0, content: defaults };
  const content = row.content as Catalogue;
  // Editions saved before social links were introduced have no social field.
  return { version: row.version, content: { ...content, social: content.social ?? defaults.social } };
}

type Snapshot = { version: number; content: Catalogue };
type Store = { latest?: Snapshot; pending?: Promise<void>; retryAt: number };
// Shared between route handlers and server components on the same instance.
const server = globalThis as typeof globalThis & { foxlunePublic?: Store };
const store: Store = (server.foxlunePublic ??= { retryAt: 0 });

// On a brand new instance we cannot know which articles or projects were hidden.
const bundled = visibleContent({ ...defaults, articles: [], work: [], social: {} });

function remember(snapshot: Snapshot) {
  // A read that started before a save must not resurrect unpublished content.
  if (!store.latest || store.latest.version <= snapshot.version) store.latest = snapshot;
  store.retryAt = 0;
}

export function rememberPublished(version: number, content: Catalogue) {
  remember({ version, content: visibleContent(content) });
}

const published = unstable_cache(
  async () => {
    const { version, content } = await readEdition();
    return { version, content: visibleContent(content) };
  },
  ["public-studio-v3"],
  { tags: ["catalogue"], revalidate: 300 },
);

function degraded(event: string, error?: unknown) {
  report(event, error, { fallback: store.latest ? "published" : "bundled" });
}

// Coalesce concurrent cold reads. Only successful reads enter the Next data cache.
// A slow connection can finish warming the cache after the page deadline.
async function load() {
  let timer: ReturnType<typeof setTimeout> | undefined;
  const refresh = published()
    .then(remember)
    .catch((error) => {
      store.retryAt = Date.now() + 5000;
      return degraded("cms.read.failed", error);
    })
    .finally(() => {
      clearTimeout(timer);
      store.pending = undefined;
    });
  const deadline = new Promise<void>((resolve) => {
    timer = setTimeout(() => resolve(degraded("cms.read.slow")), 2000);
  });
  return Promise.race([refresh, deadline]);
}

export const getSite = cache(async () => {
  await connection();
  if (Date.now() >= store.retryAt) {
    store.pending ??= load();
    await store.pending;
  }
  // Always recheck the latest revision, even after a pending read hit its deadline.
  return store.latest?.content ?? bundled;
});
