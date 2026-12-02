import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { getCollection, render } from 'astro:content';
import { projects } from '@/data/projects.ts';
import { skills } from '@/data/skills.ts';
import type { Project, ProjectSection } from '@/data/types.ts';

export interface ProjectPage {
  project: Project;
  sections: ProjectSection[];
  Content: Awaited<ReturnType<typeof render>>['Content'];
}

const DATE = /^\d{4}(-\d{2}(-\d{2})?)?$/;
const OWNER = /\[OWNER:\s*[^\]]*\]/g;
const MEDIA = /::media\{([^}]*)\}/g;
const SRC = /src="([^"]+)"/;

let contentReported = false;

function fail(message: string): never {
  throw new Error(`[projects] ${message}`);
}

/**
 * Warnings for things the owner still has to supply. Runs once per build, from
 * the main thread: the markdown plugin's console output never reaches the build log.
 */
function reportContent(entries: { id: string; body?: string | null }[]): void {
  if (contentReported) return;
  contentReported = true;

  let markers = 0;
  const missing: string[] = [];

  for (const entry of entries) {
    const body = entry.body ?? '';
    markers += body.match(OWNER)?.length ?? 0;

    for (const [, attributes] of body.matchAll(MEDIA)) {
      const src = attributes.match(SRC)?.[1];
      if (src && !existsSync(join(process.cwd(), 'public', 'media', entry.id, src))) {
        missing.push(`${entry.id}/${src}`);
      }
    }
  }

  if (markers > 0) console.warn(`[projects] ${markers} [OWNER: ...] marker(s) left to resolve`);
  if (missing.length > 0) {
    console.warn(`[projects] missing media, placeholders rendered: ${missing.join(', ')}`);
  }
  if (markers > 0 && process.env.FAIL_ON_OWNER_TODO === '1') {
    throw new Error(`[projects] ${markers} owner marker(s) left; FAIL_ON_OWNER_TODO=1`);
  }
}

/** Data-level checks. Throws on anything that would ship a broken work list. */
function assertProjectData() {
  const skillSlugs = new Set(skills.map((skill) => skill.slug));
  const slugs = new Set(projects.map((project) => project.slug));
  const orders = new Set<number>();

  for (const project of projects) {
    for (const skill of project.skills) {
      if (!skillSlugs.has(skill)) fail(`${project.slug} uses unknown skill "${skill}"`);
    }
    if (project.mergedInto && !slugs.has(project.mergedInto)) {
      fail(`${project.slug} merges into missing project "${project.mergedInto}"`);
    }
    if (project.status === 'moved' && !project.mergedInto) {
      fail(`${project.slug} is moved but has no mergedInto`);
    }
    if (project.startedAt && !DATE.test(project.startedAt)) {
      fail(
        `${project.slug} has startedAt "${project.startedAt}", expected YYYY, YYYY-MM or YYYY-MM-DD`,
      );
    }
    if (project.order !== undefined) {
      if (orders.has(project.order)) fail(`two projects share order ${project.order}`);
      orders.add(project.order);
    }
  }

  const featured = projects.filter((project) => project.featured).length;
  if (featured !== 3) console.warn(`[projects] expected 3 featured projects, found ${featured}`);
}

const pageProjects = projects.filter((project) => project.tier === 'detailed');

function sectionsFrom(headings: { depth: number; slug: string; text: string }[]): ProjectSection[] {
  return headings
    .filter((heading) => heading.depth === 2)
    .map((heading) => ({ id: heading.slug, title: heading.text }));
}

export async function projectPages(): Promise<ProjectPage[]> {
  assertProjectData();

  const entries = await getCollection('projects');
  reportContent(entries);
  const bySlug = new Map(entries.map((entry) => [entry.id, entry]));
  const pages: ProjectPage[] = [];

  for (const entry of entries) {
    if (!projects.some((project) => project.slug === entry.id)) {
      fail(`src/content/projects/${entry.id}.md has no matching project`);
    }
  }

  for (const project of pageProjects) {
    const entry = bySlug.get(project.slug);
    if (!entry) fail(`detailed project "${project.slug}" has no write-up in src/content/projects`);
    if (!entry.body?.trim()) fail(`detailed project "${project.slug}" has an empty body`);

    const { Content, headings } = await render(entry);
    pages.push({ project, sections: sectionsFrom(headings), Content });
  }

  return pages.sort((a, b) => (a.project.order ?? 99) - (b.project.order ?? 99));
}

export async function projectPage(slug: string): Promise<ProjectPage> {
  const page = (await projectPages()).find((item) => item.project.slug === slug);
  if (!page) fail(`no project page for "${slug}"`);
  return page;
}
