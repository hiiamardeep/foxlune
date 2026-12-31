const configured =
  process.env.SITE_URL?.trim() || process.env.RENDER_EXTERNAL_URL || "https://foxlune.onrender.com";
const base = new URL(configured);
if (
  base.protocol !== "https:" ||
  base.username ||
  base.password ||
  base.pathname !== "/" ||
  base.search ||
  base.hash
) {
  throw new Error("SITE_URL must be an HTTPS origin without a path, credentials or query.");
}
export const origin = base.origin;
export const absolute = (path: string) => new URL(path, origin).href;
