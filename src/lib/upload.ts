import { createHash, randomUUID } from "crypto";
import { promises as fs } from "fs";
import path from "path";

export const UPLOAD_DIR = path.join(process.cwd(), "data", "uploads");
/** Detects the real image type from the first bytes (never trust the browser-supplied type). */
function sniff(b: Buffer): "jpg" | "png" | "webp" | "avif" | null {
  if (b.length < 12) return null;
  if (b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff) return "jpg";
  if (b.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))) return "png";
  if (b.toString("ascii", 0, 4) === "RIFF" && b.toString("ascii", 8, 12) === "WEBP") return "webp";
  if (b.toString("ascii", 4, 8) === "ftyp" && /avif|avis/.test(b.toString("ascii", 8, 12))) return "avif";
  return null;
}
export const MAX_BYTES = 8 * 1024 * 1024;

export const cloudinaryOn = () => !!(process.env.CLOUDINARY_CLOUD_NAME && process.env.CLOUDINARY_API_KEY && process.env.CLOUDINARY_API_SECRET);

export async function saveImage(file: File): Promise<string> {
  if (file.size > MAX_BYTES) throw new Error("Image is larger than 8 MB");
  const bytes = Buffer.from(await file.arrayBuffer());
  const ext = sniff(bytes);
  if (!ext) throw new Error("Only JPG, PNG, WebP or AVIF images");

  if (cloudinaryOn()) {
    const timestamp = Math.floor(Date.now() / 1000).toString();
    const folder = "scar/products";
    const signature = createHash("sha1").update(`folder=${folder}&timestamp=${timestamp}${process.env.CLOUDINARY_API_SECRET}`).digest("hex");
    const body = new FormData();
    body.set("file", new Blob([new Uint8Array(bytes)]), `upload.${ext}`);
    body.set("api_key", process.env.CLOUDINARY_API_KEY!);
    body.set("timestamp", timestamp);
    body.set("folder", folder);
    body.set("signature", signature);
    const res = await fetch(`https://api.cloudinary.com/v1_1/${process.env.CLOUDINARY_CLOUD_NAME}/image/upload`, { method: "POST", body });
    const json = await res.json();
    if (!res.ok || !json.secure_url) throw new Error(json?.error?.message || "Cloudinary upload failed");
    return json.secure_url as string;
  }

  if (process.env.NODE_ENV === "production" && !process.env.ALLOW_FILE_STORE) throw new Error("Cloudinary is not set up. Add the CLOUDINARY_* variables to upload images on a live site.");
  await fs.mkdir(UPLOAD_DIR, { recursive: true });
  const name = `${randomUUID()}.${ext}`;
  await fs.writeFile(path.join(UPLOAD_DIR, name), bytes);
  return `/api/media/${name}`;
}
