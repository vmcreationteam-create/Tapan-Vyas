// Resizes every image the site uses into public/media (run: npm run images).
// Commit the output. Rerun after adding a poster to portfolio.json.
import { mkdir, readFile } from 'node:fs/promises';
import sharp from 'sharp';
import { MEDIA_WIDTHS, mediaSrc, shareImage } from '../src/utils/media.js';

const { reels, projects } = JSON.parse(await readFile('src/data/portfolio.json', 'utf8'));
const posters = [...new Set([...reels, ...projects].map((r) => r.thumbnailUrl))];
const photos = [
  '/image.webp',
  '/profile_picture.webp',
  '/assets/every_frame_story.webp',
  '/assets/tpanvyas panel 3.jpeg',
  '/assets/tapanvyas panel2.jpeg',
];

await mkdir('public/media', { recursive: true });

async function resize(src) {
  await Promise.all(
    MEDIA_WIDTHS.map((width) =>
      sharp(`public${src}`)
        .resize({ width, withoutEnlargement: true })
        .webp({ quality: 72 })
        .toFile(`public${mediaSrc(src, width)}`)
    )
  );
}

// 1200x630 link preview: the whole poster over a blurred copy of itself.
async function share(src) {
  const size = { width: 1200, height: 630 };
  const poster = await sharp(`public${src}`).resize({ ...size, fit: 'inside' }).toBuffer();
  await sharp(`public${src}`)
    .resize({ ...size, fit: 'cover' })
    .blur(30)
    .modulate({ brightness: 0.6 })
    .composite([{ input: poster }])
    .jpeg({ quality: 78, mozjpeg: true })
    .toFile(`public${shareImage(src)}`);
}

await Promise.all([...posters, ...photos].map(resize));
await Promise.all([...posters, '/image.webp'].map(share));
console.log(`Wrote ${posters.length + photos.length} images to public/media`);
