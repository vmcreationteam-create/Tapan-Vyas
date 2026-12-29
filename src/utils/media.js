// Maps an original image in /public to the resized copies that
// `npm run images` writes to /public/media. Shared with scripts/images.mjs.
export const MEDIA_WIDTHS = [480, 800, 1200];

export function mediaName(src) {
  return src
    .split('/')
    .pop()
    .replace(/\.\w+$/, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
}

export function mediaSrc(src, width = 800) {
  return `/media/${mediaName(src)}-${width}.webp`;
}

export function mediaSrcSet(src) {
  return MEDIA_WIDTHS.map((w) => `${mediaSrc(src, w)} ${w}w`).join(', ');
}

export function shareImage(src) {
  return `/media/${mediaName(src)}-share.jpg`;
}
