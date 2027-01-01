import { database } from "../../lib/db";
import { getSite } from "../../lib/public-site";
import { isAdmin } from "../../lib/admin";
export async function GET(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const missing = () => new Response(null, { status: 404 });
  if (!/^[0-9a-f-]{36}$/.test(id)) return missing();
  const site = await getSite();
  const key = "upload-" + id;
  const visible =
    site.work.some((p) => p.art === key) ||
    site.services.some((s) => s.art === key) ||
    site.articles.some((a) => a.image === key);
  if (!visible && !(await isAdmin())) return missing();
  const row = await database().siteImage.findUnique({ where: { id } });
  if (!row) return missing();
  return new Response(new Uint8Array(row.jpeg), {
    headers: {
      "Content-Type": "image/jpeg",
      "Cache-Control": visible ? "public, max-age=300" : "private, no-store",
      "X-Content-Type-Options": "nosniff",
    },
  });
}
