import { profile } from '@/data/profile.ts';

export const PROJECT_SECTION_ID = 'project' as const;
export const RESEARCH_SECTION_ID = 'research' as const;
export const EXPERIENCE_SECTION_ID = 'experience';
export const SKILLS_SECTION_ID = 'skills';

export const workNavData = [
  { index: '01', label: 'Projects', sectionRef: PROJECT_SECTION_ID },
  { index: '02', label: 'Research', sectionRef: RESEARCH_SECTION_ID },
  { index: '03', label: 'Experience', sectionRef: EXPERIENCE_SECTION_ID },
  { index: '04', label: 'Skills', sectionRef: SKILLS_SECTION_ID },
] as const;

export const ABOUT_SECTION_ID = 'about' as const;

export const homeNavData = [
  { index: '01', label: 'Projects', sectionRef: PROJECT_SECTION_ID },
  { index: '02', label: 'Experience', sectionRef: EXPERIENCE_SECTION_ID },
  { index: '03', label: 'About', sectionRef: ABOUT_SECTION_ID },
  { index: '04', label: 'Skills', sectionRef: SKILLS_SECTION_ID },
] as const;

export const DETAILS_SECTION_ID = 'details' as const;
export const EDUCATION_SECTION_ID = 'education' as const;
export const MOTIVE_SECTION_ID = 'motivation' as const;

export const aboutNavData = [
  { index: '01', label: 'Details', sectionRef: DETAILS_SECTION_ID },
  { index: '02', label: 'Experience', sectionRef: EXPERIENCE_SECTION_ID },
  { index: '03', label: 'Education', sectionRef: EDUCATION_SECTION_ID },
  { index: '04', label: 'Motivations', sectionRef: MOTIVE_SECTION_ID },
];

export const profileLinks = [
  { label: 'GitHub', href: profile.links.github },
  { label: 'LinkedIn', href: profile.links.linkedin },
  ...(profile.links.leetcode ? [{ label: 'LeetCode', href: profile.links.leetcode }] : []),
];
