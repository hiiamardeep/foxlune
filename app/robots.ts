import type { MetadataRoute } from "next";
import { absolute } from "./lib/origin";
export default function robots(): MetadataRoute.Robots {
  return {
    rules: { userAgent: "*", allow: "/", disallow: ["/api/", "/dashboard", "/portal", "/login", "/health"] },
    sitemap: absolute("/sitemap.xml"),
  };
}
