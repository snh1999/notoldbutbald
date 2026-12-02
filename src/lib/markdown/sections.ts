import type { Custom, MdastNode, MdastPluginDefinition } from 'satteri';
import { withProps } from './props';

function slugify(value: string) {
  return value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
}

function unique(slug: string, used: Set<string>) {
  let candidate = slug;
  let index = 2;
  while (used.has(candidate)) candidate = `${slug}-${index++}`;
  used.add(candidate);
  return candidate;
}

/** First `::media{side=...}` hint inside a block, left/right only. */
function mediaSide(nodes: readonly unknown[]): string | undefined {
  for (const node of nodes) {
    if (!node || typeof node !== 'object') continue;
    const item = node as {
      type?: string;
      name?: string;
      attributes?: Record<string, string | null | undefined>;
      data?: { hProperties?: Record<string, unknown> };
      children?: unknown[];
    };

    if (item.type === 'leafDirective' && item.name === 'media') {
      const side = item.attributes?.side;
      if (side === 'left' || side === 'right') return side;
    }
    if (item.type === 'mediaFigure') {
      const side = item.data?.hProperties?.['data-side'];
      if (side === 'left' || side === 'right') return side as string;
    }
    if (item.children) {
      const found = mediaSide(item.children);
      if (found) return found;
    }
  }
  return undefined;
}

/** Each `##` heading and its content become one addressable section. */
export const sectionsPlugin: MdastPluginDefinition = {
  name: 'project-sections',
  before(root, ctx) {
    const used = new Set<string>();
    const output: (MdastNode | Custom)[] = [];
    const groups: { heading: MdastNode & { type: 'heading' }; body: MdastNode[] }[] = [];
    let group: (typeof groups)[number] | undefined;

    for (const child of root.children) {
      if (child.type === 'heading' && child.depth === 2) {
        group = { heading: child, body: [] };
        groups.push(group);
        continue;
      }
      if (group) group.body.push(child);
      else output.push(child);
    }

    for (const { heading, body } of groups) {
      const slug = unique(slugify(ctx.textContent(heading)) || 'section', used);
      const side = mediaSide(body);
      const headingNode = { ...heading, data: withProps(heading, { id: slug }) } as MdastNode;

      output.push({
        type: 'sectionBlock',
        data: {
          hName: 'section',
          hProperties: {
            id: slug,
            'data-section': slug,
            ...(side ? { 'data-media-side': side } : {}),
          },
        },
        children: [headingNode, ...body],
      });
    }

    ctx.setField(root, 'children', output);
  },
};
