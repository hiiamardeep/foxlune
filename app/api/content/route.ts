import { apiRoute } from "../../lib/api-route";
import { revalidateTag } from "next/cache";
import { database } from "../../lib/db";
import { isAdmin, unauthorized } from "../../lib/admin";
import { readEdition, rememberPublished } from "../../lib/public-site";
import { json, problem } from "../../lib/billing-server";
import { catalogueSchema } from "../../lib/catalogue-schema";
import { type Catalogue } from "../../lib/catalogue";
import { pagesFor } from "../../lib/seo";

function result(version: number, content: Catalogue) {
  const pages = pagesFor(content).map(({ path, title, description }) => ({ path, title, description }));
  return json({ version, content, pages });
}
async function getHandler() {
  if (!(await isAdmin())) return unauthorized();
  const { version, content } = await readEdition();
  return result(version, content);
}
async function putHandler(request: Request) {
  if (!(await isAdmin())) return unauthorized();
  const site = request.headers.get("sec-fetch-site");
  if (site && site !== "same-origin") return problem("Use the dashboard to edit content.", 403);
  if (!request.headers.get("content-type")?.startsWith("application/json")) return problem("Use JSON.", 415);
  if (Number(request.headers.get("content-length")) > 1500000) return problem("Catalogue is too large.", 413);
  const { version, content } = (await request.json().catch(() => null)) ?? {};
  if (!Number.isSafeInteger(version) || version < 0) return problem("Missing content revision.");
  const parsed = catalogueSchema.safeParse(content);
  if (!parsed.success) {
    const issue = parsed.error.issues[0];
    return problem([issue.path.join(" → "), issue.message].filter(Boolean).join(" · "));
  }
  const data = parsed.data;
  const media = [
    ...data.services.map((s) => s.art),
    ...data.work.map((p) => p.art),
    ...data.articles.map((a) => a.image),
  ];
  const ids = [...new Set(media.filter((m) => m.startsWith("upload-")).map((m) => m.slice(7)))];
  if (ids.length && (await database().siteImage.count({ where: { id: { in: ids } } })) !== ids.length)
    return problem("Upload a valid photo first.");
  const duplicate = () => problem("Someone else updated the site. Refresh before editing again.", 409);
  try {
    if (version === 0) await database().siteEdition.create({ data: { id: "main", content: data } });
    else if (
      !(
        await database().siteEdition.updateMany({
          where: { id: "main", version },
          data: { version: { increment: 1 }, content: data },
        })
      ).count
    )
      return duplicate();
  } catch (error) {
    if (error instanceof Error && "code" in error && error.code === "P2002") return duplicate();
    throw error;
  }
  rememberPublished(version + 1, data);
  revalidateTag("catalogue", { expire: 0 });
  return result(version + 1, data);
}

export const GET = apiRoute("/api/content", getHandler);
export const PUT = apiRoute("/api/content", putHandler);
