import type { MetadataRoute } from "next";
import { publicPages } from "./lib/seo";
import { absolute } from "./lib/origin";
export const dynamic = "force-dynamic";
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const pages = await publicPages();
  return pages.map(({ path }) => ({ url: absolute(path) }));
}
