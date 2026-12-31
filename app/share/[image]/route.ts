import { readFile } from "node:fs/promises";
import { pages, cardName } from "../../lib/seo";
import { socialImage } from "../social-image";

export const dynamic = "force-static";
export const dynamicParams = false;
export function generateStaticParams() {
  return pages.map((p) => ({ image: cardName(p.path) }));
}

export async function GET(_request: Request, { params }: { params: Promise<{ image: string }> }) {
  const { image } = await params;
  const page = pages.find((p) => cardName(p.path) === image);
  if (!page) return new Response(null, { status: 404 });
  const data = page.article
    ? await readFile(process.cwd() + "/public/images/" + page.article.image + ".jpg")
    : await readFile(process.cwd() + "/app/share/moonrise.jpg");
  return socialImage(page.title, data.toString("base64"), page.article?.topic);
}
