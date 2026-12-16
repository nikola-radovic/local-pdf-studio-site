/**
 * The names of the icons this site carries: the drawings in
 * `src/components/icons/icons.json`, copied from the extension's own icon set
 * (Lucide). `Icon.astro` draws one by its name.
 */
import icons from '../components/icons/icons.json';

export type IconName = keyof typeof icons;

/** True for a name `icons.json` holds. */
export const isIconName = (name: string): name is IconName => Object.hasOwn(icons, name);
