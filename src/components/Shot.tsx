// Real screenshots of the app (captured from a demo profile, see README), served as WebP at two widths.
const files = import.meta.glob('../assets/shots/*.webp', { eager: true, import: 'default' }) as Record<string, string>;
export const shotUrl = (name: ShotName, w: 1100 | 2000) => url(name, w);
const url = (name: string, w: number) => files[`../assets/shots/${name}-${w}.webp`];

export type ShotName = 'main' | 'split' | 'command' | 'work';

interface Props { name: ShotName; alt: string; priority?: boolean; className?: string }

/** A window capture, 2560 × 1640 at the source (a 1280 × 820 window on a Retina display). */
export function Shot({ name, alt, priority, className = '' }: Props) {
  return (
    <img
      className={`shot ${className}`}
      src={url(name, 2000)}
      srcSet={`${url(name, 1100)} 1100w, ${url(name, 2000)} 2000w`}
      sizes="(max-width: 720px) 100vw, min(1100px, 80vw)"
      width={2000} height={1281} alt={alt}
      loading={priority ? 'eager' : 'lazy'} decoding="async"
      {...(priority ? { fetchpriority: 'high' } : {})}
    />
  );
}
