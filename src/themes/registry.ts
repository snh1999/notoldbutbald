export type ThemeId = 'classic' | 'terminal' | 'sketchbook' | 'comicpaper';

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
    id: 'classic',
    label: 'Classic',
    blurb: 'Clean, simple site.',
    basePath: '/',
    available: true,
  },
  {
    id: 'terminal',
    label: 'Terminal',
    blurb: 'Type commands, get answers.',
    basePath: '/terminal',
    available: false,
  },
  {
    id: 'sketchbook',
    label: 'Sketchbook',
    blurb: 'Notebook with handwritten notes.',
    basePath: '/sketchbook',
    available: false,
  },
  {
    id: 'comicpaper',
    label: 'Comicpaper',
    blurb: 'Newspaper layout with playful comic book asthetics',
    basePath: '/comicpaper',
    available: false,
  },
];

export const defaultTheme: ThemeId = 'classic';

export const isThemeId = (v: unknown): v is ThemeId => themes.some((t) => t.id === v);
