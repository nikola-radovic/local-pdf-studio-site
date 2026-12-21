import type { ImageMetadata } from 'astro';
import { getImage } from 'astro:assets';
import type { FilmEntry } from '../config/pages.ts';

/**
 * The posters `npm run posters` makes, by repository path. A film's poster is
 * one picture (a video's `poster` takes one address), so it is built once, as
 * WebP at its own width: twice the 760 px the top's figure is drawn at from
 * 75em.
 */
const POSTERS = import.meta.glob<{ default: ImageMetadata }>('../assets/films/*-poster.png', { eager: true });

/** The built address of a film's poster, such as `/_astro/redact-poster.<hash>.webp`. */
export async function filmPoster(film: FilmEntry): Promise<string> {
  const key = `../${film.poster.replace(/^src\//, '')}`;
  const poster = POSTERS[key];
  if (!poster) throw new Error(`${film.file}: no poster at ${film.poster}; run npm run posters.`);
  const image = await getImage({ src: poster.default, format: 'webp', width: poster.default.width });
  return image.src;
}
