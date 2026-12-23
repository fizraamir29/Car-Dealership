/** Photos come from Pexels (free licence, see docs/CREDITS.md). `local` photos live in /public. */
export type Photo = { src: string; alt: string; ratio: number; x: number; y: number; zoom: number };
const url = (id: number) => `https://images.pexels.com/photos/${id}/pexels-photo-${id}.jpeg`;
export const tall = (id: number, alt: string, x = 0.5, y = 0.5, zoom = 1, ratio = 2 / 3): Photo => ({ src: url(id), alt, x, y, zoom, ratio });
export const wide = (id: number, alt: string, x = 0.5, y = 0.5, zoom = 1): Photo => tall(id, alt, x, y, zoom, 1.5);
export const local = (src: string, alt: string, ratio: number, x = 0.5, y = 0.5, zoom = 1): Photo => ({ src, alt, ratio, x, y, zoom });

const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));
/** Where the image sits inside a frame of the given aspect ratio, in fractions of the frame. */
export function place(p: Photo, frame: number) {
  const narrow = p.ratio < frame;
  const w = (narrow ? 1 : p.ratio / frame) * p.zoom;
  const h = (narrow ? frame / p.ratio : 1) * p.zoom;
  return { w, h, left: clamp(0.5 - p.x * w, 1 - w, 0), top: clamp(0.5 - p.y * h, 1 - h, 0) };
}
