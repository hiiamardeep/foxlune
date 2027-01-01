import { cache } from "react";
import { unstable_cache } from "next/cache";
import { connection } from "next/server";
import { database } from "./db";
import { defaults, visibleContent, type Catalogue } from "./catalogue";

export async function readEdition() {
  const row = await database().siteEdition.findUnique({ where: { id: "main" } });
  return { version: row?.version ?? 0, content: row ? (row.content as Catalogue) : defaults };
}
const published = unstable_cache(
  async () => visibleContent((await readEdition()).content),
  ["public-studio-v1"],
  { tags: ["catalogue"], revalidate: 300 },
);
export const getSite = cache(async () => {
  await connection();
  return published();
});
