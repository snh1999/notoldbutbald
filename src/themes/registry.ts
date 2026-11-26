export const CLASSIC_THEME_ID = 'classic' as const;
export const BOOK_THEME_ID = 'sketchbook' as const;
export const TERMINAL_THEME_ID = 'terminal' as const;
export const COMIC_THEME_ID = 'comicpaper' as const;
export type ThemeId =
  typeof CLASSIC_THEME_ID | typeof TERMINAL_THEME_ID | typeof BOOK_THEME_ID | typeof COMIC_THEME_ID;

export interface Theme {
  id: ThemeId;
  label: string;
  blurb: string;
  basePath: string;
  available: boolean;
}

// TODO: update blurb
export const themes: Theme[] = [
  {
    id: CLASSIC_THEME_ID,
    label: 'Classic',
    blurb: 'Clean, simple site.',
    basePath: '/',
    available: true,
  },
  {
    id: TERMINAL_THEME_ID,
    label: 'Terminal',
    blurb: 'Type commands, get answers.',
    basePath: `/${TERMINAL_THEME_ID}/`,
    available: false,
  },
  {
    id: BOOK_THEME_ID,
    label: 'Sketchbook',
    blurb: 'Notebook with handwritten notes.',
    basePath: `/${BOOK_THEME_ID}`,
    available: true,
  },
  {
    id: COMIC_THEME_ID,
    label: 'Comicpaper',
    blurb: 'Newspaper layout with playful comic book asthetics',
    basePath: `/${COMIC_THEME_ID}/`,
    available: false,
  },
];

export const defaultTheme: ThemeId = 'classic';

export const isThemeId = (v: unknown): v is ThemeId => themes.some((t) => t.id === v);
