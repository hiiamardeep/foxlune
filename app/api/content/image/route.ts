import { apiRoute } from "../../../lib/api-route";
import sharp from "sharp";
import { isAdmin, unauthorized } from "../../../lib/admin";
import { json, problem } from "../../../lib/billing-server";
import { database } from "../../../lib/db";

async function postHandler(request: Request) {
  if (!(await isAdmin())) return unauthorized();
  const site = request.headers.get("sec-fetch-site");
  if (site && site !== "same-origin") return problem("Use the dashboard to upload images.", 403);
  const size = Number(request.headers.get("content-length"));
  if (!size || size > 5 * 1024 * 1024) return problem("Choose an image up to 5 MB.", 413);
  const type = request.headers.get("content-type") || "";
  if (!["image/jpeg", "image/png", "image/webp"].includes(type))
    return problem("Choose a JPG, PNG or WebP image.", 415);
  let jpeg: Buffer;
  try {
    const bytes = Buffer.from(await request.arrayBuffer());
    const source = sharp(bytes, { limitInputPixels: 24000000, failOn: "warning" });
    const info = await source.metadata();
    if ("image/" + info.format !== type || (info.pages && info.pages > 1)) throw Error();
    jpeg = await source
      .rotate()
      .resize(1600, 1400, { fit: "inside", withoutEnlargement: true })
      .flatten({ background: "#091426" })
      .jpeg({ quality: 83 })
      .toBuffer();
  } catch {
    return problem("Choose a valid still image up to 24 megapixels.");
  }
  const image = await database().siteImage.create({
    data: { jpeg: new Uint8Array(jpeg) },
    select: { id: true },
  });
  return json({ key: "upload-" + image.id }, 201);
}

export const POST = apiRoute("/api/content/image", postHandler);
