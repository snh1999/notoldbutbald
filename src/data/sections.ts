import { BOOK_THEME_ID } from '@/themes/registry.ts';

type TPages = 'Cover' | 'About' | 'Work' | 'Projects' | 'Skills' | 'Hobbies' | 'Contact';
export interface Tab {
  href: string;
  label: TPages;
  tone?: 'paper' | 'mint' | 'yellow' | 'blue' | 'lilac';
  details?: string;
}

/** Reading order of the notebook. Arrow keys and the leaf direction follow it. */

export const HOME_PAGE = '/' as const;
export const ABOUT_PAGE = '/about' as const;
export const WORK_PAGE = '/work' as const;
export const CONTACT_PAGE = '/contact' as const;
export const HOBBIES_PAGE = '/hobbies' as const;

export const projectPageHref = (slug: string) => `${WORK_PAGE}/${slug}`;

export const classicTabs: Tab[] = [
  { href: ABOUT_PAGE, label: 'About' },
  { href: WORK_PAGE, label: 'Work' },
  { href: CONTACT_PAGE, label: 'Contact' },
] as const;

const PROJECT_PAGE = '/projects' as const;
const SKILL_PAGE = '/skills' as const;

export const BOOK_HOME_PAGE = `/${BOOK_THEME_ID}` as const;
export const BOOK_ABOUT_PAGE = `${BOOK_HOME_PAGE}${ABOUT_PAGE}` as const;
export const BOOK_WORK_PAGE = `${BOOK_HOME_PAGE}${WORK_PAGE}` as const;
export const BOOK_PROJECTS_PAGE = `${BOOK_HOME_PAGE}${PROJECT_PAGE}` as const;
export const BOOK_SKILLS_PAGE = `${BOOK_HOME_PAGE}${SKILL_PAGE}` as const;
export const BOOK_CONTACTS_PAGE = `${BOOK_HOME_PAGE}${CONTACT_PAGE}` as const;
export const BOOK_HOBBIES_PAGE = `${BOOK_HOME_PAGE}${HOBBIES_PAGE}` as const;

export const bookProjectPageHref = (slug: string) => `${BOOK_WORK_PAGE}/${slug}`;

export const sketchBookTabs: Tab[] = [
  { href: BOOK_HOME_PAGE, label: 'Cover', tone: 'paper' },
  { href: BOOK_ABOUT_PAGE, label: 'About', tone: 'mint' },
  { href: BOOK_WORK_PAGE, label: 'Work', tone: 'yellow' },
  { href: BOOK_PROJECTS_PAGE, label: 'Projects', tone: 'lilac' },
  { href: BOOK_SKILLS_PAGE, label: 'Skills', tone: 'blue' },
  { href: BOOK_CONTACTS_PAGE, label: 'Contact', tone: 'mint' },
] as const;
