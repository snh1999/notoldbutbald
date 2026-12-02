import type { Custom, MdastPluginDefinition, MdastNode } from 'satteri';
import type { PhrasingContent } from 'mdast';
import { propOf, withProps } from './props';

type Paragraph = Extract<MdastNode, { type: 'paragraph' }>;
type Strong = Extract<MdastNode, { type: 'strong' }>;

const KNOWN = new Set(['title', 'status', 'context', 'decision', 'alternatives', 'consequences']);
const PRIMARY = ['title', 'status', 'decision'];
const SECONDARY = ['context', 'alternatives', 'consequences'];
const TIER_PREFIX = /^\[(core|extra)\]\s*/;

function slugify(value: string) {
  return value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
}

function strongText(node: Readonly<Strong>): string {
  return node.children
    .filter((child) => child.type === 'text')
    .map((child) => (child as { value: string }).value)
    .join('');
}

function labelOf(node: Readonly<Strong>): string {
  return strongText(node).replace(TIER_PREFIX, '').replace(/:\s*$/, '').trim();
}

/** A field label is a line-leading bold phrase ending in a colon. */
function isFieldLabel(node: Readonly<Strong>): boolean {
  return /:\s*$/.test(strongText(node).replace(TIER_PREFIX, ''));
}

/** Split a paragraph at soft and hard line breaks. */
function linesOf(node: Readonly<Paragraph>): PhrasingContent[][] {
  const lines: PhrasingContent[][] = [];
  let line: PhrasingContent[] = [];

  const flush = () => {
    if (line.length > 0) lines.push(line);
    line = [];
  };

  for (const child of node.children) {
    if (child.type === 'break') {
      flush();
      continue;
    }
    if (child.type === 'text' && child.value.includes('\n')) {
      child.value.split('\n').forEach((part, index) => {
        if (index > 0) flush();
        if (part) line.push({ type: 'text', value: part });
      });
      continue;
    }
    line.push(child);
  }
  flush();

  return lines;
}

/** One paragraph per field, because a decision reads as labelled parts, not prose. */
function splitFields(node: Readonly<Paragraph>): Paragraph[] {
  const out: Paragraph[] = [];
  let current: PhrasingContent[] | null = null;

  for (const line of linesOf(node)) {
    const first = line[0];
    const startsField = first?.type === 'strong' && isFieldLabel(first);

    if (startsField || !current) {
      if (current) out.push({ type: 'paragraph', children: current });
      current = [...line];
    } else {
      // A soft-wrapped line belongs to the field above it.
      current.push({ type: 'text', value: ' ' }, ...line);
    }
  }

  if (current) out.push({ type: 'paragraph', children: current });

  return out;
}

export const decisionsPlugin: MdastPluginDefinition = {
  name: 'project-decisions',
  containerDirective(node, ctx) {
    if (node.name !== 'decision') return;

    const blocks: MdastNode[] = [];
    let core = propOf(node, 'data-tier') === 'core';

    for (const child of node.children) {
      if (child.type !== 'paragraph') {
        blocks.push(child);
        continue;
      }

      for (const paragraph of splitFields(child)) {
        const strong = paragraph.children.find((item): item is Strong => item.type === 'strong');
        const label = strong ? labelOf(strong) : '';

        if (!strong || !label) {
          blocks.push(paragraph);
          continue;
        }

        const field = slugify(label) || 'field';
        const fieldIsCore =
          propOf(strong, 'data-tier') === 'core' || propOf(paragraph, 'data-tier') === 'core';
        core ||= fieldIsCore;

        const markedStrong = {
          ...strong,
          children: strong.children.map((child, index) =>
            index === strong.children.length - 1 && child.type === 'text'
              ? { ...child, value: child.value.replace(/:\s*$/, '') }
              : child,
          ),
          data: withProps(strong, {
            'data-field': field,
            ...(fieldIsCore ? { 'data-tier': 'core' } : {}),
          }),
        };
        const markedParagraph = {
          ...paragraph,
          children: paragraph.children.map((item) => (item === strong ? markedStrong : item)),
          data: withProps(paragraph, {
            'data-field': field,
            ...(KNOWN.has(field) ? {} : { 'data-field-unknown': '' }),
          }),
        };
        blocks.push(markedParagraph as MdastNode);
      }
    }

    // Primary fields stay visible; secondary fields (and the lists that follow
    // them) collapse into one <details>.
    const fields = new Map<string, MdastNode[]>();
    const rest: MdastNode[] = [];
    let current = '';
    for (const block of blocks) {
      const field = propOf(block, 'data-field');
      const media = block.type === 'leafDirective' && (block as { name?: string }).name === 'media';

      if (media) {
        rest.push(block);
      } else if (field && KNOWN.has(field)) {
        // A repeated label is kept in place instead of silently dropped.
        current = fields.has(field) ? '' : field;
        if (current) fields.set(field, [block]);
        else rest.push(block);
      } else if (current && SECONDARY.includes(current)) {
        fields.get(current)!.push(block);
      } else {
        rest.push(block);
      }
    }

    const pick = (names: string[]) => names.flatMap((name) => fields.get(name) ?? []);
    const primary = pick(PRIMARY).map(
      (node) => ({ ...node, data: { ...(node.data ?? {}), hName: 'span' } }) as MdastNode,
    );
    // Each secondary field is one grid column, so its label and lists stay together.
    const secondary = SECONDARY.flatMap((name) => {
      const group = fields.get(name);
      if (!group) return [];
      return [
        {
          type: 'decisionField',
          data: { hName: 'div', hProperties: { class: 'decision-field' } },
          children: group,
        } as Custom,
      ];
    });

    const children: (MdastNode | Custom)[] = [];
    if (secondary.length > 0) {
      children.push({
        type: 'decisionDetails',
        data: { hName: 'details' },
        children: [
          { type: 'decisionSummary', data: { hName: 'summary' }, children: primary },
          {
            type: 'decisionBody',
            data: { hName: 'div', hProperties: { class: 'decision-body' } },
            children: secondary,
          },
        ],
      });
    } else {
      children.push(...pick(PRIMARY));
    }
    children.push(...rest);

    ctx.replaceNode(node, {
      type: 'decisionBlock',
      data: {
        ...withProps(node, {
          class: 'decision',
          'data-tier': core ? 'core' : 'extra',
        }),
        hName: 'article',
      },
      children,
    });
  },
};
