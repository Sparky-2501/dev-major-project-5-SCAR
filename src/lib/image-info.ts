import { promises as fs } from "fs";
import path from "path";
import sharp from "sharp";

/**
 * For local images in /public, tells which ones are portrait (taller than wide).
 * Remote images (https://...) are treated as landscape.
 * Used on the server so the page is laid out correctly from the first paint.
 */
export async function isPortraitMap(srcs: readonly string[]): Promise<boolean[]> {
  return Promise.all(
    srcs.map(async (src) => {
      if (!src.startsWith("/")) return false;
      try {
        const file = path.join(process.cwd(), "public", src);
        await fs.access(file);
        const m = await sharp(file).metadata();
        return !!m.width && !!m.height && m.height > m.width;
      } catch {
        return false;
      }
    }),
  );
}
