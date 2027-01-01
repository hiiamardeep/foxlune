import { apiRoute } from "../../lib/api-route";
import { readFile } from "node:fs/promises";
import { publicPages, cardName } from "../../lib/seo";
import { publicImage } from "../../lib/public-image";
import { socialImage } from "../social-image";
import { unstable_cache } from "next/cache";

const render = unstable_cache(
  async (title: string, key: string, topic: string) => {
    const jpeg = key.startsWith("upload-")
      ? await publicImage(key.slice(7))
      : key
        ? await readFile(process.cwd() + "/public/images/" + key + ".jpg")
        : await readFile(process.cwd() + "/app/share/moonrise.jpg");
    if (!jpeg) throw new Error("Missing article image");
    const response = socialImage(title, Buffer.from(jpeg).toString("base64"), topic || undefined);
    return Buffer.from(await response.arrayBuffer()).toString("base64");
  },
  ["studio-social-v2"],
  { revalidate: 86400 },
);

async function getHandler(_request: Request, { params }: { params: Promise<{ image: string }> }) {
  const { image } = await params;
  const page = (await publicPages()).find((p) => cardName(p.path) === image);
  if (!page) return new Response(null, { status: 404 });
  const encoded = await render(page.title, page.article?.image || "", page.article?.topic || "");
  return new Response(Buffer.from(encoded, "base64"), {
    headers: { "Content-Type": "image/png", "Cache-Control": "public, max-age=300" },
  });
}

export const GET = apiRoute("/share/[image]", getHandler);
