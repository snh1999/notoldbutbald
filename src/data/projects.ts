import type { Project } from './types';

const gh = (repo: string) => `https://github.com/snh1999/${repo}`;

export const projects: Project[] = [
  {
    slug: 'interview-khichuri',
    title: 'Interview Khichuri',
    summary:
      'An all-in-one AI job-search tool for people who do not want a technical setup. Bring your own API key, in the browser or self-hosted. Includes a daily career-page crawler and a portfolio builder.',
    category: 'AI job tool',
    tier: 'detailed',
    context: 'personal',
    startedAt: '2026',
    stack: ['TypeScript', 'React', 'NestJS', 'Drizzle', 'PostgreSQL', 'SQLite', 'Cloudflare R2'],
    links: {
      repos: [
        { label: 'Web', url: gh('interview-khichuri-web') },
        { label: 'API', url: gh('interview-khichuri-api') },
      ],
    },
    skills: [
      'typescript',
      'react',
      'nestjs',
      'drizzle',
      'postgresql',
      'sqlite',
      'tailwind',
      'shadcn',
    ],
    featured: true,
    order: 1,
    status: 'in-progress',
    role: 'Solo developer',
    highlights: [],
  },
  {
    slug: 'tgui',
    title: 'TGUI',
    summary:
      'A desktop command-line workspace with history, workflows, command grouping, interactive execution and process control. cmd_cat is about 10% of it.',
    category: 'Desktop developer tool',
    tier: 'detailed',
    context: 'personal',
    startedAt: '2026',
    stack: ['Rust', 'TypeScript', 'Vue', 'SQLite', 'Tauri'],
    links: { repos: [{ label: 'TGUI', url: gh('tgui') }] },
    skills: ['rust', 'tauri', 'vue', 'typescript', 'sqlite', 'sql', 'tailwind', 'shadcn'],
    featured: true,
    order: 2,
    status: 'in-progress',
    role: 'Solo developer',
    highlights: [],
  },
  {
    slug: 'case-tracker', // working slug, final name undecided
    title: 'Case Tracker (working title)',
    summary:
      'A library of high-profile cases with timelines and news links, so they do not disappear after the viral moment.',
    category: 'News organizer',
    tier: 'detailed',
    context: 'personal',
    startedAt: '2026',
    stack: ['TypeScript', 'TanStack Start', 'Hono', 'Drizzle', 'PostgreSQL', 'Vite+', 'Effect'],
    links: {},
    skills: ['typescript', 'react', 'tanstack-start', 'drizzle', 'postgresql'],
    featured: true,
    order: 3,
    status: 'in-progress',
    role: 'Solo developer',
    highlights: [],
  },
  {
    slug: 'bug2progress',
    title: 'Bug2Progress',
    summary:
      'A bug and project tracker with a real-time Kanban board and project updates. Backend built in 2023, frontend in 2025.',
    category: 'Web app',
    tier: 'brief',
    context: 'personal',
    startedAt: '2023',
    stack: ['TypeScript', 'NestJS', 'Next.js', 'Shadcn', 'PostgreSQL', 'Prisma', 'Socket.IO'],
    links: {
      repos: [
        { label: 'API', url: gh('bug2progress') },
        { label: 'Web', url: gh('bug2progress-frontend') },
      ],
    },
    skills: ['typescript', 'nestjs', 'nextjs', 'postgresql', 'prisma', 'shadcn', 'tailwind'],
    order: 4,
    status: 'live',
    role: 'Solo developer',
    highlights: [],
  },
  {
    slug: 'catest',
    title: 'Catest',
    summary:
      'A lightweight desktop REST client. Run every combination of required and optional values from one set, and generate API documentation from it.',
    category: 'Desktop developer tool',
    tier: 'brief',
    context: 'personal',
    startedAt: '2024',
    stack: ['React', 'Zustand', 'Tauri'],
    links: { repos: [{ label: 'Catest', url: gh('catest') }] },
    skills: ['typescript', 'react', 'tauri'],
    order: 5,
    status: 'archived',
    role: 'Solo developer',
    highlights: [],
  },
];
