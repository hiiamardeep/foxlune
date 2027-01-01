import { apiRoute } from "../../lib/api-route";
import { publicImage } from "../../lib/public-image";
import { database } from "../../lib/db";
import { getSite } from "../../lib/public-site";
import { isAdmin } from "../../lib/admin";
async function getHandler(_request: Request, { params }: { params: Promise<{ id: string }> }) {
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
  const bytes = visible
    ? await publicImage(id)
    : (await database().siteImage.findUnique({ where: { id } }))?.jpeg;
  if (!bytes) return missing();
  return new Response(new Uint8Array(bytes), {
    headers: {
      "Content-Type": "image/jpeg",
      "Cache-Control": visible ? "public, max-age=300" : "private, no-store",
      "X-Content-Type-Options": "nosniff",
    },
  });
}

export const GET = apiRoute("/media/[id]", getHandler);
