export type SkillCategory = 'language' | 'framework' | 'library' | 'tool' | 'concept';
export type SkillStatus = 'active' | 'comfortable' | 'rusty' | 'learning';
export type ProjectStatus = 'live' | 'in-progress' | 'moved' | 'archived';
export type PrepTime = 'none' | 'day' | 'days' | 'week' | 'weeks' | 'month';

export interface Profile {
  name: string;
  alias: string;
  role: string;
  experience: string;
  primaryStack: string[];
  focus: string[];
  email: string;
  phone?: string;
  availability: boolean;
  links: {
    github: string;
    linkedin: string;
    leetcode?: string;
  };
  /** Where the owner works from. Shown as the dateline on every page. */
  location: string;
  /** One line under the name, used as the page subtitle. */
  tagline: string;
  /** Two or three lines of plain bio. No marketing adjectives. */
  bio: string;
  /** Name of the site itself, used as the masthead wordmark. */
  siteName?: string;
  /** Short statements used where a theme would show testimonials. */
  principles?: ProfilePrinciple[];
  /** Long-form about copy, split into paragraphs. `(...)` / `[...]` are asides hidden in the compact view; `{...}` hides a whole paragraph. */
  about?: string[];
  /** What the owner is working on right now. */
  currently?: string;
  /** Education entries. Demo content until the owner supplies the real list. */
  education?: EducationEntry[];
}

export interface ProfileStat {
  /** The big number. */
  value: string;
  /** Small label above the word, e.g. "Projects". */
  label: string;
  /** Display word below the number, e.g. "Shipped". */
  word: string;
}

export interface ProfilePrinciple {
  title: string;
  body: string;
}

export interface EducationEntry {
  school: string;
  credential: string;
  period: string;
  location?: string;
  note?: string;
}

export interface ProjectLink {
  label: string;
  url: string;
}

export interface ProjectSection {
  id: string;
  title: string;
  label?: string;
}

export interface Project {
  slug: string;
  title: string;
  summary: string;
  tier: 'detailed' | 'brief';
  context?: 'coursework' | 'job' | 'personal' | 'other';
  status: ProjectStatus;
  /** Slug of the project this was merged into, when status is 'moved'. */
  mergedInto?: string;
  /** YYYY, YYYY-MM or YYYY-MM-DD. */
  startedAt?: string;
  stack: string[];
  skills: string[];
  links: { demo?: string; youtube?: string; repos?: ProjectLink[] };
  featured?: boolean;
  order?: number;
  category: string;
  role?: string;
  /** One entry per `##` heading, filled from the rendered Markdown. */
  sections?: ProjectSection[];
}

export interface Update {
  /** Project slug. */
  project: string;
  /** YYYY-MM-DD. */
  date: string;
  title: string;
  youtube?: string;
}

export interface Skill {
  name: string;
  category: SkillCategory;
  status: SkillStatus;
  short: string;
  detail?: string;
  slug: string; // e.g. 'nextjs', 'spring-boot'
  firstUsed: number;
  preparationNeeded: PrepTime; // 'none' = current stack, the at-a-glance view
  aliases: string[]; // hidden search keywords
  links?: {
    label: string;
    url: string;
  }[];
}

export interface ExperienceHighlight {
  title: string;
  description: string;
  stack?: string[];
  /** Skill slugs, so the work-page filter can narrow experience too. */
  skills?: string[];
  href?: string;
}

export interface Experience {
  company: string;
  project?: string;
  stack?: string[];
  role: string;
  period: string;
  url?: string;
  highlights: ExperienceHighlight[];
  location?: string;
  story?: string;
}

export interface Paper {
  title: string;
  year: number;
  isPublished: boolean;
  venue?: string;
  authors?: string[];
  url?: string;
  skills?: string[];
}
