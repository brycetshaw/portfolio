import { getImage } from 'astro:assets';
import type { ImageMetadata } from 'astro';
import list from '../data/photos.json';
import type { GalleryPhoto } from '../components/Gallery';

const files = import.meta.glob<{ default: ImageMetadata }>('../assets/photos/*.jpg', { eager: true });

export type Photo = (typeof list)[number] & { image: ImageMetadata; label: string };

export const photos: Photo[] = list.map((p) => {
  const mod = files[`../assets/photos/${p.file}`];
  if (!mod) throw new Error(`photos.json lists ${p.file}, which is not in src/assets/photos`);
  const label = [p.caption, p.year].filter(Boolean).join(', ');
  return { ...p, image: mod.default, label };
});

/** Thumbnails (several widths) plus one large image for the viewer. */
export async function galleryPhotos(): Promise<GalleryPhoto[]> {
  return Promise.all(
    photos.map(async (p) => {
      const thumb = await getImage({ src: p.image, widths: [400, 720, 1080], format: 'webp', quality: 78 });
      const full = await getImage({ src: p.image, width: Math.min(2560, p.image.width), format: 'webp', quality: 85 });
      return {
        src: thumb.src,
        srcSet: thumb.srcSet.attribute,
        full: full.src,
        width: p.image.width,
        height: p.image.height,
        alt: p.alt,
        caption: p.label,
      };
    }),
  );
}
