// Media slots. Put files in public/media/ and write their names here; an empty name keeps the built-in
// screenshot or drawn mockup, so the page works with any of these missing.
export const MEDIA = {
  /** Hero: a 16:10 screen recording of Anti, muted, loops. MP4 (H.264), about 10 to 15 seconds. */
  heroVideo: '',
  /** Still frame shown before the hero video plays (and instead of it with reduced motion). Defaults to the main screenshot. */
  heroPoster: '',
  /** Feature details: short 16:10 clips that replace the screenshots. */
  splitVideo: '',
  commandVideo: '',
  /** Phone screenshots for the mobile section (portrait, 1179 × 2556). Until then the phones are drawn. */
  phone1: '',
  phone2: '',
};

/** Logos of the browsers Anti imports from (square SVG or PNG). Missing ones show a letter tile. */
export const LOGOS: Record<'arc' | 'chrome' | 'brave' | 'edge' | 'safari', string> = {
  arc: '', chrome: '', brave: '', edge: '', safari: '',
};

export const mediaUrl = (file: string) => (file ? `${import.meta.env.BASE_URL}media/${file}` : '');
