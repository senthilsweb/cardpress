import { fileToDataUrl } from "./image";

/** A brand's logo is kept in its own record as base64 (a PNG data address), so it is small. */
export const MAX_LOGO_CHARS = 400_000;
/** The long side tried, largest first, until the picture is small enough. */
export const LOGO_SIZES = [400, 300, 200] as const;
export const LOGO_TYPES = "image/png,image/jpeg,image/webp,image/svg+xml";

/** The picture as a PNG data address within the limit. `read` draws it at a size (the browser does, outside tests). */
export async function logoData(file: File, read: (file: File, max: number, keepPng: boolean) => Promise<string> = fileToDataUrl): Promise<string> {
  if (!LOGO_TYPES.split(",").includes(file.type)) throw new Error("Use a PNG, JPEG, WebP or SVG picture.");
  for (const size of LOGO_SIZES) {
    const out = await read(file, size, true);
    if (out.length <= MAX_LOGO_CHARS) return out;
  }
  throw new Error("The picture is too detailed for a logo. Use a simpler one.");
}
