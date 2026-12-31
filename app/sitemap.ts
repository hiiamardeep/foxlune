import type { MetadataRoute } from "next";
import { pages } from "./lib/seo";
import { absolute } from "./lib/origin";
export default function sitemap(): MetadataRoute.Sitemap {
  return pages.map(({ path }) => ({ url: absolute(path) }));
}
