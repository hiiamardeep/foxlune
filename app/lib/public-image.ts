import { database } from "./db";

// Upload IDs are immutable. Check the current public catalogue before every
// lookup, including cache hits. Keep private preview images out of this cache.
const photos = new Map<string, Uint8Array>();
const limit = 8 * 1024 * 1024;
let size = 0;

export async function publicImage(id: string) {
  const cached = photos.get(id);
  if (cached) {
    photos.delete(id);
    photos.set(id, cached);
    return cached;
  }
  const row = await database().siteImage.findUnique({ where: { id }, select: { jpeg: true } });
  if (!row) return null;
  const { jpeg } = row;
  if (!photos.has(id) && jpeg.byteLength <= limit) {
    while (size + jpeg.byteLength > limit) {
      const oldest = photos.keys().next().value!;
      size -= photos.get(oldest)!.byteLength;
      photos.delete(oldest);
    }
    size += jpeg.byteLength;
    photos.set(id, jpeg);
  }
  return jpeg;
}
